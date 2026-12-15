"""
Build the 3D assets the story world needs, from plain photos.

  1. Scene depth maps   : Depth Anything V2 on every public/scenes/act*-*.jpg and public/vault/*.jpg
                          -> public/scenes/<name>-depth.png (8-bit, near = white)
  2. Portraits          : the two photos, cropped and graded to the site's warm monochrome
                          -> public/portrait/<name>.jpg

Run from the project root:
    python scripts/make_scans.py            # everything
    python scripts/make_scans.py scenes     # scene depth only
    python scripts/make_scans.py portraits  # portraits only
"""
from pathlib import Path
import sys

import cv2
import numpy as np
import torch
from PIL import Image
from transformers import pipeline

ROOT = Path(__file__).resolve().parents[1]
SCENES = ROOT / "public" / "scenes"
PORTRAIT_OUT = ROOT / "public" / "portrait"

PORTRAITS = [
    # (source, output name, crop box as fractions (x0, y0, x1, y1) or None; crops are 3:4)
    (Path("D:/das.jpg"), "courtyard", (0.2, 0.12, 0.8, 0.72)),
    (ROOT / "public" / "photo.jpg", "studio", (0.0, 0.0, 1.0, 0.92)),
]

torch.set_num_threads(max(1, torch.get_num_threads()))
depth_pipe = pipeline("depth-estimation", model="depth-anything/Depth-Anything-V2-Small-hf", device=-1)


def depth_of(img: Image.Image) -> np.ndarray:
    """Relative depth, 0 = far, 1 = near, same size as img."""
    out = depth_pipe(img)["predicted_depth"]
    d = out.squeeze().cpu().numpy().astype(np.float32)
    d = cv2.resize(d, img.size, interpolation=cv2.INTER_CUBIC)
    d -= d.min()
    d /= max(1e-6, d.max())
    return d


def scene_depths():
    # only the photos the site uses (see src/data/chapters.js and the vault)
    used = ["act1-origin", "act2-campus", "act3-mobile", "act4-workstation", "act5-skyline"]
    targets = [SCENES / f"{n}.jpg" for n in used]
    for jpg in targets:
        img = Image.open(jpg).convert("RGB")
        d = depth_of(img)
        # Edge-preserving smooth so geometry follows objects, not pixel noise.
        d8 = (d * 255).astype(np.uint8)
        d8 = cv2.bilateralFilter(d8, 9, 40, 9)
        d8 = cv2.resize(d8, (1024, int(1024 * img.height / img.width)), interpolation=cv2.INTER_AREA)
        out = jpg.with_name(f"{jpg.stem}-depth.png")
        Image.fromarray(d8).save(out, optimize=True)
        print("depth", out.name, d8.shape)


def grade(rgb: np.ndarray) -> np.ndarray:
    """Monochrome with a warm-titanium duotone, to sit inside the site's palette."""
    l = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255.0
    l = cv2.createCLAHE(clipLimit=1.8, tileGridSize=(8, 8)).apply((l * 255).astype(np.uint8)) / 255.0
    l = np.clip((l - 0.04) / 0.94, 0, 1) ** 1.08
    shadow = np.array([7, 9, 15], np.float32)
    mid = np.array([120, 112, 100], np.float32)
    high = np.array([246, 238, 222], np.float32)
    l3 = l[..., None]
    out = np.where(l3 < 0.5, shadow + (mid - shadow) * (l3 / 0.5), mid + (high - mid) * ((l3 - 0.5) / 0.5))
    return np.clip(out, 0, 255).astype(np.uint8)


def portrait(src: Path, name: str, crop):
    img = Image.open(src).convert("RGB")
    if crop:
        w, h = img.size
        img = img.crop((int(crop[0] * w), int(crop[1] * h), int(crop[2] * w), int(crop[3] * h)))
    img = img.resize((int(img.width * 1200 / img.height), 1200), Image.LANCZOS)
    PORTRAIT_OUT.mkdir(parents=True, exist_ok=True)
    Image.fromarray(grade(np.asarray(img))).save(PORTRAIT_OUT / f"{name}.jpg", quality=86, optimize=True)
    print("portrait", name, img.size)


if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else "all"
    if what in ("all", "scenes"):
        scene_depths()
    if what in ("all", "portraits"):
        for src, name, crop in PORTRAITS:
            portrait(src, name, crop)
