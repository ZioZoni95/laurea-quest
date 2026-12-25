"""Oggetti delle missioni secondarie, ciascuno in tre parti.

Ogni funzione disegna su tre tele, nell'ordine di `pieces` in src/data/quests.js, e restituisce
l'ordine di sovrapposizione dal basso verso l'alto. `split_object` le unisce nell'oggetto intero e poi
assegna i pixel alle parti: i tre pezzi ricompongono l'intero in qualunque ordine si disegnino.
"""
import math

from PIL import Image, ImageChops

from .canvas import INK, WHITE, Canvas, mix

SIDE = 52          # con i margini fa 64 pixel, 128 una volta ingrandito
GOLD = (242, 188, 58)
STEEL = (166, 178, 200)
WOOD = (176, 112, 60)
CYAN = (92, 236, 250)


def bell(handle, body, clapper):
    dark_gold = mix(GOLD, (130, 60, 20), 0.7)
    handle.limb([(26, 10), (26, 5)], 9, WOOD)
    handle.ellipse(26, 1, 8, 5.6, WOOD)
    handle.rect(18, 8, 16, 6, GOLD, 2)
    clapper.limb([(26, 34), (26, 46)], 7, STEEL)
    clapper.ellipse(26, 47, 10, 9, (214, 66, 62))
    clapper.line([(20, 46), (22, 50)], (255, 180, 170), 1.8)
    cup = body.blob([(26, 11), (35, 13), (39, 21), (42, 29), (50, 34), (48, 39), (26, 40), (4, 39), (2, 34), (10, 29), (13, 21), (17, 13)], GOLD, volume=1.2)
    body.line([(3, 33), (26, 35), (49, 33)], dark_gold, 1.6, inside=cup)
    body.line([(14, 21), (26, 23), (38, 21)], dark_gold, 1.6, inside=cup)
    body.line([(17, 15), (15, 20), (13, 27)], WHITE, 2.4, inside=cup)
    return clapper, handle, body


def lantern(hook, glass, flame):
    iron = (92, 96, 138)
    hook.line([(18, 12), (17, 0), (26, -4), (35, 0), (34, 12)], iron, 3)
    hook.poly([(12, 16), (18, 8), (34, 8), (40, 16)], iron)
    hook.ellipse(26, 8, 5, 3, iron)
    hook.rect(9, 14, 34, 5, iron, 2)
    glass.blob([(12, 20), (40, 20), (45, 31), (41, 44), (11, 44), (7, 31)], (150, 214, 230))
    glass.line([(12, 25), (10, 32), (13, 40)], WHITE, 2.6)
    glass.rect(9, 43, 34, 8, iron, 2)
    glass.line([(12, 47), (40, 47)], GOLD, 1.6)
    flame.blob([(26, 42), (17, 38), (17, 31), (22, 27), (24, 20), (31, 26), (36, 33), (34, 40)], (238, 104, 38))
    flame.blob([(26, 40), (21, 36), (23, 30), (27, 26), (31, 34), (30, 39)], (255, 214, 80), edge=False)
    flame.ellipse(26, 37, 2.4, 3, WHITE, shade=False, edge=False)
    return glass, hook, flame


def hammer(iron_head, handle, grip):
    iron_head.poly([(3, -3), (36, -3), (36, 13), (3, 13)], STEEL)
    iron_head.poly([(35, -1), (47, 0), (53, 5), (47, 10), (35, 11)], STEEL)
    iron_head.rect(-1, -5, 8, 20, mix(STEEL, INK, 0.25), 2)
    iron_head.rect(20, -5, 13, 20, GOLD, 2)
    iron_head.line([(9, 0), (18, 0)], WHITE, 1.6)
    handle.poly([(20, 13), (33, 13), (31, 37), (22, 37)], WOOD)
    handle.line([(24, 17), (25, 33)], mix(WOOD, INK, 0.45))
    handle.line([(29, 18), (28, 28)], mix(WOOD, INK, 0.45))
    grip.rect(19, 36, 15, 16, (196, 58, 56), 3)
    for y in (39, 43, 47):
        grip.line([(18, y + 2), (35, y - 1)], (100, 26, 44), 1.6)
    grip.ellipse(26.5, 53, 9, 4, GOLD)
    return handle, iron_head, grip


