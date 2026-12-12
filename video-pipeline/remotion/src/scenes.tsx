/**
 * HISTORIA: «OpenAI lanza GPT-6.3 Astra, su nuevo modelo estrella» (IA · 12 dic 2026; anuncio del 11 dic).
 * - El viernes 11 de diciembre OpenAI lanzó GPT-6.3 Astra, alrededor de un mes después de GPT-6.2 Astra: entiende audio y
 *   vídeo de forma nativa («percibe movimiento y sonido directamente por primera vez») y estrena un modo persistente que le
 *   permite trabajar más de un día en un mismo problema. Empieza a llegar a ChatGPT y Codex para Plus, Pro, Business,
 *   Enterprise y Edu; en la API (gpt-6.3-astra) mantiene el precio estándar de GPT-6.2 Astra. OpenAI lo califica de riesgo
 *   «crítico» en ciberseguridad (CNBC, Fortune, VentureBeat, MacRumors, Reuters y la publicación de OpenAI en X, 11 dic. 2026).
 * - Detalle útil: empieza a llegar a ChatGPT Plus y Pro (y Business, Enterprise y Edu) y a Codex; para desarrolladores,
 *   mismo precio que el anterior.
 * - Opinión del canal, dicha como opinión: «impresiona, pero OpenAI lo marca como riesgo crítico en ciberseguridad:
 *   prudencia».
 *
 * Estilo v2 tematizado (modelos y software → cortes «glitch» en el verde de ChatGPT) y «publicación útil» (README): fotos
 * UHD generadas con IA en local (./img.sh: núcleo de filamentos de luz, orbe con ondas de sonido y fotogramas, escudo
 * hexagonal en un centro de datos; parallax 2.5D); 3D (models3d.tsx): logo real de OpenAI en 3D en el gancho, el cierre y
 * la miniatura, núcleo neuronal (el modelo) dentro de un anillo de 24 h en el modo persistente y candado en 3D como eje del
 * medidor de riesgo; ojo + ondas de sonido + fotogramas («ve y oye vídeo»), planes que se encienden, tarjeta «MI OPINIÓN»
 * con el medidor BAJO · MEDIO · ALTO · CRÍTICO, toque en SÍ y en NO (sin elegir) y dos efectos gta-fx en español (sello
 * «CONFIRMADO · OpenAI · anuncio oficial · 11 dic. 2026» y misión «Lo útil · ChatGPT Plus y Pro»).
 * Logos reales: node src/tools/logos.mjs openai
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Glow3D, Hero3D, Logo3D, NeuralCore3D, Padlock3D, Stage3D, V3 } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, makeEnter, TRANS_SFX } from "./transitions";

const IMG = "2026-12-12-ia"; // fotos de ./img.sh stories/2026-12-12-ia (prompts en script.json → "imagenes")

const DATE = "12 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="NOTICIA IA" date={DATE} />;
const ACC = "#10A37F"; // verde de ChatGPT / OpenAI
const ACC_L = "#6FF2C8";
const ACC_XL = "#D2FFF0";
const VIOLET = "#8B6CFF"; // vídeo
const VIOLET_L = "#C3B4FF";
const YES = "#2ECC71";
const NO = "#FF4D4D";
const NO_L = "#FF9C9C";
const GOLD = "#F7B733";
const GOLD_L = "#FFE08A";
const ICE = "#BFE6FF";
const ACCS: [string, string, string] = ["#FFFFFF", ACC_L, ACC];
const ACC_GRAD = `linear-gradient(90deg, ${ACC} 0%, #0B7A5F 100%)`;
const LEVELS = [
  { t: "BAJO", c: "#2ECC71" },
  { t: "MEDIO", c: "#F7B733" },
  { t: "ALTO", c: "#FF8A3D" },
  { t: "CRÍTICO", c: "#FF3B3B" },
];

// transiciones del tema: «glitch» (modelos y software) en el verde de ChatGPT
const Open = makeEnter("glitch", 1, ACC, ACC_L, -3);
const glitchIn = makeEnter("glitch", 1, ACC, ACC_L);
const glitchOut = makeEnter("glitch", -1, ACC, ACC_L);

const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(4,18,14,0.88)",
  border = ACC_L,
  size = 40,
  glow = ACC,
  color = "#fff",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", justifyContent: "center", opacity: frame >= at ? 1 : 0, scale: String(popSpring(frame, fps, at)), ...style }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_BODY, fontWeight: 900, fontSize: size, color, background: bg, border: `3px solid ${border}`, padding: "10px 28px", borderRadius: 999, boxShadow: `0 0 34px ${glow}88`, whiteSpace: "nowrap" }}>
        {children}
      </div>
    </div>
  );
};

// ---------- iconos ----------
const PinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={14} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} />
    <circle cx={16.5} cy={10.5} r={3} fill="#fff" opacity={0.8} />
    <path d="M 20 24 L 20 38" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

const StarIcon: React.FC<{ size: number; color?: string }> = ({ size, color = GOLD_L }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <path d="M 20 3 L 25 15 L 38 15.5 L 28 23.5 L 31.5 36.5 L 20 29 L 8.5 36.5 L 12 23.5 L 2 15.5 L 15 15 Z" fill={color} stroke={C.ink} strokeWidth={2.6} strokeLinejoin="round" />
  </svg>
);

/** Ojo: «ve». */
const EyeIcon: React.FC<{ size: number; open: number; color?: string }> = ({ size, open, color = ACC_L }) => (
  <svg width={size} height={size * 0.62} viewBox="0 0 100 62" style={{ flex: "none", overflow: "visible" }}>
    <path d={`M 4 31 Q 50 ${31 - 30 * open} 96 31 Q 50 ${31 + 30 * open} 4 31 Z`} fill="#fff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={50} cy={31} r={15 * open} fill={color} stroke={C.ink} strokeWidth={4} />
    <circle cx={50} cy={31} r={6.5 * open} fill={C.ink} />
    <circle cx={45} cy={26} r={3.2 * open} fill="#fff" />
  </svg>
);

