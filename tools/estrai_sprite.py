#!/usr/bin/env python3
"""Genera tutta la grafica del gioco in assets/ (PNG + sprites.json).

Uso:          python3 tools/estrai_sprite.py
Dipendenze:   Pillow, numpy, scipy   (pip install pillow numpy scipy)
              Servono solo per rigenerare la grafica, non per giocare.

Gli sprite sono ritagliati dai tre poster in materiale-originale/; gli sfondi sono
dipinti da dipingi_sfondi.py. Le coordinate delle tabelle sono pixel dei poster.

Tre modi di staccare una figura dallo sfondo:
  * "outline": lo sfondo si allaga dai bordi del ritaglio e si ferma sul contorno scuro;
  * "polygon": sagoma tracciata a mano, per oggetti senza un contorno chiuso;
  * "sheet":   per la scheda eroe, dove anche lo sfondo e' scuro: si toglie il blu della
               scacchiera e si protegge il mantello, dello stesso blu, con un poligono.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

from dipingi_sfondi import save_backgrounds
from genera_elenco_sprite import write_sprite_index

ROOT = Path(__file__).resolve().parent.parent
POSTER_DIR = ROOT / "materiale-originale"
ASSETS_DIR = ROOT / "assets"

POSTERS = {
    1: "01-livello-universita.webp",
    2: "02-livello-doppio-salto.webp",
    3: "03-side-quest-aperitivo.webp",
}

INK = (8, 8, 20)

# --- Oggetti con contorno scuro chiuso -------------------------------------------------
# nome: poster, riquadro (x0, y0, x1, y1), luminosita' massima del contorno, specchiato.
# Lo specchio serve al riccio, che nel poster guarda a sinistra: nel gioco tutti guardano a destra.
OUTLINED_SPRITES = {
    "hedgehog": (1, (842, 1078, 938, 1152), 66, True),
    "bat":      (2, (632, 845, 756, 907), 70, False),
}

# --- Oggetti con sagoma tracciata a mano -----------------------------------------------
# nome: poster, elenco di poligoni da unire.
TRACED_SPRITES = {
    "coin": (1, [[
        (433, 848), (450, 848), (458, 855), (463, 861), (463, 865), (466, 866), (466, 887), (463, 889),
        (462, 894), (457, 897), (453, 903), (431, 903), (427, 898), (423, 894), (422, 889), (418, 887),
        (418, 866), (421, 865), (421, 860), (427, 855),
    ]]),
    "heart": (2, [[
        (773, 196), (781, 196), (784, 201), (787, 201), (789, 196), (797, 196), (801, 200), (801, 211),
        (797, 215), (792, 221), (787, 225), (783, 225), (778, 220), (773, 214), (768, 211), (768, 200),
    ]]),
    "glass": (3, [[
        (627, 603), (657, 603), (658, 608), (662, 615), (662, 625), (665, 626), (665, 639), (662, 644),
        (656, 650), (649, 655), (646, 656), (646, 671), (652, 673), (657, 677), (657, 681), (626, 681),
        (626, 677), (632, 673), (637, 671), (637, 656), (633, 655), (626, 649), (620, 644), (618, 639),
        (618, 626), (620, 625), (620, 615), (623, 608),
    ]]),
    "books": (1, [[
        (996, 1093), (1020, 1093), (1027, 1096), (1051, 1097), (1051, 1105), (1050, 1115), (1058, 1117),
        (1055, 1122), (1055, 1128), (1057, 1129), (1055, 1135), (1059, 1144), (1052, 1147), (1012, 1150),
        (978, 1144), (978, 1129), (982, 1128), (981, 1117), (984, 1114), (994, 1113), (994, 1104),
        (989, 1101), (989, 1097), (997, 1096),
    ]]),
    "crate": (1, [[(705, 1099), (757, 1099), (757, 1150), (705, 1150)]]),
    "platform": (1, [[
        (360, 906), (365, 904), (510, 904), (516, 910), (519, 914), (519, 927), (515, 930),
        (515, 947), (507, 955), (374, 955), (361, 947), (360, 929), (355, 926), (355, 911),
    ]]),
    "sign": (1, [
        [(71, 1016), (193, 1016), (197, 1021), (197, 1069), (192, 1074), (74, 1074), (68, 1069), (68, 1020)],
        [(84, 1011), (97, 1011), (97, 1018), (84, 1018)],
        [(164, 1011), (181, 1011), (181, 1018), (164, 1018)],
        [(84, 1072), (102, 1072), (102, 1108), (84, 1108)],
        [(163, 1072), (181, 1072), (181, 1108), (163, 1108)],
    ]),
    "lamp": (1, [[
        (249, 965), (256, 965), (257, 970), (261, 973), (261, 976), (265, 977), (265, 981), (262, 982),
        (262, 1000), (258, 1003), (257, 1009), (256, 1015), (256, 1087), (258, 1090), (260, 1098),
        (263, 1106), (263, 1110), (244, 1110), (244, 1106), (247, 1098), (248, 1090), (250, 1087),
        (250, 1015), (248, 1009), (247, 1003), (242, 1000), (242, 982), (238, 981), (238, 977),
        (243, 976), (243, 973), (248, 970),
    ]]),
    "goal": (1, [
        [(1157, 876), (1166, 876), (1170, 881), (1170, 887), (1167, 892), (1167, 1104), (1157, 1104),
         (1157, 892), (1154, 887), (1154, 881)],
        [(1167, 893), (1183, 887), (1195, 887), (1212, 897), (1224, 900), (1235, 895), (1240, 895),
         (1240, 955), (1234, 959), (1218, 960), (1200, 954), (1184, 949), (1167, 956)],
        [(1168, 1104), (1168, 1020), (1176, 1007), (1190, 995), (1204, 986), (1260, 986), (1278, 997),
         (1290, 1009), (1298, 1021), (1299, 1104)],
        [(1154, 1108), (1166, 1100), (1301, 1100), (1313, 1108), (1313, 1135), (1154, 1135)],
    ]),
    "flower": (2, [
        [(668, 929), (669, 923), (674, 920), (681, 921), (685, 926), (686, 929), (691, 929), (696, 934),
         (696, 943), (691, 946), (691, 952), (685, 954), (679, 953), (676, 956), (672, 953), (666, 955),
         (661, 951), (661, 946), (657, 941), (658, 933), (662, 930)],
        [(673, 953), (680, 953), (680, 966), (687, 958), (697, 957), (697, 964), (691, 971), (683, 974),
         (681, 980), (674, 980), (672, 975), (663, 971), (656, 965), (656, 958), (665, 958), (673, 964)],
    ]),
    "snack": (3, [[
        (1171, 284), (1174, 287), (1166, 294), (1165, 303), (1159, 307), (1166, 311), (1168, 316),
        (1176, 321), (1176, 330), (1165, 338), (1143, 344), (1115, 343), (1097, 338), (1085, 331),
        (1083, 324), (1093, 318), (1096, 313), (1101, 311), (1101, 303), (1108, 301), (1118, 305), (1119, 312),
        (1124, 310), (1128, 311), (1129, 305), (1136, 302), (1140, 297), (1147, 295), (1151, 297),
        (1152, 291), (1158, 289), (1163, 291),
    ]]),
    "portrait-occhiali": (2, [[
        (73, 450), (80, 444), (88, 441), (103, 441), (112, 446), (116, 452), (113, 459), (113, 465),
        (118, 466), (118, 476), (112, 477), (112, 484), (108, 491), (112, 495), (118, 499), (119, 495),
        (123, 491), (131, 491), (135, 496), (135, 505), (128, 510), (121, 515), (104, 516), (104, 524),
        (110, 529), (112, 535), (54, 535), (50, 529), (34, 526), (22, 511), (16, 501), (16, 492),
        (33, 489), (50, 487), (65, 481), (75, 480), (77, 477), (73, 472),
    ]]),
    "portrait-ricci": (2, [[
        (64, 603), (69, 594), (79, 589), (92, 587), (104, 592), (109, 601), (106, 612), (106, 628),
        (101, 638), (110, 643), (118, 651), (121, 660), (127, 663), (126, 651), (131, 647), (138, 649),
        (140, 654), (138, 664), (138, 671), (130, 680), (118, 683), (110, 681), (111, 691), (30, 691),
        (21, 684), (33, 670), (43, 660), (50, 649), (62, 640), (74, 637), (70, 628), (66, 618), (67, 611),
    ]]),
}

# --- Eroi ------------------------------------------------------------------------------
# Riquadri nella scheda eroe del poster 1. "keep" protegge zone dello stesso blu dello sfondo,
# "erase" toglie l'ombra a terra e lo sfondo chiuso fra le gambe.
SHEET_BOXES = {
    "occhiali-idle": {
        "box": (770, 190, 852, 334),
        "erase": [[(811, 298), (815, 298), (815, 334), (801, 334), (801, 325), (803, 316)],
                  [(770, 331), (852, 331), (852, 334), (770, 334)]],
    },
    "occhiali-jump": {
        "box": (999, 177, 1148, 308),
        "keep": [[(1002, 244), (1010, 234), (1014, 232), (1040, 232), (1050, 224), (1062, 220), (1070, 224),
                  (1066, 270), (1062, 279), (1050, 279), (1035, 274), (1026, 264), (1019, 251), (1009, 254), (1003, 255)],
                 [(1106, 226), (1114, 218), (1124, 209), (1138, 218), (1126, 232), (1110, 242), (1106, 243)]],
    },
    "occhiali-throw": {
        "box": (1154, 212, 1275, 332),
        "keep": [[(1157, 285), (1160, 272), (1167, 264), (1190, 263), (1203, 253), (1216, 254), (1208, 295),
                  (1200, 303), (1192, 308), (1181, 303), (1176, 290), (1169, 285), (1162, 292), (1158, 292)]],
        "erase": [[(1226, 309), (1235, 310), (1236, 332), (1197, 332), (1198, 321), (1210, 320)],
                  [(1154, 330), (1275, 330), (1275, 332), (1154, 332)]],
    },
    "ricci-idle": {
        "box": (770, 382, 852, 528),
        "erase": [[(812, 492), (815, 494), (818, 503), (818, 528), (800, 528), (800, 510), (808, 500)],
                  [(770, 526), (852, 526), (852, 528), (770, 528)]],
    },
    "ricci-run": {
        "box": (884, 394, 994, 523),
        "erase": [[(884, 517), (955, 517), (955, 523), (884, 523)]],
    },
    "ricci-jump": {"box": (1022, 385, 1126, 520)},
}

# Il primo eroe corre anche nel poster 2, piu' grande e col mantello ben staccato dal cielo.
OCCHIALI_RUN = {"poster": 2, "box": (434, 522, 598, 663), "sunset": 75, "scale": 0.91}

# Testa del secondo eroe (poster 1, posa del salto): e' l'unica ben disegnata senza occhiali.
CURLY_HEAD = {
    "sheet": "ricci-jump",
    "polygon": [(1042, 384), (1098, 384), (1098, 410), (1092, 420), (1092, 430), (1086, 438), (1077, 441),
                (1064, 439), (1058, 433), (1042, 428)],
    "chin": (1077, 440),
}

# Pose del secondo eroe ottenute dal corpo del primo tipo di figura: vecchia testa da togliere,
# punto del mento su cui appoggiare la testa riccia.
CURLY_BODIES = {
    "idle": {
        "sheet": "ricci-idle", "chin": (817, 440),
        "old_head": [(770, 382), (852, 382), (852, 436), (838, 436), (828, 441), (804, 438), (797, 433), (770, 433)],
        "gold_trim": [[(793, 434), (812, 440), (812, 484), (802, 484), (802, 456), (793, 446)],
                      [(823, 440), (835, 440), (829, 468), (829, 484), (823, 484)]],
    },
    "run": {
        "sheet": "ricci-run", "chin": (950, 450),
        "old_head": [(884, 394), (967, 394), (967, 440), (956, 450), (938, 450), (928, 443), (921, 439), (884, 439)],
    },
    "throw": {
        "sheet": "occhiali-throw", "chin": (1245, 268),
        "old_head": [(1154, 212), (1275, 212), (1275, 255), (1256, 258), (1250, 268), (1236, 267), (1224, 257),
                     (1210, 251), (1154, 251)],
        "cape": [(1154, 240), (1207, 252), (1204, 262), (1206, 272), (1204, 282), (1193, 285), (1194, 297),
                 (1200, 303), (1192, 309), (1154, 309)],
        "gold_trim": [[(1204, 250), (1214, 250), (1236, 266), (1222, 269), (1204, 258)],
                      [(1190, 282), (1204, 282), (1204, 293), (1221, 286), (1232, 290), (1228, 301), (1190, 306)],
                      [(1242, 284), (1252, 284), (1252, 299), (1242, 299)]],
    },
}

# Orli da ripulire nelle sagome tracciate: si toglie, partendo da fuori, lo sfondo rimasto.
# "blue": pixel il cui blu supera il rosso di almeno questo valore (cielo dei poster).
# "sunset": pixel violacei o rosati piu' chiari di questo valore (figure con vestiti blu).
FRINGE = {
    "coin": {"blue": 25}, "heart": {"blue": 25}, "platform": {"blue": 25}, "sign": {"blue": 25},
    "snack": {"blue": 25}, "flower": {"blue": 45}, "goal": {"blue": 60}, "lamp": {"blue": 60},
    "university": {"blue": 75}, "portrait-occhiali": {"sunset": 75}, "portrait-ricci": {"sunset": 88},
}

LOGO = {"poster": 2, "box": (14, 4, 412, 168)}
COVER = {
    "box": (20, 154, 736, 606),
    # Scritte del poster da cancellare: bordo inferiore del logo e frase di presentazione.
    "erase": [(20, 154, 340, 176), (38, 172, 246, 246)],
}
UNIVERSITY = {
    "box": (703, 850, 1114, 1062),
    "polygon": [
        (703, 875), (709, 866), (714, 878), (760, 878), (763, 868), (767, 878), (770, 888), (773, 912), (764, 916),
        (764, 937), (820, 937), (827, 920), (852, 918), (866, 900), (878, 899), (912, 868), (914, 850), (918, 850),
        (918, 868), (956, 899), (970, 901), (982, 918), (1011, 919), (1012, 936), (1056, 936), (1056, 914),
        (1053, 896), (1055, 868), (1060, 880), (1103, 880), (1106, 870), (1113, 880), (1113, 894), (1106, 900),
        (1106, 1062), (708, 1062), (712, 914), (703, 905),
    ],
    # Alberi, lampione e fumetto coprono la base: da queste righe in giu' si prolunga il muro.
    "extend_from": [(703, 790, 994), (790, 1064, 1015), (1064, 1094, 941), (1094, 1114, 948)],
    "sky_bottom": 938,
}


# --- Strumenti -------------------------------------------------------------------------
def load_posters():
    return {number: Image.open(POSTER_DIR / name).convert("RGB") for number, name in POSTERS.items()}


def luminance(rgb):
    return rgb[..., :3] @ np.array([0.299, 0.587, 0.114])


def polygon_mask(polygons, box):
    """Maschera booleana dei poligoni (coordinate del poster) dentro il riquadro."""
    x0, y0, x1, y1 = box
    mask = Image.new("1", (x1 - x0, y1 - y0))
    draw = ImageDraw.Draw(mask)
    for polygon in polygons:
        draw.polygon([(x - x0, y - y0) for x, y in polygon], fill=1)
    return np.asarray(mask).copy()


def bounding_box(polygons):
    xs = [x for polygon in polygons for x, _ in polygon]
    ys = [y for polygon in polygons for _, y in polygon]
    return min(xs), min(ys), max(xs) + 1, max(ys) + 1


def reachable_from_border(passable):
    labels, _ = ndimage.label(passable)
    border = np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]])
    return np.isin(labels, np.unique(border[border > 0]))


def is_sunset(rgb, min_luminance):
    """Cielo al tramonto: colorato (non bianco) e con piu' blu di quanto ne abbia la pelle."""
    rgb = rgb.astype(int)
    colourful = rgb.max(axis=2) - rgb.min(axis=2) > 45
    return colourful & (rgb[..., 2] > rgb[..., 0] * 0.5) & (luminance(rgb) > min_luminance)