def propeller(top_blade, hub, bottom_blade):
    red = (222, 74, 62)
    # Pale in diagonale: nella stessa casella vengono piu' lunghe e si riconoscono anche da sole.
    top_shape = [(23, 23), (23, 10), (32, -1), (44, -4), (51, 2), (48, 14), (39, 24), (30, 29)]
    bottom_shape = [(52 - x, 52 - y) for x, y in top_shape]
    top = top_blade.blob(top_shape, WOOD, volume=1.2)
    top_blade.poly([(33, -8), (58, -8), (58, 16), (52, 9)], red, inside=top)
    top_blade.line([(28, 13), (31, 6), (35, 2)], mix(WOOD, WHITE, 0.5), 2, inside=top)
    bottom = bottom_blade.blob(bottom_shape, WOOD, volume=1.2)
    bottom_blade.poly([(19, 60), (-6, 60), (-6, 36), (0, 43)], red, inside=bottom)
    bottom_blade.line([(10, 41), (13, 35), (18, 31)], mix(WOOD, WHITE, 0.5), 2, inside=bottom)
    hub.ellipse(26, 26, 10.6, 10.6, STEEL)
    hub.ellipse(26, 26, 5.6, 5.6, GOLD)
    for k in range(6):
        a = math.tau * k / 6 + 0.3
        hub.ellipse(26 + 8.2 * math.cos(a), 26 + 8.2 * math.sin(a), 1, 1, INK, shade=False, edge=False)
    return top_blade, bottom_blade, hub


def pickaxe(point, handle, tip):
    """Punta: la testa di ferro; puntale: la ghiera appuntita in fondo al manico."""
    handle.limb([(33, 14), (13, 40)], 7.4, WOOD)
    handle.line([(29, 21), (18, 35)], mix(WOOD, WHITE, 0.45), 1.6)
    handle.line([(27, 27), (24, 31)], mix(WOOD, INK, 0.5))
    point.blob([(2, 6), (16, -3), (33, 1), (46, 13), (52, 28), (49, 40), (43, 28), (34, 18), (24, 11), (13, 7)], STEEL)
    point.line([(9, 4), (18, 1), (30, 4)], WHITE, 1.8)
    point.poly([(27, 7), (34, 0), (43, 10), (36, 17)], (110, 126, 170))
    tip.poly([(8, 34), (20, 43), (9, 52), (-3, 57), (0, 45)], GOLD)
    tip.line([(7, 38), (16, 45)], mix(GOLD, (130, 60, 20), 0.7), 2)
    tip.line([(3, 48), (0, 54)], WHITE, 1.4)
    return handle, point, tip


def palette(warm, cool, brush):
    board = (222, 170, 112)
    outline = [(3, 32), (4, 14), (17, 2), (34, 0), (48, 9), (52, 25), (46, 38), (36, 38), (32, 44), (22, 49), (9, 44)]
    whole = cool.blob(outline, board, volume=0.8)
    warm.blob(outline, board, volume=0.8)
    # Le due meta' si dividono lungo una linea frastagliata, come una tavolozza spezzata.
    crack = [(29, -8), (25, 6), (31, 14), (24, 24), (32, 36), (42, 48), (44, 58)]   # in basso corre sotto il pennello
    left_side = warm.polygon_mask([(-6, -6)] + crack + [(-6, 58)])
    warm.image.putalpha(ImageChops.multiply(warm.image.getchannel("A"), left_side))
    cool.image.putalpha(ImageChops.subtract(cool.image.getchannel("A"), left_side))
    for canvas, dabs in ((warm, ((11, 17, (228, 54, 66)), (20, 9, (250, 146, 44)), (10, 29, (252, 214, 72)), (19, 40, (240, 96, 150)))),
                         (cool, ((36, 9, (76, 196, 104)), (45, 18, (70, 190, 236)), (44, 30, (72, 96, 220)), (36, 21, (150, 88, 210))))):
        for x, y, color in dabs:
            canvas.ellipse(x, y, 5.2, 4.6, color, inside=whole)
            canvas.dots([(x - 2, y - 2), (x - 1, y - 2)], WHITE)
    brush.limb([(19, 25), (43, 49)], (4, 5.4), (196, 58, 66))
    brush.limb([(13, 19), (19, 25)], 6.4, STEEL)
    brush.blob([(16, 21), (9, 20), (4, 13), (1, 5), (9, 8), (17, 13), (20, 18)], (92, 84, 200))
    brush.ellipse(44, 50, 3.4, 3.4, GOLD)
    return warm, cool, brush


