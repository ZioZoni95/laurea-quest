"""Fabbrica dei giocattoli: una cameretta gigante con torri di cubi, trenino e matite alte come alberi."""
import numpy as np
from PIL import Image, ImageDraw

from sfondi.cielo import paint_glow
from sfondi.forme import blank, make_ball, make_cylinder, paint_hills, smooth_ridge
from sfondi.scena import HEIGHT, LIFT, WIDTH, Scene, dither, mix, rgb

TOY_COLOURS = ["#e8504c", "#f0a030", "#f4d04c", "#58b868", "#4898d8", "#9468c8"]
WALL = ("#5aa0a8", "#8cc8c0", "#c8e4cc", "#f4ecc8")
FAR_VEIL = "#a8d4c8"

TERRAIN = {"surface": "studs", "cover": ["#7a2434", "#c83c44", "#ec5c54", "#ff8c74", "#ffd4bc"],
           "soil": ["#34284c", "#4c5c98", "#5c78b4", "#88a4d4"], "soil_style": "toy_blocks",
           "stripes": ["#4878b8", "#c88c3c", "#4c9464", "#8c60ac", "#4878b8", "#b85858"]}


def paint_far():
    scene = Scene(211)
    paint_wallpaper(scene)
    for x in (150, 630):
        paint_glow(scene, x + 55, 98, 92, "#fff4c0", 0.45)
        scene.stamp(make_window(), x, 46)
    paint_mobile(scene, 420, 10)
    paint_mobile(scene, 860, 2)
    for x, columns, rows in ((20, 3, 5), (300, 4, 4), (540, 2, 6), (770, 4, 5)):
        tower = make_block_tower(scene.random, columns, rows, 26, 0.42)
        scene.stamp(tower, x, 236 - tower.height)
    for x, size in ((120, 88), (470, 104), (880, 80)):
        stacker = make_ring_stacker(size, 0.4)
        scene.stamp(stacker, x, 236 - stacker.height)
    paint_shelf_track(scene, 214)
    scene.stamp(make_train(), 660, 214 - 34)
    paint_hills(scene, smooth_ridge(scene.random, 244, 10, (2, 6)), ["#a87858", "#c0906c", "#dcb48c"], 16)
    return scene


