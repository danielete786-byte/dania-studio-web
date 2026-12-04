/**
 * HISTORIA: «Rumores de Gemini 5» (Noticia IA · 4 dic 2026).
 * - Sundar Pichai (pódcast «Sources» de Alex Heath, 21 oct 2026): sus evaluaciones internas indican que Gemini 5 superará
 *   a Gemini 4 Argon. Sin fecha, especificaciones ni precio. (Let's Data Science, Crypto Briefing, BornCity…)
 * - Investigadores de Google DeepMind dejaron caer «Gemini 5» en redes tras el lanzamiento de Gemini 4 Neon (18 nov 2026).
 *   Es un RUMOR (NokiaPowerUser, vidau.ai).
 * - Koray Kavukcuoglu, jefe de Google DeepMind, al Financial Times (~29 nov 2026): atribuye sus últimos avances a la
 *   automejora recursiva (la IA ayuda a mejorar la IA), sin renunciar a la supervisión humana.
 * - No hay fecha, precio ni anuncio oficial de Gemini 5.
 *
 * Estilo v2 + IMÁGENES HIPERREALISTAS: 6 fotos generadas con IA en local (RealVisXL V5 Lightning), escaladas x4 con
 * Real-ESRGAN a 2160×3840 (UHD) y con mapa de profundidad (Depth Anything V2) para un parallax 2.5D con feDisplacementMap.
 * En pantalla se avisa: «Imágenes generadas con IA». Sin logos inventados ni caras de personas reales.
 */
import React from "react";
import { AbsoluteFill, continueRender, delayRender, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, GOLD, GREEN, lerp, makeSlashEnter, MetalText, sceneF, Sfx, Shockwave, Slam, SlashMark, SlashStrokes, Sparks, SpeedLines, Starburst, TEAR, tearClip, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, MONO, NewsBar, SceneDef, SceneProps } from "./news";

const DATE = "4 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={5} label="NOTICIA IA" date={DATE} />;
const BLUE = C.nv;
const LAV = C.nvLight;
const VIOLET = "#9B6BFF";
const ICE = "#BFD0FF";
const COOL: [string, string, string] = ["#FFFFFF", "#C9D4FF", "#5574FF"];

const enterA = makeSlashEnter(1);
const enterB = makeSlashEnter(-1);

// =====================================================================
// FOTO HIPERREALISTA UHD con parallax 2.5D (mapa de profundidad) + Ken Burns + etalonaje
// =====================================================================
const IMG = (n: string) => staticFile(`img/gemini5/${n}.jpg`);
const DEPTH = (n: string) => staticFile(`img/gemini5/${n}_depth.png`);
const BOX = { x: -54, y: -96, w: 1188, h: 2112 }; // 9:16 con margen para que el desplazamiento no deje bordes

/** Espera a que la foto y su mapa estén decodificados antes de dar el fotograma por bueno. */
const usePreload = (srcs: string[]) => {
  const [handle] = React.useState(() => delayRender(`foto ${srcs[0]}`, { timeoutInMilliseconds: 90000 }));
  React.useEffect(() => {
    Promise.all(
      srcs.map((s) => {
        const im = new Image();
        im.src = s;
        return im.decode().catch(() => undefined);
      }),
    ).finally(() => continueRender(handle));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handle]);
};

const Photo: React.FC<{ name: string; dur: number; zoom?: [number, number]; par?: [number, number]; pan?: [number, number]; dim?: number; blur?: number }> = ({
  name,
  dur,
  zoom = [1.05, 1.18],
  par = [-26, 26],
  pan = [0, 0],
  dim = 0.25,
  blur = 0,
}) => {
  const frame = useCurrentFrame();
  const fid = "ph" + React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  usePreload([IMG(name), DEPTH(name)]);
  const e = Easing.bezier(0.33, 0, 0.67, 1)(interpolate(frame, [0, Math.max(1, dur)], [0, 1], clamp));
  const s = interpolate(e, [0, 1], zoom);
  const d = interpolate(e, [0, 1], par);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#02030a" }}>
      <AbsoluteFill style={{ scale: String(s), translate: `${interpolate(e, [0, 1], [0, pan[0]])}px ${interpolate(e, [0, 1], [0, pan[1]])}px`, filter: blur ? `blur(${blur}px)` : undefined }}>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <defs>
            <filter id={fid} filterUnits="userSpaceOnUse" x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} colorInterpolationFilters="sRGB">
              <feImage href={DEPTH(name)} x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} preserveAspectRatio="none" result="depth" />
              <feDisplacementMap in="SourceGraphic" in2="depth" scale={d} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
          <image href={IMG(name)} x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} preserveAspectRatio="none" filter={`url(#${fid})`} />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(160deg, rgba(85,116,255,0.22), rgba(155,107,255,0.12) 50%, rgba(255,111,181,0.10))", mixBlendMode: "soft-light" }} />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(2,4,14,${Math.min(0.9, 0.5 + dim * 0.4)}) 0%, rgba(2,4,14,${dim}) 24%, rgba(2,4,14,${dim * 0.55}) 52%, rgba(2,4,14,${Math.min(0.94, dim + 0.5)}) 100%)`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 78% 62% at 50% 45%, transparent 55%, rgba(0,0,8,0.62) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Destello de luz que cruza la foto (brillo cinematográfico). */
