"""I personaggi delle missioni: proporzioni da eroe (testa grande), sguardo a destra, piedi a GROUND."""
from .canvas import INK, WHITE, Canvas, mix
from .nemici_fantasia import gear

GROUND = 70
GOLD = (240, 186, 56)
STEEL = (160, 172, 192)
CYAN = (92, 236, 250)


def legs(c, trousers, shoes, spread=7):
    for x in (24 - spread, 24 + spread - 1):
        c.limb([(x, 48), (x, 64)], 8, trousers)
        c.blob([(x - 4.6, 64), (x + 2, 63), (x + 7, 67), (x + 6.6, GROUND), (x - 4.6, GROUND)], shoes)


def torso(c, color, hem=54):
    return c.blob([(12, 40), (17, 34), (31, 34), (36, 40), (36, hem - 4), (34, hem), (14, hem), (12, hem - 4)], color, volume=0.8)


def arm(c, points, sleeve, hand, width=7):
    c.limb(points, width, sleeve)
    x, y = points[-1]
    c.ellipse(x, y + 1, 3.6, 3.4, hand)


def head(c, skin, smile=INK, eye_color=INK, cheeks=(240, 120, 110)):
    c.ellipse(11.6, 24, 3, 3.8, skin)
    c.blob([(12, 20), (14, 12), (24, 9), (34, 12), (37, 21), (35, 30), (27, 35), (17, 33), (12, 27)], skin, grain=0.02)
    for x in (22, 32):
        c.ellipse(x, 22, 1.9, 2.8, eye_color, shade=False, edge=False)
        c.dots([(x, 20)], WHITE)
    c.ellipse(17.6, 27, 2, 1.3, mix(skin, cheeks, 0.55), shade=False, edge=False)
    c.ellipse(34, 27, 1.6, 1.3, mix(skin, cheeks, 0.55), shade=False, edge=False)
    c.line([(27, 25), (29, 25)], mix(skin, (120, 40, 30), 0.45))
    c.line([(23, 29), (27, 31), (31, 29)], smile, 1.3)


def pina():
    c = Canvas(48, 72, margin=10)
    skin, smock, hair = (246, 196, 160), (84, 148, 206), (214, 206, 214)
    c.limb([(42, 14), (42, 66)], 2.4, (176, 118, 66))                     # scopa
    c.poly([(38, 58), (46, 58), (49, GROUND), (35, GROUND)], (236, 190, 84))
    for x in (39, 42, 45):
        c.line([(x, 62), (x, 69)], (166, 116, 46))
    c.ellipse(20, 6, 6.4, 5.6, hair)                                      # crocchia
    legs(c, (238, 190, 156), (70, 84, 130), spread=6)
    torso(c, smock, hem=60)
    c.line([(24, 36), (24, 59)], mix(smock, INK, 0.45))
    for y in (41, 47, 53):
        c.ellipse(26.5, y, 1.2, 1.2, WHITE, shade=False, edge=False)
    c.rect(28, 48, 6, 6, mix(smock, WHITE, 0.25), 1)
    c.poly([(17, 34), (24, 40), (31, 34), (27, 33), (21, 33)], WHITE)
    arm(c, [(14, 39), (8, 46), (11, 53)], smock, skin)
    head(c, skin, smile=(170, 50, 60))
    c.blob([(10, 22), (12, 11), (23, 6), (35, 10), (38, 19), (31, 15), (22, 15), (15, 20), (13, 28)], hair)
    c.blob([(11, 15), (22, 8), (36, 12), (37, 16), (23, 12), (12, 19)], (222, 74, 88))    # fascia rossa
    for x in (22, 32):                                                    # occhiali
        c.line([(x - 4, 21), (x - 2, 18), (x + 2, 18), (x + 4, 21), (x + 2, 25), (x - 2, 25), (x - 4, 21)], (120, 50, 110))
    arm(c, [(33, 39), (38, 45), (41, 43)], smock, skin)
    return c


