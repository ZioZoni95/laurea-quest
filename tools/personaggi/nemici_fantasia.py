"""Nemici dei mondi 12-15 (giocattoli, orologi, circo, biblioteca), rivolti a destra."""
import math

from .canvas import INK, WHITE, Canvas, mix

GOLD = (240, 186, 56)
BRASS = (206, 150, 66)
STEEL = (156, 168, 192)
RED = (220, 58, 62)
BLUE = (62, 120, 210)
PAPER = (248, 238, 210)


def windup_key(c, x, y, color=STEEL):
    """Chiavetta di carica, col perno verso destra."""
    c.limb([(x, y), (x + 9, y)], 3, color)
    c.ellipse(x - 1, y - 4, 4, 4, color)
    c.ellipse(x - 1, y + 4, 4, 4, color)
    c.ellipse(x - 1, y - 4, 1.4, 1.4, INK, shade=False, edge=False)
    c.ellipse(x - 1, y + 4, 1.4, 1.4, INK, shade=False, edge=False)


def gear(c, x, y, radius, color, teeth=8, turn=0.0):
    angles = [math.tau * index / teeth + turn for index in range(teeth)]
    masks = [c.limb_mask([(x, y), (x + math.cos(a) * radius, y + math.sin(a) * radius)], radius * 0.42) for a in angles]
    c.fill(c.union(c.ellipse_mask(x, y, radius * 0.8, radius * 0.8), *masks), color, volume=0.5)
    c.ellipse(x, y, radius * 0.32, radius * 0.32, mix(color, INK, 0.6), shade=False)


# --- Mondo 12: giocattoli --------------------------------------------------------------

def windup_soldier():
    c = Canvas(48, 60, margin=14)
    skin, trousers = (250, 206, 166), (52, 70, 130)
    windup_key(c, 4, 36, GOLD)
    for x in (19, 30):
        c.limb([(x, 44), (x, 53)], 6, trousers)
        c.blob([(x - 4, 52), (x + 5, 53), (x + 7, 58), (x - 4, 58)], (40, 36, 52))
    c.limb([(14, 32), (9, 38), (13, 44)], 5, RED)
    c.ellipse(13, 45, 3, 3, WHITE)
    c.blob([(12, 32), (17, 27), (32, 27), (37, 32), (35, 46), (14, 46)], RED)
    c.line([(16, 28), (32, 45)], WHITE, 3)
    c.line([(33, 28), (17, 45)], WHITE, 3)
    c.ellipse(24.5, 37, 2.6, 2.6, GOLD)
    c.ellipse(13, 30, 4.6, 2.6, GOLD)
    c.ellipse(36, 30, 4.6, 2.6, GOLD)
    c.ellipse(24, 21, 11, 9, skin)
    c.eye(22, 20, 3.4, angry=True)
    c.eye(31, 20, 3.2, angry=True)
    for x in (17, 34):
        c.ellipse(x, 25, 2.2, 1.8, (240, 96, 96), shade=False, edge=False)
    c.line([(24, 26), (28, 27), (31, 25)], INK, 1.5)
    c.rect(13, -4, 22, 19, (50, 46, 74), 4)                               # colbacco
    c.line([(13, 13), (24, 15), (35, 13)], GOLD, 2)
    c.ellipse(26, 5, 3.4, 3.4, GOLD)
    c.limb([(24, -3), (25, -7)], 4, RED)
    c.limb([(36, 32), (42, 35), (43, 28)], 5, RED)                        # fucilino col tappo
    c.limb([(43, 36), (45, 14)], 3.4, (164, 104, 56))
    c.rect(43, 8, 4.4, 6, (232, 196, 130), 1)
    c.ellipse(43, 28, 3, 3, WHITE)
    return c


