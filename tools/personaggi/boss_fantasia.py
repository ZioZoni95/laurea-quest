"""Boss dei mondi 12-15. Valgono le stesse regole di boss_superficie: due pose, piedi alla riga GROUND."""
import math

from .boss_superficie import EVIL_EYE, GOLD, GROUND, STEEL, sparkle
from .canvas import INK, WHITE, Canvas, mix
from .nemici_fantasia import BRASS, PAPER, ball, gear

RED = (216, 54, 62)


def teddy_general(attack):
    """Generale Orsacchiotto: peluche rattoppato in divisa; attacca con guantone a molla e urlo."""
    c = Canvas(136, 124, margin=32)
    fur, muzzle, coat = (190, 126, 74), (240, 206, 156), (48, 84, 158)
    c.limb([(20, 74), (4, 74)], 5, STEEL)                                 # chiavetta sulla schiena
    c.ellipse(1, 66, 7, 7, STEEL)
    c.ellipse(1, 82, 7, 7, STEEL)
    c.ellipse(1, 66, 2.6, 2.6, INK, shade=False)
    c.ellipse(1, 82, 2.6, 2.6, INK, shade=False)
    for x in (46, 82):
        c.ellipse(x, 104, 17, 14, fur)
        c.ellipse(x + 2, 113, 17, 7, fur)
        c.ellipse(x + 6, 111, 7, 5, muzzle)
    c.blob([(22, 82), (30, 62), (50, 54), (78, 54), (98, 62), (106, 82), (98, 104), (64, 111), (30, 104)], coat)
    c.blob([(48, 56), (80, 56), (76, 84), (64, 104), (52, 84)], muzzle, grain=0.12)
    c.line([(49, 57), (53, 84), (64, 104), (75, 84), (79, 57)], GOLD, 2)
    for x, y in ((44, 72), (46, 84), (50, 95), (84, 72), (82, 84), (78, 95)):
        c.ellipse(x, y, 2.4, 2.4, GOLD)
    c.poly([(30, 68), (40, 68), (39, 78), (35, 84), (31, 78)], RED)       # medaglia
    c.ellipse(35, 84, 5, 5, GOLD)
    if attack:
        c.limb([(28, 64), (12, 50), (14, 28)], (20, 17), coat)
        c.ellipse(14, 24, 12, 11, fur)
        for x in range(104, 132, 6):                                      # guantone a molla
            c.ellipse(x, 66, 3, 9, STEEL)
        c.limb([(98, 66), (106, 66)], (20, 17), coat)
        c.blob([(128, 54), (142, 48), (156, 54), (160, 68), (152, 80), (136, 82), (127, 76)], RED)
        c.blob([(130, 56), (138, 44), (146, 48), (143, 58)], RED)
        c.line([(138, 56), (144, 52), (150, 56)], (255, 180, 170), 2.4)
        c.rect(124, 58, 6, 20, WHITE, 2)
    else:
        c.limb([(28, 66), (12, 80), (18, 96)], (20, 17), coat)
        c.ellipse(19, 99, 12, 10, fur)
        c.limb([(100, 66), (116, 80), (106, 94)], (20, 17), coat)
        c.limb([(108, 108), (120, 60)], 5, (150, 92, 52))                 # bastone di comando
        c.ellipse(120, 58, 5, 5, GOLD)
        c.ellipse(109, 96, 12, 10, fur)
    for x in (32, 96):
        c.ellipse(x, 63, 13, 6, GOLD)
        for k in (-8, -3, 2, 7):
            c.line([(x + k, 66), (x + k, 72)], GOLD, 1.8)
    for x in (34, 94):
        c.ellipse(x, 16, 13, 12, fur, grain=0.12)
        c.ellipse(x, 17, 7, 7, muzzle, grain=0.1)
    head = c.blob([(26, 36), (34, 14), (64, 6), (94, 14), (102, 36), (92, 56), (64, 64), (36, 56)], fur, grain=0.14)
    c.line([(64, 6), (62, 16), (64, 24)], mix(fur, INK, 0.55), inside=head)
    c.rect(34, 40, 12, 11, (104, 166, 110), 1)                            # toppa cucita
    for x, y in ((35, 39), (39, 39), (43, 39), (35, 51), (39, 51), (43, 51)):
        c.line([(x, y - 1), (x, y + 1)], PAPER)
    c.ellipse(70, 44, 20, 14, muzzle, grain=0.1)
    if attack:
        c.blob([(54, 42), (70, 41), (88, 42), (84, 58), (70, 63), (58, 58)], (104, 20, 42), shade=False)
        c.ellipse(71, 58, 9, 3.6, (236, 104, 124), shade=False, edge=False)
        for x in (58, 78):
            c.poly([(x, 42), (x + 7, 42), (x + 3, 49)], WHITE, shade=False, edge=False)
    else:
        c.line([(71, 43), (71, 48), (62, 52)], INK, 2)
        c.line([(71, 48), (81, 51)], INK, 2)
    c.ellipse(71, 38, 6.4, 4.6, (58, 36, 44))
    c.dots([(69, 36), (70, 36), (69, 37)], WHITE)
    c.eye(53, 29, 7.4, white=EVIL_EYE if attack else WHITE, angry=True)
    c.ellipse(84, 29, 7.6, 7.6, (70, 60, 92))                             # l'altro occhio e' un bottone
    for x, y in ((82, 27), (86, 27), (82, 31), (86, 31)):
        c.dots([(x, y)], WHITE)
    c.limb([(75, 24), (94, 17)], 4, INK)
    c.blob([(36, 14), (44, -4), (64, -10), (86, -4), (94, 14), (64, 6)], coat)
    c.blob([(32, 14), (64, 5), (98, 13), (92, 19), (64, 12), (38, 20)], INK)
    c.poly([(64, -8), (67, -2), (73, -2), (68, 2), (70, 8), (64, 4), (58, 8), (60, 2), (55, -2), (61, -2)], GOLD)
    return c


