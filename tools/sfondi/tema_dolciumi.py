"""Paese dei dolciumi: montagne di gelato, lecca-lecca, bastoncini di zucchero e glassa."""
import numpy as np
from PIL import Image, ImageDraw

from sfondi.cielo import paint_clouds, paint_sky
from sfondi.forme import blank, make_flat_dome, paint_hills, rows_grid, smooth_ridge
from sfondi.scena import WIDTH, Scene, mix, rgb

ICE_CREAMS = [
    ["#c878a8", "#e498bc", "#f8b8d0", "#ffd8e4"],
    ["#78bca8", "#98d4bc", "#b8e8d0", "#dcf8e8"],
    ["#d4b078", "#ecca90", "#fae0ac", "#fff2d0"],
    ["#9c7c74", "#b4948a", "#ccb0a4", "#e4ccbe"],
]
SPRINKLES = ["#ff6c94", "#5cb4e8", "#ffd24c", "#8c6cd8", "#ffffff"]
LOLLIPOPS = [("#e84878", "#ffd4e0"), ("#4c9cdc", "#d8f0ff"), ("#8858c8", "#f0dcff"), ("#ee8834", "#fff0b8")]

TERRAIN = {"surface": "frosting", "cover": ["#9c2c64", "#e0588c", "#ff86ac", "#ffb0c8", "#ffe4ec"],
           "soil": ["#6c3828", "#a8683c", "#cc8c50", "#e8b478"], "soil_style": "cake"}


def paint_far():
    scene = Scene(181)
    paint_sky(scene, ["#84b4f0", "#acc4f4", "#d4c8f4", "#f8cce4", "#ffdcd8", "#fff0d0"], 220)
    paint_clouds(scene, 8, (42, 104), (60, 150), ["#ecaccc", "#f6c4dc", "#fddcea", "#fff4f8"])
    for index, (x, width, height) in enumerate(((40, 240, 104), (330, 200, 78), (560, 270, 118), (820, 190, 84))):
        scoop = make_ice_cream_mountain(scene.random, width, height, ICE_CREAMS[index])
        scene.stamp(scoop, x, 226 - height)
    for index, x in enumerate((20, 292, 520, 800)):
        cone = make_ice_cream_cone(ICE_CREAMS[(index + 1) % 3])
        scene.stamp(cone, x, 232 - cone.height)
    paint_hills(scene, smooth_ridge(scene.random, 232, 24, (2, 7)), ["#d4a0d0", "#e4b4d8", "#f4cce4"], 28)
    paint_chocolate_river(scene, 232, 244)
    paint_hills(scene, smooth_ridge(scene.random, 250, 12, (2, 8)), ["#b878b4", "#cc8cc0", "#e4a8d0"], 16)
    return scene


