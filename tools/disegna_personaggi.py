#!/usr/bin/env python3
"""Disegna in assets/ i nemici, i boss, i personaggi, le case del villaggio,
gli oggetti delle missioni, le meccaniche, i poteri, i potenziamenti e le medaglie.

Uso:          python3 tools/disegna_personaggi.py                              tutto
              python3 tools/disegna_personaggi.py frog boss-gufo quest-razzo   solo gli sprite indicati
Dipendenze:   Pillow (serve solo per rigenerare la grafica, non per giocare).

I disegni stanno in tools/personaggi/, un modulo per famiglia. Alla fine si aggiorna
assets/sprites.json con tools/genera_elenco_sprite.py.
"""
import subprocess
import sys
from pathlib import Path

from PIL import Image

from personaggi import (abitanti, boss_fantasia, boss_profondi, boss_superficie, case, emblemi, meccaniche, missioni,
                        nemici_fantasia, nemici_profondi, nemici_terra, potenziamenti)
from personaggi.canvas import SCALE

ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT / "assets"
SPRITE_LIST_SCRIPT = ROOT / "tools" / "genera_elenco_sprite.py"

SINGLE_SPRITES = {**nemici_terra.SPRITES, **nemici_profondi.SPRITES, **nemici_fantasia.SPRITES,
                  **abitanti.SPRITES, **case.SPRITES}
BOSSES = {**boss_superficie.BOSSES, **boss_profondi.BOSSES, **boss_fantasia.BOSSES}

FIXED_SPRITES = {**meccaniche.SPRITES, **emblemi.SPRITES, **potenziamenti.SPRITES}


def enlarged(image):
    return image.resize((image.width * SCALE, image.height * SCALE), Image.NEAREST)


def finished_image(canvas):
    canvas.add_outline()
    left, top, right, bottom = canvas.image.getbbox()
    if left == 0 or top == 0 or right == canvas.image.width or bottom == canvas.image.height:
        raise ValueError("disegno tagliato dal bordo della tela: aumentare il margine della Canvas")
    return enlarged(canvas.image)


def draw_single(name):
    image = finished_image(SINGLE_SPRITES[name]())
    return {name: image.crop(image.getbbox())}


def draw_boss(boss_id):
    """Le due pose si ritagliano con lo stesso riquadro, quello che le contiene entrambe."""
    idle = finished_image(BOSSES[boss_id](attack=False))
    attack = finished_image(BOSSES[boss_id](attack=True))
    if abs(idle.getbbox()[3] - attack.getbbox()[3]) > SCALE:
        raise ValueError(f"boss-{boss_id}: le due pose non poggiano alla stessa altezza")
    boxes = list(zip(idle.getbbox(), attack.getbbox()))
    box = (min(boxes[0]), min(boxes[1]), max(boxes[2]), max(boxes[3]))
    return {f"boss-{boss_id}-idle": idle.crop(box), f"boss-{boss_id}-attack": attack.crop(box)}


def draw_fixed(name):
    """Meccaniche ed emblemi hanno misure fisse: si ritaglia la casella, non la figura."""
    width, height, draw = FIXED_SPRITES[name]
    canvas = draw()
    canvas.add_outline()
    box = (canvas.margin, canvas.margin, canvas.margin + width, canvas.margin + height)
    return {name: enlarged(canvas.image.crop(box))}


def draw_quest(quest_id):
    """Oggetto intero e tre pezzi restano grandi uguale: nel gioco si sovrappongono."""
    whole, pieces = missioni.split_object(quest_id)
    images = {f"quest-{quest_id}": enlarged(whole)}
    for number, piece in enumerate(pieces, start=1):
        images[f"piece-{quest_id}-{number}"] = enlarged(piece)
    return images


# Nome da riga di comando -> funzione che restituisce {nome del file: immagine}.
JOBS = {name: lambda name=name: draw_single(name) for name in SINGLE_SPRITES}
JOBS.update({f"boss-{boss_id}": lambda boss_id=boss_id: draw_boss(boss_id) for boss_id in BOSSES})
JOBS.update({name: lambda name=name: draw_fixed(name) for name in FIXED_SPRITES})
JOBS.update({f"quest-{quest_id}": lambda quest_id=quest_id: draw_quest(quest_id) for quest_id in missioni.OBJECTS})


def main():
    names = sys.argv[1:] or list(JOBS)
    unknown = [name for name in names if name not in JOBS]
    if unknown:
        sys.exit(f"Sprite sconosciuti: {', '.join(unknown)}")
    for name in names:
        for file_name, image in JOBS[name]().items():
            image.save(ASSETS_DIR / f"{file_name}.png")
    if SPRITE_LIST_SCRIPT.exists():
        subprocess.run([sys.executable, str(SPRITE_LIST_SCRIPT)], check=True)
    else:
        print(f"Manca {SPRITE_LIST_SCRIPT.name}: assets/sprites.json non e' stato aggiornato")


if __name__ == "__main__":
    main()
