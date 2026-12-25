"""Deserto dei faraoni: piramidi, dune, obelischi e palme."""
from sfondi.cielo import paint_clouds, paint_glow, paint_sky
from sfondi.forme import blank, make_ball, make_cylinder, paint_hills, smooth_ridge
from sfondi.scena import Scene, mix

STONE = ("#a8683c", "#d49a58", "#f4c880")
FAR_STONE = ("#c89070", "#e0b488", "#f4d4a4")

TERRAIN = {"surface": "sand", "cover": ["#8a4c24", "#c88438", "#eab050", "#fad47c", "#fff2b8"],
           "soil": ["#5c3024", "#96562f", "#b87440", "#d89a5c"], "soil_style": "ashlar"}


def paint_far():
    scene = Scene(171)
    paint_sky(scene, ["#2a86b8", "#4ea8c4", "#8ccac8", "#d4e0c0", "#fbe2ac", "#ffcf90"], 222)
    paint_glow(scene, 210, 84, 84, "#fff6c0", 0.6)
    scene.stamp(make_ball(36, ["#ffe07a", "#fff0a8", "#fffbe0"]), 192, 66)
    paint_clouds(scene, 5, (50, 90), (90, 170), ["#d8dcc0", "#e8e6cc", "#f6f0dc", "#fffaec"])
    paint_hills(scene, smooth_ridge(scene.random, 222, 24, (1, 6)), ["#e8b080", "#f0c090", "#f8d4a4"], 30)
    for x, half, tones in ((800, 70, FAR_STONE), (600, 88, FAR_STONE), (370, 128, STONE)):
        pyramid = make_pyramid(scene.random, half, tones)
        scene.stamp(pyramid, x, 236 - pyramid.height)
    paint_hills(scene, smooth_ridge(scene.random, 238, 26, (1, 6)), ["#d08848", "#e0a058", "#f2bc6c"], 34)
    for x, height in ((90, 74), (150, 74), (740, 62)):
        scene.stamp(make_obelisk(height, FAR_STONE), x, 240 - height)
    for x, size in ((30, 56), (240, 48), (262, 62), (690, 54), (900, 60)):
        scene.stamp(make_palm(scene.random, size, ("#5a7a4c", "#84a058"), "#a0704c"), x, 244 - size)
    paint_hills(scene, smooth_ridge(scene.random, 248, 14, (2, 7)), ["#b86c38", "#cc8444", "#e4a454"], 18)
    return scene


def make_pyramid(random, half, tones):
    """Piramide a filari: faccia in luce a sinistra, in ombra a destra."""
    height = int(half * 1.05)
    image, draw = blank(2 * half, height)
    shade, middle, light = tones
    for row in range(height):
        reach = half * row / height
        step = row // 5 * 5 / height * half  # profilo a gradini
        reach = max(reach, step)
        ridge = half + reach * 0.32
        draw.line([half - reach, row, ridge, row], fill=light if row % 5 else middle)
        draw.line([ridge, row, half + reach, row], fill=shade if row % 5 else mix(shade, "#000000", 0.18))
    for _ in range(half * height // 40):  # conci consumati
        row = int(random.integers(8, height - 3)) // 5 * 5 + 1
        reach = half * row / height
        x = half + random.uniform(-0.95, 0.85) * reach
        tone = mix(middle, light, 0.4) if x < half + reach * 0.3 else mix(shade, middle, 0.35)
        draw.rectangle([x, row, x + int(random.integers(3, 8)), row + 3], fill=tone)
    return image


def make_obelisk(height, tones):
    image, draw = blank(17, height)
    shade, middle, light = tones
    draw.polygon([(3, 12), (8, 0), (13, 12), (15, height), (1, height)], fill=middle)
    draw.polygon([(3, 12), (8, 0), (7, 12), (6, height), (1, height)], fill=light)
    draw.polygon([(11, 12), (8, 0), (13, 12), (15, height), (11, height)], fill=shade)
    for y in range(18, height - 6, 8):  # segni incisi, astratti
        draw.rectangle([7, y, 9, y + 3], fill=shade)
    return image


def make_palm(random, size, leaves, trunk):
    image, draw = blank(size, size)
    top_x, top_y = size * 0.5, size * 0.3
    for row in range(int(top_y), size):
        level = max(0, (row - top_y) / (size - top_y))
        x = top_x - level ** 1.6 * size * 0.12
        half = max(1, size / 26 * (0.8 + level * 0.6))
        draw.line([x - half, row, x + half, row], fill=trunk if row % 4 else mix(trunk, "#000000", 0.35))
        draw.point((x - half, row), fill=mix(trunk, "#ffe0a0", 0.4))
    for reach, drop in ((-0.48, 0.2), (-0.4, -0.05), (-0.2, -0.22), (0.2, -0.24), (0.4, -0.06), (0.48, 0.18), (-0.3, 0.32), (0.3, 0.32)):
        previous = (top_x, top_y)
        for part in range(1, 9):
            level = part / 8
            x = top_x + reach * size * level
            y = top_y + (drop * level + 0.16 * level ** 2 - 0.12 * level) * size
            draw.line([previous, (x, y)], fill=leaves[0], width=max(2, size // 28))
            draw.line([x, y, x - reach * 3, y + size * 0.09 * (1.2 - level)], fill=leaves[0], width=2)
            draw.line([previous, (x, y)], fill=leaves[1])
            previous = (x, y)
    draw.ellipse([top_x - 3, top_y, top_x, top_y + 3], fill="#8a4c24")
    draw.ellipse([top_x + 1, top_y, top_x + 4, top_y + 3], fill="#a86434")
    return image


def paint_near():
    scene = Scene(172)
    for x, height in ((90, 116), (134, 70), (178, 132), (620, 92), (664, 124)):
        column = make_column(height)
        scene.stamp(column, x, 254 - height)
    for x, size in ((330, 130), (470, 104), (800, 140)):
        scene.stamp(make_palm(scene.random, size, ("#2c6a3c", "#6aa844"), "#7a4a30"), x, 256 - size)
    paint_hills(scene, smooth_ridge(scene.random, 253, 12, (3, 9)), ["#8c4a28", "#a86434", "#cc8a48"], 16)
    return scene


def make_column(height):
    """Colonna di tempio col capitello a loto; la fascia dipinta richiama i colori egizi."""
    image, draw = blank(32, height)
    tones = ("#8c5030", "#b87c48", "#dca868")
    image.paste(make_cylinder(20, height, tones), (6, 0))
    draw.polygon([(6, 16), (0, 5), (31, 5), (25, 16)], fill=tones[1])
    draw.polygon([(6, 16), (0, 5), (8, 5), (10, 16)], fill=tones[2])
    draw.rectangle([0, 0, 31, 5], fill=tones[1])
    draw.line([0, 0, 31, 0], fill=tones[2])
    draw.line([0, 5, 31, 5], fill=tones[0])
    for y, colour in ((22, "#2c7c8c"), (26, "#c84c38"), (30, "#2c7c8c")):
        draw.rectangle([6, y, 25, y + 2], fill=colour)
    for y in range(48, height, 22):
        draw.line([6, y, 25, y], fill=tones[0])
    return image
