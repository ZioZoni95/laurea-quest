"""Nemici dei mondi 7-12, rivolti a destra."""
import math

from .canvas import INK, WHITE, Canvas, mix

GOLD = (240, 186, 56)
STEEL = (150, 164, 186)
CYAN = (92, 236, 250)


# --- Mondo 7: tubi ---------------------------------------------------------------------

def rat():
    c = Canvas(60, 44)
    fur, pink = (128, 118, 132), (238, 160, 164)
    c.limb([(10, 34), (3, 30), (2, 20), (8, 14)], (4, 1.4), pink)
    for x in (17, 36):
        c.ellipse(x, 40, 5.4, 2.4, pink)
    c.blob([(7, 34), (9, 22), (20, 14), (33, 15), (42, 24), (42, 35), (30, 40), (13, 40)], fur, grain=0.16)
    c.blob([(20, 38), (28, 33), (40, 32), (39, 38), (30, 40)], (190, 180, 186), edge=False)
    c.ellipse(36, 12, 6, 6.4, fur)
    c.ellipse(36.5, 12.6, 3.8, 4.2, pink, edge=False)
    c.blob([(33, 18), (41, 12), (49, 17), (58, 26), (55, 30), (44, 32), (35, 28)], fur, grain=0.12)
    c.ellipse(46, 10.5, 5, 5.6, fur)
    c.ellipse(46.4, 11, 3, 3.6, pink, edge=False)
    c.eye(45, 20, 3.8, angry=True)
    c.ellipse(57, 26.5, 2.4, 2.2, pink)
    c.line([(47, 28), (52, 29), (55, 28)], INK)
    c.poly([(50, 29), (53, 29), (52, 33)], WHITE, shade=False)
    c.line([(49, 25), (43, 27)], (220, 214, 220))
    c.line([(49, 26), (44, 30)], (220, 214, 220))
    c.limb([(38, 33), (43, 37)], 3, pink)
    return c


def mosquito():
    c = Canvas(58, 48)
    body, stripe = (70, 92, 110), (236, 208, 92)
    for points in ([(26, 22), (22, 30), (16, 42)], [(30, 24), (30, 33), (25, 44)], [(34, 24), (39, 32), (36, 43)]):
        c.line(points, INK, 1.7)
    c.limb([(28, 21), (18, 28), (7, 40)], (9, 3), body)
    for x, y, w in ((21, 25, 3.4), (16, 30, 3), (11.5, 35, 2.4)):
        c.line([(x - w, y - w * 0.9), (x + w, y + w * 0.9)], stripe, 1.8)
    for points in ([(28, 19), (17, 14), (4, 13), (2, 7), (13, 4), (26, 11)], [(31, 18), (24, 10), (17, 1), (26, 0.5), (34, 9)]):
        c.blob(points, (196, 232, 244), volume=0.6)
        c.line([points[0], points[2]], (120, 170, 200))
    c.ellipse(31, 20, 7.6, 6.8, body)
    c.limb([(45, 24), (50, 29), (55, 38)], (3.4, 1.2), (230, 84, 84))
    c.line([(41, 13), (44, 6), (49, 5)], INK)
    c.ellipse(41, 19, 7.4, 7, body)
    c.eye(39, 17, 4, color=(170, 30, 50), angry=True)
    c.eye(45.5, 17, 3.4, color=(170, 30, 50), angry=True)
    return c


def slime():
    c = Canvas(50, 44)
    green, dark = (104, 206, 78), (32, 92, 56)
    c.blob([(3, 39), (6, 26), (12, 14), (24, 7), (36, 13), (43, 26), (47, 39), (38, 42), (12, 42)], green, volume=1.5)
    c.ellipse(24, 3.6, 2.6, 2.8, green)
    c.ellipse(42, 13, 2, 2.2, green)
    c.ellipse(12, 33, 3.4, 3.4, (188, 246, 120), edge=False)
    c.ellipse(38, 33, 2.4, 2.4, (188, 246, 120), edge=False)
    nut = c.ellipse(31, 37, 4.6, 3.4, STEEL)                              # un dado inghiottito
    c.ellipse(31, 37, 2, 1.4, dark, shade=False, inside=nut)
    c.blob([(12, 20), (15, 14), (21, 11), (19, 15)], (228, 255, 190), shade=False, edge=False)
    c.eye(22, 21, 4.8, color=dark, angry=True, brow=dark)
    c.eye(34, 21, 4.6, color=dark, angry=True, brow=dark)
    mouth = c.blob([(20, 28), (29, 30), (38, 27), (34, 33), (24, 33)], dark, shade=False, edge=False)
    c.ellipse(30, 33, 4, 1.8, (240, 110, 130), shade=False, edge=False, inside=mouth)
    return c