/** Ondas de sonido: «oye». */
const WaveBars: React.FC<{ w: number; h: number; t: number; color: string; n?: number }> = ({ w, h, t, color, n = 13 }) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ flex: "none" }}>
    {Array.from({ length: n }, (_, i) => {
      const k = 0.25 + 0.75 * Math.abs(Math.sin(t / 4.2 + i * 0.9) * Math.cos(t / 7 + i * 0.4));
      const bh = Math.max(8, h * k);
      const bw = (w / n) * 0.56;
      const x = (i + 0.22) * (w / n);
      return <rect key={i} x={x} y={(h - bh) / 2} width={bw} height={bh} rx={bw / 2} fill={color} />;
    })}
  </svg>
);

/** Tira de fotogramas: «vídeo». */
const FilmStrip: React.FC<{ w: number; t: number; color: string }> = ({ w, t, color }) => {
  const cell = 74;
  const off = (t * 3.2) % cell;
  return (
    <div style={{ position: "relative", width: w, height: 92, overflow: "hidden", borderRadius: 10, background: "#05110d", border: `3px solid ${color}` }}>
      <div style={{ position: "absolute", left: -off, top: 0, display: "flex" }}>
        {Array.from({ length: Math.ceil(w / cell) + 2 }, (_, i) => (
          <div key={i} style={{ width: cell, height: 92, flex: "none", position: "relative" }}>
            <div style={{ position: "absolute", left: 8, right: 8, top: 18, bottom: 18, borderRadius: 6, background: `linear-gradient(135deg, ${i % 2 ? VIOLET : color}cc, #0b1f1a)` }} />
            {[10, 30, 50].map((x) => (
              <div key={`a${x}`} style={{ position: "absolute", left: x, top: 4, width: 12, height: 8, borderRadius: 2, background: "rgba(255,255,255,0.55)" }} />
            ))}
            {[10, 30, 50].map((x) => (
              <div key={`b${x}`} style={{ position: "absolute", left: x, bottom: 4, width: 12, height: 8, borderRadius: 2, background: "rgba(255,255,255,0.55)" }} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

const CheckDot: React.FC<{ size: number; on: boolean; color?: string }> = ({ size, on, color = YES }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <circle cx={20} cy={20} r={17} fill={on ? color : "rgba(255,255,255,0.12)"} stroke={on ? C.ink : "rgba(255,255,255,0.4)"} strokeWidth={3} />
    {on ? <path d="M 11 21 L 17.5 27.5 L 29.5 13.5" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /> : null}
  </svg>
);

const WarnIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <path d="M 20 3 L 38 35 H 2 Z" fill={GOLD} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
    <path d="M 20 14 V 24" stroke={C.ink} strokeWidth={4.5} strokeLinecap="round" />
    <circle cx={20} cy={30} r={2.6} fill={C.ink} />
  </svg>
);

// cursor de toque (círculo blanco)
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <div style={{ position: "absolute", left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: 38, background: "rgba(255,255,255,0.28)", border: "6px solid #fff", boxShadow: `0 0 0 4px ${C.ink}`, scale: String(down ? 0.8 : 1), opacity }} />
);

const mixV = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// =====================================================================
// 1. GANCHO — se abre con el glitch verde: «OPENAI» cae con su logo en 3D; en «lanza» el logo se aparta y aparece el
//    núcleo neuronal (el modelo); «GPT-6.3 ASTRA» y «SU NUEVO MODELO ESTRELLA» con estallido
// =====================================================================
const HookModels: React.FC<{ fLan: number; fGpt: number }> = ({ fLan, fGpt }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [fLan, fGpt + 4], [0, 1], { ...clamp, easing: EASE_MOVE });
  const pos = mixV([0, -0.1, 0], [-2.55, 0.15, -0.3], k);
  return (
    <>
      <Hero3D at={-4} spin={0} sway={0.45} float={0.05} turn={-1.6} position={pos} scale={1 - 0.42 * k}>
        <Logo3D slug="openai" size={2.9} />
      </Hero3D>
      {frame >= fGpt - 4 ? (
        <Hero3D at={fGpt - 4} spin={0.012} float={0.05} turn={-1.2} position={[0.75, -0.05, 0]}>
          <NeuralCore3D at={fGpt - 4} accent={ACC} light={ACC_L} radius={1.75} />
        </Hero3D>
      ) : null}
    </>
  );
};

const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fOpe = Math.max(0, w("openai") - 2);
  const fLan = w("lanza") - 2;
  const fGpt = w("gpt") - 2;
  const fNue = w("nuevo") - 2;
  const fEst = w("estrella") - 2;
  const shA = useShake(fGpt + 2, 9, 14);
  const shB = useShake(fEst, 8, 12);
  const z = punch(frame, fps, fGpt + 2, 0.04) * punch(frame, fps, fEst, 0.04);
  const STAGE_TOP = 372;
  return (
    <AbsoluteFill style={{ background: "#020a08" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="nucleo" dur={dur} zoom={[1.08, 1.22]} par={[-30, 28]} dim={0.5} tint={ACC} />
          <Embers n={30} seed="oah" size={0.8} opacity={0.6} speed={0.9} palette={ACCS} />
          <Glint at={fEst + 2} color={ACC_XL} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* «OPENAI» cae desde el primer fotograma */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 220, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <MetalText text="OPENAI" size={150} top="#FFFFFF" mid={ACC_XL} bot={ACC_L} shineAt={fOpe + 4} glow={ACC} />
          </Slam>
        </div>
        {/* logo real de OpenAI en 3D → se aparta y entra el núcleo neuronal del nuevo modelo */}
        <Stage3D top={STAGE_TOP} height={560} fov={30} camera={[0, 0, 10]} fade={0} accent={ACC} light={ACC_XL}>
          <HookModels fLan={fLan} fGpt={fGpt} />
          <Glow3D color={ACC} size={6} position={[0.75, 0, -1]} opacity={interpolate(frame, [fGpt, fGpt + 10], [0, 0.55], clamp)} />
        </Stage3D>
        <Shockwave at={fLan} x={540} y={STAGE_TOP + 280} color={ACC_L} max={340} width={16} />
        <Shockwave at={fGpt + 2} x={600} y={STAGE_TOP + 280} color={ACC_XL} max={520} />
        <Sparks at={fGpt + 2} x={600} y={STAGE_TOP + 280} n={28} seed="oas" speed={26} colors={["#FFFFFF", ACC_L, ACC_XL, GOLD_L]} />
        {/* «GPT-6.3 ASTRA» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 962, display: "flex", justifyContent: "center", opacity: frame >= fGpt ? 1 : 0 }}>
          <Slam at={fGpt} from={2.6} dur={5} rotate={-6}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 116, lineHeight: 1.12, color: "#fff", background: ACC_GRAD, padding: "0 42px 6px", borderRadius: 22, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px ${ACC}99`, whiteSpace: "nowrap" }}>
              GPT-6.3 ASTRA
            </div>
          </Slam>
        </div>
        {/* «SU NUEVO MODELO ESTRELLA» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1126, display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative" }}>
            <Starburst at={fEst} r={300} color={GOLD_L} />
            <Pill at={fNue} size={44} border={GOLD_L} glow={GOLD}>
              <span style={{ display: "inline-flex", scale: String(frame >= fEst ? popSpring(frame, fps, fEst) * (1 + 0.08 * Math.sin(frame / 4)) : 1), rotate: `${frame >= fEst ? Math.sin(frame / 6) * 10 : 0}deg` }}>
                <StarIcon size={50} />
              </span>
              SU NUEVO MODELO <span style={{ color: frame >= fEst ? GOLD_L : "#fff" }}>ESTRELLA</span>
            </Pill>
          </div>
        </div>
        <Sparks at={fEst} x={540} y={1170} n={22} seed="oae" speed={20} colors={["#FFFFFF", GOLD_L, ACC_L]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="11 DIC 2026" />
      </div>
      <WhiteFlash at={fGpt + 2} peak={0.25} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro verde sobre el orbe desenfocado)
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
      <AbsoluteFill style={{ filter: "blur(5px)", scale: "1.08" }}>
        <UhdPhoto dir={IMG} name="sentidos" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={ACC} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#03100c" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#0f2a22" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={ACC} strokeWidth="34" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${ACC})` }} />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          {[5, 4, 3, 2, 1].map((k) => (
            <line key={k} x1="280" y1="280" x2="280" y2="112" stroke={ACC_L} strokeWidth="10" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
          ))}
          <line x1="280" y1="280" x2="280" y2="110" stroke={GOLD} strokeWidth="10" strokeLinecap="round" transform={`rotate(${ang} 280 280)`} />
          <circle cx="280" cy="280" r="18" fill={GOLD} />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <MaskLine delay={0} size={104} shadow={C.ink}>
          Te lo cuento en
        </MaskLine>
        <Slam at={fMenos - 2} from={2.3} dur={5} rotate={6}>
          <div style={{ marginTop: 12, fontFamily: FONT_HEAD, fontSize: 118, color: "#fff", background: ACC, padding: "0 30px 10px", rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 60px ${ACC}` }}>MENOS DE 1 MINUTO</div>
        </Slam>
      </div>
      <CircleMark at={fMenos + 2} w={530} h={248} color={GOLD_L} width={10} style={{ left: 528, top: 1036 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. VE Y OYE VÍDEO + MODO PERSISTENTE — sello gta-fx «CONFIRMADO · OpenAI · anuncio oficial · 11 dic. 2026»; el ojo
//    se abre sobre una tira de fotogramas y las ondas de sonido se mueven («de forma nativa»); después el núcleo neuronal
//    en 3D trabaja dentro de un anillo de 24 h que se completa (sol → luna → sol) y salta «+ DE 1 DÍA CON UNA TAREA»
// =====================================================================
const Sentidos: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("sentidos", q, startMs);
  const fVe = Math.max(0, w("ve") - 2);
  const fOye = w("oye") - 2;
  const fVid = w("video") - 2;
  const fNat = w("nativa") - 2;
  const fMod = w("modo") - 2;
  const fPer = w("persistente") - 2;
  const fAgu = w("aguanta") - 2;
  const fDia = w("dia") - 2;
  const fTar = w("tarea") - 2;
  const stampFrom = 2;
  const stampLen = Math.min(76, Math.max(20, fMod - 6));
  const sh = useShake(fPer + 2, 9, 14);
  const shD = useShake(fDia + 2, 8, 12);
  const phaseB = interpolate(frame, [fMod - 6, fMod + 4], [0, 1], { ...clamp, easing: EASE_MOVE });
  const eye = interpolate(frame, [fVe, fVe + 8], [0.08, 1], { ...clamp, easing: EASE_MOVE }) * (frame % 52 >= 48 ? 0.15 : 1);
  const ring = interpolate(frame, [fAgu - 2, fDia + 4], [0, 1], { ...clamp, easing: Easing.bezier(0.45, 0, 0.3, 1) });
  const R = 238;
  const L = 2 * Math.PI * R;
  const a = ring * Math.PI * 2 - Math.PI / 2;
  const isNight = ring > 0.25 && ring < 0.75;
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shD.x}px ${sh.y + shD.y}px`, scale: String(punch(frame, fps, fPer + 2, 0.04) * punch(frame, fps, fDia + 2, 0.03)) }}>
      <UhdPhoto dir={IMG} name="sentidos" dur={dur} zoom={[1.05, 1.2]} par={[24, -22]} dim={0.55} tint={ACC} />
      <Embers n={18} seed="oak" size={0.6} opacity={0.5} speed={0.6} palette={ACCS} />
      <AiImageNote top={192} />
      <Bar active={1} />
      {/* FASE A: «ve y oye vídeo de forma nativa» */}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - phaseB, translate: `0 ${-70 * phaseB}px` }}>
        {[
          { at: fVe, label: "VE", x: 70, c: ACC_L },
          { at: fOye, label: "OYE", x: 560, c: VIOLET_L },
        ].map((b, i) => (
          <div key={b.label} style={{ position: "absolute", left: b.x, top: 262, width: 450, height: 360, borderRadius: 30, background: "rgba(3,16,12,0.86)", border: `3px solid ${b.c}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 36px ${b.c}77`, opacity: frame >= b.at ? 1 : 0, scale: String(popSpring(frame, fps, b.at)), overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 26, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 84, lineHeight: 1, color: b.c }}>{b.label}</div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 136, display: "flex", justifyContent: "center" }}>
              {i === 0 ? <EyeIcon size={210} open={eye} /> : <WaveBars w={330} h={130} t={frame} color={VIOLET_L} />}
            </div>
            <div style={{ position: "absolute", left: 24, right: 24, bottom: 22, opacity: frame >= fVid ? 1 : 0, translate: `0 ${interpolate(frame, [fVid, fVid + 8], [30, 0], { ...clamp, easing: EASE_MOVE })}px` }}>
              {i === 0 ? <FilmStrip w={396} t={frame} color={ACC_L} /> : <WaveBars w={396} h={60} t={frame + 20} color={ACC_L} n={22} />}
            </div>
          </div>
        ))}
        <div style={{ position: "absolute", left: 0, right: 0, top: 660 }}>
          <Pill at={fVid} size={46}>
            VÍDEO Y SONIDO, <span style={{ color: frame >= fNat ? GOLD_L : "#fff" }}>DE FORMA NATIVA</span>
          </Pill>
        </div>
        <CircleMark at={fNat + 2} w={420} h={110} color={GOLD_L} width={8} style={{ left: 516, top: 650 }} />
      </div>
      <Shockwave at={fOye + 2} x={785} y={440} color={VIOLET_L} max={300} width={14} />
      {/* sello gta-fx traducido: «CONFIRMADO · Fuente: OpenAI · anuncio oficial · Anunciado 11 dic. 2026» */}
      <GtaFx name="ia12-sello" from={stampFrom} durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))} style={{ scale: "0.7", transformOrigin: "66px 1413px", translate: "0 -118px" }} />
      {/* FASE B: modo persistente — anillo de 24 h con el núcleo neuronal dentro */}
      <div style={{ position: "absolute", inset: 0, opacity: phaseB }}>
        <div style={{ position: "absolute", left: 540 - 300, top: 252, width: 600, height: 600 }}>
          <svg width={600} height={600} viewBox="0 0 600 600" style={{ overflow: "visible" }}>
            <circle cx={300} cy={300} r={R} fill="none" stroke="rgba(16,163,127,0.18)" strokeWidth={26} />
            {Array.from({ length: 24 }, (_, i) => (
              <line key={i} x1={300} y1={300 - R - 26} x2={300} y2={300 - R - (i % 6 === 0 ? 46 : 36)} stroke={i / 24 <= ring ? "#fff" : "rgba(255,255,255,0.3)"} strokeWidth={i % 6 === 0 ? 6 : 3} strokeLinecap="round" transform={`rotate(${i * 15} 300 300)`} />
            ))}
            <circle cx={300} cy={300} r={R} fill="none" stroke={ACC_L} strokeWidth={26} strokeDasharray={L} strokeDashoffset={L * (1 - ring)} transform="rotate(-90 300 300)" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 16px ${ACC})` }} />
            {/* sol → luna → sol recorriendo el anillo */}
            {ring > 0.005 ? (
              <g transform={`translate(${300 + Math.cos(a) * R} ${300 + Math.sin(a) * R})`}>
                <circle r={isNight ? 26 : 30} fill={isNight ? ICE : GOLD_L} stroke={C.ink} strokeWidth={4} style={{ filter: `drop-shadow(0 0 16px ${isNight ? ICE : GOLD})` }} />
                {isNight ? <circle cx={10} cy={-8} r={20} fill="#0a2a22" /> : null}
              </g>
            ) : null}
          </svg>
        </div>
        <Stage3D top={352} height={400} fov={30} camera={[0, 0, 10]} fade={0} accent={ACC} light={ACC_XL}>
          <Hero3D at={fMod - 6} spin={0.02 + 0.04 * ring} float={0.05} turn={-1.2}>
            <NeuralCore3D at={fMod - 6} accent={ACC} light={ACC_L} radius={1.55} />
          </Hero3D>
        </Stage3D>
      </div>
      {/* «MODO PERSISTENTE» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 846, display: "flex", justifyContent: "center", opacity: frame >= fMod ? 1 : 0 }}>
        <Slam at={fMod} from={2.4} dur={5} rotate={-4}>
          <MetalText text="MODO PERSISTENTE" size={100} top="#FFFFFF" mid={ACC_XL} bot={ACC_L} shineAt={fPer + 4} glow={ACC} />
        </Slam>
      </div>
      {/* «+ DE 1 DÍA CON UNA TAREA» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 990, display: "flex", justifyContent: "center", opacity: frame >= fDia - 2 ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fDia + 2} r={300} color={GOLD_L} />
          <Slam at={fDia - 2} from={2.5} dur={5} rotate={5}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 96, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, ${GOLD_L}, ${GOLD})`, padding: "0 36px 4px", borderRadius: 18, rotate: "2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${GOLD}aa`, whiteSpace: "nowrap" }}>
              + DE 1 DÍA <span style={{ fontSize: 60, verticalAlign: "middle", opacity: frame >= fTar ? 1 : 0.25 }}>CON UNA TAREA</span>
            </div>
          </Slam>
        </div>
      </div>
      <Shockwave at={fPer + 2} x={540} y={552} color={ACC_L} max={420} />
      <Sparks at={fDia + 2} x={540} y={1040} n={26} seed="oad" speed={24} colors={["#FFFFFF", GOLD_L, ACC_L]} />
      <Shockwave at={fDia + 2} x={540} y={1040} color={GOLD_L} max={380} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — misión gta-fx «Lo útil · ChatGPT Plus y Pro» → «Y en Codex: ya empieza a llegar»; panel de ChatGPT con
