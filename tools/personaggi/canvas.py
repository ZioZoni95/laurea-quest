"""Tela in pixel art: forme con volume, contorno scuro e luce dall'alto a sinistra.

Ogni forma e' una sagoma (maschera) riempita con una scala di toni ricavata da un solo colore.
Le coordinate sono pixel a bassa risoluzione, anche decimali; disegna_personaggi.py ingrandisce poi
di SCALE volte senza interpolare. L'ordine delle chiamate e' l'ordine di sovrapposizione: prima cio' che sta dietro.
"""
import math

from PIL import Image, ImageChops, ImageDraw

INK = (10, 9, 24)
WHITE = (250, 250, 245)
SHADOW_TINT = (22, 10, 44)
LIGHT_TINT = (255, 244, 196)

DEFAULT_MARGIN = 6 # pixel liberi attorno al disegno: le forme possono sporgere un poco senza tagli netti
SCALE = 2          # ingrandimento finale
SUPERSAMPLE = 4    # le sagome si disegnano piu' grandi e poi si riducono, per bordi regolari

# Soglie di luminosita' che separano i toni, dal piu' scuro al piu' chiaro.
TONE_THRESHOLDS = (0.17, 0.36, 0.66, 0.86)


def mix(color, other, amount):
    return tuple(round(a + (b - a) * amount) for a, b in zip(color, other))


def brighter(color, factor):
    """Piu' luce senza perdere la tinta: mescolando solo col bianco i colori scuri diventano grigi."""
    return tuple(min(255, round(channel * factor)) for channel in color)


def tone_ramp(color):
    """Cinque toni: due ombre fredde, il colore, due luci calde."""
    return (
        mix(color, SHADOW_TINT, 0.52),
        mix(color, SHADOW_TINT, 0.27),
        color,
        mix(brighter(color, 1.18), LIGHT_TINT, 0.14),
        mix(brighter(color, 1.36), LIGHT_TINT, 0.32),
    )


def edge_color(color):
    return mix(color, SHADOW_TINT, 0.78)


def smooth_curve(points, closed, steps=8):
    """Curva di Catmull-Rom che passa per tutti i punti."""
    count = len(points)
    if count < 3:
        return list(points)
    curve = []
    for i in range(count if closed else count - 1):
        if closed:
            p0, p1, p2, p3 = (points[(i + k) % count] for k in (-1, 0, 1, 2))
        else:
            p0, p1, p2, p3 = (points[min(max(i + k, 0), count - 1)] for k in (-1, 0, 1, 2))
        for step in range(steps):
            t = step / steps
            curve.append(tuple(
                0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
                for a, b, c, d in zip(p0, p1, p2, p3)
            ))
    if not closed:
        curve.append(points[-1])
    return curve


def _noise(x, y):
    """Rumore ripetibile fra -1 e 1: lo stesso disegno esce identico a ogni esecuzione."""
    value = math.sin(x * 127.1 + y * 311.7) * 43758.5453
    return (value - math.floor(value)) * 2 - 1


def _box_blur_rows(rows, radius):
    size = 2 * radius + 1
    result = []
    for row in rows:
        padded = [0.0] * (radius + 1) + row + [0.0] * radius
        total = sum(padded[:size])
        blurred = []
        for i in range(len(row)):
            total += padded[i + size] - padded[i]
            blurred.append(total / size)
        result.append(blurred)
    return result


def _height_map(mask, radius):
    """Rilievo della sagoma: sfocandola, il bordo diventa un pendio e l'interno resta piano."""
    width, height = mask.size
    data = mask.tobytes()
    rows = [[data[y * width + x] / 255 for x in range(width)] for y in range(height)]
    for _ in range(2):
        rows = _box_blur_rows(rows, radius)
        rows = [list(column) for column in zip(*_box_blur_rows([list(c) for c in zip(*rows)], radius))]
    return rows