def wrench(jaw, shaft, ring):
    red = (214, 62, 58)
    shaft.rect(18, 10, 16, 28, red, 1)
    shaft.rect(23, 18, 6, 13, mix(red, INK, 0.35), 2, light=-0.1)
    shaft.line([(20, 14), (20, 34)], (255, 176, 160))
    jaw.poly([(18, 15), (9, 11), (5, 3), (8, -4), (17, -5), (17, 3), (22, 7), (30, 7), (35, 3), (35, -5), (44, -4), (47, 3), (43, 11), (34, 15)], STEEL, volume=0.9)
    jaw.line([(9, 1), (11, 7), (17, 10)], WHITE, 2)
    disc = ring.ellipse_mask(26, 45, 12.4, 11.4)
    hole = ring.ellipse_mask(26, 45.6, 6, 5.4)
    ring.fill(ImageChops.subtract(disc, hole), STEEL, volume=0.7)
    ring.line([(17, 42), (20, 37), (24, 36)], WHITE, 1.8)
    return shaft, jaw, ring


def shell(spire, body, pearl):
    pink, light = (242, 146, 150), (255, 218, 196)
    for x, y, rx, ry in ((18, 15, 13, 9), (13, 8, 9.4, 7), (8, 2.4, 6.4, 5.4), (4, -2, 3.8, 3.4)):
        spire.ellipse(x, y, rx, ry, pink, angle=-35)
        spire.line([(x - rx * 0.4, y + ry * 0.2), (x + rx * 0.2, y - ry * 0.4)], light, 1.6)
    outer = body.blob([(6, 22), (19, 11), (36, 12), (49, 24), (52, 39), (43, 50), (26, 52), (12, 44), (5, 33)], (246, 172, 146), volume=1.2)
    for points in ([(10, 20), (6, 32), (13, 45)], [(18, 13), (13, 28), (21, 49)], [(27, 11), (22, 22), (24, 28)]):
        body.line(points, mix(pink, (120, 40, 70), 0.35), 1.8, inside=outer)
    body.blob([(23, 32), (34, 23), (46, 27), (49, 38), (41, 47), (29, 45)], (150, 60, 100))
    body.blob([(28, 34), (36, 28), (44, 31), (45, 38), (38, 43), (31, 41)], (96, 34, 82), edge=False)
    pearl.ellipse(37, 37, 8.4, 8.2, (236, 238, 252))
    pearl.ellipse(34, 34, 2.4, 2, WHITE, shade=False, edge=False)
    pearl.line([(40, 43), (43, 40), (44, 36)], (246, 190, 226), 1.4)
    return spire, body, pearl


def sceptre(gem, shaft, ferrule):
    blue = (44, 96, 190)
    shaft.rect(21, 14, 11, 30, GOLD, 1)
    for y in (22, 29, 36):
        shaft.rect(19.6, y, 14, 4, blue, 1)
    gem.blob([(26, 20), (15, 17), (7, 6), (8, -4), (14, 5), (21, 11), (31, 11), (38, 5), (44, -4), (45, 6), (37, 17)], GOLD)
    gem.poly([(26, -6), (36, 1), (34, 10), (26, 15), (18, 10), (16, 1)], (226, 48, 76))
    gem.poly([(26, -5), (32, 1), (26, 6), (20, 1)], (255, 150, 160), shade=False, edge=False)
    gem.line([(18, 9), (26, 7), (34, 9)], (140, 20, 56))
    ferrule.poly([(17, 44), (35, 44), (32, 50), (26, 57), (20, 50)], blue)
    ferrule.rect(14, 41, 24, 5, GOLD, 2)
    ferrule.dots([(23, 48), (24, 49), (24, 50)], WHITE)
    return shaft, gem, ferrule


