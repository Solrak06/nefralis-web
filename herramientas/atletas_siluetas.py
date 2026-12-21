"""v9.3 · Pasa las siluetas de deportes (PNG blancas sobre transparente, hechas por GPT) a assets/atletas/<deporte>.webp.

Uso: python herramientas/atletas_siluetas.py <carpeta con los PNG> [...]
Recorta al contenido, centra en un cuadrado con margen igual y guarda a 240 px (se usan como máscara CSS).
"""
import os, sys, glob
from PIL import Image
web = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dest = os.path.join(web, 'assets', 'atletas'); os.makedirs(dest, exist_ok=True)
for carpeta in sys.argv[1:]:
    for f in sorted(glob.glob(os.path.join(carpeta, '*.png'))):
        n = os.path.splitext(os.path.basename(f))[0]
        if n.startswith('_'): continue
        im = Image.open(f).convert('RGBA')
        a = im.getchannel('A').point(lambda v: 255 if v > 24 else 0)
        im = im.crop(a.getbbox())
        lado = int(max(im.size) * 1.06)
        c = Image.new('RGBA', (lado, lado), (255, 255, 255, 0))
        c.alpha_composite(im, ((lado - im.width) // 2, (lado - im.height) // 2))
        c = c.resize((240, 240), Image.LANCZOS)
        blanco = Image.new('RGBA', c.size, (255, 255, 255, 255)); blanco.putalpha(c.getchannel('A'))
        blanco.save(os.path.join(dest, n + '.webp'), 'WEBP', quality=90, method=6)
        print(n, os.path.getsize(os.path.join(dest, n + '.webp')), 'bytes')