def largest_component(mask):
    labels, count = ndimage.label(mask, structure=np.ones((3, 3)))
    if count == 0:
        return mask
    sizes = ndimage.sum(mask, labels, range(1, count + 1))
    return labels == 1 + int(np.argmax(sizes))


def to_sprite(rgb, mask):
    rgba = np.dstack([rgb.astype(np.uint8), np.where(mask, 255, 0).astype(np.uint8)])
    return Image.fromarray(rgba, "RGBA")


def trim(sprite):
    return sprite.crop(sprite.getchannel("A").getbbox())


def add_missing_outline(sprite):
    """Scurisce il bordo della sagoma dove il poster non aveva gia' un contorno."""
    pixels = np.asarray(sprite).copy()
    opaque = pixels[..., 3] > 0
    edge = opaque & ~ndimage.binary_erosion(opaque)
    pixels[edge & (luminance(pixels) > 30), :3] = INK
    return Image.fromarray(pixels, "RGBA")


# --- Ritagli semplici ------------------------------------------------------------------
def cut_outlined(poster, box, outline_luminance):
    rgb = np.asarray(poster.crop(box))
    background = reachable_from_border(luminance(rgb) > outline_luminance)
    return to_sprite(rgb, largest_component(~background))


def cut_traced(poster, polygons, fringe):
    box = bounding_box(polygons)
    rgb = np.asarray(poster.crop(box))
    return to_sprite(rgb, remove_fringe(rgb, polygon_mask(polygons, box), fringe))