def valve():
    c = Canvas(52, 54)
    pipe, wheel = (66, 160, 118), (222, 60, 52)
    c.rect(9, 45, 28, 7, pipe, 1)
    c.rect(14, 28, 18, 19, pipe)
    for x in (12, 20, 28, 34):
        c.ellipse(x, 48.4, 1.3, 1.3, GOLD, shade=False)
    c.rect(19, 9, 6, 10, STEEL)
    c.limb([(30, 30), (39, 30), (42, 30)], 11, pipe)                      # bocchettone che spara
    c.rect(41, 22, 7, 16, pipe, 1)
    c.ellipse(47, 30, 2.6, 6, (24, 44, 58), shade=False)
    c.ellipse(23, 27, 14, 12, pipe)
    for x in (6, 40):
        c.ellipse(x, 7, 4.4, 4, wheel)
    c.rect(4, 5, 38, 4.4, wheel, 2)
    c.ellipse(23, 7, 6, 4.8, wheel)
    c.ellipse(23, 7, 2.2, 2, GOLD)
    c.eye(18, 26, 4.8, angry=True)
    c.eye(29, 26, 4.8, angry=True)
    c.line([(17, 34), (23, 33), (29, 34)], INK, 1.5)
    c.ellipse(50, 36, 1.4, 2.2, (110, 200, 250))
    return c


# --- Mondo 8: abisso -------------------------------------------------------------------

def crab():
    c = Canvas(60, 46)
    red = (230, 82, 58)
    for x0, x1, x2 in ((18, 9, 5), (21, 14, 12), (39, 47, 52), (36, 42, 45)):
        c.limb([(x0, 32), (x1, 35), (x2, 43)], (4, 2), red)
    c.limb([(15, 27), (6, 26), (7, 18)], 5, red)
    c.limb([(43, 27), (53, 26), (51, 18)], 5, red)
    for flip, x, y in ((1, 9, 11), (-1, 50, 10)):                         # chele aperte
        c.blob([(x - 6 * flip, y + 6), (x - 7 * flip, y - 4), (x - 2 * flip, y - 9), (x - 1 * flip, y - 2),
                (x + 3 * flip, y - 1), (x + 6 * flip, y - 7), (x + 8 * flip, y + 1), (x + 3 * flip, y + 8)], red)
    c.limb([(24, 21), (23, 11)], 3, red)
    c.limb([(35, 21), (36, 11)], 3, red)
    shell = c.blob([(9, 29), (14, 20), (29, 16), (45, 20), (50, 29), (43, 38), (29, 40), (16, 38)], red)
    c.blob([(17, 36), (24, 32), (36, 32), (43, 36), (36, 40), (22, 40)], (250, 190, 140), edge=False, inside=shell)
    for x, y in ((17, 24), (21, 21), (41, 23), (30, 19)):
        c.ellipse(x, y, 1.5, 1.2, (255, 170, 120), shade=False, edge=False)
    c.eye(23, 9, 4.4, angry=True)
    c.eye(37, 9, 4.4, angry=True)
    c.line([(23, 29), (30, 27), (37, 29)], INK, 1.6)
    return c


def jellyfish():
    c = Canvas(48, 54)
    bell, light = (206, 96, 206), (250, 190, 240)
    for x, sway in ((12, -3), (19, 3), (27, -3), (35, 3)):
        c.limb([(x, 25), (x + sway, 33), (x - sway, 41), (x + sway * 0.6, 50)], (3.6, 1.4), light)
    c.blob([(20, 24), (30, 24), (28, 33), (31, 40), (25, 46), (20, 39), (23, 33)], (238, 130, 210))
    c.blob([(4, 25), (5, 13), (14, 4), (26, 2), (38, 6), (44, 15), (44, 26), (38, 23), (32, 28), (25, 24), (18, 28), (11, 23)], bell, volume=1.3)
    c.blob([(10, 13), (15, 7), (24, 5), (18, 9)], light, edge=False, shade=False)
    for x, y, r in ((30, 7, 1.8), (37, 11, 1.4), (24, 9, 1.2)):
        c.ellipse(x, y, r, r, light, shade=False, edge=False)
    c.eye(22, 16, 4)
    c.eye(34, 16, 4)
    c.line([(26, 21), (29, 20), (31, 21)], INK, 1.4)
    c.ellipse(16, 20, 2, 1.2, (255, 140, 170), shade=False, edge=False)
    c.ellipse(39, 20, 1.8, 1.2, (255, 140, 170), shade=False, edge=False)
    return c


