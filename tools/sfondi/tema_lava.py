"""Terre di lava: vulcani in eruzione, laghi incandescenti e colonne di basalto."""
import numpy as np

from sfondi.cielo import paint_clouds, paint_glow, paint_sky
from sfondi.forme import blank, paint_hills, periodic_noise, rows_grid, smooth_ridge
from sfondi.natura import paint_mountains, ridge
from sfondi.scena import Scene, mix

MAGMA = ("#c8301c", "#ff7a1f", "#ffd84a")

# La superficie e' cenere chiara: la lava vera, che fa male, deve essere l'unica cosa che brilla.
TERRAIN = {"surface": "slab", "cover": ["#2a1a22", "#6e5258", "#97797a", "#c4a79e", "#f0ddc8"],
           "soil": ["#1a0e18", "#39232e", "#4d313a", "#68444a"], "veins": "#e0501e"}


def paint_far():
    scene = Scene(111)
    paint_sky(scene, ["#1c0a1e", "#3f1026", "#7a1d28", "#bd3f24", "#ee7a2c", "#ffb84a"], 226)
    paint_clouds(scene, 8, (34, 84), (90, 200), ["#1d0d1e", "#33141f", "#57212a", "#8a3528"])
    paint_mountains(scene, ridge(scene.random, 214, 60), ["#8a3230", "#6c2630", "#51202e"], "#c4552c")
    for x, width, height in ((250, 330, 138), (700, 230, 96)):
        paint_glow(scene, x + width // 2, 232 - height, 60, "#ff9a3a", 0.6)
        volcano = make_volcano(scene.random, width, height)
        scene.stamp(volcano, x, 236 - volcano.height)
    paint_clouds(scene, 5, (92, 128), (60, 120), ["#3b1722", "#5a2028", "#86302a", "#b8482a"])
    paint_magma_lake(scene, 226, 250)
    paint_hills(scene, smooth_ridge(scene.random, 252, 14, (3, 9)), ["#180b18", "#2a1420", "#472028"], 20)
    return scene


def make_volcano(random, width, height):
    """Cono con cratere acceso e colate che scendono serpeggiando."""
    image, draw = blank(width, height + 20)
    middle, crater = width // 2, width * 0.07
    for row in range(height):
        half = crater + (width / 2 - crater) * (row / height) ** 1.5
        wobble = random.uniform(-1, 1)
        y = row + 20
        draw.line([middle - half + wobble, y, middle + half + wobble, y], fill="#3c1a2a")
        draw.line([middle - half + wobble, y, middle - half * 0.35 + wobble * 3, y], fill="#5e2830")
        draw.line([middle + half * 0.4 + wobble * 3, y, middle + half + wobble, y], fill="#281022")
    for start, drift, thickness in ((-0.5, -0.55, 3), (0.1, 0.12, 5), (0.6, 0.7, 3)):
        x = middle + start * crater
        for row in range(int(height * 0.95)):
            x += drift * (row / height) * 1.6 + np.sin(row / 7 + start * 5) * 0.5
            wide = thickness * (0.6 + row / height)
            draw.line([x - wide, row + 21, x + wide, row + 21], fill=MAGMA[0])
            draw.line([x - wide * 0.5, row + 21, x + wide * 0.5, row + 21], fill=MAGMA[1])
            if row % 9 < 5:
                draw.point((x, row + 21), fill=MAGMA[2])
    draw.ellipse([middle - crater, 16, middle + crater, 23], fill=MAGMA[1])
    draw.ellipse([middle - crater * 0.6, 17, middle + crater * 0.6, 21], fill=MAGMA[2])
    for _ in range(26):  # lapilli
        angle, reach = random.uniform(0.25, np.pi - 0.25), random.uniform(4, 20)
        x, y = middle + np.cos(angle) * reach * 1.4, 20 - np.sin(angle) * reach
        draw.rectangle([x, y, x + 1, y + 1], fill=str(random.choice(MAGMA)))
    return image


def paint_magma_lake(scene, top, bottom):
    grid_y = rows_grid()
    waves = periodic_noise(scene.random, 1, 9)
    lake = (grid_y >= top) & (grid_y < bottom)
    scene.fill(lake, "#d8451c")
    scene.fill(lake & (waves > 0.54), "#ff8a24")
    scene.fill(lake & (waves > 0.64), "#ffd256")
    scene.fill(lake & (waves < 0.38), "#8a2420")


def paint_near():
    scene = Scene(112)
    for x, width, height in ((60, 74, 128), (330, 58, 74), (560, 88, 146), (830, 62, 92)):
        rocks = make_basalt_columns(scene.random, width, height)
        paint_glow(scene, x + width // 2, 246, 60, "#ff6a24", 0.4)
        scene.stamp(rocks, x, 256 - rocks.height)
    paint_hills(scene, smooth_ridge(scene.random, 252, 12, (4, 11)), ["#140a16", "#2c1520", "#5a2a2c"], 14)
    return scene


def make_basalt_columns(random, width, height):
    """Colonne esagonali di altezze diverse, con la lava che affiora fra l'una e l'altra."""
    image, draw = blank(width, height)
    step = 11
    for column, x in enumerate(range(0, width - step + 1, step)):
        closeness = 1 - abs(x + step / 2 - width / 2) / (width / 2)
        top = int(height * (1 - 0.35 - 0.6 * closeness * random.uniform(0.75, 1)))
        draw.rectangle([x, top, x + step - 1, height], fill="#2e1a28")
        draw.rectangle([x, top, x + 3, height], fill="#4f2f38")
        draw.rectangle([x + 8, top, x + step - 1, height], fill="#1c0f1e")
        draw.polygon([(x, top), (x + 3, top - 3), (x + 8, top - 3), (x + step - 1, top)], fill="#74494a")
        for y in range(top + int(random.integers(8, 20)), height, int(random.integers(16, 28))):
            draw.line([x, y, x + step - 1, y], fill="#1c0f1e")
        if column % 2:
            start = top + int(random.integers(16, 40))
            for y in range(start, height):
                level = (y - start) / max(1, height - start)
                draw.point((x, y), fill=mix(MAGMA[0], MAGMA[1], level))
                if level > 0.6:
                    draw.point((x + 1, y), fill=MAGMA[2] if y % 5 < 2 else MAGMA[1])
    return image
