"""v9.3 · Recoge los textos de las páginas sueltas (calorias/, ejercicios/, rutinas/, aprende/, atletas/…) para los idiomas.

Uso:  python herramientas/i18n_recoger_paginas.py [puerto]   (con la web servida en local: python -m http.server <puerto>)
      →  herramientas/i18n/textos_paginas.json

Abre una muestra de cada tipo de página con assets/i18n.js en modo recoger. Las frases que llevan un nombre dentro (ejercicio,
alimento…) las convierte en plantillas i18n_construir.py, así que basta con una muestra de las fichas.
"""
import os, re, sys, json, glob, html, random, subprocess, tempfile
d = os.path.dirname(os.path.abspath(__file__)); web = os.path.dirname(d)
puerto = sys.argv[1] if len(sys.argv) > 1 else '8791'
todas = sorted(os.path.relpath(os.path.dirname(f), web).replace('\\', '/') for f in glob.glob(os.path.join(web, '*', '**', 'index.html'), recursive=True))
todas = [t for t in todas if not t.startswith(('intro', 'herramientas', 'assets', 'fuente', '.'))]
random.seed(7)
fichas = lambda pre: [t for t in todas if t.startswith(pre) and t.count('/') == 1]
muestra = [t for t in todas if t.count('/') == 0 or t.startswith(('aprende', 'rutinas', 'atletas', 'planes', 'entrenadores', 'gimnasios'))]
muestra += [t for t in fichas('ejercicios/') if t.startswith('ejercicios/ejercicios-de-')]
resto_ej = [t for t in fichas('ejercicios/') if t not in muestra]
muestra += random.sample(resto_ej, min(45, len(resto_ej)))
cal = [t for t in fichas('calorias/') if t not in muestra]
muestra += random.sample(cal, min(45, len(cal)))
muestra += [t for t in todas if t not in muestra and t.count('/') >= 1 and not t.startswith(('ejercicios/', 'calorias/'))]
muestra = sorted(set(muestra))
print(len(muestra), 'páginas de', len(todas))
edge = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
perfil = tempfile.mkdtemp(prefix='nef_i18np_')
tot = {}
for i, t in enumerate(muestra):
    url = f'http://127.0.0.1:{puerto}/{t}/?i18n-recoger'
    try:
        out = subprocess.run([edge, '--headless=new', '--disable-gpu', '--virtual-time-budget=6000', '--user-data-dir=' + perfil, '--dump-dom', url],
                             capture_output=True, timeout=60).stdout.decode('utf8', 'replace')
    except subprocess.TimeoutExpired:
        print('tiempo', t); continue
    m = re.search(r'<pre id="I18N_FALTA" hidden="">(.*?)</pre>', out, re.S)
    if not m: print('sin datos', t); continue
    for k, n in json.loads(html.unescape(m.group(1))): tot[k] = tot.get(k, 0) + n
    if i % 25 == 0: print(i, t, len(tot))
json.dump(sorted(tot.items(), key=lambda x: -x[1]), open(os.path.join(d, 'i18n', 'textos_paginas.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print(len(tot), 'textos')
