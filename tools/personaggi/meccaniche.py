"""Congegni dei livelli. Misure in caselle (24 pixel a bassa risoluzione = 48 nel gioco).

SPRITES associa a ogni nome (larghezza, altezza, disegno): il PNG esce esattamente di quella misura,
quindi le forme stanno almeno un pixel dentro il bordo, che serve al contorno.
"""
import math

from .canvas import INK, WHITE, Canvas, mix

STONE = (112, 118, 172)
STEEL = (150, 160, 184)
DARK = (58, 60, 94)
GOLD = (240, 186, 56)
WALL_X_COLOR = (216, 66, 72)
WALL_Y_COLOR = (58, 140, 220)


def block():
    """Pietra incisa con la doppia freccia: si spinge, non si rompe come la cassa."""
    c = Canvas(24, 24)
    c.rect(1, 1, 22, 22, STONE, 3)
    c.rect(4, 4, 16, 16, mix(STONE, INK, 0.3), 2, light=-0.1)
    c.rect(5, 5, 14, 14, mix(STONE, WHITE, 0.08), 1)
    for side in (-1, 1):
        x = lambda distance: 12 + side * distance
        c.poly([(x(7), 12), (x(3), 7.6), (x(3), 10.6), (x(0), 10.6), (x(0), 13.4), (x(3), 13.4), (x(3), 16.4)], GOLD, shade=False, edge=False)
    for x, y in ((2, 2), (20, 2), (2, 20), (20, 20)):
        c.rect(x, y, 2, 2, mix(STONE, WHITE, 0.5), shade=False, edge=False)
    c.line([(6, 20), (8, 21), (9, 20)], mix(STONE, INK, 0.5))
    return c


def button(pressed):
    c = Canvas(24, 8)
    top = 3 if pressed else 1
    color = (92, 214, 110) if pressed else (232, 62, 62)
    c.rect(4, top, 16, 6, color, 2)
    if not pressed:
        c.line([(6, 2), (13, 2)], WHITE)
    c.rect(1, 5, 22, 2, STEEL, 1)
    return c


def door():
    c = Canvas(24, 48)
    c.rect(1, 1, 22, 46, DARK, 2)
    for x in (3, 12.6):                                                   # due ante
        c.rect(x, 3, 8.6, 43, STEEL, 1)
        for y in (6, 31):
            c.rect(x + 1.6, y, 5, 11, mix(STEEL, INK, 0.25), 1, light=-0.1)
    for y in (4, 44):
        c.dots([(4, y), (10, y), (14, y), (20, y)], mix(STEEL, WHITE, 0.6))
    c.rect(2, 20, 20, 8, GOLD, 1)                                         # traversa con serratura
    c.ellipse(12, 24, 5, 5, mix(GOLD, INK, 0.25))
    c.ellipse(12, 23, 1.7, 1.7, INK, shade=False)
    c.rect(11.4, 23, 1.6, 4, INK, shade=False, edge=False)
    return c


def spring():
    c = Canvas(24, 18)
    c.rect(2, 14, 20, 3, DARK, 1)
    for y in (12.4, 9.4, 6.4):                                            # spire viste un po' dall'alto
        c.ellipse(12, y, 7.6, 1.9, mix(STEEL, WHITE, 0.25))
        c.line([(8, y + 0.2), (15, y + 0.2)], mix(STEEL, INK, 0.55))
    c.rect(1, 1, 22, 4, (240, 84, 72), 2)
    c.line([(4, 2), (14, 2)], (255, 206, 180))
    return c


def pipe():
    """Imbocco grigio con una fascia liscia al centro, dove il gioco disegna numero e colore."""
    c = Canvas(24, 24)
    c.rect(3, 8, 18, 15, STEEL, volume=1.6)
    c.rect(4, 11, 16, 9, mix(STEEL, WHITE, 0.3), 1, light=0.05)
    c.rect(1, 1, 22, 8, STEEL, 2, volume=1.4)
    c.ellipse(12, 3.4, 8.6, 1.7, (26, 26, 48), shade=False)
    c.dots([(3, 7), (20, 7)], WHITE)
    return c