def urchin():
    c = Canvas(54, 50)
    dark = (92, 58, 142)
    for ring, (length, color) in enumerate(((25, mix(dark, INK, 0.3)), (22, dark))):
        for i in range(15):
            a = math.tau * (i + ring * 0.5) / 15
            tip = (27 + length * math.cos(a), 25 + length * 0.94 * math.sin(a))
            c.poly([(27 + 16 * math.cos(a - 0.16), 25 + 16 * math.sin(a - 0.16)), tip,
                    (27 + 16 * math.cos(a + 0.16), 25 + 16 * math.sin(a + 0.16))], color)
    c.ellipse(27, 25, 15.4, 14.6, dark)
    for x, y in ((18, 16), (24, 13), (15, 24)):
        c.ellipse(x, y, 1.6, 1.4, (190, 150, 230), shade=False, edge=False)
    c.eye(24, 22, 5, angry=True)
    c.eye(35, 22, 4.6, angry=True)
    c.ellipse(31, 31.5, 3.4, 3, (40, 16, 60), shade=False)
    c.ellipse(31, 32.6, 1.8, 1.4, (250, 130, 150), shade=False, edge=False)
    return c


def hermit_crab():
    c = Canvas(60, 50)
    shell, skin = (226, 178, 122), (232, 96, 70)
    for x0, x1, x2 in ((28, 24, 20), (34, 33, 31), (40, 43, 44)):
        c.limb([(x0, 38), (x1, 41), (x2, 47)], (4, 2), skin)
    c.blob([(32, 40), (32, 26), (42, 22), (50, 28), (48, 40)], skin)
    c.limb([(38, 25), (39, 15)], 2.8, skin)
    c.limb([(45, 25), (48, 15)], 2.8, skin)
    body = c.blob([(3, 42), (4, 28), (10, 15), (22, 7), (34, 13), (39, 26), (37, 39), (20, 45)], shell)
    for points in ([(4, 34), (17, 32), (36, 40)], [(7, 24), (20, 20), (38, 30)], [(13, 14), (22, 12), (35, 18)]):
        c.line(points, mix(shell, (120, 50, 50), 0.6), 1.8, inside=body)
    c.poly([(8, 22), (3, 13), (13, 15)], shell)
    c.poly([(18, 11), (18, 1), (26, 9)], shell)
    c.poly([(5, 33), (0.5, 26), (7, 26)], shell)
    c.eye(39, 13, 4, angry=True)
    c.eye(49, 13, 4, angry=True)
    c.line([(41, 32), (45, 31), (48, 32)], INK, 1.4)
    c.blob([(43, 40), (45, 32), (53, 27), (54, 34), (59, 32), (58, 41), (50, 46)], skin)   # chela-scudo
    return c


# --- Mondo 9: deserto ------------------------------------------------------------------

def scorpion():
    c = Canvas(60, 50)
    shell = (206, 128, 52)
    tail = [(14, 34), (6, 28), (5, 18), (10, 9), (19, 6)]
    for index, (x, y) in enumerate(tail):
        c.ellipse(x, y, 6.4 - index * 0.5, 5.8 - index * 0.5, shell)
    c.blob([(19, 3), (27, 3), (31, 13), (26, 9), (20, 10)], (150, 40, 60))
    for x0, x1 in ((18, 13), (24, 21), (30, 31), (36, 40)):
        c.limb([(x0, 38), (x1 - 1, 40), (x1 - 3, 47)], (3.6, 1.8), mix(shell, INK, 0.2))
    c.limb([(42, 34), (51, 34), (51, 26)], 4.6, shell)
    c.blob([(45, 25), (43, 15), (49, 11), (50, 18), (53, 18), (56, 12), (59, 19), (55, 27)], shell)
    c.blob([(10, 37), (16, 28), (30, 26), (34, 32), (32, 41), (16, 42)], shell)
    for x in (17, 23, 29):
        c.line([(x, 28), (x + 2, 34), (x, 41)], mix(shell, INK, 0.55), 1.4)
    c.blob([(29, 34), (33, 25), (43, 24), (48, 31), (44, 40), (33, 41)], shell)
    c.eye(37, 30, 3.8, angry=True)
    c.eye(44, 30, 3.6, angry=True)
    c.line([(37, 37), (41, 36), (45, 37)], INK, 1.4)
    return c