def ettore():
    c = Canvas(48, 72, margin=10)
    veil, dark = (190, 226, 232), (56, 48, 96)
    c.blob([(12, 34), (24, 28), (37, 34), (39, 50), (44, 62), (38, 60), (35, 69.6), (29, 62), (23, 69.6), (18, 62), (11, 68), (9, 58), (3, 58), (10, 48)], veil, volume=1.2)
    c.blob([(10, 22), (14, 11), (25, 8), (36, 12), (39, 23), (35, 33), (25, 37), (14, 33)], veil)
    for x in (22, 33):
        c.ellipse(x, 21, 2.4, 3.6, dark, shade=False, edge=False)
        c.dots([(x - 1, 19), (x, 19)], WHITE)
    c.ellipse(17, 27, 2.2, 1.4, (244, 170, 196), shade=False, edge=False)
    c.ellipse(36, 27, 1.8, 1.4, (244, 170, 196), shade=False, edge=False)
    for side in (-1, 1):                                                  # baffetti arricciati
        c.line([(28, 28), (28 + side * 4, 29), (28 + side * 7, 26)], dark, 1.7)
    c.line([(25, 32), (28, 33), (31, 32)], dark)
    c.poly([(26, 39), (18, 35), (18, 43)], (206, 58, 92))
    c.poly([(26, 39), (34, 35), (34, 43)], (206, 58, 92))
    c.ellipse(26, 39, 2, 2, (206, 58, 92))
    for y in (47, 53):
        c.ellipse(26, y, 1.4, 1.4, GOLD, shade=False)
    c.limb([(13, 40), (7, 45), (12, 51)], (8, 5), veil)
    c.limb([(36, 40), (43, 38), (45, 31)], (8, 5), veil)
    c.rect(11, 9, 27, 3.4, dark, 1)                                       # cilindro
    c.poly([(15, 10), (13, -4), (35, -4), (33, 10)], dark)
    c.rect(14, 5, 20, 3.6, (206, 58, 92), edge=False)
    return c


def brace():
    c = Canvas(48, 72, margin=10)
    skin, shirt, apron, beard = (206, 128, 88), (150, 52, 48), (124, 82, 58), (246, 120, 36)
    legs(c, (76, 66, 84), (52, 42, 50))
    c.blob([(8, 42), (14, 34), (34, 34), (40, 42), (38, 55), (10, 55)], shirt)
    arm(c, [(11, 40), (4, 47), (8, 55)], skin, skin, width=9)
    c.poly([(16, 37), (32, 37), (35, 61), (13, 61)], apron)
    c.line([(14, 49), (34, 49)], mix(apron, INK, 0.5))
    c.rect(19, 51, 10, 6, mix(apron, WHITE, 0.15), 1)
    c.rect(26, 47, 3, 8, STEEL, 1)
    arm(c, [(36, 40), (43, 47), (39, 53)], skin, skin, width=9)
    c.rect(3.6, 49, 8, 4, apron, 1)
    c.rect(36, 48, 8, 4, apron, 1)
    head(c, skin)
    c.blob([(11, 24), (15, 28), (22, 27), (28, 29), (34, 27), (38, 24), (38, 33), (33, 42), (28, 39), (24, 46), (20, 40), (14, 41), (15, 35), (10, 33)], beard)
    c.blob([(17, 33), (24, 32), (32, 33), (28, 37), (24, 41), (20, 37)], (255, 206, 80), edge=False)
    c.line([(23, 30), (27, 31), (31, 30)], (120, 30, 30), 1.6)
    c.blob([(10, 19), (9, 8), (15, 11), (17, 0), (23, 7), (29, -3), (31, 7), (38, 3), (38, 18), (31, 13), (20, 13)], beard)
    c.blob([(17, 12), (18, 5), (23, 10), (28, 3), (30, 11)], (255, 206, 80), edge=False)
    c.line([(19, 17), (24, 17)], (150, 60, 24), 1.8)
    c.line([(30, 17), (35, 17)], (150, 60, 24), 1.8)
    return c


def celeste():
    c = Canvas(48, 72, margin=10)
    skin, jacket, leather = (250, 206, 170), (170, 104, 56), (126, 74, 44)
    legs(c, (222, 206, 176), (96, 60, 44))
    c.blob([(14, 38), (2, 34), (-4, 40), (0, 44), (-5, 49), (6, 48), (16, 44)], (236, 76, 84))      # sciarpa al vento
    torso(c, jacket)
    c.line([(24, 38), (24, 53)], GOLD, 1.4)
    c.rect(13, 50, 22, 3.4, leather, 1)
    c.rect(28, 41, 5, 4, mix(jacket, WHITE, 0.25), 1)
    arm(c, [(14, 40), (7, 46), (13, 51)], jacket, leather)
    c.blob([(11, 22), (8, 30), (9, 38), (14, 36), (15, 28)], (246, 196, 80))                 # capelli biondi
    head(c, skin, eye_color=(40, 90, 160), smile=(180, 50, 60))
    c.blob([(9, 23), (11, 11), (23, 5), (35, 9), (39, 19), (33, 16), (22, 15), (16, 19), (15, 30), (10, 30)], leather)
    c.blob([(17, 18), (22, 14), (28, 17), (22, 19)], (246, 196, 80))
    for x in (20, 32):                                                    # occhialoni sulla fronte
        c.ellipse(x, 11, 5.4, 4.8, STEEL)
        c.ellipse(x, 11, 3.6, 3, (126, 214, 246))
        c.dots([(x - 2, 9), (x - 1, 9)], WHITE)
    c.blob([(13, 34), (24, 38), (36, 33), (36, 39), (24, 43), (13, 40)], (236, 76, 84))
    arm(c, [(33, 41), (41, 40), (43, 31)], jacket, leather)
    c.limb([(43, 29), (43, 24)], 3, leather)                              # pollice in su
    return c


