"""Cielo: sfumature a retino, nuvole, stelle, aloni e luna."""
import numpy as np
from PIL import Image, ImageDraw

from sfondi.scena import HEIGHT, WIDTH, dither, mix, rgb


def paint_sky(scene, colours, bottom=HEIGHT, bands=22):
    level = np.repeat(np.linspace(0, 1, bottom)[:, None], WIDTH, axis=1)
    level = np.clip(np.floor(level * bands + dither(level.shape) * 0.9) / bands, 0, 1)
    stops = np.linspace(0, 1, len(colours))
    channels = [np.interp(level, stops, [rgb(c)[i] for c in colours]) for i in range(3)]
    sky = np.zeros((HEIGHT, WIDTH, 3))
    sky[:bottom] = np.stack(channels, axis=-1)
    sky[bottom:] = rgb(colours[-1])
    scene.fill(np.ones((HEIGHT, WIDTH), bool), sky)


def make_cloud(random, width, tones):
    """Nuvola a sbuffi: tones va dall'ombra alla luce."""
    height = max(10, width // 3)
    grid_y = np.mgrid[0:height, 0:width][0]
    top = np.full(width, float(height))
    for _ in range(5 + width // 12):
        centre = random.uniform(0.12, 0.88) * width
        radius = random.uniform(0.10, 0.20) * width * (1 - 1.1 * abs(centre / width - 0.5))
        puff = height * 0.9 - np.sqrt(np.clip(radius ** 2 - (np.arange(width) - centre) ** 2, 0, None)) * 1.5
        inside = np.abs(np.arange(width) - centre) < radius
        top[inside] = np.minimum(top[inside], puff[inside])
    top = np.round(np.maximum(top, 0) / 2) * 2
    shape = (grid_y >= top) & (grid_y < height * 0.9)
    depth = (grid_y - top) / height + random.normal(0, 0.05, (height, width))
    tone = np.clip((1 - depth * 2.1) * len(tones), 0, len(tones) - 1).astype(int)
    palette = np.array([rgb(c) for c in tones])
    pixels = np.dstack([palette[tone], np.where(shape, 255, 0)]).astype(np.uint8)
    return Image.fromarray(pixels, "RGBA")


def paint_clouds(scene, count, rows, widths, tones):
    for index in range(count):
        width = int(scene.random.integers(*widths))
        x = (index + scene.random.uniform(0, 0.7)) * WIDTH / count
        scene.stamp(make_cloud(scene.random, width, tones), x, scene.random.integers(*rows))


def paint_stars(scene, count, bottom, colours):
    draw = ImageDraw.Draw(scene.image)
    for _ in range(count):
        x, y = int(scene.random.integers(2, WIDTH - 2)), int(scene.random.integers(2, bottom))
        colour = str(scene.random.choice(colours))
        draw.point((x, y), fill=colour)
        if scene.random.random() < 0.12:
            draw.point([(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)], fill=mix(colour, "#28408a", 0.45))


def paint_glow(scene, x, y, radius, colour, strength=0.5):
    """Alone luminoso a gradini."""
    grid_y, grid_x = np.mgrid[-radius:radius + 1, -radius:radius + 1]
    distance = np.sqrt(grid_x ** 2 + grid_y ** 2) / radius
    alpha = np.clip(np.ceil((1 - distance) * 6) / 6, 0, 1) ** 1.6 * 255 * strength
    pixels = np.dstack([np.full_like(alpha, channel) for channel in rgb(colour)] + [alpha]).astype(np.uint8)
    scene.stamp(Image.fromarray(pixels, "RGBA"), x - radius, y - radius)


def make_moon(radius):
    image = Image.new("RGBA", (2 * radius + 1, 2 * radius + 1))
    draw = ImageDraw.Draw(image)
    draw.ellipse([0, 0, 2 * radius, 2 * radius], fill="#dfe6ff")
    draw.ellipse([1, 1, 2 * radius - 6, 2 * radius - 5], fill="#fffdf0")
    for x, y, size in ((9, 12, 3), (20, 8, 2), (17, 21, 4), (8, 23, 2)):
        draw.ellipse([x, y, x + size, y + size], fill="#d3daf6")
    return image
