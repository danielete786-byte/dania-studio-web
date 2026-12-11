/**
 * HISTORIA: «Google mete a Claude y a OpenAI dentro de Gemini, su agente para empresas» (IA · 11 dic 2026; anuncio del 9 dic).
 * - El 9 de diciembre Google lanzó para empresas de todo el mundo su agente de Gemini para Workspace. Los administradores ya
 *   pueden activar los modelos de Anthropic (Claude) y los de OpenAI llegan en prueba la semana del 14 de diciembre. Además
 *   estrena los «Minis»: compañeros de IA con su propia cuenta de Workspace (correo, Drive y calendario), en prueba
 *   (VentureBeat, MoneyToday, Futurum y MobileSyrup, 9-10 dic. 2026).
 * - Detalle útil: si tu empresa usa Google Workspace, ya puede activar Claude; OpenAI llega en prueba la semana que viene.
 * - Opinión del canal, dicha como opinión: «jugada maestra, porque nadie quiere casarse con un solo modelo».
 *
 * Estilo v2 tematizado (modelos y software → cortes «glitch» en azul Google) y «publicación útil» (README): fotos UHD
 * generadas con IA en local (./img.sh: núcleo con tres haces de luz, oficina con asistentes holográficos y sobre holográfico;
 * parallax 2.5D); 3D (models3d.tsx): logos reales de Google, Gemini, Claude y OpenAI en 3D (en el gancho Claude y OpenAI
 * entran en la órbita de Gemini), globo de malla para «todo el mundo», núcleo neuronal con los tres modelos en órbita en la
 * opinión y logo de Gemini en el cierre; los Minis con su propio correo, panel de administración con el interruptor de
 * Claude (OpenAI, en prueba), tarjeta «MI OPINIÓN» con el caballo de ajedrez y el anillo, toque en SÍ y en NO (sin elegir)
 * y dos efectos gta-fx en español (sello «CONFIRMADO · Google · anuncio oficial · 9 dic. 2026» y misión «Lo útil · Claude,
 * ya disponible»).
 * Logos reales: node src/tools/logos.mjs google gemini claude openai
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Glow3D, Hero3D, Logo3D, NeuralCore3D, Stage3D, V3 } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, makeEnter, TRANS_SFX } from "./transitions";

const IMG = "2026-12-11-ia"; // fotos de ./img.sh stories/2026-12-11-ia (prompts en script.json → "imagenes")

const DATE = "11 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="NOTICIA IA" date={DATE} />;
const BLUE = "#4285F4"; // azul Google
const BLUE_L = "#8AB4F8";
const BLUE_XL = "#D2E3FC";
const VIOLET = "#9B72F2"; // degradado de Gemini
const VIOLET_L = "#C9B2FF";
const ORANGE = "#D97757"; // Claude
const ORANGE_L = "#F0A98B";
const YES = "#34A853"; // verde Google
const NO = "#EA4335"; // rojo Google
const NO_L = "#F6A39B";
const GOLD = "#FBBC04"; // amarillo Google
const GOLD_L = "#FDE293";
const BLUES: [string, string, string] = ["#FFFFFF", BLUE_L, BLUE];
const GEMINI = "#3186FF"; // la estrella de Gemini en 3D, de un solo color (Logo3D no pinta su degradado de varios colores)
const GEM_GRAD = `linear-gradient(90deg, ${BLUE} 0%, ${VIOLET} 100%)`;

// transiciones del tema: «glitch» (modelos y software) en azul Google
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

/** Maletín: «para empresas». */
const CaseIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <rect x={4} y={12} width={32} height={22} rx={4} fill={color} stroke={C.ink} strokeWidth={2.6} />
    <path d="M 14 12 V 8 Q 14 6 16 6 H 24 Q 26 6 26 8 V 12" fill="none" stroke={C.ink} strokeWidth={2.6} />
    <path d="M 4 21 H 36" stroke={C.ink} strokeWidth={2.2} />
    <rect x={17} y={18} width={6} height={6} rx={1.5} fill={BLUE} stroke={C.ink} strokeWidth={1.6} />
  </svg>
);

/** Sobre: «su propio correo». */
const MailIcon: React.FC<{ size: number; color?: string; flap?: string }> = ({ size, color = "#fff", flap = BLUE }) => (
  <svg width={size} height={size * 0.74} viewBox="0 0 50 37" style={{ flex: "none", overflow: "visible" }}>
    <rect x={2} y={2} width={46} height={33} rx={5} fill={color} stroke={C.ink} strokeWidth={3} />
    <path d="M 4 5 L 25 22 L 46 5" fill="none" stroke={flap} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
  </svg>
);

