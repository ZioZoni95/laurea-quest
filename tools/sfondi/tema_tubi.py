"""Labirinto dei tubi: cisterne sotterranee, tubature, valvole e melma."""
import numpy as np
from PIL import Image, ImageDraw

from sfondi.cielo import paint_glow
from sfondi.forme import blank, make_cylinder
from sfondi.scena import HEIGHT, WIDTH, Scene, mix

FAR_PIPES = [("#1d4a4c", "#2c6a62", "#46907c"), ("#2a4258", "#3c5e76", "#5c869a"), ("#4e4238", "#70604a", "#968463")]
# I tubi di sfondo sono smorti: quelli verdi e lucidi sono gli imbocchi in cui si entra davvero.
NEAR_PIPES = [("#1a3f4a", "#28586a", "#437e8c"), ("#3f3034", "#5e4644", "#836458")]

TERRAIN = {"surface": "metal", "cover": ["#3a2618", "#8c5428", "#c8843c", "#eeb45c", "#ffe29a"],
           "soil": ["#1c3434", "#345654", "#466e68", "#64928a"]}


def paint_far():
    scene = Scene(151)
    paint_brick_wall(scene, ["#0f2c34", "#143840", "#1a444a", "#225254"])
    for x in (60, 380, 700):
        scene.stamp(make_sewer_arch(150, 150), x, 90)
    for index, (y, thickness) in enumerate(((44, 20), (78, 13), (170, 24))):
        paint_horizontal_pipe(scene, y, thickness, FAR_PIPES[index % 3])
    for index, x in enumerate((20, 250, 292, 560, 640, 900)):
        pipe = make_vertical_pipe(int(scene.random.integers(14, 28)), HEIGHT, FAR_PIPES[(index + 1) % 3])
        scene.stamp(pipe, x, 0)
    for x, y in ((266, 122), (654, 114), (912, 134)):
        scene.stamp(make_gauge(), x - 12, y - 12)
    for x in range(120, WIDTH, 240):
        paint_glow(scene, x, 66, 46, "#ffd070", 0.4)
        scene.stamp(make_wall_lamp(), x - 6, 58)
    paint_slime(scene, 236)
    return scene


def paint_brick_wall(scene, tones):
    """Mattoni 16x8: entrambe le misure dividono la tela."""
    draw = ImageDraw.Draw(scene.image)
    draw.rectangle([0, 0, WIDTH, HEIGHT], fill=tones[0])
    for row, y in enumerate(range(0, HEIGHT, 8)):
        for x in range(-8 if row % 2 else 0, WIDTH, 16):
            tone = tones[1 + int(scene.random.random() < 0.45) + int(scene.random.random() < 0.08)]
            draw.rectangle([x + 1, y + 1, x + 15, y + 7], fill=tone)


