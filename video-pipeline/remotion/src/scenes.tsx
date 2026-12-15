/**
 * HISTORIA: «Google renueva su agente de Gemini: ahora llama a negocios, vigila precios y compra por ti» (IA · 15 dic 2026;
 * anuncio del 14 dic).
 * - El 14 de diciembre Google lanzó el nuevo agente de Gemini, en una pestaña propia de la app: compra productos (con Google
 *   Pay), llama a negocios para pedir precio, comprobar existencias o reservar, vigila precios y gestiona agenda y correo.
 *   Es gratis y llega a EE. UU., Canadá, Australia y Corea del Sur; las compras y las llamadas, solo en EE. UU. al principio;
 *   más países a principios de 2027. En la demo, Josh Woodward hizo que llamara a la vez a cinco tiendas de neumáticos para
 *   pedir precio; se puede poner un límite de gasto (blog de Google, CNBC, TechCrunch, 9to5Google y Android Authority,
 *   14 dic. 2026).
 * - Detalle útil: es gratis, pero solo en EE. UU., Canadá, Australia y Corea del Sur; a España aún no llega.
 * - Opinión del canal, dicha como opinión: «que llame por ti es genial, pero ponle siempre un límite de gasto».
 *
 * Estilo v2 tematizado (software y agentes → cortes «glitch» en azul Google) y «publicación útil» (README): fotos UHD
 * generadas con IA en local (./img.sh: paisaje digital, tienda de neumáticos y móvil con bolsa de la compra; parallax 2.5D);
 * 3D (models3d.tsx): logo real de Google que se convierte en la estrella de Gemini en el gancho, núcleo neuronal con la
 * estrella de Gemini que llama a cinco tiendas a la vez, monedas que se apilan hasta el aro del límite de gasto en la opinión
 * y logo de Gemini en el cierre; fichas de países con «ESPAÑA: AÚN NO», tarjeta «MI OPINIÓN», toque en SÍ y en NO (sin
 * elegir) y dos efectos gta-fx en español (sello «CONFIRMADO · Google · blog de Google · 14 dic. 2026» y misión «Lo útil ·
 * Gratis en 4 países» → «A España, aún no llega»).
 * Logos reales: node src/tools/logos.mjs gemini google googlepay
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Coins3D, Glow3D, Hero3D, Logo3D, NeuralCore3D, project3D, Stage3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, makeEnter, TargetMark, TRANS_SFX } from "./transitions";

const IMG = "2026-12-15-ia"; // fotos de ./img.sh stories/2026-12-15-ia (prompts en script.json → "imagenes")

const DATE = "15 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="NOTICIA IA" date={DATE} />;
const BLUE = "#4285F4"; // azul Google
const BLUE_L = "#8AB4F8";
const VIOLET = "#9B72F2"; // degradado de Gemini
const VIOLET_L = "#C9B2FF";
const YES = "#34A853"; // verde Google
const YES_L = "#9BE7A9";
const NO = "#EA4335"; // rojo Google
const NO_L = "#F6A39B";
const GOLD = "#FBBC04"; // amarillo Google
const GOLD_L = "#FDE293";
const BLUES: [string, string, string] = ["#FFFFFF", BLUE_L, BLUE];
const GEMINI = "#3186FF"; // la estrella de Gemini en 3D, de un solo color (Logo3D no pinta su degradado de varios colores)
const GEM_GRAD = `linear-gradient(90deg, ${BLUE} 0%, ${VIOLET} 100%)`;

// transiciones del tema: «glitch» (software y agentes de IA) en azul Google
const Open = makeEnter("glitch", 1, BLUE, BLUE_L, -3);
const glitchIn = makeEnter("glitch", 1, BLUE, BLUE_L);
const glitchOut = makeEnter("glitch", -1, BLUE, BLUE_L);

const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(6,12,30,0.88)",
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
const PinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={14} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} />
    <circle cx={16.5} cy={10.5} r={3} fill="#fff" opacity={0.8} />
    <path d="M 20 24 L 20 38" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

/** Teléfono (auricular): «llama a negocios». */
const PhoneIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none", overflow: "visible" }}>
    <path
      d="M 9 5 L 15 5 L 18 13 L 14 16 C 16 21 19 24 24 26 L 27 22 L 35 25 L 35 31 C 35 33 33 35 31 35 C 18 34 6 22 5 9 C 5 7 7 5 9 5 Z"
      fill={color}
      stroke={C.ink}
      strokeWidth={2.6}
      strokeLinejoin="round"
    />
  </svg>
);