def toy_plane():
    c = Canvas(60, 46, margin=14)
    body, wood = (238, 88, 72), (222, 170, 104)
    c.poly([(9, 22), (0, 8), (10, 8), (18, 19)], BLUE)
    c.blob([(28, 19), (18, 6), (27, 4), (42, 17)], mix(wood, INK, 0.2))
    c.blob([(4, 23), (18, 17), (38, 14), (50, 19), (51, 30), (40, 37), (22, 34), (6, 28)], body)
    c.line([(9, 28), (24, 32), (40, 33), (50, 28)], WHITE, 2)
    c.blob([(24, 17), (26, 8), (36, 7), (41, 15)], (156, 220, 244))
    c.line([(29, 13), (31, 10)], WHITE, 1.5)
    c.eye(36, 22, 4.4, angry=True)
    c.eye(45, 22, 4, angry=True)
    c.line([(38, 30), (43, 31), (47, 28)], INK, 1.4)
    c.blob([(26, 27), (38, 28), (30, 38), (14, 44), (9, 41), (18, 34)], wood)
    c.poly([(19, 34), (20, 37), (23, 37), (21, 39), (22, 42), (19, 40), (16, 42), (17, 39), (14, 37), (18, 37)], RED, shade=False)
    windup_key(c, 11, 17, GOLD)
    c.ellipse(55, 13, 2.6, 10, GOLD)                                      # elica in moto
    c.ellipse(55, 34, 2.6, 10, GOLD)
    c.ellipse(54, 24, 4, 4.4, STEEL)
    return c


def jack_in_box():
    c = Canvas(52, 60, margin=14)
    skin, box = (252, 226, 206), (112, 82, 196)
    c.poly([(8, 34), (0, 22), (6, 19), (17, 31)], mix(box, INK, 0.2))     # coperchio aperto
    for index in range(4):                                                # molla
        y = 40 - index * 4
        c.limb([(18, y + 1), (26, y + 2.6), (34, y)], 2.6, STEEL)
    c.poly([(26, 24), (12, 27), (17, 31), (14, 36), (22, 33), (26, 38), (31, 33), (39, 35), (36, 30), (41, 26)], (90, 206, 130))
    c.limb([(17, 8), (9, 1), (3, 7)], (9, 3), RED)
    c.limb([(34, 8), (42, 1), (48, 8)], (9, 3), BLUE)
    c.ellipse(3, 9, 2.8, 2.8, GOLD)
    c.ellipse(48, 10, 2.8, 2.8, GOLD)
    c.ellipse(26, 15, 13, 12, skin)
    c.blob([(13, 11), (20, 1), (27, 5), (34, 1), (39, 11), (27, 8)], GOLD)
    c.eye(22, 14, 4, angry=True)
    c.eye(33, 14, 3.8, angry=True)
    c.ellipse(28.4, 18.4, 3, 2.8, RED)
    c.blob([(18, 20), (28, 23), (38, 19), (34, 26), (23, 26)], (120, 24, 48), shade=False)
    c.line([(22, 22), (28, 24), (34, 21)], WHITE, 1.6)
    c.rect(6, 40, 40, 18, box, 2)
    c.rect(4, 38, 44, 5, mix(box, WHITE, 0.25), 1)
    c.poly([(26, 45), (28, 49), (33, 49), (29, 52), (31, 56.6), (26, 54), (21, 56.6), (23, 52), (19, 49), (24, 49)], GOLD)
    for x in (11, 41):
        c.ellipse(x, 51, 2.6, 2.6, (244, 110, 160))
    c.limb([(46, 50), (51, 50), (51, 45)], 2, STEEL)
    c.ellipse(51, 44, 2.2, 2.2, RED)
    return c


def toy_tank():
    c = Canvas(62, 44, margin=14)
    green, dark = (98, 164, 84), (54, 76, 62)
    windup_key(c, 0, 20, GOLD)
    c.limb([(38, 15), (55, 12)], 8, mix(green, INK, 0.2))
    c.rect(53, 6, 7, 11, (226, 182, 116), 1)                              # tappo di sughero
    c.line([(55, 9), (55, 13)], (160, 110, 60))
    c.blob([(14, 22), (16, 9), (26, 4), (39, 7), (44, 21)], green)
    c.ellipse(26, 4, 6, 2.6, mix(green, WHITE, 0.3))
    c.blob([(4, 30), (7, 20), (30, 18), (52, 21), (56, 30), (50, 34), (8, 34)], green)
    c.rect(2, 29, 56, 14, dark, 7)
    for x, color in ((9, RED), (20, GOLD), (31, BLUE), (42, GOLD), (52, RED)):
        c.ellipse(x, 36, 4.6, 4.6, color)
        c.ellipse(x, 36, 1.4, 1.4, WHITE, shade=False, edge=False)
    c.eye(26, 15, 4.4, angry=True)
    c.eye(37, 15, 4.2, angry=True)
    c.line([(24, 25), (31, 23), (38, 25)], INK, 1.7)
    c.poly([(13, 21), (14, 24), (17, 24), (15, 26), (16, 29), (13, 27), (10, 29), (11, 26), (9, 24), (12, 24)], WHITE, shade=False)
    c.ellipse(48, 26, 1.4, 1.4, GOLD, shade=False)
    return c