def laser():
    """Casella intera: ugello in basso e in alto, spazio libero in mezzo per il raggio."""
    c = Canvas(24, 24)
    for flip in (False, True):
        y = lambda value: 24 - value if flip else value
        c.poly([(3, y(23)), (21, y(23)), (18, y(18)), (6, y(18))], DARK)
        c.poly([(8, y(19)), (16, y(19)), (14.6, y(15)), (9.4, y(15))], STEEL)
        c.rect(10, y(16.6) if flip else 14.6, 4, 2, (255, 70, 90), shade=False)
        c.dots([(5, y(21) - (1 if flip else 0)), (18, y(21) - (1 if flip else 0))], GOLD)
    return c


def moving_platform():
    c = Canvas(48, 12)
    c.rect(1, 1, 46, 7, STEEL, 2)
    c.rect(3, 4, 42, 3, GOLD, 1)
    for x in range(5, 44, 6):
        c.poly([(x + 2, 4), (x + 4, 4), (x + 2, 7), (x, 7)], INK, shade=False, edge=False)
    c.line([(3, 2), (44, 2)], WHITE)
    for x in (12, 36):                                                    # propulsori
        c.rect(x - 4, 8, 8, 2, DARK, 1)
        c.rect(x - 2.6, 9.6, 5, 1.6, (110, 220, 250), shade=False)
    return c


def cloud_platform():
    c = Canvas(24, 12)
    white = (240, 246, 255)
    for x, y, r in ((4.4, 7, 3.2), (9, 8, 3), (15, 8, 3), (19.6, 7, 3.2), (17, 4.6, 3.4), (7, 4.6, 3.4), (12, 4.4, 3.4)):
        c.ellipse(x, y, r, min(r, 10.6 - y), white, edge=False)
    c.line([(3, 9), (6, 10), (9, 9), (12, 10), (15, 9), (18, 10), (21, 9)], (164, 186, 226))
    c.dots([(9, 6), (10, 7), (15, 6), (14, 7)], (176, 196, 232))
    return c


def rainbow_smooth():
    """Colori caldi, bordo liscio e stella al centro."""
    c = Canvas(24, 8)
    band = c.rect(1, 1, 22, 6, (246, 132, 50), 3)
    c.line([(0, 1), (24, 1)], (236, 70, 92), 1, inside=band)
    c.line([(0, 2), (24, 2)], (236, 70, 92), 1, inside=band)
    c.line([(0, 5), (24, 5)], (252, 218, 90), 1, inside=band)
    c.line([(0, 6), (24, 6)], (252, 218, 90), 1, inside=band)
    c.poly([(12, 0.6), (13.2, 3), (16, 3), (13.8, 4.6), (14.6, 7.2), (12, 5.6), (9.4, 7.2), (10.2, 4.6), (8, 3), (10.8, 3)], WHITE, shade=False)
    return c


def rainbow_jagged():
    """Colori freddi, bordo a punte di cristallo e rombi."""
    c = Canvas(24, 8)
    points = [(1, 1), (23, 1), (23, 4)] + [(x, 7 if i % 2 == 0 else 3.6) for i, x in enumerate(range(21, 2, -3))] + [(1, 4)]
    band = c.poly(points, (70, 150, 236), shade=False)
    c.line([(0, 1), (24, 1)], (190, 250, 220), 1, inside=band)
    c.line([(0, 2), (24, 2)], (76, 206, 140), 1, inside=band)
    c.line([(0, 5), (24, 5)], (146, 96, 220), 1, inside=band)
    c.line([(0, 6), (24, 6)], (146, 96, 220), 1, inside=band)
    for x in (6, 18):
        c.dots([(x, 2), (x - 1, 3), (x, 3), (x + 1, 3), (x, 4)], WHITE)
    return c


def shot():
    c = Canvas(12, 12)
    for index in range(8):
        a = math.tau * index / 8
        c.poly([(6 + 3.4 * math.cos(a - 0.5), 6 + 3.4 * math.sin(a - 0.5)), (6 + 5.4 * math.cos(a), 6 + 5.4 * math.sin(a)),
                (6 + 3.4 * math.cos(a + 0.5), 6 + 3.4 * math.sin(a + 0.5))], (230, 60, 110), shade=False, edge=False)
    c.ellipse(6, 6, 4, 4, (236, 74, 120), edge=False)
    c.ellipse(6, 6, 2.6, 2.6, (255, 190, 90), shade=False, edge=False)
    c.ellipse(5.4, 5.4, 1.2, 1.2, WHITE, shade=False, edge=False)
    return c


