"""I sei temi della prima versione: campus, tramonto, neve, notte, giungla e aperitivo.

Ogni tema ha due funzioni: <tema>_far dipinge la scena lontana, <tema>_near quella vicina.
"""
from PIL import Image, ImageDraw

from sfondi.cielo import make_moon, paint_clouds, paint_glow, paint_sky, paint_stars
from sfondi.edifici import make_castle, make_lantern, make_town, paint_string_lights
from sfondi.natura import (
    LEAF, make_cliff, make_cypress, make_foliage, make_island, make_snowy_pine, make_tree, make_vine,
    paint_canopy, paint_hedge, paint_lake, paint_light_rays, paint_mountains, paint_snow_ground, ridge,
)
from sfondi.scena import Scene, WIDTH


def campus_far(university):
    scene = Scene(11)
    paint_sky(scene, ["#0a5fd0", "#1b86e6", "#3aa8f0", "#7fd0f7", "#c9ecfb"], 215)
    clouds = ["#9cc3f0", "#c5dcf8", "#e8f0fd", "#ffffff"]
    paint_clouds(scene, 7, (12, 60), (46, 100), clouds)
    paint_clouds(scene, 6, (80, 118), (70, 150), clouds)
    paint_mountains(scene, ridge(scene.random, 200, 75), ["#6d9ee0", "#4f86d2", "#3b6fc0"], "#8cc4e8")
    paint_mountains(scene, ridge(scene.random, 214, 40, (3, 12)), ["#5a94c0", "#417cae", "#2f659a"], "#6fb0b0")
    paint_hedge(scene, 214, (14, 26), LEAF["campus-far"], 26)
    paint_university(scene, university, 350, 232)
    for x in (30, 118, 200, 296, 668, 742, 830, 905):
        tree = make_tree(scene.random, int(scene.random.integers(48, 72)), LEAF["campus-far"])
        scene.stamp(tree, x, 236 - tree.height)
    paint_hedge(scene, 236, (9, 17), LEAF["campus"], 20, flowers=0.02)
    return scene


def paint_university(scene, university, x, base, scale=0.68):
    """L'edificio del poster, rimpicciolito: resta sullo sfondo e la grana e' come il resto."""
    size = (int(university.width * scale), int(university.height * scale))
    building = university.resize(size, Image.BOX)
    building.putalpha(building.getchannel("A").point(lambda alpha: 255 if alpha > 127 else 0))
    scene.stamp(building, x, base - building.height)


def campus_near():
    scene = Scene(12)
    for x, size in ((60, 96), (330, 82), (590, 104), (800, 78)):
        tree = make_tree(scene.random, size, LEAF["campus"])
        scene.stamp(tree, x, 252 - tree.height)
    paint_hedge(scene, 246, (8, 26), LEAF["campus"], 24, flowers=0.05)
    return scene


SUNSET_ROCK = ("#4a2a62", "#7a4470", "#b0647a")

SUNSET_ROCK_NEAR = ("#38204e", "#5e3458", "#8c4c5c")

SUNSET_WATER = ("#4f8fe0", "#8cc4f5", "#eaf7ff")


def tramonto_far():
    scene = Scene(21)
    paint_sky(scene, ["#2a3a9e", "#5546b4", "#9a58bc", "#e0709a", "#ff9a6b", "#ffc766"], 210)
    paint_stars(scene, 60, 60, ["#ffd7f0", "#c9c2ff"])
    paint_clouds(scene, 7, (18, 66), (50, 120), ["#8a4fb0", "#b65fb0", "#e57fa8", "#ff9f9a"])
    paint_clouds(scene, 6, (92, 126), (110, 200), ["#d9688f", "#f48a80", "#ffae78", "#ffd48a"])
    paint_mountains(scene, ridge(scene.random, 205, 70), ["#d77a9a", "#b35f9c", "#8f4f9a"], "#f2a07a")
    castle = make_castle(("#4b3a92", "#6d52ac", "#9a74c4"), "#ffcf7a", ("#3a2f80", "#5a469c"), 0.95)
    scene.stamp(castle, 500, 212 - castle.height)
    paint_mountains(scene, ridge(scene.random, 216, 34, (3, 12)), ["#a4578f", "#814a8c", "#643f80"], "#9a5a86")
    for x, y, width in ((90, 60, 74), (330, 104, 48), (800, 52, 88), (460, 40, 40)):
        scene.stamp(make_island(scene.random, width, SUNSET_ROCK, LEAF["tramonto"]), x, y)
    for x, width, height in ((700, 92, 118), (200, 70, 86)):
        cliff = make_cliff(scene.random, width, height, SUNSET_ROCK, LEAF["tramonto"], SUNSET_WATER)
        scene.stamp(cliff, x, 246 - cliff.height)
    paint_hedge(scene, 222, (10, 24), LEAF["tramonto-far"], 24)
    paint_hedge(scene, 238, (8, 16), LEAF["tramonto"], 20, flowers=0.03)
    return scene


