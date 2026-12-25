"""Nemici dei mondi 1-6, rivolti a destra. Riccio e pipistrello vengono dai poster originali."""
from .canvas import INK, WHITE, Canvas, mix

BONE = (232, 222, 196)
GOLD = (238, 182, 52)


# --- Mondo 1: Università ---------------------------------------------------------------

def backpack():
    c = Canvas(52, 54)
    red, leather = (205, 58, 52), (150, 92, 48)
    c.limb([(12, 22), (4, 30), (6, 41), (13, 43)], 4, leather)            # spallaccio dietro
    c.limb([(20, 9), (22, 3), (30, 3), (32, 9)], 3, leather)              # maniglia
    c.ellipse(18, 49, 5, 3, leather)
    c.ellipse(35, 49, 6, 3.4, leather)
    c.rect(24, 1, 10, 16, (240, 196, 60), 1)                              # quaderno e matita che spuntano
    c.poly([(36, 13), (36, 5), (38, 1), (40, 5), (40, 13)], (70, 160, 90))
    body = c.blob([(9, 24), (13, 10), (27, 7), (41, 11), (45, 26), (44, 44), (36, 49), (16, 49), (9, 43)], red)
    c.blob([(8, 23), (12, 9), (27, 6), (42, 10), (46, 22), (36, 26), (18, 26)], (226, 80, 62))   # patta
    c.line([(12, 22), (22, 24), (34, 24), (43, 20)], (255, 170, 120), inside=body)
    c.blob([(17, 33), (30, 31), (43, 33), (43, 45), (30, 47), (17, 45)], mix(red, (90, 10, 30), 0.35))
    c.blob([(20, 36), (30, 34), (41, 36), (39, 42), (30, 44), (21, 42)], (70, 16, 30), shade=False)   # bocca a cerniera
    for x in range(21, 41, 4):
        c.poly([(x, 35), (x + 3.4, 35), (x + 1.7, 39)], WHITE, shade=False, edge=False)
    for x in range(23, 39, 4):
        c.poly([(x, 43.5), (x + 3.4, 43.5), (x + 1.7, 40.5)], (215, 215, 205), shade=False, edge=False)
    c.line([(12, 30), (14, 40)], mix(red, INK, 0.4), inside=body)
    c.eye(25, 18, 5, angry=True)
    c.eye(37, 18, 4.6, angry=True)
    c.limb([(43, 28), (49, 32), (48, 38)], 4, leather)
    c.rect(46, 36, 4, 4, GOLD, 1)
    return c


# --- Mondo 2: spettrale ----------------------------------------------------------------

def skeleton():
    c = Canvas(48, 56)
    c.limb([(19, 38), (16, 45), (17, 51)], 3.4, BONE)
    c.limb([(27, 38), (31, 44), (29, 51)], 3.4, BONE)
    c.ellipse(19, 52.5, 5, 2.4, BONE)
    c.ellipse(32, 52.5, 5, 2.4, BONE)
    c.ellipse(23, 38, 7, 3.6, BONE)
    c.limb([(17, 26), (9, 30), (11, 37)], 3, BONE)
    c.ellipse(11, 38, 2.8, 2.8, BONE)
    c.limb([(23, 24), (23, 38)], 3, mix(BONE, INK, 0.25))
    for i, half in enumerate((9, 8.4, 6.6)):
        y = 25 + i * 4.2
        c.limb([(23 - half, y + 1.6), (23, y), (23 + half, y + 1.6)], 2.6, BONE)
    c.limb([(30, 26), (38, 27), (42, 22)], 3, BONE)
    c.ellipse(42, 20, 3, 3, BONE)
    c.blob([(8, 13), (12, 4), (24, 1), (36, 4), (40, 13), (37, 20), (31, 22), (14, 21)], BONE)
    c.blob([(18, 20), (35, 20), (34, 26), (27, 27), (20, 26)], BONE)
    c.line([(18, 21), (26, 22), (35, 21)], INK)
    c.dots([(22, 23), (22, 24), (25, 23), (25, 24), (28, 23), (28, 24), (31, 23), (31, 24)], mix(BONE, INK, 0.6))
    c.ellipse(20, 12, 4.4, 5, (38, 20, 52), shade=False, edge=False)
    c.ellipse(32, 12, 4, 5, (38, 20, 52), shade=False, edge=False)
    c.ellipse(21, 13, 1.8, 2, (120, 240, 190), shade=False, edge=False)
    c.ellipse(33, 13, 1.8, 2, (120, 240, 190), shade=False, edge=False)
    c.poly([(26, 16), (28.5, 16), (27.5, 19)], (38, 20, 52), shade=False, edge=False)
    c.line([(12, 5), (15, 8), (13, 11)], mix(BONE, INK, 0.55))
    return c


