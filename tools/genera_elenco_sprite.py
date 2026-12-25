#!/usr/bin/env python3
"""Scrive assets/sprites.json: l'elenco di tutti i PNG di assets/ con le loro misure.

Uso:          python3 tools/genera_elenco_sprite.py
Dipendenze:   Pillow

Va rilanciato ogni volta che si aggiunge, toglie o ridimensiona un'immagine; gli script che
generano la grafica lo richiamano da soli. L'elenco si ricava dalla cartella e non dagli
script, cosi' ognuno puo' produrre i propri sprite senza cancellare quelli degli altri.
"""
import json
from pathlib import Path

from PIL import Image

ASSETS_DIR = Path(__file__).resolve().parent.parent / "assets"


def write_sprite_index():
    index = {}
    for path in sorted(ASSETS_DIR.glob("*.png")):
        with Image.open(path) as image:
            index[path.stem] = {"src": f"assets/{path.name}", "w": image.width, "h": image.height}
    # Si scrive a parte e poi si rinomina: chi legge non trova mai un elenco a meta'.
    draft = ASSETS_DIR / "sprites.json.tmp"
    draft.write_text(json.dumps(index, indent=2) + "\n", encoding="utf-8")
    draft.replace(ASSETS_DIR / "sprites.json")
    total = sum(path.stat().st_size for path in ASSETS_DIR.glob("*.png"))
    print(f"{len(index)} sprite in {ASSETS_DIR}, {total / 1e6:.2f} MB")


if __name__ == "__main__":
    write_sprite_index()
