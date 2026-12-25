"""Abisso marino: raggi di luce, coralli, alghe e un galeone affondato."""
import numpy as np
from PIL import ImageDraw

from sfondi.cielo import paint_sky
from sfondi.forme import blank, make_flat_dome, paint_hills, smooth_ridge
from sfondi.natura import paint_light_rays
from sfondi.scena import WIDTH, Scene, mix

CORALS = [("#a03468", "#e05888", "#ff9cb4"), ("#b05430", "#f08848", "#ffc880"),
          ("#6a3ca0", "#a068d8", "#d8a8ff"), ("#1c7c84", "#34b4a8", "#94f0d0")]
KELP = ("#0c4c50", "#1a7860", "#4cac68")
DEEP = "#1a5c94"

TERRAIN = {"surface": "sand", "cover": ["#7a6a68", "#c4a478", "#e6cc92", "#f8e6b4", "#fffbe0"],
           "soil": ["#173458", "#2a5478", "#3a6c8c", "#5890a4"], "soil_style": "rock"}


def paint_far():
    scene = Scene(161)
    paint_sky(scene, ["#6cd4e4", "#34a8d4", "#1c7cbc", "#165a9c", "#12407c", "#102e64"], 240)
    paint_light_rays(scene)
    paint_hills(scene, smooth_ridge(scene.random, 210, 76, (2, 9)), ["#174c88", "#1c609c", "#2474ac"], 60)
    ship = make_shipwreck()
    scene.stamp(ship, 470, 232 - ship.height)
    paint_hills(scene, smooth_ridge(scene.random, 232, 40, (2, 8)), ["#123c74", "#154a84", "#1c5c94"], 40)
    for _ in range(22):
        colours = [mix(tone, DEEP, 0.55) for tone in CORALS[int(scene.random.integers(0, 4))]]
        coral = make_branch_coral(scene.random, int(scene.random.integers(22, 44)), colours)
        scene.stamp(coral, scene.random.integers(0, WIDTH), 244 - coral.height)
    for x in range(0, WIDTH, 60):
        height = int(scene.random.integers(50, 120))
        kelp = make_kelp(scene.random, height, [mix(tone, DEEP, 0.5) for tone in KELP])
        scene.stamp(kelp, x + scene.random.integers(-20, 20), 248 - height)
    paint_bubbles(scene, 60, "#8cdcf0")
    paint_fish_schools(scene)
    paint_hills(scene, smooth_ridge(scene.random, 248, 8, (3, 9)), ["#0f3064", "#1c4c80", "#34709c"], 12)
    return scene


def make_shipwreck():
    """Galeone inclinato, con lo scafo sfondato e gli alberi spezzati."""
    image, draw = blank(200, 130)
    shade, middle, light = "#16386c", "#22507e", "#346a94"
    for x, top in ((60, 20), (112, 4)):
        draw.rectangle([x, top, x + 5, 90], fill=middle)
        draw.line([x, top, x, 90], fill=light)
        draw.rectangle([x - 24, top + 16, x + 28, top + 18], fill=middle)
        draw.polygon([(x - 22, top + 19), (x + 24, top + 19), (x + 16, top + 48), (x + 2, top + 38), (x - 14, top + 52)],
                     fill=mix(light, "#8cc8dc", 0.25))
    draw.polygon([(4, 66), (40, 80), (150, 80), (172, 54), (196, 54), (182, 130), (26, 130)], fill=middle)
    draw.polygon([(26, 118), (184, 118), (182, 130), (26, 130)], fill=shade)
    for y in range(86, 128, 7):
        draw.line([14, y, 188, y], fill=shade)
    draw.line([(4, 66), (40, 80), (150, 80), (172, 54), (196, 54)], fill=light, width=2)
    draw.polygon([(66, 92), (84, 88), (104, 96), (98, 114), (76, 116)], fill="#0c2450")  # falla
    for x in (128, 146, 164):
        draw.rectangle([x, 92, x + 7, 99], fill="#0c2450")
        draw.line([x, 92, x + 7, 92], fill=light)
    return image.rotate(6, expand=False)