def ghost():
    c = Canvas(54, 50)
    veil = (206, 226, 246)
    c.blob([(12, 20), (16, 8), (28, 3), (41, 7), (46, 20), (44, 32), (47, 38), (39, 38), (35, 44), (28, 39),
            (21, 46), (16, 40), (7, 45), (3, 42), (9, 34)], veil, volume=1.3)
    c.limb([(40, 26), (47, 24), (50, 19)], (7, 4), veil)
    c.limb([(19, 29), (14, 33), (15, 37)], (6, 4), veil)
    for x in (25, 38):
        c.ellipse(x, 17, 3, 4.6, (44, 34, 84), shade=False, edge=False)
        c.dots([(x - 1, 14), (x - 1, 15), (x, 14)], WHITE)
    c.ellipse(32, 27, 4.2, 4.6, (44, 34, 84), shade=False, edge=False)
    c.ellipse(32, 29.4, 2.6, 2, (226, 100, 140), shade=False, edge=False)
    c.ellipse(20, 23, 2.6, 1.4, (238, 170, 200), shade=False, edge=False)
    c.ellipse(42, 23, 2.2, 1.4, (238, 170, 200), shade=False, edge=False)
    c.line([(20, 38), (22, 33)], mix(veil, (60, 60, 130), 0.35))
    c.line([(34, 38), (35, 33)], mix(veil, (60, 60, 130), 0.35))
    return c


def pumpkin():
    c = Canvas(52, 52)
    orange, glow = (236, 126, 32), (255, 226, 92)
    c.limb([(17, 42), (15, 48)], 4, (92, 60, 40))
    c.limb([(34, 42), (36, 48)], 4, (92, 60, 40))
    c.ellipse(15, 48.5, 5, 2.6, (92, 60, 40))
    c.ellipse(38, 48.5, 5, 2.6, (92, 60, 40))
    c.limb([(25, 12), (24, 6), (30, 2)], (6, 3), (86, 132, 50))
    c.blob([(28, 9), (36, 3), (43, 7), (36, 12)], (104, 160, 58))
    c.ellipse(11, 28, 8.5, 14, orange)
    c.ellipse(41, 28, 8.5, 14, orange)
    c.ellipse(18, 28, 9, 16, orange)
    c.ellipse(35, 28, 9, 16, orange)
    c.ellipse(27, 28, 10, 17, orange)
    for points in ([(15, 25), (18, 17), (24, 26)], [(31, 26), (39, 17), (42, 25)]):
        c.poly(points, (96, 34, 18), shade=False, edge=False)
        c.poly([(x, y + 1.6) for x, y in points], glow, shade=False, edge=False)
    c.ellipse(32, 36, 7.4, 6, (96, 34, 18), shade=False, edge=False)      # bocca aperta: spara semi
    c.ellipse(32.4, 36.8, 5.8, 4.6, glow, shade=False, edge=False)
    c.ellipse(33, 38, 3.4, 2.6, (255, 250, 200), shade=False, edge=False)
    c.poly([(28, 30), (32, 30), (30, 34)], orange, shade=False, edge=False)
    c.poly([(33, 43), (37, 43), (35, 39)], orange, shade=False, edge=False)
    return c


# --- Mondo 3: lava ---------------------------------------------------------------------

