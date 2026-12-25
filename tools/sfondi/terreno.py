"""Caselle di terreno e piattaforme (tiles-<tema>).

Ogni tema descrive il proprio terreno con un dizionario:
  * surface:    stile della copertura in alto (chiavi di SURFACES);
  * cover:      cinque toni della copertura, dal piu' scuro al piu' chiaro;
  * soil:       (fughe, scuro, medio, chiaro) del sottosuolo;
  * soil_style: stile del sottosuolo (chiavi di SOILS), "bricks" se manca;
  * veins, stripes, light: colori in piu', usati solo da alcuni stili.
"""
import numpy as np
from PIL import Image, ImageDraw

from sfondi.scena import PIXEL, mix, rgb

TILE = 24  # 48 pixel logici, dipinti a meta' risoluzione come il resto
STRIP = 3 * TILE  # tre caselle diverse che si susseguono e si richiudono senza giunta


def paint_bricks(image, random, top, bottom, terrain):
    """Filari di blocchi sfalsati, con luce sopra e ombra sotto."""
    joint, dark, middle, light = terrain["soil"]
    draw = ImageDraw.Draw(image)
    draw.rectangle([0, top, image.width, bottom - 1], fill=joint)
    for row, y in enumerate(range(top, bottom, 6)):
        x = 0 if row % 2 else -5
        while x < image.width:
            # I blocchi seguono un passo fisso di 12, cosi' il filare si richiude sulla striscia.
            face = [dark, middle, middle, light][int(random.integers(0, 4))]
            draw.rectangle([x + 1, y + 1, x + 10, y + 4], fill=face)
            draw.line([x + 1, y + 1, x + 10, y + 1], fill=mix(face, light, 0.5))
            draw.line([x + 1, y + 4, x + 10, y + 4], fill=mix(face, joint, 0.5))
            x += 12
    if "veins" in terrain:
        paint_veins(draw, random, image.width, top + 6, bottom, terrain["veins"])


def paint_veins(draw, random, width, top, bottom, colour):
    """Poche fughe incandescenti fra un blocco e l'altro."""
    for y in range(top, bottom, 6):
        for x in range(0, width, 12):
            if random.random() < 0.16:
                draw.line([x, y, x + 6, y], fill=colour)


def paint_ashlar(image, random, top, bottom, terrain):
    """Grandi conci squadrati, da tempio: due filari per casella."""
    joint, dark, middle, light = terrain["soil"]
    draw = ImageDraw.Draw(image)
    draw.rectangle([0, top, image.width, bottom - 1], fill=joint)
    for row, y in enumerate(range(top, bottom, 12)):
        for x in range(-12 if row % 2 else 0, image.width, 24):
            face = mix(dark, middle, random.uniform(0.3, 1))
            # Il concio a cavallo del bordo ha sempre lo stesso tono, altrimenti la giunta si vede.
            face = middle if x < 0 or x + 24 > image.width else face
            draw.rectangle([x + 1, y + 1, x + 23, y + 11], fill=face)
            draw.line([x + 1, y + 1, x + 23, y + 1], fill=light)
            draw.line([x + 1, y + 1, x + 1, y + 11], fill=mix(face, light, 0.6))
            draw.line([x + 1, y + 11, x + 23, y + 11], fill=dark)
            chip = x + int(random.integers(5, 18))
            draw.line([chip, y + 6, chip + 3, y + 6], fill=mix(face, joint, 0.35))


def paint_rock(image, random, top, bottom, terrain):
    """Massi arrotondati incastrati: due filari sfalsati per casella."""
    joint, dark, middle, light = terrain["soil"]
    draw = ImageDraw.Draw(image)
    draw.rectangle([0, top, image.width, bottom - 1], fill=joint)
    for row, y in enumerate(range(top, bottom, 12)):
        left = 6 if row % 2 else 0
        for width in (16, 11, 18, 12, 15):  # la somma e' una striscia intera
            face = mix(dark, middle, random.uniform(0.2, 1))
            for shift in (0, -image.width):  # il masso che esce rientra dall'altra parte
                x = left + shift
                draw.rounded_rectangle([x, y, x + width - 2, y + 10], 3, fill=mix(face, joint, 0.45))
                draw.rounded_rectangle([x, y, x + width - 3, y + 9], 3, fill=face)
                draw.line([x + 3, y + 1, x + width - 7, y + 1], fill=light)
                draw.line([x + 1, y + 3, x + 1, y + 6], fill=mix(face, light, 0.5))
            left += width