/** Etiqueta de precio con una gráfica que baja: «vigila precios». */
const TagIcon: React.FC<{ size: number; color?: string; draw?: number }> = ({ size, color = "#fff", draw = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none", overflow: "visible" }}>
    <path d="M 4 8 Q 4 4 8 4 L 20 4 L 37 21 Q 39 23 37 25 L 25 37 Q 23 39 21 37 L 4 20 Z" fill={color} stroke={C.ink} strokeWidth={2.6} strokeLinejoin="round" />
    <circle cx={11} cy={11} r={3} fill={C.ink} />
    <path d="M 13 21 L 18 24 L 22 21 L 29 28" fill="none" stroke={YES} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={30} strokeDashoffset={30 * (1 - draw)} />
  </svg>
);

/** Carrito: «compra por ti». */
const CartIcon: React.FC<{ size: number; color?: string; fill?: string }> = ({ size, color = "#fff", fill = GOLD }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none", overflow: "visible" }}>
    <path d="M 2 6 H 8 L 12 26 H 32 L 36 11 H 10" fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
    <path d="M 2 6 H 8 L 12 26 H 32 L 36 11 H 10" fill="none" stroke={color} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
    <path d="M 12 14 H 33 L 31 22 H 13.5 Z" fill={fill} stroke={C.ink} strokeWidth={2} strokeLinejoin="round" />
    <circle cx={14} cy={33} r={3.6} fill={color} stroke={C.ink} strokeWidth={2.4} />
    <circle cx={30} cy={33} r={3.6} fill={color} stroke={C.ink} strokeWidth={2.4} />
  </svg>
);

/** Neumático (ilustración): las tiendas de la demo. */
const TireIcon: React.FC<{ size: number; spin?: number }> = ({ size, spin = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ flex: "none", overflow: "visible" }}>
    <g transform={`rotate(${spin} 50 50)`}>
      <circle cx={50} cy={50} r={46} fill="#16181d" stroke={C.ink} strokeWidth={4} />
      {Array.from({ length: 16 }, (_, i) => (
        <rect key={i} x={47} y={4} width={6} height={10} rx={2} fill="#3a3f4b" transform={`rotate(${i * 22.5} 50 50)`} />
      ))}
      <circle cx={50} cy={50} r={27} fill="#c9cfdb" stroke="#5b6372" strokeWidth={3} />
      {Array.from({ length: 5 }, (_, i) => (
        <rect key={i} x={47} y={27} width={6} height={20} rx={3} fill="#8b93a7" transform={`rotate(${i * 72} 50 50)`} />
      ))}
      <circle cx={50} cy={50} r={8} fill="#5b6372" stroke="#2a2f3a" strokeWidth={2} />
    </g>
  </svg>
);

const CheckIcon: React.FC<{ size: number; color?: string }> = ({ size, color = YES }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <circle cx={20} cy={20} r={18} fill={color} stroke={C.ink} strokeWidth={3} />
    <path d="M 11 21 L 17.5 27 L 29.5 14" fill="none" stroke="#fff" strokeWidth={4.6} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const LockIcon: React.FC<{ size: number; color?: string }> = ({ size, color = GOLD_L }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <path d="M 12 18 V 13 Q 12 5 20 5 Q 28 5 28 13 V 18" fill="none" stroke={C.ink} strokeWidth={7} />
    <path d="M 12 18 V 13 Q 12 5 20 5 Q 28 5 28 13 V 18" fill="none" stroke="#d8dde8" strokeWidth={3.6} />
    <rect x={7} y={17} width={26} height={19} rx={4} fill={color} stroke={C.ink} strokeWidth={2.8} />
    <circle cx={20} cy={25} r={2.6} fill={C.ink} />
    <path d="M 20 26 V 31" stroke={C.ink} strokeWidth={2.6} strokeLinecap="round" />
  </svg>
);

// cursor de toque (círculo blanco)
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <div style={{ position: "absolute", left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: 38, background: "rgba(255,255,255,0.28)", border: "6px solid #fff", boxShadow: `0 0 0 4px ${C.ink}`, scale: String(down ? 0.8 : 1), opacity }} />
);

/** Ondas que salen de un punto (llamada en curso). */
const RingWaves: React.FC<{ at: number; x: number; y: number; color: string; every?: number; max?: number; until?: number }> = ({ at, x, y, color, every = 14, max = 90, until = 99999 }) => {
  const frame = useCurrentFrame();
  if (frame < at || frame > until) return null;
  return (
    <>
      {[0, 1, 2].map((k) => {
        const t = (frame - at + k * Math.round(every / 3)) % every;
        const p = t / every;
        return <div key={k} style={{ position: "absolute", left: x - max * p, top: y - max * p, width: 2 * max * p, height: 2 * max * p, borderRadius: "50%", border: `4px solid ${color}`, opacity: (1 - p) * 0.8 }} />;
      })}
    </>
  );
};

// =====================================================================
// 1. GANCHO — se abre con el glitch azul: «GOOGLE» cae con su logo en 3D, que en «Gemini» se convierte en la estrella de
//    Gemini; «SU AGENTE DE GEMINI» con «RENOVADO»; y las tres cosas que hace: llama, vigila precios, compra por ti
// =====================================================================
const HookLogos: React.FC<{ fGem: number }> = ({ fGem }) => {
  const frame = useCurrentFrame();
  const swap = interpolate(frame, [fGem - 6, fGem - 1], [0, 1], { ...clamp, easing: EASE_MOVE });
  return (
    <>
      <Hero3D at={-4} spin={0} sway={0.45} float={0.05} turn={-1.6} scale={Math.max(0.0001, 1 - swap)}>
        <Logo3D slug="google" size={2.7} />
      </Hero3D>
      {frame >= fGem - 4 ? (
        <Hero3D at={fGem - 4} spin={0} sway={0.4} float={0.05} turn={-2.4}>
          <Logo3D slug="gemini" size={2.9} color={GEMINI} />
          <Glow3D color={VIOLET} size={6} position={[0, 0, -0.8]} opacity={0.55} />
        </Hero3D>
      ) : null}
    </>
  );
};

const ACTIONS = [
  { key: "llama", t: "LLAMA", sub: "A NEGOCIOS", c: YES, cl: YES_L },
  { key: "vigila", t: "VIGILA", sub: "PRECIOS", c: BLUE, cl: BLUE_L },
  { key: "compra", t: "COMPRA", sub: "POR TI", c: GOLD, cl: GOLD_L },
];