# --- Mondo 13: orologi -----------------------------------------------------------------

def clock_mouse():
    c = Canvas(60, 46, margin=14)
    metal, pink = (156, 146, 170), (240, 160, 168)
    for index in range(5):                                                # coda a molla
        c.ellipse(8 - index * 2, 34 - index * 5, 3, 1.8, BRASS, angle=-35)
    for x in (18, 38):
        c.ellipse(x, 42, 6, 2.6, pink)
    c.blob([(6, 36), (9, 21), (22, 12), (35, 14), (43, 26), (42, 37), (28, 42), (12, 41)], metal)
    c.ellipse(23, 27, 12, 12, BRASS)
    c.ellipse(23, 27, 9.4, 9.4, PAPER)
    c.dots([(23, 19), (23, 34), (15, 27), (30, 27)], INK)
    c.line([(23, 27), (23, 21)], INK, 1.5)
    c.line([(23, 27), (28, 29)], RED, 1.5)
    c.ellipse(37, 13, 6, 6.4, metal)
    c.ellipse(37.6, 13.6, 3.6, 4, pink, edge=False)
    c.blob([(34, 20), (42, 14), (50, 19), (59, 28), (55, 32), (45, 34), (36, 30)], metal)
    c.ellipse(47, 12, 5, 5.6, metal)
    c.ellipse(47.4, 12.4, 3, 3.6, pink, edge=False)
    c.eye(46, 22, 3.8, angry=True)
    c.ellipse(58, 28.5, 2.4, 2.2, RED)
    c.line([(48, 30), (53, 31), (56, 30)], INK)
    c.poly([(50, 31), (53, 31), (52, 35)], WHITE, shade=False)
    windup_key(c, 9, 14, GOLD)
    return c


def pocket_watch():
    c = Canvas(62, 54, margin=14)
    wing = (232, 238, 250)
    for side in (-1, 1):
        x = lambda distance: 31 + side * distance
        for tip, base in (((31, 9), 10), ((31, 19), 8), ((26, 28), 6)):
            c.limb([(x(12), 28), (x(21), tip[1] + 2), (x(tip[0]), tip[1])], (base, 3), wing)
    for index, (x, y) in enumerate(((22, 3), (17, -1), (11, 0), (7, 4), (4, 9))):     # catenella
        c.ellipse(x, y, 2.6, 2, GOLD, angle=index * 35)
    c.ellipse(31, 6, 5, 4.6, GOLD)
    c.ellipse(31, 6, 2.4, 2, INK, shade=False)
    c.rect(28, 9, 6, 5, BRASS, 1)
    c.ellipse(31, 30, 19, 19, GOLD)
    c.ellipse(31, 30, 15.6, 15.6, PAPER)
    for index in range(12):
        a = math.tau * index / 12
        c.dots([(31 + 13.4 * math.cos(a), 30 + 13.4 * math.sin(a))], INK)
    c.eye(27, 27, 4.6, angry=True)
    c.eye(38, 27, 4.4, angry=True)
    c.line([(32, 35), (24, 39)], INK, 1.7)                                # lancette come baffi
    c.line([(32, 35), (42, 37)], INK, 1.7)
    c.ellipse(32, 35, 2, 2, RED)
    c.line([(29, 41), (33, 40), (37, 41)], INK, 1.3)
    return c