def vulture():
    c = Canvas(58, 54)
    feather, skin = (96, 70, 72), (240, 150, 136)
    c.blob([(26, 28), (17, 16), (3, 12), (6, 7), (1, 2), (16, 3), (32, 11), (38, 25)], mix(feather, INK, 0.2))
    c.poly([(14, 34), (1, 36), (4, 40), (1, 45), (16, 42)], feather)
    c.limb([(22, 42), (20, 50)], 2.6, GOLD)
    c.limb([(29, 42), (29, 51)], 2.6, GOLD)
    c.line([(17, 51), (24, 51)], GOLD, 1.8)
    c.line([(26, 52), (33, 52)], GOLD, 1.8)
    c.blob([(11, 37), (18, 27), (32, 24), (39, 32), (34, 42), (20, 45)], feather)
    c.limb([(35, 32), (41, 28), (42, 20)], 5.4, skin)
    for x, y in ((31, 28), (36, 31), (40, 32)):
        c.ellipse(x, y, 4, 3.6, (238, 230, 220))
    c.ellipse(43, 15, 7.6, 7, skin)
    c.blob([(48, 12), (55, 14), (57, 23), (53, 19), (48, 19)], GOLD)
    c.line([(38, 7), (37, 3)], feather, 1.6)
    c.line([(42, 7), (43, 2)], feather, 1.6)
    c.eye(44, 13.5, 3.8, angry=True)
    c.blob([(31, 30), (24, 31), (10, 27), (13, 34), (8, 37), (16, 39), (14, 44), (27, 42), (34, 36)], feather)
    c.line([(27, 34), (16, 33)], mix(feather, WHITE, 0.4), 1.3)
    c.line([(28, 38), (19, 39)], mix(feather, WHITE, 0.4), 1.3)
    return c


def mummy():
    c = Canvas(48, 58)
    cloth, dark = (226, 208, 166), (54, 34, 50)
    c.limb([(18, 42), (17, 52)], 7, cloth)
    c.limb([(29, 42), (31, 52)], 7, cloth)
    c.ellipse(18, 54, 6, 2.8, cloth)
    c.ellipse(33, 54, 6, 2.8, cloth)
    c.limb([(14, 29), (6, 32), (4, 39)], 6, cloth)
    c.line([(5, 39), (3, 46), (6, 50)], cloth, 2)                         # benda che penzola
    body = c.blob([(11, 32), (15, 24), (32, 24), (36, 32), (34, 46), (14, 46)], cloth)
    c.limb([(33, 29), (40, 27), (45, 24)], 6, cloth)
    c.blob([(9, 14), (13, 4), (24, 1), (35, 5), (39, 15), (35, 25), (24, 28), (13, 25)], cloth)
    c.blob([(14, 12), (25, 10), (38, 12), (38, 18), (25, 20), (13, 18)], dark, shade=False)
    c.ellipse(24, 15, 3, 3.2, (255, 226, 80), shade=False, edge=False)
    c.ellipse(34, 15, 2.8, 3.2, (255, 226, 80), shade=False, edge=False)
    c.dots([(24, 14), (25, 14), (25, 15), (34, 14), (35, 14), (35, 15)], (190, 50, 40))
    seam = mix(cloth, (110, 60, 50), 0.55)
    for points in ([(12, 7), (24, 9), (36, 6)], [(17, 3), (30, 6)], [(12, 21), (24, 24), (36, 20)]):
        c.line(points, seam)
    for y in (30, 35, 40):
        c.line([(10, y - 1), (22, y + 2), (37, y - 2)], seam, inside=body)
    c.line([(38, 24), (41, 30)], seam)
    c.line([(15, 48), (21, 47)], seam)
    c.line([(27, 48), (33, 47)], seam)
    return c


def scarab():
    c = Canvas(58, 44)
    shell, dark = (36, 150, 168), (44, 46, 82)
    for x0, x1 in ((14, 8), (24, 22), (35, 38)):
        c.limb([(x0, 32), (x1, 36), (x1 - 2, 41)], (4, 2), dark)
    c.blob([(38, 34), (39, 22), (47, 20), (53, 26), (52, 35)], dark)
    c.limb([(49, 22), (52, 14), (57, 12)], (4, 1.4), GOLD)                # corno
    body = c.blob([(4, 33), (6, 18), (16, 7), (28, 5), (38, 10), (44, 22), (43, 34), (22, 37)], shell, volume=1.2)
    c.line([(40, 11), (28, 18), (6, 26)], GOLD, 2, inside=body)
    c.line([(28, 18), (30, 36)], GOLD, 1.8, inside=body)
    c.line([(4, 33), (22, 35), (43, 33)], GOLD, 2, inside=body)
    c.ellipse(19, 27, 3.6, 3.6, (222, 70, 60))
    c.ellipse(36, 22, 3, 3, (222, 70, 60))
    c.blob([(12, 15), (18, 10), (25, 8), (19, 13)], (190, 250, 240), shade=False, edge=False)
    c.eye(47, 26, 3.4, white=(255, 240, 150), angry=True, brow=GOLD)
    c.line([(47, 32), (52, 32)], WHITE)
    return c


# --- Mondo 10: dolciumi ----------------------------------------------------------------