def conveyor():
    """Nastro verso destra, senza bordi ai lati: caselle vicine formano un nastro continuo."""
    c = Canvas(24, 24)
    c.rect(-4, 1, 32, 22, DARK)
    c.rect(-4, 1, 32, 7, (84, 88, 122))
    for x in (-2, 10, 22):
        c.poly([(x, 2), (x + 4, 2), (x + 7, 4.5), (x + 4, 7), (x, 7), (x + 3, 4.5)], GOLD, shade=False, edge=False)
    for x in (6, 18):
        c.ellipse(x, 14, 4.6, 4.6, STEEL)
        c.ellipse(x, 14, 1.6, 1.6, DARK, shade=False)
    c.rect(-4, 20, 32, 3, mix(DARK, INK, 0.4), edge=False)
    return c


def cannon():
    """Bocca verso l'alto a destra: e' la direzione in cui spara l'eroe."""
    c = Canvas(32, 32)
    blue = (66, 104, 190)
    c.limb([(10, 21), (21, 10)], (17, 14), blue)
    c.limb([(18, 5), (27, 14)], 5, GOLD)
    c.ellipse(24, 8, 6, 3, (20, 18, 40), angle=45, shade=False)
    c.poly([(11, 13), (12, 16), (15, 16), (13, 18), (14, 21), (11, 19), (8, 21), (9, 18), (7, 16), (10, 16)], (255, 220, 90), shade=False)
    c.limb([(4, 15), (1.6, 11)], 1.6, (240, 226, 190))                    # miccia
    c.ellipse(2.4, 9, 2, 2, (250, 120, 50))
    c.poly([(3, 30), (8, 20), (24, 22), (28, 30)], (196, 62, 60))
    c.ellipse(15, 24.6, 6.4, 6.4, GOLD)
    c.ellipse(15, 24.6, 3.6, 3.6, (196, 62, 60))
    c.ellipse(15, 24.6, 1.4, 1.4, GOLD, shade=False)
    return c


def sliding_block():
    """Cubetto di ghiaccio: trasparente, con una stella dentro e le scie di chi scivola."""
    c = Canvas(24, 24)
    ice = (124, 214, 244)
    c.rect(1, 1, 22, 22, ice, 5)
    c.rect(4, 4, 16, 16, mix(ice, WHITE, 0.35), 4, edge=False)
    c.poly([(12, 5.6), (14, 10), (18.6, 10.4), (15.2, 13.4), (16.4, 18), (12, 15.4), (7.6, 18), (8.8, 13.4), (5.4, 10.4), (10, 10)], (66, 146, 220))
    c.line([(3, 9), (9, 3)], WHITE, 1.8)
    c.line([(3, 13), (5, 11)], WHITE)
    c.line([(6, 20), (10, 20)], WHITE)
    c.line([(13, 20), (17, 20)], WHITE)
    return c


def key():
    c = Canvas(14, 20)
    masks = [c.ring_mask(7, 6.4, 5.4, 2), c.polygon_mask([(5.4, 11), (8.6, 11), (8.6, 19), (5.4, 19)])]
    masks += [c.polygon_mask([(8, y), (12.4, y), (12.4, y + 2), (8, y + 2)]) for y in (13, 16.6)]
    c.fill(c.union(*masks), GOLD, volume=0.5)
    c.dots([(3, 5), (3, 4), (4, 3)], WHITE)
    return c


def lock():
    """Lucchetto su catene incrociate; `door`, che si apre coi pulsanti, e' invece una porta grigia."""
    c = Canvas(24, 24)
    c.rect(1, 1, 22, 22, (124, 70, 58), 2)
    for start, step in (((3, 3), 1), ((21, 3), -1)):
        for k in range(5):
            c.ellipse(start[0] + step * k * 4.5, start[1] + k * 4.5, 2.3, 1.7, STEEL, angle=45 * step)
    c.fill(c.ring_mask(12, 9.6, 5.4, 3), mix(STEEL, WHITE, 0.3))
    c.rect(5, 10, 14, 11, GOLD, 2)
    c.ellipse(12, 14, 2, 2, INK, shade=False, edge=False)
    c.poly([(11.4, 14), (12.8, 14), (13.4, 18.4), (10.6, 18.4)], INK, shade=False, edge=False)
    return c


