"""Extract only the media used by the workshop from its original PPTX archives."""
from pathlib import Path
from zipfile import ZipFile
import argparse

ROOT = Path(__file__).resolve().parents[1]
GROUPS = {"legacy/logo": [1, 2, 3], "legacy/awards": [14, 15, 16],
          "legacy/notion": [37, 38, 39], "legacy/notebooklm": list(range(55, 61)),
          "legacy/prototypes": [63, 64]}
def extract(archive, groups):
    with ZipFile(archive) as zipped:
        media = {Path(n).stem: n for n in zipped.namelist() if n.startswith("ppt/media/")}
        for folder, numbers in groups.items():
            target = ROOT / "assets" / folder
            target.mkdir(parents=True, exist_ok=True)
            for number in numbers:
                name = media[f"image{number}"]
                (target / Path(name).name).write_bytes(zipped.read(name))

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--legacy", type=Path)
    parser.add_argument("--botanical", type=Path)
    args = parser.parse_args()
    if args.legacy:
        extract(args.legacy, GROUPS)
    if args.botanical:
        extract(args.botanical, {"botanical": [1, 2, 4, 5, 6, 7]})

