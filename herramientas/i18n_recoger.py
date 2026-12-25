"""v9.3 · Recoge todos los textos en español que enseña la web, para el diccionario de idiomas.

Uso:  python herramientas/i18n_recoger.py   →  herramientas/i18n/textos_spa.json

Monta la web como herramientas/probar.py, pero con assets/i18n.js en modo «recoger» (diccionario vacío): cada texto que
aparece en pantalla y no encuentra traducción queda apuntado. Recorre el test de flujo (rutinas, sesiones, fichas, test de
Aprende…) y después abre cada vista. Los números van como {n}.
"""
import os, re, json, subprocess, tempfile, html, shutil
d = os.path.dirname(os.path.abspath(__file__))
web = os.path.dirname(d)
s = open(os.path.join(web, 'index.html'), encoding='utf8').read()
app = open(os.path.join(d,'app.legible.js'), encoding='utf8').read()
i18n = open(os.path.join(web, 'assets', 'i18n.js'), encoding='utf8').read()
s = s.replace('window.__NEF_LANG=l;', 'window.__NEF_LANG="xx";', 1)   # como otro idioma: los títulos no se trocean por palabras
s = re.sub(r'<script src="assets/i18n\.js[^"]*" defer(?: fetchpriority="low")?></script>', lambda m: '<script>' + i18n + '</script>', s, count=1)
s = re.sub(r'<script src="assets/app\.js[^"]*" defer(?: fetchpriority="low")?></script>', lambda m: '<script>' + app + '</script>', s, count=1)
s = s.replace('/* ═════════════ Arranque', 'window.__gen=generarRutina;window.__irSub=irSub;window.__cfgPedido=cfgPedido;window.__appADia=appADia;window.__PL=PLANES;window.__E=()=>E;window.__guardar=guardar;window.__rdp=rutinaDePlan;window.__CATID=CATID;window.__ATL=ATL;window.__planAtleta=planAtleta;window.__pintarAtletas=pintarAtletas;window.SPLITS_T=d=>(SPLITS[d]||[]).map(x=>x.id);try{localStorage.clear()}catch(e){}\n/* ═════════════ Arranque', 1)
pre = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><script>window.__err=[];addEventListener("error",e=>__err.push(e.message));history.pushState=function(){};history.back=function(){}</script></head><body>'
t = open(os.path.join(d, 'test_flujo.js'), encoding='utf8').read()
extra = r'''
(async()=>{const sl=ms=>new Promise(r=>setTimeout(r,ms));
 while(!document.getElementById('LOG'))await sl(500);
 const vistas=[...new Set([...document.querySelectorAll('[data-vista]')].map(v=>v.dataset.vista))];
 for(const v of vistas){location.hash=v;await sl(900);}
 // diálogos y pestañas que el test no abre
 for(const b of document.querySelectorAll('[role="tab"],.chip[data-g],.sub-tab'))try{b.click();await sl(40)}catch(e){}
 // Athletes: cada deporte y cada opción, y el diálogo del plan
 location.hash='atletas';await sl(900);
 for(const id of [...document.querySelectorAll('[data-dep]')].map(b=>b.dataset.dep)){document.querySelector(`[data-dep="${id}"]`).click();await sl(150)}
 for(const [g,v] of [...document.querySelectorAll('#atlRaiz select[data-g]')].flatMap(s=>[...s.options].map(o=>[s.dataset.g,o.value]))){const s=document.querySelector(`#atlRaiz select[data-g="${g}"]`);if(s){s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}));await sl(120)}}
 document.querySelector('#atlVer')?.click();await sl(600);document.querySelector('dialog[open]')?.close();
 document.querySelector('#nefIdioma')?.click();await sl(200);
 location.hash='inicio';await sl(600);
 const o=[...window.__I18N_FALTA.entries()].sort((a,b)=>b[1]-a[1]);
 const p=document.createElement('pre');p.id='FALTA';p.textContent=JSON.stringify(o);document.body.appendChild(p);
})();
'''
pag = os.path.join(d, 'test_i18n.html')
open(pag, 'w', encoding='utf8').write(pre + s + '<script>' + t + '</script><script>' + extra + '</script></body></html>')
if not os.path.exists(os.path.join(d, 'assets')): shutil.copytree(os.path.join(web, 'assets'), os.path.join(d, 'assets'))
edge = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
url = 'file:///' + pag.replace('\\', '/') + '?i18n-recoger'
out = subprocess.run([edge, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--virtual-time-budget=400000',
                      '--user-data-dir=' + tempfile.mkdtemp(prefix='nef_i18n_'), '--dump-dom', url], capture_output=True, timeout=900).stdout.decode('utf8', 'replace')
m = re.search(r'<pre id="FALTA">(.*?)</pre>', out, re.S)
if not m: print('SIN DATOS', len(out)); raise SystemExit(1)
datos = json.loads(html.unescape(m.group(1)))
os.makedirs(os.path.join(d, 'i18n'), exist_ok=True)
json.dump(datos, open(os.path.join(d, 'i18n', 'textos_spa.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print(len(datos), 'textos')
os.remove(pag)