const Glint: React.FC<{ at: number; dur?: number }> = ({ at, dur = 20 }) => {
  const frame = useCurrentFrame();
  if (frame < at || frame > at + dur) return null;
  const p = lerp(frame, at, at + dur, -20, 120, EASE_MOVE);
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(115deg, transparent ${p - 14}%, rgba(210,220,255,0.28) ${p}%, transparent ${p + 14}%)`,
        mixBlendMode: "screen",
        pointerEvents: "none",
      }}
    />
  );
};

const AiLabel: React.FC<{ top?: number }> = ({ top = 182 }) => (
  <div
    style={{
      position: "absolute",
      right: 80,
      top,
      fontFamily: FONT_BODY,
      fontWeight: 800,
      fontSize: 21,
      letterSpacing: "0.08em",
      color: "rgba(255,255,255,0.82)",
      background: "rgba(5,8,25,0.5)",
      padding: "6px 12px",
      borderRadius: 8,
      border: "1px solid rgba(255,255,255,0.2)",
    }}
  >
    IMÁGENES GENERADAS CON IA
  </div>
);

const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number }> = ({
  children,
  at,
  style,
  bg = "rgba(8,12,36,0.78)",
  border = LAV,
  size = 40,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", justifyContent: "center", opacity: frame >= at ? 1 : 0, scale: String(popSpring(frame, fps, at)), ...style }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: size, color: "#fff", background: bg, border: `3px solid ${border}`, padding: "10px 28px", borderRadius: 999, boxShadow: `0 0 34px ${BLUE}88`, whiteSpace: "nowrap" }}>
        {children}
      </div>
    </div>
  );
};

// =====================================================================
// 1. GANCHO — la pantalla se rasga sobre el superordenador: GEMINI … ¡5!
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const f5 = w("5") - 1;
  const fMucho = w("mucho") - 1;
  const f4 = w("4") - 1;
  const shA = useShake(f5, 12, 24);
  const shB = useShake(fMucho, 10, 16);
  const z = punch(frame, fps, f5, 0.05) * punch(frame, fps, fMucho, 0.04);
  const split = frame >= f5 ? interpolate(frame, [f5, f5 + 9], [18, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ background: "#02030a" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <AbsoluteFill style={{ clipPath: tearClip(frame, 1, -3, 17) }}>
          <Photo name="datacenter" dur={dur} zoom={[1.04, 1.2]} par={[-34, 30]} dim={0.16} />
          <Glint at={f5 + 3} />
        </AbsoluteFill>
        <SlashStrokes dir={1} start={-3} />
        <Shockwave at={f5} x={540} y={640} color={BLUE} />

        <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
              <BrandLogo slug="googlegemini" size={112} color="#FFFFFF" style={{ filter: `drop-shadow(0 0 22px ${BLUE}) drop-shadow(0 6px 0 ${C.ink})` }} />
              <MetalText text="GEMINI" size={168} top="#FFFFFF" mid={ICE} bot="#7D95FF" shineAt={26} split={split * 0.5} />
            </div>
          </Slam>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 404, display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative" }}>
            <SlashMark at={f5 - 2} size={540} style={{ left: "50%", top: "50%", marginLeft: -270, marginTop: -270 }} />
            <Slam at={f5} from={3} dur={6}>
              <MetalText text="5" size={470} top="#FFFFFF" mid="#D3C8FF" bot={VIOLET} shineAt={f5 + 14} split={split} glow={BLUE} />
            </Slam>
          </div>
        </div>

        <div style={{ position: "absolute", left: 0, right: 0, top: 962, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ position: "relative" }}>
            <Starburst at={fMucho} r={330} color={LAV} />
            <Slam at={fMucho} from={3} dur={5} rotate={-12}>
              <div
                style={{
                  fontFamily: FONT_HEAD,
                  fontSize: 112,
                  lineHeight: 1.1,
                  color: C.ink,
                  background: C.yellow,
                  padding: "0 44px 4px",
                  borderRadius: 18,
                  rotate: "-3deg",
                  boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)`,
                }}
              >
                MUCHO MEJOR
              </div>
            </Slam>
          </div>
          <Pill at={f4 - 3} style={{ marginTop: 30 }} size={44}>
            QUE GEMINI 4, SEGÚN SU CEO
          </Pill>
        </div>
        <Sparks at={f5} x={540} y={660} n={46} seed="g5" speed={34} colors={["#FFFFFF", LAV, BLUE, ICE]} />
        <Sparks at={fMucho} x={540} y={1020} n={34} seed="gm" speed={28} />
      </AbsoluteFill>
      <Embers n={22} seed="hd" size={0.7} opacity={0.6} speed={0.7} palette={COOL} />
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="RUMORES" date="4 DIC 2026" color={VIOLET} />
      </div>
      <AiLabel />
      <WhiteFlash at={f5} peak={0.45} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto»