def paint_cloud_body(image, random, top, bottom, terrain):
    """Interno di nuvola: sbuffi tondi appena accennati."""
    shade, middle, light, bright = terrain["soil"]
    draw = ImageDraw.Draw(image)
    draw.rectangle([0, top, image.width, bottom - 1], fill=middle)
    for row, y in enumerate(range(top - 2, bottom, 8)):
        for x in range(0, image.width, 18):
            left = x + (9 if row % 2 else 0)
            for shift in (0, -image.width):
                draw.ellipse([left + shift, y, left + 15 + shift, y + 12], fill=shade)
                draw.ellipse([left + shift, y, left + 14 + shift, y + 10], fill=light)
                draw.ellipse([left + 2 + shift, y + 1, left + 9 + shift, y + 5], fill=bright)


def paint_rainbow_layers(image, random, top, bottom, terrain):
    """Strati dei colori dell'arcobaleno, uno ogni quattro pixel: sei strati per casella."""
    draw = ImageDraw.Draw(image)
    for index, y in enumerate(range(top, bottom, 4)):
        colour = mix(terrain["stripes"][index % 6], terrain["soil"][1], 0.22)
        draw.rectangle([0, y, image.width, min(y + 3, bottom - 1)], fill=colour)
        draw.line([0, y, image.width, y], fill=mix(colour, "#ffffff", 0.3))
        for _ in range(3):
            x = int(random.integers(2, image.width - 8))
            draw.line([x, y + 2, x + int(random.integers(2, 6)), y + 2], fill=mix(colour, terrain["soil"][0], 0.35))


