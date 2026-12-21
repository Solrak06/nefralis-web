"""v10 · Mete el CSS anterior en capas, para que la hoja nueva (fuente/nefralis.css, sin capa) mande siempre sin pelear por especificidad.

Los «!important» de una capa ganan a todo lo que venga después, así que se quitan y sus declaraciones pasan a una segunda capa
(«<capa>-fuerte»): dentro del CSS antiguo el resultado es el mismo, y el nuevo queda por encima de las dos."""
import re

def _bloques(t):
    """trocea en (cabecera, cuerpo) de primer nivel; los sueltos acabados en ; van con cuerpo None"""
    i, n, ini, out = 0, len(t), 0, []
    while i < n:
        c = t[i]
        if c in '"\'':
            i = t.index(c, i + 1) + 1; continue
        if c == ';':
            out.append((t[ini:i].strip(), None)); ini = i + 1
        elif c == '{':
            p, j = 1, i + 1
            while p:
                d = t[j]
                if d in '"\'': j = t.index(d, j + 1)
                elif d == '{': p += 1
                elif d == '}': p -= 1
                j += 1
            out.append((t[ini:i].strip(), t[i + 1:j - 1])); i = ini = j; continue
        i += 1
    return out

def _declaraciones(t):
    out, p, ini, q = [], 0, 0, ''
    for i, c in enumerate(t):
        if q:
            if c == q: q = ''
        elif c in '"\'': q = c
        elif c == '(': p += 1
        elif c == ')': p -= 1
        elif c == ';' and not p: out.append(t[ini:i].strip()); ini = i + 1
    out.append(t[ini:].strip())
    return [d for d in out if d]

ANIDA = ('@media', '@supports', '@container', '@layer')

def _parte(t):
    normal, fuerte = [], []
    for cab, cuerpo in _bloques(t):
        if cuerpo is None: continue
        if cab.startswith(ANIDA):
            a, b = _parte(cuerpo)
            if a: normal.append(cab + '{' + a + '}')
            if b: fuerte.append(cab + '{' + b + '}')
        elif cab.startswith('@'):
            normal.append(cab + '{' + cuerpo.strip() + '}')
        else:
            n, f = [], []
            for d in _declaraciones(cuerpo):
                m = re.sub(r'\s*!\s*important\s*$', '', d)
                (f if m != d else n).append(m)
            if n: normal.append(cab + '{' + ';'.join(n) + '}')
            if f: fuerte.append(cab + '{' + ';'.join(f) + '}')
    return '\n'.join(normal), '\n'.join(fuerte)

def en_capas(css, capa):
    a, b = _parte(re.sub(r'/\*.*?\*/', '', css, flags=re.S))
    return f'@layer {capa}{{\n{a}\n}}\n@layer {capa}-fuerte{{\n{b}\n}}\n'
