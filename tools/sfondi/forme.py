"""Forme di base riusate da piu' temi: rilievi morbidi, cilindri, pareti di roccia, foschia, neon."""
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

from sfondi.scena import HEIGHT, WIDTH, dither, mix, rgb


def blank(width, height):
    image = Image.new("RGBA", (int(width), int(height)))
    return image, ImageDraw.Draw(image)


def rows_grid():
    return np.mgrid[0:HEIGHT, 0:WIDTH][0]


def smooth_ridge(random, base, height, waves=(1, 5)):
    """Profilo periodico a gobbe morbide (dune, colline, banchi di nuvole)."""
    x = np.arange(WIDTH) / WIDTH * 2 * np.pi
    profile = sum(np.sin(x * wave + random.uniform(0, 2 * np.pi)) * random.uniform(0.6, 1) / wave
                  for wave in range(*waves))
    profile = (profile - profile.min()) / (profile.max() - profile.min())
    return np.round(base - profile * height)


def paint_hills(scene, profile, tones, depth=60):
    """Riempie sotto al profilo sfumando a retino; tones va dal fondo scuro alla cima chiara."""
    grid_y = rows_grid()
    level = 1 - np.clip((grid_y - profile) / depth, 0, 1)
    index = np.floor(level * (len(tones) - 1) + dither(level.shape) * 0.95).astype(int)
    palette = np.array([rgb(tone) for tone in tones], float)
    scene.fill(grid_y >= profile, palette[np.clip(index, 0, len(tones) - 1)])


def periodic_noise(random, blur_rows, blur_columns):
    """Macchie casuali da 0 a 1 che si richiudono sui bordi."""
    noise = ndimage.gaussian_filter(random.normal(0, 1, (HEIGHT, WIDTH)), (blur_rows, blur_columns), mode="wrap")
    return (noise - noise.min()) / (noise.max() - noise.min())


def paint_rock_wall(scene, mask, tones, roughness=1.0):
    """Roccia a sfaccettature: la luce arriva dall'alto a sinistra."""
    noise = periodic_noise(scene.random, 5, 8) * 0.6 + periodic_noise(scene.random, 2, 3) * 0.4
    slope = noise - np.roll(noise, (3, 3), axis=(0, 1))
    slope = slope / (slope.std() + 1e-6) * roughness
    level = np.clip(1.5 + slope * 0.9 + dither(noise.shape) * 0.5, 0, len(tones) - 1).astype(int)
    scene.fill(mask, np.array([rgb(tone) for tone in tones], float)[level])


def paint_mist(scene, top, bottom, colour, strength=0.5):
    """Banchi di foschia orizzontali, semitrasparenti e a gradini."""
    grid_y = rows_grid()
    height = bottom - top
    band = np.clip(np.sin(np.clip((grid_y - top) / height, 0, 1) * np.pi), 0, 1)
    density = band * (0.35 + periodic_noise(scene.random, 4, 40))
    alpha = np.clip(np.floor(density * 5 + dither(density.shape) * 0.6) / 5, 0, 1) * 255 * strength
    pixels = np.zeros((HEIGHT, WIDTH, 4), np.uint8)
    pixels[..., :3] = rgb(colour)
    pixels[..., 3] = alpha
    scene.image.alpha_composite(Image.fromarray(pixels, "RGBA"))


def make_cylinder(width, height, tones):
    """Cilindro verticale (tubi, colonne, bastoncini); tones = (ombra, medio, luce)."""
    image, draw = blank(width, height)
    shade, middle, light = tones
    for x in range(width):
        across = x / max(1, width - 1)
        tone = middle
        if across < 0.08 or across > 0.72:
            tone = shade
        elif 0.18 < across < 0.38:
            tone = light
        draw.line([x, 0, x, height], fill=tone)
    draw.line([width - 1, 0, width - 1, height], fill=mix(shade, "#000000", 0.35))
    return image


