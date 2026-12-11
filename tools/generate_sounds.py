"""
tools/generate_sounds.py
QUE ES:        Genera los efectos de sonido de la web (assets/sounds/*.wav) desde cero,
               sin necesitar ningún programa de audio ni archivos externos.
COMO FUNCIONA: Crea las ondas con matemática (ruido, ondas cuadradas/diente de sierra)
               y las guarda como WAV mono de 16 bits a 22.05 kHz (archivos de pocos KB).
COMO USARLO:   python tools/generate_sounds.py     (desde la raíz del proyecto)
COMO MODIFICARLO:
   - Más fuerte / más suave: cambia el número "volume" de cada sonido.
   - Más largo / corto:      cambia "duration" (en segundos).
   - Más agudo / grave:      cambia la frecuencia "freq" (en Hz).
   Después de editar, vuelve a ejecutar el script y recarga la web (Ctrl+F5).
"""
import math
import os
import random
import struct
import wave

RATE = 22050  # muestras por segundo (suficiente para efectos cortos)
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "sounds")
random.seed(105)  # mismo resultado cada vez que se ejecuta


def save(name, samples):
    """Guarda una lista de valores entre -1 y 1 como archivo WAV."""
    path = os.path.join(OUT, name)
    with wave.open(path, "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(RATE)
        f.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, s)) * 32767)) for s in samples))
    print(f"{name}: {os.path.getsize(path)} bytes")


def envelope(i, total, attack=0.05):
    """Entrada suave y salida con caída: evita el 'clic' al empezar/terminar."""
    t = i / total
    up = min(1, t / attack) if attack else 1
    return up * (1 - t) ** 2


def hover():
    """Ráfaga corta de ruido agudo (el 'glitch' al pasar el mouse)."""
    duration, volume = 0.04, 0.10
    total = int(RATE * duration)
    out, prev_in, prev_out = [], 0.0, 0.0
    rc = 1 / (2 * math.pi * 1800)  # filtro pasa-altos a 1800 Hz
    alpha = rc / (rc + 1 / RATE)
    for i in range(total):
        x = random.uniform(-1, 1)
        prev_out = alpha * (prev_out + x - prev_in)  # pasa-altos de 1er orden
        prev_in = x
        out.append(prev_out * volume * envelope(i, total))
    return out


def click():
    """Pulso digital corto al hacer clic en botones."""
    duration, volume, freq = 0.07, 0.22, 1400
    total = int(RATE * duration)
    return [
        (1 if math.sin(2 * math.pi * freq * i / RATE) > 0 else -1) * volume * envelope(i, total, 0.02)
        for i in range(total)
    ]


def success():
    """Dos pitidos ascendentes: mensaje enviado."""
    volume = 0.20
    out = []
    for freq, duration in ((660, 0.08), (990, 0.14)):
        total = int(RATE * duration)
        out += [math.sin(2 * math.pi * freq * i / RATE) * volume * envelope(i, total, 0.03) for i in range(total)]
    return out


def error():
    """Zumbido grave descendente: algo salió mal."""
    duration, volume = 0.22, 0.22
    total = int(RATE * duration)
    out, phase = [], 0.0
    for i in range(total):
        freq = 200 - 60 * (i / total)  # baja de 200 a 140 Hz
        phase = (phase + freq / RATE) % 1
        out.append((2 * phase - 1) * volume * envelope(i, total, 0.02))  # diente de sierra
    return out


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    save("hover.wav", hover())
    save("click.wav", click())
    save("success.wav", success())
    save("error.wav", error())
