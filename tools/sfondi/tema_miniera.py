"""Miniere profonde: gallerie puntellate, cristalli luminosi, binari e carrelli."""
import numpy as np

from sfondi.cielo import paint_glow
from sfondi.edifici import make_lantern
from sfondi.forme import blank, make_crystals, paint_hills, paint_rock_wall, rows_grid, smooth_ridge
from sfondi.scena import LIFT, WIDTH, Scene

WOOD = ("#3a2230", "#6a4038", "#9a6446")
CRYSTALS = {
    "cyan": ("#1e6c98", "#2f9cc0", "#6fdcea", "#e0ffff"),
    "purple": ("#6a3aa0", "#9458cc", "#c88cf0", "#f8e0ff"),
    "amber": ("#a85a1c", "#d88a2c", "#ffc458", "#fff2c0"),
}

TERRAIN = {"surface": "gravel", "cover": ["#4a2c20", "#8a5a34", "#bd8646", "#e2b566", "#ffe2a0"],
           "soil": ["#2e1c22", "#583a32", "#74503e", "#96704e"], "soil_style": "rock"}


def paint_far():
    """Restano toni medi e freddi: la mappa, piu' calda e chiara, si legge anche nel buio."""
    scene = Scene(131)
    everything = np.ones((270, WIDTH), bool)
    paint_rock_wall(scene, everything, ["#232544", "#2d3052", "#383d60", "#474e72"])
    cavern = rows_grid() > smooth_ridge(scene.random, 124, 36, (2, 7))
    paint_rock_wall(scene, cavern, ["#1a1c38", "#202444", "#282e50", "#333a5e"], 0.8)
    paint_hills(scene, smooth_ridge(scene.random, 226, 26, (2, 8)), ["#2a3052", "#353c62", "#465076"], 26)
    for x, kind, width, height in ((60, "cyan", 60, 56), (390, "purple", 70, 66), (660, "cyan", 50, 44), (860, "amber", 54, 48)):
        paint_glow(scene, x + width // 2, 208, 62, CRYSTALS[kind][2], 0.5)
        scene.stamp(make_crystals(scene.random, width, height, CRYSTALS[kind]), x, 230 - height)
    paint_stalactites(scene, ("#1b1d3a", "#343a5c", "#525a80"), (26, 66), 26)
    paint_trestle(scene, 178)
    for x in (212, 548):
        scene.stamp(make_mine_cart(), x, 158)
    paint_hills(scene, smooth_ridge(scene.random, 244, 10, (3, 9)), ["#1c1e3a", "#282c4c", "#3a4064"], 14)
    return scene


def paint_stalactites(scene, tones, lengths, step):
    shade, middle, light = tones
    for x in range(0, WIDTH, step):
        length = int(scene.random.integers(*lengths))
        width = int(length * 0.45) + 6
        image, draw = blank(width, length)
        for row in range(length):
            half = width / 2 * (1 - row / length) ** 1.3
            draw.line([width / 2 - half, row, width / 2 + half, row], fill=middle)
            draw.line([width / 2 - half, row, width / 2 - half * 0.5, row], fill=light)
            draw.line([width / 2 + half * 0.3, row, width / 2 + half, row], fill=shade)
        scene.stamp(image, x + scene.random.integers(-6, 6), LIFT)


def paint_trestle(scene, top):
    """Viadotto di legno coi binari, lungo tutta la striscia: campate di 96, un decimo esatto."""
    bay, draw = blank(96, 92)
    shade, middle, light = "#33283f", "#4c3a4c", "#6d5258"
    for x in (6, 54):
        draw.line([x, 8, x + 36, 60], fill=shade, width=3)
        draw.line([x + 36, 8, x, 60], fill=shade, width=3)
    for x in (0, 48):
        draw.rectangle([x, 6, x + 5, 92], fill=middle)
        draw.line([x, 6, x, 92], fill=light)
    draw.rectangle([0, 4, 96, 9], fill=middle)
    draw.line([0, 4, 96, 4], fill=light)
    draw.line([0, 9, 96, 9], fill=shade)
    for x in range(2, 96, 8):
        draw.rectangle([x, 2, x + 3, 4], fill=shade)
    draw.line([0, 0, 96, 0], fill="#9aa4c0")
    draw.line([0, 1, 96, 1], fill="#565e80")
    for x in range(0, WIDTH, 96):
        scene.stamp(bay, x, top)


def make_mine_cart():
    """Carrello pieno di gemme."""
    image, draw = blank(40, 22)
    for x, colour in ((6, "#6fdcea"), (13, "#ffc458"), (20, "#c88cf0"), (27, "#6fdcea")):
        draw.polygon([(x, 8), (x + 4, 1), (x + 8, 8)], fill=colour)
    draw.polygon([(1, 7), (38, 7), (34, 18), (5, 18)], fill="#565e80")
    draw.line([1, 7, 38, 7], fill="#a4aeca")
    draw.polygon([(26, 8), (38, 8), (34, 18), (26, 18)], fill="#3c4264")
    for x in (7, 25):
        draw.ellipse([x, 15, x + 6, 21], fill="#1b1d3a")
        draw.rectangle([x + 2, 17, x + 4, 19], fill="#a4aeca")
    return image


def paint_near():
    scene = Scene(132)
    for x, width in ((110, 170), (590, 190)):
        frame = make_mine_frame(width)
        scene.stamp(frame, x, 254 - frame.height)
        lantern = make_lantern().crop((0, 0, 13, 15))
        paint_glow(scene, x + width // 2, 254 - frame.height + 40, 44, "#ffb850", 0.5)
        scene.stamp(lantern, x + width // 2 - 6, 254 - frame.height + 31)
    for x, kind, height in ((40, "purple", 46), (380, "amber", 40), (480, "cyan", 60), (860, "purple", 54)):
        paint_glow(scene, x + 24, 240, 46, CRYSTALS[kind][2], 0.4)
        scene.stamp(make_crystals(scene.random, 50, height, CRYSTALS[kind]), x, 256 - height)
    paint_hills(scene, smooth_ridge(scene.random, 253, 9, (4, 11)), ["#17172e", "#26243c", "#3f3850"], 14)
    return scene


def make_mine_frame(width):
    """Armatura della galleria: due montanti, una trave e i puntelli agli angoli."""
    image, draw = blank(width, 176)
    shade, middle, light = WOOD
    for x in (12, width - 24):
        draw.rectangle([x, 14, x + 11, 176], fill=middle)
        draw.rectangle([x, 14, x + 2, 176], fill=light)
        draw.rectangle([x + 9, 14, x + 11, 176], fill=shade)
        for y in (60, 128):
            draw.rectangle([x - 1, y, x + 12, y + 4], fill="#4a4e6c")
            draw.point([(x + 2, y + 2), (x + 9, y + 2)], fill="#a4aeca")
    for start, end in ((24, 48), (width - 25, width - 49)):
        draw.line([start, 46, end, 22], fill=middle, width=5)
    draw.rectangle([0, 8, width, 22], fill=middle)
    draw.rectangle([0, 8, width, 10], fill=light)
    draw.rectangle([0, 20, width, 22], fill=shade)
    for x in range(9, width, 34):
        draw.line([x, 14, x + 14, 14], fill=shade)
    draw.line([width // 2, 22, width // 2, 32], fill=shade)
    return image
