"""Circo dei sogni: tendoni a righe, ruota panoramica, fari e palloncini nella notte."""
import numpy as np
from PIL import Image, ImageDraw

from sfondi.cielo import make_moon, paint_clouds, paint_glow, paint_sky, paint_stars
from sfondi.edifici import paint_string_lights
from sfondi.forme import blank, make_ball, make_cylinder, paint_hills, smooth_ridge
from sfondi.scena import HEIGHT, WIDTH, Scene, mix

RED, CREAM = "#c83848", "#f8e4c4"
FAR_TENTS = [("#a8405c", "#dcb4b0"), ("#4c5ca4", "#bcc0d8"), ("#8c5098", "#d8b8d4")]
BULB = "#ffd86c"
BALLOONS = ["#e85464", "#f0b048", "#58b4d8", "#a878d8", "#6cc088"]

TERRAIN = {"surface": "carpet", "cover": ["#5c1428", "#a82438", "#d83c4c", "#f8b840", "#fff0b0"],
           "soil": ["#241c44", "#3c3470", "#4c4488", "#7468ac"], "soil_style": "circus", "light": "#f0b848"}


def paint_far():
    scene = Scene(231)
    paint_sky(scene, ["#101848", "#24286c", "#483c8c", "#80509c", "#c870a0", "#f8a88c"], 222)
    paint_stars(scene, 200, 150, ["#ffffff", "#ffe8b0", "#ffc8e4"])
    paint_spotlights(scene, ((230, -46), (300, 30), (690, -24), (770, 52)))
    scene.stamp(make_moon(15), 92, 58)
    paint_clouds(scene, 5, (90, 140), (90, 160), ["#5c4890", "#8058a0", "#ac70ac", "#d890b0"])
    paint_glow(scene, 512, 150, 100, "#ffb0a0", 0.35)
    scene.stamp(make_ferris_wheel(150), 438, 82)
    paint_hills(scene, smooth_ridge(scene.random, 226, 18, (2, 6)), ["#5c3c78", "#744a88", "#90609a"], 24)
    for x, width, height, pair in ((40, 90, 66, 1), (350, 80, 58, 2), (640, 84, 62, 1), (890, 76, 56, 2)):
        tent = make_tent(width, height, FAR_TENTS[pair])
        scene.stamp(tent, x, 238 - tent.height)
    for x, width, height in ((170, 176, 118), (730, 156, 104)):
        paint_glow(scene, x + width // 2, 204, 96, "#ffc890", 0.35)
        tent = make_tent(width, height, FAR_TENTS[0])
        scene.stamp(tent, x, 244 - tent.height)
    paint_hills(scene, smooth_ridge(scene.random, 248, 8, (3, 8)), ["#33245c", "#48306c", "#684884"], 14)
    return scene


def paint_spotlights(scene, beams):
    """Fari puntati al cielo: (base, inclinazione). Restano lontani dai bordi, cosi' non si spezzano."""
    layer = Image.new("RGBA", (WIDTH, HEIGHT))
    for base, lean in beams:
        beam, draw = blank(WIDTH, HEIGHT)
        draw.polygon([(base - 3, 240), (base + 3, 240), (base + lean * 3 + 26, 0), (base + lean * 3 - 26, 0)], fill=(255, 240, 200, 30))
        layer.alpha_composite(beam)
    scene.image.alpha_composite(layer)


def make_tent(width, height, colours):
    """Tendone: tetto a cono con le righe che convergono, mantovana e ingresso."""
    main, stripe = colours
    pole = 16
    image, draw = blank(width + 8, height + pole)
    middle, eaves, stripes = image.width // 2, pole + int(height * 0.52), 9
    for index in range(stripes):
        left, right = 4 + index * width / stripes, 4 + (index + 1) * width / stripes
        colour = main if index % 2 == 0 else stripe
        side_shade = 0.35 * max(0, index / stripes - 0.45)
        colour = mix(colour, "#241040", side_shade)
        draw.polygon([(middle, pole), (left, eaves), (right, eaves)], fill=colour)
        inner = 4 + width * 0.06
        wall_left, wall_right = inner + index * (width * 0.88) / stripes, inner + (index + 1) * (width * 0.88) / stripes
        draw.rectangle([wall_left, eaves, wall_right, image.height], fill=mix(colour, "#241040", 0.22))
        draw.ellipse([left, eaves - 4, right, eaves + 6], fill=colour)
    door = width * 0.13
    draw.polygon([(middle - door, image.height), (middle, eaves + 8), (middle + door, image.height)], fill="#2c1440")
    draw.polygon([(middle - door, image.height), (middle, eaves + 8), (middle - door * 0.4, image.height)], fill="#ffce80")
    draw.line([middle, 0, middle, pole], fill="#f0d8b0")
    draw.polygon([(middle, 0), (middle + 13, 4), (middle, 8)], fill="#ffd05c")
    for x in range(8, width + 2, 9):  # lampadine lungo il bordo del tetto
        draw.rectangle([x, eaves - 2, x + 1, eaves - 1], fill="#fff4b0")
    return image


def make_ferris_wheel(size):
    image, draw = blank(size, size + 12)
    middle, radius = size / 2, size / 2 - 9
    for x in (middle - 40, middle + 40):
        draw.line([middle, middle, x, size + 12], fill="#7c5ca4", width=3)
    for reach, colour in ((radius, "#b088c4"), (radius - 7, "#8464a8")):
        draw.ellipse([middle - reach, middle - reach, middle + reach, middle + reach], outline=colour, width=2)
    for index in range(12):
        angle = index * np.pi / 6
        x, y = middle + np.cos(angle) * radius, middle + np.sin(angle) * radius
        draw.line([middle, middle, x, y], fill="#8464a8")
        colour = mix(BALLOONS[index % 5], "#c08cb0", 0.3)
        draw.rounded_rectangle([x - 6, y + 1, x + 6, y + 10], 3, fill=colour)
        draw.rectangle([x - 4, y + 2, x + 4, y + 5], fill="#ffe8a8")
        draw.rectangle([x - 1, y - 2, x + 1, y], fill="#fff4c0")
    draw.ellipse([middle - 6, middle - 6, middle + 6, middle + 6], fill="#f0b860")
    return image


def paint_near():
    scene = Scene(232)
    for x, height in ((60, 170), (380, 150), (700, 176)):
        scene.stamp(make_striped_pole(height), x, 256 - height)
    paint_string_lights(scene, 72, 15, 6, BULB)
    for x, y, count in ((190, 104, 5), (560, 120, 4), (850, 98, 5)):
        scene.stamp(make_balloon_bunch(count), x, y)
    for x, width in ((270, 58), (500, 48), (800, 64)):
        pedestal = make_pedestal(width)
        scene.stamp(pedestal, x, 254 - pedestal.height)
    scene.stamp(make_popcorn_cart(), 610, 254 - 84)
    paint_hills(scene, smooth_ridge(scene.random, 253, 6, (4, 10)), ["#1c1440", "#302058", "#4c3474"], 10)
    return scene


def make_striped_pole(height):
    image, draw = blank(28, height)
    pole = make_cylinder(12, height - 20, (mix(CREAM, "#5c3060", 0.45), mix(CREAM, "#5c3060", 0.12), CREAM))
    image.paste(pole, (0, 20))
    pixels = image.load()
    for y in range(20, height):
        for x in range(12):
            if (x + y) % 22 < 11:
                shade = 0.45 if x > 8 else 0.12
                pixels[x, y] = tuple(int(mix(RED, "#2c1040", shade)[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
    draw.polygon([(6, 2), (27, 9), (6, 17)], fill="#f0b040")
    draw.line([6, 0, 6, 20], fill=CREAM)
    image.alpha_composite(make_ball(9, ["#a86c20", "#f0b040", "#fff0a0"]), (2, 14))
    return image


def make_balloon_bunch(count):
    """Mazzo di palloncini coi fili che si riuniscono in basso."""
    places = [(4, 22), (46, 20), (14, 2), (36, 0), (25, 16)][:count]
    image, draw = blank(70, 130)
    for x, y in places:
        draw.line([x + 9, y + 20, 35, 128], fill="#d8c0d8")
    for index, (x, y) in enumerate(places):
        colour = BALLOONS[index]
        tones = [mix(colour, "#3c1c58", 0.45), mix(colour, "#5c3c78", 0.18), colour, mix(colour, "#ffffff", 0.3)]
        image.alpha_composite(make_ball(19, tones).resize((19, 23), Image.NEAREST), (x, y))
        draw = ImageDraw.Draw(image)
        draw.rectangle([x + 5, y + 5, x + 7, y + 8], fill="#fff4f0")
    return image


def make_pedestal(width):
    """Sgabello da domatore, con le stelle."""
    height = int(width * 0.55)
    image, draw = blank(width, height)
    draw.polygon([(5, 5), (width - 6, 5), (width - 1, height), (0, height)], fill="#4858a8")
    draw.polygon([(width * 0.72, 5), (width - 6, 5), (width - 1, height), (width * 0.78, height)], fill="#30387c")
    draw.rectangle([2, 0, width - 3, 5], fill="#e8b048")
    draw.line([2, 0, width - 3, 0], fill="#fff0a8")
    draw.rectangle([0, height - 4, width - 1, height], fill="#c08030")
    for x in range(9, width - 8, 16):
        middle = height // 2 + 1
        draw.line([x, middle - 5, x, middle + 5], fill="#f8d878", width=2)
        draw.line([x - 5, middle, x + 5, middle], fill="#f8d878", width=2)
    return image


def make_popcorn_cart():
    image, draw = blank(64, 84)
    for index in range(8):
        draw.rectangle([2 + index * 7, 0, 8 + index * 7, 11], fill=RED if index % 2 else CREAM)
        draw.ellipse([2 + index * 7, 7, 8 + index * 7, 15], fill=RED if index % 2 else CREAM)
    for x in (6, 54):
        draw.rectangle([x, 12, x + 2, 46], fill="#e8b048")
    draw.rectangle([9, 14, 53, 46], fill="#5c4c84")
    draw.ellipse([8, 28, 54, 60], fill="#f8e8b8")
    for x in range(12, 50, 6):
        draw.ellipse([x, 26 + (x * 7) % 9, x + 6, 32 + (x * 7) % 9], fill="#fff8dc")
    draw.rectangle([4, 46, 58, 70], fill="#b83044")
    draw.rectangle([4, 46, 58, 48], fill="#f0b848")
    draw.rectangle([46, 49, 58, 70], fill="#842038")
    for x in (8, 38):
        draw.ellipse([x, 62, x + 20, 82], fill="#e8b048")
        draw.ellipse([x + 3, 65, x + 17, 79], fill="#4c2848")
        draw.line([x + 10, 65, x + 10, 79], fill="#e8b048")
        draw.line([x + 3, 72, x + 17, 72], fill="#e8b048")
    return image
