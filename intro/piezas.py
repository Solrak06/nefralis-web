"""Prepara las piezas de la intro a partir de la marca. Uso:  python intro/piezas.py

Salidas:
  assets/intro/contornos.webp  campo de distancias (gris, sin pérdida): arriba el busto, abajo NEFRALIS
  assets/intro/volumen.webp    relieve del busto (RGB = normal x, normal y, altura) y, al lado, su silueta cerrada
  intro/src/piezas.ts          medidas, trazos del lema y encaje con el logo de la cabecera

El busto sale de Imágenes/Referencias_Estetica/nefralis-referencia-01.png (el de la app) y las letras de Cinzel 900 y
Cormorant Garamond cursiva 500, las mismas de la portada (licencia OFL).
"""
import json, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ni
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.recordingPen import DecomposingRecordingPen

aqui = os.path.dirname(os.path.abspath(__file__))
web = os.path.dirname(aqui)
nef = os.path.dirname(web)
fuentes = os.path.join(nef, 'Videos', '_plantillas', 'stickman', 'fonts')
sal = os.path.join(web, 'assets', 'intro')
os.makedirs(sal, exist_ok=True)

AT_W, AT_H, AT_BUSTO = 1536, 1024, 768       # atlas: franja de arriba, el busto; la de abajo, el nombre
RANGO_B, RANGO_N = 18.0, 14.0                # píxeles del atlas que abarca la distancia a cada lado


def distancia(mask, rango):
    """Campo de distancias con signo en 0..1 (0,5 = borde, más = dentro) de una máscara suavizada."""
    dentro = mask > .5
    d = ni.distance_transform_edt(dentro) - ni.distance_transform_edt(~dentro)
    # borde con precisión de subpíxel: corrige con la cobertura
    cerca = np.abs(d) <= 1.0
    d = np.where(cerca, (mask - .5) * 1.0 + np.sign(d) * 0, d - np.sign(d) * .5)
    return np.clip(d / rango * .5 + .5, 0, 1)


# ───────── busto ─────────
im = np.asarray(Image.open(os.path.join(nef, 'Imágenes', 'Referencias_Estetica', 'nefralis-referencia-01.png')).convert('L')).astype(float) / 255
claro = np.percentile(im[im > .4], 50)
m = np.clip((im / claro - .25) / .5, 0, 1)
# fuera el ruido suelto
et, n = ni.label(m > .5)
tam = ni.sum(np.ones_like(et), et, range(1, n + 1))
for i, t in enumerate(tam, 1):
    if t < 60:
        m[et == i] = 0
ys, xs = np.where(m > .5)
x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
print('busto en la referencia:', x0, y0, x1, y1, 'luz media', round(float(claro), 3))
bw, bh = x1 - x0, y1 - y0

MARGEN = 30
esc = (AT_BUSTO - 2 * MARGEN) / bh
ancho_px = int(round(bw * esc)) + 2 * MARGEN
assert ancho_px <= AT_W
sup = 3
rec = Image.fromarray((m[y0:y1, x0:x1] * 255).astype(np.uint8)).resize((int(round(bw * esc)) * sup, (AT_BUSTO - 2 * MARGEN) * sup), Image.LANCZOS)
lienzo = Image.new('L', (ancho_px * sup, AT_BUSTO * sup))
lienzo.paste(rec, (MARGEN * sup, MARGEN * sup))
alta = ni.gaussian_filter(np.asarray(lienzo).astype(float) / 255, 1.6)
campo = distancia(alta, RANGO_B * sup)
atlas = np.zeros((AT_H, AT_W))
atlas[:AT_BUSTO, :ancho_px] = campo.reshape(AT_BUSTO, sup, ancho_px, sup).mean((1, 3))

