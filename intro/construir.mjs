// Empaqueta la intro:  node intro/construir.mjs           → assets/intro/intro.js (lo que carga la web)
//                      node intro/construir.mjs --prueba  → intro/prueba.js (banco de pruebas, no se publica)
import { build } from 'esbuild';
import { statSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url)), prueba = process.argv.includes('--prueba');
const outfile = prueba ? join(aqui, 'prueba.js') : join(aqui, '..', 'assets', 'intro', 'intro.js');
// el GLSL va dentro de cadenas: se le quitan comentarios, saltos y espacios que no hacen falta
const glsl = {
  name: 'glsl', setup(b) {
    b.onLoad({ filter: /sombras\.ts$/ }, (a) => ({
      loader: 'ts', contents: readFileSync(a.path, 'utf8').replace(/`([^`]*)`/g, (_, s) => '`' + s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/[ \t]*\/\/[^\n]*/g, '').split('\n')
        .map((l) => (/^\s*#/.test(l) ? l.trim() + '\u0001' : l.trim().replace(/\s+/g, ' ').replace(/ ?([=+*,;{}()<>?:]) ?/g, '$1'))).join(' ').replace(/\u0001 ?/g, '\n').replace(/ +/g, ' ') + '`'),
    }));
  },
};
await build({
  entryPoints: [join(aqui, 'src', prueba ? 'prueba.tsx' : 'web.tsx')], outfile, bundle: true, minify: !prueba, format: 'iife', target: ['es2020', 'safari15'],
  jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"', AudioContext: 'undefined' },   // la intro es muda: que Remotion no abra el audio
  legalComments: 'none', logLevel: 'warning', plugins: prueba ? [] : [glsl],
  banner: prueba ? {} : { js: '/*! Intro de Nefralis. Hecha con Remotion (remotion.dev). Fuente: intro/ */' },
});
console.log(outfile, Math.round(statSync(outfile).size / 1024) + ' KB,', Math.round(gzipSync(readFileSync(outfile)).length / 1024) + ' KB comprimido');
