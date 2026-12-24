"""Somma i passi della scena (luce lineare) con la stessa curva dello shader. Uso: sviluppa.py <cartella> <vista> <uscita> [insegna interno]"""
import json, subprocess, sys
import numpy as np
from PIL import Image

def leggi(p):
    s = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "stream=width,height", "-of", "json", p]))["streams"][0]
    b = subprocess.check_output(["ffmpeg", "-v", "error", "-i", p, "-f", "rawvideo", "-pix_fmt", "gbrpf32le", "-"])
    g, bl, r = np.frombuffer(b, "<f4").reshape(3, s["height"], s["width"])
    return np.nan_to_num(np.maximum(np.stack([r, g, bl], -1), 0))

ESPOSIZIONE = 0.8
def curva(x):
    x = x * ESPOSIZIONE
    return np.clip((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0, 1) ** (1 / 2.2)

if __name__ == "__main__":
    d, v, out = sys.argv[1:4]
    if sys.argv[4:5] == ["tutto"]: Image.fromarray((curva(leggi(f"{d}/{v}-tutto.exr")) * 255).astype("uint8")).save(out); sys.exit()
    si, ii = (float(x) for x in (sys.argv[4:6] or (1, 1)))
    c = leggi(f"{d}/{v}-sera.exr") + si * leggi(f"{d}/{v}-insegna.exr") + ii * leggi(f"{d}/{v}-interno.exr")
    Image.fromarray((curva(c) * 255).astype("uint8")).save(out, quality=95)