def make_branch_coral(random, size, tones):
    image, draw = blank(size, size)

    def grow(x, y, angle, length, thickness):
        if length < 3:
            return
        end_x, end_y = x + np.cos(angle) * length, y - np.sin(angle) * length
        draw.line([x, y, end_x, end_y], fill=tones[1], width=max(2, int(thickness)))
        draw.line([x - 1, y, end_x - 1, end_y], fill=tones[2])
        draw.rectangle([end_x - 1, end_y - 1, end_x + 1, end_y + 1], fill=tones[2])
        for side in (-0.5, 0.5):
            grow(end_x, end_y, angle + side + random.uniform(-0.15, 0.15), length * 0.72, thickness * 0.75)

    grow(size / 2, size, np.pi / 2, size * 0.3, size / 9)
    draw.rectangle([size // 2 - 3, size - 3, size // 2 + 3, size], fill=tones[0])
    return image


def make_brain_coral(random, width, tones):
    image = make_flat_dome(width, int(width * 0.6), tones)
    draw = ImageDraw.Draw(image)
    for _ in range(width // 3):
        x, y = random.uniform(0.2, 0.8) * width, random.uniform(0.3, 0.9) * image.height
        draw.arc([x - 4, y - 3, x + 4, y + 3], 180, 340, fill=tones[0])
    return image


def make_kelp(random, height, tones):
    image, draw = blank(24, height)
    phase = random.uniform(0, 6)
    for y in range(height):
        x = 12 + np.sin(y / 13 + phase) * 4
        draw.line([x - 1, y, x + 1, y], fill=tones[1])
        if y % 9 == 0 and y < height - 6:
            side = 1 if (y // 9) % 2 else -1
            draw.polygon([(x, y + 4), (x + side * 8, y - 2), (x + side * 3, y + 6)], fill=tones[2])
            draw.line([x, y + 5, x + side * 5, y + 4], fill=tones[0])
    return image


def paint_bubbles(scene, count, colour):
    for _ in range(count):
        size = int(scene.random.integers(2, 6))
        bubble, draw = blank(size + 1, size + 1)
        draw.ellipse([0, 0, size, size], outline=colour)
        scene.stamp(bubble, scene.random.integers(0, WIDTH), scene.random.integers(50, 230))


def paint_fish_schools(scene):
    """Pesciolini in controluce, a gruppi."""
    fish, draw = blank(9, 5)
    draw.ellipse([0, 0, 6, 4], fill="#4c9cc4")
    draw.polygon([(5, 2), (8, 0), (8, 4)], fill="#4c9cc4")
    for x, y in ((120, 100), (380, 70), (760, 126)):
        for _ in range(11):
            scene.stamp(fish, x + scene.random.integers(-34, 34), y + scene.random.integers(-16, 16))


def paint_near():
    scene = Scene(162)
    for x in (30, 60, 330, 352, 610, 880, 908):
        height = int(scene.random.integers(90, 170))
        scene.stamp(make_kelp(scene.random, height, KELP), x, 256 - height)
    for index, x in enumerate((110, 230, 430, 540, 700, 800)):
        tones = [mix(tone, DEEP, 0.18) for tone in CORALS[index % 4]]
        if index % 3 == 1:
            coral = make_brain_coral(scene.random, 58, tones)
        else:
            coral = make_branch_coral(scene.random, int(scene.random.integers(56, 80)), tones)
        scene.stamp(coral, x, 256 - coral.height)
    paint_bubbles(scene, 26, "#c4f4ff")
    paint_hills(scene, smooth_ridge(scene.random, 253, 10, (4, 11)), ["#0c2450", "#163c6c", "#2c5c84"], 14)
    return scene