def magma_slug():
    c = Canvas(56, 44)
    rock, lava = (92, 50, 54), (250, 122, 28)
    c.blob([(3, 39), (8, 31), (22, 27), (36, 28), (40, 16), (49, 14), (53, 22), (51, 33), (53, 40), (30, 41)], lava)
    c.line([(8, 38), (20, 36), (32, 38), (46, 37)], (255, 214, 80), 1.6)
    for points in ([(6, 33), (9, 22), (18, 19), (20, 33)], [(16, 32), (18, 14), (29, 13), (32, 32)],
                   [(29, 32), (31, 19), (38, 19), (41, 31)]):
        shell = c.blob(points, rock, grain=0.18)
        x, y = points[1][0] + 4, points[1][1]
        c.line([(x, y + 4), (x + 3, y + 9), (x, y + 14)], (255, 160, 40), inside=shell)
    c.poly([(10, 21), (12, 12), (16, 20)], rock)
    c.poly([(20, 15), (24, 5), (27, 14)], rock)
    c.limb([(43, 17), (41, 9)], 2.6, lava)
    c.limb([(49, 17), (51, 9)], 2.6, lava)
    c.eye(40, 7, 4)
    c.eye(51, 7, 4)
    c.line([(36, 1), (44, 4)], rock, 2)
    c.line([(47, 4), (55, 1)], rock, 2)
    c.line([(43, 25), (47, 24), (51, 25)], (110, 26, 20), 1.8)
    return c


def fire_bird():
    c = Canvas(56, 50)
    red, orange, yellow = (222, 58, 32), (248, 134, 34), (255, 214, 74)
    for tip, color in (((2, 30), red), ((1, 37), orange), ((6, 43), yellow)):   # coda di fiamma
        c.limb([(22, 30), (12, tip[1] - 2), tip], (8, 1.5), color)
    c.blob([(28, 24), (20, 14), (8, 6), (18, 5), (14, 0.5), (26, 4), (38, 14), (38, 24)], red)
    c.blob([(29, 23), (24, 14), (18, 8), (27, 9), (36, 17)], orange, edge=False)
    c.ellipse(31, 29, 13, 10, orange)
    c.ellipse(33, 33, 8.4, 5.6, yellow, edge=False)
    c.blob([(38, 16), (36, 6), (41, 10), (44, 3), (46, 10), (51, 8), (49, 16)], yellow)
    c.ellipse(43, 20, 8.4, 8, red)
    c.poly([(49, 18), (56, 22), (49, 25)], yellow)
    c.eye(44, 18, 3.6, angry=True)
    c.blob([(26, 27), (16, 34), (10, 46), (18, 42), (19, 48), (27, 41), (35, 31)], red)
    c.line([(26, 32), (18, 40)], yellow, 1.5)
    c.line([(29, 34), (22, 43)], orange, 1.5)
    return c


def lava_blob():
    c = Canvas(48, 46)
    lava, hot = (240, 90, 26), (255, 206, 66)
    c.blob([(4, 38), (6, 24), (13, 17), (15, 8), (20, 13), (25, 3), (29, 12), (36, 9), (37, 18), (43, 25), (45, 38),
            (38, 43), (10, 43)], lava, volume=1.4)
    c.blob([(10, 38), (13, 28), (24, 24), (36, 28), (39, 38), (25, 41)], (252, 146, 38), edge=False, volume=1.4)
    c.eye(20, 25, 5, color=(110, 20, 16), angry=True, brow=(110, 20, 16))
    c.eye(33, 25, 5, color=(110, 20, 16), angry=True, brow=(110, 20, 16))
    mouth = c.blob([(18, 33), (27, 34), (37, 32), (33, 39), (23, 39)], (110, 20, 16), shade=False, edge=False)
    c.ellipse(28, 39, 4, 2, hot, shade=False, edge=False, inside=mouth)
    for x, y, r in ((9, 31, 2.4), (41, 33, 1.8), (13, 21, 1.6)):
        c.ellipse(x, y, r, r, hot, shade=False, edge=False)
    c.blob([(2, 42), (8, 38), (16, 42), (24, 40), (34, 42), (42, 39), (47, 42), (40, 45), (8, 45)], (120, 34, 34), grain=0.2)
    c.ellipse(8, 8, 2, 2.6, lava)
    c.ellipse(42, 6, 1.8, 2.2, hot)
    return c


# --- Mondo 4: nuvole -------------------------------------------------------------------

