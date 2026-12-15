/* La intro dentro de la web: prepara la escena tras la brasa de espera, monta la composición de Remotion con <Player>
   y entrega la página. Quien decide si se ve (y quien la quita si algo falla) es fuente/umbral.js, en la cabecera. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Player, PlayerRef } from '@remotion/player';
import { Escena } from './escena';
import { Metas } from './guion';
import { Intro } from './Intro';
import { LEMA, LOGO, NOMBRE } from './piezas';
import { FPS_WEB, T } from './tiempos';

type Umbral = { viva?: boolean; quieta?: boolean; abierta?: boolean; fuera: (porque: string) => void; paso: (clase: string) => void };
const U = (window as unknown as { __umbral?: Umbral }).__umbral;
let caja: HTMLElement | null = null;   // si este archivo sale de la caché, se ejecuta antes de que la página tenga su hueco: se busca después
const base = ((document.currentScript as HTMLScriptElement | null)?.src ?? location.href).replace(/[^/]*$/, '');
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));
const medida = () => ({ w: caja!.clientWidth, h: caja!.clientHeight, dpr: window.devicePixelRatio || 1 });

/** Dónde está cada pieza de la marca en la portada. Si algo no se puede medir, esa pieza se desvanece y ya está. */
function destinos(): Metas {
  const q = (s: string) => document.querySelector<HTMLElement>(s), bajo = q('#navBajo')?.getBoundingClientRect();
  const alto = bajo && bajo.height > 4 ? Math.min(innerHeight, bajo.top) : innerHeight;   // en el móvil manda la barra de abajo
  const ve = (r: DOMRect) => r.width > 4 && r.top > -r.height / 2 && r.top + r.height * .6 < alto;
  const m: Metas = {}, logo = q('#nave .nave-marca img'), h1 = q('#h-hero'), le = q('#intro .intro-lema');
  if (logo) { const r = logo.getBoundingClientRect(); if (ve(r)) m.busto = { x: r.left + LOGO.x * r.width, y: r.top + LOGO.y * r.height, w: LOGO.w * r.width, h: LOGO.h * r.height }; }
  const fuente = (f: string, txt: string) => { try { return document.fonts.check(f, txt); } catch { return false; } };
  const ene = h1?.firstElementChild;
  if (h1 && ene && fuente('900 40px Cinzel', 'NEFRALIS')) {
    const r = ene.getBoundingClientRect(), em = parseFloat(getComputedStyle(h1).fontSize);
    if (ve(r)) m.nombre = { x: r.left, base: r.top + r.height / 2 + em * (NOMBRE.asc - NOMBRE.des) / 2, em };
  }
  if (le) {
    const r = le.getBoundingClientRect(), c = getComputedStyle(le), em = parseFloat(c.fontSize), pt = parseFloat(c.paddingTop);
    if (ve(r)) {
      m.rombo = { x: r.left + 4, y: r.top + .5, lado: 8, linea: Math.min(280, innerWidth * .6) - 4 };
      if (fuente('italic 500 30px "Cormorant Garamond"', 'Don’t')) m.lema = { x: r.left, base: r.top + pt + (r.height - pt) / 2 + em * (LEMA.asc - LEMA.des) / 2, em };
    }
  }
  return m;
}