//    los planes que lo reciben (Plus, Pro, Business, Enterprise, Edu y Codex) y la API «= mismo precio»
// =====================================================================
const PLANS = [
  { t: "PLUS", q: "plus", d: 0 },
  { t: "PRO", q: "pro", d: 0 },
  { t: "BUSINESS", q: "pro", d: 5 },
  { t: "ENTERPRISE", q: "pro", d: 9 },
  { t: "EDU", q: "pro", d: 13 },
  { t: "CODEX", q: "codex", d: 0 },
];

const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("util", q, startMs);
  const fUti = Math.max(0, w("util") - 2);
  const fLle = w("llegar") - 2;
  const fCha = w("chatgpt") - 2;
  const fDes = w("desarrolladores") - 2;
  const fMis = w("mismo") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const sh = useShake(fMis + 2, 8, 12);
  const panelAt = Math.min(fLle, fCha - 4);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fMis + 2, 0.03)) }}>
      <UhdPhoto dir={IMG} name="nucleo" dur={dur} zoom={[1.18, 1.3]} par={[-24, 24]} dim={0.62} tint={ACC} />
      <Embers n={14} seed="oau" size={0.55} opacity={0.45} speed={0.5} palette={ACCS} />
      <AiImageNote top={192} />
      <Bar active={2} />
      {/* etiqueta «LO ÚTIL» (consejo de TikTok: detalles útiles) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* misión gta-fx traducida: «Lo útil · ChatGPT Plus y Pro» → «Y en Codex: ya empieza a llegar» */}
      <GtaFx name="ia12-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* panel de ChatGPT (ilustración): los planes se encienden */}
      <div style={{ position: "absolute", left: 70, right: 70, top: 736, height: 300, borderRadius: 30, background: "rgba(4,16,12,0.93)", border: `3px solid ${ACC_L}`, boxShadow: `0 12px 0 ${C.ink}, 0 0 40px ${ACC}66`, opacity: frame >= panelAt ? 1 : 0, scale: String(popSpring(frame, fps, panelAt)), overflow: "hidden" }}>
        <div style={{ height: 84, display: "flex", alignItems: "center", gap: 16, padding: "0 28px", background: "rgba(16,163,127,0.16)", borderBottom: "2px solid rgba(111,242,200,0.35)" }}>
          <BrandLogo slug="openai" size={48} color="#ffffff" />
          <div style={{ fontFamily: FONT_HEAD, fontSize: 48, color: "#fff" }}>CHATGPT</div>
          <div style={{ marginLeft: "auto", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 24, letterSpacing: "0.08em", color: ACC_L }}>EMPIEZA A LLEGAR</div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, padding: "22px 24px" }}>
          {PLANS.map((p) => {
            const at = w(p.q) - 2 + p.d;
            const on = frame >= at;
            return (
              <div key={p.t} style={{ display: "flex", alignItems: "center", gap: 10, width: 286, height: 82, padding: "0 16px", borderRadius: 18, background: on ? "rgba(16,163,127,0.28)" : "rgba(255,255,255,0.06)", border: `3px solid ${on ? ACC_L : "rgba(255,255,255,0.2)"}`, boxShadow: on ? `0 0 22px ${ACC}aa` : "none", scale: String(on ? popSpring(frame, fps, at) : 1) }}>
                <CheckDot size={46} on={on} />
                <div style={{ fontFamily: FONT_HEAD, fontSize: p.t.length > 8 ? 44 : 52, color: on ? "#fff" : "rgba(255,255,255,0.45)", whiteSpace: "nowrap" }}>{p.t}</div>
              </div>
            );
          })}
        </div>
      </div>
      {/* «PARA DESARROLLADORES: MISMO PRECIO» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1066, display: "flex", justifyContent: "center", opacity: frame >= fDes ? 1 : 0 }}>
        <Slam at={fDes} from={2.3} dur={5} rotate={-3}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: FONT_HEAD, fontSize: 64, lineHeight: 1.15, color: "#fff", background: "rgba(4,16,12,0.92)", border: `3px solid ${GOLD_L}`, padding: "4px 30px 8px", borderRadius: 18, boxShadow: `0 10px 0 ${C.ink}, 0 0 40px ${GOLD}66`, whiteSpace: "nowrap" }}>
            API
            <span style={{ fontFamily: FONT_HEAD, fontSize: 70, color: C.ink, background: GOLD_L, borderRadius: 12, padding: "0 16px 2px", scale: String(frame >= fMis ? popSpring(frame, fps, fMis) : 0.0001) }}>=</span>
            <span style={{ color: frame >= fMis ? GOLD_L : "#fff" }}>MISMO PRECIO</span>
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1170, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 28, color: ACC_XL, opacity: frame >= fMis + 6 ? 0.95 : 0 }}>
        (el de GPT-6.2 Astra)
      </div>
      <Shockwave at={fMis + 2} x={540} y={1110} color={GOLD_L} max={320} width={14} />
      <Sparks at={fMis + 2} x={540} y={1110} n={20} seed="oam" speed={20} colors={["#FFFFFF", GOLD_L, ACC_L]} />
      {/* degradado inferior: deja leer los subtítulos sobre la foto */}
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(2,10,8,0) 66%, rgba(2,10,8,0.7) 75%, rgba(2,10,8,0.85) 100%)" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — «impresiona» (estrellas), «pero» el medidor de riesgo de OpenAI llega a CRÍTICO en ciberseguridad
//    (candado en 3D como eje de la aguja) y «PRUDENCIA» con cinta de aviso
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("opinion", q, startMs);
  const fImp = Math.max(0, w("impresiona") - 2);
  const fPer = w("pero") - 2;
  const fRie = w("riesgo") - 2;
  const fCri = w("critico") - 2;
  const fCib = w("ciberseguridad") - 2;
  const fPru = w("prudencia") - 2;
  const sh = useShake(fImp + 2, 9, 14);
  const shC = useShake(fCri + 4, 10, 16);
  // aguja: de BAJO (-90°) a CRÍTICO (+67°)
  const needle = interpolate(frame, [fPer, fRie, fCri + 4], [-88, -10, 67], { ...clamp, easing: EASE_MOVE }) + (frame > fCri + 4 ? Math.sin(frame / 2.2) * 1.6 : 0);
  const GX = 540;
  const GY = 862;
  const GR = 300;
  const arc = (i: number) => {
    const a0 = Math.PI + (i / 4) * Math.PI + 0.03;
    const a1 = Math.PI + ((i + 1) / 4) * Math.PI - 0.03;
    const p = (a: number, r: number) => `${GX + Math.cos(a) * r} ${GY + Math.sin(a) * r}`;
    return `M ${p(a0, GR)} A ${GR} ${GR} 0 0 1 ${p(a1, GR)}`;
  };
  const red = frame >= fCri + 4;
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shC.x}px ${sh.y + shC.y}px`, scale: String(punch(frame, fps, fImp + 2, 0.04) * punch(frame, fps, fCri + 4, 0.04)) }}>
      <AbsoluteFill style={{ filter: "blur(3px)", scale: "1.05" }}>
        <UhdPhoto dir={IMG} name="escudo" dur={dur} zoom={[1.15, 1.28]} par={[0, 0]} dim={0.6} tint={red ? NO : ACC} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 60%, ${NO}33 0%, transparent 60%)`, opacity: red ? 0.6 + 0.3 * Math.sin(frame / 3) : 0 }} />
      <AiImageNote top={192} />
      <Bar active={3} />
      {/* tarjeta «MI OPINIÓN» (consejo de TikTok: da tu opinión sincera) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_HEAD, fontSize: 62, color: "#fff", background: ACC, padding: "0 32px 4px 14px", borderRadius: 16, rotate: "2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 44px ${ACC}` }}>
          <div style={{ width: 70, height: 70, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CommentBubble w={64} />
          </div>
          MI OPINIÓN
        </div>
      </div>
      {/* «IMPRESIONA» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, opacity: frame >= fImp ? 1 : 0 }}>
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 16 }}>
          <Starburst at={fImp + 2} r={300} color={GOLD_L} />
          <span style={{ scale: String(popSpring(frame, fps, fImp + 2)), rotate: `${Math.sin(frame / 6) * 10}deg` }}>
            <StarIcon size={92} />
          </span>
          <Slam at={fImp} from={2.4} dur={6} rotate={-5}>
            <MetalText text="IMPRESIONA" size={116} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fImp + 6} glow={GOLD} />
          </Slam>
          <span style={{ scale: String(popSpring(frame, fps, fImp + 5)), rotate: `${-Math.sin(frame / 6) * 10}deg` }}>
            <StarIcon size={92} />
          </span>
        </div>
      </div>
      {/* medidor de riesgo (ilustración; el dato es la calificación de OpenAI: «crítico» en ciberseguridad) */}
      <div style={{ position: "absolute", inset: 0, opacity: frame >= fPer - 2 ? 1 : 0, scale: String(popSpring(frame, fps, fPer - 2)), transformOrigin: `${GX}px ${GY}px` }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          {LEVELS.map((l, i) => (
            <path key={l.t} d={arc(i)} fill="none" stroke={l.c} strokeWidth={54} opacity={i === 3 && red ? 0.75 + 0.25 * Math.sin(frame / 2) : 0.9} style={{ filter: i === 3 && red ? `drop-shadow(0 0 22px ${l.c})` : "none" }} />
          ))}
          {LEVELS.map((l, i) => {
            const am = Math.PI + ((i + 0.5) / 4) * Math.PI;
            const x = GX + Math.cos(am) * (GR + 70);
            const y = GY + Math.sin(am) * (GR + 70);
            return (
              <text key={`t${l.t}`} x={x} y={y + 12} textAnchor="middle" fontFamily={FONT_HEAD} fontSize={i === 3 ? 46 : 38} fill={i === 3 && red ? "#fff" : "rgba(255,255,255,0.85)"} stroke={C.ink} strokeWidth={6} paintOrder="stroke">
                {l.t}
              </text>
            );
          })}
          <g transform={`rotate(${needle} ${GX} ${GY})`}>
            <path d={`M ${GX - 16} ${GY} L ${GX} ${GY - GR + 30} L ${GX + 16} ${GY} Z`} fill="#fff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          </g>
        </svg>
      </div>
      {/* el candado en 3D: eje del medidor */}
      <Stage3D top={GY - 150} height={300} fov={30} camera={[0, 0, 10]} fade={0} accent={red ? NO : ACC} light={red ? NO_L : ACC_XL}>
        {frame >= fPer - 2 ? (
          <Hero3D at={fPer - 2} spin={0} sway={0.4} float={0.03} turn={-1.2} scale={0.62} flips={[fCri + 4]}>
            <Padlock3D at={fPer - 2} color={GOLD_L} accent={red ? NO : ACC} />
          </Hero3D>
        ) : null}
      </Stage3D>
      {/* «CIBERSEGURIDAD» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 924 }}>
        <Pill at={fCib} size={44} border={NO_L} glow={NO}>
          RIESGO <span style={{ color: NO_L }}>CRÍTICO</span> EN CIBERSEGURIDAD
        </Pill>
      </div>
      {/* «PRUDENCIA» con cinta de aviso */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1040, display: "flex", justifyContent: "center", opacity: frame >= fPru ? 1 : 0 }}>
        <Slam at={fPru} from={2.4} dur={5} rotate={4}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT_HEAD, fontSize: 92, lineHeight: 1.12, color: C.ink, background: GOLD, padding: "0 34px 4px 22px", borderRadius: 14, rotate: "-2deg", border: `8px solid ${C.ink}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${GOLD}aa`, backgroundImage: `repeating-linear-gradient(-45deg, ${GOLD} 0 34px, ${GOLD_L} 34px 46px)`, whiteSpace: "nowrap" }}>
            <WarnIcon size={86} />
            PRUDENCIA
          </div>
        </Slam>
      </div>
      <Shockwave at={fImp + 2} x={540} y={420} color={GOLD_L} max={420} />
      <Sparks at={fImp + 2} x={540} y={420} n={26} seed="oao" speed={24} colors={["#FFFFFF", GOLD_L, ACC_L]} />
      <Shockwave at={fCri + 4} x={GX + 230} y={GY - 120} color={NO_L} max={360} />
      <Sparks at={fCri + 4} x={GX + 230} y={GY - 120} n={22} seed="oac" speed={22} colors={["#FFFFFF", NO_L, GOLD_L]} />
      <WhiteFlash at={fCri + 4} peak={0.18} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿Dejarías a una IA trabajando un día entero sola? logo de OpenAI y núcleo neuronal en 3D + toque en SÍ y