def sheep():
    c = Canvas(56, 48)
    wool, skin = (240, 240, 250), (74, 62, 92)
    for x in (13, 22, 33, 41):
        c.rect(x - 2, 34, 5, 11, skin, 1)
    for x, y, r in ((9, 22, 7), (13, 31, 7), (22, 35, 7), (33, 34, 7), (40, 29, 7), (38, 18, 8), (28, 13, 9), (17, 14, 8)):
        c.ellipse(x, y, r, r, wool)
    c.ellipse(25, 24, 15, 12, wool, edge=False)
    for x, y in ((14, 21), (22, 27), (31, 24), (20, 13), (27, 18), (15, 31)):
        c.line([(x - 3, y), (x, y - 2), (x + 2, y), (x, y + 2)], (178, 182, 216))
    c.blob([(34, 15), (27, 15), (25, 20), (33, 21)], skin)
    c.blob([(36, 14), (44, 11), (51, 18), (53, 27), (48, 32), (41, 29), (36, 21)], skin)
    for x, y, r in ((36, 12, 4), (41, 9, 4.6), (46, 12, 3.6)):
        c.ellipse(x, y, r, r, wool)
    c.eye(42, 19, 3.4)
    c.eye(49, 20, 3)
    c.line([(46, 28), (49, 29), (51, 27)], (232, 160, 170))
    c.dots([(50, 24), (52, 24)], INK)
    return c


def seagull():
    c = Canvas(58, 46)
    feather, grey, beak = (244, 246, 250), (140, 156, 182), (248, 170, 40)
    c.blob([(30, 22), (22, 8), (8, 1), (20, 1), (34, 6), (41, 18)], grey)
    c.poly([(8, 1), (16, 0.5), (19, 4), (13, 4)], INK, shade=False, edge=False)
    c.poly([(3, 26), (16, 24), (16, 32), (6, 33)], feather)
    c.limb([(26, 36), (22, 42)], 2.4, beak)
    c.limb([(31, 36), (28, 43)], 2.4, beak)
    c.blob([(10, 27), (22, 20), (38, 20), (42, 29), (34, 37), (20, 36)], feather)
    c.ellipse(41, 18, 8.4, 8, feather)
    c.blob([(47, 16), (54, 17), (57, 22), (54, 24), (48, 22)], beak)
    c.line([(48, 20), (55, 21)], (170, 90, 20))
    c.eye(43, 16, 3.4, angry=True)
    c.blob([(32, 25), (24, 30), (10, 42), (5, 45), (20, 43), (32, 37), (38, 29)], grey)
    c.line([(29, 32), (18, 40)], feather, 1.4)
    c.poly([(5, 45), (12, 41), (15, 44)], INK, shade=False, edge=False)
    return c


def cloudling():
    c = Canvas(52, 46)
    cloud = (226, 236, 252)
    c.limb([(18, 36), (17, 42)], 4, (96, 120, 190))
    c.limb([(32, 36), (34, 42)], 4, (96, 120, 190))
    c.ellipse(17, 43, 4.6, 2.2, (96, 120, 190))
    c.ellipse(36, 43, 4.6, 2.2, (96, 120, 190))
    for x, y, r in ((9, 27, 7), (18, 32, 7), (31, 33, 7), (42, 27, 7.5), (37, 16, 9), (24, 12, 10.5), (13, 18, 8)):
        c.ellipse(x, y, r, r, cloud)
    c.ellipse(26, 24, 16, 11.5, cloud, edge=False)
    c.eye(23, 21, 4.4, angry=True, brow=(66, 84, 150))
    c.eye(35, 21, 4.4, angry=True, brow=(66, 84, 150))
    c.line([(24, 30), (30, 28), (36, 30)], (66, 84, 150), 1.5)
    c.ellipse(16, 27, 2.8, 1.6, (244, 176, 200), shade=False, edge=False)
    c.ellipse(41, 27, 2.6, 1.6, (244, 176, 200), shade=False, edge=False)
    c.poly([(45, 4), (38, 11), (42, 11), (40, 17), (48, 9), (44, 9)], (255, 214, 60))
    return c


# --- Mondo 5: miniere ------------------------------------------------------------------