def baron_late(attack):
    """Barone Ritardo: testa a orologio, frac e lancette affilate come spade."""
    c = Canvas(136, 124, margin=32)
    coat, trousers, dial = (92, 48, 92), (54, 48, 74), (252, 242, 214)
    if attack:                                                            # vortice di ingranaggi
        for x, y, r, color in ((14, 30, 13, BRASS), (120, 28, 14, GOLD), (4, 76, 10, STEEL), (132, 74, 11, BRASS), (24, 100, 8, GOLD), (118, 104, 8, STEEL)):
            gear(c, x, y, r, color, 9, x * 0.1)
        c.poly([(52, 58), (28, 64), (12, 100), (30, 92), (36, 108), (50, 96)], coat)
        c.poly([(84, 58), (108, 64), (124, 100), (106, 92), (100, 108), (86, 96)], coat)
        legs = (((60, 88), (46, 100), (44, 112)), ((78, 88), (92, 100), (94, 112)))
    else:
        c.poly([(50, 60), (38, 100), (46, 112), (58, 96), (80, 96), (92, 112), (100, 100), (86, 60)], coat)
        legs = (((60, 88), (59, 100), (58, 112)), ((78, 88), (79, 100), (79, 112)))
    for points in legs:
        c.limb(points, 10, trousers)
        x = points[-1][0]
        c.blob([(x - 6, 112), (x + 4, 110), (x + 13, 115), (x + 12, GROUND), (x - 6, GROUND)], (40, 34, 52))
    c.blob([(48, 60), (56, 54), (82, 54), (90, 60), (86, 80), (84, 94), (54, 94), (52, 80)], coat)
    c.poly([(58, 54), (80, 54), (76, 84), (69, 92), (62, 84)], (220, 176, 92))
    c.poly([(62, 54), (76, 54), (69, 66)], WHITE)
    c.poly([(69, 58), (60, 54), (60, 63)], RED)
    c.poly([(69, 58), (78, 54), (78, 63)], RED)
    for y in (70, 77, 84):
        c.ellipse(69, y, 1.6, 1.6, GOLD, shade=False)
    c.line([(70, 78), (78, 84), (84, 76)], GOLD, 1.4)
    if attack:
        for side in (-1, 1):                                              # lancette-spada incrociate in alto
            x = lambda distance: 69 + side * distance
            c.limb([(x(18), 61), (x(36), 58), (x(42), 42)], (12, 9), coat)
            c.poly([(x(38), 36), (x(46), 36), (x(37), -10), (x(28), -18), (x(28), -5)], STEEL)
            c.line([(x(41), 32), (x(31), -10)], WHITE, 1.6)
            c.rect(min(x(34), x(50)), 34, 16, 4, GOLD, 1)
            c.ellipse(x(42), 41, 5.6, 5.4, WHITE)
    else:
        c.limb([(51, 62), (38, 74), (46, 86)], (12, 9), coat)
        c.ellipse(48, 87, 5.6, 5.4, WHITE)
        c.limb([(87, 62), (102, 72), (108, 80)], (12, 9), coat)
        c.limb([(110, 76), (110, 118)], 4, (110, 66, 50))                 # bastone da passeggio
        c.ellipse(110, 74, 5, 4.6, GOLD)
        c.ellipse(109, 82, 5.6, 5.4, WHITE)
    c.ellipse(69, 28, 29, 28, BRASS)
    face = c.ellipse(69, 28, 24, 23.4, dial)
    for index in range(12):
        a = math.tau * index / 12
        start, end = (19.6, 22) if index % 3 else (17.6, 22)
        c.line([(69 + start * math.cos(a), 28 + start * math.sin(a)), (69 + end * math.cos(a), 28 + end * math.sin(a))], INK, 1.7, inside=face)
    white = (255, 110, 90) if attack else WHITE
    c.eye(60, 22, 6.6, white=white, angry=True)
    c.eye(80, 22, 6.4, white=white, angry=True)
    if attack:
        c.blob([(56, 35), (70, 33), (84, 35), (80, 46), (70, 49), (60, 46)], (96, 18, 44), shade=False)
        for x in (62, 69, 76):
            c.poly([(x - 2, 34), (x + 5, 34), (x + 1, 40)], WHITE, shade=False, edge=False)
    else:
        c.line([(64, 43), (70, 42), (76, 43)], INK, 1.7)
    for side in (-1, 1):                                                  # baffi a lancetta
        rise = -7 if attack else 1
        c.poly([(70, 31), (70 + side * 14, 31 + rise), (70 + side * 25, 28 + rise * 1.4), (70 + side * 14, 35 + rise)], (64, 46, 58))
    c.ellipse(70, 31.6, 3.4, 3.2, RED)
    c.blob([(46, -2), (62, -6), (86, -5), (96, 1), (84, 5), (58, 5)], (52, 40, 66))
    c.poly([(56, 0), (54, -13), (88, -13), (84, 1)], (52, 40, 66))
    c.line([(56, -3), (70, -1), (85, -3)], RED, 3)
    gear(c, 60, -5, 5.4, GOLD, 8)
    return c


