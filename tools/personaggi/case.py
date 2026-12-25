"""Le case del villaggio, una per personaggio: ognuna porta con se' il proprio mondo. Base alla riga GROUND."""
import math

from .canvas import INK, WHITE, Canvas, mix
from .nemici_fantasia import ball, gear

GROUND = 84
GOLD = (242, 188, 58)
STEEL = (158, 170, 194)
WOOD = (158, 100, 60)
LIT = (255, 224, 130)
CYAN = (92, 236, 250)


def house_canvas():
    return Canvas(90, GROUND, margin=24)


def door(c, x, width=15, height=25, color=WOOD, arched=True):
    """Porta centrata in `x`, con stipite e pomello: in tutte le case ha circa la stessa misura."""
    top = GROUND - height
    radius = width / 2 if arched else 1
    c.rect(x - width / 2 - 2, top - 2, width + 4, height + 2, mix(color, INK, 0.45), radius + 2 if arched else 1)
    c.rect(x - width / 2 - 2, GROUND - 10, width + 4, 10, mix(color, INK, 0.45), edge=False)
    c.rect(x - width / 2, top, width, height, color, radius)
    c.rect(x - width / 2, GROUND - 10, width, 10, color, edge=False)
    c.line([(x, top + 3), (x, GROUND - 2)], mix(color, INK, 0.4))
    c.ellipse(x + width / 2 - 3, GROUND - height * 0.42, 1.6, 1.6, GOLD)


def window(c, x, y, width=12, height=12, frame=WHITE, glass=LIT, radius=1):
    c.rect(x - width / 2 - 1.6, y - height / 2 - 1.6, width + 3.2, height + 3.2, frame, radius)
    c.rect(x - width / 2, y - height / 2, width, height, glass, radius, light=0.1)
    c.line([(x, y - height / 2), (x, y + height / 2 - 1)], frame)
    c.line([(x - width / 2, y), (x + width / 2 - 1, y)], frame)


def porthole(c, x, y, radius, frame=GOLD, glass=LIT):
    c.ellipse(x, y, radius + 2, radius + 2, frame)
    c.ellipse(x, y, radius, radius, glass, light=0.1)
    c.line([(x - radius * 0.5, y - radius * 0.2), (x, y - radius * 0.6)], WHITE, 1.4)