# volumen: se cierra la silueta y se infla (Poisson); encima, cada pieza de mármol con su propio abombado
V = 448
kv = V / 256
vw = int(round(V * ancho_px / AT_BUSTO))
chica = np.asarray(Image.fromarray((alta * 255).astype(np.uint8)).resize((vw, V), Image.BOX)).astype(float) / 255
g = np.pad(chica > .35, 60)                  # cierre con disco, para que el contorno salga redondo y no a escalones
g = ni.distance_transform_edt(~g) <= 9 * kv
cerrada = (ni.distance_transform_edt(g) > 9 * kv)[60:-60, 60:-60]
cerrada = ni.binary_fill_holes(cerrada)
cerrada = ni.gaussian_filter(cerrada.astype(float), 1.6 * kv) > .5
cerrada |= ni.gaussian_filter(chica, .6 * kv) > .5


def infla(mask, fuerza=1.0):
    idx = -np.ones(mask.shape, int)
    p = np.argwhere(mask)
    idx[mask] = np.arange(len(p))
    f, c, v = [], [], []
    for k, (i, j) in enumerate(p):
        f.append(k); c.append(k); v.append(4.0)
        for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            a, b = i + di, j + dj
            if 0 <= a < mask.shape[0] and 0 <= b < mask.shape[1] and mask[a, b]:
                f.append(k); c.append(idx[a, b]); v.append(-1.0)
    s = spsolve(coo_matrix((v, (f, c)), shape=(len(p), len(p))).tocsc(), np.full(len(p), fuerza))
    out = np.zeros(mask.shape); out[mask] = np.sqrt(np.maximum(s, 0))
    return out


grande = infla(cerrada); grande /= grande.max()
piezas = ni.gaussian_filter(chica, 1.0 * kv) > .5
media = infla(piezas); media /= np.percentile(media[piezas], 97); media = np.clip(media, 0, 1.15)
alto = ni.gaussian_filter(grande, 1.6 * kv) * 1.0 + ni.gaussian_filter(media, 1.1 * kv) * .16
alto = ni.gaussian_filter(alto, .7 * kv)
alto /= alto.max()
PROF = 34.0 * kv   # profundidad del relieve en píxeles de este mapa (V = alto del busto con margen)
gy, gx = np.gradient(alto * PROF)
nz = 1 / np.sqrt(gx ** 2 + gy ** 2 + 1)
nx, ny = -gx * nz, gy * nz                   # y hacia arriba
sil = distancia(ni.gaussian_filter(ni.zoom(cerrada.astype(float), 4, order=1), 7), 12 * kv * 4)
sil = sil.reshape(V, 4, vw, 4).mean((1, 3))
vol = np.zeros((V, vw * 2, 3))
vol[:, :vw] = np.stack([nx * .5 + .5, ny * .5 + .5, alto], -1)
vol[:, vw:] = sil[..., None]
Image.fromarray((np.clip(vol, 0, 1) * 255 + .5).astype(np.uint8)).save(os.path.join(sal, 'volumen.webp'), lossless=True, quality=100, method=6)

# ───────── NEFRALIS en Cinzel 900 ─────────
cin = instantiateVariableFont(TTFont(os.path.join(fuentes, 'Cinzel.ttf')), {'wght': 900})
upm = cin['head'].unitsPerEm; gs = cin.getGlyphSet(); cm = cin.getBestCmap()
TRACK = .07   # el letter-spacing de .intro-titulo
NOMBRE = 'NEFRALIS'


def recorrido(glifos, nombre):
    p = DecomposingRecordingPen(glifos); glifos[nombre].draw(p); return p.value


letras, x = [], 0.0
for ch in NOMBRE:
    g = cm[ord(ch)]
    letras.append({'ch': ch, 'g': g, 'x': x, 'av': gs[g].width / upm})
    x += gs[g].width / upm + TRACK