def remove_fringe(rgb, shape, fringe):
    if fringe is None:
        return shape
    if "blue" in fringe:
        background = rgb[..., 2].astype(int) - rgb[..., 0] > fringe["blue"]
    else:
        background = is_sunset(rgb, fringe["sunset"])
    # La cornice vuota garantisce che l'esterno della sagoma sia un'unica zona raggiungibile.
    passable = np.pad(~shape | background, 1, constant_values=True)
    return shape & ~reachable_from_border(passable)[1:-1, 1:-1]


def cut_logo(poster):
    """Il logo e' chiaro su fondo scuro: si tengono le parti luminose piu' un bordo scuro."""
    rgb = np.asarray(poster.crop(LOGO["box"]))
    bright = luminance(rgb) > 95
    labels, count = ndimage.label(bright, structure=np.ones((3, 3)))
    sizes = ndimage.sum(bright, labels, range(1, count + 1))
    letters = np.isin(labels, 1 + np.flatnonzero(np.asarray(sizes) > 100))
    shape = ndimage.binary_dilation(ndimage.binary_closing(letters, iterations=3), iterations=4)
    shape = ndimage.binary_fill_holes(shape)
    near_letters = ndimage.binary_dilation(letters, iterations=2)
    rgb = np.where(near_letters[..., None], rgb, np.minimum(rgb, (14, 16, 52)))
    return to_sprite(rgb, shape)