def tramonto_near():
    scene = Scene(22)
    for x, width, height in ((120, 60, 96), (640, 74, 124)):
        cliff = make_cliff(scene.random, width, height, SUNSET_ROCK_NEAR, LEAF["tramonto"])
        scene.stamp(cliff, x, 262 - cliff.height)
    for x, size in ((400, 84), (860, 92)):
        tree = make_tree(scene.random, size, LEAF["tramonto"], ("#33203c", "#5a3448"))
        scene.stamp(tree, x, 252 - tree.height)
    paint_hedge(scene, 246, (8, 24), LEAF["tramonto"], 24, flowers=0.06)
    return scene


def neve_far():
    scene = Scene(31)
    paint_sky(scene, ["#1c2f7a", "#2f57ac", "#5688cc", "#93bfe8", "#d6ecfa"], 214)
    paint_stars(scene, 90, 80, ["#ffffff", "#cfe4ff"])
    paint_clouds(scene, 7, (24, 90), (60, 140), ["#7ea6da", "#a5c6ea", "#cfe3f7", "#f2f9ff"])
    paint_mountains(scene, ridge(scene.random, 206, 110), ["#8fb4e0", "#6a93cb", "#4c74b2"], "#b9d6f0",
                    snow=("#c5dcf4", "#ffffff"))
    paint_mountains(scene, ridge(scene.random, 218, 56, (3, 12)), ["#7ba6d8", "#5a86c2", "#416ba8"], "#c4def2",
                    snow=("#d3e6f8", "#ffffff"))
    for x in range(0, WIDTH, 34):
        pine = make_snowy_pine(scene.random, int(scene.random.integers(34, 62)), LEAF["neve-far"])
        scene.stamp(pine, x + scene.random.integers(-10, 10), 234 - pine.height)
    paint_snow_ground(scene, 228, ("#b5d3ee", "#e6f3fd"))
    return scene


def neve_near():
    scene = Scene(32)
    ice = ("#3f7ec4", "#7db8ea", "#d5f0ff")
    for x, width, height in ((250, 80, 86), (720, 64, 70)):
        cliff = make_cliff(scene.random, width, height, ice, LEAF["neve"][1:] + ["#ffffff"])
        scene.stamp(cliff, x, 262 - cliff.height)
    for x, size in ((20, 120), (84, 92), (170, 134), (400, 104), (470, 142), (560, 96), (640, 126),
                    (830, 138), (905, 100)):
        pine = make_snowy_pine(scene.random, size, LEAF["neve"])
        scene.stamp(pine, x, 256 - pine.height)
    paint_snow_ground(scene, 240, ("#a9cbea", "#ffffff"))
    return scene


def notte_far():
    scene = Scene(41)
    paint_sky(scene, ["#070b2c", "#101648", "#241f68", "#42307f", "#6a4490"], 214)
    paint_stars(scene, 260, 150, ["#ffffff", "#cfd8ff", "#ffe9a8"])
    paint_glow(scene, 180, 78, 42, "#bcd0ff", 0.45)
    scene.stamp(make_moon(17), 163, 61)
    paint_clouds(scene, 6, (60, 124), (80, 170), ["#1f1d58", "#2c2a6c", "#41397f", "#5b4c94"])
    paint_mountains(scene, ridge(scene.random, 208, 72), ["#3a3a80", "#2b2d6c", "#1f2358"], "#4a3a80")
    paint_glow(scene, 560, 150, 100, "#8a63c8", 0.35)
    castle = make_castle(("#232456", "#39397a", "#5c5aa4"), "#ffc65a", ("#1b1a48", "#2c2a66"), 1.2)
    scene.stamp(castle, 460, 220 - castle.height)
    paint_lake(scene, 214, 236)
    paint_hedge(scene, 238, (8, 22), LEAF["notte"], 22, flowers=0.01)
    return scene


