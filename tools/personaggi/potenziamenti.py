"""Icone delle carte potenziamento, nello stile dei poteri: un gettone con un simbolo solo e grande.

Il colore del gettone raggruppa gli effetti: verde fiori, viola monete e punti, azzurro movimento,
blu protezione, rosa cuori e amicizia.
"""
import math

from .canvas import INK, WHITE, mix
from .emblemi import GOLD, STEEL, badge, star

FLOWERS, COINS, MOVEMENT, PROTECTION, HEARTS = (70, 158, 88), (122, 78, 176), (58, 160, 216), (52, 76, 150), (240, 140, 176)
PINK, RED, ICE = (240, 84, 150), (230, 52, 72), (130, 220, 250)
COFFEE, PAPER = (112, 66, 48), (252, 244, 220)


def flower(c, x, y, radius, petals=PINK, center=GOLD):
    masks = [c.ellipse_mask(x + radius * 0.62 * math.cos(a), y + radius * 0.62 * math.sin(a), radius * 0.46, radius * 0.46)
             for a in (math.tau * k / 5 - math.pi / 2 for k in range(5))]
    c.fill(c.union(*masks), petals, volume=0.6)
    c.ellipse(x, y, radius * 0.34, radius * 0.34, center)


def coin(c, x, y, radius):
    c.ellipse(x, y, radius, radius, GOLD)
    c.ellipse(x, y, radius * 0.66, radius * 0.66, mix(GOLD, (170, 90, 20), 0.35), edge=False)
    c.poly(star(x, y, radius * 0.6, radius * 0.28), (255, 240, 160), shade=False, edge=False)


def heart(c, x, y, size, color=RED):
    c.blob([(x, y + size), (x - size, y - size * 0.1), (x - size * 0.75, y - size * 0.8), (x, y - size * 0.4),
            (x + size * 0.75, y - size * 0.8), (x + size, y - size * 0.1)], color)
    c.line([(x - size * 0.6, y - size * 0.35), (x - size * 0.4, y - size * 0.55)], WHITE, 1.6)


def shield(c, x, y, size, color):
    c.poly([(x, y - size), (x + size * 0.9, y - size * 0.7), (x + size * 0.8, y + size * 0.3), (x, y + size),
            (x - size * 0.8, y + size * 0.3), (x - size * 0.9, y - size * 0.7)], GOLD)
    inner = size * 0.72
    c.poly([(x, y - inner), (x + inner * 0.9, y - inner * 0.7), (x + inner * 0.8, y + inner * 0.3), (x, y + inner),
            (x - inner * 0.8, y + inner * 0.3), (x - inner * 0.9, y - inner * 0.7)], color)


def shoe(c, y, color):
    """Scarpa vista di lato; `y` e' la riga della suola."""
    c.blob([(8, y - 13), (16, y - 14), (18, y - 9), (26, y - 7), (28, y - 2), (26, y), (8, y)], color)
    c.rect(7, y - 2, 21, 3.4, WHITE, 1)
    c.line([(16, y - 11), (20, y - 9)], WHITE, 1.5)


def curved_arrow(c, x, y, radius, start, end, color):
    """Arco con la punta alla fine; angoli in gradi, in senso orario."""
    path = [(x + radius * math.cos(math.radians(a)), y + radius * math.sin(math.radians(a)))
            for a in (start + (end - start) * k / 6 for k in range(7))]
    c.limb(path, 3, color)
    heading = math.radians(end + 90)
    tip_x, tip_y = path[-1]
    c.poly([(tip_x + 5 * math.cos(heading), tip_y + 5 * math.sin(heading)),
            (tip_x + 4.4 * math.cos(heading + 2.1), tip_y + 4.4 * math.sin(heading + 2.1)),
            (tip_x + 4.4 * math.cos(heading - 2.1), tip_y + 4.4 * math.sin(heading - 2.1))], color)


def magic_shield():
    c = badge(PROTECTION)
    shield(c, 16, 16, 12, (76, 150, 236))
    c.poly(star(16, 15, 6.4, 2.8), (255, 240, 150))
    return c