def gino():
    c = Canvas(48, 72, margin=10)
    skin, shirt, overall = (238, 176, 134), (204, 92, 60), (72, 88, 128)
    legs(c, overall, (74, 54, 48))
    torso(c, shirt)
    c.poly([(16, 42), (32, 42), (36, 55), (12, 55)], overall)
    c.limb([(16, 35), (18, 44)], 3, overall)
    c.limb([(32, 35), (30, 44)], 3, overall)
    c.ellipse(18, 44, 1.4, 1.4, GOLD, shade=False)
    c.ellipse(30, 44, 1.4, 1.4, GOLD, shade=False)
    arm(c, [(14, 40), (7, 46), (12, 53)], shirt, skin)
    arm(c, [(34, 40), (42, 45), (41, 52)], shirt, skin)
    c.limb([(41, 50), (41, 54)], 1.6, STEEL)                              # lanterna da minatore
    c.rect(37, 54, 9, 12, GOLD, 2)
    c.rect(39, 57, 5, 6, (255, 250, 190), shade=False)
    head(c, skin)
    c.ellipse(28, 25.6, 3.4, 2.8, mix(skin, (226, 90, 70), 0.4))
    c.blob([(14, 28), (20, 27), (28, 28), (35, 27), (40, 30), (35, 33), (32, 38), (24, 40), (17, 36)], (234, 232, 238))
    c.line([(24, 33), (28, 34), (32, 33)], (150, 60, 60), 1.4)
    c.line([(18, 18), (24, 17)], (234, 232, 238), 2)
    c.line([(30, 17), (36, 18)], (234, 232, 238), 2)
    c.blob([(10, 14), (13, 4), (24, 0), (35, 4), (39, 14), (24, 12)], (244, 190, 54))
    c.line([(8, 14), (24, 12), (41, 14)], (190, 126, 36), 2.4)
    c.ellipse(29, 6.6, 4, 4, STEEL)
    c.ellipse(29.6, 6.6, 2.5, 2.5, (255, 250, 196), shade=False)
    return c


def iride():
    c = Canvas(48, 72, margin=10)
    skin, dress, apron = (198, 134, 96), (118, 84, 186), (246, 240, 228)
    rainbow = [(228, 66, 86), (250, 168, 60), (96, 196, 110), (76, 150, 232)]
    for index, color in enumerate(rainbow):                               # capelli a ciocche colorate
        c.limb([(17 - index * 1.6, 14 + index * 2), (9 - index, 26 + index * 2), (6 + index * 2, 42 + index)], (8, 4), color)
    legs(c, (72, 62, 110), (228, 66, 86), spread=6)
    torso(c, dress, hem=60)
    c.poly([(18, 37), (31, 37), (34, 60), (15, 60)], apron)
    for x, y, color in ((21, 45, rainbow[0]), (28, 49, rainbow[3]), (22, 55, rainbow[2]), (29, 42, rainbow[1]), (30, 56, rainbow[0])):
        c.ellipse(x, y, 1.9, 1.7, color, shade=False, edge=False)
    arm(c, [(14, 40), (7, 46), (12, 52)], dress, skin)
    head(c, skin, smile=(150, 40, 60))
    c.blob([(12, 20), (14, 11), (26, 10), (35, 13), (28, 16), (20, 18), (15, 24)], rainbow[0])
    c.blob([(6, 11), (12, 2), (26, 0), (38, 5), (38, 12), (24, 11), (12, 15)], (54, 60, 110))     # basco
    c.limb([(23, 1), (22, -3)], 2, (54, 60, 110))
    c.ellipse(34.4, 28, 1.8, 1.3, rainbow[3], shade=False, edge=False)     # sbaffo di vernice
    arm(c, [(33, 40), (41, 40), (43, 32)], dress, skin)
    c.limb([(43, 36), (43, 18)], 2, (196, 142, 80))                       # pennello
    c.rect(41.4, 15, 3.4, 4, STEEL)
    c.blob([(41, 15), (41, 10), (43.4, 5), (46, 10), (45.6, 15)], rainbow[1])
    return c


