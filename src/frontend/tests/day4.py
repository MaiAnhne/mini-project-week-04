"""Chạy trên SQLite tạm, tuyệt đối không ghi vào kho hàng đang dùng."""
import os
import secrets
import socket
import subprocess
import sys
import tempfile
import time
from pathlib import Path

frontend = Path(__file__).resolve().parents[1]
backend = Path(os.environ.get("WEEK03_SRC", frontend.parents[2] / "week-03/src")).resolve()


def free_port():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


def start(processes, command, port, cwd):
    proc = subprocess.Popen([*command, str(port)], cwd=cwd, stdout=subprocess.DEVNULL)
    processes.append(proc)
    for _ in range(150):
        if proc.poll() is not None:
            raise RuntimeError(f"Máy chủ cổng {port} đã dừng")
        try:
            with socket.create_connection(("127.0.0.1", port), timeout=1):
                return
        except OSError:
            time.sleep(0.2)
    raise TimeoutError(port)


def run(path, suite="day4.mjs", *, services=None, dev=False):
    os.environ.update(
        DATABASE_URL="sqlite:///" + (path / "demo.db").as_posix(),
        SECRET_KEY=secrets.token_hex(32), DEFAULT_ADMIN_USERNAME="tester",
        DEFAULT_ADMIN_EMAIL="tester@example.com", DEFAULT_ADMIN_PASSWORD=secrets.token_hex(16),
        MONGO_URI="", REDIS_URL="", NEXT_TELEMETRY_DISABLED="1",
    )
    if dev:
        # Kiểm tra cấu hình mặc định và chờ Next.js biên dịch lần đầu.
        os.environ.pop("WEEK01_AUTH_ONLY", None)
        os.environ["UI_TIMEOUT_MS"] = "90000"
    else:
        os.environ["WEEK01_AUTH_ONLY"] = "false"
    if services:
        os.environ.update(services)
    sys.path.insert(0, str(backend))
    os.chdir(backend)
    from models.user_model import SessionLocal, User, engine, init_db
    from scripts.seed_supermarket import seed

    if services:
        assert engine.url.get_backend_name() == "mysql" and engine.url.database == "market_test"
    else:
        assert engine.url.database == (path / "demo.db").as_posix()
    init_db()
    seed()
    # Các tài khoản minh họa không có mật khẩu đăng nhập hợp lệ.
    with SessionLocal.begin() as db:
        db.add_all(User(username=f"demo{i:04}", email=f"demo{i:04}@example.com",
                        full_name=f"Thành viên {i:04}", hashed_password="!",
                        role=["staff", "customer", "user"][i % 3], is_active=i % 5 != 0)
                   for i in range(1, 1001))
    engine.dispose()
    processes = []
    try:
        port = free_port()
        os.environ["API_BASE_URL"] = f"http://127.0.0.1:{port}"
        start(processes, [sys.executable, "-m", "uvicorn", "main:app", "--host",
                          "127.0.0.1", "--log-level", "error", "--port"], port, backend)
        web = free_port()
        command = (["npm.cmd" if os.name == "nt" else "npm", "run", "dev", "--"]
                   if dev else ["node", "node_modules/next/dist/bin/next", "start"])
        start(processes, [*command, "-H", "127.0.0.1", "-p"], web, frontend)
        subprocess.run(["node", f"tests/{suite}", str(web)], cwd=frontend, check=True, timeout=240)
    finally:
        for proc in reversed(processes):
            if proc.poll() is None:
                if os.name == "nt":
                    # Kết thúc cả tiến trình con do trình khởi động venv tạo trên Windows.
                    subprocess.run(["taskkill", "/PID", str(proc.pid), "/T", "/F"], check=True)
                else:
                    proc.terminate()
            proc.wait(timeout=10)


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tmp:
        run(Path(tmp))
