"""Boss dei mondi 7-12. Valgono le stesse regole di boss_superficie: due pose, piedi alla riga GROUND."""
import math

from .boss_superficie import EVIL_EYE, GOLD, GROUND, STEEL, bolt, mortarboard, sparkle
from .canvas import INK, WHITE, Canvas, mix

CYAN = (92, 236, 250)
PINK = (250, 80, 180)


def octopus(attack):
    """Polpo Idraulico: berretto da lavoro, chiave inglese e tubo che perde."""
    c = Canvas(140, 124, margin=14)
    skin, sucker, pipe = (196, 84, 146), (246, 186, 206), (70, 166, 116)
    if attack:
        back = [[(46, 86), (22, 78), (12, 54), (22, 34)], [(94, 86), (118, 78), (128, 54), (116, 34)]]
        front = [[(44, 92), (18, 98), (2, 84), (4, 66)], [(96, 92), (122, 98), (138, 84), (136, 66)],
                 [(54, 98), (40, 114), (20, 116), (12, 108)], [(86, 98), (100, 114), (120, 116), (128, 108)],
                 [(64, 100), (60, 114), (48, 118)], [(76, 100), (80, 114), (92, 118)]]
    else:
        back = [[(46, 86), (24, 88), (14, 74), (22, 62)], [(94, 86), (116, 88), (126, 74), (118, 60)]]
        front = [[(44, 92), (22, 100), (12, 116), (2, 110)], [(96, 92), (118, 100), (128, 116), (138, 110)],
                 [(54, 98), (42, 114), (28, 117), (22, 110)], [(86, 98), (98, 114), (112, 117), (118, 110)],
                 [(64, 100), (58, 114), (50, 118)], [(76, 100), (82, 114), (90, 118)]]
    # Attrezzi impugnati dai tentacoli dietro.
    (left_x, left_y), (right_x, right_y) = back[0][-1], back[1][-1]
    c.limb([(left_x, left_y + 6), (left_x - 1, left_y - 14)], 6, STEEL)
    c.blob([(left_x - 9, left_y - 14), (left_x - 10, left_y - 26), (left_x - 4, left_y - 29), (left_x - 4, left_y - 20),
            (left_x + 3, left_y - 20), (left_x + 3, left_y - 29), (left_x + 9, left_y - 25), (left_x + 8, left_y - 13)], STEEL)
    c.limb([(right_x, right_y + 8), (right_x, right_y - 18)], 9, pipe)
    c.rect(right_x - 7, right_y - 26, 14, 9, pipe, 1)
    c.ellipse(right_x, right_y - 25, 5.4, 2.4, (24, 44, 58), shade=False)
    if attack:
        for x, y, r in ((right_x, right_y - 32, 5), (right_x - 7, right_y - 37, 3.4), (right_x + 8, right_y - 38, 3.6), (right_x + 1, right_y - 41, 3)):
            c.ellipse(x, y, r, r, (96, 190, 246))
    for points in back:
        c.limb(points, (15, 7), mix(skin, INK, 0.15))
    c.blob([(34, 52), (40, 26), (70, 14), (100, 26), (106, 52), (98, 78), (104, 94), (70, 104), (36, 94), (42, 78)], skin, volume=1.2)
    for points in front:
        c.limb(points, (16, 5), skin)
        for (x0, y0), (x1, y1) in zip(points[1:], points[2:]):
            c.ellipse((x0 + x1) / 2, (y0 + y1) / 2 + 2, 2, 1.8, sucker, shade=False, edge=False)
    for x, y, r in ((40, 44, 3), (46, 34, 2.4), (100, 60, 3), (38, 62, 2)):
        c.ellipse(x, y, r, r * 0.8, mix(skin, WHITE, 0.4), shade=False, edge=False)
    c.blob([(38, 32), (44, 8), (70, 0), (96, 8), (102, 32), (70, 26)], (60, 106, 190))    # berretto
    c.blob([(66, 26), (92, 24), (118, 34), (112, 40), (90, 36), (68, 36)], (44, 80, 156))
    c.ellipse(74, 15, 8, 7.4, WHITE)
    bolt(c, 74, 10, 10, (96, 190, 246))
    white = EVIL_EYE if attack else WHITE
    c.eye(60, 52, 11, white=white, angry=True, brow=mix(skin, INK, 0.7))
    c.eye(88, 52, 10.6, white=white, angry=True, brow=mix(skin, INK, 0.7))
    if attack:
        c.blob([(56, 72), (74, 68), (94, 71), (88, 90), (74, 95), (60, 90)], (92, 20, 62), shade=False)
        c.ellipse(75, 88, 9, 4, (238, 104, 130), shade=False, edge=False)
        for x in (64, 74, 84):
            c.poly([(x - 3, 70), (x + 3, 70), (x, 77)], WHITE, shade=False, edge=False)
    else:
        c.limb([(66, 72), (76, 72), (80, 76)], 8, mix(skin, WHITE, 0.15))                  # sifone imbronciato
        c.ellipse(83, 77, 3, 4, (92, 20, 62), shade=False)
    return c