def aplana(valor, pasos=14):
    """Contornos del glifo como polilíneas (unidades de em)."""
    cont, cur = [], []
    for op, a in valor:
        if op == 'moveTo': cur = [a[0]]
        elif op == 'lineTo': cur.append(a[0])
        elif op == 'qCurveTo':
            pts = list(a); p0 = cur[-1]
            for i in range(len(pts) - 1):
                c = pts[i]; e = pts[i + 1] if i == len(pts) - 2 else ((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2)
                for t in np.linspace(0, 1, pasos)[1:]:
                    cur.append(((1 - t) ** 2 * p0[0] + 2 * t * (1 - t) * c[0] + t * t * e[0], (1 - t) ** 2 * p0[1] + 2 * t * (1 - t) * c[1] + t * t * e[1]))
                p0 = e
        elif op == 'curveTo':
            p0 = cur[-1]; b, c, e = a
            for t in np.linspace(0, 1, pasos)[1:]:
                u = 1 - t; cur.append(tuple(u ** 3 * p0[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * e[k] for k in (0, 1)))
        elif op in ('closePath', 'endPath'):
            if cur: cont.append(cur)
            cur = []
    return cont


todos = []
for l in letras:
    for c in aplana(recorrido(gs, l['g'])):
        todos.append([(px / upm + l['x'], py / upm) for px, py in c])
nx0 = min(p[0] for c in todos for p in c); nx1 = max(p[0] for c in todos for p in c)
ny0 = min(p[1] for c in todos for p in c); ny1 = max(p[1] for c in todos for p in c)
MN = 18
en = min((AT_W - 2 * MN) / (nx1 - nx0), (AT_H - AT_BUSTO - 2 * MN) / (ny1 - ny0))
sup = 4
giro = np.zeros(((AT_H - AT_BUSTO) * sup, AT_W * sup), np.int8)
for c in todos:     # por sentido de giro: los trazos de la fuente variable se solapan y las contraformas van al revés
    t = Image.new('1', (AT_W * sup, (AT_H - AT_BUSTO) * sup))
    ImageDraw.Draw(t).polygon([((MN + (px - nx0) * en) * sup, (MN + (ny1 - py) * en) * sup) for px, py in c], fill=1)
    area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(c, c[1:] + c[:1]))
    giro += np.asarray(t).astype(np.int8) * (1 if area > 0 else -1)
cob = giro != 0
campo = distancia(ni.gaussian_filter(cob.astype(float), 1.0), RANGO_N * sup)
atlas[AT_BUSTO:, :] = campo.reshape(AT_H - AT_BUSTO, sup, AT_W, sup).mean((1, 3))
Image.fromarray((atlas * 255 + .5).astype(np.uint8)).convert('RGB').save(os.path.join(sal, 'contornos.webp'), lossless=True, quality=100, method=6)

# ───────── «Don’t Be Afraid.» en Cormorant cursiva 500, palabra a palabra ─────────
cor = instantiateVariableFont(TTFont(os.path.join(fuentes, 'CormorantGaramond-Italic.ttf')), {'wght': 500})
cu = cor['head'].unitsPerEm; cg = cor.getGlyphSet(); cc = cor.getBestCmap()
kern = {}
try:
    for lk in cor['GPOS'].table.LookupList.Lookup:
        for st in lk.SubTable:
            st = getattr(st, 'ExtSubTable', st)
            if st.LookupType != 2: continue
            cob_ = st.Coverage.glyphs
            if st.Format == 1:
                for g, ps in zip(cob_, st.PairSet):
                    for r in ps.PairValueRecord: kern.setdefault((g, r.SecondGlyph), (r.Value1.XAdvance if r.Value1 and hasattr(r.Value1, 'XAdvance') else 0))
            else:
                for g in cob_:
                    c1 = st.ClassDef1.classDefs.get(g, 0)
                    for h in set(cc[ord(q)] for q in 'Don’t Be Afraid.'):
                        v = st.Class1Record[c1].Class2Record[st.ClassDef2.classDefs.get(h, 0)].Value1
                        kern.setdefault((g, h), getattr(v, 'XAdvance', 0) if v else 0)
except Exception as e:
    print('sin kerning:', e)
palabras, x, ant = [], 0.0, None
for pal in 'Don’t Be Afraid.'.split(' '):
    pen = SVGPathPen(cg, ntos=lambda v: ('%.1f' % v).rstrip('0').rstrip('.'))
    for ch in pal:
        g = cc[ord(ch)]
        if ant: x += kern.get((ant, g), 0)
        cg[g].draw(TransformPen(pen, (1, 0, 0, -1, x, 0)))
        x += cg[g].width; ant = g
    palabras.append(pen.getCommands())
    esp = cc[32]; x += kern.get((ant, esp), 0) + cg[esp].width; ant = esp
ancho_lema = x - cg[cc[32]].width


def metricas(f):
    h, o = f['hhea'], f['OS/2']
    usa = bool(o.fsSelection & 128)
    a, d, g = (o.sTypoAscender, -o.sTypoDescender, o.sTypoLineGap) if usa else (h.ascent, -h.descent, h.lineGap)
    u = f['head'].unitsPerEm
    return {'asc': a / u, 'des': d / u, 'hueco': g / u}


# ───────── encaje con el logo de la cabecera (assets/logo64.png) ─────────
lg = np.asarray(Image.open(os.path.join(web, 'assets', 'logo64.png')).convert('L')).astype(float) / 255
mejor = None
ref = m[y0:y1, x0:x1]
for an in np.arange(30, 78, .5):
    al = an * bh / bw
    r = np.asarray(Image.fromarray((ref * 255).astype(np.uint8)).resize((int(round(an * 4)), int(round(al * 4))), Image.BOX)).astype(float) / 255
    g = Image.fromarray((lg * 255).astype(np.uint8)).resize((256, 256), Image.BICUBIC); g = np.asarray(g).astype(float) / 255; g -= g.mean()
    pr = np.zeros((512, 512)); hh, ww = r.shape
    pr[:hh, :ww] = r
    G = np.zeros((512, 512)); G[128:384, 128:384] = g
    cr = np.real(np.fft.ifft2(np.fft.fft2(G) * np.conj(np.fft.fft2(pr)))) / np.sqrt((r ** 2).sum())
    k = np.unravel_index(cr.argmax(), cr.shape)
    if mejor is None or cr.max() > mejor[0]:
        mejor = (cr.max(), (k[1] - 128 if k[1] < 400 else k[1] - 640) / 256, (k[0] - 128 if k[0] < 400 else k[0] - 640) / 256, an / 64, al / 64)
print('busto en el logo de la cabecera (fracciones x, y, ancho, alto):', [round(float(q), 4) for q in mejor])

r4 = lambda v: round(float(v), 5)
datos = {
    'ATLAS': {'w': AT_W, 'h': AT_H, 'busto': AT_BUSTO},
    'BUSTO': {'px': ancho_px, 'margen': MARGEN, 'rango': RANGO_B, 'aspecto': r4(bw / bh), 'caja': r4(ancho_px / AT_BUSTO), 'prof': r4(PROF / V), 'vol': V},
    'NOMBRE': {'margen': MN, 'em': r4(en), 'rango': RANGO_N, 'x0': r4(nx0), 'x1': r4(nx1), 'y0': r4(ny0), 'y1': r4(ny1), 'cap': r4(cin['OS/2'].sCapHeight / upm),
               'letras': [[r4(l['x']), r4(l['av'])] for l in letras], 'track': TRACK, **{k: r4(v) for k, v in metricas(cin).items()}},
    'LEMA': {'upm': cu, 'ancho': r4(ancho_lema), 'palabras': palabras, **{k: r4(v) for k, v in metricas(cor).items()}},
    'LOGO': {'x': r4(mejor[1]), 'y': r4(mejor[2]), 'w': r4(mejor[3]), 'h': r4(mejor[4])},
}
with open(os.path.join(aqui, 'src', 'piezas.ts'), 'w', encoding='utf8', newline='\n') as f:
    f.write('/* Generado por piezas.py: no se edita a mano. */\n')
    for k, v in datos.items():
        f.write(f'export const {k} = {json.dumps(v, ensure_ascii=False)} as const;\n')
for a in ('contornos.webp', 'volumen.webp'):
    print(a, os.path.getsize(os.path.join(sal, a)), 'bytes', Image.open(os.path.join(sal, a)).size)