def tobia():
    c = Canvas(48, 72, margin=10)
    skin, shirt, overall, hair = (252, 210, 176), (244, 196, 70), (44, 136, 140), (190, 108, 56)
    legs(c, overall, (92, 66, 56))
    torso(c, shirt)
    c.poly([(16, 41), (32, 41), (36, 55), (12, 55)], overall)
    c.limb([(16, 35), (18, 42)], 3, overall)
    c.limb([(32, 35), (30, 42)], 3, overall)
    c.rect(20, 43, 9, 6, mix(overall, WHITE, 0.2), 1)
    c.rect(12, 52, 24, 3.4, (140, 88, 50), 1)
    arm(c, [(14, 40), (6, 45), (8, 53)], shirt, skin)
    c.limb([(8, 48), (8, 60)], 2.4, (200, 150, 90))                       # sturalavandini
    c.blob([(2, 68), (3, 62), (8, 59), (13, 62), (14, 68)], (206, 64, 60))
    head(c, skin, smile=(170, 70, 60))
    for x, y in ((12, 17), (13, 12), (19, 10), (26, 10), (32, 11), (36, 15), (11, 22)):          # ricci
        c.ellipse(x, y, 4, 3.8, hair)
    c.blob([(10, 10), (14, 1), (25, -1), (35, 3), (37, 11), (24, 8)], overall)                      # berretto girato
    c.blob([(12, 9), (4, 9), (1, 13), (10, 14)], mix(overall, INK, 0.25))
    c.ellipse(27, 4, 3, 2.8, WHITE)
    c.blob([(27, 2), (28.6, 5), (27, 6), (25.6, 5)], (72, 160, 236), shade=False, edge=False)
    c.dots([(19, 25), (21, 26), (32, 25), (34, 25)], (214, 130, 90))      # lentiggini
    arm(c, [(34, 40), (42, 42), (43, 34)], shirt, skin)
    for x in (41, 43.4, 45.8):                                            # saluta con la mano
        c.limb([(x, 34), (x + (x - 43) * 0.5, 28.6)], 2.2, skin)
    return c


def marina():
    c = Canvas(48, 72, margin=10)
    skin, suit, brass = (236, 178, 142), (196, 122, 62), (232, 176, 62)
    legs(c, suit, (92, 96, 120))
    c.rect(11, 66, 14, 4, (92, 96, 120), 1)
    c.rect(25, 66, 14, 4, (92, 96, 120), 1)
    torso(c, suit)
    c.rect(12, 49, 24, 4, (110, 70, 50), 1)
    c.rect(21, 48, 6, 6, STEEL, 1)
    arm(c, [(14, 41), (6, 46), (11, 53)], suit, (226, 220, 210))
    arm(c, [(34, 41), (42, 42), (43, 34)], suit, (226, 220, 210))
    c.limb([(16, 4), (3, 4), (0, 22), (4, 40)], 3.4, (96, 110, 140))      # tubo dell'aria
    c.blob([(10, 40), (14, 34), (34, 34), (38, 40), (32, 44), (16, 44)], brass)
    for x in (15, 24, 33):
        c.ellipse(x, 40, 1.3, 1.3, (130, 84, 40), shade=False)
    c.ellipse(24, 20, 18, 17, brass)
    c.ellipse(26.5, 21, 13, 12, mix(brass, INK, 0.35))
    glass = c.ellipse(26.5, 21, 11, 10.2, skin, grain=0.02)
    c.blob([(15, 22), (15, 10), (27, 9), (38, 13), (33, 16), (25, 14), (19, 19), (18, 28)], (120, 54, 60), inside=glass)     # frangia
    for x in (24, 32):
        c.ellipse(x, 20.6, 1.7, 2.6, INK, shade=False, edge=False)
        c.dots([(x, 19)], WHITE)
    c.line([(25, 26), (28, 28), (31, 26)], (160, 50, 60), 1.3)
    c.line([(34, 13), (36, 17)], WHITE, 1.6)
    c.ellipse(7, 20, 3, 4, STEEL)
    c.ellipse(24, 3, 4, 2.6, STEEL)
    for x, y, r in ((44, 12, 2.4), (41, 5, 1.7), (46, 1, 1.3)):
        c.ellipse(x, y, r, r, (170, 226, 250))
    return c