def cake(decoration, cream, sponge):
    base, pink = (222, 154, 86), (248, 146, 184)
    sponge.ellipse(26, 51, 29, 5, (226, 232, 246))
    layer = sponge.rect(4, 32, 44, 18, base, 3)
    sponge.line([(3, 40), (26, 42), (49, 40)], (206, 52, 76), 3, inside=layer)
    for x, y in ((9, 36), (17, 46), (28, 36), (38, 47), (43, 37), (31, 47), (10, 46)):
        sponge.ellipse(x, y, 1.2, 1, mix(base, INK, 0.35), shade=False, edge=False)
    cream.blob([(1, 30), (5, 18), (15, 14), (26, 13), (38, 14), (47, 18), (51, 30), (47, 38), (42, 32), (36, 40), (30, 32), (24, 39), (18, 32), (12, 40), (7, 33)], pink, volume=0.9)
    cream.line([(8, 21), (16, 18), (24, 17)], WHITE, 2)
    for x in (10, 19, 28, 37):
        cream.dots([(x, 26), (x + 1, 25), (x + 5, 29), (x + 6, 29)], (255, 240, 150))
    # Tocco da laurea in cima, con le ciliegie.
    for x in (11, 41):
        decoration.ellipse(x, 15, 4.6, 4.4, (222, 44, 66))
        decoration.dots([(x - 2, 13), (x - 1, 13)], WHITE)
    cap = (52, 56, 104)
    decoration.poly([(15, 6), (37, 6), (36, 15), (26, 18), (16, 15)], mix(cap, INK, 0.25))
    decoration.poly([(3, 4), (26, -5), (49, 4), (26, 13)], cap)
    decoration.line([(26, 4), (41, 6), (43, 14)], GOLD, 1.8)
    decoration.ellipse(43, 16, 2, 3, GOLD)
    decoration.ellipse(26, 4, 2, 1.4, GOLD)
    return sponge, cream, decoration


def rocket(nose, tank, engine):
    red, white = (222, 64, 62), (236, 240, 248)
    tank.blob([(14, 12), (38, 12), (41, 24), (39, 38), (13, 38), (11, 24)], white, volume=1.2)
    tank.ellipse(26, 23, 7, 7, STEEL)
    tank.ellipse(26, 23, 4.8, 4.8, (76, 176, 236))
    tank.dots([(24, 21), (25, 20), (24, 20), (23, 21)], WHITE)
    tank.line([(13, 34), (26, 36), (39, 34)], red, 2.6)
    nose.blob([(26, -6), (33, 0), (38, 10), (38, 14), (26, 16), (14, 14), (14, 10), (19, 0)], red)
    nose.line([(21, 2), (18, 9)], (255, 200, 180), 2)
    engine.poly([(14, 34), (2, 44), (1, 55), (15, 48)], red)
    engine.poly([(38, 34), (50, 44), (51, 55), (37, 48)], red)
    engine.blob([(26, 58), (19, 51), (18, 44), (34, 44), (33, 51)], (250, 144, 42))
    engine.blob([(26, 54), (22, 49), (23, 45), (29, 45), (30, 49)], (255, 230, 110), shade=False, edge=False)
    engine.poly([(16, 37), (36, 37), (38, 47), (14, 47)], (104, 112, 152))
    engine.line([(16, 42), (37, 42)], (60, 64, 104), 1.6)
    return engine, tank, nose


def memory_core(processor, memory, battery):
    board, case = (40, 146, 118), (76, 84, 134)
    for x in (13, 20, 27, 34):                                            # processore: piedini e chip
        processor.rect(x, -5, 3.6, 5, GOLD)
    processor.rect(8, -2, 36, 18, (50, 54, 88), 2)
    processor.rect(15, 1, 22, 12, STEEL, 1)
    processor.rect(21, 4, 10, 6, CYAN, 1)
    processor.dots([(11, 1), (11, 2), (12, 1)], WHITE)
    memory.rect(1, 17, 50, 16, board, 2)                                  # memoria: banco verde con chip neri
    for x in (5, 17, 29, 41):
        memory.rect(x, 20, 7, 8, (34, 36, 62), 1)
        memory.dots([(x + 1, 21)], WHITE)
    memory.line([(2, 31), (49, 31)], GOLD, 2)
    battery.rect(6, 35, 38, 20, case, 3)                                  # batteria con tacche di carica
    battery.rect(43, 40, 6, 10, GOLD, 1)
    battery.rect(10, 39, 29, 12, (24, 28, 56), 1)
    for x in (12, 21, 30):
        battery.rect(x, 41, 7, 8, (110, 236, 120), 1)
    return battery, memory, processor