def whale(attack):
    """Balena Bibliotecaria: crocchia, occhiali con catenella e libri sul dorso."""
    c = Canvas(146, 124)
    skin, belly = (72, 118, 182), (222, 234, 240)
    c.blob([(20, 84), (12, 70), (2, 62), (0, 48), (12, 50), (18, 58), (24, 46), (36, 44), (34, 58), (28, 70), (36, 80)], skin)
    body = c.blob([(18, 86), (28, 70), (42, 50), (72, 40), (106, 44), (130, 62), (134, 86), (122, 108), (86, 119), (46, 116), (24, 102)], skin, volume=1.1)
    if attack:
        c.blob([(76, 78), (104, 66), (142, 58), (140, 74), (132, 100), (108, 114), (84, 104)], (110, 26, 62), shade=False)
        c.blob([(92, 100), (112, 90), (132, 98), (116, 110), (98, 110)], (236, 110, 136), shade=False, edge=False)
        c.blob([(54, 104), (80, 100), (100, 112), (134, 96), (138, 104), (116, 116), (76, 118.6), (48, 114)], belly)
        for x in range(88, 140, 7):                                       # fanoni come pagine
            y = 78 - (x - 88) * 0.2
            c.poly([(x, y - 6), (x + 6, y - 7), (x + 5, y + 9), (x + 2, y + 9)], (250, 240, 206))
        c.blob([(78, 72), (92, 52), (120, 46), (138, 50), (146, 60), (143, 69), (126, 71), (104, 77), (84, 81)], skin)
        for x, y, r in ((143, 82, 4), (136, 78, 3), (144, 94, 3), (126, 84, 3)):
            c.ellipse(x, y, r, r, (150, 222, 250))
    else:
        c.blob([(38, 110), (62, 98), (94, 96), (132, 88), (124, 108), (88, 120), (52, 118)], belly, inside=body)
        for start in (100, 106, 112):
            c.line([(50, start + 2), (84, start), (126, start - 9)], mix(belly, skin, 0.6), 1.4, inside=body)
        c.line([(84, 92), (108, 90), (132, 80)], mix(skin, INK, 0.75), 2)
    for x, y, color, width in ((46, 40, (196, 58, 62), 32), (50, 31, (70, 156, 108), 27), (44, 22, (232, 172, 62), 30)):    # libri
        c.rect(x, y, width, 9, color, 1)
        c.rect(x + width - 7, y + 2, 7, 5, (246, 236, 210), edge=False)
        c.rect(x + 4, y + 1, 2, 7, mix(color, WHITE, 0.6), shade=False, edge=False)
    hair = (228, 222, 236)
    c.ellipse(98, 27, 11, 10, hair)
    c.line([(92, 26), (98, 21), (104, 27), (98, 32), (95, 28)], mix(hair, (100, 90, 150), 0.6), 1.4)
    c.limb([(84, 22), (112, 34)], 2, GOLD)
    c.blob([(78, 46), (86, 36), (104, 34), (120, 42), (128, 56), (112, 48), (94, 48)], hair)
    for y in (38, 41):
        c.line([(86, y + 4), (102, y), (118, y + 6)], mix(hair, (100, 90, 150), 0.5))
    c.limb([(84, 62), (74, 74), (70, 86)], 1.6, GOLD)                     # catenella
    white = EVIL_EYE if attack else WHITE
    for x, y, r in ((95, 62, 10.4), (118, 63, 9.4)):
        c.ellipse(x, y, r + 1.8, r + 1.4, (196, 50, 86))
        c.ellipse(x, y, r - 0.8, r - 1.2, white, shade=False)
        c.ellipse(x + 3, y + 1, 3.6, 4.4, INK, shade=False, edge=False)
        c.ellipse(x + 1.6, y - 1, 1.4, 1.4, WHITE, shade=False, edge=False)
    c.limb([(84, 50), (103, 57)], 4, (150, 146, 180))
    c.limb([(128, 53), (110, 58)], 4, (150, 146, 180))
    if attack:
        c.blob([(62, 92), (50, 76), (38, 66), (34, 78), (44, 96), (56, 104)], mix(skin, INK, 0.18))   # pinna alzata
    else:
        c.blob([(62, 94), (50, 100), (42, 112), (52, 116), (66, 110), (74, 100)], skin)
    return c


