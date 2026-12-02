/**
 * HISTORIA: «"Grand Theft Auto VI: The Album", primera banda sonora de videojuego nº 1 en el Billboard 200» (Videojuegos · 2 dic 2026).
 * Lista del 5 dic 2026 (publicada el 30 nov): 165.000 unidades en su primera semana (Luminate). 34 canciones (edición estándar).
 * Ninguna banda sonora de videojuego había entrado antes ni en el top 20.
 * Fondos: arte oficial de rockstargames.com. Efectos GTA: public/fx/v7-*.webm (gta-fx).
 * Fuentes: Billboard, Game Rant, Wccftech, The Loadout.
 */
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Bg, Chip, MaskLine, punch } from "./components";
import { C, FONT_BODY, FONT_HEAD, popSpring, ramp, softSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, Lema, NewsBar, Poll, SceneDef, SceneProps } from "./news";

const DATE = "2 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={3} label="VIDEOJUEGOS" date={DATE} />;
const FX_Y = { numero1: 520, unidades: 40 };

// ---------- disco de vinilo (dibujo propio) ----------
const Vinyl: React.FC<{ size: number; spin: number }> = ({ size, spin }) => (
  <svg viewBox="0 0 200 200" width={size} height={size} style={{ rotate: `${spin}deg` }}>
    <circle cx="100" cy="100" r="98" fill="#0d0d10" />
    {[86, 74, 62, 50].map((r) => (
      <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="#25252c" strokeWidth="2" />
    ))}
    <circle cx="100" cy="100" r="36" fill={C.nv} />
    <path d="M 100 64 A 36 36 0 0 1 136 100 L 100 100 Z" fill={C.yellow} opacity="0.9" />
    <text x="100" y="106" textAnchor="middle" fontFamily="Anton" fontSize="20" fill="#fff">
      VI
    </text>
    <circle cx="100" cy="100" r="4" fill="#0d0d10" />
    <path d="M 40 50 A 70 70 0 0 1 80 28" fill="none" stroke="#fff" strokeOpacity="0.18" strokeWidth="6" strokeLinecap="round" />
  </svg>
);