def bricks(c, mask, color, row=5, width=10):
    left, top, right, bottom = (value - c.margin for value in mask.getbbox())
    for index, y in enumerate(range(top + row, bottom, row)):
        c.line([(left, y), (right, y)], color, inside=mask)
        for x in range(left + (index % 2) * width // 2, right, width):
            c.line([(x, y - row), (x, y)], color, inside=mask)


def pina():
    """Portineria della scuola, con campana e orologio."""
    c = house_canvas()
    brick, roof = (206, 106, 78), (74, 100, 160)
    walls = c.rect(8, 40, 74, 44, brick)
    bricks(c, walls, mix(brick, INK, 0.25))
    c.poly([(2, 41), (14, 24), (76, 24), (88, 41)], roof)
    for x in range(12, 84, 8):
        c.line([(x, 40), (45 + (x - 45) * 0.86, 25)], mix(roof, INK, 0.35))
    c.rect(31, 12, 28, 30, (240, 226, 200))
    c.poly([(26, 13), (45, -6), (64, 13)], roof)
    c.ellipse(45, 23, 8, 8, GOLD)
    c.ellipse(45, 23, 6, 6, WHITE)
    c.line([(45, 23), (45, 19)], INK)
    c.line([(45, 23), (48, 24)], INK)
    c.blob([(41, 10), (42, 4), (45, 2), (48, 4), (49, 10)], GOLD)         # campanella
    c.ellipse(45, 11, 1.6, 1.6, INK, shade=False)
    window(c, 20, 56)
    window(c, 70, 56)
    c.rect(33, 44, 24, 7, (62, 112, 88), 1)                               # lavagnetta d'insegna
    c.line([(37, 47), (52, 47)], WHITE)
    door(c, 45, color=(86, 140, 200))
    for x in (12, 18, 24, 66, 72, 78):
        c.blob([(x - 4, GROUND), (x - 3, 77), (x, 75), (x + 3, 77), (x + 4, GROUND)], (92, 170, 88))
    c.dots([(14, 77), (22, 78), (68, 77), (76, 78)], (250, 130, 170))
    return c


def ettore():
    """Casa stregata, storta, con gatto e luna."""
    c = house_canvas()
    walls, roof = (116, 96, 146), (58, 46, 88)
    c.ellipse(76, 10, 9, 9, (250, 238, 180))
    c.poly([(14, 40), (72, 36), (76, GROUND), (18, GROUND)], walls)
    for y in (50, 60, 70):
        c.line([(16, y), (44, y - 2), (76, y - 1)], mix(walls, INK, 0.35))
    c.poly([(8, 44), (20, 24), (40, 6), (50, 24), (82, 38), (74, 42), (44, 34)], roof)
    c.poly([(52, 38), (54, 16), (70, 18), (72, 38)], walls)               # torretta sghemba
    c.poly([(48, 19), (64, -10), (75, 20)], roof)
    c.ellipse(62, 26, 4, 5, LIT)
    c.line([(62, 21), (62, 31)], roof)
    window(c, 30, 32, 9, 10, roof, (150, 250, 190))
    c.poly([(62, 58), (75, 56), (76, 66), (63, 68)], roof)
    c.poly([(64, 60), (73, 58), (74, 64), (65, 66)], (150, 250, 190))
    c.line([(60, 56), (78, 68)], WOOD, 2.4)                               # finestra inchiodata
    door(c, 45, color=(84, 66, 104))
    c.dots([(41, 66), (42, 66), (47, 66), (48, 66)], (150, 250, 190))
    c.blob([(14, 40), (14, 33), (18, 30), (21, 34), (20, 42)], (36, 30, 52))    # gatto sul tetto
    c.ellipse(17, 29, 4, 3.4, (36, 30, 52))
    c.poly([(13, 28), (13, 23), (16, 26)], (36, 30, 52))
    c.poly([(18, 26), (21, 23), (21, 28)], (36, 30, 52))
    c.dots([(16, 29), (19, 29)], LIT)
    c.ellipse(26, 79, 6, 5, (236, 130, 40))
    c.dots([(24, 78), (28, 78), (24, 81), (25, 82), (26, 81), (27, 82), (28, 81)], LIT)
    c.limb([(26, 75), (27, 72)], 2, (90, 140, 60))
    return c


def brace():
    """Fucina scavata in un piccolo vulcano."""
    c = house_canvas()
    rock, lava = (108, 72, 76), (250, 130, 36)
    for x, y, r in ((56, -14, 3), (53, -8, 4.4), (48, -2, 5.6), (43, 4, 6)):
        c.ellipse(x, y, r, r, (150, 136, 156))
    mountain = c.blob([(1, GROUND), (8, 60), (20, 34), (30, 10), (45, 6), (60, 10), (70, 34), (82, 60), (89, GROUND), (45, GROUND + 3)], rock, grain=0.2)
    c.ellipse(45, 11, 13, 4, lava)
    c.ellipse(45, 11, 8, 2, (255, 224, 100), edge=False)
    for path in ([(38, 13), (34, 26), (38, 34), (30, 46)], [(54, 13), (58, 24), (55, 32), (64, 48), (62, 58)]):
        c.line(path, lava, 4, inside=mountain)
        c.line(path, (255, 220, 90), 1.6, inside=mountain)
    porthole(c, 20, 60, 5, (74, 52, 60), (255, 190, 70))
    c.poly([(27, 56), (63, 56), (58, 47), (32, 47)], (78, 82, 110))       # tettoia di ferro
    c.line([(29, 55), (61, 55)], STEEL, 1.6)
    door(c, 45, color=(132, 72, 48))
    c.poly([(64, 70), (84, 70), (88, 73), (78, 76), (78, 79), (82, GROUND), (67, GROUND), (71, 79), (71, 76), (65, 74)], STEEL)  # incudine
    c.limb([(72, 68), (82, 62)], 2.4, WOOD)
    c.rect(68, 64, 8, 6, (100, 108, 140), 1)
    return c


def celeste():
    """Hangar fra le nuvole con l'elica sul frontone."""
    c = house_canvas()
    walls, red = (240, 230, 206), (226, 82, 78)
    c.limb([(80, 40), (80, -4)], 2, WOOD)                                 # manica a vento
    for index, color in enumerate((red, WHITE, red, WHITE)):
        c.poly([(80 - index * 5, -6 + index), (75 - index * 5, -5 + index), (75 - index * 5, 2 - index * 0.3), (80 - index * 5, 3 - index * 0.3)], color)
    c.rect(10, 36, 68, 48, walls)
    c.blob([(4, 42), (10, 22), (28, 8), (44, 5), (60, 8), (78, 22), (84, 42), (76, 40), (44, 38), (12, 40)], red)
    for x in (20, 34, 54, 68):
        c.line([(44 + (x - 44) * 0.6, 8), (x - (44 - x) * 0.12, 39)], mix(red, INK, 0.3))
    c.limb([(26, 28), (62, 20)], 6, WOOD)
    c.ellipse(44, 24, 6, 6, STEEL)
    c.ellipse(44, 24, 2.4, 2.4, GOLD)
    porthole(c, 21, 56, 6)
    porthole(c, 67, 56, 6)
    door(c, 44, color=(86, 150, 210))
    for x, y, r in ((4, 80, 7), (14, 77, 8), (24, 81, 6), (64, 81, 6), (74, 77, 8), (85, 80, 7)):
        c.ellipse(x, min(y, GROUND - r * 0.8), r, r * 0.8, (246, 248, 255))
    return c


def gino():
    """Ingresso di miniera nella collina, col carrello pieno di gemme."""
    c = house_canvas()
    rock, beam = (128, 110, 116), (164, 106, 62)
    hill = c.blob([(1, GROUND), (4, 56), (16, 34), (30, 22), (46, 14), (64, 22), (78, 38), (87, 60), (89, GROUND), (45, GROUND + 3)], rock, grain=0.2)
    c.blob([(6, 50), (16, 32), (30, 20), (46, 11), (64, 19), (80, 38), (84, 52), (74, 42), (62, 34), (50, 28), (36, 33), (22, 38)], (104, 160, 84), inside=c.union(hill, c.ellipse_mask(45, 30, 42, 24)), grain=0.15)
    for x, y, color in ((14, 62, CYAN), (76, 58, (240, 110, 170)), (24, 46, (240, 110, 170)), (68, 44, CYAN)):
        c.poly([(x, y - 5), (x + 4, y - 1), (x + 2, y + 5), (x - 2, y + 5), (x - 4, y - 1)], color)
    c.rect(28, 48, 34, 36, (56, 44, 58))
    for x in (25, 59):
        c.rect(x, 44, 7, 40, beam, 1)
    c.rect(20, 39, 50, 8, beam, 1)
    c.rect(34, 31, 22, 9, (232, 200, 130), 1)
    c.line([(38, 35), (42, 37), (46, 34), (52, 36)], INK, 1.4)
    c.limb([(66, 47), (66, 52)], 1.4, STEEL)
    c.rect(63, 52, 7, 9, GOLD, 2)
    c.rect(64.6, 54, 4, 5, LIT, shade=False)
    door(c, 45, color=(120, 80, 60), arched=False)
    c.poly([(2, 68), (22, 68), (19, 79), (5, 79)], STEEL)                 # carrello
    for x, y, color in ((6, 67, CYAN), (12, 65, (240, 110, 170)), (18, 67, GOLD)):
        c.poly([(x - 4, y), (x, y - 5), (x + 4, y), (x, y + 3)], color)
    c.rect(1, 68, 22, 3, mix(STEEL, INK, 0.3))
    for x in (8, 16):
        c.ellipse(x, 80, 3.4, 3.4, (70, 66, 92))
    return c


def iride():
    """Casa dai colori colati, con tetto-tavolozza."""
    c = house_canvas()
    rainbow = [(228, 66, 86), (248, 150, 56), (250, 216, 84), (92, 196, 108), (76, 150, 232), (156, 96, 214)]
    walls = c.rect(10, 36, 70, 48, (250, 246, 238), 2)
    for index, x in enumerate(range(12, 78, 7)):                          # vernice che cola dal tetto
        length = (16, 9, 21, 12, 18)[index % 5]
        c.limb([(x + 2, 36), (x + 2, 36 + length)], 7, rainbow[index % 6], inside=walls)
    c.blob([(2, 34), (8, 16), (28, 4), (54, 2), (78, 12), (88, 30), (76, 42), (62, 34), (46, 42), (28, 40), (12, 44)], (222, 172, 114), volume=0.8)
    for index, (x, y) in enumerate(((14, 27), (24, 14), (40, 10), (57, 11), (72, 19), (76, 31))):
        c.ellipse(x, y, 6, 5.4, rainbow[index])
        c.dots([(x - 2, y - 3), (x - 1, y - 3)], WHITE)
    c.ellipse(45, 27, 6, 5, (90, 72, 100))
    c.limb([(62, 30), (84, -8)], (4, 3), (196, 142, 80))                  # pennello-camino
    c.blob([(80, -6), (81, -13), (87, -17), (89, -9), (86, -3)], rainbow[4])
    window(c, 22, 64, 11, 11, rainbow[4])
    window(c, 68, 64, 11, 11, rainbow[0])
    door(c, 45, color=rainbow[5])
    for x, color in ((6, rainbow[0]), (83, rainbow[3])):                  # secchi
        c.poly([(x - 5, 73), (x + 5, 73), (x + 4, GROUND), (x - 4, GROUND)], STEEL)
        c.ellipse(x, 73, 5.4, 2, color)
    return c


def tubo():
    """Casetta attraversata dai tubi, con serbatoio sul tetto e rubinetto che perde."""
    c = house_canvas()
    walls, pipe, copper = (238, 214, 150), (66, 166, 116), (206, 122, 72)
    c.limb([(74, 40), (74, 18), (84, 18), (84, 2)], 7, pipe)
    c.rect(79, -4, 11, 6, pipe, 1)
    for x, y, r in ((84, -8, 4), (89, -13, 3)):
        c.ellipse(x, y, r, r, WHITE)
    c.rect(16, 6, 30, 24, copper, 4)                                      # serbatoio
    for y in (12, 23):
        c.line([(16, y), (45, y)], mix(copper, INK, 0.45), 1.6)
    c.ellipse(31, 17.6, 4.4, 4.4, WHITE)
    c.line([(31, 18), (33, 15)], (220, 50, 60))
    for x in (21, 41):
        c.rect(x - 1.5, 28, 3, 10, STEEL)
    c.rect(10, 38, 70, 46, walls)
    c.poly([(4, 40), (10, 32), (80, 32), (86, 40)], (62, 118, 180))
    c.limb([(4, 78), (4, 50), (16, 50), (28, 50)], 6, pipe)
    c.rect(1, 77, 7, 7, pipe, 1)
    c.limb([(62, 46), (86, 46), (86, 62)], 6, pipe)
    c.rect(82, 60, 8, 5, STEEL, 1)
    c.blob([(86, 68), (83.6, 73), (86, 75.4), (88.4, 73)], (90, 180, 250))
    c.ellipse(86, 82.6, 4, 1.4, (90, 180, 250))
    c.ellipse(16, 50, 5.4, 5.4, (222, 62, 60))
    c.ellipse(16, 50, 2, 2, GOLD)
    porthole(c, 23, 66, 6, STEEL)
    porthole(c, 67, 60, 6, STEEL)
    door(c, 45, color=(44, 136, 140))
    c.rect(37, 45, 16, 7, WHITE, 1)
    c.blob([(45, 45), (42.6, 49), (45, 51), (47.4, 49)], (72, 160, 236), shade=False)
    return c


def marina():
    """Elmo da palombaro gigante, arrivato dall'abisso."""
    c = house_canvas()
    brass, dark = (226, 168, 60), (150, 98, 48)
    c.limb([(20, 20), (8, 4), (22, -8), (38, -2)], 5, (92, 108, 144))
    c.blob([(6, GROUND), (10, 70), (22, 64), (68, 64), (80, 70), (84, GROUND)], dark)
    c.ellipse(45, 40, 36, 38, brass)
    c.rect(38, -2, 14, 8, STEEL, 2)
    for x in (9, 81):
        c.ellipse(x, 42, 6, 9, STEEL)
    c.ellipse(45, 32, 20, 18, dark)
    c.ellipse(45, 32, 16, 14, (124, 214, 238))
    c.blob([(33, 34), (37, 24), (46, 21), (40, 28)], WHITE, shade=False, edge=False)
    c.blob([(47, 38), (52, 33), (57, 37), (62, 34), (62, 42), (57, 39), (52, 42)], (246, 130, 70), inside=c.ellipse_mask(45, 32, 16, 14))
    for index in range(10):
        a = math.tau * index / 10
        c.ellipse(45 + 18 * math.cos(a), 32 + 16 * math.sin(a), 1.3, 1.3, WHITE, shade=False, edge=False)
    c.rect(8, 72, 74, 12, brass, 3)
    for x in (14, 24, 66, 76):
        c.ellipse(x, 78, 2, 2, dark)
    door(c, 45, color=(64, 116, 168))
    for x, height, color in ((4, 22, (240, 104, 130)), (87, 26, (92, 180, 120))):    # corallo e alga
        c.limb([(x, GROUND - 1), (x - 1, GROUND - height)], (4, 2.4), color)
        c.limb([(x, 74), (x + (5 if x < 45 else -5), 66)], (3, 2), color)
    c.blob([(66, GROUND), (68, 76), (74, 73), (80, 76), (82, GROUND)], (246, 190, 170))
    for x in (71, 74, 77):
        c.line([(x, 76), (74 + (x - 74) * 1.6, 82)], (200, 110, 120))
    return c


def amina():
    """Tempietto di arenaria con piramide e tenda da scavo."""
    c = house_canvas()
    sand, shade_color, blue = (232, 196, 124), (176, 128, 74), (44, 96, 190)
    pyramid = c.poly([(45, -12), (90, 60), (0, 60)], sand)
    for y in range(0, 60, 9):
        c.line([(0, y), (90, y)], shade_color, inside=pyramid)
        for x in range((y // 9 % 2) * 6, 90, 13):
            c.line([(x, y), (x, y + 9)], shade_color, inside=pyramid)
    c.poly([(45, -12), (54, 3), (36, 3)], GOLD)
    c.ellipse(45, 21, 11, 6, WHITE)                                       # occhio dipinto
    c.ellipse(46, 21, 4, 5, blue)
    c.line([(33, 21), (45, 13), (57, 21)], blue, 2)
    c.line([(40, 27), (37, 34)], blue, 1.8)
    c.rect(10, 48, 70, 36, sand)
    c.rect(6, 42, 78, 8, mix(sand, WHITE, 0.2), 1)
    for x in range(10, 82, 9):
        c.rect(x, 43.6, 5, 4.6, blue if x % 2 else (214, 66, 62), shade=False, edge=False)
    for x in (13, 27, 58, 72):                                            # colonne
        c.rect(x, 50, 6, 34, mix(sand, WHITE, 0.3), 1)
        c.rect(x - 1.6, 50, 9, 4, GOLD, 1)
        c.rect(x - 1.6, 80, 9, 4, GOLD, 1)
    door(c, 45, color=(46, 150, 150), arched=False)
    c.ellipse(45, 66, 3, 3, GOLD)
    c.blob([(80, GROUND), (79, 76), (82, 71), (86, 71), (89, 76), (88, GROUND)], (206, 104, 64))    # anfora
    c.line([(79, 77), (88, 77)], blue)
    c.limb([(4, GROUND - 1), (4, 68)], 5, (92, 160, 90))                  # cactus
    c.limb([(4, 77), (-2, 76), (-2, 71)], 3.4, (92, 160, 90))
    c.ellipse(4, 66, 2.4, 2, (244, 110, 160))
    return c


def zoe():
    """Casa di pan di zenzero con tetto di glassa."""
    c = house_canvas()
    biscuit, cream, pink = (206, 136, 74), (255, 246, 232), (246, 132, 172)
    c.rect(64, 2, 10, 22, (232, 80, 90))
    for y in (6, 13):
        c.line([(64, y + 4), (73, y)], WHITE, 2.4)
    c.poly([(12, 40), (45, 10), (78, 40), (78, GROUND), (12, GROUND)], biscuit, grain=0.12)
    c.poly([(45, -4), (91, 38), (85, 46), (45, 11), (5, 46), (-1, 38)], pink)
    for x, y in ((6, 42), (16, 34), (26, 25), (36, 16), (45, 10), (54, 16), (64, 25), (74, 34), (84, 42)):
        c.ellipse(x, y, 5.4, 5, cream)
    colors = ((92, 196, 108), GOLD, (90, 160, 236), (228, 66, 86))
    for index, (x, y) in enumerate(((11, 31), (22, 21), (33, 11), (57, 11), (68, 21), (79, 31))):
        c.ellipse(x, y, 3, 3, colors[index % 4])
    c.blob([(45, 36), (38, 29), (40, 24), (45, 27), (50, 24), (52, 29)], (228, 66, 86))
    window(c, 23, 60, 11, 11, cream)
    window(c, 67, 60, 11, 11, cream)
    door(c, 45, color=(122, 66, 44))
    for x, y in ((41, 65), (48, 65), (41, 72), (48, 72)):                 # tavoletta di cioccolato
        c.rect(x - 1.6, y, 4, 4, (152, 88, 58), 1)
    for x, color in ((6, (228, 66, 86)), (84, (90, 160, 236))):           # lecca-lecca
        c.limb([(x, GROUND - 1), (x, 66)], 2.4, WHITE)
        c.ellipse(x, 60, 7, 7, color)
        c.line([(x - 3, 61), (x, 57), (x + 3, 60), (x, 63)], WHITE, 1.7)
    for x in range(14, 78, 8):
        if not 34 < x < 56:
            c.ellipse(x, 81, 3.4, 2.6, cream)
    return c


def stella():
    """Modulo lunare con parabola e pannelli solari."""
    c = house_canvas()
    hull, foil = (228, 232, 242), (240, 180, 66)
    for side in (-1, 1):
        x = lambda distance: 45 + side * distance
        c.limb([(x(24), 56), (x(40), 80)], 4, STEEL)
        c.rect(x(40) - 7, 80, 14, 4, STEEL, 1)
        c.limb([(x(24), 34), (x(34), 34)], 2.4, STEEL)
        left = min(x(32), x(47))
        c.rect(left, 24, 15, 20, (56, 92, 190), 1)                        # pannello solare
        for k in (29, 34, 39):
            c.line([(left, k), (left + 14, k)], (150, 200, 250))
        c.line([(left + 7, 24), (left + 7, 43)], (150, 200, 250))
    c.limb([(45, 4), (45, -8)], 2, STEEL)
    c.blob([(34, -12), (40, -4), (50, -3), (57, -10), (46, -8)], WHITE)   # parabola
    c.ellipse(47, -12, 2, 2, (240, 70, 80))
    c.blob([(20, 48), (22, 20), (34, 6), (45, 3), (56, 6), (68, 20), (70, 48)], hull, volume=1.2)
    c.line([(24, 20), (45, 23), (66, 20)], (240, 120, 60), 2.6)
    porthole(c, 45, 34, 8, STEEL, (130, 214, 246))
    c.ellipse(28, 34, 3, 3, (240, 120, 60))
    c.ellipse(62, 34, 3, 3, (240, 120, 60))
    c.poly([(18, 46), (72, 46), (78, 56), (74, 78), (16, 78), (12, 56)], foil, grain=0.24)
    c.line([(14, 57), (45, 59), (77, 57)], mix(foil, INK, 0.45), 1.6)
    c.poly([(30, 78), (60, 78), (64, GROUND), (26, GROUND)], STEEL)
    door(c, 45, color=(92, 110, 170))
    c.rect(41, 63, 8, 5, CYAN, 1)
    return c


def lina():
    """Castello di mattoncini e cubi con le lettere."""
    c = house_canvas()
    red, blue, yellow, green = (228, 70, 70), (70, 136, 226), (250, 204, 72), (96, 190, 104)
    for x, y, color in ((8, 58, blue), (8, 32, yellow), (60, 58, green), (60, 32, red)):    # torri di cubi
        c.rect(x, y, 22, 26, color, 2)
        c.rect(x + 4, y + 4, 14, 18, mix(color, WHITE, 0.6), 1)
    c.line([(15, 77), (19, 65), (23, 77)], blue, 2)                       # A
    c.line([(16, 73), (22, 73)], blue, 1.6)
    c.ellipse(71, 71, 5, 5.6, green)                                      # O
    c.ellipse(71, 71, 2, 2.6, mix(green, WHITE, 0.6), shade=False)
    c.poly([(19, 38), (24, 50), (14, 50)], red)                           # triangolo
    c.poly([(71, 37), (77, 45), (71, 52), (65, 45)], blue)                # rombo
    c.poly([(4, 33), (19, 8), (34, 33)], red)
    c.poly([(56, 33), (71, 8), (86, 33)], blue)
    for x in (12, 19, 26):
        c.ellipse(x, 28, 2, 2, yellow)
    for x in (64, 71, 78):
        c.ellipse(x, 28, 2, 2, yellow)
    c.rect(28, 40, 34, 44, yellow, 1)
    for x in (32, 42, 52):                                                # bottoncini dei mattoncini
        c.rect(x, 36, 7, 5, yellow, 1)
    for x, color in ((19, green), (71, yellow)):                          # bandierine
        c.limb([(x, 9), (x, -5)], 1.8, WOOD)
        c.poly([(x, -7), (x + 12, -3), (x, 2)], color)
    c.poly([(45, 43), (47, 47), (51, 47), (48, 50), (49, 54), (45, 52), (41, 54), (42, 50), (39, 47), (43, 47)], red)
    door(c, 45, color=red)
    ball(c, 86, 78, 6, (red, WHITE, blue))
    return c


def oreste():
    """Orologio a cucu' grande come una casa."""
    c = house_canvas()
    wood, roof, leaf = (176, 112, 64), (116, 66, 50), (102, 156, 82)
    c.poly([(12, 34), (45, 8), (78, 34), (78, GROUND), (12, GROUND)], wood)
    for x in (18, 28, 62, 72):
        c.line([(x, 40), (x, 82)], mix(wood, INK, 0.35))
    c.poly([(45, -10), (91, 30), (85, 40), (45, 6), (5, 40), (-1, 30)], roof)
    for x, y in ((10, 26), (22, 15), (34, 4), (56, 4), (68, 15), (80, 26)):
        c.ellipse(x, y, 5, 3.4, leaf, angle=-40 if x < 45 else 40)
    c.rect(38, 7, 14, 12, (74, 48, 52), 5)
    c.ellipse(46, 13, 4.6, 4.4, (250, 206, 74))                           # cucu' affacciato
    c.poly([(49, 12), (55, 14), (49, 16)], (240, 116, 44))
    c.dots([(47, 12)], INK)
    c.ellipse(45, 36, 16, 15.4, GOLD)
    c.ellipse(45, 36, 13, 12.4, (252, 244, 220))
    for index in range(12):
        a = math.tau * index / 12
        c.ellipse(45 + 10.8 * math.cos(a), 36 + 10.4 * math.sin(a), 1, 1, INK, shade=False, edge=False)
    c.line([(45, 36), (45, 28)], INK, 2)
    c.line([(45, 36), (51, 39)], INK, 2)
    c.ellipse(45, 36, 1.8, 1.8, (222, 62, 72))
    gear(c, 22, 50, 8, (206, 150, 66), 8)
    gear(c, 69, 48, 9, STEEL, 9, 0.2)
    for x, bottom in ((22, 72), (69, 76)):                                # pesi a pigna
        c.line([(x, 57), (x, bottom - 6)], GOLD, 1.4)
        c.ellipse(x, bottom, 4, 6, (124, 76, 48))
        c.line([(x - 3, bottom - 1), (x + 2, bottom + 3)], (176, 118, 72))
    door(c, 45, color=(96, 64, 58))
    return c


def nina():
    """Tendone da circo."""
    c = house_canvas()
    red, white = (226, 60, 74), (255, 246, 232)
    c.limb([(45, 2), (45, -10)], 2, WOOD)
    c.poly([(45, -13), (60, -8), (45, -3)], GOLD)
    walls = c.poly([(10, 38), (80, 38), (86, GROUND), (4, GROUND)], white)
    for left in (4, 28, 52, 76):
        c.poly([(left + 1, 38), (left + 10, 38), (left + 10 + (left - 40) * 0.06, GROUND), (left + (left - 40) * 0.1, GROUND)], red, inside=walls)
    roof = c.blob([(1, 40), (22, 24), (38, 10), (45, 0), (52, 10), (68, 24), (89, 40), (45, 42)], white)
    for left, right in ((1, 14), (28, 40), (51, 63), (77, 90)):
        c.poly([(45, -2), (left, 44), (right, 44)], red, inside=roof)
    for index, x in enumerate(range(4, 90, 10)):                          # smerli
        c.blob([(x - 5, 38), (x + 5, 38), (x + 4, 44), (x, 47), (x - 4, 44)], GOLD if index % 2 else (74, 140, 220))
    c.poly([(45, 48), (28, GROUND), (62, GROUND)], (90, 34, 66))          # apertura a tenda
    door(c, 45, color=(74, 140, 220))
    c.blob([(45, 46), (28, 60), (24, GROUND), (32, GROUND), (37, 66)], red)
    c.blob([(45, 46), (62, 60), (66, GROUND), (58, GROUND), (53, 66)], red)
    c.poly([(45, 14), (47.4, 20), (53, 20), (48.6, 24), (50, 30), (45, 26), (40, 30), (41.4, 24), (37, 20), (42.6, 20)], GOLD)
    ball(c, 80, 77, 7, ((74, 140, 220), GOLD, (110, 200, 110)))
    c.poly([(4, 74), (18, 74), (16, GROUND), (6, GROUND)], (74, 140, 220))
    c.ellipse(11, 74, 7.6, 2.4, GOLD)
    return c


def ada():
    """Muri di libri impilati e un libro aperto come tetto."""
    c = house_canvas()
    paper = (252, 242, 214)
    colors = ((186, 58, 68), (68, 122, 180), (92, 150, 104), (226, 166, 62), (126, 84, 160))
    for index in range(6):                                                # pareti: sei libri coricati
        y, inset = 76 - index * 8, (0, 4, 1, 5, 2, 3)[index]
        color = colors[index % 5]
        c.rect(9 + inset, y, 72, 8, color, 1)
        c.rect(73 + inset, y + 1.6, 8, 5, paper, shade=False, edge=False)
        for x in (15, 19):
            c.line([(x + inset, y + 1), (x + inset, y + 6)], GOLD, 1.4)
    c.poly([(45, 6), (92, 32), (86, 42), (45, 18), (4, 42), (-2, 32)], (120, 58, 72))
    for lift in (0, 3, 6):                                                # pagine del libro-tetto
        c.poly([(45, 12 - lift), (87, 34 - lift), (90, 29 - lift), (45, 4 - lift), (0, 29 - lift), (3, 34 - lift)], paper)
    for k in range(3):
        c.line([(14 + k * 9, 19 - k * 5), (19 + k * 9, 16 - k * 5)], (150, 130, 150), 1.4)
        c.line([(58 + k * 9, 9 + k * 5), (63 + k * 9, 12 + k * 5)], (150, 130, 150), 1.4)
    c.limb([(66, 14), (78, -10)], (2.4, 1.4), WHITE)                      # penna d'oca come comignolo
    c.blob([(68, 6), (70, -6), (80, -14), (82, -4), (76, 5)], (112, 172, 232))
    porthole(c, 45, 32, 7, (120, 58, 72))
    window(c, 23, 60, 11, 12, (120, 58, 72))
    window(c, 67, 60, 11, 12, (120, 58, 72))
    door(c, 45, color=(70, 124, 112))
    c.blob([(2, GROUND), (3, 77), (8, 75), (13, 77), (14, GROUND)], (52, 58, 110))   # calamaio
    c.rect(5, 72, 6, 4, GOLD, 1)
    return c


def bit():
    """Casa-computer: schermo sorridente, circuiti e antenne."""
    c = house_canvas()
    shell, dark, teal, pink = (214, 224, 238), (26, 34, 72), (60, 196, 186), (250, 90, 180)
    for x, tilt in ((22, -5), (68, 5)):
        c.limb([(x, 8), (x + tilt, -8)], 2.4, STEEL)
        c.ellipse(x + tilt, -10, 3.4, 3.4, pink)
    c.rect(6, 48, 78, 36, (74, 86, 136), 2)
    c.line([(12, 82), (12, 62), (20, 56), (32, 56)], CYAN, 1.5)           # piste di circuito
    c.line([(78, 82), (78, 62), (70, 56), (58, 56)], CYAN, 1.5)
    c.line([(22, 82), (22, 68), (28, 64)], pink, 1.5)
    c.line([(68, 82), (68, 68), (62, 64)], pink, 1.5)
    for x, y, color in ((32, 56, CYAN), (58, 56, CYAN), (28, 64, pink), (62, 64, pink)):
        c.ellipse(x, y, 2, 2, color)
    c.rect(4, 6, 82, 44, shell, 7)
    c.rect(11, 11, 68, 32, dark, 4)
    for x in (31, 59):
        c.line([(x - 6, 27), (x - 2, 21), (x + 2, 21), (x + 6, 27)], CYAN, 2.6)
    c.line([(38, 32), (45, 36), (52, 32)], CYAN, 2.2)
    for x in (22, 68):
        c.rect(x - 2, 31, 5, 2, pink, shade=False, edge=False)
    c.line([(15, 16), (24, 13)], (104, 124, 176), 1.8)
    c.dots([(72, 46), (73, 46)], (110, 240, 120))
    c.dots([(76, 46), (77, 46)], pink)
    door(c, 45, color=teal, arched=False)
    c.rect(41, 63, 8, 5, dark, 1)
    c.dots([(43, 65), (44, 65), (46, 65)], CYAN)
    return c


# Le chiavi sono gli id dei personaggi in src/data/worlds.js.
SPRITES = {f"house-{npc_id}": draw for npc_id, draw in {
    "pina": pina, "ettore": ettore, "brace": brace, "celeste": celeste, "gino": gino, "iride": iride,
    "tubo": tubo, "marina": marina, "amina": amina, "zoe": zoe, "stella": stella,
    "lina": lina, "oreste": oreste, "nina": nina, "ada": ada, "bit": bit,
}.items()}