def amina():
    c = Canvas(48, 72, margin=10)
    skin, shirt, scarf, hat = (156, 98, 66), (226, 204, 156), (46, 150, 150), (180, 128, 74)
    legs(c, (146, 116, 80), (96, 60, 44))
    torso(c, shirt)
    c.line([(24, 38), (24, 52)], mix(shirt, INK, 0.4))
    c.rect(15, 42, 6, 5, mix(shirt, INK, 0.12), 1)
    c.rect(27, 42, 6, 5, mix(shirt, INK, 0.12), 1)
    c.rect(12, 51, 24, 3.6, (110, 66, 44), 1)
    c.rect(22, 50.4, 5, 5, GOLD, 1)
    c.limb([(33, 35), (15, 54)], 2.6, (110, 66, 44))                      # tracolla
    c.rect(7, 50, 11, 10, (150, 94, 54), 2)
    c.line([(8, 54), (17, 54)], (90, 54, 40))
    arm(c, [(14, 40), (7, 44), (9, 50)], shirt, skin)
    c.blob([(12, 18), (7, 28), (8, 40), (12, 44), (15, 34), (16, 24)], (44, 32, 48))               # treccia
    head(c, skin, smile=(110, 30, 40))
    c.blob([(11, 24), (13, 12), (24, 9), (36, 13), (36, 17), (24, 15), (17, 18), (15, 27)], (44, 32, 48))
    c.blob([(14, 32), (24, 37), (35, 32), (36, 38), (30, 40), (32, 46), (26, 42), (13, 38)], scarf)
    c.blob([(2, 13), (13, 9), (24, 8), (36, 9), (46, 13), (36, 16), (24, 15), (11, 16)], hat)
    c.blob([(12, 11), (14, 1), (21, -1), (25, 1), (30, -1), (35, 2), (36, 11), (24, 13)], hat)
    c.line([(12, 9), (24, 11), (36, 9)], scarf, 2.4)
    arm(c, [(34, 40), (41, 44), (40, 50)], shirt, skin)
    c.limb([(41, 48), (41, 40)], 2.2, (150, 94, 54))                      # pennellino da scavo
    c.poly([(38, 40), (44, 40), (45, 34), (37, 34)], (244, 236, 210))
    return c


def zoe():
    c = Canvas(48, 72, margin=10)
    skin, dress, apron, hair = (250, 210, 180), (250, 246, 240), (246, 132, 172), (226, 110, 62)
    legs(c, (120, 200, 200), (216, 60, 96), spread=6)
    for x, y in ((9, 24), (8, 31), (10, 37)):                             # coda di capelli rossi
        c.ellipse(x, y, 5, 5, hair)
    torso(c, dress, hem=57)
    c.poly([(17, 39), (32, 39), (36, 58), (13, 58)], apron)
    c.line([(14, 56), (19, 58), (24, 56), (29, 58), (35, 56)], WHITE, 1.6)
    c.ellipse(22, 48, 2, 2, (216, 44, 60), shade=False)
    c.ellipse(27, 48, 2, 2, (216, 44, 60), shade=False)
    c.line([(22, 46), (25, 43), (27, 46)], (70, 140, 70))
    arm(c, [(14, 40), (7, 46), (12, 52)], dress, skin)
    head(c, skin, eye_color=(60, 120, 80), smile=(200, 50, 70))
    c.blob([(11, 24), (12, 13), (24, 9), (36, 13), (37, 19), (29, 16), (20, 18), (15, 27)], hair)
    for x, y, r in ((13, 1, 7), (24, -1, 7.4), (35, 1, 6.6)):              # cappello da pasticciera
        c.ellipse(x, y, r, r * 0.86, WHITE)
    c.poly([(12, 1), (36, 1), (35, 12), (24, 10), (13, 12)], WHITE)
    c.line([(13, 10), (24, 8), (35, 10)], apron, 2)
    arm(c, [(34, 40), (41, 43), (42, 35)], dress, skin)
    c.limb([(42, 37), (42, 28)], 2.4, (176, 118, 66))                     # frusta con la crema
    c.blob([(42, 28), (37, 22), (38, 14), (42, 11), (46, 14), (47, 22)], STEEL, volume=0.5)
    c.blob([(38, 18), (42, 9), (46, 18), (42, 21)], (255, 236, 190))
    return c


