"""Biblioteca infinita: scaffali fino al soffitto, vetrate, scale, candele e libri che volano."""
import numpy as np
from PIL import Image, ImageDraw

from sfondi.cielo import paint_glow
from sfondi.forme import blank, make_ball, make_cylinder, paint_hills, smooth_ridge
from sfondi.scena import HEIGHT, WIDTH, Scene, mix

SPINES = ["#8c3c40", "#a8683c", "#c09c54", "#4c7858", "#3c6888", "#6c4c80", "#b08070"]
FAR_SHADE = "#2c3454"
WOOD = ("#3c2430", "#6c4440", "#a06c50")

TERRAIN = {"surface": "slab", "cover": ["#3c1c20", "#945030", "#c07c44", "#e4a860", "#ffe0a4"],
           "soil": ["#241828", "#5c3438", "#7c4840", "#b07858"], "soil_style": "books", "stripes": SPINES}


def paint_far():
    scene = Scene(241)
    ImageDraw.Draw(scene.image).rectangle([0, 0, WIDTH, HEIGHT], fill="#1c2240")
    for x in range(0, WIDTH, 80):
        scene.stamp(make_bookcase(scene.random, 80, 200, 0.62), x, 20)
    for x in (200, 680):
        paint_glow(scene, x + 45, 120, 110, "#a8d8f0", 0.4)
        scene.stamp(make_stained_window(), x, 42)
    paint_moonbeams(scene, (245, 725))
    paint_gallery(scene, 176)
    for x in range(0, WIDTH, 160):
        scene.stamp(make_far_column(), x - 12, 24)
    for x, y, tilt in ((90, 84, -14), (150, 120, 18), (400, 70, 10), (470, 128, -20), (560, 92, 14), (850, 78, -10), (920, 130, 20)):
        scene.stamp(make_flying_book(tilt), x, y)
    paint_hills(scene, smooth_ridge(scene.random, 246, 5, (2, 6)), ["#1c1c38", "#2c2c4c", "#444464"], 12)
    return scene


def make_bookcase(random, width, height, veil):
    """Scaffale pieno; veil spegne i colori verso il blu della sala."""
    image, draw = blank(width, height)
    shade, middle, light = [mix(tone, FAR_SHADE, veil) for tone in WOOD]
    draw.rectangle([0, 0, width, height], fill=mix(shade, "#0c0c20", 0.4))
    shelf = 25
    for top in range(0, height, shelf):
        x = 4
        while x < width - 5:
            thick, tall = int(random.integers(3, 7)), int(random.integers(14, 21))
            if random.random() < 0.08:  # qualche vuoto
                x += thick * 2
                continue
            colour = mix(str(random.choice(SPINES)), FAR_SHADE, veil)
            right = min(x + thick - 1, width - 5)
            draw.rectangle([x, top + 22 - tall, right, top + 21], fill=colour)
            draw.line([x, top + 22 - tall, x, top + 21], fill=mix(colour, "#ffffff", 0.16))
            draw.line([x, top + 25 - tall, right, top + 25 - tall], fill=mix(colour, "#ffd890", 0.35))
            x += thick
        draw.rectangle([0, top + 22, width, top + 24], fill=middle)
        draw.line([0, top + 22, width, top + 22], fill=light)
    draw.rectangle([0, 0, 3, height], fill=middle)
    draw.line([0, 0, 0, height], fill=light)
    draw.rectangle([width - 3, 0, width, height], fill=shade)
    return image