def lever(side):
    """`side` -1 a sinistra, 1 a destra; anche il pomello cambia colore, come i muri che comanda."""
    c = Canvas(24, 24)
    top = 12 + side * 7
    c.limb([(12, 18), (top, 6)], 3, STEEL)
    c.ellipse(top, 5, 4, 4, WALL_X_COLOR if side < 0 else WALL_Y_COLOR)
    c.dots([(top - 2, 3), (top - 1, 3)], WHITE)
    c.blob([(3, 21), (5, 16), (12, 14), (19, 16), (21, 21)], DARK)
    c.rect(1, 19.6, 22, 3.4, GOLD, 1)
    return c


def wall_x():
    """Muro rosso con una croce di travi."""
    c = Canvas(24, 24)
    c.rect(1, 1, 22, 22, WALL_X_COLOR)
    c.rect(4, 4, 16, 16, mix(WALL_X_COLOR, INK, 0.45), light=-0.1)
    c.limb([(4, 4), (20, 20)], 4, mix(WALL_X_COLOR, WHITE, 0.3))
    c.limb([(20, 4), (4, 20)], 4, mix(WALL_X_COLOR, WHITE, 0.3))
    for x, y in ((3, 3), (20, 3), (3, 20), (20, 20), (11.6, 11.6)):
        c.rect(x, y, 1.6, 1.6, WHITE, shade=False, edge=False)
    return c


def wall_y():
    """Muro azzurro ad angoli tondi con tre anelli."""
    c = Canvas(24, 24)
    c.rect(1, 1, 22, 22, WALL_Y_COLOR, 7)
    c.fill(c.ring_mask(12, 12, 9, 6.6), mix(WALL_Y_COLOR, WHITE, 0.55))
    c.ellipse(12, 12, 4, 4, mix(WALL_Y_COLOR, WHITE, 0.55))
    c.ellipse(12, 12, 1.6, 1.6, mix(WALL_Y_COLOR, INK, 0.5), shade=False)
    return c


def fragile():
    """Cassa chiara, sfondata agli spigoli e piena di crepe."""
    c = Canvas(24, 24)
    wood, crack = (226, 190, 136), (74, 40, 40)
    c.poly([(1, 3), (5, 1), (14, 1), (16, 3), (18, 1), (23, 1), (23, 13), (21, 15), (23, 17), (23, 23), (9, 23), (7, 21), (5, 23), (1, 21)], wood)
    for y in (8, 15):
        c.line([(1, y), (22, y)], mix(wood, INK, 0.45))
    for path in ([(15, 1), (12, 7), (15, 11), (10, 15), (13, 22)], [(12, 8), (6, 10), (2, 7)], [(14, 12), (20, 13), (22, 10)], [(10, 15), (5, 18)]):
        for a, b in zip(path, path[1:]):
            c.line([a, b], crack, 1.5 if path[0] == (15, 1) else 1)
    for x, y in ((3, 4), (20, 4), (3, 19), (20, 20)):
        c.dots([(x, y)], (120, 90, 80))
    return c


SPRITES = {
    "conveyor": (24, 24, conveyor),
    "cannon": (32, 32, cannon),
    "sliding-block": (24, 24, sliding_block),
    "key": (14, 20, key),
    "lock": (24, 24, lock),
    "lever-left": (24, 24, lambda: lever(-1)),
    "lever-right": (24, 24, lambda: lever(1)),
    "wall-x": (24, 24, wall_x),
    "wall-y": (24, 24, wall_y),
    "fragile": (24, 24, fragile),
    "block": (24, 24, block),
    "button-up": (24, 8, lambda: button(pressed=False)),
    "button-down": (24, 8, lambda: button(pressed=True)),
    "door": (24, 48, door),
    "spring": (24, 18, spring),
    "pipe": (24, 24, pipe),
    "laser": (24, 24, laser),
    "moving-platform": (48, 12, moving_platform),
    "cloud-platform": (24, 12, cloud_platform),
    "rainbow-a": (24, 8, rainbow_smooth),
    "rainbow-b": (24, 8, rainbow_jagged),
    "shot": (12, 12, shot),
}