def cupcake():
    c = Canvas(48, 54)
    cream, paper, dough = (246, 142, 186), (86, 182, 206), (206, 142, 78)
    c.ellipse(16, 51, 5, 2.4, dough)
    c.ellipse(32, 51, 5, 2.4, dough)
    cup = c.poly([(8, 29), (42, 29), (37, 49), (13, 49)], paper)
    for x in range(12, 42, 5):
        c.line([(x, 29), (24 + (x - 24) * 0.78, 49)], mix(paper, INK, 0.45), inside=cup)
    c.blob([(4, 28), (8, 20), (20, 19), (38, 19), (45, 27), (40, 32), (33, 30), (26, 33), (18, 30), (10, 33)], cream)
    c.blob([(9, 20), (13, 12), (26, 10), (37, 13), (39, 20), (24, 23)], cream)
    c.blob([(15, 12), (19, 6), (28, 5), (33, 10), (24, 14)], cream)
    c.line([(28, 5), (31, 1), (35, 1)], (70, 130, 60))
    c.ellipse(24, 5, 4.4, 4.2, (216, 40, 56))
    c.shine([(22, 3), (23, 3), (22, 4)])
    for x, y, color in ((10, 26, GOLD), (17, 16, CYAN), (34, 17, GOLD), (39, 25, CYAN), (30, 9, WHITE), (13, 29, WHITE)):
        c.line([(x, y), (x + 2, y + 1)], color)
    c.eye(21, 25, 4.4, angry=True)
    c.eye(33, 25, 4.2, angry=True)
    c.blob([(20, 36), (28, 37), (36, 35), (33, 42), (24, 42)], (90, 26, 50), shade=False)
    c.poly([(24, 36), (27, 36), (25.5, 39)], WHITE, shade=False, edge=False)
    c.poly([(30, 36), (33, 36), (31.5, 39)], WHITE, shade=False, edge=False)
    return c


def candy_bee():
    c = Canvas(58, 46)
    yellow, stripe, wrap = (250, 200, 62), (222, 62, 104), (250, 170, 206)
    c.poly([(12, 27), (2, 17), (4, 26), (1, 30), (4, 36), (3, 42)], wrap)      # carta di caramella come coda
    c.line([(5, 22), (11, 27)], stripe)
    c.line([(5, 36), (11, 29)], stripe)
    c.blob([(22, 19), (12, 12), (14, 3), (24, 4), (28, 16)], (214, 240, 250), volume=0.6)
    c.blob([(29, 18), (26, 7), (33, 0.5), (39, 6), (35, 17)], (214, 240, 250), volume=0.6)
    body = c.blob([(9, 28), (15, 18), (28, 15), (38, 20), (39, 33), (28, 40), (15, 38)], yellow)
    for x in (16, 25):
        c.line([(x + 1, 14), (x + 4, 27), (x, 41)], stripe, 4, inside=body)
    c.ellipse(43, 26, 10, 9.6, yellow)
    c.line([(41, 17), (41, 10), (45, 8)], INK)
    c.line([(47, 17), (49, 11), (53, 10)], INK)
    c.ellipse(45.5, 8, 2, 2, stripe)
    c.ellipse(53.5, 10, 2, 2, stripe)
    c.eye(41, 24, 4.4, angry=True)
    c.eye(49, 24, 3.8, angry=True)
    c.line([(43, 31), (46, 32), (50, 30)], INK, 1.4)
    c.ellipse(37, 30, 2, 1.4, (250, 130, 120), shade=False, edge=False)
    c.limb([(24, 38), (22, 43)], 2, INK)
    c.limb([(31, 38), (31, 43)], 2, INK)
    return c


def pudding():
    c = Canvas(52, 48)
    cream, caramel = (250, 214, 122), (166, 82, 36)
    c.ellipse(26, 43, 24, 3.8, (236, 240, 250))
    c.blob([(9, 41), (11, 24), (15, 12), (26, 9), (37, 12), (41, 24), (43, 41), (26, 44)], cream, volume=1.2)
    c.blob([(12, 14), (17, 7), (26, 5), (36, 7), (40, 14), (41, 23), (37, 23), (35, 17), (30, 18), (29, 26), (25, 26),
            (23, 17), (17, 18), (15, 24), (11, 23)], caramel)
    c.line([(18, 9), (24, 8)], (255, 226, 170), 1.6)
    c.ellipse(26, 3.6, 3.6, 3.2, (216, 44, 60))
    c.shine([(24, 2), (25, 2)])
    c.eye(20, 28, 4.4, color=(96, 40, 24), angry=True)
    c.eye(33, 28, 4.4, color=(96, 40, 24), angry=True)
    c.line([(22, 36), (27, 34), (33, 36)], (96, 40, 24), 1.7)
    c.ellipse(14, 33, 2.4, 1.4, (246, 150, 120), shade=False, edge=False)
    c.ellipse(38, 33, 2.4, 1.4, (246, 150, 120), shade=False, edge=False)
    return c