def cut_cover(poster):
    x0, y0, _, _ = COVER["box"]
    rgb = np.asarray(poster.crop(COVER["box"])).astype(float)
    for left, top, right, bottom in COVER["erase"]:
        fill_from_surroundings(rgb, left - x0, top - y0, right - x0, bottom - y0)
    return Image.fromarray(rgb.astype(np.uint8), "RGB").convert("RGBA")


def fill_from_surroundings(rgb, left, top, right, bottom):
    """Riempie un rettangolo sfumando fra i suoi bordi (equazione di Laplace)."""
    patch = rgb[max(top - 1, 0):bottom + 1, max(left - 1, 0):right + 1]
    inside = np.zeros(patch.shape[:2], bool)
    inside[top - max(top - 1, 0):-1, left - max(left - 1, 0):-1] = True
    patch[inside] = patch[~inside].mean(axis=0)
    for _ in range(2500):
        padded = np.pad(patch, ((1, 1), (1, 1), (0, 0)), mode="edge")
        average = (padded[:-2, 1:-1] + padded[2:, 1:-1] + padded[1:-1, :-2] + padded[1:-1, 2:]) / 4
        patch[inside] = average[inside]


def cut_university(poster):
    x0, y0, _, _ = UNIVERSITY["box"]
    rgb = np.asarray(poster.crop(UNIVERSITY["box"])).copy()
    for left, right, row in UNIVERSITY["extend_from"]:
        columns = slice(left - x0, right - x0)
        rgb[row - y0:, columns] = rgb[row - y0, columns]
    shape = polygon_mask([UNIVERSITY["polygon"]], UNIVERSITY["box"])
    # Il cielo si toglie solo in alto: piu' giu' anche le finestre sono azzurre.
    sky_rows = UNIVERSITY["sky_bottom"] - y0
    shape[:sky_rows] = remove_fringe(rgb[:sky_rows], shape[:sky_rows], FRINGE["university"])
    return to_sprite(rgb, shape)