def mole():
    c = Canvas(56, 48)
    fur, pink, steel = (104, 78, 82), (240, 160, 150), (176, 186, 198)
    c.limb([(8, 38), (2, 34), (2, 28)], (4, 2), pink)
    c.ellipse(18, 44, 6, 2.6, pink)
    c.ellipse(34, 44, 6, 2.6, pink)
    c.blob([(6, 36), (9, 20), (21, 11), (35, 11), (45, 19), (50, 27), (43, 35), (39, 43), (13, 43)], fur, grain=0.2)
    c.blob([(20, 34), (30, 30), (39, 33), (36, 42), (22, 42)], (168, 132, 120), edge=False, grain=0.12)
    c.ellipse(50, 26, 3.8, 3.4, pink)
    c.dots([(49, 24)], WHITE)
    c.blob([(12, 18), (16, 7), (28, 3), (38, 7), (43, 16), (28, 14)], (246, 190, 50))   # casco
    c.line([(11, 18), (27, 14), (44, 17)], (164, 104, 30), 2)
    c.ellipse(35, 9, 3.8, 3.8, steel)
    c.ellipse(35.6, 9, 2.4, 2.4, (255, 250, 190), shade=False)
    c.ellipse(34, 22, 3.6, 3.6, (60, 52, 70))
    c.ellipse(43, 22, 3.2, 3.6, (60, 52, 70))
    c.dots([(33, 21), (34, 20), (42, 21), (43, 20)], (150, 220, 240))
    c.line([(38, 32), (43, 31)], INK)
    c.rect(40.6, 31.6, 3, 3, WHITE, shade=False)
    for x, y in ((14, 32), (40, 37)):
        c.ellipse(x, y, 5.4, 4.6, pink)
        for k in range(3):
            c.poly([(x + 1 + k * 0.6, y - 3 + k * 3), (x + 8, y - 3 + k * 3.2), (x + 2, y - 0.6 + k * 3)], (244, 234, 214))
    return c


def cave_bat():
    c = Canvas(58, 44)
    fur, skin = (92, 104, 146), (52, 56, 98)
    for side in (-1, 1):                                                  # ali aperte
        x = lambda distance: 29 + side * distance
        c.poly([(x(7), 18), (x(15), 7), (x(27), 3), (x(28), 18), (x(23), 15), (x(20), 25), (x(15), 20), (x(11), 29), (x(6), 26)], skin)
        for end in ((26, 5), (22, 16), (13, 22)):
            c.line([(x(15), 8), (x(end[0]), end[1])], fur)
    c.poly([(20, 13), (18, 0), (28, 8)], fur)
    c.poly([(38, 13), (40, 0), (30, 8)], fur)
    c.poly([(22, 10), (20, 4), (25, 8)], (226, 140, 160), shade=False, edge=False)
    c.poly([(36, 10), (38, 4), (33, 8)], (226, 140, 160), shade=False, edge=False)
    c.limb([(25, 32), (24, 38)], 2.6, skin)
    c.limb([(33, 32), (34, 38)], 2.6, skin)
    c.ellipse(29, 21, 11.4, 12.6, fur, grain=0.16)
    c.ellipse(30, 27, 6.6, 5.4, (150, 158, 190), edge=False, grain=0.1)
    c.eye(26, 17, 4, color=(190, 40, 40), white=(255, 236, 120), angry=True)
    c.eye(35, 17, 4, color=(190, 40, 40), white=(255, 236, 120), angry=True)
    c.poly([(29, 21), (33, 21), (31, 23.4)], (226, 140, 160), shade=False, edge=False)
    c.line([(26, 26), (31, 27), (36, 25)], INK)
    c.poly([(27, 26), (30, 27), (28.6, 30)], WHITE, shade=False, edge=False)
    c.poly([(33, 27), (36, 26), (34.6, 30)], WHITE, shade=False, edge=False)
    crystal = (110, 226, 240)
    for points in ([(8, 9), (10, 3), (13, 8), (11, 12)], [(46, 9), (49, 3), (51, 8), (49, 12)]):
        c.poly(points, crystal)
    return c


