"""Boss dei mondi 1-6.

Ogni funzione disegna le due pose: `attack` cambia arti, bocca e occhi e aggiunge l'effetto del colpo.
I piedi restano sempre alla riga GROUND, cosi' passando da una posa all'altra il boss non sobbalza.
"""
import math

from .canvas import INK, WHITE, Canvas, mix

GROUND = 120
GOLD = (240, 186, 56)
STEEL = (150, 162, 184)
FIRE = ((226, 62, 30), (250, 140, 34), (255, 220, 90))
EVIL_EYE = (255, 226, 90)


def fire_plume(c, path, width):
    """Fiammata lungo `path` (dalla bocca alla punta) che si allarga e finisce in lingue di fuoco."""
    end_x, end_y = path[-1]
    before_x, before_y = path[-2]
    heading = math.atan2(end_y - before_y, end_x - before_x)
    for color, size in zip(FIRE, (1, 0.68, 0.36)):
        c.limb(path, (width * 0.3 * size, width * size), color, edge=size == 1)
        for spread, reach in ((-1.25, 0.95), (-0.7, 1.15), (-0.15, 1.3), (0.4, 1.1), (1.0, 0.95)):
            a = heading + spread
            tip = (end_x + math.cos(a) * width * reach * size, end_y + math.sin(a) * width * reach * size)
            c.limb([(end_x, end_y), tip], (width * 0.55 * size, 1.5), color, edge=False)


def sparkle(c, x, y, color=(255, 232, 110), size=5):
    core = size * 0.28
    c.poly([(x, y - size), (x + core, y - core), (x + size, y), (x + core, y + core),
            (x, y + size), (x - core, y + core), (x - size, y), (x - core, y - core)], color, shade=False)


def bolt(c, x, y, size, color=(255, 226, 80)):
    c.poly([(x + size * 0.3, y), (x - size * 0.3, y + size * 0.5), (x, y + size * 0.5), (x - size * 0.2, y + size),
            (x + size * 0.5, y + size * 0.35), (x + size * 0.15, y + size * 0.35), (x + size * 0.55, y)], color)


def mortarboard(c, x, y, size, color=(44, 44, 78)):
    """Tocco da laureato visto di tre quarti, col fiocco d'oro."""
    c.poly([(x - size * 0.55, y), (x + size * 0.55, y), (x + size * 0.5, y + size * 0.42), (x, y + size * 0.55), (x - size * 0.5, y + size * 0.42)], mix(color, INK, 0.3))
    c.poly([(x - size, y - size * 0.1), (x, y - size * 0.45), (x + size, y - size * 0.1), (x, y + size * 0.28)], color)
    c.line([(x, y - size * 0.1), (x + size * 0.62, y), (x + size * 0.7, y + size * 0.5)], GOLD, 1.8)
    c.ellipse(x + size * 0.7, y + size * 0.6, size * 0.09, size * 0.18, GOLD)
    c.ellipse(x, y - size * 0.1, 2, 1.4, GOLD)