def powered_flowers():
    """Fiore infuocato che trapassa lasciando la scia."""
    c = badge(FLOWERS)
    for color, width in (((232, 82, 40), 15), ((250, 164, 50), 10), ((255, 232, 120), 5)):
        c.limb([(19, 13), (11, 20), (4, 28)], (width, 2), color, edge=width == 15)
    flower(c, 19, 13, 10.5)
    return c


def extra_heart():
    c = badge(HEARTS)
    heart(c, 15, 16, 11)
    c.fill(c.union(c.polygon_mask([(20, 21), (30, 21), (30, 25), (20, 25)]), c.polygon_mask([(23, 18), (27, 18), (27, 28), (23, 28)])), WHITE)
    return c


def double_coins():
    c = badge(COINS)
    coin(c, 21, 11.6, 8.4)
    coin(c, 12, 19.6, 9.4)
    return c


def flower_supply():
    """Cesto colmo."""
    c = badge(FLOWERS)
    c.fill(c.ring_mask(16, 16, 11.6, 9.4), (176, 116, 60))
    flower(c, 9.6, 13, 6, (250, 214, 80), RED)
    flower(c, 22.4, 13, 6, (126, 160, 250))
    flower(c, 16, 10, 7)
    basket = c.poly([(5, 17), (27, 17), (24, 28), (8, 28)], (206, 146, 78))
    for x in (9, 14, 19, 24):
        c.line([(x, 17), (x, 28)], (128, 78, 44), inside=basket)
    c.line([(5, 22), (27, 22)], (128, 78, 44), inside=basket)
    c.rect(4, 15.6, 24, 3.6, (226, 168, 94), 1)
    return c


def chain_toast():
    """Due calici che si toccano, con le scintille dei punti."""
    c = badge(COINS)
    for side in (-1, 1):
        x = lambda distance: 16 + side * distance
        c.limb([(x(7), 18), (x(9.4), 26)], 2.2, (224, 236, 248))
        c.limb([(x(6), 27), (x(12.4), 25.4)], 2.4, (224, 236, 248))
        c.poly([(x(0.6), 9), (x(9.6), 6.4), (x(11.6), 15), (x(7.6), 19), (x(3), 17)], (214, 236, 250))
        c.poly([(x(2), 12), (x(10), 10), (x(10.8), 15), (x(7.4), 18), (x(3.4), 16.4)], (250, 170, 40), shade=False, edge=False)
    for x, y, size in ((16, 4, 4), (8, 3.6, 2.6), (24, 3.6, 2.6)):
        c.poly(star(x, y, size, size * 0.4, 4), (255, 240, 150), shade=False)
    return c


def running_shoes():
    c = badge(MOVEMENT)
    for y, x in ((10, 3), (16, 1), (22, 3)):
        c.line([(x, y), (x + 6, y)], WHITE, 1.8)
    shoe(c, 25, RED)
    c.poly([(20, 2), (14, 11), (18, 11), (16, 17), (25, 8), (20, 8), (23, 2)], (255, 222, 80))
    return c


def feather_cape():
    c = badge(MOVEMENT)
    c.blob([(5, 28), (7, 18), (13, 9), (23, 3), (28, 5), (27, 13), (21, 21), (12, 25)], (240, 246, 255))
    c.line([(4, 29), (13, 19), (25, 6)], (92, 130, 200), 1.6)
    for x, y in ((11, 22), (15, 17), (19, 13)):
        c.line([(x, y), (x + 6, y + 0.6)], (140, 170, 224))
        c.line([(x, y), (x - 0.4, y - 5)], (140, 170, 224))
    return c


def parachute():
    c = badge(MOVEMENT)
    for x in (4, 11, 21, 28):
        c.line([(x, 13), (16, 25)], WHITE)
    c.blob([(3, 14), (5, 6), (16, 1), (27, 6), (29, 14), (22, 12), (16, 14), (10, 12)], RED)
    c.blob([(11, 13), (12, 5), (16, 2), (20, 5), (21, 13), (16, 14)], WHITE)
    c.rect(12, 22, 8, 7, (206, 146, 78), 1)
    c.line([(16, 22), (16, 28)], (128, 78, 44))
    return c