def pharaoh(attack):
    """Faraone Fuori Sede: maschera d'oro, bende e trolley per i viaggi a casa."""
    c = Canvas(136, 124, margin=16)
    cloth, blue, seam = (230, 212, 170), (40, 86, 172), (150, 116, 90)
    if attack:                                                            # sole magico alle spalle
        for index in range(16):
            angle = math.tau * index / 16
            c.poly([(68 + 36 * math.cos(angle - 0.15), 44 + 36 * math.sin(angle - 0.15)),
                    (68 + 53 * math.cos(angle), 44 + 53 * math.sin(angle)),
                    (68 + 36 * math.cos(angle + 0.15), 44 + 36 * math.sin(angle + 0.15))], (250, 170, 50))
        c.ellipse(68, 44, 41, 41, (255, 214, 90))
    for x in (56, 78):
        c.limb([(x, 88), (x, 112)], 13, cloth)
        c.ellipse(x + 3, 116, 10, 4.4, cloth)
        for y in (98, 105):
            c.line([(x - 6, y), (x, y + 2), (x + 6, y - 1)], seam)
    body = c.blob([(44, 62), (54, 54), (80, 54), (92, 62), (88, 80), (86, 98), (50, 98), (48, 80)], cloth)
    for y in (68, 75, 82):
        c.line([(44, y), (66, y + 3), (92, y - 2)], seam, inside=body)
    c.poly([(50, 84), (86, 84), (90, 96), (76, 102), (74, 110), (62, 110), (60, 102), (46, 96)], (244, 240, 230))
    c.poly([(61, 84), (75, 84), (73, 112), (68, 116), (63, 112)], blue)
    for y in (90, 97, 104):
        c.line([(62, y), (74, y)], GOLD, 2)
    c.rect(48, 80, 40, 6, GOLD, 1)
    c.ellipse(68, 83, 4, 3.6, (214, 56, 62))
    collar = c.blob([(40, 58), (54, 48), (82, 48), (96, 58), (86, 70), (68, 75), (50, 70)], GOLD)
    c.line([(43, 58), (54, 66), (68, 69), (82, 66), (93, 58)], blue, 3, inside=collar)
    c.line([(48, 54), (58, 60), (68, 62), (78, 60), (88, 54)], (214, 56, 62), 2, inside=collar)
    if attack:
        for side in (-1, 1):
            x = lambda distance: 67 + side * distance
            c.limb([(x(24), 62), (x(40), 60), (x(52), 42)], (12, 9), cloth)
            for k in (0.35, 0.6, 0.85):
                c.line([(x(28 + 20 * k), 56 - 10 * k), (x(34 + 20 * k), 65 - 14 * k)], seam)
            c.limb([(x(40), 64), (x(44), 78), (x(40), 86)], (4, 2), cloth)      # bende sciolte
            c.ellipse(x(54), 36, 6, 6, cloth)
            for dx, dy in ((-7, -6), (0, -9), (6, -6)):
                c.limb([(x(54), 34), (x(54 + dx), 34 + dy)], (5, 3.4), cloth)
            c.ellipse(x(55), 16, 8, 8, (70, 220, 190))
            c.ellipse(x(55), 16, 4.6, 4.6, (200, 255, 226), shade=False, edge=False)
            for dx, dy in ((-11, -5), (11, -3), (0, -13)):
                sparkle(c, x(55 + dx), 16 + dy, (140, 250, 210), 3)
    else:
        c.limb([(46, 62), (34, 74), (44, 84)], (12, 9), cloth)
        c.ellipse(46, 85, 5.4, 5, cloth)
        c.limb([(105, 74), (105, 90)], 2, STEEL)
        c.limb([(119, 74), (119, 90)], 2, STEEL)
        c.rect(103, 71, 18, 4, INK, 1)
        c.rect(98, 86, 28, 30, (214, 74, 60), 3)                          # trolley
        for x in (104, 111, 118):
            c.line([(x, 89), (x, 112)], mix((214, 74, 60), INK, 0.45), 1.6)
        c.poly([(101, 98), (113, 95), (115, 105), (103, 108)], WHITE)
        c.line([(104, 101), (112, 99)], blue)
        c.ellipse(103, 117.5, 3, 2.6, INK, shade=False)
        c.ellipse(121, 117.5, 3, 2.6, INK, shade=False)
        c.limb([(90, 62), (104, 66), (112, 71)], (12, 8), cloth)
        c.ellipse(112, 72, 5.4, 4.6, cloth)
    # Copricapo a righe.
    nemes = c.blob([(38, 66), (34, 44), (38, 16), (52, 2), (68, -2), (84, 2), (98, 16), (102, 44), (98, 66), (84, 62), (82, 30), (54, 30), (52, 62)], GOLD)
    for y in range(6, 68, 8):
        c.line([(30, y + 6), (48, y), (68, y - 6), (88, y), (106, y + 6)], blue, 3.4, inside=nemes)
    c.blob([(50, 26), (56, 14), (68, 11), (81, 14), (87, 26), (84, 44), (69, 55), (54, 44)], cloth)
    c.rect(48, 11, 40, 6, GOLD, 2)
    c.limb([(68, 12), (64, 4), (70, -3)], (7, 4), (70, 176, 120))         # cobra
    c.ellipse(71, -3, 4, 3, (70, 176, 120))
    c.dots([(72, -4)], (240, 60, 60))
    white = (110, 255, 214) if attack else WHITE
    for x in (61, 78):
        c.line([(x - 8, 28), (x, 32), (x + 8, 27)], blue, 3)
    c.eye(61, 27, 5.8, white=white, angry=True, brow=blue)
    c.eye(78, 27, 5.6, white=white, angry=True, brow=blue)
    c.line([(55, 20), (64, 22)], seam)
    if attack:
        c.blob([(59, 38), (69, 36), (80, 38), (76, 48), (69, 50), (62, 47)], (74, 30, 50), shade=False)
        for x in (64, 72):
            c.rect(x, 37, 4, 3, WHITE, shade=False, edge=False)
    else:
        c.line([(60, 41), (69, 39), (78, 41)], (90, 50, 50), 2)
        c.line([(55, 45), (66, 49)], seam)
    c.limb([(69, 51), (69, 62)], (6, 8), blue)
    c.line([(66, 56), (72, 56)], GOLD, 1.6)
    c.line([(66, 60), (72, 60)], GOLD, 1.6)
    return c