def owl(attack):
    """Professor Gufo: toga, occhiali tondi e registro."""
    c = Canvas(136, 124)
    plume, cream, gown = (138, 92, 58), (236, 208, 160), (52, 52, 104)
    if attack:                                                            # ali spalancate
        for side in (-1, 1):
            x = lambda distance: 68 + side * distance
            for index, (tip_x, tip_y) in enumerate(((52, 6), (62, 20), (65, 36), (60, 52), (50, 66))):
                c.limb([(x(22), 58 + index * 3), (x(44), 30 + index * 9), (x(tip_x), tip_y)], (14, 6), mix(plume, INK, index % 2 * 0.2))
            wing = c.blob([(x(16), 54), (x(30), 32), (x(46), 24), (x(48), 40), (x(40), 60), (x(22), 76)], plume)
            c.scales(wing, mix(plume, INK, 0.5), 6)
    for x in (54, 82):
        c.limb([(x, 104), (x, 114)], 6, GOLD)
        for toe in (-7, 0, 7):
            c.limb([(x, 114), (x + toe, 118)], (5, 3), GOLD)
    body = c.blob([(34, 74), (42, 50), (68, 42), (94, 50), (102, 74), (96, 98), (82, 110), (54, 110), (40, 98)], plume)
    c.scales(body, mix(plume, INK, 0.5), 6)
    chest = c.blob([(48, 70), (68, 60), (88, 70), (88, 92), (68, 108), (48, 92)], cream)
    c.scales(chest, mix(cream, plume, 0.75), 6)
    c.blob([(34, 72), (44, 52), (56, 62), (52, 84), (52, 109), (38, 104), (32, 90)], gown)                 # toga aperta
    c.blob([(102, 72), (92, 52), (80, 62), (84, 84), (84, 109), (98, 104), (104, 90)], gown)
    c.line([(56, 62), (52, 84), (52, 108)], GOLD, 1.8)
    c.line([(80, 62), (84, 84), (84, 108)], GOLD, 1.8)
    c.poly([(68, 64), (58, 60), (58, 70)], (206, 52, 60))
    c.poly([(68, 64), (78, 60), (78, 70)], (206, 52, 60))
    c.ellipse(68, 65, 3, 3, (206, 52, 60))
    if not attack:                                                        # ali raccolte sul registro
        c.rect(52, 80, 34, 24, (164, 44, 54), 1)
        c.rect(55, 83, 28, 18, (190, 64, 66), 1)
        c.line([(60, 88), (78, 88)], GOLD, 1.8)
        c.line([(64, 94), (74, 94)], GOLD, 1.4)
        for side in (-1, 1):
            x = lambda distance: 68 + side * distance
            wing = c.blob([(x(32), 62), (x(42), 76), (x(38), 96), (x(22), 102), (x(10), 96), (x(24), 88)], plume)
            c.scales(wing, mix(plume, INK, 0.5), 6)
    c.poly([(36, 34), (28, 10), (52, 20)], plume)
    c.poly([(100, 34), (108, 10), (84, 20)], plume)
    c.blob([(32, 40), (40, 22), (68, 16), (96, 22), (104, 40), (96, 58), (68, 64), (40, 58)], plume, grain=0.16)
    c.ellipse(53, 41, 17, 16, cream, grain=0.12)
    c.ellipse(84, 41, 17, 16, cream, grain=0.12)
    eye_white = EVIL_EYE if attack else WHITE
    for x in (54, 84):
        c.ellipse(x, 40, 13.6, 13.6, GOLD)
        c.ellipse(x, 40, 11.4, 11.4, eye_white, shade=False)
        pupil = 4 if attack else 6
        c.ellipse(x + 3, 41, pupil, pupil + 1, INK, shade=False, edge=False)
        c.ellipse(x + 1, 37, 2, 2.2, WHITE, shade=False, edge=False)
    c.limb([(66, 38), (71, 38)], 3, GOLD)
    drop = 6 if attack else 0
    c.limb([(38, 22 + drop / 3), (62, 30 + drop)], (9, 5), mix(plume, INK, 0.4))
    c.limb([(100, 22 + drop / 3), (75, 30 + drop)], (9, 5), mix(plume, INK, 0.4))
    if attack:
        c.poly([(61, 48), (77, 48), (69, 70)], (110, 24, 40), shade=False)
        c.poly([(64, 62), (74, 62), (69, 72)], GOLD)
        c.ellipse(69, 60, 3, 4, (236, 104, 120), shade=False, edge=False)
    c.blob([(61, 47), (69, 42), (77, 47), (72, 53), (69, 60), (66, 53)], GOLD)
    mortarboard(c, 68, 16, 29)
    return c