def music_box(dancer, box, crank):
    violet, pink = (128, 84, 190), (246, 140, 184)
    dancer.ellipse(24, 24, 9, 3, GOLD)
    dancer.limb([(24, 23), (24, 14)], 3, (252, 220, 196))
    dancer.limb([(22, 7), (14, 2), (22, -4)], (3, 2), (252, 220, 196))
    dancer.limb([(26, 7), (34, 2), (26, -4)], (3, 2), (252, 220, 196))
    dancer.ellipse(24, 1, 4.6, 4.6, (252, 220, 196))
    dancer.blob([(19, 1), (20, -4), (24, -6), (28, -4), (29, 1), (24, -1)], (104, 64, 56))
    dancer.rect(21, 6, 6, 7, pink, 2)
    dancer.blob([(12, 15), (18, 10), (30, 10), (36, 15), (30, 18), (24, 16), (18, 18)], pink)
    box.rect(4, 26, 40, 24, violet, 3)
    box.rect(1, 24, 46, 6, mix(violet, WHITE, 0.25), 2)
    box.rect(2, 48, 44, 6, mix(violet, INK, 0.25), 2)
    box.line([(21, 44), (21, 35), (29, 33), (29, 41)], GOLD, 2)           # nota musicale
    box.ellipse(19, 44, 3, 2.4, GOLD)
    box.ellipse(27, 42, 3, 2.4, GOLD)
    for x in (9, 39):
        box.ellipse(x, 39, 2.4, 2.4, pink)
    crank.limb([(43, 39), (51, 39), (51, 27)], 4, STEEL)
    crank.ellipse(51, 24, 4.6, 5, (222, 62, 72))
    crank.ellipse(43, 39, 3.4, 3.4, GOLD)
    return dancer, box, crank


def pendulum(dial, hands, weight):
    wood, paper = (150, 88, 54), (252, 244, 220)
    weight.limb([(26, 26), (26, 44)], 5, GOLD)
    weight.ellipse(26, 47, 11, 10, GOLD)
    weight.ellipse(26, 47, 6, 5.4, (232, 104, 70))
    dial.poly([(5, 0), (15, 0), (26, -6), (37, 0), (47, 0), (47, 28), (5, 28)], wood)
    dial.rect(2, 27, 48, 5, mix(wood, INK, 0.25), 1)
    dial.ellipse(26, 13, 16, 14.6, GOLD)
    dial.ellipse(26, 13, 13.4, 12.2, paper)
    for index in range(12):
        a = math.tau * index / 12
        dial.ellipse(26 + 11.6 * math.cos(a), 13 + 10.4 * math.sin(a), 0.9, 0.9, INK, shade=False, edge=False)
    blue = (62, 126, 232)
    hands.poly([(23.6, 14), (19.6, 5), (26, -5), (32.4, 5), (28.4, 14)], blue)
    hands.poly([(26, 9.6), (35, 8), (44, 15), (35, 21), (25, 17.4)], blue)
    hands.line([(24, 5), (26, 0)], WHITE, 1.6)
    hands.line([(33, 12), (38, 14)], WHITE, 1.6)
    hands.ellipse(26, 13.6, 5, 5, (232, 62, 72))
    hands.ellipse(25, 12.4, 1.4, 1.4, WHITE, shade=False, edge=False)
    return weight, dial, hands


def magic_hat(brim, ribbon, rabbit):
    felt, white = (56, 52, 96), (244, 240, 248)
    ribbon.poly([(9, 32), (43, 32), (40, 54), (12, 54)], felt)            # cilindro capovolto, con la sua fascia
    band = ribbon.poly([(9, 36), (43, 36), (42, 45), (10, 45)], (222, 54, 84))
    ribbon.line([(10, 38), (42, 38)], (255, 150, 160), 1.4, inside=band)
    ribbon.poly([(26, 40.5), (17, 35), (17, 46)], (222, 54, 84))
    ribbon.poly([(26, 40.5), (35, 35), (35, 46)], (222, 54, 84))
    ribbon.ellipse(26, 40.5, 3, 3, GOLD)
    rabbit.limb([(20, 12), (17, 3), (15, -3)], (6, 7), white)
    rabbit.limb([(31, 12), (34, 3), (38, -1)], (6, 7), white)
    rabbit.line([(18, 6), (16, 0)], (246, 160, 184), 2)
    rabbit.line([(33, 6), (36, 1)], (246, 160, 184), 2)
    rabbit.ellipse(26, 19, 12, 10.6, white)
    for x in (22, 31):
        rabbit.ellipse(x, 17, 1.7, 2.6, INK, shade=False, edge=False)
        rabbit.dots([(x, 15)], WHITE)
    rabbit.ellipse(27, 21, 1.8, 1.4, (240, 120, 150), shade=False, edge=False)
    rabbit.rect(25.4, 23, 3.4, 3, WHITE)
    brim.ellipse(26, 31, 28, 8, (132, 104, 206))                          # piu' chiara del cilindro: si vede anche al buio
    brim.line([(2, 33), (12, 36.4), (26, 37.4), (40, 36.4), (50, 33)], GOLD, 1.8)
    brim.fill(brim.ellipse_mask(26, 29.4, 17, 2.4), (24, 20, 48), shade=False)
    for x in (15, 37):                                                    # zampe del coniglio aggrappate all'orlo
        rabbit.ellipse(x, 29, 4, 3, white)
    return ribbon, brim, rabbit