def gumballer():
    c = Canvas(50, 58)
    red = (216, 48, 66)
    c.rect(9, 50, 30, 6, red, 1)
    c.poly([(14, 34), (34, 34), (38, 51), (10, 51)], red)
    c.ellipse(24, 19, 18, 17, (196, 228, 242))
    balls = [(12, 26, 0), (19, 29, 1), (27, 30, 2), (34, 27, 3), (15, 20, 4), (22, 23, 3), (30, 22, 1), (37, 20, 0), (26, 16, 0), (10, 17, 2)]
    colors = [(240, 84, 96), (250, 206, 70), (88, 190, 110), (92, 150, 236), (240, 140, 200)]
    globe = c.ellipse_mask(24, 19, 16.6, 15.6)
    for x, y, color in balls:
        c.ellipse(x, y, 4.4, 4.4, colors[color], inside=globe)
    c.blob([(10, 13), (14, 7), (21, 5), (16, 10)], WHITE, shade=False, edge=False)
    c.rect(12, 33, 24, 4, GOLD, 1)
    c.rect(16, 0.5, 16, 5, red, 2)
    c.eye(22, 16, 5, angry=True)
    c.eye(34, 16, 4.8, angry=True)
    c.rect(33, 38, 11, 9, STEEL, 2)                                       # bocca che spara palline
    c.ellipse(44, 42.5, 2.8, 4, (40, 20, 40), shade=False)
    c.ellipse(46, 42.5, 2.8, 2.8, colors[3])
    c.ellipse(22, 43, 4, 4, STEEL)
    c.line([(20, 45), (24, 41)], INK, 1.5)
    return c


# --- Mondo 11: spazio ------------------------------------------------------------------

def alien():
    c = Canvas(50, 56)
    green, suit = (122, 212, 110), (102, 84, 178)
    c.limb([(18, 43), (17, 50)], 5, suit)
    c.limb([(29, 43), (31, 50)], 5, suit)
    c.ellipse(17, 52, 5.4, 2.8, (66, 54, 110))
    c.ellipse(33, 52, 5.4, 2.8, (66, 54, 110))
    c.limb([(15, 32), (8, 36), (8, 42)], 4.4, suit)
    c.ellipse(8, 43, 3, 3, green)
    c.blob([(13, 32), (18, 28), (30, 28), (35, 33), (33, 45), (15, 45)], suit)
    c.rect(20, 34, 9, 6, STEEL, 1)
    c.dots([(22, 36), (24, 36)], (240, 70, 70))
    c.dots([(26, 36), (22, 38), (24, 38)], CYAN)
    c.limb([(33, 33), (40, 35), (43, 30)], 4.4, suit)
    c.ellipse(43, 28, 3, 3, green)
    c.limb([(17, 8), (13, 2)], 1.8, green)
    c.limb([(32, 7), (37, 2)], 1.8, green)
    c.ellipse(12.4, 2.6, 2.2, 2.2, (250, 120, 180))
    c.ellipse(37.6, 2.6, 2.2, 2.2, (250, 120, 180))
    c.blob([(5, 14), (13, 5), (25, 3), (38, 5), (45, 14), (41, 24), (31, 30), (20, 30), (9, 24)], green)
    c.eye(20, 17, 6, look=0.4, angry=True, brow=(40, 100, 60))
    c.eye(35, 17, 5.6, look=0.4, angry=True, brow=(40, 100, 60))
    c.line([(23, 26), (28, 27), (33, 25)], (30, 84, 54), 1.6)
    return c


def saucer():
    c = Canvas(60, 44)
    hull = (156, 166, 196)
    c.ellipse(30, 37, 10, 4, (90, 80, 140))
    c.ellipse(30, 37, 6, 2.2, (255, 240, 130), shade=False)
    c.ellipse(30, 16, 15, 14, (150, 226, 236))
    c.ellipse(31, 19, 8.6, 8.4, (176, 110, 216))                          # pilota dentro la cupola
    c.eye(32, 17, 5, look=0.4)
    c.line([(29, 24), (35, 24)], INK, 1.3)
    c.blob([(19, 13), (22, 7), (28, 4), (24, 9)], WHITE, shade=False, edge=False)
    c.blob([(1, 28), (12, 22), (30, 24), (48, 22), (59, 28), (48, 35), (30, 37), (12, 35)], hull)
    c.line([(3, 28), (16, 30), (30, 31), (44, 30), (57, 28)], mix(hull, INK, 0.6), 1.2)
    for x, y, color in ((9, 27, (240, 76, 86)), (19, 28, GOLD), (30, 28, CYAN), (41, 28, GOLD), (51, 27, (240, 76, 86))):
        c.ellipse(x, y, 2.4, 2, color)
    c.line([(30, 4), (30, 1)], INK)
    c.ellipse(30, 2, 1.8, 1.6, (240, 76, 86))
    return c