def count(attack):
    """Conte Fuoricorso: vampiro in frac col libretto universitario."""
    c = Canvas(132, 124)
    cape, lining, skin, suit = (52, 40, 82), (184, 34, 58), (190, 208, 196), (40, 40, 64)
    if attack:
        for side in (-1, 1):
            x = lambda distance: 66 + side * distance
            wing = c.poly([(x(8), 46), (x(34), 26), (x(62), 14), (x(64), 60), (x(58), 104), (x(47), 88), (x(36), 110), (x(24), 94), (x(8), 112)], lining)
            for end in ((60, 100), (36, 106)):
                c.line([(x(20), 44), (x((end[0] + 20) / 2 + 5), 62), (x(end[0]), end[1])], mix(lining, INK, 0.5), 1.6, inside=wing)
            c.limb([(x(8), 46), (x(34), 26), (x(62), 14)], 5, cape)
            c.limb([(x(62), 14), (x(64), 60), (x(58), 104)], 4, cape)
    else:
        c.poly([(46, 46), (30, 60), (24, 114), (36, 119), (66, 112), (96, 119), (108, 114), (102, 60), (86, 46)], cape)
        c.poly([(52, 50), (42, 66), (40, 112), (66, 108), (92, 112), (90, 66), (80, 50)], lining)
    for x in (56, 76):
        c.limb([(x, 90), (x, 112)], 11, suit)
        c.ellipse(x + 3, 117, 9, 3.6, (30, 28, 44))
        c.line([(x, 115), (x + 5, 114)], (130, 130, 170))
    c.blob([(46, 56), (56, 48), (76, 48), (87, 56), (84, 82), (82, 98), (50, 98), (48, 82)], suit)
    c.poly([(58, 48), (76, 48), (70, 84), (63, 84)], (240, 236, 230))
    c.poly([(66, 54), (57, 50), (57, 59)], lining)
    c.poly([(66, 54), (75, 50), (75, 59)], lining)
    for y in (64, 71, 78):
        c.ellipse(67, y, 1.3, 1.3, GOLD, shade=False)
    if attack:
        for side in (-1, 1):
            x = lambda distance: 66 + side * distance
            c.limb([(x(18), 56), (x(34), 52), (x(46), 38)], (11, 8), suit)
            c.ellipse(x(47), 35, 4.6, 4.6, WHITE)
            for dx, dy in ((-7, -7), (-2, -11), (4, -10), (8, -4)):
                c.limb([(x(48), 32), (x(48 + dx), 32 + dy)], (4.6, 2), skin)
                c.dots([(x(48 + dx), 31 + dy), (x(48 + dx), 30 + dy)], lining)
    else:
        c.limb([(47, 58), (38, 74), (48, 84)], (11, 8), suit)
        c.limb([(85, 58), (96, 72), (88, 82)], (11, 8), suit)
        c.rect(74, 70, 21, 27, (44, 104, 82), 1)                          # libretto mai completato
        c.rect(77, 74, 15, 6, GOLD, 1)
        c.line([(79, 85), (90, 85)], GOLD)
        c.line([(79, 89), (87, 89)], GOLD)
        c.ellipse(87, 84, 5, 4.6, skin)
        c.ellipse(50, 85, 5, 4.6, skin)
    c.poly([(66, 54), (42, 52), (32, 26), (50, 38)], cape)                # colletto alto
    c.poly([(66, 54), (90, 52), (102, 26), (82, 38)], cape)
    c.poly([(60, 52), (45, 48), (38, 33), (51, 41)], lining, edge=False)
    c.poly([(72, 52), (87, 48), (95, 33), (81, 41)], lining, edge=False)
    c.poly([(48, 28), (34, 16), (46, 38)], skin)
    c.poly([(85, 28), (99, 16), (88, 38)], skin)
    c.blob([(45, 22), (52, 9), (68, 5), (83, 10), (89, 24), (85, 40), (70, 51), (54, 44), (47, 34)], skin)
    c.blob([(43, 26), (44, 9), (58, 0), (76, 0), (90, 9), (90, 26), (85, 17), (76, 13), (69, 24), (60, 13), (50, 17)], (34, 30, 54))
    c.line([(52, 6), (64, 3)], (110, 104, 160), 1.6)
    white = EVIL_EYE if attack else WHITE
    c.eye(60, 27, 6, color=lining, white=white, angry=True)
    c.eye(78, 27, 5.8, color=lining, white=white, angry=True)
    c.poly([(68, 27), (73, 35), (67, 35)], mix(skin, (90, 90, 130), 0.3), edge=False)
    if attack:
        c.blob([(56, 38), (68, 37), (81, 37), (77, 47), (68, 50), (60, 47)], (96, 16, 40), shade=False)
        c.ellipse(69, 46, 5, 2.4, (230, 90, 110), shade=False, edge=False)
        for x in (60, 75):
            c.poly([(x - 1, 37.4), (x + 4, 37.4), (x + 1.6, 45)], WHITE, shade=False, edge=False)
    else:
        c.line([(58, 38), (68, 42), (81, 37)], INK, 1.8)
        c.poly([(61, 40), (65, 41), (63, 46)], WHITE, shade=False, edge=False)
        c.poly([(74, 41), (78, 40), (76, 46)], WHITE, shade=False, edge=False)
    return c


