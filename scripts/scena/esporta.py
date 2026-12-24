"""EXR -> immagini per la pagina. Ogni passo ha la sua scala (il punto più luminoso utile), scritta in src/data/premium/scena.json."""
import json, sys, os
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
from sviluppa import leggi, curva
d, out, dati = sys.argv[1:4]; viste = sys.argv[4:] or ["desktop", "mobile"]
os.makedirs(out, exist_ok=True)
info = json.load(open(dati)) if os.path.exists(dati) else {}
def salva(a, nome, q): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype("uint8")).save(f"{out}/{nome}.avif", quality=q, speed=4, subsampling="4:4:4" if "mappa" in nome else "4:2:0")
for v in viste:
    p = {n: leggi(f"{d}/{v}-{n}.exr") for n in ("sera", "insegna", "interno", "profondita")}
    s = {n: float(np.percentile(p[n], 99.85)) for n in ("sera", "insegna", "interno")}
    info[v] = [round(s[n], 4) for n in ("sera", "insegna", "interno")]
    lavori = [((p[n] / s[n]) ** (1 / 2.2), f"{v}-{n}", 58) for n in s]
    lavori += [(np.dstack([p["profondita"][..., 0], p["profondita"][..., 1], 0 * p["profondita"][..., 0]]), f"{v}-mappa", 45),
               (curva(p["sera"]  + .12 * p["interno"]), f"{v}-spenta", 50), (curva(p["sera"] + p["insegna"] + p["interno"]), f"{v}-accesa", 55)]
    with ThreadPoolExecutor(6) as e: list(e.map(lambda a: salva(*a), lavori))
json.dump(info, open(dati, "w"), indent=1); print(info)
