"""Dùng lại môi trường kiểm thử tách biệt của buổi 4."""
from day4 import run
from pathlib import Path
from tempfile import TemporaryDirectory

if __name__ == "__main__":
    with TemporaryDirectory() as directory:
        run(Path(directory), "day5.mjs")