def moon_blob():
    c = Canvas(48, 44)
    moon = (204, 200, 214)
    c.limb([(17, 34), (13, 39)], 5, moon)
    c.limb([(31, 34), (35, 39)], 5, moon)
    c.ellipse(13, 40, 6, 2.6, (128, 122, 158))
    c.ellipse(36, 40, 6, 2.6, (128, 122, 158))
    ball = c.ellipse(24, 20, 19, 18, moon, grain=0.12, volume=1.4)
    for x, y, rx, ry in ((11, 14, 4.6, 4), (20, 6, 3.6, 2.6), (12, 28, 3.6, 3), (38, 30, 3, 2.6), (36, 7, 3, 2.2)):
        c.ellipse(x, y, rx, ry, (150, 144, 178), light=-0.2, inside=ball)
        c.line([(x - rx + 1, y + ry), (x, y + ry + 0.6), (x + rx - 1, y + ry)], WHITE, inside=ball)
    c.eye(23, 18, 5, angry=True)
    c.eye(35, 18, 4.8, angry=True)
    c.line([(24, 28), (30, 27), (35, 28)], INK, 1.7)
    return c


def laser_eye():
    c = Canvas(52, 54)
    metal, red = (110, 118, 150), (236, 54, 62)
    c.poly([(16, 40), (32, 40), (39, 52), (9, 52)], metal)
    c.rect(6, 49, 36, 4, mix(metal, INK, 0.3), 1)
    c.limb([(24, 42), (24, 34)], 8, mix(metal, INK, 0.35))
    c.poly([(8, 8), (16, 2), (18, 12)], metal)
    c.poly([(8, 32), (14, 39), (18, 30)], metal)
    c.ellipse(24, 20, 18, 17.4, metal)
    c.ellipse(30, 20, 14, 14, WHITE, light=0.1)
    c.ellipse(34, 20, 9, 9.6, red)
    c.ellipse(37, 20, 5, 6, INK, shade=False)
    c.ellipse(38.4, 20, 2, 2.6, (255, 160, 130), shade=False, edge=False)
    c.shine([(30, 13), (31, 13), (30, 14), (29, 14)])
    c.line([(20, 14), (23, 16)], red)
    c.line([(19, 26), (24, 25)], red)
    c.blob([(15, 8), (26, 2), (38, 6), (45, 14), (32, 10), (20, 14)], mix(metal, INK, 0.25))   # palpebra corazzata
    for x, y in ((11, 16), (10, 24), (24, 6)):
        c.ellipse(x, y, 1.3, 1.3, GOLD, shade=False)
    return c


# --- Mondo 12: ciber -------------------------------------------------------------------

def robot():
    c = Canvas(50, 56)
    metal, trim = (126, 146, 186), (62, 70, 112)
    for x in (16, 32):
        c.rect(x - 3, 42, 6, 8, trim)
        c.rect(x - 5, 48, 12, 6, metal, 2)
    c.limb([(12, 31), (6, 34), (7, 41)], 4, trim)
    c.ellipse(7, 42, 3.6, 3.6, metal)
    c.rect(11, 27, 26, 18, metal, 3)
    c.rect(16, 31, 16, 9, (26, 32, 64), 1)
    c.line([(17, 36), (20, 36), (22, 33), (25, 39), (27, 35), (30, 35)], CYAN)
    c.limb([(37, 31), (43, 33), (44, 27)], 4, trim)
    c.blob([(40, 26), (40, 19), (43, 22), (46, 22), (48, 18), (49, 26), (45, 29)], metal)
    c.line([(24, 5), (24, 1)], trim, 1.8)
    c.ellipse(24, 2, 2.2, 2.2, (250, 80, 180))
    c.rect(3, 12, 6, 9, trim, 2)
    c.rect(6, 5, 37, 23, metal, 5)
    c.rect(11, 9, 30, 14, (26, 32, 64), 3)
    for x in (18, 31):
        c.poly([(x - 3.4, 11), (x + 3.6, 14), (x + 3.6, 19), (x - 3.4, 19)], CYAN, shade=False, edge=False)
        c.rect(x, 15, 3, 3, WHITE, shade=False, edge=False)
    c.line([(20, 25), (33, 25)], trim)
    c.dots([(9, 25), (40, 25), (9, 8), (39, 8)], WHITE)
    return c


