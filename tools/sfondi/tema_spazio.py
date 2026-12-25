"""Stazione spaziale: nebulose, pianeti, suolo lunare e moduli abitati."""
import numpy as np
from PIL import Image, ImageDraw

from sfondi.cielo import paint_glow, paint_stars
from sfondi.forme import blank, make_ball, make_cylinder, make_flat_dome, paint_hills, periodic_noise, smooth_ridge
from sfondi.scena import HEIGHT, WIDTH, Scene, dither, mix, rgb

HULL = ("#4c5880", "#7484ac", "#a4b4d4")

TERRAIN = {"surface": "metal", "cover": ["#20285a", "#6478b4", "#a0b4dc", "#d4e0f4", "#ffffff"],
           "soil": ["#1c2246", "#363f6c", "#475282", "#6474a4"], "soil_style": "panels", "light": "#58e0f4"}


def paint_far():
    scene = Scene(191)
    paint_nebula(scene)
    paint_stars(scene, 420, 236, ["#ffffff", "#c8dcff", "#ffe8b8", "#ffc8ec"])
    paint_glow(scene, 260, 110, 96, "#ff9a70", 0.3)
    scene.stamp(make_ringed_planet(82), 180, 60)
    scene.stamp(make_ball(26, ["#24507c", "#3478a8", "#60acd0", "#b0e4f0"]), 560, 62)
    scene.stamp(make_ball(15, ["#6c5c80", "#9484a4", "#c8bcd0"]), 430, 130)
    station = make_far_station()
    scene.stamp(station, 660, 84)
    paint_hills(scene, smooth_ridge(scene.random, 226, 30, (2, 8)), ["#2c3060", "#3c4274", "#545c90"], 34)
    for x, width in ((90, 74), (430, 92), (800, 66)):
        dome = make_habitat(width)
        paint_glow(scene, x + width // 2, 214, width // 2 + 14, "#70d8f0", 0.35)
        scene.stamp(dome, x, 236 - dome.height)
    paint_moon_ground(scene, 236)
    return scene


def paint_nebula(scene):
    """Due nubi di gas su un cielo quasi nero, sfumate a retino."""
    pink = periodic_noise(scene.random, 26, 60)
    teal = periodic_noise(scene.random, 30, 70)
    sky = np.empty((HEIGHT, WIDTH, 3))
    sky[:] = rgb("#0a0c28")
    for cloud, colour in ((teal, "#1c5c84"), (pink, "#7c2c84")):
        amount = np.clip((cloud - 0.45) * 2.4, 0, 1) * 0.85
        amount = (np.floor(amount * 7 + dither(amount.shape) * 0.95) / 7)[..., None]
        sky = sky * (1 - amount) + np.array(rgb(colour)) * amount
    scene.fill(np.ones((HEIGHT, WIDTH), bool), sky)


def make_ringed_planet(diameter):
    """Gigante gassoso a fasce, con l'anello che passa davanti e dietro."""
    ball = np.asarray(make_ball(diameter, ["#7c3454", "#b45860", "#e88c68", "#ffc488"])).copy()
    rows = np.mgrid[0:diameter, 0:diameter][0]
    stripes = np.sin(rows / 4.2) + np.sin(rows / 2.3) * 0.5 > 0.55
    ball[stripes, :3] = ball[stripes, :3] * 0.82
    width = diameter * 2
    image, draw = blank(width, diameter)
    middle, centre = width // 2, diameter // 2
    ring = [middle - diameter * 0.92, centre - 15, middle + diameter * 0.92, centre + 15]
    draw.arc(ring, 180, 360, fill="#a88cc0", width=4)
    image.alpha_composite(Image.fromarray(ball, "RGBA"), (middle - diameter // 2, 0))
    draw = ImageDraw.Draw(image)
    draw.arc(ring, 0, 180, fill="#e4cce8", width=4)
    draw.arc([ring[0] + 7, ring[1] + 3, ring[2] - 7, ring[3] - 3], 0, 180, fill="#8c70a8", width=1)
    return image.rotate(-14, expand=True)


def make_far_station():
    """Stazione orbitante: anello, traliccio e pannelli solari."""
    image, draw = blank(170, 70)
    for x in (0, 118):
        draw.rectangle([x, 22, x + 50, 46], fill="#24407c")
        draw.rectangle([x, 22, x + 50, 23], fill="#6c94d0")
        for column in range(x, x + 51, 10):
            draw.line([column, 22, column, 46], fill="#6c94d0")
        draw.line([x, 34, x + 50, 34], fill="#6c94d0")
    draw.rectangle([48, 31, 122, 36], fill=HULL[1])
    draw.ellipse([54, 4, 114, 64], outline=HULL[0], width=9)
    draw.ellipse([54, 4, 113, 62], outline=HULL[1], width=6)
    draw.arc([54, 4, 113, 62], 160, 300, fill=HULL[2], width=2)
    draw.ellipse([74, 24, 94, 44], fill=HULL[1])
    draw.ellipse([75, 25, 88, 38], fill=HULL[2])
    for x, y in ((60, 20), (84, 6), (104, 20), (60, 46), (84, 59), (104, 46)):
        draw.rectangle([x, y, x + 2, y + 1], fill="#ffe49c")
    return image


def make_habitat(width):
    """Cupola trasparente con una serra dentro."""
    image = make_flat_dome(width, width // 2, ["#1c4c70", "#2c7090", "#50a0b0", "#a0dce0"])
    draw = ImageDraw.Draw(image)
    base = image.height
    for x in range(width // 5, width - 8, 11):
        draw.ellipse([x, base - 16, x + 11, base - 4], fill="#2c7c64")
        draw.ellipse([x + 1, base - 16, x + 7, base - 9], fill="#54b478")
    for x in (width // 4, width // 2, width * 3 // 4):
        draw.line([width // 2, 0, x, base], fill="#c8f0f4")
    draw.rectangle([0, base - 5, width, base], fill=HULL[1])
    draw.line([0, base - 5, width, base - 5], fill=HULL[2])
    return image


def paint_moon_ground(scene, base):
    paint_hills(scene, smooth_ridge(scene.random, base + 4, 10, (2, 7)), ["#3c4270", "#545c8c", "#7c84b0"], 24)
    for _ in range(26):
        width = int(scene.random.integers(10, 40))
        crater, draw = blank(width, width // 4 + 2)
        draw.ellipse([0, 0, width - 1, width // 4 + 1], fill="#8c94bc")
        draw.ellipse([1, 1, width - 2, width // 4], fill="#343a68")
        scene.stamp(crater, scene.random.integers(0, WIDTH), scene.random.integers(base + 4, 262))


def paint_near():
    scene = Scene(192)
    for x, width in ((70, 150), (560, 180)):
        module = make_module(width)
        scene.stamp(module, x, 254 - module.height)
    scene.stamp(make_antenna(140), 330, 254 - 140)
    scene.stamp(make_antenna(104), 850, 254 - 104)
    for x in (420, 790):
        scene.stamp(make_solar_panel(), x, 254 - 60)
    paint_hills(scene, smooth_ridge(scene.random, 253, 9, (3, 9)), ["#1c2248", "#2c3460", "#4c5684"], 14)
    return scene


def make_module(width):
    """Modulo cilindrico su zampe, con oblo' illuminati."""
    image, draw = blank(width, 92)
    tones = ("#2e3860", "#48567e", "#6a7aa2")
    body = make_cylinder(56, width - 16, tones).transpose(Image.ROTATE_270).transpose(Image.FLIP_LEFT_RIGHT)
    for x in (24, width - 34):
        draw.polygon([(x, 56), (x + 8, 56), (x + 12, 92), (x - 4, 92)], fill="#2c3660")
    image.paste(body, (8, 8))
    for x in (0, width - 12):
        draw.rounded_rectangle([x, 12, x + 11, 60], 4, fill=tones[1])
        draw.line([x + 2, 15, x + 2, 56], fill=tones[2])
    for x in range(26, width - 30, 26):
        draw.ellipse([x, 24, x + 15, 39], fill="#242c54")
        draw.ellipse([x + 2, 26, x + 13, 37], fill="#ffd884")
        draw.rectangle([x + 4, 28, x + 6, 30], fill="#fffbe0")
        draw.line([x + 20, 9, x + 20, 62], fill=tones[0])
    draw.rectangle([10, 50, width - 11, 52], fill="#e07048")
    return image


def make_antenna(height):
    image, draw = blank(50, height)
    draw.line([25, 30, 14, height], fill="#4c5880", width=2)
    draw.line([25, 30, 36, height], fill="#4c5880", width=2)
    for y in range(44, height, 14):
        spread = (y - 30) / (height - 30) * 11
        draw.line([25 - spread, y, 25 + spread, y], fill="#7484ac")
        draw.line([25 - spread, y, 25 + spread, y + 14], fill="#4c5880")
    draw.pieslice([4, 2, 46, 44], 130, 310, fill=HULL[1])
    draw.pieslice([7, 5, 43, 41], 130, 310, fill=HULL[2])
    draw.line([25, 23, 38, 36], fill="#ffffff")
    draw.rectangle([37, 35, 40, 38], fill="#ff5c5c")
    return image


def make_solar_panel():
    image, draw = blank(90, 60)
    draw.rectangle([42, 30, 47, 60], fill="#4c5880")
    draw.polygon([(16, 4), (89, 4), (73, 38), (0, 38)], fill="#7484ac")
    draw.polygon([(18, 6), (86, 6), (71, 36), (3, 36)], fill="#2c4c94")
    for x in range(18, 90, 14):
        draw.line([x, 6, x - 15, 36], fill="#6c94d0")
    draw.line([10, 21, 79, 21], fill="#6c94d0")
    draw.polygon([(24, 8), (34, 8), (24, 19), (18, 19)], fill=mix("#2c4c94", "#ffffff", 0.35))
    return image