/** Un «Mini»: compañero de IA (ilustración genérica, no es el diseño de Google). */
const MiniBot: React.FC<{ size: number; hue: string; blink?: boolean }> = ({ size, hue, blink }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ flex: "none", overflow: "visible" }}>
    <path d="M 50 6 V 16" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
    <circle cx={50} cy={7} r={6} fill={GOLD} stroke={C.ink} strokeWidth={3} />
    <rect x={12} y={18} width={76} height={64} rx={24} fill={hue} stroke={C.ink} strokeWidth={5} />
    <rect x={22} y={30} width={56} height={36} rx={16} fill="#0B1430" />
    {blink ? (
      <path d="M 34 48 H 44 M 56 48 H 66" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
    ) : (
      <>
        <circle cx={39} cy={46} r={6} fill="#fff" />
        <circle cx={61} cy={46} r={6} fill="#fff" />
      </>
    )}
    <path d="M 40 57 Q 50 63 60 57" fill="none" stroke={BLUE_L} strokeWidth={4} strokeLinecap="round" />
    <rect x={30} y={84} width={40} height={12} rx={6} fill={hue} stroke={C.ink} strokeWidth={4} />
  </svg>
);

/** Caballo de ajedrez: «jugada maestra». */
const KnightIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <path
      d="M 11 33 L 13 26 C 14 22 17 20 18 17 C 15 18 13 19 11 21 L 8 19 C 8 15 11 11 14 9 L 14 5 L 17 7 C 25 6 31 11 31 20 C 31 25 29 29 29 33 Z"
      fill={color}
      stroke={C.ink}
      strokeWidth={2.4}
      strokeLinejoin="round"
    />
    <circle cx={17.5} cy={12} r={1.6} fill={C.ink} />
    <rect x={8} y={33} width={24} height={5} rx={2} fill={color} stroke={C.ink} strokeWidth={2.4} />
  </svg>
);

/** Anillo: «casarse». */
const RingIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <circle cx={20} cy={25} r={11} fill="none" stroke={C.ink} strokeWidth={7.5} />
    <circle cx={20} cy={25} r={11} fill="none" stroke={GOLD} strokeWidth={4.5} />
    <path d="M 14 9 L 17 5 H 23 L 26 9 L 20 15.5 Z" fill="#EAF4FF" stroke={C.ink} strokeWidth={2} strokeLinejoin="round" />
    <path d="M 17 5 L 20 9 L 23 5 M 14 9 H 26" fill="none" stroke="#9fb6d6" strokeWidth={1.2} />
  </svg>
);

const ClockIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <circle cx={20} cy={20} r={16} fill={color} stroke={C.ink} strokeWidth={3} />
    <path d="M 20 10 V 20 L 27 24" fill="none" stroke={C.ink} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// cursor de toque (círculo blanco)
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <div style={{ position: "absolute", left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: 38, background: "rgba(255,255,255,0.28)", border: "6px solid #fff", boxShadow: `0 0 0 4px ${C.ink}`, scale: String(down ? 0.8 : 1), opacity }} />
);

const mixV = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// =====================================================================
// GLOBO DE MALLA (3D): «empresas de todo el mundo»; puntos de luz decorativos que se encienden sobre la esfera
// =====================================================================
const GLOBE_PTS: V3[] = Array.from({ length: 26 }, (_, i) => {
  const u = random(`gp-u${i}`) * 2 - 1;
  const th = random(`gp-t${i}`) * Math.PI * 2;
  const r = Math.sqrt(1 - u * u);
  return [r * Math.cos(th), u, r * Math.sin(th)];
});

const Globe3D: React.FC<{ at: number; lit: number; radius?: number }> = ({ at, lit, radius = 1.9 }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  const on = interpolate(t, [0, 14], [0, 1], clamp);
  return (
    <group rotation={[0.38, t * 0.028, 0.16]}>
      <mesh>
        <sphereGeometry args={[radius * 0.97, 48, 32]} />
        <meshStandardMaterial color="#0A1838" emissive={BLUE} emissiveIntensity={0.28} roughness={0.55} metalness={0.2} transparent opacity={0.9 * on} />
      </mesh>
      <mesh>
        <sphereGeometry args={[radius, 28, 18]} />
        <meshBasicMaterial color={BLUE_L} wireframe transparent opacity={0.5 * on} toneMapped={false} />
      </mesh>
      {GLOBE_PTS.map((p, i) => {
        const k = interpolate(lit, [i / GLOBE_PTS.length, i / GLOBE_PTS.length + 0.08], [0, 1], clamp);
        return (
          <mesh key={i} position={[p[0] * radius * 1.01, p[1] * radius * 1.01, p[2] * radius * 1.01]} scale={0.001 + 0.085 * k * (1 + 0.25 * Math.sin(t / 5 + i))}>
            <sphereGeometry args={[1, 10, 10]} />
            <meshBasicMaterial color={i % 4 === 0 ? GOLD_L : i % 3 === 0 ? ORANGE_L : "#ffffff"} toneMapped={false} />
          </mesh>
        );
      })}
      <Glow3D color={BLUE} size={radius * 3.2} position={[0, 0, -0.6]} opacity={0.6 * on} />
    </group>
  );
};

