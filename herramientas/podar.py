"""v10 · Hoja de las páginas sueltas (alimentos, ejercicios, rutinas…).

La usa construir.py: junta fuente/nefralis.css y fuente/sitio.css y se queda solo con las reglas cuyas clases aparecen en
las páginas sueltas (generar_paginas.py, assets/sitio.js y assets/i18n.js). Así comparten diseño con la web sin descargar
los estilos del editor, la sesión o la cuenta."""
import re, os
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
lee = lambda *p: open(os.path.join(W, *p), encoding='utf8').read()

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

def trozos(sel):
    out, p, ini = [], 0, 0
    for i, c in enumerate(sel):
        if c in '([': p += 1
        elif c in ')]': p -= 1
        elif c == ',' and not p: out.append(sel[ini:i].strip()); ini = i + 1
    return out + [sel[ini:].strip()]

def _grupo(sel, i):
    p = 0
    for j in range(i, len(sel)):
        p += (sel[j] == '(') - (sel[j] == ')')
        if not p: return j
    return len(sel) - 1

def sirve(sel, vivas):
    """¿Puede este selector tocar algo de las páginas sueltas? :is(a,b) vale si vale alguna; :not() y :has() no cuentan."""
    while True:
        m = re.search(r':(is|where|not|has)\(', sel)
        if not m: break
        f = _grupo(sel, m.end() - 1)
        if m[1] in ('is', 'where') and not any(sirve(s, vivas) for s in trozos(sel[m.end():f])): return False
        sel = sel[:m.start()] + sel[f + 1:]
    sel = re.sub(r'\[[^\]]*\]', '', sel)
    return all(n in vivas for n in re.findall(r'[.#]([a-zA-Z_][\w-]*)', sel))

def poda(css, vivas):
    fuera = []
    for cab, cuerpo in _bloques(css):
        if cuerpo is None: continue
        cab = re.sub(r'\s+', ' ', cab)
        if cab.startswith(('@media', '@supports')):
            d = poda(cuerpo, vivas)
            if d.strip(): fuera.append(cab + '{' + d.strip() + '}')
        elif cab.startswith('@'): fuera.append(cab + '{' + cuerpo.strip() + '}')
        else:
            bien = [s for s in trozos(cab) if sirve(s, vivas)]
            if bien: fuera.append(','.join(bien) + '{' + re.sub(r';\s*$', '', re.sub(r'\s*\n\s*', '', cuerpo.strip())) + '}')
    return '\n'.join(fuera)

def clases_de(t):
    """Nombres que el código escribe como clase o identificador: class="…", className=, classList, id="…"."""
    c = re.findall(r'(?:class|id|className)\s*=\s*\\?["\'`]([^"]*?)["`]', t) + re.findall(r'className\s*=\s*\'([^\']*)\'', t) + re.findall(r'class=([\w-]+)', t)
    c += re.findall(r'classList\.\w+\(([^)]*)\)', t) + re.findall(r'class="([^>]*?)"[ >]', t)
    c += re.findall(r'["\'](s-[\w -]+)["\']', t)   # las que se pasan como argumento: cab(…, 's-al')
    c += re.findall(r'["\'] ?([\w -]+)["\'] if ', t) + re.findall(r' else ["\'] ?([a-z][\w -]+)["\']\}', t)          # las que dependen de una condición: {" lim" if …}
    return set(re.findall(r'[A-Za-z_][\w-]*', ' '.join(c)))

def para_paginas():
    codigo = lee('herramientas', 'generar_paginas.py') + lee('assets', 'sitio.js') + lee('assets', 'i18n.js')
    vivas = clases_de(codigo) | {'sitio', 'sala-ej'}
    css = re.sub(r'/\*.*?\*/', '', lee('fuente', 'nefralis.css') + '\n' + lee('fuente', 'sitio.css'), flags=re.S)
    css = poda(css, vivas).replace('url(assets/', 'url(')
    nombres = {m for m in re.findall(r'@keyframes ([\w-]+)', css)}
    for n in nombres:
        if len(re.findall(r'(?<![\w-])' + n + r'(?![\w-])', css)) < 2: css = re.sub(r'@keyframes ' + n + r'\{.*?\}\}\n?', '', css, flags=re.S)
    return '/* generada por construir.py desde fuente/nefralis.css y fuente/sitio.css */\n' + css + '\n'

if __name__ == '__main__':
    t = para_paginas(); print(len(lee('fuente', 'nefralis.css')) // 1024, 'KB ->', len(t) // 1024, 'KB')