# --- Eroi ------------------------------------------------------------------------------
def cut_sheet(poster, spec):
    """Ritaglia una posa dalla scheda eroe; il risultato conserva la misura del riquadro."""
    box = spec["box"]
    rgb = np.asarray(poster.crop(box)).astype(int)
    red, blue = rgb[..., 0], rgb[..., 2]
    checkerboard = (blue - red > 38) & (blue > 58) & (blue < 150) & (red < 40)
    keep = polygon_mask(spec.get("keep", []), box)
    figure = ~reachable_from_border(checkerboard & ~keep)
    figure &= ~polygon_mask(spec.get("erase", []), box)
    return add_missing_outline(to_sprite(rgb, largest_component(figure)))


def erase_polygon(sprite, polygon, box):
    pixels = np.asarray(sprite).copy()
    pixels[polygon_mask([polygon], box), 3] = 0
    return Image.fromarray(pixels, "RGBA")


def wear_grey_suit(sprite, gold_trim):
    """Porta la giacca blu coi bordi oro sul completo grigio e nero del secondo eroe."""
    pixels = np.asarray(sprite).astype(float)
    red, green, blue = pixels[..., 0], pixels[..., 1], pixels[..., 2]
    light = pixels[..., :3].mean(axis=2)
    rows = np.arange(pixels.shape[0])[:, None]
    waist = pixels.shape[0] * 0.66
    dark_blue = (blue > red + 12) & (light < 130)
    gold = (blue < red * 0.8) & (red > 40) & gold_trim
    jacket = np.stack([light * 1.25 + 8, light * 1.27 + 10, light * 1.4 + 18], axis=-1)
    trousers = np.stack([light, light * 0.97, light * 0.97], axis=-1)
    recoloured = np.where((rows < waist)[..., None], jacket, trousers)
    pixels[..., :3] = np.where((dark_blue & (light > 14))[..., None], recoloured, pixels[..., :3])
    trim_colour = np.stack([light * 0.62, light * 0.64, light * 0.74], axis=-1)
    pixels[..., :3] = np.where(gold[..., None], trim_colour, pixels[..., :3])
    return Image.fromarray(pixels.clip(0, 255).astype(np.uint8), "RGBA")