def make_sewer_arch(width, height):
    """Imbocco buio con la ghiera di pietra e l'acqua che ne esce."""
    image, draw = blank(width, height)
    draw.rounded_rectangle([0, 0, width - 1, height + width], width // 2, fill="#3a6660")
    draw.rounded_rectangle([1, 1, width - 12, height + width], width // 2, fill="#4a7c70")
    draw.rounded_rectangle([12, 12, width - 13, height + width], width // 2 - 12, fill="#0a1c26")
    draw.rounded_rectangle([20, 24, width - 13, height + width], width // 2 - 18, fill="#07141e")
    for angle in np.linspace(np.pi * 1.05, np.pi * 1.95, 11):  # fughe fra i conci
        middle, reach = width / 2, width / 2
        draw.line([middle + np.cos(angle) * reach, middle + np.sin(angle) * reach,
                   middle + np.cos(angle) * (reach - 12), middle + np.sin(angle) * (reach - 12)], fill="#1d3c40")
    for x in range(34, width - 30, 20):  # inferriata
        draw.rectangle([x, 20, x + 3, height], fill="#2a4a4c")
        draw.line([x, 20, x, height], fill="#4a7470")
    return image


def make_vertical_pipe(width, height, tones):
    image, draw = blank(width + 8, height)
    image.paste(make_cylinder(width, height, tones), (4, 0))
    flange = make_cylinder(width + 8, 8, [mix(tone, "#ffffff", 0.12) for tone in tones])
    for y in range(24, height, 74):
        image.paste(flange, (0, y))
        draw.line([0, y + 8, width + 8, y + 8], fill=mix(tones[0], "#000000", 0.4))
    return image


def paint_horizontal_pipe(scene, y, thickness, tones):
    pipe = make_cylinder(thickness, WIDTH, tones).transpose(Image.ROTATE_270)
    pipe = pipe.transpose(Image.FLIP_TOP_BOTTOM) if pipe.getpixel((0, 0)) < pipe.getpixel((0, thickness - 1)) else pipe
    scene.stamp(pipe, 0, y)
    joint, draw = blank(9, thickness + 6)
    image = make_cylinder(thickness + 6, 9, [mix(tone, "#ffffff", 0.12) for tone in tones]).transpose(Image.ROTATE_270)
    joint.paste(image, (0, 0))
    draw.line([8, 0, 8, thickness + 6], fill=mix(tones[0], "#000000", 0.4))
    for x in range(40, WIDTH, 120):
        scene.stamp(joint, x, y - 3)


def make_gauge():
    image, draw = blank(25, 25)
    draw.ellipse([0, 0, 24, 24], fill="#7a6038")
    draw.ellipse([1, 1, 22, 22], fill="#c4a05c")
    draw.ellipse([4, 4, 20, 20], fill="#dce8d0")
    draw.arc([5, 5, 19, 19], 300, 30, fill="#d04838", width=2)
    draw.line([12, 12, 17, 8], fill="#26303a", width=2)
    return image


def make_wall_lamp():
    image, draw = blank(13, 16)
    draw.rectangle([2, 0, 10, 3], fill="#26383c")
    draw.rounded_rectangle([1, 3, 11, 14], 4, fill="#ffce66")
    draw.rectangle([4, 5, 6, 10], fill="#fff6c8")
    draw.line([1, 8, 11, 8], fill="#26383c")
    return image


def paint_slime(scene, top):
    """Melma ferma sul fondo, con riflessi."""
    grid_y = np.mgrid[0:HEIGHT, 0:WIDTH][0]
    scene.fill(grid_y >= top, "#1c5a44")
    scene.fill((grid_y >= top) & (grid_y < top + 2), "#7cd06a")
    for _ in range(170):
        x, y = scene.random.integers(0, WIDTH), scene.random.integers(top + 3, HEIGHT)
        dash, draw = blank(scene.random.integers(5, 18), 1)
        draw.line([0, 0, 20, 0], fill="#3c9458" if scene.random.random() < 0.7 else "#123c38")
        scene.stamp(dash, x, y)


def paint_near():
    scene = Scene(152)
    for x, width, height, kind in ((60, 34, 150, 0), (330, 26, 84, 1), (560, 40, 116, 0), (800, 30, 170, 1)):
        pipe = make_elbow_pipe(width, height, NEAR_PIPES[kind])
        scene.stamp(pipe, x, 256 - height)
    for x, y in ((150, 160), (650, 190)):
        scene.stamp(make_valve_wheel(), x, y)
    paint_horizontal_pipe(scene, 240, 18, NEAR_PIPES[0])
    return scene


def make_elbow_pipe(width, height, tones):
    """Tubo che sale da terra e finisce con una bocca larga, dalla quale cola melma."""
    image, draw = blank(width + 10, height)
    image.paste(make_cylinder(width, height, tones), (5, 0))
    image.paste(make_cylinder(width + 10, 16, tones), (0, 0))
    draw.line([0, 0, width + 10, 0], fill=mix(tones[2], "#ffffff", 0.5))
    draw.line([0, 16, width + 10, 16], fill=mix(tones[0], "#000000", 0.5))
    for x, length in ((8, 26), (13, 40), (19, 22)):
        draw.rectangle([x, 0, x + 3, length], fill="#5a9c58")
        draw.line([x, 0, x, length], fill="#84c078")
    return image


def make_valve_wheel():
    """Volantino rosso montato su un moncone di tubo."""
    image, draw = blank(40, 100)
    image.paste(make_cylinder(12, 80, NEAR_PIPES[1]), (14, 20))
    draw.ellipse([2, 2, 37, 37], outline="#5c2a34", width=6)
    draw.ellipse([2, 2, 36, 36], outline="#944044", width=4)
    draw.line([8, 8, 31, 31], fill="#944044", width=4)
    draw.line([31, 8, 8, 31], fill="#5c2a34", width=4)
    draw.ellipse([14, 14, 25, 25], fill="#b48858")
    return image
