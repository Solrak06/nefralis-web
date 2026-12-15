/* Solo para Remotion Studio (npx remotion studio) y por si un día se quiere sacar el vídeo. La web usa web.tsx. */
import React from 'react';
import { AbsoluteFill, Composition, registerRoot, staticFile } from 'remotion';
import { Intro } from './Intro';
import { FPS_VIDEO, T } from './tiempos';

const Suelta: React.FC = () => (
  <AbsoluteFill style={{ background: '#050607' }}>
    <Intro base={staticFile('')} dpr={1} />
  </AbsoluteFill>
);
const dur = Math.round(T.fin * FPS_VIDEO);
registerRoot(() => (
  <>
    <Composition id="IntroHorizontal" component={Suelta} width={1920} height={1080} fps={FPS_VIDEO} durationInFrames={dur} />
    <Composition id="IntroVertical" component={Suelta} width={1080} height={1920} fps={FPS_VIDEO} durationInFrames={dur} />
  </>
));