// =====================================================================
// 1. GANCHO — se abre con el glitch azul: «GOOGLE» cae con su logo en 3D; Claude entra por la izquierda y OpenAI por la
//    derecha; en «dentro de Gemini» la G se convierte en la estrella de Gemini y los dos entran en su órbita
// =====================================================================
const HookLogos: React.FC<{ fCla: number; fOpe: number; fDen: number; fGem: number }> = ({ fCla, fOpe, fDen, fGem }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [fDen - 2, fDen + 12], [0, 1], { ...clamp, easing: EASE_MOVE });
  const orbit = (base: number): V3 => {
    const a = base + Math.max(0, frame - fDen) * 0.07;
    return [Math.cos(a) * 2.35, -0.1 + Math.sin(a) * 0.3, Math.sin(a) * 1.4];
  };
  const posC = mixV([-3.05, -0.15, 0], orbit(Math.PI * 0.92), k);
  const posO = mixV([3.05, -0.15, 0], orbit(-Math.PI * 0.08), k);
  const sc = 1 - 0.4 * k;
  const swap = interpolate(frame, [fGem - 6, fGem - 1], [0, 1], { ...clamp, easing: EASE_MOVE });
  return (
    <>
      <Hero3D at={-4} spin={0} sway={0.45} float={0.05} turn={-1.6} scale={Math.max(0.0001, 1 - swap)}>
        <Logo3D slug="google" size={2.7} />
      </Hero3D>
      {frame >= fGem - 4 ? (
        <Hero3D at={fGem - 4} spin={0} sway={0.4} float={0.05} turn={-2.4}>
          <Logo3D slug="gemini" size={2.9} color={GEMINI} />
        </Hero3D>
      ) : null}
      <Hero3D at={fCla} position={posC} scale={sc} spin={0} sway={0.35} float={0.04} turn={-1.4}>
        <Logo3D slug="claude" size={1.75} />
      </Hero3D>
      <Hero3D at={fOpe} position={posO} scale={sc} spin={0} sway={0.35} float={0.04} turn={1.4}>
        <Logo3D slug="openai" size={1.6} />
      </Hero3D>
    </>
  );
};