def put_curly_head(body, box, chin, head, head_chin):
    """Appoggia la testa sul corpo facendo coincidere il mento; aggiunge spazio in alto."""
    margin = 24
    canvas = Image.new("RGBA", (body.width + 2 * margin, body.height + 2 * margin))
    canvas.alpha_composite(body, (margin, margin))
    x = chin[0] - box[0] - head_chin[0] + margin
    y = chin[1] - box[1] - head_chin[1] + margin
    canvas.alpha_composite(head, (x, y))
    return canvas


def passing_step(sprite, hip, legs_top, shoe_width):
    """Ricava il secondo passo di corsa avvicinando le gambe al bacino.

    Le scarpe si spostano senza deformarsi; i calzoni si accorciano in orizzontale.
    """
    source = np.asarray(sprite)
    result = source.copy()
    result[legs_top:] = 0
    columns = np.arange(source.shape[1])
    filled = np.flatnonzero((source[legs_top + 4:, :, 3] > 0).any(axis=0))
    back_shoe, front_shoe = filled[0] + shoe_width, filled[-1] - shoe_width
    back_reach, front_reach = 0.45 * (hip - back_shoe), 0.45 * (front_shoe - hip)
    squeezed = hip + np.interp(columns, [0, back_shoe, hip, front_shoe, columns[-1]],
                               [-back_reach - back_shoe, -back_reach, 0,
                                front_reach, front_reach + columns[-1] - front_shoe])
    for row in range(legs_top, source.shape[0]):
        # La coscia davanti parte dal fianco: si stringe gradualmente per non staccarsi.
        amount = np.where(columns < hip, 1, min(1, (row - legs_top) / 6))
        moved = columns + (squeezed - columns) * amount
        origin = np.round(np.interp(columns, moved, columns)).astype(int)
        result[row] = source[row, origin]
    return Image.fromarray(result, "RGBA")


