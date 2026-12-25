"""Villaggio: borgo accogliente al tramonto, col campus in lontananza e i festoni gia' accesi."""
from PIL import ImageDraw

from sfondi.cielo import paint_clouds, paint_glow, paint_sky, paint_stars
from sfondi.edifici import paint_string_lights
from sfondi.forme import blank, make_ball, make_cylinder, paint_hills, smooth_ridge
from sfondi.natura import make_tree, paint_hedge, paint_mountains, ridge
from sfondi.scena import WIDTH, Scene, mix
from sfondi.temi_prima_versione import paint_university

FAR_LEAVES = ["#5c4c7c", "#746088", "#907c88", "#b49c84", "#dcc080"]
LEAVES = ["#2c3c4c", "#3c5c4c", "#5c8450", "#90ac50", "#dccc68"]
FACADES = ["#f0d0a4", "#e8a88c", "#c8d0b8", "#e8c078", "#d8a8b8"]
ROOFS = ["#a8485c", "#8c5078", "#b8604c"]
WINDOW = "#ffe488"
FLAGS = ["#f06c74", "#f8c858", "#6cbccc", "#a888d0", "#84c088"]

TERRAIN = {"surface": "cobble", "cover": ["#5c4458", "#947480", "#c0a098", "#e4c8ac", "#fff0cc"],
           "soil": ["#4c2c3c", "#845048", "#a46c54", "#cc9468"], "soil_style": "rock"}


def paint_far(university):
    scene = Scene(251)
    paint_sky(scene, ["#5464b4", "#8c7cc4", "#d090bc", "#f8a8a0", "#ffc890", "#ffe4a8"], 214)
    paint_stars(scene, 60, 76, ["#fff4e0", "#ffe0f0"])
    paint_glow(scene, 640, 170, 110, "#fff0b0", 0.6)
    scene.stamp(make_ball(44, ["#ffc470", "#ffd888", "#fff0b0", "#fffbe0"]), 618, 148)
    paint_clouds(scene, 7, (48, 120), (70, 160), ["#c484b4", "#e498b4", "#fcb8b0", "#ffdcc0"])
    paint_mountains(scene, ridge(scene.random, 204, 46), ["#c094b8", "#a880b0", "#906ca4"], "#f0b0a8")
    paint_hills(scene, smooth_ridge(scene.random, 214, 26, (2, 6)), ["#a07ca4", "#b88ca4", "#d8a8a4"], 30)
    paint_glow(scene, 300, 176, 110, "#ffd898", 0.4)
    paint_university(scene, university, 208, 218, scale=0.46)
    paint_hedge(scene, 224, (8, 18), FAR_LEAVES, 22)
    for index, x in enumerate(range(470, 960, 58)):
        cottage = make_cottage(scene.random, FACADES[index % 5], ROOFS[index % 3], 0.3)
        scene.stamp(cottage, x, 240 - cottage.height + index % 3 * 2)
    for x, size in ((20, 62), (108, 70), (448, 66), (700, 58), (928, 64)):
        tree = make_tree(scene.random, size, FAR_LEAVES, ("#5c4468", "#846478"))
        scene.stamp(tree, x, 240 - tree.height)
    paint_hills(scene, smooth_ridge(scene.random, 244, 12, (2, 7)), ["#6c6070", "#88806c", "#b8a870"], 18)
    return scene


