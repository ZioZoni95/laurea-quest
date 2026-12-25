"""Castelli, borghi e arredi luminosi."""
import numpy as np
from PIL import Image, ImageDraw

from sfondi.cielo import paint_glow
from sfondi.scena import WIDTH, mix


def make_tower(width, height, stone, windows, roof=None):
    """Torre merlata, o con tetto a punta. stone = (ombra, medio, luce)."""
    roof_height = int(width * 1.3) if roof else 5
    image = Image.new("RGBA", (width + 6, height + roof_height))
    draw = ImageDraw.Draw(image)
    left, right, top = 3, width + 2, roof_height
    draw.rectangle([left, top, right, image.height], fill=stone[1])
    draw.rectangle([left, top, left + max(1, width // 5), image.height], fill=stone[2])
    draw.rectangle([right - width // 3, top, right, image.height], fill=stone[0])
    for row in range(top + 4, image.height, 6):  # corsi di pietra appena accennati
        for column in range(left + (row // 6 % 2) * 4, right - 3, 9):
            draw.line([column, row, column + 3, row], fill=mix(stone[1], stone[0], 0.6))
    if roof:
        for row in range(roof_height):
            half = int((width / 2 + 3) * row / roof_height)
            centre = image.width // 2
            draw.line([centre - half, row, centre + half, row], fill=roof[1])
            draw.line([centre + half // 4, row, centre + half, row], fill=roof[0])
    else:
        draw.rectangle([0, top, image.width, top + 4], fill=stone[1])
        draw.line([0, top + 5, image.width, top + 5], fill=stone[0])
        for column in range(0, image.width, 6):
            draw.rectangle([column, top - 4, column + 3, top], fill=stone[2])
    for row in range(top + 12, image.height - 8, 20):
        centre = image.width // 2
        draw.rectangle([centre - 1, row, centre + 1, row + 6], fill=windows)
        draw.point((centre, row - 1), fill=windows)
    return image


def make_castle(stone, windows, roof, scale=1.0):
    """Castello: torri di altezza diversa (le piu' lontane per prime) e mura con portone."""
    image = Image.new("RGBA", (int(174 * scale) + 6, int(150 * scale)))
    base = image.height
    towers = [(62, 20, 118, True), (92, 15, 100, True), (30, 16, 84, True), (120, 18, 88, False),
              (4, 20, 58, False), (142, 22, 62, False)]  # x, larghezza, altezza, tetto a punta
    for x, width, height, pointed in towers:
        tower = make_tower(int(width * scale), int(height * scale), stone, windows, roof if pointed else None)
        image.alpha_composite(tower, (int(x * scale), max(0, base - tower.height)))
    wall = make_tower(int(134 * scale), int(36 * scale), stone, stone[0])
    image.alpha_composite(wall, (int(14 * scale), base - wall.height))
    draw = ImageDraw.Draw(image)
    gate = int(82 * scale)
    draw.ellipse([gate - 8, base - 24, gate + 8, base - 8], fill=windows)
    draw.rectangle([gate - 8, base - 16, gate + 8, base], fill=windows)
    return image


def make_town(random, stone, roofs, windows):
    """Borgo toscano con campanile e cupola."""
    image = Image.new("RGBA", (240, 110))
    draw = ImageDraw.Draw(image)
    for x in range(2, 212, 17):
        height = int(random.integers(26, 54) + 14 * np.sin(np.pi * x / 214))
        width, top = int(random.integers(20, 30)), 110 - height
        fade = random.uniform(0, 0.5)
        shade, middle, light = [mix(tone, stone[1], fade) for tone in stone]
        draw.rectangle([x, top, x + width, 110], fill=middle)
        draw.rectangle([x, top, x + 5, 110], fill=light)
        draw.rectangle([x + width - 6, top, x + width, 110], fill=shade)
        draw.polygon([(x - 2, top), (x + width // 2, top - 8), (x + width + 2, top)], fill=roofs[1])
        draw.polygon([(x + width // 2, top - 8), (x + width + 2, top), (x + width // 2, top)], fill=roofs[0])
        for wx in range(x + 7, x + width - 6, 7):
            for wy in range(top + 6, 104, 12):
                draw.rectangle([wx, wy, wx + 2, wy + 4], fill=windows if random.random() < 0.55 else shade)
    draw_dome(draw, 122, 40, stone, roofs)
    draw.rectangle([58, 18, 70, 110], fill=stone[1])
    draw.rectangle([58, 18, 61, 110], fill=stone[2])
    draw.rectangle([62, 26, 66, 34], fill=windows)
    draw.polygon([(55, 18), (64, 4), (73, 18)], fill=roofs[1])
    return image


def draw_dome(draw, x, top, stone, roofs):
    draw.rectangle([x - 20, top + 14, x + 20, 110], fill=stone[1])
    draw.rectangle([x - 20, top + 14, x - 14, 110], fill=stone[2])
    draw.pieslice([x - 18, top - 8, x + 18, top + 30], 180, 360, fill=roofs[1])
    draw.pieslice([x - 18, top - 8, x + 18, top + 30], 290, 360, fill=roofs[0])
    draw.rectangle([x - 21, top + 11, x + 21, top + 14], fill=stone[2])
    draw.rectangle([x - 3, top - 14, x + 3, top - 8], fill=stone[2])
    draw.line([x, top - 20, x, top - 14], fill=stone[0])


def paint_string_lights(scene, top, sag, spans, colour="#ffd66b"):
    """Festoni di lampadine; spans divide la larghezza in parti uguali, quindi non c'e' giunta."""
    span = WIDTH // spans
    rows = [int(top + sag * 4 * (x % span) / span * (1 - (x % span) / span)) for x in range(WIDTH)]
    draw = ImageDraw.Draw(scene.image)
    draw.point(list(enumerate(rows)), fill="#3a2438")
    for x in range(8, WIDTH, 16):
        paint_glow(scene, x, rows[x] + 4, 8, colour, 0.55)
        draw = ImageDraw.Draw(scene.image)
        draw.rectangle([x - 1, rows[x] + 1, x + 1, rows[x] + 4], fill=colour)
        draw.line([x, rows[x] + 2, x, rows[x] + 3], fill="#fffce1")


def make_lantern():
    image = Image.new("RGBA", (13, 60))
    draw = ImageDraw.Draw(image)
    draw.rectangle([5, 14, 7, 59], fill="#1b1838")
    draw.rectangle([2, 4, 10, 14], fill="#2a2348")
    draw.rectangle([3, 5, 9, 13], fill="#ffb43d")
    draw.rectangle([5, 7, 7, 12], fill="#fff1b0")
    draw.polygon([(1, 4), (6, 0), (11, 4)], fill="#1b1838")
    draw.rectangle([3, 56, 9, 59], fill="#1b1838")
    return image
