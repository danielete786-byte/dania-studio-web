/**
 * HISTORIA: «Nvidia, Microsoft y OpenAI se unen para que los agentes de IA de distintas empresas trabajen juntos»
 * (IA · 8 dic 2026).
 * - El 7 de diciembre (lunes) Nvidia, Microsoft, OpenAI y Notion publicaron una carta conjunta en interoperable-context.org
 *   para que el contexto pase de un agente de IA a otro, e invitan a otras empresas a unirse (Bloomberg, Reuters, PYMNTS,
 *   Benzinga, Techstrong, 7-8 dic.).
 * - Qué se podría llevar: documentos, bases de conocimiento, plugins y habilidades (skills). Detalle útil: el historial de
 *   conversaciones, las memorias y la personalización pueden quedarse dentro de cada plataforma (lo dice la propia carta).
 * - Opinión del canal, dicha como opinión: «me gusta la idea, pero de momento solo es una carta; quiero verlo funcionando».
 *
 * Estilo v2 tematizado (IA / software) y «publicación útil» (README): apertura y cortes «glitch» en azul IA y «scan» cian
 * en la escena de la carta; fotos UHD generadas con IA en local (./img.sh: red, servidores, puente; parallax 2.5D); 3D
 * (models3d.tsx): logos reales de Nvidia, Microsoft y OpenAI en 3D unidos por haces de luz a un núcleo de IA, y candado 3D
 * para lo que se queda dentro; casillas de firmantes, documentos/plugins/habilidades que vuelan de un agente a otro,
 * tarjeta «MI OPINIÓN», toque en SÍ/NO y dos efectos gta-fx en español (sello «CONFIRMADO · Bloomberg · Reuters · Carta
 * conjunta 7 dic. 2026» y misión «La idea · Contexto compartido»).
 * Logos reales: node src/tools/logos.mjs notion (nvidia, microsoft y openai ya estaban; openai con mono, es negro)
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Hero3D, Logo3D, NeuralCore3D, Padlock3D, project3D, Stage3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, Glitchy, makeEnter, PixelBurst, TRANS_SFX } from "./transitions";

const IMG = "2026-12-08-ia"; // fotos de ./img.sh stories/2026-12-08-ia (prompts en script.json → "imagenes")

const DATE = "8 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={5} label="NOTICIA IA" date={DATE} />;
const BLUE = "#0B84F3"; // azul IA del canal
const BLUE_L = "#5CC2FF";
const CYAN = "#2FE0FF";
const CYAN_L = "#B8F4FF";
const GOLD = "#FFC94A";
const GOLD_L = "#FFE7A3";
const OK_GREEN = "#2EE6A0";
const RED = "#FF3B4E";
const BLUES: [string, string, string] = ["#FFFFFF", BLUE_L, BLUE];
const CYANS: [string, string, string] = ["#FFFFFF", CYAN_L, CYAN];

// transiciones del tema: glitch digital en azul (software, agentes de IA) y escáner cian en la escena de la carta
const Open = makeEnter("glitch", 1, BLUE, BLUE_L, -3);
const glitchIn = makeEnter("glitch", 1, BLUE, BLUE_L);
const glitchOut = makeEnter("glitch", -1, BLUE, BLUE_L);
const scanIn = makeEnter("scan", 1, CYAN, CYAN_L);

const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(3,12,30,0.88)",
  border = BLUE_L,
  size = 40,
  glow = BLUE,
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
const CheckIcon: React.FC<{ size: number; color?: string }> = ({ size, color = C.ink }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <path d="M 8 21 L 17 30 L 33 11" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={14} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} />
    <circle cx={16.5} cy={10.5} r={3} fill="#fff" opacity={0.8} />
    <path d="M 20 24 L 20 38" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

const DocIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <path d="M 9 4 H 25 L 33 12 V 36 H 9 Z" fill={color} stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M 25 4 V 12 H 33" fill="none" stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M 14 19 H 28 M 14 25 H 28 M 14 31 H 23" stroke={BLUE} strokeWidth={2.6} strokeLinecap="round" />
  </svg>
);

const PlugIcon: React.FC<{ size: number; color?: string }> = ({ size, color = CYAN }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <path d="M 6 12 H 15 A 5 5 0 1 1 25 12 H 34 V 21 A 5 5 0 1 0 34 31 V 36 H 6 Z" fill={color} stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
  </svg>
);

const SkillIcon: React.FC<{ size: number; color?: string }> = ({ size, color = GOLD }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <path d="M 23 3 L 8 23 H 19 L 16 37 L 32 16 H 21 Z" fill={color} stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
  </svg>
);

const ChatIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <path d="M 5 8 H 35 V 27 H 17 L 9 34 V 27 H 5 Z" fill={color} stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
    <circle cx={13} cy={17.5} r={2.4} fill={BLUE} />
    <circle cx={20} cy={17.5} r={2.4} fill={BLUE} />
    <circle cx={27} cy={17.5} r={2.4} fill={BLUE} />
  </svg>
);

const BrainIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#FF9BD2" }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <path d="M 20 6 C 14 4 8 8 8 14 C 4 16 4 23 8 25 C 8 31 14 35 20 33 C 26 35 32 31 32 25 C 36 23 36 16 32 14 C 32 8 26 4 20 6 Z" fill={color} stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M 20 7 V 33 M 13 15 C 16 16 17 19 15 21 M 27 15 C 24 16 23 19 25 21" fill="none" stroke={C.ink} strokeWidth={2.2} strokeLinecap="round" />
  </svg>
);

const ThumbIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <path d="M 6 18 H 12 V 36 H 6 Z" fill={BLUE_L} stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M 12 18 L 19 5 C 23 5 24 8 23 12 L 22 16 H 32 C 35 16 36 19 35 21 L 32 33 C 31 35 30 36 28 36 H 12 Z" fill="#fff" stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
  </svg>
);

// anillo de «agente» (núcleo de IA en 2D)
const AgentRing: React.FC<{ size: number; color: string; spin?: number }> = ({ size, color, spin = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none", rotate: `${spin}deg` }}>
    <circle cx={20} cy={20} r={15} fill="none" stroke={color} strokeWidth={4} strokeDasharray="70 24" strokeLinecap="round" />
    <circle cx={20} cy={20} r={7} fill={color} />
  </svg>
);

// cursor de toque (círculo blanco)
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <div style={{ position: "absolute", left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: 38, background: "rgba(255,255,255,0.28)", border: "6px solid #fff", boxShadow: `0 0 0 4px ${C.ink}`, scale: String(down ? 0.8 : 1), opacity }} />
);

// haz de luz entre dos puntos: se dibuja y luego corren pulsos por él
const Beam: React.FC<{ at: number; x1: number; y1: number; x2: number; y2: number; color?: string; width?: number }> = ({ at, x1, y1, x2, y2, color = CYAN, width = 10 }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0) return null;
  const L = Math.hypot(x2 - x1, y2 - y1);
  const draw = interpolate(t, [0, 9], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const pulses = [0, 0.33, 0.66].map((o) => (t / 26 + o) % 1);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width * 2.4} strokeLinecap="round" opacity={0.18} strokeDasharray={L} strokeDashoffset={L * (1 - draw)} />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - draw)} style={{ filter: `drop-shadow(0 0 12px ${color})` }} />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeWidth={width * 0.35} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - draw)} />
      {draw >= 1 ? pulses.map((p, i) => <circle key={i} cx={x1 + (x2 - x1) * p} cy={y1 + (y2 - y1) * p} r={width * 0.9} fill="#fff" style={{ filter: `drop-shadow(0 0 10px ${color})` }} />) : null}
    </svg>
  );
};

// casilla con el logo de una empresa (firmantes de la carta)
const LogoTile: React.FC<{ at: number; slug?: string; name: string; x: number; y: number; w?: number; h?: number; mono?: boolean; empty?: boolean; hot?: boolean }> = ({ at, slug, name, x, y, w = 200, h = 120, mono, empty, hot }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const pulse = empty ? 0.6 + 0.4 * Math.sin((frame - at) / 4) : 1;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 20,
        background: empty ? "rgba(10,30,60,0.35)" : "rgba(4,14,34,0.9)",
        border: empty ? `4px dashed ${CYAN_L}` : `3px solid ${hot ? GOLD : BLUE_L}`,
        boxShadow: empty ? "none" : `0 8px 0 ${C.ink}, 0 0 ${hot ? 40 : 24}px ${hot ? GOLD : BLUE}99`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        scale: String(popSpring(frame, fps, at)),
        opacity: pulse,
      }}
    >
      {empty ? (
        <div style={{ fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1, color: CYAN_L }}>+</div>
      ) : (
        <>
          {slug ? <BrandLogo slug={slug} size={52} mono={mono} /> : null}
          <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 22, letterSpacing: "0.04em", color: "#fff" }}>{name}</div>
        </>
      )}
    </div>
  );
};

// =====================================================================
// 1. GANCHO — se abre con un glitch azul: logos reales de Nvidia, Microsoft y OpenAI en 3D que se unen con haces de luz
//    a un núcleo de IA; «AGENTES DE IA», «SE UNEN» y «TRABAJAN JUNTOS»
// =====================================================================
const ST_TOP = 372; // lienzo 3D del gancho
const ST_H = 660;
const ST_CAM: [number, number, number] = [0, 0, 10];
const P_NV: [number, number, number] = [-2.35, 1.3, 0];
const P_MS: [number, number, number] = [2.35, 1.3, 0];
const P_OA: [number, number, number] = [0, -1.75, 0];
const toPx = (p: [number, number, number], top = ST_TOP, h = ST_H) => {
  const q = project3D(p, { width: 1080, height: h, fov: 30, camera: ST_CAM });
  return { x: q.x, y: q.y + top };
};

const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fNv = Math.max(0, w("nvidia") - 2);
  const fMs = w("microsoft") - 2;
  const fOa = w("openai") - 2;
  const fUnen = w("unen") - 2;
  const fAge = w("agentes") - 2;
  const fDis = w("distintas") - 2;
  const fJun = w("juntos") - 2;
  const shA = useShake(fUnen, 10, 16);
  const shB = useShake(fJun, 8, 12);
  const z = punch(frame, fps, fUnen, 0.05) * punch(frame, fps, fJun, 0.04);
  const core = toPx([0, 0, 0]);
  const nv = toPx(P_NV);
  const ms = toPx(P_MS);
  const oa = toPx(P_OA);
  const split = frame >= fUnen ? interpolate(frame, [fUnen, fUnen + 9], [16, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ background: "#020814" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="red" dur={dur} zoom={[1.08, 1.22]} par={[-30, 28]} dim={0.42} tint={BLUE} />
          <Embers n={30} seed="agh" size={0.8} opacity={0.6} speed={0.9} palette={CYANS} />
          <Glint at={fUnen + 2} color={CYAN_L} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* «AGENTES DE IA» cae desde el primer fotograma */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 226, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <Glitchy at={fAge}>
              <MetalText text="AGENTES DE IA" size={124} top="#FFFFFF" mid={BLUE_L} bot={BLUE} shineAt={16} split={split * 0.5} glow={BLUE} />
            </Glitchy>
          </Slam>
        </div>
        {/* haces de luz que unen las tres empresas al núcleo */}
        <Beam at={fUnen} x1={nv.x} y1={nv.y} x2={core.x} y2={core.y} />
        <Beam at={fUnen + 3} x1={ms.x} y1={ms.y} x2={core.x} y2={core.y} />
        <Beam at={fUnen + 6} x1={oa.x} y1={oa.y} x2={core.x} y2={core.y} />
        {/* logos reales en 3D + núcleo de IA */}
        <Stage3D top={ST_TOP} height={ST_H} fov={30} camera={ST_CAM} fade={0} accent={BLUE} light={CYAN_L}>
          <Hero3D at={-6} spin={0.02} float={0.05} turn={-1.4} flips={[fUnen + 4]}>
            <NeuralCore3D at={-6} accent={BLUE} light={CYAN_L} radius={0.82} />
          </Hero3D>
          <Hero3D at={fNv} position={P_NV} spin={0} sway={0.45} float={0.05} turn={-1.6} flips={[fJun]}>
            <Logo3D slug="nvidia" size={1.5} />
          </Hero3D>
          <Hero3D at={fMs} position={P_MS} spin={0} sway={0.45} float={0.05} turn={-1.6} flips={[fJun + 3]}>
            <Logo3D slug="microsoft" size={1.25} />
          </Hero3D>
          <Hero3D at={fOa} position={P_OA} spin={0} sway={0.45} float={0.05} turn={-1.6} flips={[fJun + 6]}>
            <Logo3D slug="openai" size={1.35} />
          </Hero3D>
        </Stage3D>
        <Shockwave at={fNv + 2} x={nv.x} y={nv.y} color={OK_GREEN} max={220} width={14} />
        <Shockwave at={fMs + 2} x={ms.x} y={ms.y} color={BLUE_L} max={220} width={14} />
        <Shockwave at={fOa + 2} x={oa.x} y={oa.y} color="#FFFFFF" max={220} width={14} />
        {/* «SE UNEN» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1040, display: "flex", justifyContent: "center", opacity: frame >= fUnen ? 1 : 0 }}>
          <div style={{ position: "relative" }}>
            <Starburst at={fUnen} r={320} color={CYAN_L} />
            <Slam at={fUnen} from={3} dur={5} rotate={-8}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 104, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 40px 4px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)`, whiteSpace: "nowrap" }}>
                SE UNEN
              </div>
            </Slam>
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1186 }}>
          <Pill at={frame >= fJun ? fJun : fDis} size={34}>
            {frame >= fJun ? (
              <>
                <CheckIcon size={34} color={OK_GREEN} /> TRABAJAN JUNTOS
              </>
            ) : (
              "DE DISTINTAS EMPRESAS"
            )}
          </Pill>
        </div>
        <Shockwave at={fUnen} x={core.x} y={core.y} color={CYAN_L} max={520} />
        <Sparks at={fUnen} x={core.x} y={core.y} n={34} seed="agu" speed={28} colors={["#FFFFFF", CYAN_L, BLUE_L, GOLD_L]} />
        <Sparks at={fJun} x={540} y={1220} n={26} seed="agj" speed={22} colors={["#FFFFFF", OK_GREEN, CYAN_L]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="8 DIC 2026" />
      </div>
      <WhiteFlash at={fUnen} peak={0.32} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro azul sobre la red de datos desenfocada)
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
        <UhdPhoto dir={IMG} name="red" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={BLUE} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#04122a" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#0d2a4f" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={BLUE} strokeWidth="34" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${BLUE})` }} />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          {[5, 4, 3, 2, 1].map((k) => (
            <line key={k} x1="280" y1="280" x2="280" y2="112" stroke={BLUE_L} strokeWidth="10" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
          ))}
          <line x1="280" y1="280" x2="280" y2="110" stroke={C.yellow} strokeWidth="10" strokeLinecap="round" transform={`rotate(${ang} 280 280)`} />
          <circle cx="280" cy="280" r="18" fill={C.yellow} />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <MaskLine delay={0} size={104} shadow={C.ink}>
          Te lo cuento en
        </MaskLine>
        <Slam at={fMenos - 2} from={2.3} dur={5} rotate={6}>
          <div style={{ marginTop: 12, fontFamily: FONT_HEAD, fontSize: 118, color: "#fff", background: BLUE, padding: "0 30px 10px", rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 60px ${BLUE}` }}>MENOS DE 1 MINUTO</div>
        </Slam>
      </div>
      <CircleMark at={fMenos + 2} w={760} h={250} color={GOLD_L} width={10} style={{ left: 160, top: 1040 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. LA CARTA — sello gta-fx «CONFIRMADO · Bloomberg · Reuters»; casillas de firmantes (Nvidia, Microsoft, OpenAI y
//    Notion) y dos casillas libres que laten: invitan a más empresas
// =====================================================================
const Carta: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("carta", q, startMs);
  const fAnu = Math.max(0, w("anunciaron") - 2);
  const fLun = w("lunes") - 2;
  const fCar = w("carta") - 2;
  const fNot = w("notion") - 2;
  const fInv = w("invitan") - 2;
  const fUni = w("unirse") - 2;
  const stampFrom = Math.max(0, fCar - 4);
  const stampLen = 70;
  const fInvPill = Math.max(fInv, stampFrom + stampLen - 4);
  const sh = useShake(stampFrom + 12, 8, 12);
  const shN = useShake(fNot, 8, 12);
  const X0 = 216;
  const COLW = 224;
  const tiles = [
    { slug: "nvidia", name: "NVIDIA", at: fAnu + 2 },
    { slug: "microsoft", name: "MICROSOFT", at: fAnu + 6 },
    { slug: "openai", name: "OPENAI", at: fAnu + 10, mono: true },
    { slug: "notion", name: "NOTION", at: fNot, hot: true },
  ];
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shN.x}px ${sh.y + shN.y}px`, scale: String(punch(frame, fps, stampFrom + 12, 0.03) * punch(frame, fps, fNot, 0.03)) }}>
      <UhdPhoto dir={IMG} name="puente" dur={dur} zoom={[1.05, 1.2]} par={[24, -22]} dim={0.46} tint={BLUE} />
      <Embers n={18} seed="agc" size={0.6} opacity={0.5} speed={0.6} palette={CYANS} />
      <AiImageNote top={192} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 232 }}>
        <Pill at={fLun} size={36} border={CYAN_L} glow={CYAN}>
          CARTA CONJUNTA · <span style={{ color: CYAN_L }}>LUNES 7 DIC.</span>
        </Pill>
      </div>
      {/* casillas de firmantes: 3 x 2 */}
      {tiles.map((t, i) => (
        <LogoTile key={t.slug} at={t.at} slug={t.slug} name={t.name} mono={t.mono} hot={t.hot} x={X0 + (i % 3) * COLW} y={322 + Math.floor(i / 3) * 140} />
      ))}
      <LogoTile at={fInv} name="" empty x={X0 + COLW} y={462} />
      <LogoTile at={fInv + 4} name="" empty x={X0 + 2 * COLW} y={462} />
      <PixelBurst at={fNot} x={X0 + 100} y={522} seed="agn" n={24} colors={["#FFFFFF", GOLD_L, GOLD, CYAN_L]} />
      {/* sello gta-fx traducido: «CONFIRMADO · Fuente: Bloomberg · Reuters · Carta conjunta · 7 dic. 2026» */}
      <GtaFx name="ia8-sello" from={stampFrom} durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))} style={{ translate: "0 -110px" }} />
      <Sparks at={stampFrom + 12} x={540} y={820} n={26} seed="ags" speed={22} colors={["#FFFFFF", CYAN_L, BLUE_L]} />
      {/* después del sello: «+ EMPRESAS» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", opacity: frame >= fInvPill ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fInvPill} r={300} color={CYAN_L} />
          <Slam at={fInvPill} from={2.6} dur={6} rotate={-5}>
            <MetalText text="+ EMPRESAS" size={140} top="#FFFFFF" mid={CYAN_L} bot={BLUE} shineAt={fInvPill + 8} glow={BLUE} />
          </Slam>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 960 }}>
        <Pill at={Math.max(fInvPill + 4, fUni - 6)} size={40}>
          INVITAN A MÁS EMPRESAS A UNIRSE
        </Pill>
      </div>
      <Shockwave at={fInvPill} x={540} y={840} color={CYAN_L} max={420} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LA IDEA — misión gta-fx «La idea · Contexto compartido»; documentos, plugins y habilidades vuelan del agente A al B
// =====================================================================
const ITEMS = [
  { key: "documentos", label: "DOCUMENTOS", Icon: DocIcon },
  { key: "plugins", label: "PLUGINS", Icon: PlugIcon },
  { key: "habilidades", label: "HABILIDADES", Icon: SkillIcon },
];

const Idea: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("idea", q, startMs);
  const fIdea = Math.max(0, w("idea") - 2);
  const fAge = w("agente") - 2;
  const fOtro = w("otro") - 2;
  const fxFrom = Math.max(0, fIdea - 4);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const sh = useShake(fOtro, 9, 14);
  const flyAt = ITEMS.map((it) => w(it.key) - 4);
  const CARD_TOP = 812;
  const AX = 70;
  const BX = 610;
  const CW = 400;
  const rowY = (k: number) => CARD_TOP + 92 + k * 66;
  const glowB = frame >= fOtro;
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fOtro, 0.03)) }}>
      <UhdPhoto dir={IMG} name="servidores" dur={dur} zoom={[1.05, 1.18]} par={[-24, 24]} dim={0.52} tint={BLUE} />
      <Embers n={16} seed="agi" size={0.55} opacity={0.45} speed={0.5} palette={BLUES} />
      <AiImageNote top={192} />
      <Bar active={2} />
      {/* misión gta-fx traducida: «La idea · Contexto compartido» → «Lleva tus documentos y plugins a otro agente» */}
      <GtaFx name="ia8-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 -30px" }} />
      {/* agentes A y B */}
      {[
        { x: AX, name: "AGENTE A", c: BLUE_L },
        { x: BX, name: "AGENTE B", c: glowB ? OK_GREEN : CYAN_L },
      ].map((a, i) => (
        <div
          key={a.name}
          style={{
            position: "absolute",
            left: a.x,
            top: CARD_TOP,
            width: CW,
            height: 300,
            borderRadius: 28,
            background: "rgba(3,12,30,0.86)",
            border: `4px solid ${a.c}`,
            boxShadow: `0 10px 0 ${C.ink}, 0 0 ${i === 1 && glowB ? 60 : 26}px ${a.c}`,
            opacity: frame >= 2 + i * 4 ? 1 : 0,
            scale: String(popSpring(frame, fps, 2 + i * 4)),
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 22px", fontFamily: FONT_HEAD, fontSize: 44, color: "#fff" }}>
            <AgentRing size={44} color={a.c} spin={frame * 4} />
            {a.name}
            {i === 1 && glowB ? (
              <div style={{ marginLeft: "auto", width: 50, height: 50, borderRadius: 25, background: OK_GREEN, display: "flex", alignItems: "center", justifyContent: "center", scale: String(popSpring(frame, fps, fOtro)) }}>
                <CheckIcon size={32} />
              </div>
            ) : null}
          </div>
        </div>
      ))}
      {/* fichas que vuelan de A a B en arco */}
      {ITEMS.map((it, k) => {
        const t0 = flyAt[k];
        const p = interpolate(frame, [t0, t0 + 14], [0, 1], { ...clamp, easing: Easing.bezier(0.45, 0, 0.2, 1) });
        const x = AX + 22 + (BX - AX) * p;
        const y = rowY(k) - Math.sin(p * Math.PI) * 170;
        const rot = Math.sin(p * Math.PI) * -8;
        const landed = p >= 1;
        return (
          <div
            key={it.key}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: CW - 44,
              height: 56,
              borderRadius: 14,
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "0 14px",
              background: landed ? "rgba(46,230,160,0.16)" : "rgba(255,255,255,0.1)",
              border: `3px solid ${landed ? OK_GREEN : "rgba(255,255,255,0.45)"}`,
              fontFamily: FONT_BODY,
              fontWeight: 900,
              fontSize: 28,
              color: "#fff",
              rotate: `${rot}deg`,
              scale: String(1 + Math.sin(p * Math.PI) * 0.18),
              boxShadow: p > 0 && !landed ? `0 0 30px ${CYAN}` : "none",
              opacity: frame >= 6 ? 1 : 0,
            }}
          >
            <it.Icon size={36} />
            {it.label}
            {landed ? (
              <div style={{ marginLeft: "auto" }}>
                <CheckIcon size={30} color={OK_GREEN} />
              </div>
            ) : null}
          </div>
        );
      })}
      {ITEMS.map((it, k) => (
        <PixelBurst key={it.key} at={flyAt[k] + 14} x={BX + CW / 2} y={rowY(k) + 28} seed={`agp${k}`} n={16} colors={["#FFFFFF", CYAN_L, OK_GREEN]} />
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1150 }}>
        <Pill at={fAge} size={38}>
          DE UN AGENTE <span style={{ color: CYAN_L }}>A OTRO</span>
        </Pill>
      </div>
      <Shockwave at={fOtro} x={BX + CW / 2} y={CARD_TOP + 150} color={OK_GREEN} max={360} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. LO ÚTIL — qué viaja y qué puede quedarse dentro: historial de chats y memorias con candado 3D
// =====================================================================
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("util", q, startMs);
  const fHis = w("historial") - 2;
  const fMem = w("memorias") - 2;
  const fQue = w("quedarse") - 2;
  const fDen = w("dentro") - 2;
  const fPla = w("plataforma") - 2;
  const sh = useShake(fQue, 9, 14);
  const L_ITEMS = [
    { label: "Documentos", Icon: DocIcon },
    { label: "Plugins", Icon: PlugIcon },
    { label: "Habilidades", Icon: SkillIcon },
  ];
  const R_ITEMS = [
    { label: "Historial de chats", Icon: ChatIcon, at: fHis },
    { label: "Memorias", Icon: BrainIcon, at: fMem },
  ];
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fQue, 0.04)) }}>
      <UhdPhoto dir={IMG} name="red" dur={dur} zoom={[1.15, 1.25]} par={[-24, 24]} dim={0.6} tint={BLUE} />
      <Embers n={14} seed="agu2" size={0.55} opacity={0.45} speed={0.5} palette={BLUES} />
      <AiImageNote top={192} />
      <Bar active={3} />
      {/* etiqueta «LO ÚTIL» (consejo de TikTok: detalles útiles) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* columna izquierda: lo que viaja */}
      <div style={{ position: "absolute", left: 50, top: 372, width: 470, height: 400, borderRadius: 26, background: "rgba(3,12,30,0.82)", border: `3px solid ${OK_GREEN}`, boxShadow: `0 10px 0 ${C.ink}`, padding: "18px 22px", opacity: frame >= 2 ? 1 : 0, scale: String(popSpring(frame, fps, 2)) }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 40, color: OK_GREEN, marginBottom: 14 }}>SE PUEDE LLEVAR</div>
        {L_ITEMS.map((it) => (
          <div key={it.label} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, color: "#fff" }}>
            <it.Icon size={40} />
            {it.label}
            <div style={{ marginLeft: "auto" }}>
              <CheckIcon size={30} color={OK_GREEN} />
            </div>
          </div>
        ))}
      </div>
      {/* columna derecha: lo que puede quedarse dentro de cada plataforma */}
      <div style={{ position: "absolute", left: 560, top: 372, width: 470, height: 400, borderRadius: 26, background: "rgba(3,12,30,0.82)", border: `3px solid ${frame >= fDen ? GOLD : BLUE_L}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 ${frame >= fDen ? 40 : 0}px ${GOLD}88`, padding: "18px 22px", opacity: frame >= fHis - 6 ? 1 : 0, scale: String(popSpring(frame, fps, fHis - 6)) }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 40, color: frame >= fDen ? GOLD_L : BLUE_L, marginBottom: 14 }}>PUEDE QUEDARSE</div>
        {R_ITEMS.map((it) => (
          <div key={it.label} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, color: "#fff", opacity: frame >= it.at ? 1 : 0, scale: String(popSpring(frame, fps, it.at)) }}>
            <it.Icon size={40} />
            {it.label}
          </div>
        ))}
      </div>
      {/* candado 3D: se queda dentro */}
      <Stage3D left={660} top={560} width={270} height={230} fov={30} camera={[0, 0, 10]} fade={0} accent={GOLD} light={GOLD_L}>
        <Hero3D at={fDen} spin={0} sway={0.35} float={0.04} turn={-1.8} scale={1.05}>
          <Padlock3D at={fDen} color={GOLD} accent={BLUE_L} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 0, right: 0, top: 820, display: "flex", justifyContent: "center", opacity: frame >= fQue ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fQue} r={300} color={GOLD_L} />
          <Slam at={fQue} from={2.6} dur={6} rotate={-5}>
            <MetalText text="PUEDEN QUEDARSE DENTRO" size={78} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fQue + 8} glow={GOLD} />
          </Slam>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 960 }}>
        <Pill at={fPla} size={38}>
          DE CADA PLATAFORMA
        </Pill>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1100 }}>
        <Pill at={fPla + 10} size={30} bg={C.yellow} color={C.ink} border={C.ink} glow={GOLD}>
          <CheckIcon size={30} /> CONSEJO: TEN COPIA DE TUS DOCUMENTOS CLAVE
        </Pill>
      </div>
      <Shockwave at={fDen} x={795} y={675} color={GOLD_L} max={300} />
      <Sparks at={fQue} x={540} y={880} n={30} seed="agq" speed={26} colors={["#FFFFFF", GOLD_L, GOLD, CYAN_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. MI OPINIÓN — me gusta la idea, pero de momento solo es una carta: quiero verlo funcionando
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("opinion", q, startMs);
  const fGus = w("gusta") - 2;
  const fMom = w("momento") - 2;
  const fCar = w("carta") - 2;
  const fQui = w("quiero") - 2;
  const fFun = w("funcionando") - 2;
  const sh = useShake(fCar, 10, 16);
  const open = interpolate(frame, [fMom, fMom + 12], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const spin = (frame - fQui) * 9;
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fCar, 0.05)) }}>
      <AbsoluteFill style={{ filter: "blur(4px)", scale: "1.06" }}>
        <UhdPhoto dir={IMG} name="puente" dur={dur} zoom={[1.25, 1.35]} par={[0, 0]} dim={0.56} tint={BLUE} />
      </AbsoluteFill>
      <AiImageNote top={192} />
      <Bar active={4} />
      {/* tarjeta «MI OPINIÓN» (consejo de TikTok: da tu opinión sincera) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_HEAD, fontSize: 62, color: "#fff", background: BLUE, padding: "0 32px 4px 14px", borderRadius: 16, rotate: "2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 44px ${BLUE}` }}>
          <div style={{ width: 70, height: 70, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CommentBubble w={64} />
          </div>
          MI OPINIÓN
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 356, display: "flex", justifyContent: "center", alignItems: "center", gap: 18 }}>
        <MaskLine delay={fGus - 2} size={80} shadow={C.ink}>
          Me gusta la idea…
        </MaskLine>
        <div style={{ opacity: frame >= fGus ? 1 : 0, scale: String(popSpring(frame, fps, fGus)), rotate: `${Math.sin(frame / 6) * 6}deg` }}>
          <ThumbIcon size={84} />
        </div>
      </div>
      {/* la carta: un sobre que se abre */}
      <div style={{ position: "absolute", left: 540 - 250, top: 500, width: 500, height: 330, opacity: frame >= fMom - 4 ? 1 : 0, scale: String(popSpring(frame, fps, fMom - 4)), rotate: "-4deg" }}>
        <svg width={500} height={330} viewBox="0 0 500 330" style={{ overflow: "visible" }}>
          <rect x={10} y={90} width={480} height={230} rx={18} fill="#E9F2FF" stroke={C.ink} strokeWidth={6} />
          {/* hoja que sube */}
          <g transform={`translate(0 ${-100 * open})`}>
            <rect x={60} y={70} width={380} height={230} rx={10} fill="#fff" stroke={C.ink} strokeWidth={5} />
            <rect x={90} y={100} width={200} height={20} rx={6} fill={BLUE} />
            {[140, 170, 200, 230].map((y, i) => (
              <rect key={y} x={90} y={y} width={i === 3 ? 160 : 320} height={12} rx={6} fill="#C9D6EA" />
            ))}
          </g>
          <path d="M 10 110 L 250 250 L 490 110 V 320 H 10 Z" fill="#D6E6FF" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <path d={`M 10 100 L 250 ${100 - 120 * (1 - open)} L 490 100`} fill="#C3DAFF" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 838, display: "flex", justifyContent: "center", opacity: frame >= fCar ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fCar} r={320} color={GOLD_L} />
          <Slam at={fCar} from={2.4} dur={6} rotate={-5}>
            <MetalText text="SOLO ES UNA CARTA" size={104} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fCar + 8} glow={GOLD} />
          </Slam>
        </div>
      </div>
      {/* «quiero verlo funcionando»: botón de play con anillo de carga */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1010, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, opacity: frame >= fQui ? 1 : 0, scale: String(popSpring(frame, fps, fQui)) }}>
        <svg width={86} height={86} viewBox="0 0 86 86" style={{ flex: "none" }}>
          <circle cx={43} cy={43} r={36} fill="rgba(3,12,30,0.9)" stroke="rgba(255,255,255,0.25)" strokeWidth={8} />
          <circle cx={43} cy={43} r={36} fill="none" stroke={CYAN} strokeWidth={8} strokeDasharray="60 167" strokeLinecap="round" transform={`rotate(${spin} 43 43)`} />
          <path d="M 35 28 L 60 43 L 35 58 Z" fill="#fff" />
        </svg>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: "#fff", background: "rgba(3,12,30,0.88)", border: `3px solid ${CYAN_L}`, padding: "10px 26px", borderRadius: 999, boxShadow: `0 0 30px ${CYAN}88` }}>
          QUIERO VERLO <span style={{ color: frame >= fFun ? CYAN_L : "#fff" }}>FUNCIONANDO</span>
        </div>
      </div>
      <Shockwave at={fCar} x={540} y={900} color={GOLD_L} max={480} />
      <Sparks at={fCar} x={540} y={900} n={32} seed="ago" speed={26} colors={["#FFFFFF", GOLD_L, GOLD, CYAN_L]} />
      <Sparks at={fFun} x={540} y={1050} n={22} seed="agf" speed={20} colors={["#FFFFFF", CYAN_L, BLUE_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. CIERRE — ¿Cambiarías de asistente si pudieras llevarte tus cosas? maleta con tus fichas + toque en SÍ/NO
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fLle = w("llevarte") - 2;
  const fCos = w("cosas") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const fTap = fCos + 12;
  const tx = lerp(frame, fCos - 2, fTap - 2, 960, 300, EASE_MOVE);
  const ty = lerp(frame, fCos - 2, fTap - 2, 1250, 1000, EASE_MOVE);
  const press = interpolate(frame, [fTap - 2, fTap, fTap + 3, fTap + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="red" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.5} tint={BLUE} />
      <Embers n={16} seed="agz" size={0.55} opacity={0.45} speed={0.5} palette={CYANS} />
      <AiImageNote top={192} />
      <Bar active={5} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center" }}>
        <MaskLine delay={0} size={78} shadow={C.ink}>
          ¿Cambiarías de asistente
        </MaskLine>
        <MaskLine delay={fLle - 10} size={78} color={CYAN_L} shadow={C.ink}>
          si pudieras llevarte
        </MaskLine>
        <MaskLine delay={fLle - 4} size={78} color={CYAN_L} shadow={C.ink}>
          tus cosas?
        </MaskLine>
      </div>
      {/* maleta con tus fichas */}
      <div style={{ position: "absolute", left: 540 - 190, top: 548, width: 380, height: 360, opacity: frame >= 4 ? 1 : 0, scale: String(popSpring(frame, fps, 4)) }}>
        <svg width={380} height={360} viewBox="0 0 380 360" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <path d="M 140 110 V 70 Q 140 50 160 50 H 220 Q 240 50 240 70 V 110" fill="none" stroke={C.ink} strokeWidth={14} />
          <path d="M 140 110 V 70 Q 140 50 160 50 H 220 Q 240 50 240 70 V 110" fill="none" stroke="#9FB4D8" strokeWidth={8} />
          <rect x={20} y={110} width={340} height={230} rx={28} fill={BLUE} stroke={C.ink} strokeWidth={7} />
          <rect x={20} y={180} width={340} height={14} fill="#06306b" />
          <rect x={170} y={168} width={40} height={38} rx={6} fill={GOLD} stroke={C.ink} strokeWidth={4} />
        </svg>
        {ITEMS.map((it, k) => {
          const t0 = fLle + k * 5;
          const p = interpolate(frame, [t0, t0 + 10], [0, 1], { ...clamp, easing: Easing.bezier(0.5, 0, 0.75, 0) });
          if (frame < t0) return null;
          return (
            <div key={it.key} style={{ position: "absolute", left: 70 + k * 90, top: -140 + p * 250, opacity: interpolate(p, [0.85, 1], [1, 0], clamp), rotate: `${(k - 1) * 14}deg` }}>
              <it.Icon size={84} />
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 915, display: "flex", gap: 30, justifyContent: "center" }}>
        {[
          { t: "SÍ", c: OK_GREEN },
          { t: "NO", c: RED },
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
              color: i === 0 ? C.ink : "#fff",
              fontFamily: FONT_HEAD,
              fontSize: 96,
              lineHeight: "160px",
              textAlign: "center",
              scale: String(popSpring(frame, fps, 6 + i * 4) * (i === 0 ? press : 1 + 0.03 * Math.sin((frame + 10) / 5))),
              boxShadow: `0 10px 0 ${C.ink}, 0 0 ${i === 0 && frame >= fTap ? 70 : 36}px ${b.c}`,
            }}
          >
            {b.t}
            {i === 0 && frame >= fTap ? (
              <div style={{ position: "absolute", right: -18, top: -18, width: 66, height: 66, borderRadius: 33, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", scale: String(popSpring(frame, fps, fTap)), boxShadow: `0 4px 0 ${C.ink}` }}>
                <CheckIcon size={40} color={OK_GREEN} />
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <Shockwave at={fTap} x={300} y={995} color={OK_GREEN} max={300} width={20} />
      <Sparks at={fTap} x={300} y={995} n={22} seed="agt" speed={20} dur={16} colors={["#FFFFFF", OK_GREEN, CYAN_L]} />
      {frame >= fCos - 2 && frame < fTap + 16 ? <Tap x={tx} y={ty} down={frame >= fTap - 2 && frame < fTap + 4} opacity={interpolate(frame, [fTap + 8, fTap + 16], [1, 0], clamp)} /> : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1112, display: "flex", justifyContent: "center" }}>
        <Slam at={fTe} from={2.4} dur={5} rotate={-8}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 76, lineHeight: 1.15, color: "#fff", background: BLUE, padding: "0 30px 4px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${BLUE}` }}>
            TE LEO EN COMENTARIOS
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 930, top: 1100, scale: String(frame >= fCom - 2 ? popSpring(frame, fps, fCom - 2) : 0), rotate: `${Math.sin(frame / 5) * 5}deg` }}>
        <CommentBubble w={130} />
      </div>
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
      <div style={{ position: "absolute", left: 50, right: 50, top: 1226, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 19, lineHeight: 1.3, color: "#fff", opacity: lerp(frame, 10, 20, 0, 0.8) }}>
        Fuentes: Bloomberg y Reuters (7 dic.) · carta conjunta en interoperable-context.org
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
const TH_TOP = 600;
const TH_H = 620;

export const Thumbnail: React.FC = () => {
  const core = toPx([0, 0, 0], TH_TOP, TH_H);
  const pts = [toPx(P_NV, TH_TOP, TH_H), toPx(P_MS, TH_TOP, TH_H), toPx(P_OA, TH_TOP, TH_H)];
  return (
    <AbsoluteFill style={{ background: "#020814" }}>
      <UhdPhoto dir={IMG} name="red" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.34} tint={BLUE} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
        <div style={{ marginTop: 22 }}>
          <MetalText text="SE UNEN" size={190} top="#FFFFFF" mid={BLUE_L} bot={BLUE} shineAt={-100} glow={BLUE} />
        </div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {pts.map((p, i) => (
          <g key={i}>
            <line x1={p.x} y1={p.y} x2={core.x} y2={core.y} stroke={CYAN} strokeWidth={24} strokeLinecap="round" opacity={0.2} />
            <line x1={p.x} y1={p.y} x2={core.x} y2={core.y} stroke={CYAN} strokeWidth={10} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 12px ${CYAN})` }} />
            <line x1={p.x} y1={p.y} x2={core.x} y2={core.y} stroke="#fff" strokeWidth={4} strokeLinecap="round" />
          </g>
        ))}
      </svg>
      <Stage3D top={TH_TOP} height={TH_H} fov={30} camera={ST_CAM} fade={0} accent={BLUE} light={CYAN_L}>
        <Hero3D at={-60} spin={0} float={0} rotation={[0.1, -0.4, 0]}>
          <NeuralCore3D at={-60} accent={BLUE} light={CYAN_L} radius={0.82} />
        </Hero3D>
        <Hero3D at={-60} position={P_NV} spin={0} float={0} rotation={[0.05, 0.35, 0]}>
          <Logo3D slug="nvidia" size={1.6} />
        </Hero3D>
        <Hero3D at={-60} position={P_MS} spin={0} float={0} rotation={[0.05, -0.35, 0]}>
          <Logo3D slug="microsoft" size={1.35} />
        </Hero3D>
        <Hero3D at={-60} position={P_OA} spin={0} float={0} rotation={[0.05, 0.2, 0]}>
          <Logo3D slug="openai" size={1.45} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1250, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 118, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 44px 4px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)`, whiteSpace: "nowrap" }}>
          AGENTES DE IA
        </div>
        <div style={{ display: "inline-block", fontFamily: FONT_HEAD, fontSize: 60, color: "#fff", background: BLUE, padding: "4px 34px 8px", borderRadius: 20, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${BLUE}` }}>
          QUE TRABAJAN JUNTOS
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", opacity: 0.8 }}>
        NOTICIA IA · EN MENOS DE 1 MINUTO
      </div>
      <AiImageNote top={1662} text="IMAGEN DE FONDO GENERADA CON IA" />
    </AbsoluteFill>
  );
};

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, Enter: glitchIn, overlap: TEAR, sfx: null },
  { key: "carta", firstSeg: "carta", C: Carta, Enter: scanIn, overlap: TEAR, sfx: null },
  { key: "idea", firstSeg: "idea", C: Idea, Enter: glitchIn, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: glitchOut, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: glitchIn, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: glitchOut, overlap: TEAR, sfx: null },
];

const CUT_SFX: Record<string, string> = { lema: TRANS_SFX.glitch, carta: TRANS_SFX.scan, idea: TRANS_SFX.glitch, util: TRANS_SFX.glitch, opinion: TRANS_SFX.glitch, cierre: TRANS_SFX.glitch };

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  return (
    <>
      {/* gancho: glitch + golpe, los tres logos, «se unen» y «trabajan juntos» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.glitch} volume={0.42} />
      <Sfx at={Math.max(1, at("hook", "nvidia"))} src="pop" volume={0.3} />
      <Sfx at={at("hook", "microsoft") - 2} src="pop" volume={0.3} />
      <Sfx at={at("hook", "openai") - 2} src="pop" volume={0.3} />
      <Sfx at={at("hook", "unen") - 6} src="riser" volume={0.2} />
      <Sfx at={at("hook", "unen") - 2} src="impact" volume={0.42} />
      <Sfx at={at("hook", "agentes") - 2} src="blip" volume={0.26} />
      <Sfx at={at("hook", "juntos") - 2} src="ding" volume={0.3} />
      {/* corte en cada cambio de escena: glitch o escáner */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={at("carta", "lunes") - 2} src="pop" volume={0.28} />
      <Sfx at={at("carta", "carta") + 6} src="stamp" volume={0.42} />
      <Sfx at={at("carta", "notion") - 2} src="impact" volume={0.34} />
      <Sfx at={at("carta", "invitan") - 2} src="blip" volume={0.3} />
      <Sfx at={at("idea", "idea") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("idea", "documentos") - 4} src="whoosh" volume={0.26} />
      <Sfx at={at("idea", "plugins") - 4} src="whoosh" volume={0.26} />
      <Sfx at={at("idea", "habilidades") - 4} src="whoosh" volume={0.26} />
      <Sfx at={at("idea", "otro") - 2} src="ding" volume={0.3} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "historial") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "memorias") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "quedarse") - 2} src="impact" volume={0.36} />
      <Sfx at={at("util", "dentro") - 2} src="stamp" volume={0.32} />
      <Sfx at={at("util", "plataforma") + 8} src="ding" volume={0.26} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "gusta") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "momento") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("opinion", "carta") - 2} src="impact" volume={0.4} />
      <Sfx at={at("opinion", "quiero") - 2} src="blip" volume={0.3} />
      <Sfx at={at("cierre", "llevarte") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("cierre", "cosas") + 10} src="pop" volume={0.38} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