def ringmaster(attack):
    """Direttor Baffone: pancione, baffi enormi e cerchio di fuoco."""
    c = Canvas(144, 124, margin=32)
    skin, coat, moustache = (250, 194, 150), (212, 44, 60), (70, 42, 48)
    for x in (52, 80):
        c.limb([(x, 94), (x, 108)], 14, (244, 240, 236))
        c.blob([(x - 9, 102), (x + 7, 102), (x + 9, 113), (x + 15, GROUND), (x - 9, GROUND)], (48, 40, 58))
    c.poly([(36, 78), (24, 108), (40, 104), (48, 92)], mix(coat, INK, 0.2))
    c.poly([(96, 78), (110, 108), (92, 104), (84, 92)], mix(coat, INK, 0.2))
    c.blob([(24, 80), (32, 58), (50, 52), (82, 52), (102, 60), (110, 80), (100, 98), (66, 105), (34, 98)], coat)
    belly = c.blob([(48, 54), (84, 54), (96, 78), (84, 98), (66, 104), (50, 98), (38, 78)], (250, 214, 92))
    for x in (48, 60, 72, 84):
        c.line([(x, 52), (66 + (x - 66) * 1.3, 78), (x, 106)], (238, 150, 54), 3, inside=belly)
    for y in (74, 83, 92):
        c.ellipse(66, y, 2.4, 2.4, WHITE)
    c.rect(48, 97, 38, 5, (60, 50, 70), 1)
    c.poly([(66, 60), (52, 53), (52, 68)], (70, 170, 190))
    c.poly([(66, 60), (80, 53), (80, 68)], (70, 170, 190))
    c.ellipse(66, 60.4, 4, 4, (70, 170, 190))
    if attack:
        # Cerchio di fuoco tenuto alto e palla lanciata.
        for index in range(14):
            a = math.tau * index / 14
            tip = 31 if index % 2 else 25
            x, y = 122, 26
            c.poly([(x + 14 * math.cos(a - 0.3), y + 14 * math.sin(a - 0.3)), (x + tip * math.cos(a), y + tip * math.sin(a)), (x + 14 * math.cos(a + 0.3), y + 14 * math.sin(a + 0.3))], (244, 104, 36))
        c.erase(c.ellipse_mask(122, 26, 11, 11))
        c.fill(c.ring_mask(122, 26, 18, 11), (255, 214, 80), volume=0.6)
        c.limb([(98, 64), (114, 62), (120, 48)], (17, 12), coat)
        c.ellipse(120, 46, 7, 6.6, WHITE)
        c.limb([(32, 64), (14, 56), (8, 38)], (17, 12), coat)
        c.ellipse(7, 34, 7, 6.6, WHITE)
        ball(c, 6, 16, 13, (RED, WHITE, (70, 120, 220)))
    else:
        c.limb([(32, 64), (16, 78), (30, 90)], (17, 12), coat)
        c.ellipse(32, 91, 7, 6.6, WHITE)
        c.limb([(100, 64), (118, 74), (122, 60)], (17, 12), coat)
        c.limb([(120, 62), (132, 28)], 4, (80, 52, 60))                   # bacchetta da direttore
        c.ellipse(132, 27, 5, 5, GOLD)
        c.ellipse(122, 58, 7, 6.6, WHITE)
    for x in (34, 98):
        c.ellipse(x, 60, 12, 6, GOLD)
    c.ellipse(66, 32, 26, 24, skin)
    for x in (41, 91):
        c.ellipse(x, 34, 5, 6, skin)
    c.eye(58, 26, 7, white=EVIL_EYE if attack else WHITE, angry=True, brow=moustache)
    c.eye(78, 26, 6.8, white=EVIL_EYE if attack else WHITE, angry=True, brow=moustache)
    for x in (49, 88):
        c.ellipse(x, 38, 4, 3, (240, 116, 104), shade=False, edge=False)
    for side in (-1, 1):                                                  # baffi a ricciolo, ritti quando attacca
        if attack:
            path = [(68, 38), (68 + side * 18, 41), (68 + side * 34, 30), (68 + side * 38, 12)]
        else:
            path = [(68, 40), (68 + side * 18, 45), (68 + side * 32, 36), (68 + side * 26, 26)]
        c.limb(path, (11 if attack else 13, 4), moustache)
        c.ellipse(*path[-1], 3, 3, moustache)
    if attack:
        c.blob([(54, 44), (68, 43), (84, 44), (81, 56), (69, 61), (58, 56)], (100, 20, 40), shade=False)
        c.ellipse(69, 57, 7, 3, (238, 106, 124), shade=False, edge=False)
        c.rect(59, 44, 20, 4, WHITE, 1, shade=False)
    c.ellipse(69, 36, 6.4, 5.4, mix(skin, (232, 80, 70), 0.45))
    c.dots([(67, 34), (68, 33)], WHITE)
    hat = (46, 42, 72)
    top = -20 if not attack else -24
    c.poly([(46, 10), (43, top + 10), (90, top + 10), (86, 10)], hat)
    c.line([(46, 3), (66, 6), (87, 3)], coat, 5)
    c.blob([(34, 11), (50, 7), (82, 7), (100, 11), (84, 16), (50, 16)], hat)
    c.poly([(66, 0), (68, 4), (73, 4), (69, 7), (71, 11), (66, 9), (61, 11), (63, 7), (59, 4), (64, 4)], GOLD)
    return c