// =====================================================================
const Lema: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fMenos = wordF("lema", "menos", startMs);
  const sh = useShake(fMenos - 2, 9, 16);
  const sweep = lerp(frame, 0, dur, 0, 1, EASE_MOVE);
  const ang = lerp(frame, 0, dur, 0, 560, Easing.bezier(0.2, 0.75, 0.3, 1));
  const R = 230;
  const L = 2 * Math.PI * R;
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fMenos - 2, 0.05)) }}>
      <Photo name="datacenter" dur={dur} zoom={[1.26, 1.34]} par={[18, -18]} dim={0.58} blur={5} />
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <defs>
            <filter id="g5LemaGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
          </defs>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#05071a" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#1a2040" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={BLUE} strokeWidth="44" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" filter="url(#g5LemaGlow)" opacity={0.75} />
          <circle cx="280" cy="280" r={R} fill="none" stroke={BLUE} strokeWidth="34" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          {[5, 4, 3, 2, 1].map((k) => (
            <line key={k} x1="280" y1="280" x2="280" y2="112" stroke={LAV} strokeWidth="10" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
          ))}
          <line x1="280" y1="280" x2="280" y2="110" stroke={C.red} strokeWidth="10" strokeLinecap="round" transform={`rotate(${ang} 280 280)`} />
          <circle cx="280" cy="280" r="18" fill={C.red} />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <MaskLine delay={0} size={104} shadow={C.ink}>
          Te lo cuento en
        </MaskLine>
        <Slam at={fMenos - 2} from={2.3} dur={5} rotate={6}>
          <div style={{ marginTop: 12, fontFamily: FONT_HEAD, fontSize: 118, color: "#fff", background: BLUE, padding: "0 30px 10px", rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 60px ${BLUE}` }}>
            MENOS DE 1 MINUTO
          </div>
        </Slam>
      </div>
      <Sparks at={fMenos - 2} x={540} y={1130} n={30} seed="lm" colors={["#FFFFFF", LAV, BLUE, ICE]} />
      <Embers n={14} seed="lf" size={0.8} opacity={0.6} palette={COOL} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. PICHAI — pódcast + pruebas internas: la barra de Gemini 5 rompe el techo de Gemini 4 Argon
// =====================================================================
const Pichai: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("pichai", q, startMs);
  const fSundar = w("sundar") - 3;
  const fPod = w("podcast") - 2;
  const fPru = w("pruebas") - 2;
  const fSup = w("superara") - 2;
  const fArgon = w("argon") - 1;
  const g4 = spring({ frame: frame - fPru, fps, config: { damping: 16, stiffness: 90 } });
  const g5 = spring({ frame: frame - fSup, fps, config: { damping: 12, stiffness: 70, mass: 1.1 } });
  const BASE = 1050;
  const h4 = 300 * g4;
  const h5 = interpolate(g5, [0, 1], [120 * g4, 520]);
  const sh = useShake(fSup + 6, 10, 14);
  const tag = spring({ frame: frame - fSundar, fps, config: { damping: 15, stiffness: 120 } });
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <Photo name="podcast" dur={dur} zoom={[1.16, 1.04]} par={[26, -22]} dim={0.4} />
      <Glint at={fSup + 4} />
      <Bar active={1} />
      <AiLabel />

      {/* «Según sus pruebas internas» */}
      <Pill at={fPru} style={{ position: "absolute", left: 0, right: 0, top: 432, opacity: frame >= fPru && frame < fSup + 2 ? 1 : 0 }} size={38}>
        SEGÚN SUS PRUEBAS INTERNAS
      </Pill>

      {/* comparación ilustrativa, sin cifras (con un velo oscuro detrás para que se lea sobre la foto) */}
      <AbsoluteFill style={{ opacity: g4, background: "radial-gradient(ellipse 470px 430px at 540px 860px, rgba(3,5,20,0.72) 0%, rgba(3,5,20,0.5) 55%, rgba(3,5,20,0) 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <linearGradient id="g5bar" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={BLUE} />
            <stop offset="0.6" stopColor={VIOLET} />
            <stop offset="1" stopColor="#FFFFFF" />
          </linearGradient>
          <linearGradient id="g4bar" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#2B3566" />
            <stop offset="1" stopColor="#8A9BD8" />
          </linearGradient>
          <filter id="g5barGlow" x="-50%" y="-20%" width="200%" height="140%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
        </defs>
        <line x1={150} y1={BASE} x2={930} y2={BASE} stroke="rgba(255,255,255,0.55)" strokeWidth={4} opacity={frame >= fPru - 4 ? 1 : 0} />
        {/* techo de Gemini 4 */}
        <line x1={170} y1={BASE - 300} x2={910} y2={BASE - 300} stroke="#8A9BD8" strokeWidth={3} strokeDasharray="14 12" opacity={g4 * 0.7} />
        <rect x={230} y={BASE - h4} width={200} height={h4} rx={14} fill="url(#g4bar)" opacity={g4 > 0.01 ? 1 : 0} />
        <rect x={650} y={BASE - h5} width={200} height={h5} rx={14} fill="url(#g5bar)" filter="url(#g5barGlow)" opacity={g5 > 0.02 ? 0.85 : 0} />
        <rect x={650} y={BASE - h5} width={200} height={h5} rx={14} fill="url(#g5bar)" opacity={g4 > 0.01 ? 1 : 0} />
      </svg>
      <Shockwave at={fSup + 6} x={750} y={BASE - 300} color={LAV} max={420} width={24} />
      <Sparks at={fSup + 6} x={750} y={BASE - 300} n={30} seed="g5bar" speed={24} colors={["#FFFFFF", LAV, BLUE, ICE]} />
      {/* «?» en la cima: no hay cifras oficiales */}
      <div
        style={{
          position: "absolute",
          left: 750 - 56,
          top: BASE - h5 + 22,
          width: 112,
          height: 112,
          borderRadius: 56,
          background: "#0B1033",
          border: `5px solid ${LAV}`,
          color: "#fff",
          fontFamily: FONT_HEAD,
          fontSize: 92,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 0 50px ${LAV}`,
          scale: String(popSpring(frame, fps, fSup + 12)),
          opacity: frame >= fSup + 12 ? 1 : 0,
        }}
      >
        ?
      </div>
      <div style={{ position: "absolute", left: 230, width: 200, top: BASE + 14, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 44, lineHeight: 1.05, color: frame >= fArgon ? "#fff" : "#C9D4FF", opacity: g4, scale: String(punch(frame, fps, fArgon, 0.22)) }}>
        GEMINI 4<br />ARGON
      </div>
      <div style={{ position: "absolute", left: 650, width: 200, top: BASE + 14, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 56, color: "#fff", opacity: g4, textShadow: `0 0 20px ${BLUE}` }}>GEMINI 5</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: BASE + 140, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 24, color: "rgba(255,255,255,0.7)", opacity: g4 }}>
        Gráfico ilustrativo · Google no ha dado cifras
      </div>

      {/* rótulo de Sundar Pichai (solo texto, sin imagen de la persona) */}
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 250,
          translate: `${interpolate(tag, [0, 1], [-700, 0])}px 0`,
          display: "flex",
          alignItems: "stretch",
          gap: 0,
          opacity: frame >= fSundar && frame < fSup - 2 ? 1 : interpolate(frame, [fSup - 2, fSup + 4], [1, 0], clamp) * (frame >= fSundar ? 1 : 0),
        }}
      >
        <div style={{ width: 14, background: BLUE, boxShadow: `0 0 24px ${BLUE}` }} />
        <div style={{ background: "rgba(6,9,28,0.82)", padding: "14px 26px 16px" }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 86, lineHeight: 1, color: "#fff" }}>SUNDAR PICHAI</div>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 800, fontSize: 30, color: LAV, marginTop: 8, opacity: frame >= fPod ? 1 : 0.0 }}>CEO de Google · en el pódcast «Sources»</div>
        </div>
      </div>
      {/* misión GTA (gta-fx, traducida): «NUEVA MISIÓN · SUPERAR A GEMINI 4» */}
      <GtaFx name="g5-mision" from={fSup - 8} style={{ translate: "0 -110px" }} />
      <Embers n={12} seed="pcf" size={0.7} opacity={0.5} palette={COOL} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. REDES — investigadores de DeepMind lo dejan caer (RUMOR)
