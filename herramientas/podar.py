"""v10 · Poda el CSS anterior (fuente/anterior.css y fuente/sitio.css).

Uso: python herramientas/podar.py [clase1 clase2 …]
  · quita las reglas de las clases que se le pasan (lo ya rediseñado en fuente/nefralis.css)
  · quita las de clases que no nombra nadie (ni body.html, ni js, ni generar_paginas.py, ni sitio.js)
  · quita cada declaración que otra regla posterior con el mismo selector ya pisa siempre
La primera vez funde los fuente/styles*.css en fuente/anterior.css (en el mismo orden) y los borra: siguen en git."""
import re, glob, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from capas import _bloques, _declaraciones, ANIDA
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); F = os.path.join(W, 'fuente'); lee = lambda p: open(p, encoding='utf8').read()

def lista(t, ctx=()):
    for cab, cuerpo in _bloques(t):
        if cuerpo is None: continue
        if cab.startswith(ANIDA): yield from lista(cuerpo, ctx + (re.sub(r'\s+', ' ', cab),))
        elif cab.startswith('@'): yield [ctx, cab, None, cuerpo]
        else: yield [ctx, re.sub(r'\s+', ' ', cab), _declaraciones(cuerpo), None]

def trozos(sel):
    out, p, ini = [], 0, 0
    for i, c in enumerate(sel):
        if c in '([': p += 1
        elif c in ')]': p -= 1
        elif c == ',' and not p: out.append(sel[ini:i].strip()); ini = i + 1
    return out + [sel[ini:].strip()]

def poda(css, fuera, vivas):
    R = list(lista(re.sub(r'/\*.*?\*/', '', css, flags=re.S))); quitadas = 0
    clases = lambda s: set(re.findall(r'\.([a-zA-Z_][\w-]*)', re.sub(r':not\([^()]*\)', '', s)))
    ids = lambda s: set(re.findall(r'#([a-zA-Z_][\w-]*)', re.sub(r':not\([^()]*\)', '', s)))
    for r in R:
        if r[2] is None: continue
        bien = [s for s in trozos(r[1]) if not ((clases(s) | ids(s)) & fuera) and clases(s) <= vivas]
        if not bien: r[2] = []; quitadas += 1
        else: r[1] = ','.join(bien)
    vistas = set()
    for r in reversed(R):
        if not r[2]: continue
        q = []
        for d in reversed(r[2]):
            k = (r[0], r[1], d.split(':', 1)[0].strip(), '!' in d.rsplit(')', 1)[-1] and 'important' in d)
            if k in vistas and k not in q: r[2][r[2].index(d)] = ''
            else: q.append(k)
        vistas |= set(q); r[2] = [d for d in r[2] if d]
    usados = ' '.join(' '.join(r[2] or []) for r in R)
    out, ctx = [], ()
    def cambia(a, b):
        n = 0
        while n < min(len(a), len(b)) and a[n] == b[n]: n += 1
        return '}\n' * (len(a) - n) + ''.join(c + '{\n' for c in b[n:])
    for r in R:
        if r[2] is None:
            m = re.match(r'@keyframes\s+([\w-]+)', r[1])
            if m and not re.search(r'(?<![\w-])' + re.escape(m[1]) + r'(?![\w-])', usados): continue
            linea = r[1] + '{' + r[3].strip() + '}'
        elif r[2]: linea = r[1] + '{' + ';'.join(r[2]) + '}'
        else: continue
        out.append(cambia(ctx, r[0]) + linea + '\n'); ctx = r[0]
    return ''.join(out) + cambia(ctx, ()), quitadas

if __name__ == '__main__':
    A = os.path.join(F, 'anterior.css'); viejas = sorted(glob.glob(os.path.join(F, 'styles*.css')))
    css = '\n'.join(lee(f) for f in viejas) if viejas else lee(A)
    codigo = ''.join(lee(f) for f in glob.glob(os.path.join(F, 'js', '*.js')) + [os.path.join(F, 'body.html'), os.path.join(F, 'umbral.js'), os.path.join(W, 'assets', 'sitio.js'), os.path.join(W, 'assets', 'i18n.js'), os.path.join(W, 'herramientas', 'generar_paginas.py'), os.path.join(W, 'herramientas', 'construir.py')])
    vivas = set(re.findall(r'[A-Za-z_][\w-]*', codigo)) | {'umbral-tapa', 'umbral-abre'}
    # clases que el código arma a trozos: «nivel-» + n, etc.
    pref = set(re.findall(r'[A-Za-z][\w-]*-(?=\$\{|[\'"`]\s*\+)', codigo))
    vivas |= {c for c in re.findall(r'\.([a-zA-Z_][\w-]*)', css) if any(c.startswith(p) for p in pref)}
    fuera = set(sys.argv[1:]); n, q = poda(css, fuera, vivas); open(A, 'w', encoding='utf8', newline='\n').write(n)
    for f in viejas: os.remove(f)
    S = os.path.join(F, 'sitio.css'); s0 = lee(S); s1, q1 = poda(s0, fuera, vivas); open(S, 'w', encoding='utf8', newline='\n').write(s1)
    print(f'anterior.css {len(css)//1024} -> {len(n)//1024} KB ({q} reglas fuera) · sitio.css {len(s0)//1024} -> {len(s1)//1024} KB ({q1})')