const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fGoo = Math.max(0, w("google") - 2);
  const fAge = w("agente") - 2;
  const fGem = w("gemini") - 2;
  const fAct = [w("llama") - 2, w("vigila") - 2, w("compra") - 2];
  const fTi = w("ti") - 2;
  const shA = useShake(fAge + 2, 9, 14);
  const shB = useShake(fAct[2] + 2, 8, 12);
  const z = punch(frame, fps, fAge + 2, 0.04) * punch(frame, fps, fGem, 0.035) * punch(frame, fps, fAct[2] + 2, 0.03);
  const STAGE_TOP = 360;
  return (
    <AbsoluteFill style={{ background: "#030716" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="red" dur={dur} zoom={[1.08, 1.22]} par={[-30, 28]} dim={0.5} tint={BLUE} />
          <Embers n={30} seed="gah" size={0.8} opacity={0.6} speed={0.9} palette={BLUES} />
          <Glint at={fGem + 2} color={VIOLET_L} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* «GOOGLE» cae desde el primer fotograma */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 220, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <MetalText text="GOOGLE" size={150} top="#FFFFFF" mid={BLUE_L} bot={BLUE} shineAt={fGoo + 4} glow={BLUE} />
          </Slam>
        </div>
        {/* logo real de Google en 3D → estrella de Gemini */}
        <Stage3D top={STAGE_TOP} height={520} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={VIOLET_L}>
          <HookLogos fGem={fGem} />
        </Stage3D>
        <Shockwave at={fGoo + 2} x={540} y={STAGE_TOP + 260} color={BLUE_L} max={340} width={16} />
        <Shockwave at={fGem} x={540} y={STAGE_TOP + 260} color={VIOLET_L} max={520} />
        <Sparks at={fGem} x={540} y={STAGE_TOP + 260} n={30} seed="gas" speed={26} colors={["#FFFFFF", BLUE_L, VIOLET_L, GOLD_L]} />
        {/* «SU AGENTE DE GEMINI» + «RENOVADO» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 884, display: "flex", justifyContent: "center", opacity: frame >= fAge ? 1 : 0 }}>
          <div style={{ position: "relative" }}>
            <Starburst at={fGem} r={300} color={VIOLET_L} />
            <Slam at={fAge} from={2.6} dur={5} rotate={-6}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 96, lineHeight: 1.12, color: "#fff", background: GEM_GRAD, padding: "0 40px 6px", borderRadius: 22, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px ${VIOLET}99`, whiteSpace: "nowrap" }}>
                SU AGENTE DE <span style={{ color: frame >= fGem ? "#FFFFFF" : "rgba(255,255,255,0.35)" }}>GEMINI</span>
              </div>
            </Slam>
            <div style={{ position: "absolute", right: -26, top: -46, opacity: frame >= fAge + 6 ? 1 : 0, scale: String(popSpring(frame, fps, fAge + 6)), rotate: "8deg" }}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 40, lineHeight: 1.15, color: C.ink, background: GOLD, padding: "2px 16px 0", borderRadius: 10, boxShadow: `0 5px 0 ${C.ink}` }}>RENOVADO</div>
            </div>
          </div>
        </div>
        {/* lo que hace: llama, vigila precios y compra por ti */}
        <div style={{ position: "absolute", left: 40, right: 40, top: 1062, display: "flex", justifyContent: "center", gap: 22 }}>
          {ACTIONS.map((a, i) => {
            const at = fAct[i];
            const ring = i === 0 && frame >= at ? Math.sin((frame - at) * 1.6) * 7 * interpolate(frame, [at, at + 24], [1, 0.3], clamp) : 0;
            const roll = i === 2 ? interpolate(frame, [at - 2, at + 8], [-90, 0], { ...clamp, easing: EASE_MOVE }) : 0;
            return (
              <div key={a.key} style={{ width: 312, height: 180, borderRadius: 26, background: "rgba(6,12,30,0.9)", border: `4px solid ${a.c}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 ${frame >= at && frame < at + 10 ? 60 : 30}px ${a.c}aa`, display: "flex", alignItems: "center", gap: 14, padding: "0 18px", opacity: frame >= at ? 1 : 0, scale: String(popSpring(frame, fps, at)) }}>
                <div style={{ rotate: `${ring}deg`, translate: `${roll}px 0`, filter: `drop-shadow(0 0 12px ${a.c})` }}>
                  {i === 0 ? <PhoneIcon size={84} color={a.cl} /> : i === 1 ? <TagIcon size={84} color={a.cl} draw={interpolate(frame, [at + 4, at + 16], [0, 1], clamp)} /> : <CartIcon size={88} color="#fff" fill={a.c} />}
                </div>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <div style={{ fontFamily: FONT_HEAD, fontSize: 56, lineHeight: 1, color: "#fff" }}>{a.t}</div>
                  <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 26, color: a.cl, marginTop: 6, whiteSpace: "nowrap" }}>{a.sub}</div>
                </div>
              </div>
            );
          })}
        </div>
        <Shockwave at={fAct[0]} x={196} y={1152} color={YES_L} max={200} width={14} />
        <Shockwave at={fAct[1]} x={540} y={1152} color={BLUE_L} max={200} width={14} />
        <Shockwave at={fAct[2] + 2} x={884} y={1152} color={GOLD_L} max={260} width={16} />
        <Sparks at={fTi} x={884} y={1152} n={20} seed="gac" speed={20} colors={["#FFFFFF", GOLD_L, BLUE_L]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="14 DIC 2026" />
      </div>
      <WhiteFlash at={fGem} peak={0.25} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro azul sobre el móvil desenfocado)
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
        <UhdPhoto dir={IMG} name="movil" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={BLUE} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#050B1E" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#14244a" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={BLUE} strokeWidth="34" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${BLUE})` }} />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          {[5, 4, 3, 2, 1].map((k) => (
            <line key={k} x1="280" y1="280" x2="280" y2="112" stroke={BLUE_L} strokeWidth="10" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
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
          <div style={{ marginTop: 12, fontFamily: FONT_HEAD, fontSize: 118, color: "#fff", background: BLUE, padding: "0 30px 10px", rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 60px ${BLUE}` }}>MENOS DE 1 MINUTO</div>
        </Slam>
      </div>
      <CircleMark at={fMenos + 2} w={530} h={248} color={GOLD_L} width={10} style={{ left: 528, top: 1036 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. LA DEMO — sello gta-fx «CONFIRMADO · Google · blog de Google · 14 dic. 2026»; el agente (núcleo neuronal con la
//    estrella de Gemini, en 3D) llama a cinco tiendas de neumáticos A LA VEZ y cada una le da precio
// =====================================================================
const SHOP_X = [132, 336, 540, 744, 948];
const SHOP_TOP = 330;
const SHOP_H = 186;
const CORE: [number, number] = [540, 700];

const Agent3D: React.FC<{ at: number; fVez: number }> = ({ at, fVez }) => (
  <>
    <Hero3D at={at} spin={0.012} float={0.04} turn={-1.2}>
      <NeuralCore3D at={at} accent={BLUE} light={VIOLET_L} radius={1.35} />
    </Hero3D>
    <Hero3D at={at + 4} spin={0} sway={0.5} float={0.04} turn={-2} position={[0, 0, 1.7]} flips={[fVez]}>
      <Logo3D slug="gemini" size={1.25} color={GEMINI} />
    </Hero3D>
  </>
);

const Demo: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("demo", q, startMs);
  const fLla = Math.max(0, w("llamo") - 2);
  const fCin = w("5") - 2;
  const fNeu = w("neumaticos") - 2;
  const fVez = w("vez") - 2;
  const fPre = w("precio") - 2;
  const stampFrom = 2;
  const stampLen = Math.min(76, Math.max(50, fVez - 6 - stampFrom));
  const sh = useShake(fVez + 2, 10, 14);
  const ringing = frame >= fVez && frame < fPre + 4;
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fVez + 2, 0.04)) }}>
      <UhdPhoto dir={IMG} name="taller" dur={dur} zoom={[1.05, 1.2]} par={[24, -22]} dim={0.55} tint={BLUE} />
      <Embers n={16} seed="gad" size={0.6} opacity={0.5} speed={0.6} palette={BLUES} />
      <AiImageNote top={192} />
      <Bar active={1} />
      {/* «EN LA DEMO DE GOOGLE» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
        <Pill at={0} size={34} border={VIOLET_L} glow={VIOLET}>
          ▶ EN LA DEMO DE GOOGLE
        </Pill>
      </div>
      {/* líneas de llamada del agente a cada tienda */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {SHOP_X.map((x, i) => {
          const at = fCin + i * 3;
          const k = interpolate(frame, [at, at + 6], [0, 1], { ...clamp, easing: EASE_MOVE });
          const x1 = CORE[0];
          const y1 = CORE[1] - 60;
          const x2 = x;
          const y2 = SHOP_TOP + SHOP_H + 6;
          const len = Math.hypot(x2 - x1, y2 - y1);
          const flash = frame >= fVez && frame < fVez + 8;
          return (
            <g key={i}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.ink} strokeWidth={12} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - k)} opacity={0.6} />
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={flash ? "#FFFFFF" : ringing ? YES_L : BLUE_L} strokeWidth={flash ? 8 : 5} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - k)} style={{ filter: `drop-shadow(0 0 ${flash ? 16 : 8}px ${ringing ? YES : BLUE})` }} />
              {/* pulsos de la llamada, todos a la vez */}
              {ringing
                ? [0, 1].map((j) => {
                    const p = ((frame - fVez + j * 6) % 12) / 12;
                    return <circle key={j} cx={x1 + (x2 - x1) * p} cy={y1 + (y2 - y1) * p} r={9} fill="#fff" opacity={1 - p * 0.6} style={{ filter: `drop-shadow(0 0 8px ${YES})` }} />;
                  })
                : null}
            </g>
          );
        })}
      </svg>
      {/* el agente en 3D: núcleo neuronal + estrella de Gemini */}
      <Stage3D top={CORE[1] - 190} height={380} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={VIOLET_L}>
        <Agent3D at={Math.min(fLla, 4)} fVez={fVez} />
      </Stage3D>
      {/* cinco tiendas de neumáticos */}
      {SHOP_X.map((x, i) => {
        const at = fCin + i * 3;
        const wob = ringing ? Math.sin((frame - fVez) * 1.9 + i) * 5 : 0;
        const got = fPre + i * 2;
        return (
          <div key={i} style={{ position: "absolute", left: x - 92, top: SHOP_TOP, width: 184, height: SHOP_H, borderRadius: 24, background: "rgba(6,12,30,0.9)", border: `4px solid ${frame >= got ? YES : ringing ? YES_L : BLUE_L}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 ${ringing ? 44 : 24}px ${ringing || frame >= got ? YES : BLUE}aa`, opacity: frame >= at ? 1 : 0, scale: String(popSpring(frame, fps, at)), rotate: `${wob}deg` }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 18, display: "flex", justifyContent: "center" }}>
              <TireIcon size={104} spin={(frame - at) * 3} />
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 12, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 34, color: "#fff" }}>TIENDA {i + 1}</div>
            {/* «PRECIO ✓» */}
            <div style={{ position: "absolute", left: 0, right: 0, top: -30, display: "flex", justifyContent: "center", opacity: frame >= got ? 1 : 0, scale: String(popSpring(frame, fps, got)) }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 24, color: "#fff", background: YES, padding: "4px 12px", borderRadius: 10, border: `3px solid ${C.ink}` }}>
                <CheckIcon size={26} color={YES} /> PRECIO
              </div>
            </div>
          </div>
        );
      })}
      {/* «×5» y «NEUMÁTICOS» a los lados del agente */}
      <div style={{ position: "absolute", right: 46, top: CORE[1] - 40, display: "flex", flexDirection: "column", alignItems: "center", opacity: frame >= fCin ? 1 : 0, scale: String(popSpring(frame, fps, fCin)), rotate: "6deg" }}>
        <MetalText text="×5" size={120} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fCin + 6} glow={GOLD} />
      </div>
      <div style={{ position: "absolute", left: 46, top: CORE[1] - 30, opacity: frame >= fNeu ? 1 : 0, scale: String(popSpring(frame, fps, fNeu)), rotate: "-5deg" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: FONT_HEAD, fontSize: 40, lineHeight: 1.1, color: C.ink, background: GOLD_L, padding: "4px 16px 2px 10px", borderRadius: 12, boxShadow: `0 6px 0 ${C.ink}` }}>
          <TireIcon size={46} spin={frame * 4} /> NEUMÁTICOS
        </div>
      </div>
      {/* sello gta-fx traducido: «CONFIRMADO · Fuente: Google · Blog de Google · 14 dic. 2026» */}
      <GtaFx name="ia15-sello" from={stampFrom} durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))} style={{ scale: "0.7", transformOrigin: "66px 1413px", translate: "0 -118px" }} />
      {/* «¡A LA VEZ!» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", justifyContent: "center", opacity: frame >= fVez ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fVez} r={300} color={YES_L} />
          <Slam at={fVez} from={2.6} dur={5} rotate={-6}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 116, lineHeight: 1.12, color: "#fff", background: `linear-gradient(180deg, ${YES}, #1E7E3A)`, padding: "0 44px 6px", borderRadius: 22, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px ${YES}aa`, whiteSpace: "nowrap" }}>¡A LA VEZ!</div>
          </Slam>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1112 }}>
        <Pill at={fPre + 6} size={34} border={YES_L} glow={YES}>
          <CheckIcon size={36} /> PIDE PRECIO · DICE QUE ES UNA IA
        </Pill>
      </div>
      <RingWaves at={fVez} x={CORE[0]} y={CORE[1]} color={YES_L} every={16} max={210} until={fPre + 4} />
      <Shockwave at={fCin} x={CORE[0]} y={CORE[1]} color={BLUE_L} max={360} width={14} />
      <Shockwave at={fVez + 2} x={540} y={990} color={YES_L} max={460} />
      <Sparks at={fVez + 2} x={540} y={990} n={28} seed="gav" speed={24} colors={["#FFFFFF", YES_L, BLUE_L, GOLD_L]} />
      <TargetMark at={fPre + 4} size={150} color={YES} light={YES_L} style={{ left: SHOP_X[4] - 75, top: SHOP_TOP + 18 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — misión gta-fx «Lo útil · Gratis en 4 países» → «A España, aún no llega»; fichas de los cuatro países y
//    España tachada; al acabar la misión, «llamadas y compras: solo EE. UU.» y «más países: a principios de 2027»
// =====================================================================
const COUNTRIES = [
  { q: "estados", flag: "🇺🇸", t: "EE. UU." },
  { q: "canada", flag: "🇨🇦", t: "CANADÁ" },
  { q: "australia", flag: "🇦🇺", t: "AUSTRALIA" },
  { q: "corea", flag: "🇰🇷", t: "COREA DEL SUR" },
];

const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("util", q, startMs);
  const fUti = Math.max(0, w("util") - 2);
  const fGra = w("gratis") - 2;
  const fCty = COUNTRIES.map((c) => w(c.q) - 2);
  const fEsp = w("espa") - 2;
  const fAun = w("aun") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(132, dur - fxFrom));
  const fxEnd = fxFrom + fxLen;
  const sh = useShake(fEsp + 2, 10, 14);
  const cross = interpolate(frame, [fAun, fAun + 6], [0, 1], { ...clamp, easing: EASE_MOVE });
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fEsp + 2, 0.035)) }}>
      <UhdPhoto dir={IMG} name="movil" dur={dur} zoom={[1.12, 1.24]} par={[-24, 24]} dim={0.6} tint={BLUE} />
      <Embers n={14} seed="gau" size={0.55} opacity={0.45} speed={0.5} palette={BLUES} />
      <AiImageNote top={192} />
      <Bar active={2} />
      {/* etiqueta «LO ÚTIL» (consejo de TikTok: detalles útiles) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* misión gta-fx traducida: «Lo útil · Gratis en 4 países» → «A España, aún no llega» */}
      <GtaFx name="ia15-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* al acabar la misión: lo que solo es de EE. UU. y cuándo llegan más países */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 430, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <Pill at={fxEnd - 2} size={34} border={GOLD_L} glow={GOLD}>
          <PhoneIcon size={38} color={GOLD_L} />
          <CartIcon size={40} color="#fff" fill={GOLD} /> LLAMADAS Y COMPRAS: SOLO EE. UU.
        </Pill>
        <Pill at={fxEnd + 6} size={34} border={BLUE_L} glow={BLUE}>
          🌍 MÁS PAÍSES: A PRINCIPIOS DE 2027
        </Pill>
      </div>
      {/* «GRATIS» */}
      <div style={{ position: "absolute", right: 70, top: 770, opacity: frame >= fGra ? 1 : 0 }}>
        <Slam at={fGra} from={2.4} dur={5} rotate={10}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 64, lineHeight: 1.12, color: "#fff", background: YES, padding: "0 26px 4px", borderRadius: 14, rotate: "6deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px ${YES}` }}>GRATIS</div>
        </Slam>
      </div>
      {/* los cuatro países */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 870, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        {COUNTRIES.map((c, i) => (
          <div key={c.q} style={{ height: 92, display: "flex", alignItems: "center", gap: 14, padding: "0 20px", borderRadius: 20, background: "rgba(6,12,30,0.9)", border: `3px solid ${BLUE_L}`, boxShadow: `0 8px 0 ${C.ink}, 0 0 26px ${BLUE}88`, opacity: frame >= fCty[i] ? 1 : 0, scale: String(popSpring(frame, fps, fCty[i])) }}>
            <div style={{ fontSize: 52, lineHeight: 1 }}>{c.flag}</div>
            <div style={{ fontFamily: FONT_HEAD, fontSize: c.t.length > 10 ? 40 : 46, lineHeight: 1, color: "#fff", whiteSpace: "nowrap" }}>{c.t}</div>
            <div style={{ marginLeft: "auto" }}>
              <CheckIcon size={40} />
            </div>
          </div>
        ))}
      </div>
      {/* España: aún no */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1114, display: "flex", justifyContent: "center", opacity: frame >= fEsp ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Slam at={fEsp} from={2.4} dur={5} rotate={-5}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1.15, color: "#fff", background: `linear-gradient(180deg, ${NO}, #A8261B)`, padding: "2px 34px 4px 22px", borderRadius: 18, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${NO}aa`, whiteSpace: "nowrap" }}>
              <span style={{ fontSize: 66 }}>🇪🇸</span> ESPAÑA: AÚN NO
            </div>
          </Slam>
          <svg width={120} height={120} viewBox="0 0 120 120" style={{ position: "absolute", right: -108, top: -38, overflow: "visible" }}>
            <circle cx={60} cy={60} r={46} fill="#fff" stroke={C.ink} strokeWidth={6} opacity={cross} />
            <path d="M 38 38 L 82 82" stroke={NO} strokeWidth={14} strokeLinecap="round" strokeDasharray={63} strokeDashoffset={63 * (1 - cross)} />
            <path d="M 82 38 L 38 82" stroke={NO} strokeWidth={14} strokeLinecap="round" strokeDasharray={63} strokeDashoffset={63 * (1 - interpolate(frame, [fAun + 3, fAun + 9], [0, 1], clamp))} />
          </svg>
        </div>
      </div>
      <Shockwave at={fGra} x={900} y={810} color={YES_L} max={260} width={14} />
      <Shockwave at={fEsp + 2} x={540} y={1150} color={NO_L} max={420} />
      <Sparks at={fEsp + 2} x={540} y={1150} n={22} seed="gae" speed={22} colors={["#FFFFFF", NO_L, GOLD_L]} />
      {/* degradado inferior: deja leer los subtítulos sobre la foto */}
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(3,7,22,0) 66%, rgba(3,7,22,0.7) 76%, rgba(3,7,22,0.85) 100%)" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — «que llame por ti es genial» (check verde) «pero ponle siempre un límite de gasto»: monedas en 3D que se
//    apilan hasta el aro del límite y se paran
// =====================================================================
const COIN_CAM: [number, number, number] = [0, 0.6, 7.6];
const COIN_TOP = 430;
const COIN_H = 470;
const COIN_Y = -1.05; // base de las pilas
const COIN_LIMIT = 8; // altura del aro (en monedas)

const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("opinion", q, startMs);
  const fLla = Math.max(0, w("llame") - 2);
  const fGen = w("genial") - 2;
  const fPon = w("ponle") - 2;
  const fLim = w("limite") - 2;
  const fGas = w("gasto") - 2;
  const sh = useShake(fGen, 9, 14);
  const shL = useShake(fLim + 2, 10, 14);
  const ring = project3D([2.25, COIN_Y + (COIN_LIMIT - 0.5) * 0.16, 0], { width: 1080, height: COIN_H, fov: 30, camera: COIN_CAM });
  const limOn = interpolate(frame, [fLim, fLim + 8], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shL.x}px ${sh.y + shL.y}px`, scale: String(punch(frame, fps, fGen, 0.04) * punch(frame, fps, fLim + 2, 0.04)) }}>
      <AbsoluteFill style={{ filter: "blur(4px)", scale: "1.06" }}>
        <UhdPhoto dir={IMG} name="red" dur={dur} zoom={[1.25, 1.35]} par={[0, 0]} dim={0.6} tint={BLUE} />
      </AbsoluteFill>
      <AiImageNote top={192} />
      <Bar active={3} />
      {/* tarjeta «MI OPINIÓN» (consejo de TikTok: da tu opinión sincera) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_HEAD, fontSize: 62, color: "#fff", background: BLUE, padding: "0 32px 4px 14px", borderRadius: 16, rotate: "2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 44px ${BLUE}` }}>
          <div style={{ width: 70, height: 70, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CommentBubble w={64} />
          </div>
          MI OPINIÓN
        </div>
      </div>
      {/* «QUE LLAME POR TI: ¡GENIAL!» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 352, display: "flex", justifyContent: "center", alignItems: "center", gap: 18 }}>
        <div style={{ opacity: frame >= fLla ? 1 : 0, scale: String(popSpring(frame, fps, fLla)), rotate: `${frame >= fLla ? Math.sin((frame - fLla) * 1.6) * 6 * interpolate(frame, [fLla, fLla + 20], [1, 0.2], clamp) : 0}deg` }}>
          <PhoneIcon size={66} color={YES_L} />
        </div>
        <MaskLine delay={fLla} size={64} shadow={C.ink}>
          QUE LLAME POR TI:
        </MaskLine>
        <div style={{ opacity: frame >= fGen ? 1 : 0 }}>
          <Slam at={fGen} from={2.4} dur={5} rotate={-8}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: FONT_HEAD, fontSize: 62, lineHeight: 1.12, color: "#fff", background: YES, padding: "0 20px 2px 10px", borderRadius: 14, rotate: "-4deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px ${YES}` }}>
              <CheckIcon size={54} color="#1E7E3A" /> ¡GENIAL!
            </div>
          </Slam>
        </div>
      </div>
      {/* monedas que se apilan hasta el límite */}
      <Stage3D top={COIN_TOP} height={COIN_H} fov={30} camera={COIN_CAM} fade={0} accent={GOLD} light={BLUE_L}>
        <Hero3D at={fPon - 6} spin={0} sway={0.25} float={0} turn={-0.8} position={[0, COIN_Y, 0]}>
          <Coins3D stacks={[6, 7, 6]} ghost={[COIN_LIMIT, COIN_LIMIT, COIN_LIMIT]} ghostAt={fLim} at={fPon - 4} stagger={1} symbol="$" spacing={1.5} ghostColor={GOLD} />
        </Hero3D>
        <Glow3D color={GOLD} size={5.5} position={[0, -0.3, -1.2]} opacity={0.35} />
      </Stage3D>
      {/* «LÍMITE» junto al aro */}
      <div style={{ position: "absolute", left: ring.x - 10, top: COIN_TOP + ring.y - 34, opacity: limOn, translate: `${(1 - limOn) * 40}px 0` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: FONT_HEAD, fontSize: 44, lineHeight: 1.1, color: C.ink, background: GOLD, padding: "2px 16px 0 8px", borderRadius: 10, boxShadow: `0 6px 0 ${C.ink}, 0 0 30px ${GOLD}` }}>
          <LockIcon size={44} color={GOLD_L} /> LÍMITE
        </div>
      </div>
      {/* «LÍMITE DE GASTO» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 952, display: "flex", justifyContent: "center", opacity: frame >= fLim ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fLim + 2} r={320} color={GOLD_L} />
          <Slam at={fLim} from={2.4} dur={6} rotate={-5}>
            <MetalText text="LÍMITE DE GASTO" size={108} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fGas + 4} glow={GOLD} />
          </Slam>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1100 }}>
        <Pill at={fPon} size={38} border={GOLD_L} glow={GOLD}>
          💡 CONSEJO: PONLE SIEMPRE UNO
        </Pill>
      </div>
      <Shockwave at={fGen} x={760} y={392} color={YES_L} max={300} width={14} />
      <Sparks at={fGen} x={760} y={392} n={20} seed="gag" speed={20} colors={["#FFFFFF", YES_L, GOLD_L]} />
      <Shockwave at={fLim + 2} x={540} y={1010} color={GOLD_L} max={480} />
      <Sparks at={fLim + 2} x={540} y={1010} n={28} seed="gal" speed={24} colors={["#FFFFFF", GOLD_L, BLUE_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿Dejarías que una IA comprara por ti? logo de Gemini en 3D + carrito + toque en SÍ y en NO (la decisión es tuya)
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fIa = w("ia") - 2;
  const fCom = w("comprara") - 2;
  const fTi = w("ti") - 2;
  const fTe = w("te") - 2;
  const fCmt = w("comentarios");
  const tapA = fTi + 4; // toca el SÍ
  const tapB = tapA + 12; // y el NO: no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fTi - 6, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fTi - 6, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  const roll = interpolate(frame, [fCom - 2, fCom + 10], [260, 0], { ...clamp, easing: EASE_MOVE });
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="movil" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.55} tint={BLUE} />
      <Embers n={16} seed="gaz" size={0.55} opacity={0.45} speed={0.5} palette={BLUES} />
      <AiImageNote top={192} />
      <Bar active={4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center" }}>
        <MaskLine delay={0} size={84} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22 }}>
          ¿Dejarías que una IA
        </MaskLine>
        <MaskLine delay={Math.max(2, fCom - 4)} size={84} color={BLUE_L} shadow={C.ink}>
          comprara por ti?
        </MaskLine>
      </div>
      {/* logo real de Gemini en 3D y un carrito (ilustración) */}
      <Stage3D top={450} height={440} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={VIOLET_L}>
        <Hero3D at={-6} spin={0} sway={0.5} float={0.06} turn={-1.4} flips={[fIa]} position={[-1.3, 0, 0]}>
          <Logo3D slug="gemini" size={2.6} color={GEMINI} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 600, top: 540 + Math.sin(frame / 9) * 8, opacity: frame >= fCom - 2 ? 1 : 0, translate: `${roll}px 0`, rotate: `${Math.sin(frame / 11) * 4}deg`, filter: `drop-shadow(0 0 24px ${GOLD})` }}>
        <CartIcon size={260} color="#fff" fill={GOLD} />
      </div>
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
      <Shockwave at={tapA} x={300} y={995} color={YES_L} max={260} width={18} />
      <Shockwave at={tapB} x={780} y={995} color={NO_L} max={260} width={18} />
      {frame >= fTi - 6 && frame < tapB + 16 ? <Tap x={tx} y={ty} down={(frame >= tapA - 2 && frame < tapA + 4) || (frame >= tapB - 2 && frame < tapB + 4)} opacity={interpolate(frame, [tapB + 8, tapB + 16], [1, 0], clamp)} /> : null}
      {/* burbujas que suben: detrás de la etiqueta */}
      {[0, 1, 2].map((k) => {
        const t0 = fCmt + k * 5;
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
          <div style={{ fontFamily: FONT_HEAD, fontSize: 76, lineHeight: 1.15, color: "#fff", background: BLUE, padding: "0 30px 4px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${BLUE}` }}>
            TE LEO EN COMENTARIOS
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 930, top: 1100, scale: String(frame >= fCmt - 2 ? popSpring(frame, fps, fCmt - 2) : 0), rotate: `${Math.sin(frame / 5) * 5}deg` }}>
        <CommentBubble w={130} />
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 1226, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 19, lineHeight: 1.3, color: "#fff", opacity: lerp(frame, 10, 20, 0, 0.8) }}>
        Fuentes: blog de Google, CNBC, TechCrunch, 9to5Google y Android Authority (14 dic. 2026)
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#030716" }}>
    <UhdPhoto dir={IMG} name="red" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.4} tint={BLUE} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 22 }}>
        <MetalText text="GOOGLE" size={170} top="#FFFFFF" mid={BLUE_L} bot={BLUE} shineAt={-100} glow={BLUE} />
      </div>
    </div>
    <Stage3D left={40} top={560} width={1000} height={460} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={VIOLET_L}>
      <Hero3D at={-60} spin={0} float={0} rotation={[0.05, 0.32, 0]} position={[-0.8, 0.05, 0]}>
        <Logo3D slug="gemini" size={3.4} color={GEMINI} />
        <Glow3D color={VIOLET} size={6.5} position={[0, 0, -0.8]} opacity={0.5} />
      </Hero3D>
      <Hero3D at={-60} spin={0} float={0} position={[2.75, -1.45, 0.4]} rotation={[0.2, -0.3, 0]} scale={1.2}>
        <Coins3D stacks={[5, 7]} at={-60} stagger={1} symbol="$" spacing={1.3} />
      </Hero3D>
    </Stage3D>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1030, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 112, lineHeight: 1, color: "#fff", WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke", textShadow: `0 8px 0 ${C.ink}`, whiteSpace: "nowrap" }}>
        GEMINI YA <span style={{ color: YES_L }}>LLAMA</span>
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 124, lineHeight: 1.1, color: "#fff", background: GEM_GRAD, padding: "0 46px 6px", borderRadius: 24, rotate: "-3deg", boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${VIOLET}aa`, whiteSpace: "nowrap" }}>Y COMPRA POR TI</div>
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_HEAD, fontSize: 60, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, ${GOLD_L}, ${GOLD})`, padding: "0 32px 4px 20px", borderRadius: 16, rotate: "2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${GOLD}aa`, whiteSpace: "nowrap" }}>
        GRATIS · <span style={{ fontSize: 54 }}>🇪🇸</span> AÚN NO EN ESPAÑA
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
  { key: "demo", firstSeg: "demo", C: Demo, Enter: glitchOut, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: glitchIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: glitchOut, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: glitchIn, overlap: TEAR, sfx: null },
];