// =====================================================================
const Typed: React.FC<{ at: number; out: number; text: string; x: number; y: number; rot: number }> = ({ at, out, text, x, y, rot }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = Math.max(0, Math.min(text.length, Math.floor((frame - at - 4) / 1.6)));
  const caret = Math.floor(frame / 8) % 2 === 0;
  const pop = popSpring(frame, fps, at);
  const leave = interpolate(frame, [out, out + 7], [0, 1], { ...clamp, easing: EASE_MOVE });
  if (leave >= 1) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + Math.sin((frame + x) / 14) * 6 - leave * 160,
        rotate: `${rot}deg`,
        scale: String(pop * (1 - leave * 0.4)),
        opacity: frame >= at ? 1 - leave : 0,
        background: "rgba(10,14,40,0.72)",
        border: "2px solid rgba(195,180,255,0.6)",
        borderRadius: 26,
        padding: "18px 28px",
        boxShadow: `0 18px 40px rgba(0,0,0,0.5), 0 0 30px ${BLUE}55`,
        backdropFilter: "blur(6px)",
      }}
    >
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 52, color: "#fff", whiteSpace: "pre" }}>
        {text.slice(0, n)}
        <span style={{ color: LAV, opacity: caret ? 1 : 0 }}>▌</span>
      </div>
    </div>
  );
};