def cuckoo():
    c = Canvas(58, 58, margin=14)
    wood, roof, bird = (168, 104, 58), (92, 128, 74), (250, 196, 64)
    for x, y in ((15, 52), (25, 56)):                                     # pesi a pigna
        c.line([(x, 40), (x, y - 4)], BRASS, 1.2)
        c.ellipse(x, y - 2, 3, 4.4, (130, 82, 50))
    c.rect(5, 18, 32, 27, wood, 1)
    for x in (9, 32):
        c.line([(x, 21), (x, 43)], mix(wood, INK, 0.5))
    c.poly([(21, 0), (43, 19), (37, 24), (21, 10), (5, 24), (-1, 19)], roof)
    c.ellipse(21, 9, 3, 3, RED)
    c.ellipse(15, 34, 8, 8, PAPER)
    c.line([(15, 34), (15, 29)], INK, 1.4)
    c.line([(15, 34), (19, 36)], INK, 1.4)
    c.rect(24, 21, 13, 14, (46, 28, 40), 3, shade=False)
    for x in (30, 34, 38, 42):                                            # uccellino su molla: sputa bulloni
        c.ellipse(x, 29, 1.8, 4.6, STEEL)
    c.poly([(41, 19), (39, 12), (45, 15), (48, 10), (50, 16)], RED)
    c.ellipse(46, 24, 8.6, 8.6, bird)
    c.poly([(52, 21), (60, 18), (57, 24)], (240, 116, 44))
    c.poly([(52, 26), (57, 25), (60, 30)], (240, 116, 44))
    c.eye(47, 21, 4, angry=True)
    c.blob([(39, 25), (46, 27), (43, 33), (37, 32)], mix(bird, RED, 0.35))
    return c


def gear_beetle():
    c = Canvas(60, 44, margin=14)
    dark = (74, 56, 76)
    for x0, x1 in ((15, 10), (26, 24), (37, 40)):
        c.limb([(x0, 33), (x1, 36), (x1 - 2, 42)], (4, 2.4), STEEL)
    c.blob([(38, 35), (39, 21), (49, 19), (56, 27), (54, 36)], dark)
    c.limb([(50, 21), (54, 12), (60, 14)], (4, 2), GOLD)
    c.limb([(45, 20), (47, 9), (54, 6)], (4, 2), GOLD)
    body = c.blob([(4, 34), (6, 18), (17, 7), (30, 6), (40, 12), (45, 24), (43, 35), (22, 38)], BRASS, volume=1.2)
    gear(c, 18, 23, 11, GOLD, 9)
    gear(c, 34, 18, 7.6, (200, 90, 62), 8, 0.3)
    gear(c, 33, 31, 5.4, STEEL, 7, 0.2)
    c.line([(4, 33), (22, 36), (43, 34)], mix(BRASS, INK, 0.6), 1.7, inside=body)
    c.eye(49, 27, 4, white=(255, 240, 150), angry=True)
    c.line([(48, 33), (54, 33)], WHITE)
    return c


# --- Mondo 14: circo -------------------------------------------------------------------

def ball(c, x, y, radius, colors):
    """Palla da spiaggia a spicchi."""
    disc = c.ellipse(x, y, radius, radius, colors[0])
    c.blob([(x - radius * 0.3, y - radius * 1.1), (x + radius * 0.1, y), (x - radius * 0.3, y + radius * 1.1), (x - radius * 0.9, y)], colors[1], inside=disc)
    c.blob([(x + radius * 0.4, y - radius * 1.1), (x + radius * 1.1, y - radius * 0.4), (x + radius * 1.1, y + radius * 0.5), (x + radius * 0.4, y + radius * 1.1), (x + radius * 0.65, y)], colors[2], inside=disc)


def ball_seal():
    c = Canvas(52, 62, margin=14)
    skin, belly = (92, 116, 158), (206, 222, 236)
    ball(c, 26, 47, 13, (RED, GOLD, BLUE))
    c.blob([(14, 34), (4, 36), (-3, 30), (2, 40), (10, 41), (18, 39)], skin)
    c.blob([(11, 32), (18, 20), (24, 10), (34, 10), (40, 20), (38, 32), (28, 38), (15, 38)], skin)
    c.blob([(23, 35), (27, 24), (36, 23), (37, 32), (30, 37)], belly, edge=False)
    c.ellipse(32, 13, 10.6, 10, skin)
    c.blob([(33, 15), (43, 12), (47, 17), (42, 21), (34, 20)], belly)
    c.ellipse(45.6, 12.6, 3, 2.4, INK, shade=False)
    c.dots([(39, 17), (41, 18), (43, 17)], INK)
    c.eye(33, 11, 3.8, angry=True)
    c.poly([(32, 23), (24, 21), (25, 28)], GOLD)
    c.poly([(33, 23), (41, 22), (40, 29)], GOLD)
    c.ellipse(32.6, 24.4, 2, 2, RED)
    c.limb([(18, 28), (11, 36), (13, 42)], (8, 4), mix(skin, INK, 0.12))
    c.limb([(36, 28), (41, 34), (41, 40)], (7, 4), skin)
    c.poly([(25, 4), (31, -7), (38, 3)], RED)
    c.ellipse(31, -7, 2.4, 2.4, GOLD)
    return c