def paint_wallpaper(scene):
    """Parete a righe larghe 48, che dividono la striscia, con stelline sparse."""
    level = np.repeat(np.linspace(0, 1, HEIGHT)[:, None], WIDTH, axis=1)
    level = np.floor(level * 14 + dither(level.shape) * 0.9) / 14
    channels = [np.interp(level, np.linspace(0, 1, len(WALL)), [rgb(c)[i] for c in WALL]) for i in range(3)]
    wall = np.stack(channels, axis=-1)
    wall[:, (np.arange(WIDTH) // 24) % 2 == 0] *= 0.955
    scene.fill(np.ones((HEIGHT, WIDTH), bool), wall)
    star, draw = blank(7, 7)
    draw.line([3, 0, 3, 6], fill="#e8f4dc")
    draw.line([0, 3, 6, 3], fill="#e8f4dc")
    draw.rectangle([2, 2, 4, 4], fill="#fffbe4")
    for row, y in enumerate(range(44, 200, 34)):
        for x in range(12 + (row % 2) * 24, WIDTH, 48):
            scene.stamp(star, x - 3, y)


def make_window():
    """Finestra ad arco sul giardino, con le tende."""
    image, draw = blank(112, 108)
    draw.rounded_rectangle([14, 2, 97, 140], 40, fill="#b8784c")
    draw.rounded_rectangle([19, 7, 92, 140], 36, fill="#8cd4f0")
    draw.ellipse([12, 72, 70, 130], fill="#8cc870")
    draw.ellipse([50, 80, 110, 140], fill="#74b464")
    draw.ellipse([28, 30, 52, 42], fill="#f4fcff")
    draw.ellipse([40, 26, 60, 42], fill="#f4fcff")
    draw.rectangle([54, 4, 57, 107], fill="#d89c64")
    draw.rectangle([16, 58, 95, 61], fill="#d89c64")
    draw.rectangle([92, 40, 112, 107], fill=(0, 0, 0, 0))
    draw.rectangle([92, 40, 97, 107], fill="#b8784c")
    for side in (0, 1):
        for fold in range(4):
            x = fold * 5 if side == 0 else 107 - fold * 5
            draw.polygon([(x, 4), (x + 5, 4), (x + 4 - side * 3, 98), (x - side * 3, 98)],
                         fill="#e87c74" if fold % 2 else "#d4605c")
    draw.rectangle([0, 0, 111, 5], fill="#f0c468")
    draw.rectangle([6, 102, 106, 107], fill="#d89c64")
    return image


def paint_mobile(scene, x, drop):
    """Giostrina appesa: luna, stelle e palline."""
    image, draw = blank(94, 74)
    draw.line([8, 18, 82, 18], fill="#b8784c", width=2)
    draw.line([45, 12, 8, 18], fill="#7c5c48")
    draw.line([45, 12, 82, 18], fill="#7c5c48")
    for index, column in enumerate((8, 27, 45, 63, 82)):
        length = (24, 38, 30, 42, 26)[index]
        draw.line([column, 18, column, 18 + length], fill="#7c5c48")
        image.alpha_composite(make_toy_ball(11, TOY_COLOURS[index], 0.2), (max(0, column - 5), 18 + length))
    ImageDraw.Draw(scene.image).line([x + 45, LIFT, x + 45, LIFT + drop + 12], fill="#7c5c48")
    scene.stamp(image, x, LIFT + drop)


def make_toy_ball(size, colour, veil=0.0):
    tones = [mix(mix(colour, "#3c1c4c", 0.4), FAR_VEIL, veil), mix(colour, FAR_VEIL, veil),
             mix(mix(colour, "#ffffff", 0.3), FAR_VEIL, veil), mix(mix(colour, "#ffffff", 0.65), FAR_VEIL, veil)]
    return make_ball(size, tones)


def make_toy_block(size, colour, symbol):
    """Cubo di legno con cornice e un simbolo (mai lettere)."""
    image, draw = blank(size, size)
    dark, light = mix(colour, "#3c1c4c", 0.4), mix(colour, "#ffffff", 0.45)
    draw.rectangle([0, 0, size - 1, size - 1], fill=colour)
    draw.line([0, 0, size - 1, 0], fill=light)
    draw.line([0, 0, 0, size - 1], fill=light)
    draw.line([size - 1, 0, size - 1, size - 1], fill=dark)
    draw.line([0, size - 1, size - 1, size - 1], fill=dark)
    inset, middle = size // 6, size / 2
    draw.rectangle([inset, inset, size - 1 - inset, size - 1 - inset], fill=mix(colour, "#fff4dc", 0.62))
    reach = size * 0.22
    if symbol == 0:
        draw.ellipse([middle - reach, middle - reach, middle + reach, middle + reach], fill=dark)
    elif symbol == 1:
        draw.polygon([(middle, middle - reach), (middle + reach, middle + reach), (middle - reach, middle + reach)], fill=dark)
    elif symbol == 2:
        draw.polygon([(middle, middle - reach * 1.2), (middle + reach, middle), (middle, middle + reach * 1.2), (middle - reach, middle)], fill=dark)
    else:
        for angle in np.arange(5) * 2 * np.pi / 5 - np.pi / 2:
            draw.line([middle, middle, middle + np.cos(angle) * reach * 1.2, middle + np.sin(angle) * reach * 1.2], fill=dark, width=3)
    return image


def make_block_tower(random, columns, rows, size, veil):
    image, _ = blank(columns * size + 8, rows * size)
    for row in range(rows):
        width = max(1, columns - row * columns // rows)
        start = (columns - width) * size // 2 + int(random.integers(0, 7))
        for column in range(width):
            colour = mix(str(random.choice(TOY_COLOURS)), FAR_VEIL, veil)
            block = make_toy_block(size, colour, int(random.integers(0, 4)))
            image.alpha_composite(block, (start + column * size, (rows - 1 - row) * size))
    return image


def make_ring_stacker(height, veil):
    """Anelli colorati infilati su un perno, dal piu' largo al piu' stretto."""
    width = int(height * 0.8)
    image, draw = blank(width, height)
    middle = width // 2
    draw.rectangle([middle - 3, 4, middle + 3, height], fill=mix("#e8c890", FAR_VEIL, veil))
    ring = height // 7
    for index in range(6):
        half = width / 2 * (1 - index * 0.13)
        top = height - (index + 1) * ring
        colour = mix(TOY_COLOURS[index], FAR_VEIL, veil)
        draw.rounded_rectangle([middle - half, top, middle + half - 1, top + ring - 1], ring // 2, fill=mix(colour, "#3c1c4c", 0.35))
        draw.rounded_rectangle([middle - half, top, middle + half - 3, top + ring - 3], ring // 2, fill=colour)
        draw.line([middle - half * 0.7, top + 2, middle + half * 0.1, top + 2], fill=mix(colour, "#ffffff", 0.6))
    image.alpha_composite(make_toy_ball(ring, TOY_COLOURS[0], veil), (middle - ring // 2, 0))
    return image


def paint_shelf_track(scene, top):
    """Binario di legno del trenino: traversine ogni 12 pixel."""
    draw = ImageDraw.Draw(scene.image)
    draw.rectangle([0, top, WIDTH, top + 2], fill="#c8906c")
    draw.rectangle([0, top + 3, WIDTH, top + 7], fill="#946048")
    for x in range(0, WIDTH, 12):
        draw.rectangle([x, top + 3, x + 5, top + 6], fill="#e0b080")
    for x in range(24, WIDTH, 96):
        pillar = make_cylinder(10, 36, ("#8c5c48", "#b88460", "#dcb088"))
        scene.stamp(pillar, x, top + 8)


def make_train():
    """Locomotiva giocattolo con tre vagoni."""
    image, draw = blank(196, 34)
    for index, x in enumerate((0, 46, 92)):
        colour = mix(TOY_COLOURS[index + 2], FAR_VEIL, 0.25)
        draw.rectangle([x, 12, x + 38, 26], fill=colour)
        draw.line([x, 12, x + 38, 12], fill=mix(colour, "#ffffff", 0.5))
        draw.rectangle([x + 38, 22, x + 46, 24], fill="#6c4c54")
        for ball in range(3):
            image.alpha_composite(make_toy_ball(11, TOY_COLOURS[(index + ball) % 6], 0.25), (x + 2 + ball * 12, 3))
        draw.rectangle([x, 13, x + 38, 26], fill=colour)
    engine = mix("#e8504c", FAR_VEIL, 0.2)
    draw.rectangle([138, 4, 158, 26], fill=engine)
    draw.rectangle([135, 1, 161, 5], fill=mix("#4898d8", FAR_VEIL, 0.2))
    draw.rectangle([143, 9, 153, 16], fill="#fff0b0")
    draw.rounded_rectangle([156, 10, 188, 26], 5, fill=engine)
    draw.line([158, 12, 184, 12], fill="#ffc0b0")
    draw.polygon([(172, 10), (170, 0), (182, 0), (180, 10)], fill="#5c4c64")
    draw.polygon([(186, 27), (195, 27), (186, 18)], fill="#e8c050")
    for x in (3, 25, 49, 71, 95, 117, 140, 158, 174):
        draw.ellipse([x, 22, x + 11, 33], fill="#5c4454")
        draw.ellipse([x + 3, 25, x + 8, 30], fill="#e8c050")
    return image


def paint_near():
    scene = Scene(212)
    for x, height, colour in ((70, 150, 0), (104, 118, 4), (600, 164, 3), (636, 128, 1), (860, 138, 5)):
        scene.stamp(make_pencil(24, height, TOY_COLOURS[colour]), x, 256 - height)
    for x, columns, rows in ((250, 3, 2), (740, 2, 3)):
        tower = make_block_tower(scene.random, columns, rows, 34, 0.12)
        scene.stamp(tower, x, 254 - tower.height)
    for x, size, colour in ((190, 42, 1), (430, 58, 4), (540, 34, 0), (920, 40, 3)):
        scene.stamp(make_beach_ball(size, colour), x, 254 - size)
    paint_hills(scene, smooth_ridge(scene.random, 253, 6, (3, 9)), ["#6c3c4c", "#8c5458", "#b4786c"], 10)
    return scene


def make_pencil(width, height, colour):
    """Matita in piedi, con la punta in alto."""
    image, _ = blank(width, height)
    tones = (mix(colour, "#3c1c4c", 0.45), mix(colour, FAR_VEIL, 0.12), mix(colour, "#ffffff", 0.35))
    tip = int(width * 1.3)
    image.paste(make_cylinder(width, height - tip, tones), (0, tip))
    draw = ImageDraw.Draw(image)
    draw.polygon([(0, tip), (width // 2, 0), (width - 1, tip)], fill="#ecc89c")
    draw.polygon([(width // 2, 0), (width - 1, tip), (width * 2 // 3, tip)], fill="#c89c74")
    draw.polygon([(width // 2 - 4, tip // 3), (width // 2, 0), (width // 2 + 4, tip // 3)], fill=tones[0])
    return image


def make_beach_ball(size, colour):
    """Palla a spicchi alternati."""
    ball = np.asarray(make_toy_ball(size, TOY_COLOURS[colour], 0.1)).copy()
    white = np.asarray(make_ball(size, ["#c0a8b8", "#e8d8d8", "#fcf4ec", "#ffffff"]))
    grid_y, grid_x = np.mgrid[0:size, 0:size] - size / 2
    slices = np.floor((np.arctan2(grid_y + size * 0.2, grid_x + size * 0.1) + np.pi) / (np.pi / 3)).astype(int) % 2 == 0
    ball[slices] = white[slices]
    return Image.fromarray(ball, "RGBA")
