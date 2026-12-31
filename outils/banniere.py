#!/usr/bin/env python3
"""Réunit les trames en une bannière animée, et range les images en webp. À lancer après visuels.mjs (il faut Pillow)."""
import pathlib
from PIL import Image
I = pathlib.Path(__file__).resolve().parent.parent / "images"; T = I / ".trames"
f = sorted(T.glob("b-*.png")); images = [Image.open(x).convert("RGB").resize((944, 560), Image.LANCZOS) for x in f]
images[0].save(I / "banniere-animee.webp", save_all=True, append_images=images[1:], duration=[int(x.stem.split("-")[2]) for x in f], loop=0, quality=82, method=6)
for n in ("rien-ne-sort", "quatre-reglements", "trois-niveaux"): Image.open(T / f"{n}.png").convert("RGB").save(I / f"{n}.webp", quality=90, method=6)
for x in T.iterdir(): x.unlink()
T.rmdir()
for x in sorted(I.iterdir()): print(x.name, x.stat().st_size // 1024, "Ko")
