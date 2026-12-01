"""Prepara as imagens do site do Álvaro (Aracaju) a partir de _ref/. Rodar da pasta do cliente."""
import json, os, subprocess, sys, datetime
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REF = os.path.join(RAIZ, "_ref"); SITE = os.path.join(RAIZ, "site")
sys.path.insert(0, REF)
from obras import OBRAS, fpath, _D  # noqa
ESR = os.path.expanduser("~/Documents/L R G Z/Ferramentas/ferramentas/realesrgan")
TMP = os.path.join(REF, "tmp", "x4"); os.makedirs(TMP, exist_ok=True)
SO = sys.argv[1:]

def out(p):
    p = os.path.join(SITE, p); os.makedirs(os.path.dirname(p), exist_ok=True); return p

def x4(src, nome):
    o = os.path.join(TMP, nome + "-x4.png")
    if not os.path.exists(o):
        i = os.path.join(TMP, nome + ".png"); src.convert("RGB").save(i)
        subprocess.run([os.path.join(ESR, "realesrgan-ncnn-vulkan.exe"), "-i", i, "-o", o, "-n", "realesrgan-x4plus", "-m", os.path.join(ESR, "models")], capture_output=True)
    return Image.open(o)

def corta(im, ratio, cx=.5, cy=.5):
    w, h = im.size
    if w / h > ratio:
        nw = round(h * ratio); x = int(min(max(cx * w - nw / 2, 0), w - nw)); return im.crop((x, 0, x + nw, h))
    nh = round(w / ratio); y = int(min(max(cy * h - nh / 2, 0), h - nh)); return im.crop((0, y, w, y + nh))

def salva(im, path, w, q=82):
    im = im.convert("RGB")
    if im.width != w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(path, "WEBP", quality=q, method=6)

CENTRO = {"008_1": (.5, .4), "005_1": (.5, .45), "072_1": (.5, .5), "019_4": (.5, .4), "139_2": (.5, .5), "112_2": (.5, .5)}

if not SO or "p" in SO:
    dados = []
    for k, f, t in OBRAS:
        im = corta(Image.open(fpath(k)).convert("RGB"), 4 / 5, *CENTRO.get(k, (.5, .48)))
        salva(im, out(f"img/p/{k}.webp"), 720, 80); salva(im, out(f"img/g/{k}.webp"), 1200, 84)
        dados.append({"c": k, "f": f, "t": t})
    open(out("js/obras.js"), "w", encoding="utf8").write("window.OBRAS=" + json.dumps(dados, ensure_ascii=False) + ";\n")
    print("obras", len(dados))

HERO = {"313": .5, "307": .5, "131_1": .5, "261_9": .5, "157_2": .5, "268_2": .5, "060_2": .45, "062_2": .5}
if not SO or "h" in SO:
    for k, cy in HERO.items():
        im = corta(Image.open(fpath(k)).convert("RGB"), 4 / 5, .5, cy)
        salva(im, out(f"img/h/{k}.webp"), 1200, 86)
        n = k.split("_")[0]
        print(k, im.size, datetime.date.fromtimestamp([x for x in json.load(open(os.path.join(REF, 'ig', 'dados.json'), encoding='utf8')) if x['n'] == n][0]['t']).year)

FLASH = ["085_1", "085_2", "085_3", "204_1", "165_1", "165_6", "233_4", "233_3", "330_1", "330_3", "042_2", "165_7"]
if not SO or "f" in SO:
    for k in FLASH:
        im = corta(Image.open(fpath(k)).convert("RGB"), 4 / 5)
        salva(im, out(f"img/f/{k}.webp"), 720, 82); salva(im, out(f"img/fg/{k}.webp"), 1200, 86)

# cicatrizadas (stories 640x1136 / 828x1472): recorte 4:5 sem o texto, centro vertical
CIC = {"07": .30, "08v": .42, "18": .56, "26v": .52}
if not SO or "c" in SO:
    for n, cy in CIC.items():
        im = corta(Image.open(os.path.join(REF, "ig", "destaques", "cicatrizadas", f"cic_{n}.jpg")).convert("RGB"), 4 / 5, .5, cy)
        salva(x4(im, "cic" + n), out(f"img/cic/{n[:2]}.webp"), 900, 82)

if not SO or "s" in SO:
    im = corta(Image.open(fpath("039_4")).convert("RGB"), 4 / 5, .5, .4)
    salva(im, out("img/sobre.webp"), 900, 84)
    im = corta(Image.open(fpath("313")).convert("RGB"), 1200 / 630, .5, .42)
    im.resize((1200, 630), Image.LANCZOS).save(out("img/og.jpg"), quality=84)
print("ok")
