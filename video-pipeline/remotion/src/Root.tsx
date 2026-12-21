import React from "react";
import { Composition } from "remotion";
import { CabeceraPerfil, LOOP } from "./cabecera";
import { FPS } from "./lib";
import { FxPreview } from "./FxPreview";
import { MODELS_FRAMES, ModelsPreview } from "./ModelsPreview";
import { PREVIEW_FRAMES, TransPreview } from "./TransPreview";
import { WORKSHOP_FRAMES, WorkshopPreview } from "./WorkshopPreview";
import { Thumbnail } from "./scenes";
import { Main, TOTAL_FRAMES } from "./Video";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Noticia" component={Main} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
      {/* Portada para TikTok (9:16). Lo importante, dentro de la franja central 3:4 (y 240-1680): es lo que se ve en el perfil. */}
      <Composition id="Miniatura" component={Thumbnail} durationInFrames={1} fps={FPS} width={1080} height={1920} />
      {/* Vista previa de un efecto GTA de public/fx/ (props: {"name":"wanted"}) */}
      {/* Muestrario de transiciones tematizadas (transitions.tsx) */}
      <Composition id="Transiciones" component={TransPreview} durationInFrames={PREVIEW_FRAMES} fps={FPS} width={1080} height={1920} />
      {/* Muestrario de los modelos 3D tematizados (models3d.tsx) */}
      <Composition id="Modelos3D" component={ModelsPreview} durationInFrames={MODELS_FRAMES} fps={FPS} width={1080} height={1920} />
      {/* Muestrario del taller 3D: impresión por capas, vitrina, puzle, barrera, regalo, corona (print3d.tsx, props3d.tsx) */}
      <Composition id="Taller3D" component={WorkshopPreview} durationInFrames={WORKSHOP_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="FxPreview" component={FxPreview} durationInFrames={300} fps={FPS} width={1080} height={1920} defaultProps={{ name: "wanted" }} />
      {/* Cabecera animada del perfil de TikTok de DanIA Studio: bucle perfecto de 30 s, 16:9, sin audio (cabecera.tsx) */}
      <Composition id="Cabecera" component={CabeceraPerfil} durationInFrames={LOOP} fps={FPS} width={1920} height={1080} />
    </>
  );
};