def coin_magnet():
    c = badge(COINS)
    path = [(8, 8), (8, 15), (12, 20.6), (20, 20.6), (24, 15), (24, 8)]
    c.limb(path, 6.4, RED)
    c.rect(4.6, 4, 6.8, 5.6, (232, 238, 248))
    c.rect(20.6, 4, 6.8, 5.6, (232, 238, 248))
    coin(c, 16, 9.6, 5)
    for x in (11, 21):
        c.line([(x, 24), (x, 28)], (255, 240, 150), 1.6)
    c.line([(16, 26), (16, 30)], (255, 240, 150), 1.6)
    return c


def second_chance():
    """Cuore col cerotto e freccia che torna indietro."""
    c = badge(HEARTS)
    curved_arrow(c, 16, 16, 12.4, -200, 70, (80, 200, 110))
    heart(c, 16, 16, 9.4)
    c.limb([(11, 19), (20, 13)], 5, (252, 220, 170))
    c.dots([(14, 16), (16, 15), (15, 18), (17, 17)], (170, 110, 80))
    return c


def flower_fan():
    c = badge(FLOWERS)
    for x, y in ((6.6, 13), (25.4, 13), (16, 7.6)):
        c.line([(16, 28), (x, y)], (190, 240, 130), 2)
    flower(c, 6.8, 13, 6.6, (250, 214, 80), RED)
    flower(c, 25.2, 13, 6.6, (126, 160, 250))
    flower(c, 16, 8, 7)
    c.ellipse(16, 28, 3, 2.4, (248, 200, 160))
    return c


def bouncing_flowers():
    c = badge(FLOWERS)
    c.rect(3, 25, 26, 4, (126, 82, 60), 1)
    for path in ([(3, 12), (6, 16), (8, 23)], [(8, 23), (12, 13), (16, 12), (18, 23)], [(18, 23), (20, 16), (23, 12)]):
        for x, y in path:
            c.ellipse(x, y, 1.3, 1.3, WHITE, shade=False)
    for x in (8, 18):
        c.line([(x - 4, 24), (x + 4, 24)], (255, 236, 130), 1.6)
    flower(c, 23, 10, 8)
    return c


def ice_flower():
    c = badge((44, 98, 178))
    c.poly([(5, 8), (16, 2), (27, 8), (27, 24), (16, 30), (5, 24)], ICE)
    flower(c, 16, 16, 9, (92, 132, 236), WHITE)
    for points in ([(7, 13), (12, 6)], [(7, 17), (9, 14)], [(21, 27), (25, 23)]):
        c.line(points, WHITE, 1.6)
    return c


def coin_rain():
    c = badge(COINS)
    cloud = [c.ellipse_mask(*shape) for shape in ((9, 10, 6, 5), (16, 7, 7, 6), (23, 10, 6, 5), (16, 11, 11, 4))]
    c.fill(c.union(*cloud), (236, 242, 252))
    for x, y in ((8, 20), (16, 25), (24, 20)):
        c.line([(x, y - 6), (x, y - 4)], WHITE)
        coin(c, x, y, 4.4)
    return c


def chewing_gum():
    """La scarpa tira su fili di gomma rosa."""
    c = badge(MOVEMENT)
    gum = (250, 104, 178)
    for x, lean in ((10, -2), (17, 0), (24, 2)):
        c.limb([(x, 17), (x + lean * 0.4, 22), (x + lean, 28)], (6, 4), gum)
    c.blob([(3, 28), (9, 25.6), (16, 27), (23, 25.6), (29, 28), (16, 31)], gum)
    c.line([(8, 27.4), (13, 27.6)], WHITE)
    shoe(c, 17, (250, 196, 62))
    return c


def insurance():
    """Uno scudo davanti e uno di riserva dietro."""
    c = badge(PROTECTION)
    shield(c, 21, 11.6, 9, (150, 160, 190))
    shield(c, 12.6, 18, 10.4, (74, 178, 120))
    c.line([(8, 18), (12, 22), (18, 13.6)], WHITE, 2.4)
    return c