const Redes: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("redes", q, startMs);
  const fInv = w("investigadores") - 2;
  const fDeep = w("deepmind") - 2;
  const fRum = w("caer") - 10; // el sello de la tarjeta cae a los 0,32 s → justo en «caer»
  const fRedes = w("redes") - 2;
  const away = interpolate(frame, [fRum - 4, fRum + 3], [1, 0], clamp);
  const sh = useShake(fRedes, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <Photo name="lab" dur={dur} zoom={[1.04, 1.16]} par={[-24, 24]} dim={0.45} />
      <Bar active={2} />
      <AiLabel />
      <div style={{ position: "absolute", left: 0, right: 0, top: 246, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <MaskLine delay={2} size={116} shadow={C.ink}>
          Lo dejan caer
        </MaskLine>
        <Slam at={fRedes} from={2.4} dur={5} rotate={-6}>
          <div style={{ marginTop: 8, fontFamily: FONT_HEAD, fontSize: 116, lineHeight: 1.1, color: "#fff", background: BLUE, padding: "0 34px 6px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${BLUE}` }}>
            EN REDES
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", opacity: frame >= fInv ? away : 0, scale: String(popSpring(frame, fps, fInv)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, background: "rgba(6,9,28,0.8)", border: `3px solid ${LAV}`, borderRadius: 999, padding: "10px 28px 10px 18px" }}>
          <BrandLogo slug="deepmind" size={54} color="#FFFFFF" />
          <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 36, color: "#fff" }}>Investigadores de Google DeepMind</div>
        </div>
      </div>
      <Typed at={fDeep} out={fRum - 4} text="Gemini 5" x={110} y={668} rot={-4} />
      <Typed at={fDeep + 7} out={fRum - 3} text="Gemini 5…" x={560} y={760} rot={3} />
      <Typed at={fDeep + 14} out={fRum - 2} text="Gemini 5" x={250} y={850} rot={-2} />
      <div style={{ position: "absolute", right: 90, top: 960, fontFamily: FONT_BODY, fontWeight: 800, fontSize: 22, color: "rgba(255,255,255,0.7)", opacity: frame >= fDeep ? away : 0 }}>Recreación</div>
      {/* tarjeta + sello «RUMOR · SIN CONFIRMAR» (gta-fx, traducido); subida 130 px para no pisar los subtítulos */}
      <GtaFx name="g5-rumor" from={fRum} style={{ translate: "0 -130px" }} />
      <Embers n={12} seed="rdf" size={0.7} opacity={0.5} palette={COOL} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. AUTOMEJORA — «su propia IA ya les ayuda a mejorar la siguiente» (Financial Times)
// =====================================================================
const LOOP = "M 540 880 C 470 790 300 780 300 880 C 300 980 470 970 540 880 C 610 790 780 780 780 880 C 780 980 610 970 540 880 Z";
const Rsi: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("rsi", q, startMs);
  const fJefe = w("jefe") - 3;
  const fIA = w("ia") - 2;
  const fAyuda = w("ayuda") - 2;
  const fMej = w("mejorar") - 2;
  const fSig = w("siguiente") - 2;
  const draw = lerp(frame, fAyuda - 4, fAyuda + 14, 0, 1, EASE_MOVE);
  const t = ((frame - fAyuda) / 34) % 1;
  const sh = useShake(fIA, 9, 14);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <Photo name="robot" dur={dur} zoom={[1.16, 1.03]} par={[26, -26]} dim={0.36} />
      <Glint at={fSig} />
      <Bar active={3} />
      <AiLabel />
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Slam at={fIA} from={2.6} dur={6}>
          <MetalText text="SU PROPIA IA" size={128} top="#FFFFFF" mid={ICE} bot="#7D95FF" shineAt={fIA + 12} glow={BLUE} />
        </Slam>
        <Slam at={fMej} from={2.2} dur={6} style={{ marginTop: 20 }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 92, lineHeight: 1.12, color: C.ink, background: C.yellow, padding: "0 30px 4px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px rgba(255,210,63,0.5)` }}>
            MEJORA LA SIGUIENTE
          </div>
        </Slam>
      </div>
      {/* bucle infinito: la IA mejora a la IA */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <filter id="g5loopGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="12" />
          </filter>
        </defs>
        <path d={LOOP} fill="none" stroke={BLUE} strokeWidth={26} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} filter="url(#g5loopGlow)" opacity={0.8} />
        <path d={LOOP} fill="none" stroke={LAV} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
        {frame >= fAyuda + 8
          ? [0, 0.04, 0.08].map((k, i) => (
              <path key={i} d={LOOP} fill="none" stroke="#fff" strokeWidth={22 - i * 6} strokeLinecap="round" pathLength={1} strokeDasharray={`0.012 0.988`} strokeDashoffset={-(t - k)} opacity={1 - i * 0.3} />
            ))
          : null}
      </svg>
      <div style={{ position: "absolute", left: 300 + 40, top: 880 - 44, width: 160, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 76, color: "#fff", textShadow: `0 0 20px ${BLUE}`, scale: String(popSpring(frame, fps, fAyuda + 4)), opacity: frame >= fAyuda + 4 ? 1 : 0 }}>IA</div>
      <div style={{ position: "absolute", left: 580, top: 880 - 44, width: 160, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 76, color: C.yellow, textShadow: `0 0 20px ${C.yellow}`, scale: String(popSpring(frame, fps, fMej + 2)), opacity: frame >= fMej + 2 ? 1 : 0 }}>IA+</div>
      <Sparks at={fMej + 2} x={660} y={880} n={26} seed="rsi" speed={22} colors={["#FFFFFF", LAV, C.yellow, ICE]} />
      <Pill at={fSig + 2} style={{ position: "absolute", left: 0, right: 0, top: 1016 }} size={30} bg="rgba(8,30,20,0.8)" border={GREEN}>
        Con supervisión humana
      </Pill>
      <div
        style={{
          position: "absolute",
          left: 80,
          right: 80,
          top: 1118,
          display: "flex",
          justifyContent: "center",
          opacity: frame >= fJefe ? 1 : 0,
          translate: `0 ${interpolate(spring({ frame: frame - fJefe, fps, config: { damping: 16 } }), [0, 1], [60, 0])}px`,
        }}
      >
        <div style={{ background: "rgba(6,9,28,0.84)", borderLeft: `10px solid ${BLUE}`, padding: "12px 24px", textAlign: "left" }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 50, lineHeight: 1.05, color: "#fff" }}>KORAY KAVUKCUOGLU</div>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 800, fontSize: 26, color: LAV, marginTop: 6 }}>Jefe de Google DeepMind · vía Financial Times</div>
        </div>
      </div>
      <Embers n={14} seed="rsf" size={0.7} opacity={0.55} palette={COOL} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. SIN FECHA — la cámara acorazada: fecha ✕ · precio ✕ · anuncio oficial ✕
// =====================================================================
const Cross: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const p = lerp(frame, at, at + 5, 0, 1);
  return (
    <div style={{ position: "absolute", right: 26, top: "50%", marginTop: -62, width: 124, height: 124, scale: String(interpolate(p, [0, 1], [2.6, 1])), rotate: `${interpolate(p, [0, 1], [-30, -8])}deg` }}>
      <svg viewBox="0 0 124 124" width={124} height={124}>
        <circle cx="62" cy="62" r="56" fill="none" stroke={C.red} strokeWidth="10" />
        <path d="M 38 38 L 86 86 M 86 38 L 38 86" stroke={C.red} strokeWidth="14" strokeLinecap="round" />
      </svg>
    </div>
  );
};