const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fGoo = Math.max(0, w("google") - 2);
  const fCla = w("claude") - 2;
  const fOpe = w("openai") - 2;
  const fDen = w("dentro") - 2;
  const fGem = w("gemini") - 2;
  const fAge = w("agente") - 2;
  const shA = useShake(fDen + 4, 9, 14);
  const shB = useShake(fGem, 8, 12);
  const z = punch(frame, fps, fDen + 4, 0.04) * punch(frame, fps, fGem, 0.04);
  const tagsOut = interpolate(frame, [fDen - 2, fDen + 6], [1, 0], clamp);
  const STAGE_TOP = 372;
  return (
    <AbsoluteFill style={{ background: "#030716" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="nucleo" dur={dur} zoom={[1.08, 1.22]} par={[-30, 28]} dim={0.5} tint={BLUE} />
          <Embers n={30} seed="gmh" size={0.8} opacity={0.6} speed={0.9} palette={BLUES} />
          <Glint at={fGem + 2} color={VIOLET_L} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* «GOOGLE» cae desde el primer fotograma */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 220, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <MetalText text="GOOGLE" size={150} top="#FFFFFF" mid={BLUE_L} bot={BLUE} shineAt={fGoo + 4} glow={BLUE} />
          </Slam>
        </div>
        {/* logos reales en 3D: Google → Gemini en el centro; Claude y OpenAI entran en su órbita */}
        <Stage3D top={STAGE_TOP} height={560} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={VIOLET_L}>
          <HookLogos fCla={fCla} fOpe={fOpe} fDen={fDen} fGem={fGem} />
        </Stage3D>
        {/* nombres bajo Claude y OpenAI (se van al entrar en la órbita) */}
        {[
          { t: "CLAUDE", x: 222, at: fCla, c: ORANGE_L },
          { t: "OPENAI", x: 858, at: fOpe, c: "#FFFFFF" },
        ].map((b) => (
          <div key={b.t} style={{ position: "absolute", left: b.x - 150, width: 300, top: STAGE_TOP + 400, display: "flex", justifyContent: "center", opacity: (frame >= b.at + 2 ? 1 : 0) * tagsOut, scale: String(popSpring(frame, fps, b.at + 2)) }}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 52, lineHeight: 1.15, color: b.c, background: "rgba(6,12,30,0.85)", border: `3px solid ${b.c}`, padding: "0 22px 2px", borderRadius: 12 }}>{b.t}</div>
          </div>
        ))}
        <Shockwave at={fGoo + 2} x={540} y={STAGE_TOP + 280} color={BLUE_L} max={340} width={16} />
        <Shockwave at={fDen + 4} x={540} y={STAGE_TOP + 280} color={VIOLET_L} max={520} />
        <Sparks at={fGem} x={540} y={STAGE_TOP + 280} n={30} seed="gms" speed={26} colors={["#FFFFFF", BLUE_L, VIOLET_L, ORANGE_L]} />
        {/* «DENTRO DE GEMINI» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 962, display: "flex", justifyContent: "center", opacity: frame >= fDen ? 1 : 0 }}>
          <div style={{ position: "relative" }}>
            <Starburst at={fGem} r={300} color={VIOLET_L} />
            <Slam at={fDen} from={2.6} dur={5} rotate={-6}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 104, lineHeight: 1.12, color: "#fff", background: GEM_GRAD, padding: "0 40px 6px", borderRadius: 22, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px ${VIOLET}99`, whiteSpace: "nowrap" }}>
                DENTRO DE <span style={{ color: frame >= fGem ? "#FFFFFF" : "rgba(255,255,255,0.35)" }}>GEMINI</span>
              </div>
            </Slam>
          </div>
        </div>
        {/* «SU AGENTE PARA EMPRESAS» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1124 }}>
          <Pill at={fAge} size={42}>
            <CaseIcon size={46} /> SU AGENTE PARA EMPRESAS
          </Pill>
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="9 DIC 2026" />
      </div>
      <WhiteFlash at={fDen + 4} peak={0.25} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro azul sobre la oficina desenfocada)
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
        <UhdPhoto dir={IMG} name="oficina" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={BLUE} />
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
// 3. TODO EL MUNDO + LOS MINIS — sello gta-fx «CONFIRMADO · Google · anuncio oficial · 9 dic. 2026»; el globo de malla en
//    3D se enciende («todo el mundo») y después entran los Minis, compañeros de IA, cada uno con su propio correo
// =====================================================================
const MINIS = [
  { hue: BLUE, x: 92 },
  { hue: VIOLET, x: 400 },
  { hue: ORANGE, x: 708 },
];

const Minis: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("minis", q, startMs);
  const fLle = Math.max(0, w("llega") - 2);
  const fMun = w("mundo") - 2;
  const fEst = w("estrena") - 2;
  const fMin = w("minis") - 2;
  const fCom = w("companeros") - 2;
  const fCor = w("correo") - 2;
  const stampFrom = 2;
  const stampLen = 76;
  const sh = useShake(fMin, 9, 14);
  const shC = useShake(fCor + 2, 8, 12);
  const lit = interpolate(frame, [fLle, fMun + 6], [0, 1], { ...clamp, easing: EASE_MOVE });
  const globeOut = interpolate(frame, [fEst - 4, fEst + 6], [0, 1], { ...clamp, easing: EASE_MOVE });
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shC.x}px ${sh.y + shC.y}px`, scale: String(punch(frame, fps, fMin, 0.04) * punch(frame, fps, fCor + 2, 0.03)) }}>
      <UhdPhoto dir={IMG} name="oficina" dur={dur} zoom={[1.05, 1.2]} par={[24, -22]} dim={0.55} tint={BLUE} />
      <Embers n={18} seed="gmk" size={0.6} opacity={0.5} speed={0.6} palette={BLUES} />
      <AiImageNote top={192} />
      <Bar active={1} />
      {/* el globo: «llega a empresas de todo el mundo» */}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - globeOut, translate: `0 ${-60 * globeOut}px` }}>
        <Stage3D top={250} height={480} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={BLUE_XL}>
          <Hero3D at={-4} spin={0} float={0.05} turn={-1.2} scale={Math.max(0.0001, 1 - 0.5 * globeOut)}>
            <Globe3D at={-4} lit={lit} radius={2.25} />
          </Hero3D>
        </Stage3D>
        <div style={{ position: "absolute", left: 0, right: 0, top: 718 }}>
          <Pill at={fLle} size={44}>
            <CaseIcon size={48} /> EMPRESAS DE <span style={{ color: frame >= fMun ? GOLD_L : "#fff" }}>TODO EL MUNDO</span>
          </Pill>
        </div>
      </div>
      <Shockwave at={fMun} x={540} y={490} color={BLUE_L} max={420} />
      {/* sello gta-fx traducido: «CONFIRMADO · Fuente: Google · anuncio oficial · Anunciado 9 dic. 2026» */}
      <GtaFx name="ia11-sello" from={stampFrom} durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))} style={{ scale: "0.7", transformOrigin: "66px 1413px", translate: "0 -118px" }} />
      {/* «ESTRENA LOS MINIS» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 262, display: "flex", justifyContent: "center", alignItems: "center", gap: 20, opacity: frame >= fEst ? 1 : 0 }}>
        <MaskLine delay={fEst} size={70} shadow={C.ink}>
          ESTRENA
        </MaskLine>
        <Slam at={fMin} from={2.4} dur={5} rotate={-5}>
          <MetalText text="LOS MINIS" size={124} top="#FFFFFF" mid={BLUE_XL} bot={BLUE_L} shineAt={fMin + 6} glow={BLUE} />
        </Slam>
      </div>
      {/* los tres Minis (ilustración) */}
      {MINIS.map((m, i) => {
        const at = fMin + 2 + i * 4;
        const mail = fCor + i * 3;
        const bob = Math.sin((frame + i * 9) / 9) * 6;
        return (
          <div key={i} style={{ position: "absolute", left: m.x, top: 450, width: 280, height: 330, borderRadius: 28, background: "rgba(6,12,30,0.86)", border: `3px solid ${m.hue}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 34px ${m.hue}88`, opacity: frame >= at ? 1 : 0, scale: String(popSpring(frame, fps, at)) }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 26 + bob, display: "flex", justifyContent: "center" }}>
              <MiniBot size={190} hue={m.hue} blink={(frame + i * 13) % 50 < 4} />
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 16, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 54, color: "#fff" }}>MINI</div>
            {/* su propio correo */}
            <div style={{ position: "absolute", right: -22, top: -26, opacity: frame >= mail ? 1 : 0, scale: String(popSpring(frame, fps, mail)), rotate: `${8 + Math.sin(frame / 7 + i) * 6}deg`, filter: `drop-shadow(0 0 14px ${GOLD})` }}>
              <MailIcon size={96} color="#FFFFFF" flap={m.hue} />
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 828 }}>
        <Pill at={fCom} size={46} border={VIOLET_L} glow={VIOLET}>
          COMPAÑEROS DE IA
        </Pill>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 948, display: "flex", justifyContent: "center", opacity: frame >= fCor ? 1 : 0 }}>
        <Slam at={fCor} from={2.5} dur={5} rotate={5}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: FONT_HEAD, fontSize: 84, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, ${GOLD_L}, ${GOLD})`, padding: "0 36px 4px 22px", borderRadius: 18, rotate: "2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${GOLD}aa`, whiteSpace: "nowrap" }}>
            <MailIcon size={92} color="#FFFFFF" flap={BLUE} />
            CON SU PROPIO CORREO
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1092, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, color: BLUE_XL, opacity: frame >= fCor + 8 ? 0.95 : 0, scale: String(popSpring(frame, fps, fCor + 8)) }}>
        (su propia cuenta de Workspace · en prueba)
      </div>
      <Shockwave at={fMin} x={540} y={330} color={BLUE_L} max={420} />
      <Sparks at={fMin} x={540} y={330} n={26} seed="gmm" speed={24} colors={["#FFFFFF", BLUE_L, VIOLET_L, GOLD_L]} />
      <Shockwave at={fCor + 2} x={540} y={1000} color={GOLD_L} max={380} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — misión gta-fx «Lo útil · Claude, ya disponible» → «OpenAI, en prueba la semana que viene»; panel de