def drone():
    c = Canvas(60, 42)
    metal, trim, pink = (120, 128, 168), (58, 62, 104), (250, 80, 180)
    c.limb([(20, 20), (10, 13)], 4, trim)
    c.limb([(40, 20), (50, 13)], 4, trim)
    for x in (10, 50):
        c.rect(x - 2, 7, 4, 8, metal, 1)
        c.ellipse(x, 6, 9.4, 2.2, (178, 220, 240), shade=False)
        c.line([(x - 7, 6), (x + 6, 6)], WHITE)
    c.limb([(22, 31), (18, 38)], 2.6, trim)
    c.limb([(38, 31), (42, 38)], 2.6, trim)
    c.line([(14, 39), (23, 39)], metal, 2)
    c.line([(37, 39), (46, 39)], metal, 2)
    c.blob([(12, 23), (18, 13), (30, 10), (43, 13), (48, 23), (42, 32), (30, 34), (18, 32)], metal)
    c.ellipse(34, 23, 9.6, 8.6, (26, 28, 62))
    c.ellipse(36, 23, 6, 6, pink)
    c.ellipse(37.4, 23, 2.8, 3.2, (70, 12, 60), shade=False)
    c.shine([(33, 19), (34, 19), (33, 20)])
    c.line([(26, 14), (44, 17)], trim, 2.6)
    for y in (20, 23, 26):
        c.line([(17, y), (21, y)], CYAN)
    return c


def turret():
    c = Canvas(56, 50)
    metal, trim = (132, 142, 176), (60, 64, 104)
    c.rect(4, 42, 38, 7, trim, 2)
    c.poly([(12, 32), (34, 32), (38, 44), (8, 44)], metal)
    for x in (13, 21, 29):
        c.poly([(x, 38), (x + 4, 38), (x + 2, 42), (x - 2, 42)], GOLD, shade=False)
    c.rect(34, 13, 14, 6, trim, 1)
    c.rect(34, 21, 14, 6, trim, 1)
    c.rect(46, 11, 7, 10, metal, 2)
    c.rect(46, 20, 7, 10, metal, 2)
    c.ellipse(52, 16, 1.6, 3, CYAN, shade=False)
    c.ellipse(52, 25, 1.6, 3, CYAN, shade=False)
    c.blob([(6, 25), (9, 11), (21, 4), (33, 9), (38, 22), (33, 33), (12, 34)], metal, volume=1.2)
    c.rect(18, 15, 18, 10, (26, 30, 62), 3)
    c.poly([(21, 17), (32, 19), (32, 23), (21, 23)], (250, 70, 80), shade=False, edge=False)
    c.dots([(28, 20), (29, 20), (28, 21)], WHITE)
    c.line([(17, 6), (13, 1)], trim, 1.6)
    c.ellipse(12.6, 1.8, 1.7, 1.6, (250, 70, 80))
    return c


def spike_bot():
    c = Canvas(58, 46)
    metal, spike, trim = (92, 100, 146), (222, 230, 244), (48, 50, 90)
    for base, tip in (((8, 24), (1, 17)), ((13, 15), (8, 4)), ((23, 9), (21, 0.5)), ((33, 9), (36, 0.5)), ((42, 15), (49, 5))):
        dx, dy = tip[1] - base[1], base[0] - tip[0]
        c.poly([(base[0] - dx * 0.4, base[1] - dy * 0.4), tip, (base[0] + dx * 0.4, base[1] + dy * 0.4)], spike)
    c.rect(6, 34, 44, 10, trim, 5)                                        # cingoli
    for x in (12, 20, 28, 36, 44):
        c.ellipse(x, 39, 3, 3, (150, 160, 190))
    c.blob([(5, 34), (7, 20), (17, 10), (29, 8), (41, 11), (49, 21), (51, 34), (28, 36)], metal)
    c.line([(8, 30), (28, 32), (50, 30)], (250, 80, 180), 1.8)
    c.blob([(24, 17), (36, 14), (47, 18), (49, 26), (36, 27), (25, 26)], (24, 26, 56))
    c.poly([(28, 18), (35, 21), (35, 24), (28, 24)], (255, 214, 70), shade=False, edge=False)
    c.poly([(47, 18), (40, 21), (40, 24), (47, 24)], (255, 214, 70), shade=False, edge=False)
    c.poly([(49, 28), (57, 30), (49, 34)], spike)
    for x, y in ((14, 18), (12, 25), (21, 13)):
        c.ellipse(x, y, 1.3, 1.3, (190, 200, 226), shade=False)
    return c


SPRITES = {
    "rat": rat, "mosquito": mosquito, "slime": slime, "valve": valve,
    "crab": crab, "jellyfish": jellyfish, "urchin": urchin, "hermitCrab": hermit_crab,
    "scorpion": scorpion, "vulture": vulture, "mummy": mummy, "scarab": scarab,
    "cupcake": cupcake, "candyBee": candy_bee, "pudding": pudding, "gumballer": gumballer,
    "alien": alien, "saucer": saucer, "moonBlob": moon_blob, "laserEye": laser_eye,
    "robot": robot, "drone": drone, "turret": turret, "spikeBot": spike_bot,
}