def notte_near():
    scene = Scene(42)
    for x, size in ((40, 100), (300, 84), (545, 108), (800, 90)):
        tree = make_tree(scene.random, size, LEAF["notte"], ("#0c0e2a", "#1c1c48"))
        scene.stamp(tree, x, 254 - tree.height)
    for x in (220, 460, 700, 940):
        scene.stamp(make_lantern(), x, 186)
        paint_glow(scene, x + 6, 195, 30, "#ffb850", 0.5)
    paint_hedge(scene, 246, (8, 22), LEAF["notte"], 24, flowers=0.03)
    return scene


RUIN = ("#1d4440", "#35645a", "#5c8a72")


def giungla_far():
    scene = Scene(51)
    paint_sky(scene, ["#0b3a3c", "#14595a", "#2b8074", "#5bab8a", "#a5d6a2"], 220)
    paint_light_rays(scene)
    paint_mountains(scene, ridge(scene.random, 200, 60, (3, 10)), ["#3f8d78", "#317a6c", "#256860"], "#4f9d80")
    temple = make_castle(RUIN, "#0f302f", None, 0.9)
    scene.stamp(temple, 420, 226 - temple.height)
    for x, width, height in ((140, 90, 150), (770, 84, 134)):
        cliff = make_cliff(scene.random, width, height, RUIN, LEAF["giungla-far"], ("#3f9fb4", "#7fd0d6", "#e4fbf6"))
        scene.stamp(cliff, x, 246 - cliff.height)
    for x in (10, 270, 590, 870):
        size = int(scene.random.integers(110, 130))
        tree = make_tree(scene.random, size, LEAF["giungla-far"], ("#123332", "#24504a"))
        scene.stamp(tree, x, 246 - tree.height)
    paint_canopy(scene, LEAF["giungla-far"], (16, 34))
    paint_hedge(scene, 234, (10, 26), LEAF["giungla-far"], 22)
    return scene


def giungla_near():
    scene = Scene(52)
    for x, height in ((90, 96), (150, 60), (520, 110), (850, 74)):
        scene.stamp(make_pillar(scene.random, height), x, 254 - height)
    for x, size in ((250, 128), (660, 140)):
        tree = make_tree(scene.random, size, LEAF["giungla"], ("#1d1a18", "#3c3326"))
        scene.stamp(tree, x, 256 - tree.height)
    paint_canopy(scene, LEAF["giungla"], (6, 15))
    paint_hedge(scene, 246, (10, 30), LEAF["giungla"], 22, flowers=0.05)
    return scene