def paint_cake(image, random, top, bottom, terrain):
    """Pan di Spagna con uno strato di crema ogni mezza casella."""
    crust, dark, middle, light = terrain["soil"]
    draw = ImageDraw.Draw(image)
    draw.rectangle([0, top, image.width, bottom - 1], fill=middle)
    for _ in range(image.width * (bottom - top) // 14):
        x, y = int(random.integers(1, image.width - 2)), int(random.integers(top, bottom))
        draw.point([(x, y), (x + 1, y)], fill=light if random.random() < 0.5 else dark)
    for y in range(top + 8, bottom, 12):
        draw.rectangle([0, y, image.width, y + 2], fill="#fff0dc")
        draw.line([0, y + 3, image.width, y + 3], fill=crust)


def paint_panels(image, random, top, bottom, terrain):
    """Pannelli metallici di mezza casella, coi bulloni e qualche spia."""
    joint, dark, middle, light = terrain["soil"]
    draw = ImageDraw.Draw(image)
    draw.rectangle([0, top, image.width, bottom - 1], fill=joint)
    for y in range(top, bottom, 12):
        for x in range(0, image.width, 24):
            face = middle if random.random() < 0.6 else dark
            draw.rectangle([x + 1, y + 1, x + 22, y + 10], fill=face)
            draw.line([x + 1, y + 1, x + 22, y + 1], fill=light)
            draw.point([(x + 3, y + 3), (x + 20, y + 3), (x + 3, y + 8), (x + 20, y + 8)], fill=light)
            if random.random() < 0.3:
                draw.rectangle([x + 9, y + 5, x + 14, y + 6], fill=terrain["light"])


def paint_circuits(image, random, top, bottom, terrain):
    """Piastre scure con piste luminose che corrono da una casella all'altra."""
    paint_panels(image, random, top, bottom, terrain)
    draw = ImageDraw.Draw(image)
    dim = mix(terrain["light"], terrain["soil"][1], 0.5)
    for y in range(top + 6, bottom, 12):
        for x in range(0, image.width, 24):
            if random.random() < 0.5:
                draw.line([x + 4, y, x + 12, y, x + 15, y + 3, x + 20, y + 3], fill=dim)
                draw.point([(x + 4, y), (x + 20, y + 3)], fill=terrain["cover"][2])


def paint_toy_blocks(image, random, top, bottom, terrain):
    """Mattoncini a incastro di colori spenti: i colori vivi restano agli oggetti del gioco."""
    joint, _, _, light = terrain["soil"]
    draw = ImageDraw.Draw(image)
    draw.rectangle([0, top, image.width, bottom - 1], fill=joint)
    for row, y in enumerate(range(top, bottom, 12)):
        for column in range(4):
            x = column * 24 - (12 if row % 2 else 0)
            # Il mattoncino a cavallo del bordo e' lo stesso a sinistra e a destra.
            colour = mix(terrain["stripes"][(row * 2 + column % 3) % 6], joint, 0.28)
            draw.rectangle([x + 1, y + 1, x + 22, y + 10], fill=colour)
            draw.line([x + 1, y + 1, x + 22, y + 1], fill=mix(colour, light, 0.6))
            draw.line([x + 1, y + 10, x + 22, y + 10], fill=mix(colour, joint, 0.5))
            for stud in (x + 5, x + 15):
                draw.rectangle([stud, y + 4, stud + 4, y + 7], fill=mix(colour, light, 0.3))


def paint_gears(image, random, top, bottom, terrain):
    """Pannelli scuri con un piccolo ingranaggio d'ottone per casella."""
    paint_panels(image, random, top, bottom, terrain)
    draw = ImageDraw.Draw(image)
    if bottom - top < TILE:
        return
    dim = mix(terrain["light"], terrain["soil"][1], 0.35)
    for x in range(0, image.width, TILE):
        middle_x, middle_y = x + 12, top + 12
        for angle in np.arange(8) * np.pi / 4:
            draw.line([middle_x, middle_y, middle_x + np.cos(angle) * 8, middle_y + np.sin(angle) * 8], fill=dim, width=2)
        draw.ellipse([middle_x - 6, middle_y - 6, middle_x + 6, middle_y + 6], fill=dim)
        draw.ellipse([middle_x - 3, middle_y - 3, middle_x + 3, middle_y + 3], fill=terrain["soil"][0])
        draw.point((middle_x - 4, middle_y - 4), fill=terrain["cover"][3])


def paint_circus_boards(image, random, top, bottom, terrain):
    """Base di pista: losanghe alternate e qualche stella dorata."""
    joint, dark, middle, light = terrain["soil"]
    draw = ImageDraw.Draw(image)
    draw.rectangle([0, top, image.width, bottom - 1], fill=dark)
    for x in range(0, image.width, 12):
        draw.polygon([(x + 6, top), (x + 12, top + 12), (x + 6, top + 24), (x, top + 12)], fill=middle)
        draw.line([(x + 6, top), (x, top + 12)], fill=light)
        draw.line([(x, top + 12), (x + 6, top + 24)], fill=joint)
    for x in range(6, image.width, 24):
        draw.line([x - 2, top + 12, x + 2, top + 12], fill=terrain["light"])
        draw.line([x, top + 10, x, top + 14], fill=terrain["light"])


def paint_book_rows(image, random, top, bottom, terrain):
    """Dorsi di libri fitti: due ripiani per casella."""
    joint, dark, _, light = terrain["soil"]
    draw = ImageDraw.Draw(image)
    draw.rectangle([0, top, image.width, bottom - 1], fill=joint)
    for y in range(top, bottom, 12):
        for x in range(0, image.width, 4):
            colour = mix(str(random.choice(terrain["stripes"])), joint, 0.42)
            book_top = y + int(random.integers(0, 3))
            draw.rectangle([x, book_top, x + 2, y + 9], fill=colour)
            draw.line([x, book_top, x, y + 9], fill=mix(colour, light, 0.35))
            draw.line([x, y + 5, x + 2, y + 5], fill=mix(colour, "#ffd890", 0.3))
        draw.rectangle([0, y + 10, image.width, y + 11], fill=dark)


def paint_drips(image, random, cover, minimum, maximum):
    """Erba o neve che scende dal bordo superiore con lunghezza irregolare."""
    pixels = image.load()
    length = minimum
    for x in range(image.width):
        if x % 2 == 0:
            length = int(random.integers(minimum, maximum + 1))
        for y in range(length + 1):
            tone = 0 if y == length else int(np.clip(4.4 - 4.2 * y / length + random.normal(0, 0.5), 1, 4))
            pixels[x, y] = rgb(cover[tone]) + (255,)
        pixels[x, 0] = rgb(cover[4 if random.random() < 0.55 else 3]) + (255,)


def paint_slabs(image, random, terrain):
    """Lastre di pietra o cotto, una ogni mezza casella."""
    draw = ImageDraw.Draw(image)
    cover = terrain["cover"]
    for x in range(0, image.width, 12):
        face = mix(cover[2], cover[3], random.uniform(0, 0.8))
        draw.rectangle([x, 0, x + 11, 5], fill=face)
        draw.line([x, 0, x + 11, 0], fill=cover[4])
        draw.line([x, 1, x + 10, 1], fill=mix(face, cover[4], 0.4))
        draw.line([x, 5, x + 11, 5], fill=cover[1])
        draw.line([x + 11, 1, x + 11, 5], fill=cover[1])
    draw.line([0, 6, image.width, 6], fill=cover[0])


def paint_grass(image, random, terrain):
    paint_drips(image, random, terrain["cover"], 5, 10)


def paint_snow(image, random, terrain):
    paint_drips(image, random, terrain["cover"], 6, 9)


def paint_sand(image, random, terrain):
    paint_drips(image, random, terrain["cover"], 4, 6)


def paint_gravel(image, random, terrain):
    """Terra battuta e ghiaia, con un bordo in alto ben chiaro: serve nei livelli bui."""
    paint_drips(image, random, terrain["cover"], 3, 6)
    draw = ImageDraw.Draw(image)
    for x in range(1, image.width - 4, 6):
        draw.rectangle([x, 2, x + 2, 3], fill=terrain["cover"][int(random.integers(1, 4))])


def paint_cloud_top(image, random, terrain):
    """Sbuffi bianchi col contorno sotto, uno ogni 12 pixel."""
    draw = ImageDraw.Draw(image)
    cover = terrain["cover"]
    for x in range(0, image.width, 12):
        depth = int(random.integers(7, 11))
        for shift in (0, image.width, -image.width):
            draw.ellipse([x - 2 + shift, depth - 12, x + 13 + shift, depth + 1], fill=cover[1])
            draw.ellipse([x - 2 + shift, depth - 13, x + 13 + shift, depth], fill=cover[3])
    draw.rectangle([0, 0, image.width, 3], fill=cover[4])


def paint_metal_top(image, random, terrain):
    """Lamiera imbullonata, una lastra per casella."""
    draw = ImageDraw.Draw(image)
    cover = terrain["cover"]
    draw.rectangle([0, 0, image.width, 6], fill=cover[2])
    draw.line([0, 0, image.width, 0], fill=cover[4])
    draw.line([0, 1, image.width, 1], fill=cover[3])
    draw.line([0, 5, image.width, 5], fill=cover[1])
    draw.line([0, 6, image.width, 6], fill=cover[0])
    for x in range(0, image.width, 24):
        draw.line([x, 1, x, 5], fill=cover[0])
        draw.point([(x + 4, 3), (x + 12, 3), (x + 20, 3)], fill=cover[0])


def paint_frosting(image, random, terrain):
    """Glassa che cola a gocce tonde, con le codette."""
    draw = ImageDraw.Draw(image)
    cover = terrain["cover"]
    draw.rectangle([0, 0, image.width, 5], fill=cover[2])
    for x in range(0, image.width, 8):
        length = int(random.integers(7, 14))
        draw.rounded_rectangle([x, 2, x + 6, length], 3, fill=cover[1])
        draw.rounded_rectangle([x, 2, x + 5, length - 1], 3, fill=cover[2])
        draw.line([x + 1, 4, x + 1, length - 4], fill=cover[3])
    draw.line([0, 0, image.width, 0], fill=cover[4])
    draw.line([0, 1, image.width, 1], fill=cover[3])
    for x in range(3, image.width - 3, 7):
        colour = str(random.choice(["#ffffff", "#5cc4e8", "#ffe05c", "#9c6cd8"]))
        draw.line([x, 3, x + 2, 3 + int(random.integers(0, 2))], fill=colour)


def paint_neon_top(image, random, terrain):
    """Piastra scura con una riga luminosa: segna senza dubbi dove si cammina."""
    draw = ImageDraw.Draw(image)
    cover = terrain["cover"]
    for y, tone in enumerate((3, 2, 2, 1, 0)):
        draw.line([0, y, image.width, y], fill=cover[tone])
    for x in range(0, image.width, 12):
        draw.point([(x + 2, 0), (x + 3, 0)], fill=cover[4])
        draw.line([x + 6, 5, x + 6, 6], fill=cover[1])


def paint_studs(image, random, terrain):
    """Piastra rossa coi bottoni a incastro."""
    draw = ImageDraw.Draw(image)
    cover = terrain["cover"]
    draw.rectangle([0, 0, image.width, 6], fill=cover[2])
    draw.line([0, 0, image.width, 0], fill=cover[4])
    draw.line([0, 1, image.width, 1], fill=cover[3])
    for x in range(2, image.width, 8):
        draw.rectangle([x, 2, x + 4, 4], fill=cover[3])
        draw.line([x + 4, 2, x + 4, 4], fill=cover[1])
    draw.line([0, 6, image.width, 6], fill=cover[1])
    draw.line([0, 7, image.width, 7], fill=cover[0])


def paint_carpet(image, random, terrain):
    """Tappeto rosso con bordo e frange dorate."""
    draw = ImageDraw.Draw(image)
    wine, dark, red, gold, light = terrain["cover"]
    draw.rectangle([0, 0, image.width, 6], fill=red)
    draw.line([0, 0, image.width, 0], fill=light)
    draw.line([0, 1, image.width, 1], fill=gold)
    draw.line([0, 5, image.width, 5], fill=dark)
    draw.line([0, 6, image.width, 6], fill=gold)
    for x in range(0, image.width, 3):
        draw.line([x, 7, x, 9], fill=gold)
        draw.point((x + 1, 7), fill=wine)


def paint_cobble(image, random, terrain):
    """Acciottolato: sassi tondi, larghi 8 o 10."""
    draw = ImageDraw.Draw(image)
    cover = terrain["cover"]
    draw.rectangle([0, 0, image.width, 7], fill=cover[1])
    x = 0
    for width in (8, 10, 8, 10, 8, 10, 8, 10):  # insieme fanno una striscia intera
        face = mix(cover[2], cover[3], random.uniform(0, 1))
        draw.rounded_rectangle([x, 0, x + width - 2, 6], 2, fill=face)
        draw.line([x + 1, 0, x + width - 3, 0], fill=cover[4])
        x += width
    draw.line([0, 8, image.width, 8], fill=cover[0])


SURFACES = {
    "grass": paint_grass, "snow": paint_snow, "slab": paint_slabs, "sand": paint_sand, "gravel": paint_gravel,
    "cloud": paint_cloud_top, "metal": paint_metal_top, "frosting": paint_frosting, "neon": paint_neon_top,
    "studs": paint_studs, "carpet": paint_carpet, "cobble": paint_cobble,
}
SOILS = {
    "bricks": paint_bricks, "ashlar": paint_ashlar, "rock": paint_rock, "cloud": paint_cloud_body,
    "rainbow": paint_rainbow_layers, "cake": paint_cake, "panels": paint_panels, "circuits": paint_circuits,
    "toy_blocks": paint_toy_blocks, "gears": paint_gears, "circus": paint_circus_boards, "books": paint_book_rows,
}


def paint_soil(image, random, top, bottom, terrain):
    SOILS[terrain.get("soil_style", "bricks")](image, random, top, bottom, terrain)


def paint_cover(image, random, terrain):
    SURFACES[terrain["surface"]](image, random, terrain)


def make_platform(random, terrain):
    """Tre caselle (sinistra, centro, destra) di una piattaforma sospesa, alta 13 pixel."""
    image = Image.new("RGBA", (STRIP, TILE))
    paint_soil(image, random, 1, 13, terrain)
    image.paste((0, 0, 0, 0), (0, 13, STRIP, TILE))  # alcuni stili sbordano sotto
    cover = Image.new("RGBA", (STRIP, TILE))
    paint_cover(cover, random, terrain)
    image.alpha_composite(cover.crop((0, 0, STRIP, 8)))
    draw = ImageDraw.Draw(image)
    ink = mix(terrain["soil"][0], "#000000", 0.45)
    draw.line([0, 12, STRIP, 12], fill=ink)
    for x, inner in ((0, 1), (STRIP - 1, STRIP - 2)):
        draw.line([x, 1, x, 11], fill=ink)
        for corner in ((x, 0), (x, 12), (x, 11)):
            draw.point(corner, fill=(0, 0, 0, 0))
        draw.point((inner, 11), fill=ink)
    return image


def make_tileset(terrain):
    """Striscia di 9 caselle: 3 di superficie, 3 di sottosuolo, 3 di piattaforma."""
    random = np.random.default_rng(71)
    tileset = Image.new("RGBA", (3 * STRIP, TILE))
    surface = Image.new("RGBA", (STRIP, TILE))
    paint_soil(surface, random, 0, TILE, terrain)
    paint_cover(surface, random, terrain)
    soil = Image.new("RGBA", (STRIP, TILE))
    # Il sottosuolo e' piu' scuro: l'occhio deve cadere sulla superficie.
    deeper = {**terrain, "soil": [mix(tone, terrain["soil"][0], 0.35) for tone in terrain["soil"]]}
    paint_soil(soil, random, 0, TILE, deeper)
    for index, strip in enumerate((surface, soil, make_platform(random, terrain))):
        tileset.paste(strip, (index * STRIP, 0))
    return tileset.resize((tileset.width * PIXEL, tileset.height * PIXEL), Image.NEAREST)
