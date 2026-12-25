"""Regno delle nuvole: mare di nuvole, isole sospese, mongolfiere e un gran sole."""
import numpy as np

from sfondi.cielo import make_cloud, paint_clouds, paint_glow, paint_sky
from sfondi.edifici import make_castle
from sfondi.forme import blank, make_ball
from sfondi.natura import LEAF, make_island
from sfondi.scena import WIDTH, Scene

# Le nuvole di sfondo restano azzurrine: il bianco pieno e' riservato a quelle su cui si cammina.
FAR_CLOUD = ["#5f9fdc", "#7db4e6", "#9ac8ef", "#b7dbf6"]
SEA_CLOUD = ["#77aee2", "#93c1ec", "#aed3f3", "#cde6fa"]
NEAR_CLOUD = ["#5a8ed0", "#74a6de", "#92bfea", "#b0d4f4"]
ISLAND_ROCK = ("#5a5c9c", "#7f7fba", "#a9a4d2")

TERRAIN = {"surface": "cloud", "cover": ["#5d6fb8", "#a5bbe8", "#d3e2fa", "#f4f9ff", "#ffffff"],
           "soil": ["#9cb2e4", "#b0c4f0", "#c0d2f6", "#d2e0fa"], "soil_style": "cloud"}


def paint_far():
    scene = Scene(121)
    paint_sky(scene, ["#1258c4", "#2378dc", "#4a9cea", "#86c3f2", "#c5ddf2", "#f6d9d8"], 226)
    paint_glow(scene, 760, 78, 80, "#fff2b8", 0.6)
    scene.stamp(make_ball(38, ["#ffd76a", "#ffe48c", "#fff2b8", "#fffbe6"]), 741, 59)
    paint_clouds(scene, 8, (46, 120), (50, 130), FAR_CLOUD)
    for x, y, width in ((90, 104, 120), (560, 70, 74), (850, 128, 66)):
        scene.stamp(make_island(scene.random, width, ISLAND_ROCK, LEAF["campus-far"]), x, y)
    castle = make_castle(("#8a94cc", "#aeb6e2", "#d8dcf6"), "#5a6cb8", ("#5a5cb0", "#7f80d0"), 0.6)
    scene.stamp(castle, 105, 112 - castle.height)
    for x, y, colours in ((330, 78, ("#b8405c", "#e8687c", "#ffd9a0")), (470, 120, ("#3f7a9c", "#62a8b8", "#e8f4d8")),
                          (690, 134, ("#8450a0", "#b078c8", "#ffe0b0"))):
        scene.stamp(make_balloon(colours), x, y)
    paint_cloud_sea(scene, 206, (100, 190), SEA_CLOUD, 9)
    paint_cloud_sea(scene, 226, (110, 200), ["#9cc6ee", "#b4d6f4", "#cfe6fa", "#e4f2fd"], 10)
    return scene


def paint_cloud_sea(scene, top, widths, tones, count):
    """Banco continuo di nuvole, pieno fino al fondo."""
    for index in range(count):
        cloud = make_cloud(scene.random, int(scene.random.integers(*widths)), tones)
        scene.stamp(cloud, index * WIDTH / count + scene.random.integers(-10, 10), top - cloud.height // 2)
    scene.fill(np.mgrid[0:270, 0:WIDTH][0] > top + 12, tones[0])


def make_balloon(colours):
    """Mongolfiera a spicchi."""
    image, draw = blank(37, 56)
    shade, main, stripe = colours
    draw.ellipse([0, 0, 36, 36], fill=main)
    draw.polygon([(4, 27), (32, 27), (22, 43), (14, 43)], fill=main)
    draw.ellipse([9, 0, 27, 36], fill=stripe)
    draw.polygon([(11, 27), (25, 27), (20, 43), (16, 43)], fill=stripe)
    draw.ellipse([14, 0, 22, 36], fill=main)
    draw.arc([0, 0, 36, 36], 290, 60, fill=shade, width=4)
    draw.line([14, 43, 15, 49], fill="#5a4a60")
    draw.line([22, 43, 21, 49], fill="#5a4a60")
    draw.rectangle([14, 48, 22, 54], fill="#8a5a48")
    draw.line([14, 48, 22, 48], fill="#c08a60")
    return image


def paint_near():
    scene = Scene(122)
    for x, y, width in ((40, 150, 150), (420, 118, 120), (700, 168, 170)):
        scene.stamp(make_cloud(scene.random, width, NEAR_CLOUD), x, y)
    paint_cloud_sea(scene, 246, (80, 160), NEAR_CLOUD, 11)
    return scene