def make_stained_window():
    """Vetrata ad arco coi vetri colorati, illuminata dalla luna."""
    image, draw = blank(92, 134)
    draw.rounded_rectangle([0, 0, 91, 190], 45, fill="#4c4c68")
    draw.rounded_rectangle([2, 2, 86, 190], 42, fill="#74748c")
    panes = Image.new("RGBA", image.size)
    pane_draw = ImageDraw.Draw(panes)
    glass = ["#6cb8d8", "#8cd0e4", "#5c94c8", "#b8a0dc", "#e8c880", "#78c8a8"]
    for row, y in enumerate(range(6, 130, 17)):
        for column, x in enumerate(range(7, 86, 13)):
            pane_draw.rectangle([x, y, x + 11, y + 15], fill=glass[(row * 2 + column * 3 + (row * column) % 4) % 6])
            pane_draw.line([x, y, x + 5, y], fill="#e8f8fc")
    pane_draw.ellipse([28, 24, 64, 60], fill="#fff4c8")
    pane_draw.ellipse([38, 20, 70, 52], fill="#6c94c8")
    mask = Image.new("L", image.size)
    ImageDraw.Draw(mask).rounded_rectangle([7, 7, 82, 190], 37, fill=255)
    image.paste(panes, (0, 0), Image.composite(mask, Image.new("L", image.size), panes.getchannel("A")))
    ImageDraw.Draw(image).rectangle([0, 128, 91, 133], fill="#8c8ca0")
    return image


def paint_moonbeams(scene, centres):
    layer = Image.new("RGBA", (WIDTH, HEIGHT))
    for centre in centres:
        beam, draw = blank(WIDTH, HEIGHT)
        draw.polygon([(centre - 36, 60), (centre + 36, 60), (centre - 30, HEIGHT), (centre - 150, HEIGHT)], fill=(180, 224, 255, 26))
        layer.alpha_composite(beam)
    scene.image.alpha_composite(layer)


def paint_gallery(scene, top):
    """Ballatoio con la ringhiera: colonnine ogni 10 pixel, lampade verdi ogni 160."""
    draw = ImageDraw.Draw(scene.image)
    draw.rectangle([0, top + 22, WIDTH, top + 30], fill="#40344c")
    draw.line([0, top + 22, WIDTH, top + 22], fill="#8c6c70")
    draw.line([0, top + 30, WIDTH, top + 30], fill="#241c34")
    for x in range(2, WIDTH, 10):
        draw.rectangle([x, top + 4, x + 2, top + 22], fill="#5c4858")
        draw.point((x, top + 12), fill="#a88478")
    draw.rectangle([0, top, WIDTH, top + 4], fill="#6c5460")
    draw.line([0, top, WIDTH, top], fill="#b08c78")
    for x in range(80, WIDTH, 160):
        paint_glow(scene, x, top - 8, 34, "#a8f0b0", 0.5)
        lamp, lamp_draw = blank(17, 16)
        lamp_draw.pieslice([0, 0, 16, 16], 180, 360, fill="#48a070")
        lamp_draw.line([3, 3, 9, 1], fill="#b0f0c0")
        lamp_draw.rectangle([4, 8, 12, 9], fill="#fff8c0")
        lamp_draw.rectangle([7, 9, 9, 16], fill="#c09850")
        scene.stamp(lamp, x - 8, top - 15)


def make_far_column():
    image, draw = blank(24, 226)
    image.paste(make_cylinder(16, 226, ("#2c2c4c", "#48486c", "#6c6c8c")), (4, 0))
    for y in (0, 12, 148, 214):
        draw.rectangle([0, y, 23, y + 6], fill="#58587c")
        draw.line([0, y, 23, y], fill="#8c8ca4")
        draw.line([0, y + 6, 23, y + 6], fill="#242440")
    return image


def make_flying_book(tilt):
    """Libro aperto che sbatte le pagine come ali."""
    image, draw = blank(34, 24)
    draw.polygon([(16, 12), (2, 3), (0, 12), (16, 19)], fill="#a85c5c")
    draw.polygon([(17, 12), (31, 3), (33, 12), (17, 19)], fill="#7c3c4c")
    draw.polygon([(16, 11), (4, 1), (2, 10), (16, 17)], fill="#f0e4cc")
    draw.polygon([(17, 11), (29, 1), (31, 10), (17, 17)], fill="#d0c0b4")
    for offset in (0, 3):
        draw.line([6, 5 + offset, 14, 11 + offset], fill="#b0a498")
        draw.line([27, 5 + offset, 19, 11 + offset], fill="#a8988c")
    return image.rotate(tilt, expand=True)


