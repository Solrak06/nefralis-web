import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AbsoluteFill, Easing, continueRender, delayRender, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Escena } from './escena';
import { Metas, camara, lema as sitioLema, plano } from './guion';
import { LEMA } from './piezas';
import { T } from './tiempos';

export type IntroProps = {
  /** Carpeta de las texturas, acabada en «/». */
  base: string;
  /** Densidad de la pantalla. */
  dpr: number;
  /** Escena ya preparada (la web la crea antes para no perder fotogramas). En Studio se crea sola. */
  escena?: Escena | null;
  lienzo?: HTMLCanvasElement | null;
  /** Dónde aterriza cada pieza en la web. Se consulta al empezar la salida. */
  metas?: () => Metas | null;
};

const ANCHO = LEMA.ancho / LEMA.upm;
const entra = Easing.bezier(.16, 1, .3, 1);

export const Intro: React.FC<IntroProps> = ({ base, dpr, escena, lienzo, metas }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const caja = useRef<HTMLDivElement>(null), propia = useRef<Escena | null>(null);
  const [espera] = useState(() => (escena ? null : delayRender('Preparando el mármol')));
  const L = useMemo(() => plano(width, height), [width, height]);

  // El lienzo es un nodo propio: la web lo crea y calienta antes de montar la composición.
  useLayoutEffect(() => {
    const cv = lienzo ?? document.createElement('canvas');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    caja.current!.appendChild(cv);
    const e = (propia.current = escena ?? new Escena(cv, base));
    if (espera !== null) e.listo.then(() => continueRender(espera));
    return () => { cv.remove(); if (!escena) e.libera(); };
  }, [base, escena, lienzo, espera]);

  const meta = t >= T.sale - .02 ? metas?.() ?? null : null;
  useLayoutEffect(() => {
    const e = propia.current; if (!e) return;
    e.tam(width, height, dpr);
    e.pinta(t, meta);
  }, [t, width, height, dpr, meta]);
  useEffect(() => () => { propia.current = null; }, []);

  const k = camara(t, L).k, s = sitioLema(t, L, k, meta, ANCHO), e = s.em / LEMA.upm;
  return (
    <AbsoluteFill>
      <div ref={caja} style={{ position: 'absolute', inset: 0 }} />
      {t > T.lema - .05 && s.alfa > 0 ? (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: 'absolute', inset: 0, opacity: s.alfa }}>
          <g transform={`translate(${s.x} ${s.base}) scale(${e})`} fill="#F4F1EA">
            {LEMA.palabras.map((d, i) => {
              const u = interpolate(t, [T.lema + i * .1, T.lema + i * .1 + .62], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: entra });
              return <path key={i} d={d} opacity={u} transform={`translate(${(1 - u) * 130} ${(1 - u) * 190})`} style={u < 1 ? { filter: `blur(${((1 - u) * 5).toFixed(2)}px)` } : undefined} />;
            })}
          </g>
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};