def dragon(attack):
    """Drago Burocrate: cravatta, occhialini e un timbro enorme."""
    c = Canvas(140, 124, margin=28)
    scale, belly, wing_color = (190, 54, 48), (246, 200, 116), (122, 34, 62)
    c.limb([(34, 100), (12, 104), (4, 88), (12, 76)], (20, 4), scale)     # coda
    c.poly([(12, 80), (4, 62), (20, 70)], GOLD)
    lift = 0 if attack else 14
    c.poly([(50, 58), (38, 24 + lift), (20, 6 + lift), (24, 24 + lift), (8, 26 + lift), (18, 40 + lift), (8, 52 + lift), (24, 56 + lift), (24, 68 + lift), (46, 76)], wing_color)
    for end in ((20, 6), (8, 26), (8, 52)):
        c.line([(48, 60), (34, 36 + lift), (end[0], end[1] + lift)], scale, 2.6)
    for x in (44, 80):
        c.ellipse(x, 106, 16, 12, scale)
        c.ellipse(x + 6, 116, 14, 4.6, scale)
        for k in (0, 6, 12):
            c.poly([(x + 5 + k, 114), (x + 9 + k, 114), (x + 9 + k, 120)], WHITE)
    body = c.blob([(34, 90), (38, 64), (54, 48), (74, 48), (88, 64), (92, 90), (82, 112), (46, 112)], scale)
    c.scales(body, mix(scale, INK, 0.45), 6)
    front = c.blob([(50, 88), (54, 62), (72, 56), (84, 70), (86, 92), (76, 110), (56, 110)], belly)
    for y in range(66, 110, 7):
        c.line([(48, y), (68, y + 3), (90, y)], mix(belly, scale, 0.55), 1.4, inside=front)
    c.poly([(68, 58), (75, 58), (78, 84), (72, 91), (66, 84)], (50, 76, 150))
    c.line([(68, 68), (76, 72)], (130, 160, 230), 2)
    c.line([(67, 77), (77, 81)], (130, 160, 230), 2)
    c.blob([(48, 52), (50, 30), (64, 18), (82, 24), (84, 46), (74, 60), (56, 62)], scale)   # collo e nuca
    for x, y in ((44, 46), (46, 34), (53, 23)):
        c.poly([(x + 3, y - 5), (x - 9, y - 4), (x + 1, y + 6)], GOLD)
    c.limb([(60, 20), (52, 8), (54, -2)], (8, 2), (240, 226, 190))        # corna
    c.limb([(76, 18), (74, 6), (80, -2)], (8, 2), (240, 226, 190))
    if attack:
        c.blob([(70, 44), (90, 48), (112, 56), (106, 64), (84, 64), (68, 58)], scale)       # mandibola
        c.blob([(76, 40), (110, 42), (110, 54), (84, 56)], (104, 18, 34), shade=False)
        for x in (92, 99, 106):
            c.poly([(x, 57), (x + 5, 57), (x + 3, 50)], WHITE)
        snout = [(62, 22), (78, 16), (96, 22), (114, 30), (117, 38), (108, 43), (86, 42), (66, 44)]
    else:
        c.blob([(70, 42), (90, 44), (112, 46), (108, 54), (86, 56), (68, 52)], scale)
        snout = [(62, 24), (78, 18), (96, 26), (112, 32), (116, 42), (106, 47), (86, 46), (66, 46)]
    head = c.blob(snout, scale)
    c.scales(head, mix(scale, INK, 0.4), 6)
    teeth_y = 41 if attack else 45
    for x in (92, 99, 106):
        c.poly([(x, teeth_y), (x + 5, teeth_y), (x + 2.4, teeth_y + 7)], WHITE)
    nose_y = 30 if attack else 34
    c.ellipse(109, nose_y + 2, 2.2, 1.8, INK, shade=False)
    if not attack:
        c.limb([(110, 30), (114, 24), (110, 18), (115, 12)], (4, 2), (170, 166, 186))        # sbuffo di fumo
    c.eye(80, 29, 7, color=(40, 20, 30), white=EVIL_EYE, angry=True)
    c.eye(94, 30, 5.6, color=(40, 20, 30), white=EVIL_EYE, angry=True)
    c.line([(74, 37), (86, 38), (99, 36)], GOLD, 1.6)                     # montatura a mezzaluna
    c.line([(73, 30), (75, 37)], GOLD, 1.4)
    c.limb([(46, 66), (36, 80), (48, 90)], (12, 8), scale)
    c.ellipse(50, 91, 5, 5, scale)
    if attack:                                                            # timbro abbassato, per lasciare spazio alla fiammata
        c.limb([(84, 70), (96, 80), (100, 92)], (13, 9), scale)
        stamp_x, stamp_y = 90, 90
    else:
        c.limb([(86, 70), (100, 80), (112, 84)], (13, 9), scale)
        stamp_x, stamp_y = 104, 84
    c.rect(stamp_x + 7, stamp_y, 7, 14, (150, 92, 48), 2)
    c.ellipse(stamp_x + 10.5, stamp_y, 6, 5, (176, 112, 60))
    c.rect(stamp_x - 2, stamp_y + 13, 25, 8, (120, 70, 40), 2)
    c.rect(stamp_x - 1, stamp_y + 20, 23, 4, (206, 40, 60), 1)
    c.ellipse(stamp_x + 8, stamp_y + 8, 5.4, 5, scale)
    c.ellipse(stamp_x + 14, stamp_y + 9, 3.6, 4.4, scale)
    if attack:
        fire_plume(c, [(96, 49), (114, 55), (128, 70), (137, 90)], 24)
    return c