// =====================================================================
// 1. GANCHO: primera banda sonora de videojuego nº 1
// =====================================================================
const Hook: React.FC<SceneProps> = ({ dur, startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fBanda = w("banda");
  const fNum = w("numero");
  const fGta = w("gta");
  const z = punch(frame, fps, fGta, 0.05);
  return (
    <AbsoluteFill style={{ scale: String(z) }}>
      <Bg src="img/keyart.jpg" dur={dur} dim={0.55} from={1.1} to={1.25} y={[0, -40]} />
      <HookBadge label="ÚLTIMA HORA" date="2 DIC 2026" />
      <div style={{ position: "absolute", left: 80, top: 230 }}>
        <MaskLine delay={-9} size={110} color={C.yellow} shadow={C.ink}>
          Por primera vez
        </MaskLine>
        <MaskLine delay={-5} size={110} shadow={C.ink}>
          en la historia
        </MaskLine>
      </div>
      <Chip text="La banda sonora de un videojuego" delay={fBanda - 4} color={C.white} size={40} style={{ left: 80, top: 520 }} />
      <GtaFx name="v7-numero1" from={Math.max(0, fNum - 40)} style={{ translate: `0 ${FX_Y.numero1}px` }} />
      <div style={{ position: "absolute", left: 80, top: 1080, display: "flex", alignItems: "center", gap: 24, scale: String(popSpring(frame, fps, fGta - 4)), opacity: frame >= fGta - 4 ? 1 : 0, transformOrigin: "left center" }}>
        <BrandLogo slug="rockstargames" size={110} />
        <div style={{ fontFamily: FONT_HEAD, fontSize: 90, color: C.white, textShadow: `6px 6px 0 ${C.ink}` }}>GTA VI: THE ALBUM</div>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. DATOS: Billboard 200 · 165.000 unidades
// =====================================================================
const Datos: React.FC<SceneProps> = ({ dur, startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("datos", q, startMs);
  const fBill = w("billboard");
  const f165 = w("165");
  return (
    <AbsoluteFill>
      <Bg src="img/poster.jpg" dur={dur} dim={0.7} from={1.1} to={1.22} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 260, display: "flex", justifyContent: "center", alignItems: "center", gap: 30, scale: String(popSpring(frame, fps, fBill - 4)), opacity: frame >= fBill - 4 ? 1 : 0 }}>
        <BrandLogo slug="billboard" size={300} color={C.white} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 90, color: C.nvLight, opacity: ramp(frame, fBill, 6), textShadow: `6px 6px 0 ${C.ink}` }}>
        Nº 1 · BILLBOARD 200
      </div>
      <GtaFx name="v7-unidades" from={Math.max(0, f165 - 20)} style={{ translate: `0 ${FX_Y.unidades}px` }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. DETALLE: 34 canciones · ningún juego en el top 20
// =====================================================================
const Detalle: React.FC<SceneProps> = ({ dur, startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("detalle", q, startMs);
  const f34 = w("34");
  const fNing = w("ningun");
  const fTop = w("top");
  const disc = softSpring(frame, fps, 0);
  return (
    <AbsoluteFill>
      <Bg src="img/skyline.jpg" dur={dur} dim={0.7} from={1.05} to={1.18} />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 540 - 260, top: 280, translate: `${interpolate(disc, [0, 1], [-600, 0])}px 0` }}>
        <Vinyl size={520} spin={frame * 3} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center", scale: String(popSpring(frame, fps, f34 - 4)), opacity: frame >= f34 - 4 ? 1 : 0 }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 150, lineHeight: 1, color: C.white, textShadow: `8px 8px 0 ${C.ink}` }}>
          <span style={{ color: C.yellow }}>34</span> CANCIONES
        </div>
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1010, padding: "18px 26px", borderRadius: 20, background: "rgba(10,6,14,0.88)", borderLeft: `10px solid ${C.nv}`, opacity: ramp(frame, fNing - 4, 6) }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 38, color: C.white, lineHeight: 1.25 }}>
          Ningún disco de videojuego había llegado ni al <span style={{ color: C.nvLight, opacity: frame >= fTop - 2 ? 1 : 0.3 }}>TOP 20</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. CIERRE
// =====================================================================
const Cierre: React.FC<SceneProps> = (p) => (
  <Poll {...p} segId="cierre" line1="¿Lo has" line2="escuchado?" size1={170} size2={150} footer="Fuentes: Billboard · Game Rant · Wccftech · The Loadout" bar={<Bar active={3} />} />
);

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    <Img src={staticFile("img/keyart.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", scale: "1.15" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,8,20,0.85) 0%, rgba(5,8,20,0.45) 40%, rgba(5,8,20,0.85) 66%, rgba(5,8,20,0.95) 100%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 44, color: C.white, background: C.red, padding: "10px 26px", borderRadius: 10, letterSpacing: "0.08em" }}>
        ● ÚLTIMA HORA
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 250, lineHeight: 1.0, color: C.nvLight, marginTop: 20, textShadow: `0 0 50px ${C.nv}, 10px 10px 0 ${C.ink}` }}>GTA 6</div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 130, lineHeight: 1.05, color: C.white, textShadow: `8px 8px 0 ${C.ink}` }}>SU MÚSICA, Nº 1</div>
    </div>
    <div style={{ position: "absolute", left: 90, top: 900 }}>
      <Vinyl size={380} spin={20} />
    </div>
    <div style={{ position: "absolute", left: 520, top: 940, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 20 }}>
      <BrandLogo slug="billboard" size={260} color={C.white} />
      <div style={{ fontFamily: FONT_HEAD, fontSize: 110, lineHeight: 1, color: C.yellow, textShadow: `6px 6px 0 ${C.ink}` }}>165.000</div>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 36, color: C.white }}>UNIDADES EN 1 SEMANA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1450, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: C.ink, background: C.nvLight, padding: "10px 26px", borderRadius: 999 }}>1ª BANDA SONORA DE JUEGO EN LOGRARLO</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1620, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: C.white, opacity: 0.9 }}>
      VIDEOJUEGOS · TE LO CUENTO EN 1 MINUTO
    </div>
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, flash: C.nv },
  { key: "datos", firstSeg: "datos", C: Datos, flash: C.nvLight },
  { key: "detalle", firstSeg: "detalle", C: Detalle, flash: C.nv },
  { key: "cierre", firstSeg: "cierre", C: Cierre, flash: C.nv },
];

// sfx: impact, whoosh, whoosh_down, riser, pop, ding, glitch, shutter, cash
const Sfx: React.FC<{ at: number; src: string; volume?: number }> = ({ at, src, volume = 0.5 }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90} layout="none">
    <Audio src={staticFile(`sfx/${src}.wav`)} volume={volume} />
  </Sequence>
);
export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  return (
    <>
      <Sfx at={0} src="impact" volume={0.5} />
      <Sfx at={at("hook", "banda") - 4} src="pop" volume={0.35} />
      <Sfx at={at("hook", "numero") - 40 + 46} src="cash" volume={0.5} />
      <Sfx at={at("lema", "menos")} src="ding" volume={0.4} />
      <Sfx at={at("datos", "billboard") - 4} src="pop" volume={0.4} />
      <Sfx at={at("datos", "165") - 20} src="riser" volume={0.3} />
      <Sfx at={at("detalle", "34") - 4} src="pop" volume={0.4} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.5} />
    </>
  );
};