def cake(attack):
    """Torta Imperiale: tre piani, corona di candeline e braccia di liquirizia."""
    c = Canvas(136, 126, margin=30)
    sponge, pink, cream, cherry = (226, 160, 92), (246, 132, 172), (255, 244, 224), (220, 44, 66)
    licorice = (60, 36, 62)
    for x in (50, 86):
        c.limb([(x, 108), (x, 114)], 8, licorice)
        c.ellipse(x + 3, 117, 11, 3.8, cherry)
    for side in (-1, 1):                                                  # braccia a bastoncino di zucchero
        x = lambda distance: 68 + side * distance
        if attack:
            points = [(x(42), 84), (x(58), 70), (x(56), 46)]
        else:
            points = [(x(42), 84), (x(58), 88), (x(56), 102)]
        c.limb(points, 7, licorice)
        hand_x, hand_y = points[-1]
        c.ellipse(hand_x, hand_y, 8, 7.4, cream)
        c.ellipse(hand_x - side * 6, hand_y + (3 if attack else -3), 3.6, 3.4, cream)
        if attack:
            c.limb([(hand_x, hand_y + 10), (hand_x, hand_y - 26)], 5, WHITE)
            for k in range(0, 34, 8):
                c.line([(hand_x - 3, hand_y + 8 - k), (hand_x + 3, hand_y + 4 - k)], cherry, 2.6)
            c.ellipse(hand_x, hand_y, 7, 5.4, cream)
            c.ellipse(hand_x, hand_y - 30, 9, 8.6, cherry)                # lecca-lecca come mazza
            c.line([(hand_x - 4, hand_y - 30), (hand_x, hand_y - 34), (hand_x + 4, hand_y - 30), (hand_x, hand_y - 27)], WHITE, 1.8)
    tiers = ((66, 44, 40, sponge), (36, 34, 34, pink), (12, 23, 28, sponge))
    for top, half, height, color in tiers:                                # dal piano basso a quello alto
        base = c.rect(68 - half, top, half * 2, height, color, 5)
        c.line([(68 - half, top + height * 0.62), (68, top + height * 0.68), (68 + half, top + height * 0.62)], cream, 4, inside=base)
        c.line([(68 - half, top + height * 0.74), (68, top + height * 0.8), (68 + half, top + height * 0.74)], cherry, 2, inside=base)
        drip = [(68 - half - 3, top + 6), (68 - half + 2, top - 2), (68, top - 6), (68 + half - 2, top - 2), (68 + half + 3, top + 6)]
        steps = half // 5
        for k in range(steps, -steps - 1, -1):
            drip.append((68 + k * 5.2, top + (15 if k % 2 else 8)))
        c.blob(drip, cream if color == pink else mix(pink, WHITE, 0.15))
    for x in (30, 42, 94, 106):
        c.ellipse(x, 63, 4.4, 4.2, cherry)
        c.dots([(x - 1, 61), (x - 2, 62)], WHITE)
    c.ellipse(68, 112, 48, 4.6, (222, 228, 242))
    c.poly([(48, 8), (45, -5), (56, 1), (68, -7), (80, 1), (91, -5), (88, 8), (68, 12)], GOLD)
    for x in (46, 68, 90):
        c.ellipse(x, -6, 2.4, 2.4, cherry)
    for x, color in ((57, CYAN), (79, (130, 220, 120))):
        c.rect(x - 2, -8, 4, 11, color, 1)
        size = 1.6 if attack else 1
        c.blob([(x - 3 * size, -10), (x, -10 - 9 * size), (x + 3 * size, -10), (x, -7)], (250, 140, 40))
        c.blob([(x - 1.4 * size, -10), (x, -10 - 5 * size), (x + 1.4 * size, -10)], (255, 232, 120), shade=False, edge=False)
    white = EVIL_EYE if attack else WHITE
    c.eye(57, 48, 9, color=(100, 24, 50), white=white, angry=True, brow=(110, 40, 40))
    c.eye(82, 48, 8.8, color=(100, 24, 50), white=white, angry=True, brow=(110, 40, 40))
    if attack:
        c.blob([(44, 74), (68, 70), (95, 73), (90, 96), (69, 103), (50, 96)], (106, 20, 48), shade=False)
        c.ellipse(70, 95, 12, 5.4, (240, 112, 136), shade=False, edge=False)
        for x in (50, 60, 70, 80, 89):
            c.poly([(x - 4, 72), (x + 4, 72), (x, 82)], WHITE, shade=False, edge=False)
    else:
        c.line([(52, 82), (62, 88), (76, 88), (90, 81)], (106, 20, 48), 3)
        c.poly([(76, 87), (84, 85), (81, 93)], WHITE)
    return c


