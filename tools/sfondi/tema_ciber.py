"""Ciber-ateneo: citta' notturna al neon, ologrammi e circuiti."""
import numpy as np
from PIL import Image, ImageDraw

from sfondi.cielo import paint_glow, paint_sky, paint_stars
from sfondi.forme import blank, paint_facade_windows, paint_mist
from sfondi.scena import HEIGHT, WIDTH, Scene, mix, rgb

NEONS = ["#38e8f0", "#ff4ca8", "#a86cff", "#ffc84c"]

TERRAIN = {"surface": "neon", "cover": ["#0c1030", "#1c8cac", "#38e8f0", "#a4fcff", "#ffffff"],
           "soil": ["#0c1030", "#242c5c", "#303a70", "#46548c"], "soil_style": "circuits", "light": "#e84ca8"}


def paint_far():
    scene = Scene(201)
    paint_sky(scene, ["#080a24", "#180f40", "#38185f", "#6c2478", "#b03c80", "#f0708c"], 214)
    paint_stars(scene, 90, 90, ["#ffffff", "#a4e8ff"])
    paint_glow(scene, 480, 176, 104, "#ff7ca0", 0.5)
    scene.stamp(make_scanline_sun(110), 425, 96)
    paint_skyline(scene, 232, (44, 104), (22, 40), ("#3c1c60", "#4c2470", "#642f80"), 0.2)
    paint_mist(scene, 150, 236, "#d04c90", 0.35)
    paint_skyline(scene, 244, (54, 136), (30, 54), ("#141440", "#1e1c54", "#30286c"), 0.38)
    paint_neon_grid(scene, 236)
    return scene


def make_scanline_sun(diameter):
    grid_y, grid_x = np.mgrid[0:diameter, 0:diameter]
    distance = np.hypot(grid_x - diameter / 2, grid_y - diameter / 2)
    level = (grid_y / diameter)[..., None]
    pixels = np.array(rgb("#ffd86c")) * (1 - level) + np.array(rgb("#ff4c90")) * level
    gap = np.clip((grid_y - diameter * 0.45) / diameter * 11, 0, 6)
    striped = (grid_y % 9) < gap  # tagli sempre piu' larghi verso il basso
    visible = (distance < diameter / 2) & ~striped
    return Image.fromarray(np.dstack([pixels, np.where(visible, 255, 0)]).astype(np.uint8), "RGBA")


def paint_skyline(scene, base, heights, widths, tones, lit_share):
    x = 0
    while x < WIDTH:
        width = int(scene.random.integers(*widths))
        height = int(scene.random.integers(*heights))
        tower = make_skyscraper(scene.random, width, height, tones, lit_share)
        scene.stamp(tower, x, base - tower.height)
        x += width - int(scene.random.integers(0, 6))


def make_skyscraper(random, width, height, tones, lit_share):
    """Grattacielo con finestre accese, a volte con spigolo al neon, gradone o antenna."""
    image, draw = blank(width, height + 22)
    shade, middle, light = tones
    top = 22
    draw.rectangle([0, top, width, image.height], fill=middle)
    draw.rectangle([0, top, 2, image.height], fill=light)
    draw.rectangle([width - width // 4, top, width, image.height], fill=shade)
    draw.line([0, top, width, top], fill=light)
    kind = random.random()
    neon = str(random.choice(NEONS))
    if kind < 0.4:
        draw.rectangle([width // 4, top - 9, width * 3 // 4, top], fill=middle)
        draw.line([width // 2, 0, width // 2, top - 9], fill=light)
        draw.rectangle([width // 2 - 1, 0, width // 2 + 1, 2], fill="#ff5c5c")
    elif kind < 0.7:
        draw.polygon([(0, top), (width, top - 16), (width, top)], fill=middle)
        draw.line([(0, top), (width, top - 16)], fill=neon)
    paint_facade_windows(draw, random, (5, top + 6, width - 3, image.height), [mix(n, middle, 0.35) for n in NEONS], lit_share)
    if kind > 0.55:
        draw.rectangle([width - 3, top, width - 2, image.height], fill=mix(neon, middle, 0.25))
    return image


def paint_neon_grid(scene, top):
    """Pavimento a griglia: le linee vanno verso l'orizzonte senza convergere, cosi' si ripete."""
    draw = ImageDraw.Draw(scene.image)
    draw.rectangle([0, top, WIDTH, HEIGHT], fill="#160f3c")
    for x in range(0, WIDTH, 32):
        draw.line([x, top, x, HEIGHT], fill="#7c3498")
    for y in (top, top + 3, top + 8, top + 16):
        draw.line([0, y, WIDTH, y], fill="#c44cb0")


def paint_near():
    scene = Scene(202)
    for x, width, height, neon in ((40, 64, 150, 2), (250, 50, 96, 1), (560, 74, 164, 2), (800, 56, 118, 1)):
        tower = make_server_tower(scene.random, width, height, NEONS[neon])
        paint_glow(scene, x + width // 2, 254 - height, 50, NEONS[neon], 0.35)
        scene.stamp(tower, x, 256 - height)
    for x, height, neon in ((170, 100, 1), (390, 124, 0), (690, 108, 3), (910, 92, 2)):
        tree = make_circuit_tree(height, NEONS[neon])
        paint_glow(scene, x + tree.width // 2, 254 - height + 24, 44, NEONS[neon], 0.3)
        scene.stamp(tree, x, 256 - height)
    draw = ImageDraw.Draw(scene.image)
    draw.rectangle([0, 248, WIDTH, HEIGHT], fill="#0e0f30")
    draw.line([0, 248, WIDTH, 248], fill="#5c44a8")
    return scene


def make_server_tower(random, width, height, neon):
    """Armadio di calcolatori con file di spie."""
    image, draw = blank(width, height)
    draw.rectangle([0, 0, width - 1, height], fill="#15173e")
    draw.rectangle([0, 0, 3, height], fill="#343a74")
    draw.rectangle([width - 9, 0, width - 1, height], fill="#0c0d2a")
    draw.rectangle([0, 0, width - 1, 1], fill=mix(neon, "#15173e", 0.35))
    draw.line([width - 10, 2, width - 10, height], fill=mix(neon, "#15173e", 0.4))
    for y in range(8, height - 6, 11):
        draw.rectangle([8, y, width - 15, y + 7], fill="#20245a")
        draw.line([8, y, width - 15, y], fill="#3c4484")
        for x in range(11, width - 18, 5):
            if random.random() < 0.5:
                draw.rectangle([x, y + 3, x + 1, y + 4], fill=str(random.choice(NEONS)))
    return image


def make_circuit_tree(height, neon):
    """Albero stilizzato: piste di circuito che salgono ad angolo retto e finiscono in una piazzola."""
    image, draw = blank(74, height)
    dim = mix(neon, "#15173e", 0.45)
    for trunk, reach, top in ((37, 0, 4), (34, -14, 16), (40, 14, 14), (31, -28, 34), (43, 28, 30)):
        bend = top + abs(reach) + 14
        draw.line([(trunk, height), (trunk, bend), (trunk + reach, bend - abs(reach)), (trunk + reach, top + 4)],
                  fill=dim, width=2)
        x = trunk + reach
        draw.ellipse([x - 4, top - 4, x + 4, top + 4], fill="#15173e", outline=neon)
        draw.rectangle([x - 1, top - 1, x + 1, top + 1], fill="#ffffff")
    return image