def librarian(attack):
    """Bibliotecario Silenzio: spettrale e altissimo; prima zittisce col dito, poi scatena i libri."""
    c = Canvas(140, 124, margin=32)
    robe, skin, trim = (52, 74, 86), (206, 212, 196), (206, 160, 76)
    books = ((RED, 14, 20, -20), ((74, 150, 104), 122, 14, 22), ((224, 160, 58), 4, 58, 14), ((106, 82, 180), 134, 56, -16), ((66, 122, 200), 14, 94, -10), (RED, 126, 96, 14))
    if attack:
        for color, x, y, tilt in books:                                   # libri che mordono
            a = math.radians(tilt)
            turn = lambda dx, dy: (x + dx * math.cos(a) - dy * math.sin(a), y + dx * math.sin(a) + dy * math.cos(a))
            c.poly([turn(-13, -9), turn(13, -9), turn(13, 9), turn(-13, 9)], color)
            c.poly([turn(-11, -2), turn(14, -6), turn(14, 6), turn(-11, 3)], PAPER)
            c.poly([turn(-4, -1), turn(14, -5), turn(14, 5)], (80, 20, 44), shade=False)
            c.dots([turn(-5, -6), turn(-4, -6), turn(2, -6), turn(3, -6)], WHITE)
    c.blob([(50, 58), (88, 58), (98, 86), (108, GROUND - 1), (90, 116), (80, GROUND - 1), (69, 116), (58, GROUND - 1), (48, 116), (30, GROUND - 1), (40, 86)], robe)
    c.line([(69, 62), (69, 114)], trim, 2)
    c.line([(52, 74), (46, 96), (42, 114)], mix(robe, INK, 0.5), 1.8)
    c.line([(86, 74), (92, 96), (96, 114)], mix(robe, INK, 0.5), 1.8)
    for y in (72, 84, 96):
        c.ellipse(69, y, 2.4, 2.4, GOLD)
    if attack:
        for side in (-1, 1):
            x = lambda distance: 69 + side * distance
            c.poly([(x(16), 56), (x(34), 40), (x(48), 34), (x(56), 48), (x(40), 60), (x(24), 74)], robe)
            c.line([(x(48), 34), (x(56), 48)], trim, 3)
            for tip in ((47, 24), (54, 25), (60, 31), (63, 39)):
                c.limb([(x(50), 39), (x(tip[0]), tip[1])], (6, 2.4), skin)
    else:
        c.poly([(54, 58), (30, 74), (26, 92), (44, 96), (56, 78)], robe)
        c.line([(26, 92), (44, 96)], trim, 3)
        for x, color, tall in ((22, RED, 26), (30, (74, 150, 104), 22), (37, (224, 160, 58), 25)):  # pila sotto braccio
            c.rect(x, 96 - tall, 8, tall, color, 1)
            c.line([(x + 1, 101 - tall), (x + 6, 101 - tall)], PAPER, 1.6)
        c.limb([(30, 96), (46, 94)], (7, 5), skin)
        c.poly([(84, 58), (104, 74), (110, 64), (96, 50)], robe)
        c.line([(110, 64), (103, 75)], trim, 3)
    c.poly([(50, 62), (46, 44), (69, 56), (92, 44), (88, 62), (69, 70)], WHITE)
    c.blob([(46, 26), (50, 6), (69, -4), (88, 6), (92, 26), (84, 46), (69, 56), (54, 46)], skin)
    hair = (232, 234, 240)
    for side in (-1, 1):
        x = lambda distance: 69 + side * distance
        rise = -10 if attack else 0
        c.blob([(x(18), 8), (x(30), 6 + rise), (x(36), 16 + rise), (x(33), 28 + rise / 2), (x(24), 34), (x(21), 22)], hair)
        c.line([(x(24), 14), (x(30), 14 + rise)], (150, 156, 184), 1.4)
    c.line([(60, 1), (66, -1)], WHITE, 1.8)
    glow = (120, 255, 190) if attack else (230, 246, 240)
    for x in (58, 80):
        c.ellipse(x, 23, 9.6, 9.2, trim)
        c.ellipse(x, 23, 7.4, 7, glow, shade=False)
        c.ellipse(x + 1.6, 24, 2.4, 3.2, INK, shade=False, edge=False)
    c.line([(67, 22), (71, 22)], trim, 2)
    c.limb([(49, 12), (65, 17 if attack else 15)], 3.6, mix(hair, INK, 0.3))
    c.limb([(89, 12), (74, 17 if attack else 15)], 3.6, mix(hair, INK, 0.3))
    c.poly([(69, 24), (74, 35), (66, 35)], mix(skin, (110, 100, 140), 0.25))
    if attack:
        c.ellipse(70, 43, 8, 9, (66, 20, 56), shade=False)
        c.ellipse(70, 48, 4.6, 3, (150, 90, 170), shade=False, edge=False)
        for x, y in ((38, 20), (104, 60), (32, 74), (106, 6)):
            sparkle(c, x, y, (150, 255, 206), 4)
    else:
        c.line([(62, 42), (70, 40), (77, 42)], INK, 2)
        c.limb([(102, 70), (90, 60), (78, 54)], (8, 6), skin)             # "shhh": indice davanti alla bocca
        c.ellipse(77, 53, 5.4, 5, skin)
        c.limb([(75, 52), (72, 38)], (4.4, 3), skin)
    return c


BOSSES = {"orsacchiotto": teddy_general, "ritardo": baron_late, "baffone": ringmaster, "silenzio": librarian}