def paint_near():
    scene = Scene(242)
    for x, width, height in ((40, 120, 150), (560, 140, 170)):
        scene.stamp(make_bookcase(scene.random, width, height, 0.15), x, 256 - height)
        ladder = make_ladder(height + 8)
        scene.stamp(ladder, x + width - 40, 256 - ladder.height)
    for x, count in ((210, 6), (330, 4), (740, 7), (900, 5)):
        pile = make_book_pile(scene.random, count)
        scene.stamp(pile, x, 254 - pile.height)
    scene.stamp(make_globe(), 420, 254 - 86)
    for x, height in ((280, 104), (500, 88), (830, 112)):
        paint_glow(scene, x + 21, 256 - height, 42, "#ffc870", 0.5)
        scene.stamp(make_candelabrum(height), x, 256 - height)
    paint_hills(scene, smooth_ridge(scene.random, 253, 4, (3, 8)), ["#241424", "#402430", "#68403c"], 8)
    return scene


def make_ladder(height):
    image, draw = blank(44, height)
    for row in range(height):
        x = 30 - row * 26 / height
        draw.line([x, row, x + 3, row], fill=WOOD[2])
        draw.point((x + 3, row), fill=WOOD[0])
        draw.line([x + 12, row, x + 15, row], fill=WOOD[1])
        if row % 14 == 5:
            draw.rectangle([x + 3, row, x + 12, row + 2], fill=WOOD[2])
    return image


def make_book_pile(random, count):
    """Pila di volumi coricati."""
    image, draw = blank(64, count * 9)
    for index in range(count):
        width, x = int(random.integers(38, 54)), int(random.integers(2, 10))
        y = image.height - (index + 1) * 9
        colour = mix(str(random.choice(SPINES)), FAR_SHADE, 0.12)
        draw.rectangle([x, y, x + width, y + 8], fill=colour)
        draw.line([x, y, x + width, y], fill=mix(colour, "#ffffff", 0.35))
        draw.line([x, y + 8, x + width, y + 8], fill=mix(colour, "#100c20", 0.5))
        draw.rectangle([x + width - 9, y + 2, x + width, y + 6], fill="#e8dcc0")
        draw.rectangle([x + 6, y + 1, x + 8, y + 7], fill="#e0b860")
    return image


def make_globe():
    image, draw = blank(64, 86)
    draw.arc([1, 1, 62, 62], 290, 160, fill="#d8a850", width=3)
    ball = np.asarray(make_ball(48, ["#24507c", "#3878a4", "#60a8c4", "#b0e0e4"])).copy()
    grid_y, grid_x = np.mgrid[0:48, 0:48]
    land = (np.sin(grid_x / 6.0) + np.cos(grid_y / 5.0 + grid_x / 11.0) > 0.7) & (ball[..., 3] > 0)
    ball[land, :3] = ball[land, :3] * 0.35 + np.array([150, 150, 80]) * 0.65
    image.alpha_composite(Image.fromarray(ball, "RGBA"), (8, 8))
    draw = ImageDraw.Draw(image)
    draw.rectangle([29, 60, 34, 78], fill="#a06c50")
    draw.polygon([(12, 85), (32, 74), (52, 85)], fill="#6c4440")
    return image


def make_candelabrum(height):
    image, draw = blank(43, height)
    brass = ("#7c5428", "#c09040", "#f0d078")
    draw.rectangle([20, 14, 22, height - 4], fill=brass[1])
    draw.line([20, 14, 20, height - 4], fill=brass[2])
    draw.arc([5, 4, 37, 36], 0, 180, fill=brass[1], width=2)
    draw.polygon([(10, height), (21, height - 9), (33, height)], fill=brass[0])
    for x in (4, 19, 35):
        draw.rectangle([x, 9, x + 4, 20], fill="#f8ecd0")
        draw.rectangle([x - 1, 19, x + 5, 21], fill=brass[2])
        draw.polygon([(x, 8), (x + 2, 1), (x + 4, 8)], fill="#ffb040")
        draw.rectangle([x + 1, 5, x + 3, 8], fill="#fff8c0")
    return image