//    en NO (la decisión es tuya)
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fTra = w("trabajando") - 2;
  const fSol = w("sola") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const tapA = fSol + 6; // toca el SÍ
  const tapB = tapA + 14; // y el NO: no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fSol - 6, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fSol - 6, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  const line2 = Math.max(2, fTra - 4);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="nucleo" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.58} tint={ACC} />
      <Embers n={16} seed="oaz" size={0.55} opacity={0.45} speed={0.5} palette={ACCS} />
      <AiImageNote top={192} />
      <Bar active={4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center" }}>
        <MaskLine delay={0} size={84} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22 }}>
          ¿Dejarías a una IA
        </MaskLine>
        <MaskLine delay={line2} size={78} color={ACC_L} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22, opacity: frame > line2 ? 1 : 0 }}>
          trabajando un día entero sola?
        </MaskLine>
      </div>
      {/* logo real de OpenAI y el núcleo neuronal en 3D */}
      <Stage3D top={450} height={440} fov={30} camera={[0, 0, 10]} fade={0} accent={ACC} light={ACC_XL}>
        <Hero3D at={-6} spin={0} sway={0.5} float={0.06} turn={-1.4} flips={[fSol]} position={[-1.7, 0, 0]}>
          <Logo3D slug="openai" size={2.4} />
        </Hero3D>
        <Hero3D at={-2} spin={0.02} float={0.06} turn={-1.6} position={[1.75, -0.05, 0]}>
          <NeuralCore3D at={-2} accent={ACC} light={ACC_L} radius={1.25} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 70, right: 70, top: 915, display: "flex", gap: 30, justifyContent: "center" }}>
        {[
          { t: "SÍ", c: YES, at: tapA },
          { t: "NO", c: NO, at: tapB },
        ].map((b, i) => (
          <div
            key={b.t}
            style={{
              position: "relative",
              width: 380,
              height: 160,
              borderRadius: 30,
              background: b.c,
              border: "4px solid #ffffff55",
              color: "#fff",
              fontFamily: FONT_HEAD,
              fontSize: 96,
              lineHeight: "160px",
              textAlign: "center",
              scale: String(popSpring(frame, fps, 6 + i * 4) * press(b.at)),
              boxShadow: `0 10px 0 ${C.ink}, 0 0 ${frame >= b.at && frame < b.at + 12 ? 70 : 36}px ${b.c}`,
            }}
          >
            {b.t}
          </div>
        ))}
      </div>
      <Shockwave at={tapA} x={300} y={995} color="#9BE7A9" max={260} width={18} />
      <Shockwave at={tapB} x={780} y={995} color={NO_L} max={260} width={18} />
      {frame >= fSol - 6 && frame < tapB + 16 ? <Tap x={tx} y={ty} down={(frame >= tapA - 2 && frame < tapA + 4) || (frame >= tapB - 2 && frame < tapB + 4)} opacity={interpolate(frame, [tapB + 8, tapB + 16], [1, 0], clamp)} /> : null}
      {/* burbujas que suben: detrás de la etiqueta */}
      {[0, 1, 2].map((k) => {
        const t0 = fCom + k * 5;
        const p = lerp(frame, t0, t0 + 40, 0, 1, Easing.bezier(0.2, 0.6, 0.4, 1));
        if (frame < t0) return null;
        const x = [160, 900, 240][k];
        return (
          <div key={k} style={{ position: "absolute", left: x - 40, top: 1100 - p * 380, opacity: 1 - p, rotate: `${Math.sin(frame / 6 + k) * 10}deg`, scale: "0.7" }}>
            <CommentBubble w={110} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1112, display: "flex", justifyContent: "center" }}>
        <Slam at={fTe} from={2.4} dur={5} rotate={-8}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 76, lineHeight: 1.15, color: "#fff", background: ACC, padding: "0 30px 4px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${ACC}` }}>
            TE LEO EN COMENTARIOS
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 930, top: 1100, scale: String(frame >= fCom - 2 ? popSpring(frame, fps, fCom - 2) : 0), rotate: `${Math.sin(frame / 5) * 5}deg` }}>
        <CommentBubble w={130} />
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 1226, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 19, lineHeight: 1.3, color: "#fff", opacity: lerp(frame, 10, 20, 0, 0.8) }}>
        Fuentes: anuncio de OpenAI (11 dic. 2026) recogido por CNBC, Fortune, VentureBeat, MacRumors y Reuters
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#020a08" }}>
    <UhdPhoto dir={IMG} name="nucleo" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.4} tint={ACC} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 22 }}>
        <MetalText text="OPENAI" size={170} top="#FFFFFF" mid={ACC_XL} bot={ACC_L} shineAt={-100} glow={ACC} />
      </div>
    </div>
    <Stage3D left={40} top={560} width={1000} height={460} fov={30} camera={[0, 0, 10]} fade={0} accent={ACC} light={ACC_XL}>
      <Hero3D at={-60} spin={0} float={0} position={[-2.1, 0, 0.3]} rotation={[0.05, 0.38, 0]}>
        <Logo3D slug="openai" size={2.6} />
      </Hero3D>
      <Hero3D at={-60} spin={0} float={0} position={[1.9, -0.05, 0]} rotation={[0.2, 0.6, 0]}>
        <NeuralCore3D at={-60} accent={ACC} light={ACC_L} radius={1.6} />
      </Hero3D>
      <Glow3D color={ACC} size={6} position={[1.9, 0, -1]} opacity={0.55} />
    </Stage3D>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 150, lineHeight: 1.1, color: "#fff", background: ACC_GRAD, padding: "0 48px 6px", borderRadius: 24, rotate: "-3deg", boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${ACC}aa`, whiteSpace: "nowrap" }}>GPT-6.3 ASTRA</div>
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT_HEAD, fontSize: 66, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, ${GOLD_L}, ${GOLD})`, padding: "0 34px 4px 20px", borderRadius: 16, rotate: "2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${GOLD}aa`, whiteSpace: "nowrap" }}>
        <StarIcon size={66} color="#FFFFFF" />
        VE, OYE Y TRABAJA + DE 1 DÍA
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", opacity: 0.8 }}>
      NOTICIA IA · EN MENOS DE 1 MINUTO
    </div>
    <AiImageNote top={1662} text="IMAGEN DE FONDO GENERADA CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, Enter: glitchIn, overlap: TEAR, sfx: null },
  { key: "sentidos", firstSeg: "sentidos", C: Sentidos, Enter: glitchOut, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: glitchIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: glitchOut, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: glitchIn, overlap: TEAR, sfx: null },
];