def make_flat_dome(width, height, tones):
    """Cupola o gobba piena: tones va dall'ombra alla luce."""
    image, _ = blank(width, height)
    grid_y, grid_x = np.mgrid[0:height, 0:width]
    across = (grid_x - (width - 1) / 2) / (width / 2)
    down = (grid_y - height) / height
    inside = across ** 2 + down ** 2 <= 1
    light = -across * 0.55 - down * 0.75 + (dither(inside.shape) - 0.5) * 0.25
    index = np.clip(light * len(tones), 0, len(tones) - 1).astype(int)
    palette = np.array([rgb(tone) for tone in tones])
    pixels = np.dstack([palette[index], np.where(inside, 255, 0)]).astype(np.uint8)
    image.paste(Image.fromarray(pixels, "RGBA"), (0, 0))
    return image


def make_ball(diameter, tones):
    """Sfera ombreggiata a retino, con la luce in alto a sinistra."""
    grid_y, grid_x = np.mgrid[0:diameter, 0:diameter]
    across = (grid_x - (diameter - 1) / 2) / (diameter / 2)
    down = (grid_y - (diameter - 1) / 2) / (diameter / 2)
    inside = across ** 2 + down ** 2 <= 1
    light = 0.5 - across * 0.4 - down * 0.4 + (dither(inside.shape) - 0.5) * 0.18
    index = np.clip(light * len(tones), 0, len(tones) - 1).astype(int)
    palette = np.array([rgb(tone) for tone in tones])
    return Image.fromarray(np.dstack([palette[index], np.where(inside, 255, 0)]).astype(np.uint8), "RGBA")


def make_crystals(random, width, height, tones):
    """Ciuffo di cristalli a punta; tones = (ombra, medio, luce, riflesso)."""
    image, draw = blank(width, height)
    for _ in range(5):
        base = random.uniform(0.3, 0.7) * width
        lean = (base / width - 0.5) * width * 1.1
        tall = height * random.uniform(0.5, 0.95)
        half = max(2, width * random.uniform(0.07, 0.13))
        tip = (base + lean, height - tall)
        draw.polygon([(base - half, height), (base + lean - half, height - tall * 0.78), tip, (base, height)],
                     fill=tones[2])
        draw.polygon([(base, height), tip, (base + lean + half, height - tall * 0.78), (base + half, height)],
                     fill=tones[0])
        draw.line([(base - half * 0.3, height), (base + lean - half * 0.3, height - tall * 0.75)], fill=tones[3])
        draw.line([(base + half * 0.3, height), (base + lean + half * 0.3, height - tall * 0.75)], fill=tones[1])
    return image


def make_dead_tree(random, size, colour, light):
    """Albero secco e contorto, disegnato ramo per ramo."""
    image, draw = blank(size * 1.3, size)

    def grow(x, y, angle, length, thickness):
        if length < 5:
            return
        end_x, end_y = x + np.cos(angle) * length, y - np.sin(angle) * length
        draw.line([x, y, end_x, end_y], fill=colour, width=int(max(1, thickness)))
        if thickness > 2.5:
            draw.line([x - thickness / 2 + 1, y, end_x - thickness / 2 + 1, end_y], fill=light)
        for side in (-1, 1):
            bend = side * random.uniform(0.3, 0.75)
            grow(end_x, end_y, angle + bend, length * random.uniform(0.6, 0.78), thickness * 0.62)

    grow(image.width / 2, size, np.pi / 2 + random.uniform(-0.1, 0.1), size * 0.3, size / 11)
    return image


def paint_facade_windows(draw, random, box, colours, lit_share, step=(6, 8), size=(2, 3)):
    """Finestre a griglia su una facciata, accese solo in parte."""
    left, top, right, bottom = box
    for x in range(int(left), int(right) - size[0], step[0]):
        for y in range(int(top), int(bottom) - size[1], step[1]):
            if random.random() < lit_share:
                draw.rectangle([x, y, x + size[0], y + size[1]], fill=str(random.choice(colours)))