def storm(attack):
    """Re Temporale: nembo incoronato con barba di pioggia."""
    c = Canvas(136, 124, margin=16)
    cloud = (92, 102, 150) if attack else (124, 138, 182)
    light = mix(cloud, WHITE, 0.35)
    for x, size in ((38, 26), (66, 30), (94, 26)) if attack else ((52, 18), (84, 18)):
        bolt(c, x, GROUND - size, size)
    for x in (30, 44, 58, 76, 90, 104):                                   # barba di gocce
        c.limb([(x, 84), (x - 3, 96 + x % 7)], (7, 2), (92, 170, 236))
    for x, y, r in ((18, 62, 16), (30, 78, 16), (50, 84, 17), (72, 86, 17), (94, 82, 17), (114, 68, 17), (112, 46, 18), (92, 34, 20), (62, 30, 22), (34, 40, 21)):
        c.ellipse(x, y, r, r * 0.95, cloud)
    c.ellipse(66, 58, 44, 30, cloud, edge=False, grain=0.1)
    for x, y, r in ((30, 34, 9), (56, 22, 11), (88, 28, 9), (13, 58, 6)):
        c.ellipse(x, y, r, r * 0.6, light, edge=False)
    c.poly([(40, 20), (36, -2), (50, 8), (62, -6), (73, 8), (88, -2), (84, 20), (62, 24)], GOLD)
    c.line([(41, 17), (62, 20), (84, 17)], mix(GOLD, (120, 50, 20), 0.6), 2)
    for x, y, color in ((62, 13, (222, 50, 70)), (48, 12, (80, 180, 240)), (76, 12, (80, 180, 240))):
        c.ellipse(x, y, 3, 3.4, color)
    for x, y in ((36, -3), (62, -7), (88, -3)):
        c.ellipse(x, y, 2.6, 2.6, GOLD)
    white = EVIL_EYE if attack else WHITE
    c.eye(54, 48, 9.6, color=(30, 34, 80), white=white, angry=True, brow=(40, 46, 92))
    c.eye(84, 48, 9.2, color=(30, 34, 80), white=white, angry=True, brow=(40, 46, 92))
    if attack:
        c.blob([(46, 64), (68, 61), (94, 63), (88, 82), (69, 88), (52, 82)], (34, 26, 66), shade=False)
        c.ellipse(70, 81, 11, 5, (220, 90, 130), shade=False, edge=False)
        for x in (54, 64, 75, 85):
            c.poly([(x - 3, 63), (x + 4, 63), (x, 70)], WHITE, shade=False, edge=False)
    else:
        c.blob([(52, 68), (60, 62), (69, 66), (78, 62), (88, 68), (79, 72), (69, 69), (60, 72)], light)      # baffi di nube
        c.line([(62, 76), (70, 78), (78, 76)], (34, 30, 66), 2)
    for side, x in ((-1, 14), (1, 120)):                                  # pugni di nuvola
        y = 34 if attack else 84
        c.ellipse(x, y, 11, 10, light)
        for k in (-5, 0, 5):
            c.ellipse(x + k, y + (-8 if attack else 7), 4.4, 4.4, light)
        if attack:
            bolt(c, x - 2, y - 32, 24)
    return c


