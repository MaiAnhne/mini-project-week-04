"""Kiểm thử dashboard với ba container riêng, không dùng volume của dự án."""
import os
import secrets
import subprocess
import time
from contextlib import ExitStack
from pathlib import Path
from tempfile import TemporaryDirectory

import pymysql
from pymongo import MongoClient
from redis import Redis

from day4 import run


def docker(*args, **kwargs):
    return subprocess.check_output(["docker", *args], text=True, **kwargs).strip()


def launch(stack, image, port, *options, env=None):
    # Docker tự chọn cổng trống và chỉ mở trên máy chạy kiểm thử.
    container = docker("run", "--rm", "-d", "-p", f"127.0.0.1::{port}",
                       *options, image, env=env)
    stack.callback(docker, "stop", "-t", "3", container)
    return int(docker("port", container, str(port)).rsplit(":", 1)[1])


def check():
    with ExitStack() as stack:
        password = secrets.token_hex(24)
        sql = launch(stack, "mysql:8.4", 3306, "-e", "MYSQL_ROOT_PASSWORD",
                     "-e", "MYSQL_DATABASE=market_test", "-e", "MYSQL_USER=market",
                     "-e", "MYSQL_PASSWORD",
                     env=dict(os.environ, MYSQL_ROOT_PASSWORD=secrets.token_hex(24),
                              MYSQL_PASSWORD=password))
        redis_port = launch(stack, "redis:7-alpine", 6379)
        mongo_port = launch(stack, "mongo:7", 27017)
        services = {
            "DATABASE_URL": f"mysql+pymysql://market:{password}@127.0.0.1:{sql}/market_test",
            "REDIS_URL": f"redis://127.0.0.1:{redis_port}/0",
            "MONGO_URI": f"mongodb://127.0.0.1:{mongo_port}",
            "MONGO_INITDB_DATABASE": "market_test",
        }
        # Chờ MySQL tạo tài khoản và cơ sở dữ liệu xong rồi mới chạy Alembic.
        for attempt in range(90):
            try:
                db = pymysql.connect(host="127.0.0.1", port=sql, user="market",
                                     password=password, database="market_test", connect_timeout=3)
                db.close()
                break
            except pymysql.err.OperationalError:
                if attempt == 89:
                    raise
                time.sleep(1)
        cache = stack.enter_context(Redis.from_url(services["REDIS_URL"]))
        mongo = stack.enter_context(MongoClient(services["MONGO_URI"]))
        assert cache.ping() and mongo.admin.command("ping")["ok"]
        with TemporaryDirectory() as directory:
            run(Path(directory), "day5.mjs", services=services)

        # Đối chiếu trạng thái sau đăng xuất và bản sao sau khi xóa sản phẩm thử.
        from utils.product_sync import snapshot
        from models.user_model import engine

        assert any(cache.get(key) == b"revoked" for key in cache.scan_iter("jwt:*"))
        target = mongo.market_test
        identifier = snapshot(target)
        assert target.sync_logs.find_one({"_id": identifier, "status": "success"})
        assert target.products.count_documents({}) == 300
        assert not target.products.find_one({"sku": "TEST-CRUD"})
        engine.dispose()
        print("PASS MySQL, Redis JWT, MongoDB snapshot and sync_logs")


if __name__ == "__main__":
    check()
