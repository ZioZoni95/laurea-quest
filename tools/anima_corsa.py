#!/usr/bin/env python3
"""Ricava i 6 fotogrammi di corsa degli eroi (assets/hero-*-corsa1..6.png).

Uso:          python3 tools/anima_corsa.py
Dipendenze:   Pillow, numpy, scipy

Busto, braccia e testa sono quelli di hero-*-run1.png; le gambe sono ridisegnate fase per
fase e le scarpe sono ritagliate dallo stesso sprite. Non servono i poster originali.
"""
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

from genera_elenco_sprite import write_sprite_index

ASSETS_DIR = Path(__file__).resolve().parent.parent / "assets"
OUTLINE = (10, 8, 28, 255)
MARGIN = 10  # uguale a destra e a sinistra: il centro della figura resta dov'era

HEROES = {
    "occhiali": {
        # Parte di run1 da conservare: tutto cio' che sta sopra le gambe.
        "torso": [(0, 0), (144, 0), (144, 88), (100, 90), (96, 95), (66, 95), (62, 86), (46, 84), (0, 80)],
        "shoe": (100, 100, 134, 123),
        "hip": (80, 89),
        "cloth": (34, 48, 98, 255),
        "light": (54, 72, 132, 255),
    },
    "ricci": {
        "torso": [(0, 0), (107, 0), (107, 90), (72, 93), (40, 93), (30, 86), (0, 82)],
        "shoe": (70, 103, 107, 126),
        "hip": (54, 90),
        "cloth": (36, 33, 40, 255),
        "light": (62, 58, 68, 255),
    },
}

# Ciclo di una gamba: (avanzamento del piede, altezza da terra, rotazione della scarpa).
# L'altra gamba e' indietro di mezzo giro.
STEPS = [(24, 0, 10), (5, 0, 0), (-17, 1, -18), (-27, 13, -52), (-4, 14, -20), (22, 8, 16)]
BOB = [1, 2, -1, 1, 2, -1]  # il busto scende all'appoggio e sale nella spinta
THIGH = 16
SHIN = 15
ANKLE_HEIGHT = 8


def cut_shoe(sprite, box):
    """La scarpa e' la macchia chiara piu' grande del riquadro, con un contorno scuro."""
    pixels = np.asarray(sprite.crop(box)).copy()
    light = (pixels[..., :3].mean(axis=2) > 105) & (pixels[..., 3] > 0)
    labels, count = ndimage.label(light, structure=np.ones((3, 3)))
    largest = 1 + int(np.argmax(ndimage.sum(light, labels, range(1, count + 1))))
    body = ndimage.binary_fill_holes(ndimage.binary_closing(labels == largest, iterations=2))
    ring = ndimage.binary_dilation(body, iterations=2) & ~body
    pixels[~(body | ring), 3] = 0
    pixels[ring] = OUTLINE
    shoe = Image.fromarray(pixels, "RGBA")
    return shoe.crop(shoe.getbbox())


def knee_of(hip, ankle):
    """Cinematica inversa a due segmenti: il ginocchio piega sempre in avanti."""
    dx, dy = ankle[0] - hip[0], ankle[1] - hip[1]
    distance = min(math.hypot(dx, dy), THIGH + SHIN - 0.01)
    bend = math.acos((THIGH ** 2 + distance ** 2 - SHIN ** 2) / (2 * THIGH * distance))
    angle = math.atan2(dy, dx) - bend
    return (hip[0] + THIGH * math.cos(angle), hip[1] + THIGH * math.sin(angle))


def outline_below(torso, above):
    """Ripassa il contorno dove il taglio ha lasciato nuda la stoffa (non il resto della figura)."""
    pixels = np.asarray(torso).copy()
    solid = pixels[..., 3] > 0
    cut = solid & (np.asarray(above)[..., 3] > 0)
    cut[:-2] &= ~solid[2:]
    cut[:above.height // 2] = False
    pixels[cut] = OUTLINE
    return Image.fromarray(pixels, "RGBA")


def draw_limb(draw, points, widths, colour, grow):
    for (start, end), width in zip(zip(points, points[1:]), widths):
        draw.line([start, end], fill=colour, width=width + grow)
    for (x, y), width in zip(points, [widths[0], *widths]):
        radius = (width + grow) / 2
        draw.ellipse([x - radius, y - radius, x + radius, y + radius], fill=colour)


def draw_leg(frame, spec, shoe, hip, ground, step, shade):
    advance, lift, turn = step
    ankle = (hip[0] + advance, ground - ANKLE_HEIGHT - lift)
    points = [hip, knee_of(hip, ankle), ankle]
    cloth = tuple(int(c * shade) for c in spec["cloth"][:3]) + (255,)
    light = tuple(int(c * shade) for c in spec["light"][:3]) + (255,)
    draw = ImageDraw.Draw(frame)
    draw_limb(draw, points, [13, 11], OUTLINE, 4)
    draw_limb(draw, points, [13, 11], cloth, 0)
    draw.line([(x + 3, y - 1) for x, y in points], fill=light, width=2)

    turned = shoe.rotate(turn, resample=Image.NEAREST, expand=True)
    if shade < 1:
        dimmed = np.asarray(turned).astype(float)
        dimmed[..., :3] *= shade
        turned = Image.fromarray(dimmed.astype(np.uint8), "RGBA")
    # La caviglia sta sopra al tallone, quindi la scarpa sporge in avanti.
    x = round(ankle[0] + 4 - turned.width / 2)
    y = round(min(ankle[1] + 2 - turned.height / 2, ground - lift - turned.height))
    frame.alpha_composite(turned, (x, y))


def run_frames(hero, spec):
    run = Image.open(ASSETS_DIR / f"hero-{hero}-run1.png").convert("RGBA")
    shoe = cut_shoe(run, spec["shoe"])
    shoe = shoe.resize((round(shoe.width * 0.9), round(shoe.height * 0.9)), Image.NEAREST)

    mask = Image.new("L", run.size, 0)
    ImageDraw.Draw(mask).polygon(spec["torso"], fill=255)
    torso = Image.new("RGBA", run.size)
    torso.paste(run, (0, 0), mask)
    below = Image.new("RGBA", run.size)
    below.paste(run, (0, -2))
    torso = outline_below(torso, below)

    size = (run.width + 2 * MARGIN, run.height + 2)
    ground = size[1] - 1
    for index in range(len(STEPS)):
        frame = Image.new("RGBA", size)
        hip = (spec["hip"][0] + MARGIN, spec["hip"][1] + BOB[index])
        far = STEPS[(index + len(STEPS) // 2) % len(STEPS)]
        draw_leg(frame, spec, shoe, (hip[0] - 3, hip[1]), ground, far, 0.68)
        draw_leg(frame, spec, shoe, (hip[0] + 3, hip[1]), ground, STEPS[index], 1)
        frame.alpha_composite(torso, (MARGIN, BOB[index]))
        yield frame


def main():
    for hero, spec in HEROES.items():
        for number, frame in enumerate(run_frames(hero, spec), start=1):
            frame.save(ASSETS_DIR / f"hero-{hero}-corsa{number}.png", optimize=True)
    write_sprite_index()


if __name__ == "__main__":
    main()