def spiked_soles():
    c = badge(MOVEMENT)
    for x in (9.6, 14.6, 19.6, 24.6):
        c.poly([(x - 2.4, 19), (x + 2.4, 19), (x, 27)], (236, 240, 250))
    shoe(c, 18, (84, 72, 112))
    c.poly([(3, 30), (6, 26), (11, 28), (16, 26.6), (21, 28), (26, 26), (29, 30)], (150, 112, 76))
    return c


def double_coffee():
    """Due tazzine, una sull'altra: la seconda spinta in aria."""
    c = badge((222, 150, 84))
    for y, x in ((22, 14), (12.6, 16)):
        c.fill(c.ring_mask(x + 8, y + 1, 4, 2), WHITE)
        c.blob([(x - 8, y - 3), (x + 8, y - 3), (x + 6, y + 5), (x - 6, y + 5)], WHITE)
        c.ellipse(x, y - 3, 7.4, 2, COFFEE)
    for x in (12, 17, 22):
        c.line([(x, 7), (x + 1.6, 5), (x, 2.6)], WHITE, 1.6)
    c.ellipse(14, 28, 10, 1.8, (232, 72, 80))
    return c


def quick_review():
    """Libro aperto e cronometro."""
    c = badge(COINS)
    for side in (-1, 1):
        x = lambda distance: 14 + side * distance
        c.poly([(x(0), 12), (x(6), 9), (x(12), 11), (x(12), 26), (x(6), 24), (x(0), 27)], (206, 58, 74))
        c.poly([(x(0), 11), (x(6), 8), (x(10.6), 10), (x(10.6), 23), (x(6), 21), (x(0), 24)], PAPER)
        for y in (14, 18):
            c.line([(x(3), y), (x(8), y - 1)], (150, 130, 160))
    c.rect(21, 7, 4, 4, STEEL, 1)
    c.ellipse(23, 17, 7.6, 7.6, GOLD)
    c.ellipse(23, 17, 5.4, 5.4, WHITE, shade=False)
    c.line([(23, 17), (23, 13)], INK, 1.6)
    c.line([(23, 17), (26, 18)], RED, 1.6)
    return c


def greeting_card():
    """Busta chiusa da un cuore."""
    c = badge(HEARTS)
    c.rect(3, 9, 26, 18, PAPER, 1)
    c.line([(4, 26), (13, 18)], (196, 160, 140))
    c.line([(27, 26), (19, 18)], (196, 160, 140))
    c.poly([(3, 9), (29, 9), (16, 21)], (250, 220, 170))
    heart(c, 16, 17, 6.4)
    c.poly(star(25, 6, 4, 1.6, 4), (255, 240, 150), shade=False)
    c.poly(star(7, 6, 3, 1.2, 4), (255, 240, 150), shade=False)
    return c


# Le chiavi sono i valori di UPGRADE_IDS in src/data/constants.js.
SPRITES = {f"upgrade-{upgrade_id}": (32, 32, draw) for upgrade_id, draw in {
    "scudo-magico": magic_shield, "fiori-potenziati": powered_flowers, "cuore-extra": extra_heart,
    "monete-doppie": double_coins, "scorta-di-fiori": flower_supply, "brindisi-a-catena": chain_toast,
    "scarpe-da-corsa": running_shoes, "mantello-piuma": feather_cape, "paracadute": parachute,
    "calamita": coin_magnet, "seconda-possibilita": second_chance, "ventaglio-di-fiori": flower_fan,
    "fiori-rimbalzanti": bouncing_flowers, "fiore-di-ghiaccio": ice_flower, "pioggia-di-monete": coin_rain,
    "gomma-da-masticare": chewing_gum, "assicurazione": insurance, "suole-chiodate": spiked_soles,
    "doppio-caffe": double_coffee, "ripasso-veloce": quick_review, "biglietto-d-auguri": greeting_card,
}.items()}