def make_cottage(random, facade, roof, veil):
    """Casetta col tetto spiovente, il comignolo che fuma e le finestre accese."""
    dusk = "#d898a4"
    width, height = int(random.integers(44, 56)), int(random.integers(28, 38))
    wall, tiles = mix(facade, dusk, veil), mix(roof, dusk, veil)
    pitch = 24
    image, draw = blank(width + 12, height + pitch + 8)
    base = pitch + 8
    draw.rectangle([width - 10, 6, width - 3, base], fill=mix(tiles, "#4c2c5c", 0.3))
    draw.rectangle([6, base, width + 5, image.height], fill=wall)
    draw.rectangle([width - 6, base, width + 5, image.height], fill=mix(wall, "#6c4478", 0.3))
    draw.polygon([(0, base + 2), (10, 8), (width + 1, 8), (width + 11, base + 2)], fill=tiles)
    for y in range(12, base, 5):
        draw.line([10 - (y - 8) * 10 // pitch, y, width + 1 + (y - 8) * 10 // pitch, y], fill=mix(tiles, "#4c2c5c", 0.25))
    draw.line([10, 8, width + 1, 8], fill=mix(tiles, "#fff0c0", 0.5))
    for x in (12, width - 12):
        draw.rectangle([x - 1, base + 8, x + 9, base + 19], fill=mix(wall, "#4c2c5c", 0.5))
        draw.rectangle([x, base + 9, x + 8, base + 18], fill=WINDOW)
        draw.line([x + 4, base + 9, x + 4, base + 18], fill=mix(wall, "#4c2c5c", 0.5))
    door = width // 2 + 2
    draw.rectangle([door - 5, image.height - 18, door + 5, image.height], fill=mix("#7c4c54", dusk, veil))
    draw.point((door + 3, image.height - 9), fill=WINDOW)
    return image


def paint_near():
    """Poche cose e basse: davanti stanno le case vere, con cui si gioca."""
    scene = Scene(252)
    for x, size in ((40, 92), (520, 84), (820, 100)):
        tree = make_tree(scene.random, size, LEAVES, ("#4c3040", "#7c5050"))
        scene.stamp(tree, x, 254 - tree.height)
    paint_bunting(scene, 62, 12, 5)
    paint_string_lights(scene, 82, 14, 6, "#ffe080")
    paint_picket_fence(scene, 252)
    for x in (230, 700):
        scene.stamp(make_well(), x, 254 - 66)
    paint_hedge(scene, 250, (5, 13), LEAVES, 22, flowers=0.1)
    return scene


def paint_bunting(scene, top, sag, spans):
    """Bandierine di carta; spans divide la larghezza, quindi non c'e' giunta."""
    span = WIDTH // spans
    draw = ImageDraw.Draw(scene.image)
    for x in range(WIDTH):
        level = (x % span) / span
        y = top + sag * 4 * level * (1 - level)
        draw.point((x, y), fill="#6c4c74")
        if x % 16 == 4:
            colour = FLAGS[(x // 16) % len(FLAGS)]
            draw.polygon([(x, y + 1), (x + 9, y + 1), (x + 4, y + 13)], fill=colour)
            draw.line([(x, y + 1), (x + 4, y + 13)], fill=mix(colour, "#ffffff", 0.45))


def paint_picket_fence(scene, base):
    picket, draw = blank(12, 30)
    draw.rectangle([0, 11, 11, 13], fill="#d0a898")
    draw.rectangle([0, 21, 11, 23], fill="#d0a898")
    draw.polygon([(2, 30), (2, 5), (5, 0), (8, 5), (8, 30)], fill="#fce8d0")
    draw.rectangle([7, 5, 8, 30], fill="#c09c98")
    for x in range(0, WIDTH, 12):
        if (x // 12) % 20 < 13:
            scene.stamp(picket, x, base - 30)


def make_well():
    """Pozzo di pietra col tettuccio."""
    image, draw = blank(58, 66)
    for x in (9, 45):
        draw.rectangle([x, 16, x + 3, 44], fill="#7c5050")
    draw.polygon([(0, 20), (28, 0), (57, 20)], fill="#a8485c")
    draw.polygon([(28, 0), (57, 20), (38, 20)], fill="#7c3854")
    draw.line([28, 20, 28, 38], fill="#e0c8a0")
    draw.rectangle([24, 34, 32, 41], fill="#a87850")
    image.paste(make_cylinder(48, 24, ("#7c6878", "#a89098", "#d0b8b0")), (5, 42))
    draw.rectangle([2, 40, 55, 45], fill="#c4acac")
    draw.line([2, 40, 55, 40], fill="#f0dcc8")
    for x in range(8, 52, 11):
        draw.line([x, 54, x + 6, 54], fill="#7c6878")
        draw.line([x + 4, 60, x + 9, 60], fill="#7c6878")
    return image