def make_ice_cream_mountain(random, width, height, tones):
    """Gobba di gelato con sciroppo che cola dalla cima e codette."""
    image = make_flat_dome(width, height, tones)
    pixels = np.asarray(image).copy()
    columns = np.arange(width)
    drip = height * 0.3 + np.sin(columns / 9) * 5 + np.sin(columns / 4.1 + width) * 4
    rows = np.mgrid[0:height, 0:width][0]
    top = height - height * np.sqrt(np.clip(1 - ((columns - width / 2) / (width / 2)) ** 2, 0, 1))
    syrup = (rows < drip) & (pixels[..., 3] > 0)
    pixels[syrup, :3] = rgb(mix(tones[0], "#7c3c50", 0.45))
    pixels[syrup & (rows < top + 4), :3] = rgb(mix(tones[1], "#b86478", 0.4))
    image = Image.fromarray(pixels, "RGBA")
    draw = ImageDraw.Draw(image)
    for _ in range(width // 4):
        x, y = random.uniform(0.12, 0.88) * width, random.uniform(0.15, 0.95) * height
        if image.getpixel((int(x), int(y)))[3]:
            colour = mix(str(random.choice(SPRINKLES)), tones[2], 0.35)
            draw.line([x, y, x + random.uniform(-3, 3), y + random.uniform(1, 3)], fill=colour)
    return image


def make_ice_cream_cone(tones):
    image, draw = blank(44, 104)
    draw.polygon([(4, 38), (40, 38), (22, 104)], fill="#d8a468")
    draw.polygon([(26, 38), (40, 38), (22, 104)], fill="#b88050")
    for offset in range(-30, 44, 9):
        draw.line([offset, 38, offset + 30, 104], fill="#b07848")
        draw.line([offset + 30, 38, offset, 104], fill="#b07848")
    mask = Image.new("L", image.size)
    ImageDraw.Draw(mask).polygon([(4, 38), (40, 38), (22, 104)], fill=255)
    image.putalpha(mask)
    image.alpha_composite(make_flat_dome(42, 34, tones), (1, 6))
    draw = ImageDraw.Draw(image)
    draw.ellipse([17, 0, 26, 9], fill="#e04868")
    draw.point((20, 3), fill="#ffd0d8")
    return image


def paint_chocolate_river(scene, top, bottom):
    grid_y = rows_grid()
    river = (grid_y >= top) & (grid_y < bottom)
    scene.fill(river, "#8c5444")
    scene.fill(river & (grid_y == top), "#d49c80")
    for _ in range(150):
        dash, draw = blank(scene.random.integers(5, 20), 1)
        draw.line([0, 0, 20, 0], fill="#b07860" if scene.random.random() < 0.6 else "#6c3c38")
        scene.stamp(dash, scene.random.integers(0, WIDTH), scene.random.integers(top + 2, bottom))


def paint_near():
    scene = Scene(182)
    for index, (x, size, height) in enumerate(((50, 58, 132), (240, 44, 88), (470, 64, 146), (640, 46, 98), (850, 54, 122))):
        lollipop = make_lollipop(size, height, LOLLIPOPS[index % 4])
        scene.stamp(lollipop, x, 256 - height)
    for x, height in ((150, 104), (370, 78), (760, 112)):
        scene.stamp(make_candy_cane(height), x, 256 - height)
    for index, x in enumerate((120, 210, 330, 440, 560, 610, 720, 820, 930)):
        tones = [mix(LOLLIPOPS[index % 4][0], "#5c2050", 0.35), LOLLIPOPS[index % 4][0],
                 mix(*LOLLIPOPS[index % 4], 0.45), LOLLIPOPS[index % 4][1]]
        gumdrop = make_flat_dome(24, 22, tones)
        scene.stamp(gumdrop, x, 254 - gumdrop.height)
    paint_hills(scene, smooth_ridge(scene.random, 253, 9, (4, 11)), ["#a04c88", "#c468a0", "#f0a0c4"], 12)
    return scene


def make_lollipop(size, height, colours):
    """Lecca-lecca a spirale."""
    image, draw = blank(size, height)
    draw.rectangle([size // 2 - 2, size - 3, size // 2 + 2, height], fill="#fff4ec")
    draw.rectangle([size // 2 + 1, size - 3, size // 2 + 2, height], fill="#d8a8b8")
    grid_y, grid_x = np.mgrid[0:size, 0:size] - (size - 1) / 2
    distance, angle = np.hypot(grid_x, grid_y), np.arctan2(grid_y, grid_x)
    swirl = np.sin(angle * 3 + distance / size * 13) > 0
    pixels = np.where(swirl[..., None], rgb(colours[0]), rgb(colours[1]))
    edge = distance > size / 2 - 2.5
    pixels[edge] = rgb(mix(colours[0], "#401030", 0.4))
    shine = (np.hypot(grid_x + size * 0.17, grid_y + size * 0.2) < size * 0.09)
    pixels[shine] = (255, 255, 255)
    disc = np.dstack([pixels, np.where(distance <= size / 2, 255, 0)]).astype(np.uint8)
    image.alpha_composite(Image.fromarray(disc, "RGBA"), (0, 0))
    return image


def make_candy_cane(height):
    width, thick = 46, 11
    grid_y, grid_x = np.mgrid[0:height, 0:width]
    radius = width / 2
    distance = np.hypot(grid_x - radius, grid_y - radius)
    hook = (distance <= radius) & (distance >= radius - thick) & (grid_y <= radius)
    stick = (grid_x < thick) & (grid_y > radius)
    tail = (grid_x >= width - thick) & (grid_y > radius) & (grid_y < radius + 10)
    shape = hook | stick | tail
    stripes = (grid_x + grid_y) % 16 < 8
    pixels = np.where(stripes[..., None], rgb("#e0405c"), rgb("#fff6f4"))
    shade = shape & ~np.roll(shape, -3, axis=1)
    pixels[shade] = pixels[shade] * 0.72
    return Image.fromarray(np.dstack([pixels, np.where(shape, 255, 0)]).astype(np.uint8), "RGBA")
