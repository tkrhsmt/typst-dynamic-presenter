"""Rebuild the self-contained presentations embedded in the GitHub Pages manual."""
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory


ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"


def compile_example(source, output):
    subprocess.run(
        [sys.executable, ROOT / "present.py", source, "--build-only", "-o", output],
        check=True,
    )


def main():
    compile_example(ROOT / "demo.typ", DOCS / "examples/moon.html")
    # Readers download a manuscript and run --init beside it. Build it in
    # that same directory layout without publishing a second helper copy.
    with TemporaryDirectory() as scratch:
        shutil.copy(ROOT / "presenter.typ", scratch)
        for source in sorted((DOCS / "functions/examples").glob("*.typ")):
            manuscript = Path(scratch) / source.name
            shutil.copy(source, manuscript)
            compile_example(manuscript, source.with_suffix(".html"))


if __name__ == "__main__":
    main()