//    administración de Workspace: el interruptor de Claude se enciende y OpenAI queda «en prueba»; al acabar la misión,
//    el logo de OpenAI en 3D con «la semana que viene»
// =====================================================================
const Toggle: React.FC<{ on: number; color: string; disabled?: boolean }> = ({ on, color, disabled }) => (
  <div style={{ position: "relative", flex: "none", width: 132, height: 70, borderRadius: 35, background: on > 0.5 ? color : disabled ? "#2b3142" : "#3a4256", border: `4px solid ${disabled ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.6)"}`, boxShadow: on > 0.5 ? `0 0 26px ${color}` : "none" }}>
    <div style={{ position: "absolute", top: 5, left: 5 + on * 62, width: 52, height: 52, borderRadius: 26, background: disabled ? "#8b93a7" : "#fff", boxShadow: "0 3px 0 rgba(0,0,0,0.35)" }} />
  </div>
);

const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("util", q, startMs);
  const fUti = Math.max(0, w("util") - 2);
  const fWor = w("workspace") - 2;
  const fAct = w("activar") - 2;
  const fCla = w("claude") - 2;
  const fOpe = w("openai") - 2;
  const fPru = w("prueba") - 2;
  const fSem = w("semana") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const fxEnd = fxFrom + fxLen;
  const fOai3d = Math.max(fxEnd - 6, fOpe);
  const sh = useShake(fAct + 4, 9, 14);
  const on = interpolate(frame, [fAct + 2, fAct + 8], [0, 1], { ...clamp, easing: EASE_MOVE });
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fAct + 4, 0.035)) }}>
      <UhdPhoto dir={IMG} name="correo" dur={dur} zoom={[1.12, 1.24]} par={[-24, 24]} dim={0.6} tint={BLUE} />
      <Embers n={14} seed="gmu" size={0.55} opacity={0.45} speed={0.5} palette={BLUES} />
      <AiImageNote top={192} />
      <Bar active={2} />
      {/* etiqueta «LO ÚTIL» (consejo de TikTok: detalles útiles) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* misión gta-fx traducida: «Lo útil · Claude, ya disponible» → «OpenAI, en prueba la semana que viene» */}
      <GtaFx name="ia11-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* al acabar la misión: el logo de OpenAI en 3D, «la semana que viene» */}
      <Stage3D top={296} height={350} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={BLUE_XL}>
        {frame >= fOai3d ? (
          <Hero3D at={fOai3d} spin={0} sway={0.45} float={0.05} turn={-2}>
            <Logo3D slug="openai" size={2.9} />
          </Hero3D>
        ) : null}
      </Stage3D>
      <div style={{ position: "absolute", left: 0, right: 0, top: 640 }}>
        <Pill at={Math.max(fOai3d + 4, fSem - 2)} size={36} border={GOLD_L} glow={GOLD}>
          <ClockIcon size={40} color={GOLD_L} /> OPENAI: LA SEMANA QUE VIENE
        </Pill>
      </div>
      {/* panel de administración (ilustración) */}
      <div style={{ position: "absolute", left: 70, right: 70, top: 742, height: 432, borderRadius: 30, background: "rgba(8,14,32,0.92)", border: `3px solid ${BLUE_L}`, boxShadow: `0 12px 0 ${C.ink}, 0 0 40px ${BLUE}66`, opacity: frame >= Math.min(fWor, fAct - 6) ? 1 : 0, scale: String(popSpring(frame, fps, Math.min(fWor, fAct - 6))), overflow: "hidden" }}>
        <div style={{ height: 96, display: "flex", alignItems: "center", gap: 18, padding: "0 30px", background: "rgba(66,133,244,0.16)", borderBottom: "2px solid rgba(138,180,248,0.35)" }}>
          <BrandLogo slug="google" size={52} />
          <div style={{ fontFamily: FONT_HEAD, fontSize: 50, color: "#fff" }}>WORKSPACE</div>
          <div style={{ marginLeft: "auto", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 24, letterSpacing: "0.08em", color: BLUE_L }}>MODELOS DE IA</div>
        </div>
        {/* Claude: se activa */}
        <div style={{ height: 168, display: "flex", alignItems: "center", gap: 24, padding: "0 30px", borderBottom: "2px solid rgba(138,180,248,0.2)" }}>
          <div style={{ width: 96, height: 96, borderRadius: 22, background: "#1d1410", display: "flex", alignItems: "center", justifyContent: "center", border: `3px solid ${ORANGE}` }}>
            <BrandLogo slug="claude" size={66} />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 62, lineHeight: 1, color: "#fff" }}>CLAUDE</div>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 26, color: on > 0.5 ? YES : "rgba(255,255,255,0.55)", marginTop: 6 }}>{on > 0.5 ? "● ACTIVADO" : "DESACTIVADO"}</div>
          </div>
          <div style={{ marginLeft: "auto", scale: String(interpolate(frame, [fAct, fAct + 2, fAct + 6, fAct + 12], [1, 0.9, 1.1, 1], clamp)) }}>
            <Toggle on={on} color={YES} />
          </div>
        </div>
        {/* OpenAI: en prueba la semana que viene */}
        <div style={{ height: 168, display: "flex", alignItems: "center", gap: 24, padding: "0 30px", opacity: frame >= fOpe ? 1 : 0.35 }}>
          <div style={{ width: 96, height: 96, borderRadius: 22, background: "#111", display: "flex", alignItems: "center", justifyContent: "center", border: "3px solid #fff" }}>
            <BrandLogo slug="openai" size={62} color="#ffffff" />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 62, lineHeight: 1, color: "#fff" }}>OPENAI</div>
            <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 10, opacity: frame >= fPru ? 1 : 0, scale: String(popSpring(frame, fps, fPru)), transformOrigin: "left center" }}>
              <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 26, color: C.ink, background: GOLD, padding: "4px 14px", borderRadius: 8 }}>EN PRUEBA</div>
            </div>
          </div>
          <div style={{ marginLeft: "auto" }}>
            <Toggle on={0} color={GOLD} disabled />
          </div>
        </div>
      </div>
      <CircleMark at={fCla + 2} w={300} h={130} color={GOLD_L} width={8} style={{ left: 726, top: 852 }} />
      <Shockwave at={fAct + 4} x={850} y={928} color="#9BE7A9" max={300} />
      <Sparks at={fAct + 4} x={850} y={928} n={22} seed="gmt" speed={20} colors={["#FFFFFF", "#9BE7A9", BLUE_L]} />
      <Shockwave at={fSem} x={540} y={672} color={GOLD_L} max={300} width={14} />
      {/* degradado inferior: deja leer los subtítulos sobre la foto */}
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(3,7,22,0) 64%, rgba(3,7,22,0.7) 74%, rgba(3,7,22,0.85) 100%)" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — jugada maestra (caballo de ajedrez): nadie quiere casarse con un solo modelo; núcleo neuronal en 3D con
//    Gemini, Claude y OpenAI en órbita
// =====================================================================
const OrbitModels: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const t = Math.max(0, frame - at);
  const items: { slug: string; size: number }[] = [
    { slug: "gemini", size: 1.45 },
    { slug: "claude", size: 1.4 },
    { slug: "openai", size: 1.3 },
  ];
  return (
    <>
      <Hero3D at={at} spin={0.01} float={0.04} turn={-1}>
        <NeuralCore3D at={at} accent={BLUE} light={BLUE_L} radius={1.45} />
      </Hero3D>
      {items.map((it, i) => {
        const a = (i / items.length) * Math.PI * 2 + t * 0.045;
        return (
          <Hero3D key={it.slug} at={at + 3 + i * 4} spin={0} sway={0.3} float={0.03} turn={-1.2} position={[Math.cos(a) * 3.0, Math.sin(a) * 0.35 - 0.05, Math.sin(a) * 1.5]}>
            <Logo3D slug={it.slug} size={it.size} color={it.slug === "gemini" ? GEMINI : undefined} />
          </Hero3D>
        );
      })}
    </>
  );
};

