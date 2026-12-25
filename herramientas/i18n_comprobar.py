"""v9.3 · Comprueba que las páginas sueltas quedan traducidas: abre páginas al azar en otro idioma y lista lo que sigue en español.

Uso:  python herramientas/i18n_comprobar.py [idioma] [n.º de páginas]   (siempre mira además las vistas de la aplicación)
"""
import os, re, sys, json, glob, random, subprocess, tempfile, collections
sys.stdout.reconfigure(encoding='utf-8')
d = os.path.dirname(os.path.abspath(__file__)); web = os.path.dirname(d)
lang = sys.argv[1] if len(sys.argv) > 1 else 'en'
n = int(sys.argv[2]) if len(sys.argv) > 2 else 40
todas = sorted(os.path.relpath(os.path.dirname(f), web).replace('\\', '/') for f in glob.glob(os.path.join(web, '*', '**', 'index.html'), recursive=True))
todas = [t for t in todas if not t.startswith(('intro', 'herramientas', 'assets', 'fuente', '.'))]
random.seed()
muestra = random.sample(todas, min(n, len(todas)))
muestra = [m + '/' for m in muestra] + ['?sinintro#' + v for v in ('inicio', 'calorias', 'ejercicios', 'rutinas', 'planes', 'atletas', 'atletas=boxeo', 'app', 'aprende', 'taller', 'entrenadores', 'gimnasios', 'precios', 'cuenta', 'marca', 'versiones', 'privacidad')]
sal = os.path.join(tempfile.mkdtemp(prefix='nef_i18nc_'), 'falta.json')
subprocess.run(['node', os.path.join(d, 'i18n_paginas.mjs'), lang, sal], input=json.dumps(muestra).encode(), check=True)
# lo que se escribe igual en todos los idiomas: unidades, cifras y la marca
IGUAL = re.compile(r'(?:\{n\}|top|Top|kcal|kg|mg|g|min|h|s|%|RM|NEFRALIS|Nefralis|Athletes|[\s·,.:×/+–-])*')
# el traductor vuelve a mirar lo que él mismo escribió: eso ya está bien
D = json.load(open(os.path.join(web, 'assets', 'i18n', lang + '.json'), encoding='utf8'))
num = lambda s: re.sub(r'\d+(?:[.,]\d+)*', '{n}', s)
YA = {num(v) for v in D.values()} | {num(v)[:1].lower() + num(v)[1:] for v in D.values()} | {'YouTube', 'TikTok', '@nefralisapp', '@nefralis'}
YA_X = [re.compile(re.escape(num(v)).replace(r'\{x\}', '.+')) for v in D.values() if '{x}' in v]
def ya(k):
    k = k.strip(' ·:…')
    return k in YA or k + '…' in YA or any(r.fullmatch(k) for r in YA_X) or ' · ' in k and all(ya(x) for x in k.split(' · '))
tot, malas = collections.Counter(), 0
for t, f in json.load(open(sal, encoding='utf8')).items():
    f = [(k, c) for k, c in f if not IGUAL.fullmatch(re.sub(r'</?[A-Z]/?>', '', k).strip()) and not all(ya(x) or IGUAL.fullmatch(x.strip()) for x in re.split(r'</?[A-Z]/?>', k))]
    if f: malas += 1; print(t, len(f))
    for k, c in f: tot[k] += c
print(f'\n{lang}: {malas} de {len(muestra)} páginas con algo sin traducir · {len(tot)} textos distintos')
for k, c in tot.most_common(40): print(c, k[:140])