def balloon_monkey():
    c = Canvas(54, 66, margin=14)
    fur, face = (142, 88, 56), (244, 204, 160)
    for x, y, color in ((13, 12, RED), (37, 11, BLUE), (25, 7, GOLD)):
        c.line([(x, y + 10), (27, 32)], (220, 216, 230))
        c.ellipse(x, y, 9.4, 11, color)
        c.poly([(x - 2, y + 13), (x, y + 10), (x + 2, y + 13)], color)
        c.ellipse(x - 3, y - 4, 1.8, 2.8, WHITE, shade=False, edge=False)
    c.line([(17, 56), (8, 58), (5, 51), (9, 47)], fur, 2.8)
    c.limb([(20, 57), (17, 64)], 4.4, fur)
    c.limb([(31, 57), (35, 63)], 4.4, fur)
    c.ellipse(18, 65, 4, 2.2, face)
    c.ellipse(37, 64.6, 4, 2.2, face)
    c.blob([(17, 50), (22, 45), (31, 45), (35, 51), (33, 59), (20, 59)], RED)
    c.line([(26, 46), (26, 58)], GOLD, 1.6)
    c.limb([(20, 48), (16, 38), (26, 29)], 4.4, fur)
    c.limb([(33, 48), (42, 51), (46, 46)], 4.4, fur)
    c.blob([(45, 45), (52, 38), (52, 44), (46, 49)], (255, 220, 70))      # banana
    c.ellipse(13, 41, 4, 4, face)
    c.ellipse(41, 41, 3.6, 4, face)
    c.ellipse(27, 40, 12, 10.4, fur)
    c.blob([(18, 38), (23, 33), (28, 36), (34, 33), (39, 38), (37, 46), (28, 49), (20, 46)], face)
    c.eye(24, 38, 3.4, angry=True)
    c.eye(33, 38, 3.2, angry=True)
    c.line([(23, 45), (29, 46), (34, 44)], INK, 1.4)
    c.ellipse(26, 29, 3, 2.6, face)
    return c


def acrobat():
    c = Canvas(56, 60, margin=14)
    skin, suit, mask = (246, 198, 158), (66, 184, 190), (134, 60, 160)
    c.limb([(23, 40), (11, 44), (15, 54)], (8, 5), suit)                  # gambe raccolte per il salto
    c.limb([(31, 40), (43, 43), (40, 54)], (8, 5), suit)
    c.blob([(10, 53), (18, 53), (21, 58), (10, 58)], GOLD)
    c.blob([(36, 53), (43, 53), (48, 58), (36, 58)], GOLD)
    c.limb([(20, 28), (9, 22), (6, 10)], (7, 4.4), suit)
    c.limb([(34, 28), (45, 22), (50, 10)], (7, 4.4), suit)
    c.ellipse(5.4, 7, 3.6, 3.6, skin)
    c.ellipse(51, 7, 3.6, 3.6, skin)
    body = c.blob([(17, 30), (21, 25), (33, 25), (38, 30), (34, 43), (20, 43)], suit)
    c.line([(20, 25), (28, 36), (36, 25)], GOLD, 2, inside=body)
    c.poly([(28, 31), (29.4, 34), (33, 34), (30, 36), (31, 40), (28, 38), (25, 40), (26, 36), (23, 34), (26.6, 34)], RED, shade=False)
    c.ellipse(28, 15, 11, 10.4, skin)
    c.blob([(17, 12), (20, 3), (30, 2), (38, 7), (39, 13), (30, 8)], (70, 44, 60))
    c.limb([(29, 4), (25, -4), (18, -5)], (6, 2), (70, 44, 60))
    c.blob([(17, 13), (27, 11), (39, 13), (38, 19), (28, 18), (18, 19)], mask, shade=False)
    c.eye(25, 15, 3.4, angry=True)
    c.eye(34, 15, 3.2, angry=True)
    c.line([(25, 21), (30, 23), (34, 21)], (150, 40, 60), 1.4)
    return c


