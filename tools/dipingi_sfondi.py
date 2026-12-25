#!/usr/bin/env python3
"""Sfondi del gioco dipinti in pixel art; i temi stanno in tools/sfondi/.

Uso:          python3 tools/dipingi_sfondi.py            (tutti i temi)
              python3 tools/dipingi_sfondi.py lava tubi  (solo questi)
Dipendenze:   Pillow, numpy, scipy. Serve anche assets/university.png, creato da estrai_sprite.py.

Per ogni tema produce tre immagini:
  * bg-<tema>:    scena lontana, opaca, 1920x540;
  * mid-<tema>:   strutture vicine, trasparente, 1920x540, che nel gioco scorre piu' in fretta;
  * tiles-<tema>: caselle di terreno e piattaforme (vedi sfondi/terreno.py).

Gli sfondi si ripetono in orizzontale senza giunta grazie a due regole: i profili (monti, dune)
sono somme di seni con un numero intero di periodi, e ogni oggetto passa da Scene.stamp, che
lo ripete oltre il bordo. Il caso e' a seme fisso: rilanciare lo script da' la stessa immagine.

Per aggiungere un tema: un modulo in sfondi/ con paint_far(), paint_near() e TERRAIN, piu'
una riga in NEW_THEMES.
"""
import sys

from PIL import Image

from genera_elenco_sprite import ASSETS_DIR, write_sprite_index
from sfondi import (
    tema_abisso, tema_arcobaleno, tema_biblioteca, tema_ciber, tema_circo, tema_deserto, tema_dolciumi,
    tema_giocattoli, tema_lava, tema_miniera, tema_nuvole, tema_orologi, tema_spazio, tema_spettrale,
    tema_tubi, tema_villaggio, temi_prima_versione as first,
)
from sfondi.terreno import make_tileset

FIRST_THEMES = {
    "campus": (first.campus_far, first.campus_near),
    "tramonto": (first.tramonto_far, first.tramonto_near),
    "neve": (first.neve_far, first.neve_near),
    "notte": (first.notte_far, first.notte_near),
    "giungla": (first.giungla_far, first.giungla_near),
    "aperitivo": (first.aperitivo_far, first.aperitivo_near),
}
NEW_THEMES = {
    "spettrale": tema_spettrale,
    "lava": tema_lava,
    "nuvole": tema_nuvole,
    "miniera": tema_miniera,
    "arcobaleno": tema_arcobaleno,
    "tubi": tema_tubi,
    "abisso": tema_abisso,
    "deserto": tema_deserto,
    "dolciumi": tema_dolciumi,
    "spazio": tema_spazio,
    "giocattoli": tema_giocattoli,
    "orologi": tema_orologi,
    "circo": tema_circo,
    "biblioteca": tema_biblioteca,
    "ciber": tema_ciber,
    "villaggio": tema_villaggio,
}
# Questi mostrano l'edificio ritagliato dal poster: la loro scena lontana lo riceve come argomento.
THEMES_WITH_UNIVERSITY = ("campus", "villaggio")
ALL_THEMES = [*FIRST_THEMES, *NEW_THEMES]


def paint_theme(theme, university):
    """Restituisce (scena lontana, scena vicina, caselle)."""
    if theme in NEW_THEMES:
        module = NEW_THEMES[theme]
        paint_far, paint_near, terrain = module.paint_far, module.paint_near, module.TERRAIN
    else:
        paint_far, paint_near = FIRST_THEMES[theme]
        terrain = first.TERRAIN[theme]
    far = paint_far(university) if theme in THEMES_WITH_UNIVERSITY else paint_far()
    near = paint_near()
    return far.result(), near.result(), make_tileset(terrain)


def compress(image):
    if image.getchannel("A").getextrema()[0] == 255:
        return image.convert("RGB").quantize(256, dither=Image.Dither.NONE)
    return image.quantize(128, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)


def save_backgrounds(university, themes=ALL_THEMES):
    """Dipinge i temi e ne salva le immagini; l'elenco degli sprite va aggiornato a parte."""
    for theme in themes:
        for prefix, image in zip(("bg", "mid", "tiles"), paint_theme(theme, university)):
            compress(image).save(ASSETS_DIR / f"{prefix}-{theme}.png", optimize=True)


def main():
    themes = sys.argv[1:] or ALL_THEMES
    unknown = [theme for theme in themes if theme not in ALL_THEMES]
    if unknown:
        sys.exit(f"Temi sconosciuti: {', '.join(unknown)}. Disponibili: {', '.join(ALL_THEMES)}")
    with Image.open(ASSETS_DIR / "university.png") as university:
        save_backgrounds(university.convert("RGBA"), themes)
    write_sprite_index()


if __name__ == "__main__":
    main()