def comet_captain(attack):
    """Capitan Cometa: criniera di fuoco celeste, elmo e mantello stellato."""
    c = Canvas(142, 124, margin=16)
    suit, dark, skin = (66, 82, 176), (36, 38, 92), (250, 176, 82)
    trail = ((70, 110, 236), (80, 196, 250), (214, 250, 255))
    spikes = [((50, 26), (22, 20), (0, 28)), ((50, 34), (22, 38), (4, 50)), ((54, 20), (34, 6), (14, 4)), ((62, 14), (52, 0), (38, -4))]
    if not attack:
        spikes = [((52, 28), (34, 18), (24, 4)), ((50, 34), (28, 30), (14, 20)), ((60, 20), (50, 6), (46, -6)), ((52, 40), (34, 42), (20, 38)), ((70, 16), (68, 4), (72, -6))]
    for layer, color in enumerate(trail):
        for start, middle, tip in spikes:
            shrink = 1 - layer * 0.24
            points = [start, tuple(a + (b - a) * shrink for a, b in zip(start, middle)), tuple(a + (b - a) * shrink for a, b in zip(start, tip))]
            c.limb(points, (20 * shrink, 3 * shrink), color, edge=layer == 0)
    if attack:
        c.blob([(56, 54), (34, 58), (8, 78), (2, 98), (16, 94), (24, 106), (40, 96), (60, 90)], (196, 48, 92))      # mantello al vento
    else:
        c.blob([(54, 54), (36, 72), (26, 112), (40, 108), (52, 116), (66, 104), (72, 64)], (196, 48, 92))
    for x, y in ((40, 74), (30, 88), (44, 92)):
        sparkle(c, x, y, (255, 226, 110), 3)
    legs = [((58, 88), (44, 98), (46, 112)), ((74, 88), (90, 98), (92, 112))] if attack else [((60, 88), (58, 100), (57, 112)), ((76, 88), (78, 100), (79, 112))]
    for hip, knee, foot in legs:
        c.limb([hip, knee, foot], (14, 11), suit)
        c.rect(foot[0] - 7, 104, 13, 10, (240, 236, 244), 2)
        c.blob([(foot[0] - 7, 111), (foot[0] + 5, 110), (foot[0] + 12, 116), (foot[0] + 11, GROUND), (foot[0] - 7, GROUND)], (240, 236, 244))
    c.blob([(48, 62), (58, 52), (78, 52), (88, 62), (84, 80), (82, 94), (54, 94), (52, 80)], suit)
    c.poly([(56, 54), (80, 54), (74, 72), (68, 78), (62, 72)], (240, 236, 244))
    c.poly([(68, 57), (70.4, 63), (76, 63), (71.6, 67), (73, 73), (68, 69.6), (63, 73), (64.4, 67), (60, 63), (65.6, 63)], GOLD)
    c.rect(52, 84, 32, 6, dark, 1)
    c.rect(64, 83, 9, 8, GOLD, 2)
    if attack:                                                            # pugno infuocato in avanti
        c.limb([(52, 62), (38, 70), (40, 82)], (13, 10), suit)
        c.ellipse(41, 85, 7, 6.4, (240, 236, 244))
        c.limb([(84, 62), (98, 62), (112, 58)], (13, 11), suit)
        for color, size in zip(trail, (1, 0.74, 0.46)):
            outline = [(-16, -7), (-22, -17), (-8, -15), (2, -20), (6, -13), (16, -8), (18, 1), (14, 10), (4, 14), (-8, 12), (-20, 16), (-15, 7), (-26, 0)]
            c.blob([(122 + x * size, 57 + y * size) for x, y in outline], color, edge=size == 1)
        c.ellipse(123, 57, 8.4, 8, (240, 236, 244))
        for y in (53, 57, 61):
            c.line([(124, y), (130, y)], (120, 120, 160), 1.4)
    else:                                                                 # braccia ai fianchi
        c.limb([(51, 62), (36, 74), (48, 86)], (13, 10), suit)
        c.limb([(85, 62), (102, 74), (88, 86)], (13, 10), suit)
        c.ellipse(50, 87, 6.4, 6, (240, 236, 244))
        c.ellipse(87, 87, 6.4, 6, (240, 236, 244))
    c.ellipse(52, 57, 9, 6, GOLD)
    c.ellipse(85, 57, 9, 6, GOLD)
    c.ellipse(70, 32, 25, 23, (232, 236, 246))                            # elmo
    c.blob([(52, 32), (56, 20), (72, 15), (90, 20), (94, 33), (88, 46), (72, 51), (56, 45)], skin)
    c.poly([(66, 10), (72, 0), (78, 10), (76, 19), (68, 19)], GOLD)
    c.ellipse(48, 34, 6, 8, GOLD)
    white = EVIL_EYE if attack else WHITE
    c.eye(68, 30, 6.6, color=(60, 40, 130), white=white, angry=True, brow=(70, 110, 236))
    c.eye(84, 30, 6.2, color=(60, 40, 130), white=white, angry=True, brow=(70, 110, 236))
    if attack:
        c.blob([(66, 40), (76, 38), (88, 39), (84, 47), (76, 49), (69, 46)], (110, 24, 50), shade=False)
        c.rect(70, 39, 14, 3, WHITE, shade=False, edge=False)
    else:
        c.line([(67, 41), (76, 44), (87, 40)], (110, 40, 40), 2)
    return c


