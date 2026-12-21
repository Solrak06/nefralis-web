"""v9.3 · Comprueba que las páginas sueltas quedan traducidas: abre páginas al azar en otro idioma y lista lo que sigue en español.

Uso:  python herramientas/i18n_comprobar.py [idioma] [n.º de páginas] [puerto]   (con la web servida en local)
"""
import os, re, sys, json, glob, html, random, subprocess, tempfile, collections
d = os.path.dirname(os.path.abspath(__file__)); web = os.path.dirname(d)
lang = sys.argv[1] if len(sys.argv) > 1 else 'en'
n = int(sys.argv[2]) if len(sys.argv) > 2 else 40
puerto = sys.argv[3] if len(sys.argv) > 3 else '8791'
todas = sorted(os.path.relpath(os.path.dirname(f), web).replace('\\', '/') for f in glob.glob(os.path.join(web, '*', '**', 'index.html'), recursive=True))
todas = [t for t in todas if not t.startswith(('intro', 'herramientas', 'assets', 'fuente', '.'))]
random.seed()
muestra = random.sample(todas, min(n, len(todas)))
edge = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
perfil = tempfile.mkdtemp(prefix='nef_i18nc_')
# lo que se escribe igual en todos los idiomas: unidades, cifras y la marca
IGUAL = re.compile(r'(?:\{n\}|top|Top|kcal|kg|mg|g|min|h|s|%|RM|NEFRALIS|Nefralis|Athletes|[\s·,.:×/+–-])*')
tot, malas = collections.Counter(), 0
for t in muestra:
    out = subprocess.run([edge, '--headless=new', '--disable-gpu', '--virtual-time-budget=8000', '--user-data-dir=' + perfil, '--dump-dom',
                          f'http://127.0.0.1:{puerto}/{t}/?lang={lang}&i18n-falta'], capture_output=True, timeout=60).stdout.decode('utf8', 'replace')
    m = re.search(r'<pre id="I18N_FALTA" hidden="">(.*?)</pre>', out, re.S)
    if not m: print('sin datos', t); continue
    f = json.loads(html.unescape(m.group(1)))
    f = [(k, c) for k, c in f if not IGUAL.fullmatch(re.sub(r'</?[A-Z]/?>', '', k).strip())]
    if f: malas += 1; print(t, len(f))
    for k, c in f: tot[k] += c
print(f'\n{lang}: {malas} de {len(muestra)} páginas con algo sin traducir · {len(tot)} textos distintos')
for k, c in tot.most_common(40): print(c, k[:140])