const CUT_SFX: Record<string, string> = { lema: TRANS_SFX.glitch, sentidos: TRANS_SFX.glitch, util: TRANS_SFX.glitch, opinion: TRANS_SFX.glitch, cierre: TRANS_SFX.glitch };

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const cTap = at("cierre", "sola") + 4;
  return (
    <>
      {/* gancho: glitch + golpe, «lanza», el núcleo del modelo y la estrella */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.glitch} volume={0.42} />
      <Sfx at={Math.max(1, at("hook", "openai"))} src="pop" volume={0.3} />
      <Sfx at={at("hook", "lanza") - 2} src="whoosh" volume={0.3} />
      <Sfx at={at("hook", "gpt") - 6} src="riser" volume={0.2} />
      <Sfx at={at("hook", "gpt")} src="impact" volume={0.42} />
      <Sfx at={at("hook", "nuevo") - 2} src="blip" volume={0.26} />
      <Sfx at={at("hook", "estrella") - 2} src="shimmer" volume={0.3} />
      {/* corte «glitch» en cada cambio de escena */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("sentidos") + 14} src="stamp" volume={0.4} />
      <Sfx at={at("sentidos", "ve") - 2} src="pop" volume={0.28} />
      <Sfx at={at("sentidos", "oye") - 2} src="pop" volume={0.28} />
      <Sfx at={at("sentidos", "nativa") - 2} src="ding" volume={0.24} />
      <Sfx at={at("sentidos", "modo") - 4} src="whoosh" volume={0.28} />
      <Sfx at={at("sentidos", "persistente")} src="impact" volume={0.4} />
      <Sfx at={at("sentidos", "aguanta") - 2} src="tick" volume={0.3} />
      <Sfx at={at("sentidos", "dia")} src="cash" volume={0.3} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "plus") - 2} src="blip" volume={0.3} />
      <Sfx at={at("util", "pro") - 2} src="blip" volume={0.3} />
      {[5, 9, 13].map((d) => (
        <Sfx key={d} at={at("util", "pro") - 2 + d} src="pop" volume={0.2} />
      ))}
      <Sfx at={at("util", "codex") - 2} src="blip" volume={0.3} />
      <Sfx at={at("util", "desarrolladores") - 2} src="whoosh" volume={0.24} />
      <Sfx at={at("util", "mismo")} src="ding" volume={0.3} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "impresiona")} src="shimmer" volume={0.32} />
      <Sfx at={at("opinion", "pero") - 2} src="whoosh_down" volume={0.3} />
      <Sfx at={at("opinion", "critico") + 2} src="impact" volume={0.42} />
      <Sfx at={at("opinion", "ciberseguridad") - 2} src="lock" volume={0.3} />
      <Sfx at={at("opinion", "prudencia") - 2} src="stamp" volume={0.4} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 14} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
