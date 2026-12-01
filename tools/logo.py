"""Vetoriza o selo oficial 'ALVARO TATTOO SE' (PNG transparente enviado pelo Daniel, 01/12) em SVG + ícones."""
import os, numpy as np, potrace
from PIL import Image, ImageFilter
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = os.path.join(RAIZ, "site")
al = Image.open(os.path.join(RAIZ, "_ref", "marca", "selo-oficial.png")).getchannel("A")
al = al.resize((al.width * 3 // 2, al.height * 3 // 2), Image.LANCZOS)
tinta = np.asarray(al) > 128
ys, xs = np.nonzero(tinta); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
plist = potrace.Bitmap(~tinta).trace(turdsize=6, turnpolicy=potrace.POTRACE_TURNPOLICY_MINORITY, alphamax=1.0, opticurve=True, opttolerance=0.35)
f = lambda v: f"{v:.0f}"
ps = []
for c in plist:
    s = c.start_point; d = [f"M{f(s.x)} {f(s.y)}"]
    for g in c.segments:
        d.append(f"L{f(g.c.x)} {f(g.c.y)}L{f(g.end_point.x)} {f(g.end_point.y)}" if g.is_corner else f"C{f(g.c1.x)} {f(g.c1.y)} {f(g.c2.x)} {f(g.c2.y)} {f(g.end_point.x)} {f(g.end_point.y)}")
    ps.append("".join(d) + "Z")
pad = 8; vb = f"{x0-pad} {y0-pad} {x1-x0+2*pad} {y1-y0+2*pad}"
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><path fill="#15120f" fill-rule="nonzero" d="{"".join(ps)}"/></svg>'
open(os.path.join(SITE, "img", "selo.svg"), "w").write(svg)
print("vb", vb, len(svg))
m = Image.fromarray((tinta * 255).astype(np.uint8)).crop((x0, y0, x1, y1))
def icone(n):
    c = Image.new("RGBA", (n, n), (184, 38, 28, 255))
    s = n * .86 / max(m.size); mm = m.resize((round(m.width * s), round(m.height * s)), Image.LANCZOS)
    c.paste((236, 224, 198, 255), ((n - mm.width) // 2, (n - mm.height) // 2), mm); return c
icone(32).save(os.path.join(SITE, "img", "favicon-32.png")); icone(180).save(os.path.join(SITE, "img", "apple-touch.png")); icone(192).save(os.path.join(SITE, "img", "icon-192.png"))
