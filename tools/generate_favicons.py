"""
tools/generate_favicons.py
QUE ES:        Genera todos los iconos de la pestaña/celular a partir de UN solo diseño:
               favicon.svg, favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png
COMO FUNCIONA: El diseño es un fondo negro, 4 esquinas rojas estilo HUD y una "x" blanca con
               un reflejo rojo desplazado (efecto glitch). Las medidas están en un lienzo
               imaginario de 64x64 y se escalan a cada tamaño. El mismo dibujo se escribe
               como SVG y se pinta con Pillow para los PNG/ICO, así nunca se desincronizan.
COMO USARLO:   pip install pillow   y luego   python tools/generate_favicons.py
COMO MODIFICARLO:
   - Colores: cambia RED / RED_BRIGHT / WHITE / BG.
   - Grosor de la x: STROKE_X.  Posición del reflejo rojo: GLITCH_OFFSET.
   - Después de ejecutar, recarga con Ctrl+F5 (los navegadores guardan el favicon en caché).
"""
import os
from PIL import Image, ImageDraw

BG, RED, RED_BRIGHT, WHITE = "#0a0a0a", "#e60012", "#ff1a2e", "#f0f0f0"
STROKE_X = 6
GLITCH_OFFSET = (2, 1.5)
# Esquina superior izquierda en forma de "L" (las otras 3 se obtienen espejando)
CORNER = [(8, 8), (22, 8), (22, 12), (12, 12), (12, 22), (8, 22)]
X_LINES = [((23, 23), (41, 41)), ((41, 23), (23, 41))]

OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "icons")
SUPERSAMPLE = 8  # se dibuja 8 veces más grande y se reduce: bordes suaves


def corners():
    """Las 4 esquinas: la 'L' original espejada en X y/o Y."""
    for fx in (False, True):
        for fy in (False, True):
            yield [((64 - x) if fx else x, (64 - y) if fy else y) for x, y in CORNER]


def build_svg():
    paths = "".join(f'<path d="M{" L".join(f"{x} {y}" for x, y in c)}Z"/>' for c in corners())
    x_path = " ".join(f"M{a[0]} {a[1]}L{b[0]} {b[1]}" for a, b in X_LINES)
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
        f'<rect width="64" height="64" rx="12" fill="{BG}"/>'
        f'<g fill="{RED}">{paths}</g>'
        f'<path d="{x_path}" stroke="{RED_BRIGHT}" stroke-width="{STROKE_X}" fill="none" '
        f'transform="translate({GLITCH_OFFSET[0]} {GLITCH_OFFSET[1]})" opacity=".9"/>'
        f'<path d="{x_path}" stroke="{WHITE}" stroke-width="{STROKE_X}" fill="none"/>'
        "</svg>"
    )


def render(size, rounded=True):
    big = size * SUPERSAMPLE
    k = big / 64
    img = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if rounded:
        d.rounded_rectangle((0, 0, big - 1, big - 1), radius=12 * k, fill=BG)
    else:
        d.rectangle((0, 0, big, big), fill=BG)
    for c in corners():
        d.polygon([(x * k, y * k) for x, y in c], fill=RED)
    for color, (ox, oy) in ((RED_BRIGHT, GLITCH_OFFSET), (WHITE, (0, 0))):
        for a, b in X_LINES:
            d.line([((a[0] + ox) * k, (a[1] + oy) * k), ((b[0] + ox) * k, (b[1] + oy) * k)],
                   fill=color, width=int(STROKE_X * k))
    return img.resize((size, size), Image.LANCZOS)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, "favicon.svg"), "w", encoding="utf-8") as f:
        f.write(build_svg())
    render(48).save(os.path.join(OUT, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)])
    render(180, rounded=False).convert("RGB").save(os.path.join(OUT, "apple-touch-icon.png"))
    render(192).save(os.path.join(OUT, "icon-192.png"))
    render(512).save(os.path.join(OUT, "icon-512.png"))
    print("Iconos generados en", os.path.abspath(OUT))
