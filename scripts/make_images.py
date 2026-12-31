"""Turn the original screenshots and photos into the files the site serves.

    python scripts/make_images.py            all of them
    python scripts/make_images.py aurora     only names that start with "aurora"

Originals live in design/shots/ (lossless, never deployed). For each one this writes AVIF and
WebP at a few widths into public/shots/, and the real dimensions into src/data/images.json,
which <Shot> reads so the browser can reserve the space. Needs Pillow 11.3 or newer.
"""
import json
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / "design" / "shots"
OUT = ROOT / "public" / "shots"
INDEX = ROOT / "src" / "data" / "images.json"

# name on the site: (original, widths to make, crop box in the original's pixels or None)
IMAGES = {
    "kai-letter": ("kai-letter", [800, 1400, 2560], None),
    "kai-letter-phone": ("kai-letter-phone", [400, 780, 1170], None),
    "aurora-log": ("aurora-log", [760, 1200, 1880], None),
    # Ends after the failed request: the two rows below it add length and nothing else.
    "aurora-log-phone": ("aurora-log-phone", [400, 740, 1098], (0, 0, 1098, 1734)),
    "aurora-role": ("aurora-role", [800, 1200, 1824], None),
    "aurora-role-phone": ("aurora-role-phone", [400, 780, 1170], None),
    "wanderly-plan": ("wanderly-plan", [664, 1100, 1660], None),
    "wanderly-plan-phone": ("wanderly-plan-phone", [360, 700, 1050], None),
    "wanderly-budget": ("wanderly-budget", [664, 1100, 1660], None),
    "wanderly-budget-phone": ("wanderly-budget-phone", [360, 700, 1050], None),
    "wanderly-days": ("wanderly-days", [664, 1100, 1660], None),
    "wanderly-days-phone": ("wanderly-days-phone", [360, 700, 1050], None),
    "cohors-proof": ("cohors-proof", [960, 1500, 2400], None),
    "cohors-proof-phone": ("cohors-proof-phone", [360, 700, 1050], None),
}


def make(name: str) -> dict:
    source, widths, box = IMAGES[name]
    image = Image.open(SOURCES / f"{source}.webp").convert("RGB")
    if box:
        image = image.crop(box)
    widths = sorted({min(w, image.width) for w in widths})
    for width in widths:
        size = (width, round(image.height * width / image.width))
        small = image if size == image.size else image.resize(size, Image.LANCZOS)
        # 4:4:4 keeps small coloured text in the screenshots sharp.
        small.save(OUT / f"{name}-{width}.avif", quality=62, subsampling="4:4:4", speed=4)
        small.save(OUT / f"{name}-{width}.webp", quality=84, method=6)
    return {"width": image.width, "height": image.height, "widths": widths}


def main() -> None:
    wanted = sys.argv[1] if len(sys.argv) > 1 else ""
    OUT.mkdir(parents=True, exist_ok=True)
    index = json.loads(INDEX.read_text("utf-8")) if INDEX.exists() else {}
    for name in IMAGES:
        if name.startswith(wanted):
            index[name] = make(name)
            print(name, index[name])
    index = {name: index[name] for name in IMAGES if name in index}
    INDEX.write_text(json.dumps(index, indent=2) + "\n", "utf-8")
    keep = {f"{n}-{w}.{ext}" for n, i in index.items() for w in i["widths"] for ext in ("avif", "webp")}
    for file in OUT.iterdir():
        if file.name not in keep:
            file.unlink()


if __name__ == "__main__":
    main()