def supervisor(attack):
    """Relatore 3000: robot in giacca con schermo per faccia; in attacco apre i cannoni."""
    c = Canvas(142, 124, margin=14)
    metal, trim, jacket = (142, 156, 196), (56, 60, 104), (72, 52, 124)
    screen, glow = (18, 22, 52), (255, 74, 92) if attack else CYAN
    c.rect(38, 108, 64, 12, trim, 6)                                      # base a cingoli
    for x in (48, 61, 74, 87, 96):
        c.ellipse(x - 2, 114, 4.4, 4.4, metal)
    c.poly([(58, 92), (82, 92), (88, 110), (52, 110)], metal)
    c.line([(56, 98), (84, 98)], glow, 2)
    c.line([(54, 104), (86, 104)], glow, 2)
    c.blob([(36, 62), (46, 52), (94, 52), (104, 62), (98, 84), (90, 96), (50, 96), (42, 84)], jacket)
    c.poly([(54, 52), (86, 52), (76, 82), (70, 88), (64, 82)], metal)
    c.poly([(66, 56), (74, 56), (76, 76), (70, 83), (64, 76)], (214, 54, 78))
    c.line([(66, 64), (75, 68)], (255, 150, 160), 1.6)
    c.poly([(54, 52), (44, 60), (52, 68), (48, 72), (66, 88), (62, 74)], mix(jacket, WHITE, 0.2))
    c.poly([(86, 52), (96, 60), (88, 68), (92, 72), (74, 88), (78, 74)], mix(jacket, WHITE, 0.2))
    c.ellipse(91, 80, 3, 3, GOLD)
    if attack:
        for side in (-1, 1):
            x = lambda distance: 70 + side * distance
            c.limb([(x(32), 62), (x(46), 66), (x(56), 54)], (13, 10), trim)
            c.ellipse(x(34), 62, 10, 9, metal)
            c.poly([(x(46), 58), (x(66), 58), (x(68), 34), (x(44), 34)], metal)            # cannone puntato in alto
            c.rect(min(x(42), x(70)), 28, 28, 8, trim, 2)
            c.ellipse(x(56), 28, 10, 5, glow)
            c.ellipse(x(56), 27, 6, 3, WHITE, shade=False, edge=False)
            beam = c.poly([(x(50), 24), (x(62), 24), (x(65), 6), (x(56), -10), (x(47), 6)], glow, shade=False, edge=False)
            c.line([(x(56), 25), (x(56), -6)], WHITE, 5, inside=beam)
    else:
        c.limb([(38, 62), (24, 76), (30, 90)], (13, 9), trim)
        c.ellipse(36, 62, 10, 9, metal)
        c.limb([(102, 62), (118, 72), (118, 58)], (13, 9), trim)
        c.ellipse(104, 62, 10, 9, metal)
        c.blob([(22, 90), (30, 86), (38, 91), (36, 100), (31, 96), (28, 101), (22, 98)], metal)
        c.blob([(110, 56), (110, 48), (118, 52), (118, 36), (122, 36), (123, 51), (127, 54), (122, 61)], metal)            # indice alzato
        c.rect(10, 92, 26, 20, (246, 244, 236), 1)                        # tesi bocciata
        for y in (96, 99):
            c.line([(13, y), (32, y)], (150, 150, 180))
        c.line([(17, 102), (28, 109)], (220, 50, 60), 2)
        c.line([(28, 102), (17, 109)], (220, 50, 60), 2)
    c.rect(60, 46, 20, 9, trim, 2)
    c.rect(32, 12, 76, 38, metal, 9)
    c.rect(26, 24, 9, 16, trim, 3)
    c.rect(105, 24, 9, 16, trim, 3)
    face = c.rect(39, 17, 62, 28, screen, 5)
    if attack:
        c.poly([(46, 19), (64, 27), (62, 34), (48, 33)], glow, shade=False, edge=False)
        c.poly([(96, 19), (77, 27), (79, 34), (94, 33)], glow, shade=False, edge=False)
        c.line([(50, 41), (56, 37), (62, 41), (68, 37), (74, 41), (80, 37), (86, 41), (92, 37)], glow, 2, inside=face)
    else:
        c.poly([(49, 23), (62, 26), (62, 34), (49, 34)], glow, shade=False, edge=False)
        c.poly([(92, 23), (79, 26), (79, 34), (92, 34)], glow, shade=False, edge=False)
        c.rect(57, 28, 4, 4, WHITE, shade=False, edge=False)
        c.rect(86, 28, 4, 4, WHITE, shade=False, edge=False)
        c.line([(60, 40), (81, 40)], glow, 2)
    for y in range(18, 45, 4):                                            # righe dello schermo
        c.line([(39, y), (101, y)], mix(screen, glow, 0.16) if y % 8 else screen, inside=face)
    c.dots([(36, 15), (103, 15), (36, 46), (103, 46)], WHITE)
    mortarboard(c, 70, 4, 28, trim)
    return c


BOSSES = {"polpo": octopus, "balena": whale, "faraone": pharaoh, "torta": cake, "cometa": comet_captain, "relatore": supervisor}