const Obra: React.FC<{ escena: Escena; lienzo: HTMLCanvasElement }> = ({ escena, lienzo }) => {
  const ref = useRef<PlayerRef>(null), [m, pon] = useState(medida), fijas = useRef<Metas | null>(null);
  useEffect(() => {
    const p = ref.current!, hecho = new Set<string>();
    const una = (n: string, f: () => void) => { if (!hecho.has(n)) { hecho.add(n); f(); } };
    let antes = performance.now(), lentos = 0;
    const fr = (e: { detail: { frame: number } }) => {
      const t = e.detail.frame / FPS_WEB, ya = performance.now(), dt = ya - antes; antes = ya;
      if (t > .1) una('viva', () => U!.paso('umbral-viva'));
      // si el equipo no llega, se baja la resolución una vez (o dos) sin que se note
      if (t > .2 && t < T.cae && dt > 24) { if (++lentos === 9 && escena.calidad > .5) { lentos = 0; escena.calidad *= .78; } }
      if (t >= T.destapa) una('destapa', () => U!.paso('umbral-destapa'));
      if (t >= T.sale) una('sale', () => U!.paso('umbral-abre'));
      if (t >= T.sale + .34) una('entra', () => U!.paso('umbral-entra'));
      if (t >= T.llega + .02) una('posa', () => U!.paso('umbral-posa'));
    };
    // ?intro=4.9 la deja parada en ese segundo, para revisarla
    const para = parseFloat(new URLSearchParams(location.search).get('intro') ?? '');
    if (para > 0) { U!.quieta = true; p.pause(); requestAnimationFrame(() => p.seekTo(Math.round(para * FPS_WEB))); }
    const fin = () => U!.fuera('fin');
    p.addEventListener('frameupdate', fr); p.addEventListener('ended', fin); p.addEventListener('error', fin);
    let pide = 0; const cambia = () => { cancelAnimationFrame(pide); pide = requestAnimationFrame(() => { fijas.current = null; pon(medida()); }); };
    addEventListener('resize', cambia);
    return () => { p.removeEventListener('frameupdate', fr); p.removeEventListener('ended', fin); p.removeEventListener('error', fin); removeEventListener('resize', cambia); };
  }, [escena]);
  const props = useMemo(() => ({ base, dpr: m.dpr, escena, lienzo, metas: () => (fijas.current ??= destinos()) }), [m.dpr, escena, lienzo]);
  return (
    <Player ref={ref} component={Intro} inputProps={props} fps={FPS_WEB} durationInFrames={Math.round(T.fin * FPS_WEB)} compositionWidth={m.w} compositionHeight={m.h}
      style={{ width: '100%', height: '100%' }} autoPlay initiallyMuted controls={false} loop={false} clickToPlay={false} doubleClickToFullscreen={false} spaceKeyToPlayOrPause={false}
      moveToBeginningWhenEnded={false} numberOfSharedAudioTags={0} logLevel="error" acknowledgeRemotionLicense />
  );
};

(async () => {
  if (!U || U.abierta) return;
  try {
    const lienzo = document.createElement('canvas'); lienzo.setAttribute('aria-hidden', 'true');
    const escena = new Escena(lienzo, base);
    // la página termina de montarse debajo y las letras llegan; la escena se compila mientras tanto
    const pagina = document.readyState === 'loading' ? new Promise((r) => document.addEventListener('DOMContentLoaded', r, { once: true })) : null;
    await Promise.all([escena.listo, pagina]);
    caja = document.getElementById('umbral'); if (!caja) throw new Error('falta #umbral');
    await Promise.race([document.fonts?.ready, espera(900)]);
    if (document.hidden) await new Promise<void>((r) => { const f = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', f); r(); } }; document.addEventListener('visibilitychange', f); });
    if (U.abierta) return escena.libera();
    // dos pasadas por el fotograma más caro: la primera calienta, la segunda dice a qué resolución puede ir este equipo
    const m = medida(); escena.tam(m.w, m.h, m.dpr); escena.mide(1.2, null); escena.mide(T.golpe3 + .3, null);
    const ms = escena.mide(T.golpe3 + .3, null); escena.calidad = Math.min(1, Math.max(.5, Math.sqrt(11.5 / ms)));
    escena.tam(m.w, m.h, m.dpr); escena.mide(T.sale + .1, null);
    if (U.abierta) return escena.libera();
    const obra = caja.querySelector<HTMLElement>('.umbral-obra')!, raiz = createRoot(obra);
    U.viva = true;
    document.addEventListener('nefralis:intro-fin', () => setTimeout(() => { raiz.unmount(); escena.libera(); }, 0), { once: true });
    raiz.render(<Obra escena={escena} lienzo={lienzo} />);
  } catch (e) {
    console.info('Intro de Nefralis: no se puede mostrar aquí.', e);
    U.fuera('error');
  }
})();
