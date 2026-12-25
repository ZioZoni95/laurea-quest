"""Tela e colori comuni a tutti gli sfondi.

Si dipinge a meta' risoluzione e si raddoppia, cosi' i "pixel" restano grandi e netti.
"""
import numpy as np
from PIL import Image

WIDTH, HEIGHT = 960, 270
PIXEL = 2
# Il terreno del gioco copre un quinto dello schermo: la scena, composta fino in fondo alla
# tela, alla fine viene alzata di tante righe. Le prime LIFT righe quindi non si vedono.
LIFT = 36


def rgb(colour):
    return tuple(int(colour[i:i + 2], 16) for i in (1, 3, 5))


def mix(first, second, amount):
    a, b = np.array(rgb(first), float), np.array(rgb(second), float)
    return "#%02x%02x%02x" % tuple(int(round(v)) for v in a + (b - a) * amount)


class Scene:
    """Tela RGBA che si richiude su se stessa in orizzontale."""

    def __init__(self, seed):
        self.image = Image.new("RGBA", (WIDTH, HEIGHT))
        self.random = np.random.default_rng(seed)

    def stamp(self, sprite, x, y):
        """Incolla uno sprite; cio' che esce da un bordo rientra dall'altro."""
        x = int(x) % WIDTH
        for left in (x - WIDTH, x):
            if left + sprite.width > 0:
                layer = Image.new("RGBA", self.image.size)
                layer.paste(sprite, (left, int(y)))
                self.image.alpha_composite(layer)

    def fill(self, mask, colours):
        """Colora i pixel della maschera; colours ha forma (HEIGHT, WIDTH, 3) o e' un colore."""
        pixels = np.asarray(self.image).copy()
        if isinstance(colours, str):
            colours = np.broadcast_to(np.array(rgb(colours)), (HEIGHT, WIDTH, 3))
        pixels[mask, :3] = colours[mask]
        pixels[mask, 3] = 255
        self.image = Image.fromarray(pixels, "RGBA")

    def result(self):
        lifted = np.roll(np.asarray(self.image), -LIFT, axis=0).copy()
        lifted[-LIFT:] = lifted[-LIFT - 1]  # sotto resta il colore pieno del primo piano
        return Image.fromarray(lifted, "RGBA").resize((WIDTH * PIXEL, HEIGHT * PIXEL), Image.NEAREST)


def dither(shape):
    """Matrice di Bayer 4x4 ripetuta: rende le sfumature a retino, come nei giochi a 16 bit."""
    bayer = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16
    rows, columns = shape
    return np.tile(bayer, (rows // 4 + 1, columns // 4 + 1))[:rows, :columns]
