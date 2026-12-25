"""Rilievi, alberi, foglie, rocce e acqua."""
import numpy as np
from PIL import Image, ImageDraw

from sfondi.scena import HEIGHT, LIFT, WIDTH, dither, rgb

LEAF = {  # toni dal piu' scuro al piu' chiaro
    "campus": ["#174a3c", "#25683b", "#3f8a35", "#6fb02f", "#a9d13c"],
    "campus-far": ["#1f5a63", "#2c7468", "#3f8f62", "#62a95a", "#8cc25b"],
    "tramonto": ["#2a2350", "#3b3a5e", "#4c6a4c", "#7f963c", "#c9b648"],
    "tramonto-far": ["#4a2f74", "#5f3d84", "#7a4f8c", "#9c648f", "#c98490"],
    "neve": ["#1d3b6e", "#2f5c94", "#6f9fd0", "#b9d8f2", "#f4fbff"],
    "neve-far": ["#4a76ae", "#6a96c8", "#8fb6dc", "#cfe4f6", "#f4fbff"],
    "notte": ["#0a1030", "#101c44", "#173056", "#1f4a60", "#2f6a68"],
    "giungla": ["#07231f", "#0d3a2a", "#1a5a30", "#38802f", "#79b03a"],
    "giungla-far": ["#0e3b3c", "#165049", "#226753", "#35805a", "#569a62"],
    "aperitivo": ["#2b2144", "#354a3a", "#4f7434", "#86a035", "#d3c549"],
    "aperitivo-far": ["#5b3570", "#74457a", "#8d5a78", "#a87770", "#cf9a6c"],
}

FLOWER_COLOURS = ["#ff5f94", "#ff8fb4", "#ffc83d", "#ff7a3d", "#fff0c8"]


def ridge(random, base, height, waves=(2, 9)):
    """Profilo periodico: riga del bordo superiore per ogni colonna."""
    x = np.arange(WIDTH) / WIDTH * 2 * np.pi
    profile = np.zeros(WIDTH)
    for wave in range(*waves):
        # Il seno raddrizzato (arcsin) da' creste a punta, da montagna.
        crest = np.arcsin(np.sin(x * wave + random.uniform(0, 2 * np.pi))) / (np.pi / 2)
        profile += crest * random.uniform(0.6, 1) / wave ** 0.9
    profile = (profile - profile.min()) / (profile.max() - profile.min())
    return np.round((base - profile * height) / 2) * 2


