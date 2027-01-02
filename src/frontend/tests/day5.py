"""Dùng lại môi trường kiểm thử tách biệt của buổi 4."""
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from day4 import run

if __name__ == "__main__":
    with TemporaryDirectory() as directory:
        run(Path(directory), "day5.mjs", dev="--dev" in sys.argv)