def stella():
    c = Canvas(48, 72, margin=10)
    skin, suit, trim = (128, 80, 60), (236, 238, 246), (240, 120, 60)
    c.rect(8, 34, 10, 20, (150, 160, 186), 3)                             # zaino
    legs(c, suit, trim)
    torso(c, suit)
    c.rect(17, 42, 14, 7, (96, 108, 150), 1)
    c.dots([(19, 44), (20, 44)], (250, 80, 90))
    c.dots([(23, 44), (24, 44)], GOLD)
    c.line([(20, 47), (28, 47)], CYAN)
    c.rect(13, 51, 22, 3, trim, 1)
    arm(c, [(14, 40), (6, 45), (10, 52)], suit, trim)
    arm(c, [(34, 40), (42, 42), (43, 33)], suit, trim)
    c.line([(38, 38), (42, 43)], trim, 1.8)
    c.line([(5, 44), (10, 47)], trim, 1.8)
    c.ellipse(24, 37, 11, 3.4, (150, 160, 186))
    c.ellipse(24, 19, 19, 18, (214, 232, 246))                            # casco: bordo, poi interno
    inside = c.ellipse(24, 19, 17, 16, (46, 56, 104), light=0.1)
    for x, y in ((13, 14), (17, 8), (24, 6), (31, 8), (36, 14), (12, 21), (37, 21)):
        c.ellipse(x, y, 5.4, 5, (58, 36, 52), inside=inside, edge=False)
    c.blob([(14, 20), (17, 13), (25, 11), (33, 13), (36, 21), (32, 30), (25, 33), (17, 30)], skin, grain=0.02)
    for x in (22, 31):
        c.ellipse(x, 21, 1.9, 2.8, INK, shade=False, edge=False)
        c.dots([(x, 19)], WHITE)
    c.blob([(22, 27), (27, 28), (32, 27), (27, 31)], WHITE, shade=False)
    c.dots([(18, 25), (17, 25), (34, 25)], (206, 110, 90))
    c.line([(9, 15), (12, 9), (17, 5)], WHITE, 2)
    c.line([(38, 27), (35, 31)], WHITE, 1.4)
    c.limb([(24, 2), (24, -3)], 1.6, STEEL)
    c.ellipse(24, -4, 2, 1.8, (250, 80, 90))
    return c


def bit():
    c = Canvas(48, 72, margin=10)
    shell, joint, screen = (232, 240, 246), (86, 104, 146), (22, 36, 70)
    for x in (17, 30):
        c.limb([(x, 50), (x, 64)], 5, joint)
        c.blob([(x - 5, 70), (x - 4, 63), (x + 2, 61), (x + 7, 65), (x + 7, 70)], (60, 196, 186))
    c.limb([(14, 40), (7, 45), (10, 51)], 4.4, joint)
    c.ellipse(10, 52, 4, 4, (60, 196, 186))
    c.blob([(12, 40), (17, 34), (31, 34), (36, 40), (34, 52), (24, 56), (14, 52)], shell)
    c.rect(18, 39, 13, 10, screen, 2)
    c.blob([(24.5, 48), (20, 43.6), (21.6, 41), (24.5, 42.6), (27.4, 41), (29, 43.6)], (250, 86, 130), shade=False, edge=False)
    c.limb([(34, 40), (42, 41), (43, 34)], 4.4, joint)
    c.ellipse(43, 32, 4, 4, (60, 196, 186))
    c.limb([(41, 30), (40, 26)], 2.2, (60, 196, 186))
    c.limb([(45, 30), (46, 26)], 2.2, (60, 196, 186))
    c.rect(20, 29, 8, 6, joint, 1)
    c.limb([(12, 10), (9, 2)], 2, joint)
    c.limb([(36, 10), (39, 2)], 2, joint)
    c.ellipse(9, 1, 2.6, 2.6, CYAN)
    c.ellipse(39, 1, 2.6, 2.6, CYAN)
    c.ellipse(6, 20, 4, 5, joint)
    c.ellipse(42, 20, 4, 5, joint)
    c.blob([(6, 20), (9, 9), (24, 5), (39, 9), (42, 20), (38, 30), (24, 33), (10, 30)], shell)
    c.blob([(11, 20), (13, 13), (25, 11), (37, 13), (39, 20), (36, 27), (25, 29), (13, 27)], screen)
    for x in (20, 32):                                                    # occhi sorridenti
        c.line([(x - 3, 20), (x - 1, 17), (x + 1, 17), (x + 3, 20)], CYAN, 1.8)
    c.line([(23, 23), (26, 25), (29, 23)], CYAN, 1.4)
    c.dots([(16, 23), (17, 23), (35, 23), (36, 23)], (250, 130, 170))
    c.line([(15, 14), (20, 12)], (90, 110, 150))
    return c