const CUT_SFX: Record<string, string> = { lema: TRANS_SFX.glitch, demo: TRANS_SFX.glitch, util: TRANS_SFX.glitch, opinion: TRANS_SFX.glitch, cierre: TRANS_SFX.glitch };

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const cTap = at("cierre", "ti") + 2;
  return (
    <>
      {/* gancho: glitch + golpe, Google → Gemini, el agente y lo que hace */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.glitch} volume={0.42} />
      <Sfx at={Math.max(1, at("hook", "google"))} src="pop" volume={0.3} />
      <Sfx at={at("hook", "agente") - 4} src="whoosh" volume={0.26} />
      <Sfx at={at("hook", "agente")} src="impact" volume={0.4} />
      <Sfx at={at("hook", "gemini") - 2} src="shimmer" volume={0.3} />
      <Sfx at={at("hook", "llama") - 2} src="blip" volume={0.32} />
      <Sfx at={at("hook", "vigila") - 2} src="pop" volume={0.3} />
      <Sfx at={at("hook", "compra") - 2} src="cash" volume={0.34} />
      {/* corte «glitch» en cada cambio de escena */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      {/* la demo: sello, cinco tiendas, a la vez, precios */}
      <Sfx at={sceneF("demo") + 14} src="stamp" volume={0.4} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Sfx key={i} at={at("demo", "5") - 2 + 3 * i} src="pop" volume={0.24} />
      ))}
      <Sfx at={at("demo", "vez") - 6} src="riser" volume={0.2} />
      <Sfx at={at("demo", "vez")} src="impact" volume={0.42} />
      {[0, 2, 4].map((k) => (
        <Sfx key={k} at={at("demo", "vez") + 2 + k * 3} src="blip" volume={0.2} />
      ))}
      <Sfx at={at("demo", "precio") - 2} src="ding" volume={0.3} />
      {/* lo útil */}
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "gratis") - 2} src="stamp" volume={0.32} />
      {["estados", "canada", "australia", "corea"].map((q) => (
        <Sfx key={q} at={at("util", q) - 2} src="tick" volume={0.32} />
      ))}
      <Sfx at={at("util", "espa") - 2} src="impact" volume={0.36} />
      <Sfx at={at("util", "aun") - 2} src="whoosh_down" volume={0.3} />
      {/* opinión */}
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "genial") - 2} src="ding" volume={0.3} />
      <Sfx at={at("opinion", "ponle") - 4} src="cash" volume={0.28} />
      <Sfx at={at("opinion", "limite") - 2} src="lock" volume={0.42} />
      <Sfx at={at("opinion", "limite")} src="impact" volume={0.34} />
      {/* cierre */}
      <Sfx at={at("cierre", "comprara") - 2} src="whoosh" volume={0.24} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 12} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