class Canvas:
    def __init__(self, width, height, margin=DEFAULT_MARGIN):
        self.margin = margin
        self.size = (width + self.margin * 2, height + self.margin * 2)
        self.image = Image.new("RGBA", self.size, (0, 0, 0, 0))

    # --- Sagome ------------------------------------------------------------------------

    def _mask(self, draw_shape):
        width, height = self.size
        big = Image.new("L", (width * SUPERSAMPLE, height * SUPERSAMPLE), 0)
        draw_shape(ImageDraw.Draw(big))
        return big.resize(self.size, Image.BOX).point(lambda v: 255 if v >= 128 else 0)

    def polygon_mask(self, points):
        scaled = [((x + self.margin) * SUPERSAMPLE, (y + self.margin) * SUPERSAMPLE) for x, y in points]
        return self._mask(lambda draw: draw.polygon(scaled, fill=255))

    def ellipse_mask(self, x, y, rx, ry, angle=0):
        turn = math.radians(angle)
        points = []
        for i in range(48):
            a = i * math.tau / 48
            dx, dy = rx * math.cos(a), ry * math.sin(a)
            points.append((x + dx * math.cos(turn) - dy * math.sin(turn), y + dx * math.sin(turn) + dy * math.cos(turn)))
        return self.polygon_mask(points)

    def limb_mask(self, points, width):
        """Tratto morbido; `width` e' un numero oppure (spessore iniziale, spessore finale)."""
        start, end = width if isinstance(width, tuple) else (width, width)
        curve = [(x + self.margin, y + self.margin) for x, y in smooth_curve(points, closed=False)]

        def draw_shape(draw):
            for i in range(len(curve) - 1):
                (x0, y0), (x1, y1) = curve[i], curve[i + 1]
                steps = max(1, math.ceil(math.dist(curve[i], curve[i + 1]) * SUPERSAMPLE / 2))
                for step in range(steps + 1):
                    t = step / steps
                    x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
                    radius = (start + (end - start) * (i + t) / (len(curve) - 1)) / 2
                    draw.ellipse([(x - radius) * SUPERSAMPLE, (y - radius) * SUPERSAMPLE,
                                  (x + radius) * SUPERSAMPLE, (y + radius) * SUPERSAMPLE], fill=255)
        return self._mask(draw_shape)

    @staticmethod
    def union(*masks):
        result = masks[0]
        for mask in masks[1:]:
            result = ImageChops.lighter(result, mask)
        return result

    def ring_mask(self, x, y, outer, inner):
        """Anello rotondo: si puo' vedere attraverso il foro."""
        return ImageChops.subtract(self.ellipse_mask(x, y, outer, outer), self.ellipse_mask(x, y, inner, inner))

    def erase(self, mask):
        self.image.paste((0, 0, 0, 0), (0, 0), mask)

    # --- Riempimento -------------------------------------------------------------------

    def fill(self, mask, color, *, shade=True, edge=True, grain=0.05, volume=1.0, inside=None, light=0.0):
        """Colora una sagoma. Restituisce la maschera, utile per ritagliarci dentro i dettagli.

        volume: quanto e' largo il bordo arrotondato; light: schiarisce (+) o scurisce (-) tutto;
        inside: maschera che limita il disegno; edge: contorno scuro verso cio' che sta dietro.
        """
        if inside is not None:
            mask = ImageChops.multiply(mask, inside)
        box = mask.getbbox()
        if box is None:
            return mask
        if edge:
            self._draw_edge(mask, edge_color(color), inside)
        if not shade:
            self.image.paste(color + (255,), (0, 0), mask)
            return mask

        x0, y0, x1, y1 = box
        part = mask.crop(box)
        width, height = part.size
        radius = max(1, round(min(width, height) * 0.2 * volume))
        blur_margin = radius * 2 + 1
        padded = Image.new("L", (width + blur_margin * 2, height + blur_margin * 2), 0)
        padded.paste(part, (blur_margin, blur_margin))
        relief = _height_map(padded, radius)
        ramp = tone_ramp(color)
        pixels = self.image.load()
        inside_part = part.load()
        for y in range(height):
            for x in range(width):
                if not inside_part[x, y]:
                    continue
                px, py = x + blur_margin, y + blur_margin
                slope_x = relief[py][px + 1] - relief[py][px - 1]
                slope_y = relief[py + 1][px] - relief[py - 1][px]
                value = 0.5 + (slope_x * 0.45 + slope_y * 0.62) * radius * 0.95
                # Luce d'insieme: alto a sinistra piu' chiaro, basso a destra piu' scuro.
                value += 0.12 - 0.09 * x / width - 0.15 * y / height
                value += light + grain * _noise(x0 + x, y0 + y)
                tone = sum(value > threshold for threshold in TONE_THRESHOLDS)
                pixels[x0 + x, y0 + y] = ramp[tone] + (255,)
        return mask

    def _draw_edge(self, mask, color, inside):
        """Contorno di un pixel, solo dove la forma copre qualcosa di gia' disegnato."""
        ring = Image.new("L", self.size, 0)
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            shifted = Image.new("L", self.size, 0)
            shifted.paste(mask, (dx, dy))
            ring = ImageChops.lighter(ring, shifted)
        ring = ImageChops.subtract(ring, mask)
        painted = self.image.getchannel("A").point(lambda a: 255 if a else 0)
        ring = ImageChops.multiply(ring, painted)
        if inside is not None:
            ring = ImageChops.multiply(ring, inside)
        self.image.paste(color + (255,), (0, 0), ring)

    # --- Forme pronte ------------------------------------------------------------------

    def ellipse(self, x, y, rx, ry, color, angle=0, **options):
        return self.fill(self.ellipse_mask(x, y, rx, ry, angle), color, **options)

    def blob(self, points, color, **options):
        """Forma chiusa con i contorni morbidi."""
        return self.fill(self.polygon_mask(smooth_curve(points, closed=True)), color, **options)

    def poly(self, points, color, **options):
        return self.fill(self.polygon_mask(points), color, **options)

    def rect(self, x, y, width, height, color, radius=0, **options):
        def draw_shape(draw):
            left, top = (x + self.margin) * SUPERSAMPLE, (y + self.margin) * SUPERSAMPLE
            draw.rounded_rectangle([left, top, left + width * SUPERSAMPLE - 1, top + height * SUPERSAMPLE - 1],
                                   radius * SUPERSAMPLE, fill=255)
        return self.fill(self._mask(draw_shape), color, **options)

    def limb(self, points, width, color, **options):
        return self.fill(self.limb_mask(points, width), color, **options)

    def line(self, points, color, width=1, inside=None):
        """Segno piatto e sottile: pieghe, bocche, venature."""
        if width > 1:
            return self.fill(self.limb_mask(points, width), color, shade=False, edge=False, inside=inside)
        mask = Image.new("L", self.size, 0)
        curve = [(math.floor(x) + self.margin, math.floor(y) + self.margin) for x, y in smooth_curve(points, closed=False)]
        ImageDraw.Draw(mask).line(curve, fill=255)
        return self.fill(mask, color, shade=False, edge=False, inside=inside)

    def dots(self, points, color, inside=None):
        mask = Image.new("L", self.size, 0)
        ImageDraw.Draw(mask).point([(math.floor(x) + self.margin, math.floor(y) + self.margin) for x, y in points], fill=255)
        return self.fill(mask, color, shade=False, edge=False, inside=inside)

    def translucent(self, mask, color, alpha):
        """Velo semitrasparente: aloni, vetri, fumo. Va sotto o sopra senza contorno."""
        layer = Image.new("RGBA", self.size, color + (0,))
        layer.putalpha(mask.point(lambda v: alpha if v else 0))
        self.image = Image.alpha_composite(self.image, layer)

    # --- Particolari ricorrenti --------------------------------------------------------

    def eye(self, x, y, size=3.0, look=0.35, color=INK, white=WHITE, angry=False, brow=INK):
        """Occhio ovale; `look` sposta la pupilla (positivo = destra)."""
        ball = self.ellipse(x, y, size * 0.78, size, white, shade=False)
        self.ellipse(x + look * size * 0.8, y + size * 0.1, size * 0.45, size * 0.62, color, shade=False, edge=False, inside=ball)
        glint = (x + look * size * 0.8 - size * 0.2, y - size * 0.35)
        if size < 6:
            self.dots([glint], WHITE)
        else:
            self.ellipse(*glint, size * 0.2, size * 0.22, WHITE, shade=False, edge=False)
        if angry:
            self.line([(x - size, y - size * 1.25), (x + size, y - size * 0.55)], brow, max(1, size * 0.55))

    def mouth(self, points, color=INK):
        self.line(points, color)

    def scales(self, mask, color, step=5):
        """File sfalsate di archetti: piume o squame dentro `mask`."""
        left, top, right, bottom = (value - self.margin for value in mask.getbbox())
        for row, y in enumerate(range(top + step, bottom, step)):
            for x in range(left - (row % 2) * step // 2, right, step):
                self.dots([(x, y), (x + 1, y + 1), (x + 2, y + 1), (x + 3, y)], color, inside=mask)

    def shine(self, points):
        """Riflesso netto, per superfici lucide."""
        self.dots(points, WHITE)

    def mirrored(self, axis_x):
        """Copia nella meta' destra cio' che sta a sinistra di `axis_x` (disegni simmetrici)."""
        axis = axis_x + self.margin
        half = self.image.crop((0, 0, axis, self.size[1])).transpose(Image.FLIP_LEFT_RIGHT)
        self.image.paste(half, (axis, 0))

    # --- Uscita ------------------------------------------------------------------------

    def add_outline(self, color=INK):
        """Contorno esterno di un pixel attorno a tutta la figura (i veli trasparenti ne sono esclusi)."""
        solid = self.image.getchannel("A").point(lambda a: 255 if a == 255 else 0)
        ring = Image.new("L", self.size, 0)
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            shifted = Image.new("L", self.size, 0)
            shifted.paste(solid, (dx, dy))
            ring = ImageChops.lighter(ring, shifted)
        ring = ImageChops.subtract(ring, solid)
        self.image.paste(color + (255,), (0, 0), ring)