def lina():
    c = Canvas(48, 72, margin=10)
    skin, shirt, overall, hair = (244, 196, 158), (250, 206, 84), (226, 92, 88), (84, 56, 62)
    legs(c, overall, (70, 120, 200), spread=6)
    torso(c, shirt)
    c.poly([(15, 41), (33, 41), (36, 56), (12, 56)], overall)
    c.limb([(16, 35), (18, 43)], 3, overall)
    c.limb([(32, 35), (30, 43)], 3, overall)
    for x, color in ((18, (90, 190, 110)), (30, (80, 150, 230))):         # bottoni spaiati
        c.ellipse(x, 44, 1.9, 1.9, color)
    c.rect(18, 48, 12, 7, mix(overall, WHITE, 0.2), 1)
    c.rect(20, 44, 2.4, 6, STEEL)                                         # cacciavite in tasca
    for x in (8, 40):                                                     # codini
        c.ellipse(x, 18, 5.4, 7, hair)
        c.ellipse(x, 12, 2.6, 2.4, (80, 150, 230))
    head(c, skin, smile=(180, 50, 60))
    c.blob([(11, 23), (12, 12), (24, 7), (35, 11), (38, 21), (32, 16), (25, 14), (17, 17), (14, 26)], hair)
    c.limb([(12, 11), (24, 7), (36, 11)], 4, (90, 190, 170))
    for x in (20, 30):                                                    # lenti d'ingrandimento sulla fronte
        c.ellipse(x, 8, 4.4, 4, GOLD)
        c.ellipse(x, 8, 2.6, 2.4, (170, 230, 250), shade=False)
    arm(c, [(14, 40), (7, 46), (11, 52)], shirt, skin)
    arm(c, [(34, 40), (41, 44), (43, 40)], shirt, skin)
    c.ellipse(43, 30, 5.4, 5, (186, 124, 76))                             # orsetto appena riparato
    for x in (39, 47):
        c.ellipse(x, 25.6, 2.2, 2, (186, 124, 76))
    c.ellipse(43, 37, 4.6, 4, (186, 124, 76))
    c.dots([(42, 29), (45, 29)], INK)
    c.ellipse(44, 32, 2, 1.4, (238, 204, 156), shade=False, edge=False)
    return c


def oreste():
    c = Canvas(48, 72, margin=10)
    skin, shirt, vest, hair = (238, 190, 154), (238, 232, 220), (112, 76, 62), (222, 222, 232)
    legs(c, (74, 78, 104), (64, 46, 46))
    torso(c, shirt)
    c.poly([(13, 36), (20, 34), (24, 45), (28, 34), (35, 36), (36, 55), (12, 55)], vest)
    c.line([(24, 45), (24, 54)], mix(vest, INK, 0.5))
    c.line([(26, 48), (31, 52), (35, 47)], GOLD, 1.4)
    gear(c, 18, 48, 4, GOLD, 7)
    arm(c, [(14, 40), (6, 45), (10, 52)], shirt, skin)
    c.rect(3, 45, 7, 3, vest, 1)
    head(c, skin)
    for x, y in ((9, 18), (10, 24), (39, 19)):                            # capelli bianchi ai lati
        c.ellipse(x, y, 4, 4.6, hair)
    c.ellipse(32, 21, 5.4, 5.4, GOLD)                                     # monocolo da orologiaio
    c.ellipse(32, 21, 3.8, 3.8, (214, 244, 250), shade=False)
    c.ellipse(32.4, 21.4, 1.8, 2.6, INK, shade=False, edge=False)
    c.line([(36, 24), (38, 32), (35, 38)], GOLD)
    c.line([(18, 17), (24, 17)], hair, 2)
    c.line([(28, 14), (35, 14)], hair, 2)
    c.limb([(27, 28), (20, 31), (14, 27)], (5, 1.6), hair)
    c.limb([(27, 28), (33, 31), (39, 27)], (5, 1.6), hair)
    c.blob([(12, 9), (18, 5), (30, 5), (37, 9), (24, 12)], (70, 104, 96))    # visiera da banco
    c.blob([(20, 9), (32, 8), (43, 12), (36, 14), (24, 12)], mix((70, 104, 96), WHITE, 0.2))
    arm(c, [(34, 40), (42, 43), (43, 37)], shirt, skin)
    c.ellipse(43, 29, 6, 6, GOLD)
    c.ellipse(43, 29, 4.2, 4.2, WHITE, shade=False)
    c.line([(43, 29), (43, 26)], INK)
    c.line([(43, 29), (45, 30)], INK)
    c.rect(41.6, 21, 3, 3, GOLD, 1)
    return c