def dynamiter():
    c = Canvas(54, 56)
    skin, cloth, red = (240, 178, 126), (70, 96, 140), (214, 52, 44)
    c.limb([(18, 42), (16, 50)], 6, (72, 54, 50))
    c.limb([(29, 42), (31, 50)], 6, (72, 54, 50))
    c.ellipse(17, 52, 6, 2.8, (50, 38, 40))
    c.ellipse(33, 52, 6, 2.8, (50, 38, 40))
    c.limb([(14, 31), (6, 36), (9, 42)], 5, cloth)
    c.ellipse(10, 43, 3, 3, skin)
    c.blob([(12, 32), (18, 25), (31, 25), (36, 33), (35, 44), (13, 44)], cloth)
    for x in (16, 21, 26, 31):                                            # cintura di candelotti
        c.rect(x - 1, 34, 4, 8, red, 1)
        c.dots([(x + 0.5, 33), (x + 1, 32)], (250, 226, 170))
    c.rect(12, 37, 24, 2, (90, 60, 40), shade=False)
    c.ellipse(23, 18, 12, 11, skin)
    c.blob([(12, 21), (18, 24), (24, 22), (31, 24), (36, 21), (34, 31), (25, 35), (15, 31)], (226, 122, 48), grain=0.2)
    c.blob([(9, 14), (12, 4), (23, 1), (34, 4), (38, 14), (24, 12)], (120, 126, 140))
    c.line([(8, 14), (24, 12), (39, 14)], (70, 74, 92), 2)
    c.ellipse(29, 7, 3.2, 3.2, (255, 244, 170))
    c.eye(22, 17, 3.2, angry=True)
    c.eye(31, 17, 3.2, angry=True)
    c.ellipse(28, 21.5, 3.6, 2.8, mix(skin, (220, 80, 60), 0.35))
    c.line([(22, 27), (27, 28), (32, 26)], INK, 1.6)
    c.limb([(34, 31), (42, 28), (44, 21)], 5, cloth)
    c.rect(42, 7, 6, 14, red, 1)                                          # candelotto pronto al lancio
    c.rect(42, 12, 6, 3, (246, 226, 190), shade=False)
    c.ellipse(45, 21, 3.6, 3.2, skin)
    c.line([(45, 7), (46, 4), (49, 3)], (246, 226, 190))
    c.poly([(50, 0), (51, 2), (53.5, 3), (51, 4.4), (50, 7), (48.6, 4.4), (46.6, 3), (49, 2)], (255, 220, 80), shade=False)
    return c


def armadillo():
    c = Canvas(58, 42)
    shell, skin = (134, 144, 162), (214, 158, 126)
    c.limb([(8, 31), (3, 35), (1, 39)], (5, 1.6), shell)
    for x in (16, 34):
        c.ellipse(x, 37, 5, 3.4, skin)
        c.dots([(x + 2, 39), (x + 4, 38)], WHITE)
    c.blob([(38, 24), (44, 17), (51, 21), (57, 30), (53, 34), (42, 34)], skin)
    c.blob([(41, 18), (40, 9), (45, 9), (47, 18)], skin)
    body = c.blob([(5, 33), (7, 17), (17, 7), (29, 6), (39, 13), (43, 25), (42, 34), (24, 36)], shell)
    for x in (13, 20, 27, 34):                                            # bande della corazza
        c.line([(x - 2, 5), (x + 2, 18), (x, 37)], mix(shell, INK, 0.6), 1.6, inside=body)
        c.line([(x, 5), (x + 4, 18), (x + 2, 37)], mix(shell, WHITE, 0.55), inside=body)
    for x, y in ((16, 14), (23, 12), (30, 12), (17, 26), (24, 25), (31, 25), (10, 24), (38, 26)):
        c.ellipse(x, y, 1.6, 1.6, (240, 190, 70), shade=False)
    c.blob([(41, 18), (47, 15), (52, 20), (50, 24), (43, 23)], shell)
    c.eye(48, 25, 2.8, angry=True)
    c.ellipse(56, 30.5, 1.8, 1.8, INK, shade=False)
    c.line([(47, 32), (53, 32)], INK)
    return c


# --- Mondo 6: arcobaleni ---------------------------------------------------------------

def snail():
    c = Canvas(56, 46)
    skin = (244, 200, 116)
    c.blob([(2, 42), (8, 36), (30, 36), (38, 30), (39, 19), (47, 17), (52, 24), (51, 35), (53, 42), (28, 44)], skin)
    c.line([(6, 41), (24, 41), (48, 41)], (196, 126, 70), 1.4)
    rainbow = [(224, 66, 72), (246, 142, 48), (250, 214, 74), (88, 190, 96), (72, 144, 226), (150, 92, 206)]
    for index, color in enumerate(rainbow):                               # guscio a spirale: cerchi che slittano
        radius = 17.5 - index * 2.9
        c.ellipse(20 + index * 0.7, 21 + index * 0.6, radius, radius, color, edge=index > 0)
    c.dots([(12, 10), (13, 9), (11, 12), (14, 9)], WHITE)
    c.limb([(43, 20), (40, 9)], 2.6, skin)
    c.limb([(49, 20), (51, 9)], 2.6, skin)
    c.eye(40, 8, 3.8)
    c.eye(51, 8, 3.8)
    c.line([(43, 29), (47, 31), (50, 28)], (150, 70, 50), 1.4)
    c.ellipse(43, 26, 1.8, 1.2, (240, 130, 120), shade=False, edge=False)
    return c