def mech_mole(attack):
    """Talpa Meccanica: in attacco il pilota sbuca dalla torretta, le braccia si alzano e la trivella si allunga."""
    c = Canvas(142, 124, margin=30)
    hull, rust, dark = (214, 150, 50), (150, 86, 50), (62, 60, 84)
    c.rect(18, 26, 9, 22, dark, 2)                                        # scarichi
    c.rect(30, 20, 9, 26, dark, 2)
    if attack:
        fire_plume(c, [(22, 27), (21, 20), (18, 12)], 9)
        fire_plume(c, [(34, 21), (33, 14), (29, 6)], 9)
    else:
        for x, y, r in ((34, 14, 4), (31, 6, 3)):
            c.ellipse(x, y, r, r, (150, 146, 164))
    c.rect(8, 94, 100, 26, dark, 13)
    for x in (22, 40, 58, 76, 94):
        c.ellipse(x, 107, 8, 8, STEEL)
        c.ellipse(x, 107, 3, 3, rust)
    for x in range(14, 104, 8):
        c.rect(x, 93, 4, 4, STEEL, edge=False)
        c.rect(x, 117, 4, 3, STEEL, edge=False)
    body = c.blob([(6, 92), (8, 60), (24, 40), (54, 30), (84, 38), (100, 58), (104, 82), (98, 96), (54, 99)], hull)
    c.blob([(8, 78), (30, 84), (60, 86), (104, 78), (100, 95), (54, 99), (10, 94)], rust, inside=body)
    for x in (30, 52):
        c.line([(x, 34), (x - 7, 60), (x - 4, 96)], mix(hull, INK, 0.55), 1.6, inside=body)
    for x, y in ((18, 58), (36, 46), (41, 66), (17, 74), (38, 77), (56, 77), (70, 80)):
        c.ellipse(x, y, 2, 2, STEEL)
    c.rect(12, 86, 88, 6, (250, 206, 70), 1)                              # fascia di pericolo
    for x in range(14, 98, 12):
        c.poly([(x + 4, 86), (x + 9, 86), (x + 5, 92), (x, 92)], INK, shade=False, edge=False)
    if attack:
        mole_pilot(c, 64, 14)
    else:
        c.rect(48, 21, 16, 5, dark, 1)
        c.blob([(50, 22), (52, 11), (56, 8), (60, 11), (62, 22)], (176, 60, 60))
    # Trivella: cono con solchi a spirale.
    tip = (164, 72) if attack else (134, 74)
    base_top, base_bottom = ((98, 40), (102, 98)) if attack else ((96, 48), (100, 94))
    drill = c.poly([base_top, tip, base_bottom], STEEL, volume=1.5)
    for index in range(4):
        t0, t1 = index * 0.24, index * 0.24 + 0.2
        top = tuple(a + (b - a) * t0 for a, b in zip(base_top, tip))
        low = tuple(a + (b - a) * t1 for a, b in zip(base_bottom, tip))
        c.line([top, ((top[0] + low[0]) / 2 + 5, (top[1] + low[1]) / 2), low], mix(STEEL, INK, 0.6), 2.4, inside=drill)
        c.line([(top[0] + 3, top[1]), ((top[0] + low[0]) / 2 + 8, (top[1] + low[1]) / 2)], WHITE, inside=drill)
    c.blob([(90, 48), (99, 46), (104, 70), (104, 95), (94, 97)], dark)
    # Occhi-faro e denti da roditore.
    glow = (255, 70, 60) if attack else (255, 236, 130)
    for x, y, r in ((62, 52, 11), (84, 54, 9.6)):
        c.ellipse(x, y, r, r, dark)
        c.ellipse(x, y, r - 3, r - 3, glow)
        c.ellipse(x + 2, y + 1, 3, 3.4, INK, shade=False, edge=False)
        c.ellipse(x - 2, y - 3, 1.8, 1.8, WHITE, shade=False, edge=False)
    slope = 7 if attack else 3
    c.limb([(50, 41), (72, 41 + slope)], 5, dark)
    c.limb([(96, 44), (77, 42 + slope)], 5, dark)
    c.rect(60, 67, 30, 18 if attack else 7, (40, 26, 44), 2, shade=False)
    for x in (70, 77):
        c.rect(x, 67, 6, 8, WHITE, 1)
    if attack:
        for x in (64, 72, 80):
            c.poly([(x, 85), (x + 6, 85), (x + 3, 79)], WHITE, shade=False, edge=False)
    # Braccia con artigli d'acciaio.
    if attack:
        arms = (((26, 52), (4, 42), (-8, 16), (-0.5, -1)), ((88, 40), (112, 34), (124, 10), (0.5, -1)))
    else:
        arms = (((30, 74), (44, 96), (84, 104), (1, 0)),)
    for shoulder, elbow, hand, (aim_x, aim_y) in arms:
        c.limb([shoulder, elbow, hand], (11, 8), rust)
        c.ellipse(*elbow, 6, 6, STEEL)
        for side in (-7, 0, 7):
            base_x, base_y = hand[0] - aim_y * side, hand[1] + aim_x * side
            c.poly([(base_x + aim_y * 3, base_y - aim_x * 3), (base_x + aim_x * 20, base_y + aim_y * 20), (base_x - aim_y * 3, base_y + aim_x * 3)], WHITE)
        c.ellipse(*hand, 9, 9, hull)
    if attack:
        for x, y in ((150, 48), (142, 98), (162, 92), (134, 40), (164, 54)):      # scintille
            sparkle(c, x, y)
    return c