def nina():
    c = Canvas(48, 72, margin=10)
    skin, leotard, tutu, hair = (176, 112, 78), (232, 76, 132), (250, 214, 232), (62, 40, 66)
    c.limb([(-4, 47), (52, 41)], 2.4, (206, 154, 90))                     # asta per l'equilibrio
    c.ellipse(-4, 47, 2.6, 2.6, (232, 76, 132))
    c.ellipse(52, 41, 2.6, 2.6, (232, 76, 132))
    for x in (18, 29):
        c.limb([(x, 52), (x, 64)], 6, (250, 236, 240))
        c.blob([(x - 4, 64), (x + 2, 63), (x + 7, 67), (x + 6, GROUND), (x - 4, GROUND)], leotard)
        c.line([(x - 3, 61), (x + 3, 58)], leotard)
    c.blob([(16, 38), (20, 34), (28, 34), (33, 38), (31, 53), (17, 53)], leotard)
    c.poly([(24, 40), (25.4, 43), (29, 43), (26, 45), (27, 49), (24, 47), (21, 49), (22, 45), (19, 43), (22.6, 43)], GOLD, shade=False)
    c.blob([(15, 50), (24, 48), (34, 50), (42, 57), (36, 60), (30, 58), (24, 61), (18, 58), (12, 60), (6, 57)], tutu)
    c.line([(12, 56), (18, 54), (24, 56), (30, 54), (37, 56)], leotard)
    arm(c, [(16, 39), (9, 42), (8, 45)], skin, skin, width=5)
    arm(c, [(32, 39), (39, 40), (40, 42)], skin, skin, width=5)
    c.ellipse(22, 3, 7, 6, hair)
    head(c, skin, smile=(190, 40, 80))
    c.blob([(11, 24), (12, 12), (24, 7), (36, 12), (38, 21), (32, 15), (23, 13), (16, 18), (14, 26)], hair)
    c.poly([(17, 8), (15, 0), (21, 4), (25, -3), (29, 4), (35, 0), (33, 8)], GOLD)
    c.ellipse(25, 4, 1.7, 1.7, leotard, shade=False)
    c.dots([(18, 19), (35, 19)], leotard)
    return c


def ada():
    c = Canvas(48, 72, margin=10)
    skin, coat, skirt, hair = (252, 214, 186), (70, 124, 112), (92, 60, 98), (150, 72, 52)
    c.blob([(8, 24), (4, 38), (8, 50), (18, 46), (18, 28)], hair)         # capelli lunghi
    for x in (19, 28):
        c.blob([(x - 4, 65), (x + 2, 64), (x + 7, 67), (x + 6, GROUND), (x - 4, GROUND)], (70, 46, 52))
    c.poly([(15, 48), (33, 48), (39, 66), (9, 66)], skirt)
    for x in (18, 24, 30):
        c.line([(x, 53), (24 + (x - 24) * 1.5, 65)], mix(skirt, INK, 0.4))
    torso(c, coat, hem=53)
    c.poly([(18, 34), (31, 34), (25, 46)], (250, 244, 230))
    c.poly([(25, 38), (19, 35), (19, 41)], (196, 60, 80))
    c.poly([(25, 38), (31, 35), (31, 41)], (196, 60, 80))
    head(c, skin, eye_color=(56, 92, 84), smile=(190, 60, 70))
    c.blob([(9, 28), (11, 12), (23, 6), (35, 10), (39, 20), (30, 15), (24, 13), (17, 18), (15, 28), (12, 36)], hair)
    for x in (22, 32):                                                    # occhiali tondi
        c.fill(c.ring_mask(x, 22, 4.8, 3.8), (60, 44, 70), shade=False, edge=False)
    c.line([(26, 21), (28, 21)], (60, 44, 70))
    c.limb([(36, 14), (44, 6)], 1.8, (232, 236, 246))                     # penna infilata fra i capelli
    c.blob([(38, 12), (40, 3), (47, -2), (46, 7)], (110, 170, 230))
    arm(c, [(14, 40), (8, 46), (15, 50)], coat, skin)
    arm(c, [(34, 40), (40, 47), (34, 51)], coat, skin)
    c.poly([(14, 45), (25, 48), (36, 44), (36, 55), (25, 59), (14, 56)], (176, 60, 70))    # quaderno aperto
    c.poly([(16, 45), (25, 48), (34, 44), (34, 53), (25, 56), (16, 54)], (252, 244, 220))
    c.line([(25, 48), (25, 56)], (150, 120, 110))
    for y in (49, 52):
        c.line([(18, y - 1), (22, y)], (120, 110, 140))
        c.line([(28, y), (32, y - 1.6)], (120, 110, 140))
    return c


# Le chiavi sono gli id dei personaggi in src/data/worlds.js.
SPRITES = {f"npc-{npc_id}": draw for npc_id, draw in {
    "pina": pina, "ettore": ettore, "brace": brace, "celeste": celeste, "gino": gino, "iride": iride,
    "tubo": tobia, "marina": marina, "amina": amina, "zoe": zoe, "stella": stella, "bit": bit,
    "lina": lina, "oreste": oreste, "nina": nina, "ada": ada,
}.items()}