def novel(opening, twist, ending):
    """Libro aperto: pagina sinistra, capitolo centrale che si solleva, pagina destra."""
    red, paper = (186, 54, 66), (252, 242, 214)
    for page, side, symbol in ((opening, -1, "sun"), (ending, 1, "heart")):
        x = lambda distance: 26 + side * distance
        page.poly([(x(3), 14), (x(15), 8), (x(31), 11), (x(31), 50), (x(15), 47), (x(3), 53)], red)
        page.poly([(x(4), 14), (x(15), 9), (x(27), 12), (x(27), 46), (x(15), 43), (x(4), 49)], paper)
        for y in (34, 38):
            page.line([(x(12), y), (x(23), y + 1)], (150, 130, 150), 1.4)
        if symbol == "sun":
            page.ellipse(x(18), 22, 5.4, 5.4, GOLD)
        else:
            page.blob([(x(18), 30), (x(11), 21), (x(14), 16), (x(18), 19), (x(22), 16), (x(25), 21)], (226, 60, 92))
    twist.poly([(26, 53), (17, 45), (15, 6), (21, -2), (26, 5), (32, -4), (38, 4), (35, 45)], (120, 200, 226))
    twist.poly([(28, 6), (18, 25), (25, 25), (22, 41), (34, 20), (27, 20), (32, 6)], (255, 214, 70))
    return opening, ending, twist


# Le chiavi sono gli id delle missioni in src/data/quests.js.
OBJECTS = {
    "campanella": bell, "lanterna": lantern, "martello": hammer, "elica": propeller, "piccone": pickaxe,
    "tavolozza": palette, "chiave": wrench, "conchiglia": shell, "scettro": sceptre, "torta": cake,
    "razzo": rocket, "nucleo": memory_core, "carillon": music_box, "pendolo": pendulum, "cilindro": magic_hat, "romanzo": novel,
}


def grown(mask):
    """Maschera allargata di un pixel in alto, in basso e ai lati."""
    result = mask
    for step in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        shifted = Image.new("L", mask.size, 0)
        shifted.paste(mask, step)
        result = ImageChops.lighter(result, shifted)
    return result


def split_object(quest_id):
    """Restituisce (oggetto intero, [parte 1, parte 2, parte 3]) come immagini a bassa risoluzione.

    Lungo i tagli il contorno nero appartiene a entrambe le parti: ognuna, da sola, ha il bordo
    chiuso, e sovrapposte danno comunque l'intero perche' i pixel in comune sono identici.
    """
    parts = [Canvas(SIDE, SIDE) for _ in range(3)]
    bottom_to_top = OBJECTS[quest_id](*parts)
    for part in parts:
        part.add_outline()

    whole = Image.new("RGBA", parts[0].size, (0, 0, 0, 0))
    covered = Image.new("L", whole.size, 0)
    visible = {}
    for part in reversed(bottom_to_top):
        mask = ImageChops.subtract(part.image.getchannel("A"), covered)
        covered = ImageChops.lighter(covered, mask)
        whole.paste(part.image, (0, 0), mask)
        visible[id(part)] = mask

    ink = Image.new("L", whole.size, 0)
    ink.putdata([255 if pixel == INK + (255,) else 0 for pixel in whole.getdata()])
    pieces = []
    for part in parts:
        mask = visible[id(part)]
        around = grown(mask)
        piece = Image.new("RGBA", whole.size, (0, 0, 0, 0))
        piece.paste(whole, (0, 0), ImageChops.lighter(mask, ImageChops.multiply(around, ink)))
        pieces.append(piece)
    return whole, pieces