def mole_pilot(c, x, y):
    """La talpa vera, in piedi nella torretta aperta."""
    fur, pink = (110, 84, 94), (244, 160, 150)
    c.limb([(x - 14, y + 18), (x - 22, y - 2)], 4, (62, 60, 84))          # portello ribaltato
    c.blob([(x - 12, y + 24), (x - 13, y + 4), (x - 6, y - 7), (x + 7, y - 7), (x + 14, y + 4), (x + 13, y + 24)], fur, grain=0.14)
    c.blob([(x - 12, y - 1), (x - 8, y - 12), (x + 5, y - 13), (x + 12, y - 5), (x + 2, y - 3)], (224, 78, 62))
    for eye_x in (x - 3, x + 7):
        c.ellipse(eye_x, y + 2, 4.6, 4.6, GOLD)
        c.ellipse(eye_x, y + 2, 3, 3, (150, 230, 250), shade=False)
    c.ellipse(x + 13, y + 8, 4.4, 3.6, pink)
    c.blob([(x - 1, y + 12), (x + 12, y + 12), (x + 8, y + 20), (x + 1, y + 20)], (96, 18, 40), shade=False)
    c.rect(x + 3, y + 12, 5, 4, WHITE, shade=False, edge=False)
    c.rect(x - 16, y + 21, 32, 6, (62, 60, 84), 2)


