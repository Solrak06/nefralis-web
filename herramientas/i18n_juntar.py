"""v9.3 · Une las traducciones por lotes (herramientas/i18n/traducciones/partes/<idioma>_NN.json) en traducciones/<idioma>.json.

Uso:  python herramientas/i18n_juntar.py en [pt fr it de]

Comprueba cada entrada: los mismos {n} y {x}, las mismas marcas <A>…</A> y no vacía. Las que fallan no entran (se quedan en
español) y se listan.
"""
import os, sys, json, glob, re
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'i18n')
marcas = lambda s: (s.count('{n}'), s.count('{x}'), tuple(sorted(re.findall(r'</?[A-Z]/?>', s))))
for lang in sys.argv[1:] or ['en', 'pt', 'fr', 'it', 'de']:
    dest = os.path.join(d, 'traducciones', lang + '.json')
    tod = json.load(open(dest, encoding='utf8')) if os.path.exists(dest) else {}
    ok = mal = 0
    for f in sorted(glob.glob(os.path.join(d, 'traducciones', 'partes', lang + '_*.json'))):
        for k, v in json.load(open(f, encoding='utf8')).items():
            if not isinstance(v, str) or not v.strip() or marcas(k) != marcas(v):
                mal += 1; print('  mal:', repr(k[:70]), '→', repr(str(v)[:70])); continue
            tod[k] = v; ok += 1
    json.dump(tod, open(dest, 'w', encoding='utf8'), ensure_ascii=False, indent=0)
    print(f'{lang}: {ok} entradas buenas, {mal} descartadas, {len(tod)} en total')
