"""Mondo spettrale: villa infestata, luna verdastra, alberi secchi e lapidi nella nebbia."""
from sfondi.cielo import make_moon, paint_clouds, paint_glow, paint_sky, paint_stars
from sfondi.forme import blank, make_dead_tree, paint_hills, paint_mist, smooth_ridge
from sfondi.scena import WIDTH, Scene

HOUSE = ("#1b1238", "#2d2052", "#463474")
WINDOW = "#d8f25a"
STONE = ("#2c2b4c", "#4a4a70", "#7c80a4")

TERRAIN = {"surface": "grass", "cover": ["#1c3a3c", "#2f6350", "#58925a", "#93c266", "#d6f08c"],
           "soil": ["#1c1636", "#3d3160", "#54457c", "#74649e"]}


def paint_far():
    scene = Scene(101)
    paint_sky(scene, ["#120a2e", "#2a1650", "#4b2a6e", "#6d5080", "#7fa08a", "#a9d08a"], 222)
    paint_stars(scene, 110, 120, ["#ffffff", "#d9c8ff", "#d8f5b0"])
    paint_glow(scene, 640, 92, 74, "#c9f7a0", 0.4)
    moon = make_moon(27)
    scene.stamp(moon, 613, 65)
    paint_clouds(scene, 8, (54, 130), (70, 170), ["#2b1c50", "#3d2a68", "#574080", "#75609a"])
    paint_hills(scene, smooth_ridge(scene.random, 222, 44, (2, 7)), ["#55688a", "#514c80", "#4a3a74"], 50)
    paint_hills(scene, smooth_ridge(scene.random, 236, 34, (1, 5)), ["#33305e", "#2d2456", "#33285e"], 40)
    mansion = make_mansion()
    paint_glow(scene, 330, 160, 90, "#9be07a", 0.25)
    scene.stamp(mansion, 262, 236 - mansion.height)
    for x, size in ((40, 90), (180, 70), (470, 80), (760, 104), (890, 72)):
        tree = make_dead_tree(scene.random, size, "#241a48", "#4a3a78")
        scene.stamp(tree, x, 240 - size)
    paint_mist(scene, 196, 250, "#a9d8a8", 0.42)
    paint_hills(scene, smooth_ridge(scene.random, 246, 8, (3, 8)), ["#1d1a3e", "#26224c"], 12)
    return scene


def make_mansion():
    """Villa sbilenca con torretta, tetti a punta e finestre accese."""
    image, draw = blank(170, 140)
    base = image.height
    for x, width, top, roof in ((14, 44, 78, 34), (100, 50, 70, 36), (52, 54, 58, 32), (74, 22, 34, 34), (128, 18, 50, 28)):
        draw.rectangle([x, top, x + width, base], fill=HOUSE[1])
        draw.rectangle([x, top, x + 3, base], fill=HOUSE[2])
        draw.rectangle([x + width - width // 4, top, x + width, base], fill=HOUSE[0])
        tip = x + width // 2 + 3
        draw.polygon([(x - 5, top), (tip, top - roof), (x + width + 5, top)], fill="#150d2c")
        draw.line([(x - 5, top), (tip, top - roof)], fill=HOUSE[2])
        draw.line([(tip, top - roof - 6), (tip, top - roof)], fill="#150d2c")
        for window_x in range(x + 8, x + width - 6, 13):
            for window_y in range(top + 8, base - 14, 20):
                draw_arched_window(draw, window_x, window_y, WINDOW if (window_x + window_y) % 3 else "#120a26")
    draw.rectangle([70, base - 20, 84, base], fill="#120a26")
    draw.ellipse([70, base - 27, 84, base - 13], fill="#120a26")
    return image


def draw_arched_window(draw, x, y, colour):
    draw.rectangle([x - 1, y - 2, x + 5, y + 9], fill="#120a26")
    draw.rectangle([x, y, x + 4, y + 8], fill=colour)
    draw.point([(x + 1, y - 1), (x + 2, y - 1), (x + 3, y - 1)], fill=colour)
    draw.line([x + 2, y, x + 2, y + 8], fill="#120a26")


def paint_near():
    scene = Scene(102)
    for x, size in ((110, 130), (520, 112), (790, 140)):
        tree = make_dead_tree(scene.random, size, "#17102e", "#3d2f63")
        scene.stamp(tree, x, 254 - size)
    paint_fence(scene, 254)
    for x in (30, 78, 300, 356, 440, 690, 745, 940):
        grave = make_gravestone(scene.random)
        scene.stamp(grave, x, 254 - grave.height)
    paint_mist(scene, 226, 268, "#8fc8a8", 0.4)
    paint_hills(scene, smooth_ridge(scene.random, 251, 5, (4, 11)), ["#14102c", "#2a3a48", "#3e6a58"], 9)
    return scene


def paint_fence(scene, base):
    """Cancellata di ferro battuto: il passo di 12 divide la larghezza, quindi non c'e' giunta."""
    picket, draw = blank(12, 40)
    draw.rectangle([4, 6, 6, 40], fill="#1a1334")
    draw.line([4, 6, 4, 40], fill="#41346a")
    draw.polygon([(2, 7), (5, 0), (8, 7)], fill="#1a1334")
    for y in (13, 31):
        draw.rectangle([0, y, 12, y + 1], fill="#1a1334")
    for x in range(0, WIDTH, 12):
        if x % 480 < 300:  # qualche varco spezza la monotonia
            scene.stamp(picket, x, base - picket.height)


def make_gravestone(random):
    width, height = int(random.integers(18, 26)), int(random.integers(24, 36))
    image, draw = blank(width + 6, height)
    shade, middle, light = STONE
    if random.random() < 0.35:  # croce
        centre = image.width // 2
        draw.rectangle([centre - 3, 0, centre + 3, height], fill=middle)
        draw.rectangle([centre - 10, 8, centre + 10, 14], fill=middle)
        draw.line([centre - 3, 0, centre - 3, height], fill=light)
        draw.line([centre - 10, 8, centre + 10, 8], fill=light)
        draw.line([centre + 3, 0, centre + 3, height], fill=shade)
        return image
    draw.rounded_rectangle([2, 0, width + 2, height + 10], 8, fill=middle)
    draw.rectangle([width - 3, 8, width + 2, height], fill=shade)
    draw.line([2, 8, 2, height], fill=light)
    draw.line([8, 0, width - 5, 0], fill=light)
    for y in (10, 14, 18):  # righe incise, non leggibili
        draw.line([7, y, width - 6, y], fill=shade)
    return image