def butterfly():
    c = Canvas(56, 50)
    pink, violet, cyan = (240, 90, 160), (136, 84, 210), (90, 210, 232)
    c.blob([(31, 24), (25, 14), (24, 2), (33, 1), (38, 12)], mix(violet, INK, 0.3))
    c.blob([(32, 27), (44, 27), (46, 38), (38, 41)], mix(pink, INK, 0.25))
    wing = c.blob([(28, 24), (22, 6), (9, 1), (2, 9), (6, 23), (18, 28)], violet)
    c.blob([(24, 22), (19, 9), (10, 6), (7, 12), (12, 21)], pink, edge=False, inside=wing)
    c.ellipse(13, 12, 3.4, 3.8, (255, 224, 96), shade=False)
    lower = c.blob([(27, 27), (13, 28), (6, 37), (12, 47), (22, 43)], pink)
    c.blob([(24, 30), (15, 32), (12, 38), (17, 42)], cyan, edge=False, inside=lower)
    c.ellipse(15, 37, 2, 2, WHITE, shade=False)
    c.limb([(27, 40), (30, 30), (33, 22)], (4, 8), (74, 58, 112))
    c.line([(26, 34), (32, 36)], (255, 214, 90), 1.4)
    c.line([(28, 29), (34, 31)], (255, 214, 90), 1.4)
    c.line([(36, 12), (38, 4), (43, 3)], INK)
    c.line([(40, 13), (45, 7), (50, 8)], INK)
    c.ellipse(43.5, 3, 1.6, 1.6, (255, 214, 90))
    c.ellipse(50.5, 8, 1.6, 1.6, (255, 214, 90))
    c.ellipse(38, 18, 8, 7.6, (74, 58, 112))
    c.eye(37, 17, 3.8, angry=True)
    c.eye(44, 17, 3.2, angry=True)
    c.line([(38, 23), (43, 22)], WHITE)
    return c


def frog():
    c = Canvas(54, 46)
    green, belly = (78, 180, 86), (238, 232, 150)
    c.blob([(4, 40), (4, 28), (14, 24), (22, 32), (20, 42)], green)
    c.ellipse(12, 42, 9, 2.6, mix(green, INK, 0.15))
    c.blob([(8, 32), (12, 20), (24, 13), (40, 14), (49, 23), (47, 35), (36, 41), (16, 41)], green)
    c.blob([(24, 38), (28, 30), (46, 28), (46, 35), (36, 41)], belly, edge=False)
    stripes = [(224, 70, 78), (250, 206, 70), (76, 146, 230)]
    for index, color in enumerate(stripes):                               # fascia arcobaleno sul dorso
        c.line([(11 + index * 2.6, 31), (14 + index * 2.6, 22), (22 + index * 2, 15 + index)], color, 2.2)
    c.limb([(35, 34), (38, 40)], 5, green)
    c.ellipse(41, 42, 7, 2.6, mix(green, INK, 0.15))
    c.ellipse(29, 11, 6, 6, green)
    c.ellipse(43, 11, 6, 6, green)
    c.eye(30, 10, 4.4)
    c.eye(44, 10, 4.2)
    c.line([(28, 24), (38, 28), (50, 23)], (24, 76, 46), 1.6)
    c.ellipse(30, 21, 2.4, 1.4, (246, 150, 150), shade=False, edge=False)
    c.dots([(44, 18), (47, 18)], (24, 76, 46))
    return c


SPRITES = {
    "backpack": backpack, "skeleton": skeleton, "ghost": ghost, "pumpkin": pumpkin,
    "magmaSlug": magma_slug, "fireBird": fire_bird, "lavaBlob": lava_blob,
    "sheep": sheep, "seagull": seagull, "cloudling": cloudling,
    "mole": mole, "caveBat": cave_bat, "dynamiter": dynamiter, "armadillo": armadillo,
    "snail": snail, "butterfly": butterfly, "frog": frog,
}
