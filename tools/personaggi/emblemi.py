"""Icone dei poteri e medaglie delle prove a tempo. SPRITES: nome -> (larghezza, altezza, disegno)."""
import math

from .canvas import INK, WHITE, Canvas, mix

GOLD = (246, 194, 62)
SKIN = (248, 200, 160)
STEEL = (166, 178, 202)


def badge(color):
    """Gettone col bordo dorato, comune ai cinque poteri."""
    c = Canvas(32, 32)
    c.ellipse(16, 16, 15, 15, GOLD)
    c.ellipse(16, 16, 12.6, 12.6, color, volume=1.6)
    return c


def star(x, y, outer, inner, points=5):
    result = []
    for index in range(points * 2):
        a = -math.pi / 2 + math.pi * index / points
        radius = inner if index % 2 else outer
        result.append((x + radius * math.cos(a), y + radius * math.sin(a)))
    return result


def hug():
    """Due amici stretti attorno a un cuore."""
    c = badge((226, 96, 140))
    c.blob([(4, 28), (6, 19), (13, 17), (16, 28)], (58, 88, 160))
    c.blob([(28, 28), (26, 19), (19, 17), (16, 28)], (96, 102, 122))
    c.ellipse(10.6, 12, 5.4, 5.4, SKIN)
    c.ellipse(21.4, 12, 5.4, 5.4, SKIN)
    c.blob([(5, 12), (6, 6), (12, 5), (15, 9), (10, 9)], (84, 54, 44))
    c.blob([(27, 12), (26, 6), (20, 5), (17, 9), (22, 9)], (52, 36, 40))
    c.dots([(11, 12), (13, 12), (19, 12), (21, 12)], INK)
    c.dots([(11, 15), (12, 15), (20, 15), (21, 15)], (180, 60, 60))
    c.limb([(7, 21), (14, 24), (24, 22)], 4, (58, 88, 160))
    c.ellipse(24.6, 22, 2.2, 2.2, SKIN)
    c.blob([(16, 11), (11.4, 5.4), (12.4, 2), (16, 4), (19.6, 2), (20.6, 5.4)], (240, 44, 72))
    return c


def dash():
    """Scarpa alata con le scie."""
    c = badge((52, 158, 214))
    for y, x in ((11, 4), (17, 2), (23, 5)):
        c.line([(x, y), (x + 7, y)], WHITE, 1.8)
    c.blob([(12, 14), (6, 9), (5, 3), (10, 6), (12, 2), (16, 8), (18, 14)], WHITE)
    c.blob([(10, 13), (18, 11), (20, 16), (28, 18), (30, 23), (28, 25), (10, 25)], (232, 72, 62))
    c.rect(9, 23, 21, 3.4, WHITE, 1)
    c.line([(17, 14), (21, 16)], WHITE, 1.6)
    c.line([(15, 16), (19, 18)], WHITE, 1.6)
    return c


def slam():
    """Guanto rosso chiuso a pugno che colpisce in basso, con lampo dell'urto e suolo spaccato."""
    c = badge((44, 92, 168))
    glove = (232, 60, 58)
    c.poly(star(16, 23, 15, 8, 10), (255, 222, 84), inside=c.ellipse_mask(16, 16, 14, 14))
    c.rect(5, 27, 22, 3, (84, 70, 92), 1)
    c.rect(12, 1, 8, 5, SKIN, 1)
    c.rect(10, 4, 12, 4, WHITE, 1)
    for x in (9.4, 13.9, 18.4, 22.8):                                       # nocche: sporgono in basso una per una
        c.limb([(x, 12), (x, 20.4)], 4.4, glove)
    c.blob([(7.2, 13), (9, 8), (16, 7), (23, 8), (25, 13), (16, 15)], glove, light=0.12)
    c.limb([(23, 12.6), (18.6, 15.6), (12.6, 15.8)], 4, mix(glove, WHITE, 0.22))    # pollice di traverso
    return c


def wall_jump():
    """Freccia che rimbalza contro un muro di mattoni."""
    c = badge((96, 178, 92))
    wall = c.rect(20, 2, 8, 28, (190, 92, 70), 1, inside=c.ellipse_mask(16, 16, 13.6, 13.6))
    for y in (8, 14, 20, 26):
        c.line([(20, y), (28, y)], (244, 210, 180), inside=wall)
    for x, y in ((24, 3), (24, 15), (24, 27), (22, 9), (26, 9), (22, 21), (26, 21)):
        c.line([(x, y), (x, y + 4)], (244, 210, 180), inside=wall)
    c.limb([(5, 27), (18, 18)], 4, WHITE)
    c.limb([(18, 18), (9, 9)], 4, WHITE)
    c.poly([(3, 3), (15, 5), (5, 15)], WHITE)
    c.poly(star(19, 18, 4.6, 2, 6), (255, 226, 96), shade=False)
    return c


def calm():
    """Clessidra sospesa: il tempo rallenta."""
    c = badge((126, 98, 200))
    for x, y in ((6, 11), (26, 11), (5, 20), (27, 20)):
        c.poly(star(x, y, 2.6, 1, 4), (255, 240, 170), shade=False)
    c.poly([(10, 7), (22, 7), (21, 13), (17, 16), (21, 19), (22, 25), (10, 25), (11, 19), (15, 16), (11, 13)], (206, 238, 250))
    c.poly([(12, 11), (20, 11), (16.6, 15.4), (15.4, 15.4)], GOLD, shade=False, edge=False)
    c.poly([(11, 24), (13, 20.6), (16, 19), (19, 20.6), (21, 24)], GOLD, shade=False, edge=False)
    c.line([(16, 15), (16, 20)], GOLD)
    c.rect(8, 3.6, 16, 4, (172, 104, 64), 1)
    c.rect(8, 24.6, 16, 4, (172, 104, 64), 1)
    return c


def medal(metal, ribbon, points):
    """Le tre medaglie cambiano anche sagoma: tonda, smerlata, a raggi."""
    c = Canvas(32, 32)
    c.poly([(5, 1), (13, 1), (19, 13), (12, 16)], ribbon)
    c.poly([(27, 1), (19, 1), (13, 13), (20, 16)], ribbon)
    c.line([(9, 1), (15, 13)], WHITE, 1.6)
    c.line([(23, 1), (17, 13)], WHITE, 1.6)
    if points == 0:
        c.ellipse(16, 20, 10, 10, metal)
    elif points < 12:
        masks = [c.ellipse_mask(16 + 8 * math.cos(math.tau * k / points), 20 + 8 * math.sin(math.tau * k / points), 3, 3) for k in range(points)]
        c.fill(c.union(c.ellipse_mask(16, 20, 9, 9), *masks), metal)
    else:
        c.poly(star(16, 19.4, 11.8, 8.6, points), metal)
    c.ellipse(16, 20, 7, 7, mix(metal, INK, 0.18))
    c.poly(star(16, 20, 6, 2.6), mix(metal, WHITE, 0.45))
    c.dots([(9, 15), (10, 14), (11, 13)], WHITE)
    return c


SPRITES = {
    "power-abbraccio": (32, 32, hug), "power-scatto": (32, 32, dash), "power-schianto": (32, 32, slam),
    "power-parete": (32, 32, wall_jump), "power-calma": (32, 32, calm),
    "medal-bronzo": (32, 32, lambda: medal((206, 122, 70), (74, 150, 96), 0)),
    "medal-argento": (32, 32, lambda: medal((196, 206, 224), (62, 112, 204), 9)),
    "medal-oro": (32, 32, lambda: medal(GOLD, (214, 50, 66), 14)),
}