const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("opinion", q, startMs);
  const fJug = Math.max(0, w("jugada") - 2);
  const fMae = w("maestra") - 2;
  const fNad = w("nadie") - 2;
  const fCas = w("casarse") - 2;
  const fSol = w("solo") - 2;
  const fMod = w("modelo") - 2;
  const sh = useShake(fMae, 10, 16);
  const shX = useShake(fMod + 4, 8, 12);
  const strike = interpolate(frame, [fMod + 2, fMod + 8], [0, 1], { ...clamp, easing: EASE_MOVE });
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shX.x}px ${sh.y + shX.y}px`, scale: String(punch(frame, fps, fMae, 0.05)) }}>
      <AbsoluteFill style={{ filter: "blur(4px)", scale: "1.06" }}>
        <UhdPhoto dir={IMG} name="nucleo" dur={dur} zoom={[1.25, 1.35]} par={[0, 0]} dim={0.6} tint={BLUE} />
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
      {/* varios modelos alrededor de un núcleo: no casarse con uno */}
      <Stage3D top={318} height={470} fov={30} camera={[0, 0.6, 8.6]} lookAt={[0, 0, 0]} fade={0} accent={BLUE} light={VIOLET_L}>
        <OrbitModels at={-4} />
      </Stage3D>
      {/* «JUGADA MAESTRA» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 780, display: "flex", justifyContent: "center", opacity: frame >= fJug ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fMae} r={320} color={GOLD_L} />
          <Slam at={fJug} from={2.4} dur={6} rotate={-5}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ filter: `drop-shadow(0 0 18px ${GOLD})`, scale: String(popSpring(frame, fps, fMae)) }}>
                <KnightIcon size={118} color={GOLD_L} />
              </div>
              <MetalText text="JUGADA MAESTRA" size={102} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fMae + 6} glow={GOLD} />
            </div>
          </Slam>
        </div>
      </div>
      {/* «nadie quiere casarse con un solo modelo» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 952, display: "flex", justifyContent: "center", alignItems: "center", gap: 16 }}>
        <div style={{ opacity: frame >= fCas ? 1 : 0, scale: String(popSpring(frame, fps, fCas)), rotate: `${Math.sin(frame / 6) * 8}deg` }}>
          <RingIcon size={88} />
        </div>
        <MaskLine delay={fNad - 2} size={66} shadow={C.ink}>
          NADIE QUIERE CASARSE
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1064, display: "flex", justifyContent: "center", opacity: frame >= fSol - 4 ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Slam at={fSol - 4} from={2.2} dur={5} rotate={4}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 82, lineHeight: 1.12, color: "#fff", background: NO, padding: "0 32px 4px", borderRadius: 16, rotate: "2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${NO}aa`, whiteSpace: "nowrap" }}>CON UN SOLO MODELO</div>
          </Slam>
          {/* tachado */}
          <svg width={720} height={140} viewBox="0 0 720 140" style={{ position: "absolute", left: "50%", top: "50%", marginLeft: -360, marginTop: -70, overflow: "visible" }}>
            <path d="M 18 104 L 702 36" stroke="#fff" strokeWidth={16} strokeLinecap="round" strokeDasharray={700} strokeDashoffset={700 * (1 - strike)} style={{ filter: `drop-shadow(0 0 10px ${NO})` }} />
            <path d="M 18 104 L 702 36" stroke={C.ink} strokeWidth={5} strokeLinecap="round" strokeDasharray={700} strokeDashoffset={700 * (1 - strike)} opacity={0.5} />
          </svg>
        </div>
      </div>
      <Shockwave at={fMae} x={540} y={850} color={GOLD_L} max={480} />
      <Sparks at={fMae} x={540} y={850} n={30} seed="gmo" speed={26} colors={["#FFFFFF", GOLD_L, BLUE_L, VIOLET_L]} />
      <Shockwave at={fMod + 4} x={540} y={1120} color={NO_L} max={380} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿Dejarías trabajar a un Mini en tu equipo? logo de Gemini en 3D + toque en SÍ y en NO (la decisión es tuya)
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fMin = w("mini") - 2;
  const fEqu = w("equipo") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const tapA = fEqu + 6; // toca el SÍ
  const tapB = tapA + 14; // y el NO: no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fEqu - 6, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fEqu - 6, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="oficina" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.55} tint={BLUE} />
      <Embers n={16} seed="gmz" size={0.55} opacity={0.45} speed={0.5} palette={BLUES} />
      <AiImageNote top={192} />
      <Bar active={4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center" }}>
        <MaskLine delay={0} size={84} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22 }}>
          ¿Dejarías trabajar
        </MaskLine>
        <MaskLine delay={Math.max(2, fMin - 4)} size={84} color={BLUE_L} shadow={C.ink}>
          a un Mini en tu equipo?
        </MaskLine>
      </div>
      {/* logo real de Gemini en 3D y un Mini (ilustración) */}
      <Stage3D top={450} height={440} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={VIOLET_L}>
        <Hero3D at={-6} spin={0} sway={0.5} float={0.06} turn={-1.4} flips={[fEqu]} position={[-1.2, 0, 0]}>
          <Logo3D slug="gemini" size={2.6} color={GEMINI} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 590, top: 520 + Math.sin(frame / 9) * 8, opacity: frame >= fMin ? 1 : 0, scale: String(popSpring(frame, fps, fMin)), rotate: `${Math.sin(frame / 11) * 5}deg` }}>
        <MiniBot size={280} hue={BLUE} blink={frame % 46 < 4} />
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
      <Shockwave at={tapA} x={300} y={995} color="#9BE7A9" max={260} width={18} />
      <Shockwave at={tapB} x={780} y={995} color={NO_L} max={260} width={18} />
      {frame >= fEqu - 6 && frame < tapB + 16 ? <Tap x={tx} y={ty} down={(frame >= tapA - 2 && frame < tapA + 4) || (frame >= tapB - 2 && frame < tapB + 4)} opacity={interpolate(frame, [tapB + 8, tapB + 16], [1, 0], clamp)} /> : null}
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
          <div style={{ fontFamily: FONT_HEAD, fontSize: 76, lineHeight: 1.15, color: "#fff", background: BLUE, padding: "0 30px 4px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${BLUE}` }}>
            TE LEO EN COMENTARIOS
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 930, top: 1100, scale: String(frame >= fCom - 2 ? popSpring(frame, fps, fCom - 2) : 0), rotate: `${Math.sin(frame / 5) * 5}deg` }}>
        <CommentBubble w={130} />
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 1226, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 19, lineHeight: 1.3, color: "#fff", opacity: lerp(frame, 10, 20, 0, 0.8) }}>
        Fuentes: anuncio de Google (9 dic. 2026) recogido por VentureBeat, MoneyToday, Futurum y MobileSyrup
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#030716" }}>
    <UhdPhoto dir={IMG} name="nucleo" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.4} tint={BLUE} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 22 }}>
        <MetalText text="GOOGLE" size={170} top="#FFFFFF" mid={BLUE_L} bot={BLUE} shineAt={-100} glow={BLUE} />
      </div>
    </div>
    <Stage3D left={40} top={560} width={1000} height={460} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={VIOLET_L}>
      <Hero3D at={-60} spin={0} float={0} rotation={[0.05, 0.32, 0]}>
        <Logo3D slug="gemini" size={2.9} color={GEMINI} />
      </Hero3D>
      <Hero3D at={-60} spin={0} float={0} position={[-3.3, -0.35, 0.4]} rotation={[0.05, 0.42, 0]}>
        <Logo3D slug="claude" size={1.65} />
      </Hero3D>
      <Hero3D at={-60} spin={0} float={0} position={[3.3, -0.35, 0.4]} rotation={[0.05, -0.38, 0]}>
        <Logo3D slug="openai" size={1.55} />
      </Hero3D>
    </Stage3D>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1040, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 104, lineHeight: 1, color: "#fff", WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke", textShadow: `0 8px 0 ${C.ink}` }}>
        <span style={{ color: ORANGE_L }}>CLAUDE</span> Y OPENAI
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 138, lineHeight: 1.1, color: "#fff", background: GEM_GRAD, padding: "0 48px 6px", borderRadius: 24, rotate: "-3deg", boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${VIOLET}aa`, whiteSpace: "nowrap" }}>DENTRO DE GEMINI</div>
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT_HEAD, fontSize: 64, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, ${GOLD_L}, ${GOLD})`, padding: "0 34px 4px 20px", borderRadius: 16, rotate: "2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${GOLD}aa`, whiteSpace: "nowrap" }}>
        <MailIcon size={70} color="#FFFFFF" flap={BLUE} />+ MINIS CON SU PROPIO CORREO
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
  { key: "minis", firstSeg: "minis", C: Minis, Enter: glitchOut, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: glitchIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: glitchOut, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: glitchIn, overlap: TEAR, sfx: null },
];

