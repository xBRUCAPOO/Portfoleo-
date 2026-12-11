"""
tools/optimize_images.py
QUE ES:        Script que convierte imágenes originales (PNG/JPG grandes) a WebP livianos.
COMO FUNCIONA: Recorta el espacio vacío (transparente) alrededor, redimensiona al tamaño
               que realmente se muestra en la web y guarda en WebP.
COMO USARLO:   1) pip install pillow
               2) Pon las imágenes originales en una carpeta (ej. originales/)
               3) python tools/optimize_images.py originales/mi-logo.png assets/img/projects/mi-logo.webp 256
               (argumentos: archivo_entrada archivo_salida tamaño_máximo_en_px)
COMO MODIFICARLO: Cambia QUALITY para más/menos peso (0-100).
"""
import sys
from PIL import Image

QUALITY = 88  # 0-100: más alto = mejor calidad y más peso


def optimize(src, dst, max_size, crop_empty=True, square=False):
    img = Image.open(src).convert("RGBA")
    if crop_empty:
        box = img.getchannel("A").getbbox()  # zona no transparente
        if box:
            img = img.crop(box)
    if square:  # centra en un lienzo cuadrado transparente
        side = max(img.size)
        canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
        canvas.paste(img, ((side - img.width) // 2, (side - img.height) // 2))
        img = canvas
    img.thumbnail((max_size, max_size), Image.LANCZOS)
    img.save(dst, "WEBP", quality=QUALITY, method=6)
    return img.size


if __name__ == "__main__":
    if len(sys.argv) < 4:
        print(__doc__)
        sys.exit(1)
    print(optimize(sys.argv[1], sys.argv[2], int(sys.argv[3])))