def make_pillar(random, height):
    """Colonna in rovina coperta di rampicanti."""
    image = Image.new("RGBA", (30, height))
    draw = ImageDraw.Draw(image)
    draw.rectangle([6, 8, 23, height], fill="#46685c")
    draw.rectangle([6, 8, 10, height], fill="#7d9c7e")
    draw.rectangle([18, 8, 23, height], fill="#2a4844")
    draw.rectangle([2, 0, 27, 8], fill="#5f8270")
    draw.line([2, 8, 27, 8], fill="#223c3a")
    for row in range(20, height, 14):
        draw.line([6, row, 23, row], fill="#2a4844")
    image.alpha_composite(make_vine(random, height - 14, LEAF["giungla"], 0.4), (1, 4))
    image.alpha_composite(make_vine(random, height // 2, LEAF["giungla"], 0.4), (17, 4))
    return image


def aperitivo_far():
    scene = Scene(61)
    paint_sky(scene, ["#33318f", "#6a47ac", "#b85fa8", "#f0808a", "#ffa860", "#ffd070"], 206)
    paint_stars(scene, 60, 50, ["#ffe2f0", "#cfc4ff"])
    paint_clouds(scene, 7, (20, 70), (60, 130), ["#8e4ea8", "#c0629f", "#ec8494", "#ffb088"])
    paint_clouds(scene, 5, (96, 130), (120, 210), ["#e27482", "#fb9670", "#ffba70", "#ffdd90"])
    paint_mountains(scene, ridge(scene.random, 208, 58), ["#c9718f", "#a45a90", "#824c8c"], "#ee9a74")
    paint_mountains(scene, ridge(scene.random, 220, 32, (2, 7)), ["#a8607e", "#8c5078", "#70436f"], "#a86a70")
    town = make_town(scene.random, ("#7a3c5c", "#b8604f", "#eb9a60"), ("#6a2c4c", "#a8443c"), "#ffe08a")
    scene.stamp(town, 330, 232 - town.height)
    for x, size in ((60, 104), (84, 128), (110, 92), (250, 96), (600, 112), (626, 136), (720, 88),
                    (880, 120), (904, 98)):
        cypress = make_cypress(scene.random, size, LEAF["aperitivo-far"])
        scene.stamp(cypress, x, 240 - cypress.height)
    paint_hedge(scene, 236, (8, 20), LEAF["aperitivo-far"], 24)
    return scene


def aperitivo_near():
    scene = Scene(62)
    paint_string_lights(scene, 66, 13, 6)
    for x in (130, 610):
        scene.stamp(make_pergola(scene.random, 210), x, 254 - 176)
    paint_hedge(scene, 247, (6, 18), LEAF["aperitivo"], 22, flowers=0.09)
    return scene


def make_pergola(random, width):
    """Pergola di legno con foglie, fiori e lanterne appese."""
    image = Image.new("RGBA", (width, 176))
    draw = ImageDraw.Draw(image)
    for x in (14, width // 2 - 4, width - 24):
        draw.rectangle([x, 20, x + 8, 176], fill="#6b3a34")
        draw.rectangle([x, 20, x + 2, 176], fill="#a45e40")
        draw.rectangle([x + 7, 20, x + 8, 176], fill="#3f2030")
    draw.rectangle([2, 16, width - 3, 24], fill="#8a4c38")
    draw.line([2, 16, width - 3, 16], fill="#c57a4a")
    draw.line([2, 24, width - 3, 24], fill="#3f2030")
    for x in range(0, width - 50, 20):
        image.alpha_composite(make_foliage(random, 34, 20, LEAF["aperitivo"], flowers=0.08), (x, 0))
    for x in range(6, width - 12, 17):
        image.alpha_composite(make_vine(random, int(random.integers(12, 46)), LEAF["aperitivo"], 0.5), (x, 22))
    for x in (width // 4 + 2, width * 3 // 4 - 6):
        draw.line([x, 24, x, 48], fill="#3f2030")
        draw.rectangle([x - 4, 48, x + 4, 59], fill="#4a2a34")
        draw.rectangle([x - 2, 50, x + 2, 57], fill="#ffd56a")
    return image


# Il significato dei campi e' spiegato in terreno.py.
TERRAIN = {
    "campus": {"surface": "grass", "cover": ["#1d4a24", "#33752a", "#5da02a", "#97c72c", "#d3e84a"],
               "soil": ["#4a2320", "#7a3a28", "#a04e2e", "#c96f3c"]},
    "tramonto": {"surface": "grass", "cover": ["#2f3a2a", "#4f6e2a", "#7f9a2c", "#b9bf38", "#f0dc62"],
                 "soil": ["#3a1f3c", "#653248", "#8c4852", "#b9685c"]},
    "neve": {"surface": "snow", "cover": ["#4f86c6", "#8fbce6", "#c4e0f6", "#e8f5fe", "#ffffff"],
             "soil": ["#23468a", "#3565ac", "#4c86ca", "#7cb4e6"]},
    "notte": {"surface": "slab", "cover": ["#1a1c44", "#3c3f7c", "#6467a8", "#8d90cc", "#bcc0ee"],
              "soil": ["#12132f", "#252750", "#33366a", "#474b86"]},
    "giungla": {"surface": "grass", "cover": ["#0c2c1c", "#1d5a26", "#3c8a2a", "#74b636", "#b6de54"],
                "soil": ["#141f1c", "#2b3a30", "#40523f", "#5f7252"]},
    "aperitivo": {"surface": "slab", "cover": ["#5a2c30", "#a8553c", "#d47f4c", "#f0a868", "#ffd39a"],
                  "soil": ["#4a2232", "#7c3a3a", "#9c4c40", "#bd6a4c"]},
}