def juggler():
    c = Canvas(58, 64, margin=14)
    skin, left, right = (254, 236, 222), (244, 112, 168), (88, 150, 226)
    for x, y, color in ((12, 4, RED), (28, -2, GOLD), (45, 4, (96, 200, 110))):
        ball(c, x, y, 5, (color, WHITE, color))
    c.blob([(14, 60), (16, 55), (26, 55), (27, 62), (11, 62)], RED)
    c.blob([(31, 55), (41, 55), (47, 62), (31, 62)], RED)
    c.blob([(15, 40), (21, 34), (28, 34), (28, 57), (15, 57)], left)
    c.blob([(28, 34), (36, 34), (42, 40), (42, 57), (28, 57)], right)
    for y in (40, 46, 52):
        c.ellipse(28, y, 1.8, 1.8, GOLD)
    c.limb([(17, 39), (7, 40), (7, 29)], (7, 5), left)
    c.limb([(39, 39), (50, 40), (50, 29)], (7, 5), right)
    c.ellipse(7, 25, 4, 3.6, WHITE)
    c.ellipse(50, 25, 4, 3.6, WHITE)
    c.poly([(28, 30), (16, 33), (19, 38), (24, 36), (28, 40), (33, 36), (38, 38), (41, 33)], WHITE)
    for x, y in ((14, 21), (16, 15), (42, 21), (40, 15)):
        c.ellipse(x, y, 5, 4.6, (250, 130, 46))
    c.ellipse(28, 23, 12, 10.6, skin)
    c.eye(24, 21, 4, angry=True)
    c.eye(34, 21, 3.8, angry=True)
    c.ellipse(30, 25.6, 3, 2.8, RED)
    c.blob([(21, 27), (30, 30), (38, 26), (34, 33), (25, 33)], (140, 28, 50), shade=False)
    c.poly([(21, 13), (28, 5), (35, 13)], BLUE)
    c.ellipse(28, 6, 2, 2, WHITE)
    return c


# --- Mondo 15: biblioteca --------------------------------------------------------------

def bookworm():
    c = Canvas(60, 50, margin=14)
    skin = (166, 206, 82)
    for index, (x, y, r) in enumerate(((5, 41, 5), (12, 36, 6.4), (20, 34, 7.4), (28, 37, 8), (36, 36, 8))):
        c.ellipse(x, y + 1, r, r, skin if index % 2 else mix(skin, (90, 150, 60), 0.45))
    c.rect(11, 25, 22, 17, (180, 58, 66), 1)                              # libro come sella
    c.rect(29, 27, 5, 13, PAPER, edge=False)
    c.line([(15, 30), (24, 30)], GOLD, 1.6)
    c.line([(15, 34), (22, 34)], GOLD, 1.4)
    c.limb([(38, 36), (43, 29), (43, 21)], (12, 13), skin)
    c.ellipse(43, 18, 12, 11, skin)
    for x in (38, 48):
        c.ellipse(x, 17, 6, 6, (92, 58, 48))
        c.ellipse(x, 17, 4.4, 4.4, WHITE, shade=False)
        c.ellipse(x + 1, 17.6, 1.8, 2.4, INK, shade=False, edge=False)
    c.line([(33, 9), (41, 12)], INK, 2)
    c.line([(53, 9), (46, 12)], INK, 2)
    c.line([(40, 26), (45, 25), (49, 26)], (60, 90, 40), 1.6)
    c.poly([(33, 5), (44, -1), (55, 5), (44, 10)], (60, 62, 116))
    c.line([(44, 4), (52, 6), (53, 11)], GOLD, 1.5)
    return c