const CUT_SFX: Record<string, string> = { lema: TRANS_SFX.glitch, minis: TRANS_SFX.glitch, util: TRANS_SFX.glitch, opinion: TRANS_SFX.glitch, cierre: TRANS_SFX.glitch };

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const cTap = at("cierre", "equipo") + 4;
  return (
    <>
      {/* gancho: glitch + golpe, Claude, OpenAI, «dentro de Gemini» y el agente */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.glitch} volume={0.42} />
      <Sfx at={Math.max(1, at("hook", "google"))} src="pop" volume={0.3} />
      <Sfx at={at("hook", "claude") - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("hook", "openai") - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("hook", "dentro") - 6} src="riser" volume={0.2} />
      <Sfx at={at("hook", "dentro") + 2} src="impact" volume={0.42} />
      <Sfx at={at("hook", "gemini") - 2} src="ding" volume={0.26} />
      <Sfx at={at("hook", "agente") - 2} src="blip" volume={0.26} />
      {/* corte «glitch» en cada cambio de escena */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("minis") + 14} src="stamp" volume={0.4} />
      <Sfx at={at("minis", "mundo") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("minis", "minis") - 2} src="impact" volume={0.4} />
      {[0, 1, 2].map((i) => (
        <Sfx key={i} at={at("minis", "minis") + 4 * i} src="pop" volume={0.26} />
      ))}
      <Sfx at={at("minis", "correo") - 2} src="ding" volume={0.32} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "activar") + 2} src="blip" volume={0.36} />
      <Sfx at={at("util", "prueba") - 2} src="pop" volume={0.26} />
      <Sfx at={at("util", "semana") - 2} src="whoosh" volume={0.24} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "jugada") - 2} src="riser" volume={0.2} />
      <Sfx at={at("opinion", "maestra") - 2} src="impact" volume={0.42} />
      <Sfx at={at("opinion", "casarse") - 2} src="ding" volume={0.24} />
      <Sfx at={at("opinion", "modelo") + 2} src="whoosh_down" volume={0.32} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 14} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
