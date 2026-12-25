"""Valle degli arcobaleni: archi colorati, colline pastello e fiori giganti."""
import numpy as np
from PIL import Image

from sfondi.cielo import make_cloud, paint_clouds, paint_sky, paint_stars
from sfondi.forme import blank, make_ball, paint_hills, smooth_ridge
from sfondi.scena import WIDTH, Scene, mix, rgb

RAINBOW = ["#ff6f7f", "#ffa45c", "#ffe066", "#86dc7c", "#63c6f0", "#7f8cf0", "#c184ec"]
PASTEL_TREES = [
    ["#8c4a9a", "#b866b4", "#e08ac8", "#f8b4dc"],
    ["#2f8f98", "#4cb4ac", "#7cd4b8", "#b4f0cc"],
    ["#c06a4c", "#e8905c", "#fbb874", "#ffe0a4"],
]

TERRAIN = {"surface": "grass", "cover": ["#17645a", "#1f9468", "#44c06c", "#8ce070", "#dcfc98"],
           "soil": ["#6a3f8c", "#a85cb0", "#d07cb8", "#f0a4c0"], "soil_style": "rainbow",
           "stripes": ["#e0607a", "#ee9258", "#eccc5c", "#6cc478", "#58acdc", "#8078d8"]}


def paint_far():
    scene = Scene(141)
    paint_sky(scene, ["#5a78e0", "#7ca4ee", "#a4ccf6", "#d0e0fa", "#f4dcf0", "#ffd4dc"], 220)
    paint_stars(scene, 70, 90, ["#ffffff", "#fff4c0"])
    paint_clouds(scene, 7, (40, 90), (50, 120), ["#b8b4ec", "#d0ccf6", "#e8e0fc", "#fdf4ff"])
    for x, y, radius, opacity in ((90, 66, 170, 205), (560, 96, 130, 190), (790, 116, 104, 160)):
        scene.stamp(make_rainbow(radius, opacity), x, y)
    paint_hills(scene, smooth_ridge(scene.random, 216, 40, (2, 6)), ["#a4c8ec", "#a8b0ec", "#b8a0e4"], 46)
    for x in (110, 420, 575, 805, 985):  # i piedi degli arcobaleni finiscono in uno sbuffo
        paint_puff(scene, x, 196)
    paint_hills(scene, smooth_ridge(scene.random, 230, 34, (1, 6)), ["#7cc4d4", "#84d0c0", "#98dcb4"], 40)
    paint_hills(scene, smooth_ridge(scene.random, 242, 22, (2, 7)), ["#58b0a8", "#68c49c", "#8cd89c"], 28)
    for x in range(20, WIDTH, 80):
        tones = PASTEL_TREES[(x // 80) % 3]
        tree = make_ball_tree(int(scene.random.integers(26, 40)), [mix(tone, "#a8c8e4", 0.4) for tone in tones])
        scene.stamp(tree, x + scene.random.integers(-14, 14), 246 - tree.height)
    return scene


def paint_puff(scene, x, y):
    scene.stamp(make_cloud(scene.random, 84, ["#c4c0f0", "#dcd8fa", "#f0ecff", "#ffffff"]), x - 42, y)


def make_rainbow(radius, opacity):
    """Mezzo arco a bande nette; il bordo superiore di ogni banda prende luce."""
    band = max(3, radius // 24)
    grid_y, grid_x = np.mgrid[0:radius, 0:2 * radius]
    distance = np.sqrt((grid_x - radius) ** 2 + (grid_y - radius) ** 2)
    index = np.floor((radius - distance) / band).astype(int)
    inside = (index >= 0) & (index < len(RAINBOW))
    palette = np.array([rgb(colour) for colour in RAINBOW])
    colours = palette[np.clip(index, 0, len(RAINBOW) - 1)]
    # L'arco svanisce verso terra, come quelli veri.
    fade = np.clip(np.ceil((1.25 - grid_y / radius) * 6) / 6, 0.35, 1)
    alpha = np.where(inside, opacity * fade, 0)
    return Image.fromarray(np.dstack([colours, alpha]).astype(np.uint8), "RGBA")


def make_ball_tree(size, tones):
    image, draw = blank(size, int(size * 1.7))
    middle = size // 2
    draw.rectangle([middle - 2, size - 4, middle + 2, image.height], fill="#7a5a90")
    draw.line([middle - 2, size - 4, middle - 2, image.height], fill="#b090c0")
    image.alpha_composite(make_ball(size, tones), (0, 0))
    return image


def paint_near():
    scene = Scene(142)
    for index, x in enumerate((60, 270, 430, 640, 850)):
        size = int(scene.random.integers(58, 84))
        tree = make_ball_tree(size, PASTEL_TREES[index % 3])
        scene.stamp(tree, x, 254 - tree.height)
    for index, x in enumerate(range(20, WIDTH, 64)):
        flower = make_tulip(int(scene.random.integers(26, 48)), RAINBOW[index % len(RAINBOW)])
        scene.stamp(flower, x + scene.random.integers(-14, 14), 256 - flower.height)
    paint_hills(scene, smooth_ridge(scene.random, 253, 12, (3, 10)), ["#176058", "#1f8468", "#38a874"], 16)
    return scene


def make_tulip(height, colour):
    image, draw = blank(17, height)
    draw.rectangle([7, 12, 9, height], fill="#1f8468")
    draw.polygon([(8, height), (1, height - 14), (3, height - 4)], fill="#2c9c70")
    draw.polygon([(8, height), (15, height - 16), (13, height - 4)], fill="#176058")
    draw.polygon([(2, 3), (5, 6), (8, 0), (11, 6), (14, 3), (14, 12), (10, 16), (6, 16), (2, 12)], fill=colour)
    draw.line([(4, 7), (4, 12)], fill=mix(colour, "#ffffff", 0.55))
    draw.polygon([(11, 6), (14, 3), (14, 12), (10, 16)], fill=mix(colour, "#6a3f8c", 0.35))
    return image