def unicorn(attack):
    """Unicorno Dispettoso: fermo e' impettito, in carica abbassa il corno."""
    c = Canvas(142, 124, margin=12)
    coat, hoof = (244, 236, 248), (150, 110, 190)
    rainbow = [(228, 66, 86), (248, 150, 56), (250, 216, 84), (92, 196, 108), (76, 150, 232), (156, 96, 214)]
    for index, color in enumerate(rainbow):                               # coda
        if attack:
            points = [(28, 56 + index * 2), (14, 42 + index * 4), (0, 40 + index * 7)]
        else:
            points = [(28, 57 + index), (8 + index * 2.6, 60 + index * 2.6), (3 + index * 3, 82), (index * 4.4, 104 - index * 2)]
        c.limb(points, (8, 3), color, edge=index > 0)
    if attack:
        legs = [((38, 80), (26, 94), (10, 104)), ((48, 82), (46, 98), (32, 112)), ((82, 80), (100, 86), (92, 102)), ((92, 78), (112, 90), (120, 112))]
    else:
        legs = [((36, 82), (34, 100), (36, 114)), ((50, 84), (52, 100), (50, 114)), ((80, 84), (80, 100), (78, 114)), ((92, 82), (102, 92), (96, 106))]
    for index in (0, 2, 1, 3):
        color = coat if index % 2 else mix(coat, (110, 90, 160), 0.3)
        c.limb(legs[index], (15, 8), color)
        x, y = legs[index][-1]
        c.poly([(x - 5, y - 2), (x + 5, y - 2), (x + 7, y + 6), (x - 7, y + 6)], hoof)
    c.blob([(24, 66), (32, 52), (56, 50), (82, 48), (96, 58), (98, 76), (84, 90), (56, 90), (34, 88), (25, 78)], coat, volume=1.2)
    # Marchio sul fianco: fiocco di sfida.
    c.poly([(36, 64), (40, 71), (47, 72), (42, 77), (43, 84), (36, 80), (30, 84), (31, 77), (26, 72), (33, 71)], (250, 206, 80))
    if attack:
        neck = [(74, 62), (80, 42), (102, 40), (110, 54), (98, 78)]
        head = [(90, 46), (100, 36), (113, 44), (126, 64), (130, 76), (122, 84), (110, 78), (96, 66)]
        horn = ((108, 42), (142, 48), (113, 53))
        ear = [(96, 42), (84, 32), (102, 36)]
        eye, mouth, nostril = (107, 55), [(114, 78), (120, 74), (127, 74)], (125, 75)
        mane = [((104, 38), (84, 26), (62, 22)), ((100, 40), (80, 32), (54, 30)), ((94, 42), (74, 38), (48, 38)), ((88, 46), (70, 44), (44, 46)), ((82, 52), (66, 50), (46, 54)), ((78, 60), (64, 58), (50, 62))]
    else:
        neck = [(70, 66), (74, 40), (86, 24), (104, 32), (102, 54), (98, 78)]
        head = [(80, 26), (90, 14), (104, 18), (120, 32), (126, 42), (120, 52), (106, 50), (90, 44)]
        horn = ((97, 16), (114, -6), (107, 20))
        ear = [(86, 18), (84, 0), (95, 14)]
        eye, mouth, nostril = (103, 30), [(108, 47), (114, 48), (121, 44)], (121, 40)
        mane = [((94, 14), (80, 12), (72, 24)), ((90, 18), (74, 18), (64, 32)), ((86, 24), (70, 28), (62, 44)), ((82, 32), (68, 38), (60, 54)), ((80, 42), (68, 48), (62, 62)), ((78, 52), (68, 58), (66, 70))]
    c.blob(neck, coat)
    for color, points in zip(rainbow, mane):
        c.limb(points, (11, 3), color)
    c.poly(ear, coat)
    horn_mask = c.poly(horn, GOLD, light=0.15)
    for t in (0.25, 0.5, 0.75):
        a = tuple(p + (q - p) * t for p, q in zip(horn[0], horn[1]))
        b = tuple(p + (q - p) * (t - 0.12) for p, q in zip(horn[2], horn[1]))
        c.line([a, b], mix(GOLD, (130, 50, 40), 0.7), 1.4, inside=horn_mask)
    c.blob(head, coat)
    c.ellipse(nostril[0] - 1, nostril[1] + 2, 7, 6.4, (240, 176, 206), edge=False)
    c.ellipse(nostril[0] + 1, nostril[1], 1.5, 1.8, INK, shade=False, edge=False)
    c.eye(eye[0], eye[1], 6.6, color=(140, 40, 150), white=EVIL_EYE if attack else WHITE, angry=True)
    c.line(mouth, INK, 1.6)
    c.limb(((97, 20), (93, 28), (95, 36)) if not attack else ((104, 38), (97, 44), (97, 54)), (8, 3), rainbow[0])
    if attack:
        for x, y in ((139, 62), (134, 34), (122, 30)):                    # lampi attorno al corno
            sparkle(c, x, y)
        for x, y, r in ((6, 114, 6), (18, 117, 5), (-1, 118, 3)):         # polvere della carica
            c.ellipse(x, y, r, min(r, GROUND - y + 0.5), (214, 200, 226))
    return c


BOSSES = {"gufo": owl, "conte": count, "drago": dragon, "temporale": storm, "talpa": mech_mole, "unicorno": unicorn}