def build_occhiali(posters):
    rgb = np.asarray(posters[OCCHIALI_RUN["poster"]].crop(OCCHIALI_RUN["box"]))
    sky = reachable_from_border(is_sunset(rgb, OCCHIALI_RUN["sunset"]))
    run = add_missing_outline(to_sprite(rgb, largest_component(~sky)))
    second_step = passing_step(run, hip=96, legs_top=98, shoe_width=24)
    return {
        "idle": cut_sheet(posters[1], SHEET_BOXES["occhiali-idle"]),
        "run1": shrink(run, OCCHIALI_RUN["scale"]),
        "run2": shrink(second_step, OCCHIALI_RUN["scale"]),
        "jump": cut_sheet(posters[1], SHEET_BOXES["occhiali-jump"]),
        "throw": cut_sheet(posters[1], SHEET_BOXES["occhiali-throw"]),
    }


def shrink(sprite, scale):
    size = (round(sprite.width * scale), round(sprite.height * scale))
    small = sprite.convert("RGBa").resize(size, Image.LANCZOS).convert("RGBA")
    # Trasparenza netta: i bordi sfumati stonerebbero con la pixel art.
    small.putalpha(small.getchannel("A").point(lambda alpha: 255 if alpha > 110 else 0))
    return small


def build_ricci(posters):
    jump_box = SHEET_BOXES[CURLY_HEAD["sheet"]]["box"]
    jump = cut_sheet(posters[1], SHEET_BOXES[CURLY_HEAD["sheet"]])
    head_pixels = np.asarray(jump).copy()
    head_pixels[~polygon_mask([CURLY_HEAD["polygon"]], jump_box), 3] = 0
    head = Image.fromarray(head_pixels, "RGBA")
    head_chin = (CURLY_HEAD["chin"][0] - jump_box[0], CURLY_HEAD["chin"][1] - jump_box[1])

    poses = {"jump": jump}
    for pose, spec in CURLY_BODIES.items():
        box = SHEET_BOXES[spec["sheet"]]["box"]
        body = cut_sheet(posters[1], SHEET_BOXES[spec["sheet"]])
        body = erase_polygon(body, spec["old_head"], box)
        if "cape" in spec:
            body = add_missing_outline(erase_polygon(body, spec["cape"], box))
        if pose != "run":  # la posa di corsa del poster ha gia' il completo grigio
            body = wear_grey_suit(body, polygon_mask(spec["gold_trim"], box))
        poses[pose] = put_curly_head(body, box, spec["chin"], head, head_chin)
    run = poses.pop("run")
    poses["run1"] = run
    poses["run2"] = passing_step(run, hip=82, legs_top=118, shoe_width=20)
    return poses


# --- Scrittura -------------------------------------------------------------------------
def build_sprites(posters):
    sprites = {}
    for hero, poses in (("occhiali", build_occhiali(posters)), ("ricci", build_ricci(posters))):
        for pose, sprite in poses.items():
            sprites[f"hero-{hero}-{pose}"] = sprite
    for name, (poster, box, outline, mirrored) in OUTLINED_SPRITES.items():
        sprite = cut_outlined(posters[poster], box, outline)
        sprites[name] = sprite.transpose(Image.FLIP_LEFT_RIGHT) if mirrored else sprite
    for name, (poster, polygons) in TRACED_SPRITES.items():
        sprite = cut_traced(posters[poster], polygons, FRINGE.get(name))
        sprites[name] = add_missing_outline(sprite) if name.startswith("portrait-") else sprite
    sprites["logo"] = cut_logo(posters[LOGO["poster"]])
    sprites["cover"] = cut_cover(posters[1])
    sprites["university"] = cut_university(posters[1])
    return sprites


def save_sprites(sprites):
    ASSETS_DIR.mkdir(exist_ok=True)
    for name, sprite in sprites.items():
        trim(sprite).save(ASSETS_DIR / f"{name}.png", optimize=True)


def main():
    sprites = build_sprites(load_posters())
    save_sprites(sprites)
    save_backgrounds(trim(sprites["university"]))
    write_sprite_index()


if __name__ == "__main__":
    main()
