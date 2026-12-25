"""Citta' degli orologi: torri con quadranti, ingranaggi giganti e pendoli d'ottone."""
import numpy as np
from PIL import Image, ImageDraw

from sfondi.cielo import paint_clouds, paint_glow, paint_sky, paint_stars
from sfondi.forme import blank, make_cylinder, paint_facade_windows, paint_hills, paint_mist, smooth_ridge
from sfondi.scena import WIDTH, Scene, mix, rgb

FAR_BRASS = ("#4c4c64", "#6c6470", "#94807c")
MIDDLE_BRASS = ("#5c4048", "#8c6450", "#c49460")
NEAR_BRASS = ("#54342c", "#8c5c34", "#c8924c")
WINDOW = "#ffd880"

TERRAIN = {"surface": "metal", "cover": ["#4c2c1c", "#a06c28", "#d8a040", "#f4cc68", "#fff4c0"],
           "soil": ["#241c30", "#483848", "#5c4854", "#80646c"], "soil_style": "gears", "light": "#b88444"}


def paint_far():
    scene = Scene(221)
    paint_sky(scene, ["#16283c", "#28465c", "#4c6c78", "#98948c", "#e0ac7c", "#f8cc8c"], 222)
    paint_stars(scene, 80, 90, ["#fff4d0", "#c8e4e8"])
    paint_glow(scene, 330, 110, 108, "#ffe0a0", 0.4)
    scene.stamp(make_clock_face(116, ("#c8a878", "#f0dcb0", "#5c4848")), 272, 52)
    for x, y, size, teeth in ((40, 60, 96, 16), (118, 118, 60, 12), (560, 48, 120, 20), (660, 124, 70, 12), (846, 70, 84, 14)):
        scene.stamp(make_gear(size, teeth, FAR_BRASS), x, y)
    paint_clouds(scene, 6, (76, 150), (80, 150), ["#6c7880", "#8c9090", "#b8aca0", "#e4ccac"])
    paint_town(scene, 228, (46, 96), ("#4c5064", "#606070", "#807880"), 0.16)
    paint_mist(scene, 170, 236, "#f0c090", 0.4)
    paint_town(scene, 244, (40, 82), ("#3c3040", "#54404c", "#786058"), 0.4)
    for x, height in ((180, 150), (500, 176), (800, 158)):
        tower = make_clock_tower(height)
        paint_glow(scene, x + tower.width // 2, 244 - height + 54, 44, WINDOW, 0.4)
        scene.stamp(tower, x, 246 - tower.height)
    paint_hills(scene, smooth_ridge(scene.random, 248, 5, (3, 8)), ["#2c2030", "#44303c", "#644850"], 12)
    return scene


def make_gear(size, teeth, tones):
    """Ingranaggio a raggi visto di fronte."""
    grid_y, grid_x = np.mgrid[0:size, 0:size] - (size - 1) / 2
    distance, angle = np.hypot(grid_x, grid_y) / (size / 2), np.arctan2(grid_y, grid_x)
    rim = np.where(np.sin(angle * teeth) > 0, 1.0, 0.86)
    spokes = np.abs(np.sin(angle * 3)) < 0.16 / np.clip(distance, 0.1, 1)
    solid = (distance < rim) & ((distance > 0.66) | (distance < 0.26) | (spokes & (distance < 0.7)))
    solid &= distance > 0.09
    level = np.where(-grid_x - grid_y > size * 0.12, 2, np.where(-grid_x - grid_y < -size * 0.2, 0, 1))
    palette = np.array([rgb(tone) for tone in tones])
    pixels = palette[level]
    groove = np.abs(distance - 0.76) < 0.025
    pixels[groove] = rgb(tones[0])
    return Image.fromarray(np.dstack([pixels, np.where(solid, 255, 0)]).astype(np.uint8), "RGBA")


def make_clock_face(size, tones, hours=(10, 2)):
    """Quadrante con tacche al posto dei numeri. tones = (cornice, fondo, lancette)."""
    image, draw = blank(size, size)
    frame, face, ink = tones
    middle, radius = (size - 1) / 2, (size - 1) / 2
    draw.ellipse([0, 0, size - 1, size - 1], fill=mix(frame, "#241828", 0.35))
    draw.ellipse([0, 0, size - 3, size - 3], fill=frame)
    inner = radius * 0.86
    draw.ellipse([middle - inner, middle - inner, middle + inner, middle + inner], fill=face)
    for hour in range(12):
        angle = hour * np.pi / 6
        start = radius * (0.62 if hour % 3 == 0 else 0.72)
        draw.line([middle + np.cos(angle) * start, middle + np.sin(angle) * start,
                   middle + np.cos(angle) * radius * 0.79, middle + np.sin(angle) * radius * 0.79],
                  fill=ink, width=max(1, size // (26 if hour % 3 == 0 else 50)))
    for hour, reach in zip(hours, (0.42, 0.62)):
        angle = hour * np.pi / 6 - np.pi / 2
        draw.line([middle, middle, middle + np.cos(angle) * radius * reach, middle + np.sin(angle) * radius * reach],
                  fill=ink, width=max(1, size // 24))
    hub = max(1, size // 22)
    draw.ellipse([middle - hub, middle - hub, middle + hub, middle + hub], fill=ink)
    return image


def paint_town(scene, base, heights, tones, lit_share):
    """Case strette coi tetti aguzzi e i comignoli."""
    shade, middle, light = tones
    x = 0
    while x < WIDTH:
        width, height = int(scene.random.integers(26, 44)), int(scene.random.integers(*heights))
        roof = int(width * 0.7)
        image, draw = blank(width + 6, height + roof)
        draw.rectangle([width - 6, 4, width - 1, roof], fill=shade)
        draw.rectangle([3, roof, width + 2, image.height], fill=middle)
        draw.rectangle([3, roof, 6, image.height], fill=light)
        draw.rectangle([width - 6, roof, width + 2, image.height], fill=shade)
        draw.polygon([(0, roof), (width // 2 + 3, 0), (width + 5, roof)], fill=mix(shade, "#5c2c34", 0.35))
        draw.line([(0, roof), (width // 2 + 3, 0)], fill=light)
        paint_facade_windows(draw, scene.random, (10, roof + 7, width - 7, image.height), [WINDOW, "#f0a850"], lit_share, (9, 13), (4, 6))
        scene.stamp(image, x, base - image.height)
        x += width


def make_clock_tower(height):
    """Torre campanaria con quadrante acceso, cornicioni d'ottone e guglia."""
    image, draw = blank(58, height)
    shade, middle, light = "#44303c", "#6c4c50", "#a07c68"
    roof = 40
    draw.rectangle([8, roof, 49, height], fill=middle)
    draw.rectangle([8, roof, 13, height], fill=light)
    draw.rectangle([39, roof, 49, height], fill=shade)
    draw.polygon([(3, roof), (28, 4), (54, roof)], fill="#386068")
    draw.polygon([(30, 4), (54, roof), (36, roof)], fill="#24444c")
    draw.line([28, 0, 28, 6], fill=MIDDLE_BRASS[2])
    for y in (roof, roof + 48):
        draw.rectangle([3, y, 54, y + 4], fill=MIDDLE_BRASS[2])
        draw.line([3, y + 4, 54, y + 4], fill=MIDDLE_BRASS[0])
    image.alpha_composite(make_clock_face(36, (MIDDLE_BRASS[1], "#fff0b8", "#4c3038"), (4, 12)), (11, roof + 8))
    for y in range(roof + 62, height - 8, 24):
        for x in (18, 32):
            draw.rectangle([x, y, x + 5, y + 10], fill=WINDOW)
            draw.line([x, y + 5, x + 5, y + 5], fill=shade)
    return image


def paint_near():
    scene = Scene(222)
    for x, size, teeth, y in ((30, 104, 16, 176), (116, 62, 12, 158), (440, 128, 20, 168), (560, 72, 12, 196), (900, 84, 14, 190)):
        scene.stamp(make_gear(size, teeth, NEAR_BRASS), x, y)
    for x in (260, 720):
        scene.stamp(make_pendulum_clock(), x, 254 - 150)
    for x in (360, 650, 850):
        scene.stamp(make_cylinder(9, 60, NEAR_BRASS), x, 196)
        scene.stamp(make_cylinder(15, 6, NEAR_BRASS), x - 3, 192)
    paint_hills(scene, smooth_ridge(scene.random, 252, 6, (4, 10)), ["#201624", "#382434", "#583c44"], 10)
    return scene


def make_pendulum_clock():
    """Orologio a pendolo di legno, alto come un portone."""
    image, draw = blank(56, 150)
    shade, middle, light = "#3c2028", "#643838", "#945848"
    draw.polygon([(2, 18), (28, 0), (53, 18)], fill=middle)
    draw.line([(2, 18), (28, 0)], fill=light)
    draw.rectangle([4, 18, 51, 150], fill=middle)
    draw.rectangle([4, 18, 7, 150], fill=light)
    draw.rectangle([45, 18, 51, 150], fill=shade)
    image.alpha_composite(make_clock_face(36, (NEAR_BRASS[2], "#e8d8b0", "#3c2028"), (8, 12)), (9, 22))
    draw = ImageDraw.Draw(image)
    draw.rectangle([13, 66, 41, 134], fill="#20141c")
    draw.line([28, 66, 20, 112], fill=NEAR_BRASS[2], width=2)
    draw.ellipse([13, 106, 27, 120], fill=NEAR_BRASS[1])
    draw.ellipse([14, 107, 23, 116], fill=NEAR_BRASS[2])
    draw.line([38, 66, 38, 96], fill=NEAR_BRASS[1])
    draw.rectangle([36, 96, 40, 106], fill=NEAR_BRASS[2])
    draw.rectangle([0, 140, 55, 150], fill=shade)
    draw.line([0, 140, 55, 140], fill=light)
    return image