const Fecha: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("fecha", q, startMs);
  const rows = [
    { t: "FECHA", at: w("fecha") - 1 },
    { t: "PRECIO", at: w("precio") - 1 },
    { t: "ANUNCIO OFICIAL", at: w("oficial") - 1 },
  ];
  const fTod = w("todavia") - 2;
  const sh = useShake(rows[2].at, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <Photo name="vault" dur={dur} zoom={[1.03, 1.17]} par={[-24, 28]} dim={0.4} />
      <Glint at={4} />
      <Bar active={4} />
      <AiLabel />
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", justifyContent: "center" }}>
        <Slam at={0} from={1.8} dur={7}>
          <MetalText text="¿CUÁNDO?" size={170} top="#FFFFFF" mid={ICE} bot="#7D95FF" shineAt={8} glow={BLUE} />
        </Slam>
      </div>
      {rows.map((r, i) => (
        <div
          key={r.t}
          style={{
            position: "absolute",
            left: 120,
            right: 120,
            top: 520 + i * 170,
            height: 136,
            borderRadius: 22,
            background: "rgba(6,9,28,0.78)",
            border: `3px solid ${frame >= r.at ? C.red : "rgba(195,180,255,0.55)"}`,
            display: "flex",
            alignItems: "center",
            paddingLeft: 40,
            scale: String(popSpring(frame, fps, 3 + i * 4)),
            boxShadow: frame >= r.at ? `0 0 40px ${C.red}66` : `0 0 26px ${BLUE}44`,
          }}
        >
          <div style={{ fontFamily: FONT_HEAD, fontSize: 76, color: frame >= r.at ? "rgba(255,255,255,0.55)" : "#fff", textDecoration: frame >= r.at ? "line-through" : "none", textDecorationColor: C.red, textDecorationThickness: 8 }}>{r.t}</div>
          <Cross at={r.at} />
        </div>
      ))}
      {rows.map((r) => (
        <Sparks key={r.t} at={r.at} x={890} y={588 + rows.indexOf(r) * 170} n={18} seed={`fx${r.t}`} speed={18} dur={16} colors={[C.red, "#FFFFFF", GOLD]} />
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center" }}>
        <Slam at={fTod} from={2.6} dur={5} rotate={-10}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 104, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 40px 4px", borderRadius: 16, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px rgba(255,210,63,0.55)` }}>
            TODAVÍA NADA
          </div>
        </Slam>
      </div>
      <Embers n={14} seed="ftf" size={0.7} opacity={0.55} palette={COOL} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. CIERRE — ¿Gemini 5 le ganará a ChatGPT? + toque en «SÍ»
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fGan = w("ganara") - 2;
  const fChat = w("chatgpt") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const fTap = fChat + 12;
  const tx = lerp(frame, fChat - 2, fTap - 2, 960, 330, EASE_MOVE);
  const ty = lerp(frame, fChat - 2, fTap - 2, 1250, 840, EASE_MOVE);
  const press = interpolate(frame, [fTap - 2, fTap, fTap + 3, fTap + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <Photo name="chip" dur={dur} zoom={[1.08, 1.2]} par={[-22, 22]} dim={0.55} />
      <Bar active={5} />
      <AiLabel />
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center" }}>
        <MaskLine delay={0} size={124} shadow={C.ink}>
          ¿Gemini 5 ganará
        </MaskLine>
        <MaskLine delay={4} size={124} color={LAV} shadow={C.ink}>
          a ChatGPT?
        </MaskLine>
      </div>
      {/* versus */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", alignItems: "center", gap: 34 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, scale: String(popSpring(frame, fps, fGan - 2)), opacity: frame >= fGan - 2 ? 1 : 0 }}>
          <BrandLogo slug="googlegemini" size={70} color="#FFFFFF" style={{ filter: `drop-shadow(0 0 16px ${BLUE})` }} />
          <div style={{ fontFamily: FONT_HEAD, fontSize: 70, color: "#fff" }}>GEMINI 5</div>
        </div>
        <Slam at={fChat} from={2.6} dur={5}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 70, color: C.ink, background: C.yellow, padding: "0 18px", borderRadius: 12, rotate: "-6deg" }}>VS</div>
        </Slam>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 70, color: "#fff", scale: String(popSpring(frame, fps, fChat + 2)), opacity: frame >= fChat + 2 ? 1 : 0 }}>CHATGPT</div>
      </div>
      <div style={{ position: "absolute", left: 120, right: 120, top: 730, display: "flex", gap: 40, justifyContent: "center" }}>
        {[
          { t: "SÍ", c: BLUE },
          { t: "NO", c: C.red },
        ].map((b, i) => (
          <div
            key={b.t}
            style={{
              position: "relative",
              width: 340,
              height: 190,
              borderRadius: 30,
              background: b.c,
              color: "#fff",
              fontFamily: FONT_HEAD,
              fontSize: 116,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              scale: String(popSpring(frame, fps, 6 + i * 4) * (i === 0 ? press : 1 + 0.03 * Math.sin((frame + 10) / 5))),
              boxShadow: `0 0 ${i === 0 && frame >= fTap ? 70 : 40}px ${b.c}`,
            }}
          >
            {b.t}
            {i === 0 && frame >= fTap ? (
              <div style={{ position: "absolute", right: -18, top: -18, width: 66, height: 66, borderRadius: 33, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", scale: String(popSpring(frame, fps, fTap)) }}>
                <svg width={40} height={40} viewBox="0 0 40 40">
                  <path d="M 8 21 L 17 30 L 33 11" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <Shockwave at={fTap} x={330} y={825} color={LAV} max={300} width={20} />
      <Sparks at={fTap} x={330} y={825} n={22} seed="ct" speed={20} dur={16} colors={["#FFFFFF", LAV, BLUE, ICE]} />
      {frame >= fChat - 2 && frame < fTap + 16 ? (
        <div
          style={{
            position: "absolute",
            left: tx - 38,
            top: ty - 38,
            width: 76,
            height: 76,
            borderRadius: 38,
            background: "rgba(255,255,255,0.9)",
            border: `6px solid ${C.ink}`,
            scale: String(frame >= fTap - 2 && frame < fTap + 4 ? 0.8 : 1),
            opacity: interpolate(frame, [fTap + 8, fTap + 16], [1, 0], clamp),
          }}
        />
      ) : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 970, display: "flex", justifyContent: "center" }}>
        <Slam at={fTe} from={2.4} dur={5} rotate={-8}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 82, lineHeight: 1.15, color: "#fff", background: BLUE, padding: "0 30px 4px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${BLUE}` }}>
            TE LEO EN COMENTARIOS
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 540 - 85, top: 1076, scale: String(frame >= fCom - 2 ? popSpring(frame, fps, fCom - 2) : 0), rotate: `${Math.sin(frame / 5) * 5}deg` }}>
        <CommentBubble w={170} />
      </div>
      {[0, 1, 2, 3].map((k) => {
        const t0 = fCom + k * 5;
        const p = lerp(frame, t0, t0 + 40, 0, 1, Easing.bezier(0.2, 0.6, 0.4, 1));
        if (frame < t0) return null;
        const x = [170, 880, 250, 820][k];
        return (
          <div key={k} style={{ position: "absolute", left: x - 40, top: 1180 - p * 420, opacity: 1 - p, rotate: `${Math.sin(frame / 6 + k) * 10}deg`, scale: String(0.4 + 0.3 * k * 0.3 + 0.2) }}>
            <CommentBubble w={110} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 60, right: 60, top: 1230, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 20, lineHeight: 1.3, color: "#fff", opacity: lerp(frame, 10, 20, 0, 0.78) }}>
        Fuentes: pódcast Sources · Financial Times · Google · NokiaPowerUser
      </div>
      <Embers n={14} seed="cif" size={0.8} opacity={0.6} palette={COOL} />
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#02030a" }}>
    <Photo name="datacenter" dur={1} zoom={[1.1, 1.1]} par={[0, 0]} dim={0.12} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: VIOLET, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${VIOLET}` }}>● RUMORES</div>
      <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 24 }}>
        <BrandLogo slug="googlegemini" size={120} color="#FFFFFF" style={{ filter: `drop-shadow(0 0 24px ${BLUE}) drop-shadow(0 6px 0 ${C.ink})` }} />
        <MetalText text="GEMINI" size={186} top="#FFFFFF" mid={ICE} bot="#7D95FF" shineAt={-100} />
      </div>
      <div style={{ position: "relative", marginTop: -20 }}>
        <SlashMark at={-40} size={600} rest={0.85} style={{ left: "50%", top: "50%", marginLeft: -300, marginTop: -300 }} />
        <MetalText text="5" size={560} top="#FFFFFF" mid="#D3C8FF" bot={VIOLET} shineAt={-100} glow={BLUE} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1210, display: "flex", justifyContent: "center", rotate: "-4deg" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 132, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 44px 4px", borderRadius: 18, boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)` }}>¿MUCHO MEJOR?</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1440, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 44, color: "#fff", background: BLUE, padding: "10px 28px", borderRadius: 999, boxShadow: `0 0 40px ${BLUE}` }}>LO QUE SE SABE (Y LO QUE NO)</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 38, color: "#fff", opacity: 0.92 }}>NOTICIA IA · TE LO CUENTO EN 1 MINUTO</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1656, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 22, color: "rgba(255,255,255,0.7)" }}>Imagen generada con IA</div>
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, Enter: enterB, overlap: TEAR, sfx: null },
  { key: "pichai", firstSeg: "pichai", C: Pichai, Enter: enterA, overlap: TEAR, sfx: null },
  { key: "redes", firstSeg: "redes", C: Redes, Enter: enterB, overlap: TEAR, sfx: null },
  { key: "rsi", firstSeg: "rsi", C: Rsi, Enter: enterA, overlap: TEAR, sfx: null },
  { key: "fecha", firstSeg: "fecha", C: Fecha, Enter: enterB, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: enterA, overlap: TEAR, sfx: null },
];

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  return (
    <>
      {/* gancho: corte + golpe, «5» con onda, «MUCHO MEJOR» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src="slash" volume={0.5} />
      <Sfx at={at("hook", "5") - 3} src="riser" volume={0.25} />
      <Sfx at={at("hook", "5") - 1} src="impact" volume={0.45} />
      <Sfx at={at("hook", "5") + 4} src="shimmer" volume={0.3} />
      <Sfx at={at("hook", "mucho") - 1} src="stamp" volume={0.42} />
      <Sfx at={at("hook", "4") - 3} src="pop" volume={0.3} />
      {/* corte en cada cambio de escena */}
      {["lema", "pichai", "redes", "rsi", "fecha", "cierre"].map((id) => (
        <Sfx key={id} at={sceneF(id) - 1} src="slash" volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={at("pichai", "sundar") - 4} src="whoosh" volume={0.32} />
      <Sfx at={at("pichai", "pruebas") - 2} src="pop" volume={0.3} />
      <Sfx at={at("pichai", "superara") - 9} src="riser" volume={0.28} />
      <Sfx at={at("pichai", "superara") + 5} src="impact" volume={0.42} />
      <Sfx at={at("pichai", "superara") + 11} src="ding" volume={0.26} />
      <Sfx at={at("redes", "investigadores") - 2} src="pop" volume={0.3} />
      {[0, 7, 14].map((k) => (
        <Sfx key={k} at={at("redes", "deepmind") - 2 + k + 4} src="tick" volume={0.35} />
      ))}
      <Sfx at={at("redes", "caer") - 9} src="whoosh" volume={0.3} />
      <Sfx at={at("redes", "caer")} src="stamp" volume={0.45} />
      <Sfx at={at("redes", "redes") - 2} src="impact" volume={0.32} />
      <Sfx at={at("rsi", "jefe") - 3} src="whoosh" volume={0.3} />
      <Sfx at={at("rsi", "ia") - 2} src="impact" volume={0.4} />
      <Sfx at={at("rsi", "ayuda") - 4} src="glitch" volume={0.22} />
      <Sfx at={at("rsi", "mejorar") - 2} src="stamp" volume={0.38} />
      <Sfx at={at("rsi", "siguiente")} src="shimmer" volume={0.3} />
      <Sfx at={at("fecha", "fecha") - 1} src="stamp" volume={0.42} />
      <Sfx at={at("fecha", "precio") - 1} src="stamp" volume={0.42} />
      <Sfx at={at("fecha", "oficial") - 1} src="stamp" volume={0.45} />
      <Sfx at={at("fecha", "todavia") - 2} src="impact" volume={0.4} />
      <Sfx at={at("cierre", "chatgpt") - 2} src="stamp" volume={0.36} />
      <Sfx at={at("cierre", "chatgpt") + 12} src="lock" volume={0.4} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