def paint_mountains(scene, profile, tones, haze, snow=None):
    """Montagne sfaccettate: il versante a sinistra prende luce, quello a destra e' in ombra."""
    grid_y = np.mgrid[0:HEIGHT, 0:WIDTH][0]
    slope = np.roll(profile, -3) - np.roll(profile, 3)
    lean = np.zeros((HEIGHT, WIDTH))
    for row in range(HEIGHT):  # le facce scendono in diagonale
        lean[row] = np.roll(slope, (row // 5) % 7 - 3)
    noise = np.kron(scene.random.normal(0, 1.6, (HEIGHT // 3, WIDTH // 6)), np.ones((3, 6)))
    tone = np.clip(1.5 + (lean + noise) / 3.2, 0, len(tones) - 1).astype(int)
    colours = np.array([rgb(c) for c in tones], float)[tone]
    if snow:
        shade, light = snow
        limit = 12 + 7 * np.sin(np.arange(WIDTH) * 2 * np.pi * 60 / WIDTH)
        capped = grid_y - profile + noise * 1.5 < limit
        bright = np.where((lean + noise)[..., None] < 0.5, rgb(light), rgb(shade))
        colours = np.where(capped[..., None], bright, colours)
    amount = np.clip((grid_y - profile) / 90, 0, 1)
    amount = (np.floor(amount * 7 + dither(amount.shape)) / 7).clip(0, 0.85)[..., None]
    colours = colours * (1 - amount) + np.array(rgb(haze)) * amount
    scene.fill(grid_y >= profile, colours)


def make_foliage(random, width, height, tones, density=1.0, flowers=0.0):
    """Massa di foglie: ciuffi sovrapposti, scuri dietro e in basso, chiari davanti e in alto."""
    pad = 8
    image = Image.new("RGBA", (width + 2 * pad, height + 2 * pad))
    draw = ImageDraw.Draw(image)
    count = int(width * height / 26 * density) + 8
    for tone in range(len(tones)):
        share = [0.9, 0.9, 0.8, 0.55, 0.28][tone]
        for _ in range(int(count * share)):
            angle, reach = random.uniform(0, 2 * np.pi), np.sqrt(random.uniform(0, 1))
            reach *= 1 - tone * 0.05
            x = pad + width / 2 + np.cos(angle) * reach * width / 2 - tone * width * 0.018
            y = pad + height / 2 + np.sin(angle) * reach * height / 2 - tone * height * 0.055
            radius = max(1.0, random.uniform(1.6, 4.2) - tone * 0.55)
            draw.ellipse([x - radius, y - radius * 0.8, x + radius, y + radius * 0.8], fill=tones[tone])
    for _ in range(int(count * flowers)):
        x, y = pad + random.uniform(0.1, 0.9) * width, pad + random.uniform(0.15, 0.8) * height
        if image.getpixel((int(x), int(y)))[3]:
            draw_flower(draw, int(x), int(y), str(random.choice(FLOWER_COLOURS)))
    return image


def draw_flower(draw, x, y, colour):
    draw.point([(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)], fill=colour)
    draw.point((x, y), fill="#ffe66b" if colour != "#ffc83d" else "#c4502a")


def paint_hedge(scene, top, heights, tones, step=22, flowers=0.0):
    """Siepe continua lungo tutta la striscia, piena fino al fondo."""
    for x in range(0, WIDTH, step):
        height = int(scene.random.integers(*heights))
        bush = make_foliage(scene.random, int(step * 2.1), height * 2, tones, flowers=flowers)
        scene.stamp(bush, x + scene.random.integers(-5, 6), top - height)
    grid_y = np.mgrid[0:HEIGHT, 0:WIDTH][0]
    scene.fill(grid_y > top + 12, tones[0])


def make_tree(random, size, tones, trunk=("#4a2b2a", "#7a4a33")):
    """Albero tondo: tronco e tre masse di foglie."""
    height = int(size * 1.6)
    image = Image.new("RGBA", (int(size * 1.1) + 20, height + 10))
    draw = ImageDraw.Draw(image)
    middle, thick = image.width // 2, max(2, size // 14)
    draw.rectangle([middle - thick, height // 2, middle + thick, image.height], fill=trunk[0])
    draw.rectangle([middle - thick, height // 2, middle - thick + max(1, thick // 2), image.height], fill=trunk[1])
    for side in (-1, 1):
        draw.line([middle, height * 0.72, middle + side * size * 0.28, height * 0.5], fill=trunk[0], width=thick)
    for dx, dy, share in ((-0.24, 0.24, 0.62), (0.24, 0.26, 0.62), (0, 0.0, 0.78)):
        crown = make_foliage(random, int(size * share), int(size * share * 0.85), tones)
        image.alpha_composite(crown, (max(0, int(middle + dx * size - crown.width / 2)), int(dy * size)))
    return image


def make_snowy_pine(random, size, tones):
    """Abete a palchi con la neve sul lato in luce di ogni palco."""
    width = int(size * 0.62) | 1
    image = Image.new("RGBA", (width, size))
    draw = ImageDraw.Draw(image)
    middle, levels = width // 2, max(4, size // 14)
    draw.rectangle([middle - 1, size - 7, middle + 1, size], fill="#3a2a40")
    for level in range(levels):
        top = int(level * (size - 8) / levels)
        bottom = int(top + (size - 8) / levels * 1.45)
        reach = (level + 1.4) / (levels + 0.4) * middle
        for row in range(top, min(bottom, size - 5)):
            half = int(reach * ((row - top) / (bottom - top)) ** 0.8 + random.uniform(-0.8, 0.8))
            if half < 0:
                continue
            draw.line([middle - half, row, middle + half, row], fill=tones[1])
            draw.line([middle + half // 3, row, middle + half, row], fill=tones[0])
            snow = max(0, half - int((row - top) * 0.25))
            draw.line([middle - half, row, middle - half + snow // 2, row], fill=tones[3])
            draw.line([middle - half, row, middle - half + snow // 4, row], fill=tones[4])
    return image


def make_cypress(random, size, tones):
    width = max(9, size // 6)
    image = Image.new("RGBA", (width + 4, size))
    pixels = image.load()
    for y in range(size):
        level = y / size
        half = width / 2 * np.sin(np.pi * min(1, level * 0.62 + 0.04)) * (1 if level < 0.93 else 0.5)
        for x in range(image.width):
            offset = x - image.width / 2 + random.uniform(-0.9, 0.9)
            if abs(offset) <= half:
                tone = int(np.clip(2.2 - offset / max(half, 1) * 1.7 + random.normal(0, 0.6), 0, 4))
                pixels[x, y] = rgb(tones[tone]) + (255,)
    return image


def make_vine(random, length, tones, flowers=0.2):
    image = Image.new("RGBA", (11, length + 4))
    draw = ImageDraw.Draw(image)
    x = 5.0
    for y in range(length):
        x = float(np.clip(x + random.uniform(-0.6, 0.6), 3, 7))
        draw.point((x, y), fill=tones[1])
        if y % 3 == 0:
            side = 1 if random.random() < 0.5 else -1
            tone = tones[int(random.integers(1, 5))]
            draw.ellipse([x + side * 2 - 1, y, x + side * 2 + 1, y + 2], fill=tone)
        if random.random() < flowers / 8:
            draw_flower(draw, int(x), y + 1, str(random.choice(FLOWER_COLOURS)))
    return image


def paint_canopy(scene, tones, heights):
    """Fronde e liane che scendono dal bordo superiore."""
    for x in range(0, WIDTH, 30):
        height = int(scene.random.integers(*heights))
        if scene.random.random() < 0.6:
            scene.stamp(make_vine(scene.random, height + int(scene.random.integers(14, 60)), tones), x + 14, LIFT)
        scene.stamp(make_foliage(scene.random, 56, height * 2, tones), x, LIFT - height - 8)


def paint_light_rays(scene):
    rays = Image.new("RGBA", (WIDTH, HEIGHT))
    draw = ImageDraw.Draw(rays)
    for x in range(20, WIDTH, 120):
        width = int(scene.random.integers(14, 34))
        # I raggi finiscono prima del bordo destro, cosi' non si spezzano sulla giunta.
        if x + width + 60 < WIDTH:
            draw.polygon([(x + 60, 0), (x + 60 + width, 0), (x + width, HEIGHT), (x, HEIGHT)], fill=(230, 255, 190, 34))
    scene.image.alpha_composite(rays)


def make_cliff(random, width, height, rock, leaves, waterfall=None):
    """Parete rocciosa con verde in cima e, volendo, una cascata nel mezzo."""
    image = Image.new("RGBA", (width + 16, height + 14))
    draw = ImageDraw.Draw(image)
    for row in range(height):
        drift = np.sin(row / 11) * 3 + np.sin(row / 4.3) * 1.5
        left, right = 8 + drift + 4 * (1 - row / height), 8 + width + drift
        draw.line([left, row + 14, right, row + 14], fill=rock[1])
        draw.line([left, row + 14, left + 5, row + 14], fill=rock[2])
        draw.line([right - width * 0.25, row + 14, right, row + 14], fill=rock[0])
    for _ in range(width * height // 90):
        x, y = int(random.uniform(12, width - 4)), int(random.uniform(16, height))
        tone = rock[2] if random.random() < 0.45 else rock[0]
        draw.rectangle([x, y, x + int(random.integers(3, 9)), y + int(random.integers(1, 4))], fill=tone)
    if waterfall:
        draw_waterfall(draw, random, 8 + width // 3, 12, max(10, width // 4), height, waterfall)
    top = make_foliage(random, width, 22, leaves, density=1.4)
    image.alpha_composite(top.crop((0, 4, top.width, 26)), (0, 0))
    for x in range(6, width, 14):
        image.alpha_composite(make_vine(random, int(random.integers(12, 40)), leaves), (x, 14))
    return image


def draw_waterfall(draw, random, x, top, width, height, tones):
    draw.rectangle([x, top, x + width, top + height], fill=tones[1])
    for _ in range(width * height // 26):
        column, row = int(random.integers(x, x + width)), int(random.integers(top, top + height))
        tone = tones[2] if random.random() < 0.6 else tones[0]
        draw.line([column, row, column, row + int(random.integers(4, 16))], fill=tone)
    draw.rectangle([x, top, x + 1, top + height], fill=tones[2])


def make_island(random, width, rock, leaves):
    """Isola sospesa: cuneo di roccia con erba in cima."""
    depth = int(width * 0.62)
    image = Image.new("RGBA", (width + 16, depth + 30))
    draw = ImageDraw.Draw(image)
    for row in range(depth):
        half = width / 2 * (1 - row / depth) ** 0.75 * random.uniform(0.86, 1)
        centre = image.width / 2 + np.sin(row / 5) * 2
        draw.line([centre - half, row + 14, centre + half, row + 14], fill=rock[1])
        draw.line([centre - half, row + 14, centre - half * 0.5, row + 14], fill=rock[2])
        draw.line([centre + half * 0.35, row + 14, centre + half, row + 14], fill=rock[0])
    image.alpha_composite(make_foliage(random, width, 14, leaves, density=1.8), (0, 0))
    return image


def paint_lake(scene, top, bottom):
    draw = ImageDraw.Draw(scene.image)
    draw.rectangle([0, top, WIDTH, bottom], fill="#1c2c72")
    for _ in range(420):
        x, y = int(scene.random.integers(0, WIDTH - 14)), int(scene.random.integers(top + 1, bottom))
        colour = str(scene.random.choice(["#2f4a9e", "#4a6cc0", "#16225c", "#c99a58"], p=[0.4, 0.2, 0.32, 0.08]))
        draw.line([x, y, x + int(scene.random.integers(3, 13)), y], fill=colour)


def paint_snow_ground(scene, base, tones):
    shade, light = tones
    profile = ridge(scene.random, base + 8, 14, (2, 6))
    grid_y = np.mgrid[0:HEIGHT, 0:WIDTH][0]
    scene.fill(grid_y >= profile, shade)
    scene.fill((grid_y >= profile) & (grid_y < profile + 4 + 4 * dither(grid_y.shape)), light)