def flying_book():
    c = Canvas(64, 48, margin=14)
    cover = (124, 62, 160)
    for side in (-1, 1):
        x = lambda distance: 32 + side * distance
        c.poly([(x(0), 24), (x(12), 11), (x(32), 3), (x(30), 25), (x(14), 32), (x(0), 40)], cover)
        for lift in (4, 2, 0):
            c.poly([(x(0), 23), (x(11), 13 - lift), (x(28), 6 - lift), (x(27), 22), (x(13), 28), (x(0), 36)], PAPER)
        for y in (13, 17, 21):
            c.line([(x(9), y + 4), (x(15), y + 1), (x(23), y - 2)], (160, 142, 146))
    c.limb([(32, 24), (32, 40)], 5, cover)
    c.eye(25, 18, 5, angry=True)
    c.eye(40, 18, 5, angry=True)
    c.blob([(20, 28), (32, 26), (45, 28), (40, 38), (32, 41), (25, 38)], (92, 20, 54), shade=False)
    for x in (24, 31, 38):
        c.poly([(x - 2, 27), (x + 4, 27), (x + 1, 32)], WHITE, shade=False, edge=False)
    c.limb([(33, 36), (35, 42), (33, 47)], (6, 3), RED)                   # segnalibro come lingua
    return c


def inkwell():
    c = Canvas(56, 60, margin=14)
    glass, ink = (92, 122, 190), (38, 40, 104)
    c.limb([(30, 22), (22, 8), (10, -4)], (3, 1.6), PAPER)                # penna d'oca
    c.blob([(24, 14), (13, 12), (3, -1), (4, -6), (15, -4), (24, 5)], (240, 244, 252))
    c.line([(26, 14), (16, 3), (6, -5)], (150, 160, 200))
    c.line([(13, 11), (15, 5)], (150, 160, 200))
    body = c.blob([(4, 52), (6, 34), (16, 26), (40, 26), (50, 34), (52, 52), (44, 56), (12, 56)], glass, volume=1.2)
    c.blob([(2, 44), (14, 41), (28, 44), (42, 41), (54, 44), (52, 58), (4, 58)], ink, edge=False, inside=body)
    c.rect(15, 19, 26, 9, BRASS, 2)
    c.ellipse(28, 20, 10, 2.4, ink, shade=False)
    c.line([(10, 37), (12, 33), (17, 30)], WHITE, 2)
    c.eye(23, 37, 4.8, angry=True)
    c.eye(36, 37, 4.6, angry=True)
    c.ellipse(32, 47, 6, 4.8, (14, 12, 44), shade=False)                  # bocca che spruzza
    c.ellipse(33, 48, 3.4, 2.4, (112, 122, 230), shade=False, edge=False)
    for x, y, r in ((46, 17, 2.6), (51, 23, 1.8), (43, 11, 1.6)):
        c.ellipse(x, y, r, r, ink)
    return c


def dictionary():
    c = Canvas(58, 48, margin=14)
    cover = (54, 104, 96)
    for x in (15, 40):
        c.limb([(x, 38), (x, 44)], 5, (90, 62, 56))
        c.blob([(x - 5, 43), (x + 5, 42), (x + 8, 47), (x - 5, 47)], BRASS)
    c.blob([(8, 6), (46, 4), (52, 8), (52, 36), (46, 40), (8, 40)], PAPER)
    for y in range(9, 38, 3):
        c.line([(46, y), (52, y)], (176, 156, 130))
    c.rect(2, 3, 45, 38, cover, 4)
    c.rect(2, 3, 8, 38, mix(cover, INK, 0.3), 3)
    for y in (10, 31):
        c.line([(2, y), (10, y)], GOLD, 2)
    for x, y, dx, dy in ((47, 3, -10, 10), (47, 41, -10, -10)):           # cantonali di metallo
        c.poly([(x, y), (x + dx, y), (x, y + dy)], STEEL)
    c.rect(41, 18, 14, 8, BRASS, 2)
    c.ellipse(51, 22, 1.4, 1.8, INK, shade=False)
    c.eye(22, 18, 5, angry=True)
    c.eye(35, 18, 4.8, angry=True)
    c.line([(20, 31), (28, 28), (36, 31)], INK, 2)
    c.line([(15, 36), (38, 36)], GOLD, 1.4)
    return c


SPRITES = {
    "windupSoldier": windup_soldier, "toyPlane": toy_plane, "jackInBox": jack_in_box, "toyTank": toy_tank,
    "clockMouse": clock_mouse, "pocketWatch": pocket_watch, "cuckoo": cuckoo, "gearBeetle": gear_beetle,
    "ballSeal": ball_seal, "balloonMonkey": balloon_monkey, "acrobat": acrobat, "juggler": juggler,
    "bookworm": bookworm, "flyingBook": flying_book, "inkwell": inkwell, "dictionary": dictionary,
}
