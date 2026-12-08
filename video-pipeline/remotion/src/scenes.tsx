/**
 * HISTORIA: «Muse, el agente de IA de Meta, ya está disponible en España y en la Unión Europea» — versión «Muse en
 * Europa» con clips reales (IA · 8 dic 2026). Mismo guion y misma voz que remotion/examples/meta-muse-ue-scenes.tsx
 * (stories/2026-12-07-ia-2) y las mismas fuentes: sala de prensa de Meta (7 dic.), Reuters e Infobae.
 * - Imágenes: clips de Mixkit con licencia «Mixkit Stock Video Free License» (uso comercial, sin atribución obligatoria),
 *   comprobada en la página de cada clip (lista en stories/2026-12-08-muse-europa/script.json → "clips"). Se recortan a
 *   vertical con ffmpeg en remotion/public/img/muse-eu (no se suben al repo). No se usa Pinterest: sus imágenes no
 *   tienen licencia para reutilizarlas.
 * - Animaciones propias: la bandera real de España ondeando dentro del círculo de 12 estrellas de la UE, postales de
 *   París y Ámsterdam (clips en marcos), tarjetas de tareas con mini clips (compra, viajes, reembolsos), móvil real en
 *   tarjeta 3D, logo de Meta en 3D, núcleo de IA, candado y monedas 3D, diálogo de permiso, «MI OPINIÓN» y toque en SÍ/NO.
 * - El templo del fondo del cierre es el Sagrat Cor del Tibidabo (Barcelona), no la Sagrada Família: no se rotula.
 * - Dos efectos gta-fx en español (los del vídeo del 7 dic.): sello «CONFIRMADO · Meta · 7 dic. 2026» y contador «18+».
 * - «Pide permiso antes de pagar» es lo que promete Meta; en pantalla va como «SEGÚN META» porque Reuters contó (18 nov.)
 *   que en pruebas internas Muse reservó un Airbnb sin permiso. Por eso la opinión aconseja no darle los pagos el día 1.
 */
import React, { useId } from "react";
import { AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Coins3D, Hero3D, Logo3D, NeuralCore3D, Padlock3D, PhotoCard3D, Stage3D } from "./models3d";
import { Glint } from "./photo";
import { CircleMark, Glitchy, makeEnter, PixelBurst, TRANS_SFX } from "./transitions";

const CLIPS = "muse-eu"; // clips de Mixkit recortados (script.json → "clips"): remotion/public/img/muse-eu, no se suben al repo

const DATE = "7 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={5} label="NOTICIA IA" date={DATE} />;
const BLUE = "#0866FF"; // azul de Meta
const BLUE_L = "#6EB0FF";
const CYAN = "#2FE0FF";
const CYAN_L = "#B8F4FF";
const GOLD = "#FFC94A";
const GOLD_L = "#FFE7A3";
const EU_GOLD = "#FFCC00"; // estrellas de la bandera europea
const OK_GREEN = "#2EE6A0";
const RED = "#FF3B4E";
const RED_L = "#FF8A96";
const BLUES: [string, string, string] = ["#FFFFFF", BLUE_L, BLUE];
const GOLDS: [string, string, string] = ["#FFFFFF", GOLD_L, GOLD];
const CYANS: [string, string, string] = ["#FFFFFF", CYAN_L, CYAN];

// transiciones del tema: glitch digital en azul Meta (IA) y escáner cian en la escena de los datos
const Open = makeEnter("glitch", -1, BLUE, BLUE_L, -3);
const glitchIn = makeEnter("glitch", 1, BLUE, BLUE_L);
const glitchOut = makeEnter("glitch", -1, BLUE, BLUE_L);
const scanIn = makeEnter("scan", 1, CYAN, CYAN_L);
const scanOut = makeEnter("scan", -1, CYAN, CYAN_L);

const svgId = (raw: string) => raw.replace(/[^a-zA-Z0-9_-]/g, "");

// clip de Mixkit (vídeo real, sin sonido) que llena su caja
const Clip: React.FC<{ name: string; style?: React.CSSProperties }> = ({ name, style }) => (
  <OffthreadVideo src={staticFile(`img/${CLIPS}/${name}.mp4`)} muted style={{ width: "100%", height: "100%", objectFit: "cover", ...style }} />
);

// fondo de escena con un clip real: zoom lento + tinte de color + oscurecido arriba y abajo (como UhdPhoto)
const ClipBg: React.FC<{ name: string; dur: number; zoom?: [number, number]; dim?: number; tint?: string }> = ({ name, dur, zoom = [1.04, 1.14], dim = 0.4, tint = BLUE }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, Math.max(1, dur)], zoom, clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#02030a" }}>
      <AbsoluteFill style={{ scale: String(z) }}>
        <Clip name={name} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(160deg, ${tint}38, transparent 55%, ${tint}1f)`, mixBlendMode: "soft-light" }} />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(2,4,14,${Math.min(0.9, 0.5 + dim * 0.4)}) 0%, rgba(2,4,14,${dim}) 24%, rgba(2,4,14,${dim * 0.55}) 52%, rgba(2,4,14,${Math.min(0.94, dim + 0.5)}) 100%)`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 78% 62% at 50% 45%, transparent 55%, rgba(0,0,8,0.62) 100%)" }} />
    </AbsoluteFill>
  );
};

const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(3,10,30,0.88)",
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

// señal de «prohibido» que se dibuja (aro + barra)
const NoSign: React.FC<{ at: number; size: number; x: number; y: number; color?: string; stroke?: number }> = ({ at, size, x, y, color = RED, stroke = 28 }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0) return null;
  const c = size / 2;
  const R = c - stroke / 2 - 6;
  const L = 2 * Math.PI * R;
  const ring = interpolate(t, [0, 9], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const bar = interpolate(t, [5, 11], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const d = R * Math.SQRT1_2;
  const s = interpolate(t, [0, 4, 9], [1.3, 0.95, 1], clamp);
  return (
    <svg width={size} height={size} style={{ position: "absolute", left: x - c, top: y - c, overflow: "visible", scale: String(s), filter: `drop-shadow(0 0 18px ${color}) drop-shadow(0 6px 0 ${C.ink})` }}>
      <circle cx={c} cy={c} r={R} fill="none" stroke={color} strokeWidth={stroke} strokeDasharray={L} strokeDashoffset={L * (1 - ring)} transform={`rotate(-135 ${c} ${c})`} strokeLinecap="round" />
      {bar > 0 ? <line x1={c - d} y1={c - d} x2={c - d + 2 * d * bar} y2={c - d + 2 * d * bar} stroke={color} strokeWidth={stroke} strokeLinecap="round" /> : null}
    </svg>
  );
};

// ---------- iconos ----------
const starPts = (cx: number, cy: number, R: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = ((-90 + i * 36) * Math.PI) / 180;
    const r = i % 2 === 0 ? R : R * 0.382;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");

// las 12 estrellas de la Unión Europea, que aparecen una a una formando el círculo
const EuStars: React.FC<{ at: number; x: number; y: number; r: number; star: number; stagger?: number; disc?: boolean; discAt?: number }> = ({ at, x, y, r, star, stagger = 1.2, disc = true, discAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const size = (r + star) * 2 + 20;
  const c = size / 2;
  const dAt = discAt ?? at - 4;
  const discS = popSpring(frame, fps, dAt);
  return (
    <svg width={size} height={size} style={{ position: "absolute", left: x - c, top: y - c, overflow: "visible" }}>
      {disc ? <circle cx={c} cy={c} r={(r + star + 4) * discS} fill="rgba(0,40,140,0.72)" stroke={BLUE_L} strokeWidth={4} opacity={frame >= dAt ? 1 : 0} /> : null}
      {Array.from({ length: 12 }, (_, i) => {
        const t0 = at + i * stagger;
        if (frame < t0) return null;
        const s = popSpring(frame, fps, t0);
        const a = ((-90 + i * 30) * Math.PI) / 180;
        const sx = c + r * Math.cos(a);
        const sy = c + r * Math.sin(a);
        return <polygon key={i} points={starPts(0, 0, star)} fill={EU_GOLD} transform={`translate(${sx} ${sy}) scale(${s})`} style={{ filter: `drop-shadow(0 0 8px ${EU_GOLD})` }} />;
      })}
    </svg>
  );
};

// postal de una ciudad de la UE: clip real (o foto fija) en un marco blanco, con el nombre y un sello de la UE
const Postcard: React.FC<{ at: number; name?: string; still?: string; label: string; x: number; y: number; w: number; rot: number; from?: [number, number] }> = ({ at, name, still, label, x, y, w, rot, from = [0, 220] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const p = interpolate(frame, [at, at + 10], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const pad = Math.round(w * 0.05);
  const iw = w - pad * 2;
  const ih = Math.round((iw * 4) / 3);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        padding: pad,
        paddingBottom: pad + 54,
        background: "#F7F3EA",
        borderRadius: 10,
        translate: `${from[0] * (1 - p)}px ${from[1] * (1 - p) + Math.sin((frame - at) / 9) * 6}px`,
        rotate: `${rot + (1 - p) * rot * 1.5}deg`,
        scale: String(popSpring(frame, fps, at)),
        boxShadow: `0 16px 0 ${C.ink}, 0 0 46px rgba(0,0,0,0.55)`,
      }}
    >
      <div style={{ width: iw, height: ih, overflow: "hidden", borderRadius: 4, background: "#000" }}>
        {still ? <Img src={staticFile(`img/${CLIPS}/${still}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : name ? <Clip name={name} /> : null}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: pad + 6, textAlign: "center", fontFamily: FONT_HEAD, fontSize: Math.round(w * 0.15), lineHeight: 1, color: C.ink }}>{label}</div>
      <svg width={64} height={64} viewBox="0 0 64 64" style={{ position: "absolute", right: -16, top: -16, filter: `drop-shadow(0 4px 0 ${C.ink})` }}>
        <circle cx={32} cy={32} r={30} fill="#003399" stroke={EU_GOLD} strokeWidth={3} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = ((-90 + i * 30) * Math.PI) / 180;
          return <polygon key={i} points={starPts(32 + 19 * Math.cos(a), 32 + 19 * Math.sin(a), 4.2)} fill={EU_GOLD} />;
        })}
      </svg>
    </div>
  );
};

const CartIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M 6 14 H 20 L 32 64 H 80 L 91 30 H 26" fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    <circle cx={38} cy={82} r={8} fill={color} />
    <circle cx={74} cy={82} r={8} fill={color} />
  </svg>
);

const PlaneIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ rotate: "45deg" }}>
    <path d="M 50 4 C 55 4 57 11 57 17 V 40 L 93 61 V 71 L 57 60 V 80 L 69 88 V 95 L 50 90 L 31 95 V 88 L 43 80 V 60 L 7 71 V 61 L 43 40 V 17 C 43 11 45 4 50 4 Z" fill={color} />
  </svg>
);

// recibo con una moneda «€» que vuelve (reembolso)
const RefundIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M 14 6 H 62 V 92 L 54 86 L 46 92 L 38 86 L 30 92 L 22 86 L 14 92 Z" fill={color} />
    <line x1={24} y1={24} x2={52} y2={24} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
    <line x1={24} y1={38} x2={46} y2={38} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
    <line x1={24} y1={52} x2={40} y2={52} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
    <circle cx={70} cy={66} r={25} fill={OK_GREEN} stroke={C.ink} strokeWidth={4} />
    <text x={70} y={79} textAnchor="middle" fontFamily={FONT_HEAD} fontSize={34} fill={C.ink}>
      €
    </text>
    <path d="M 52 40 Q 70 30 88 44" fill="none" stroke={OK_GREEN} strokeWidth={6} strokeLinecap="round" />
    <path d="M 46 33 L 52 42 L 61 36" fill="none" stroke={OK_GREEN} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PhoneIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <rect x={11} y={3} width={18} height={34} rx={4} fill="none" stroke={color} strokeWidth={3.5} />
    <circle cx={20} cy={31} r={2} fill={color} />
  </svg>
);

const WebIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={20} r={15} fill="none" stroke={color} strokeWidth={3.5} />
    <ellipse cx={20} cy={20} rx={6.5} ry={15} fill="none" stroke={color} strokeWidth={3} />
    <line x1={5} y1={20} x2={35} y2={20} stroke={color} strokeWidth={3} />
  </svg>
);

const LockIcon: React.FC<{ size: number; color?: string }> = ({ size, color = GOLD }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <path d="M 12 18 V 12 A 8 8 0 0 1 28 12 V 18" fill="none" stroke="#E6ECF5" strokeWidth={4} />
    <rect x={7} y={17} width={26} height={20} rx={4} fill={color} />
    <circle cx={20} cy={25} r={3} fill={C.ink} />
    <rect x={18.5} y={26} width={3} height={6} rx={1.5} fill={C.ink} />
  </svg>
);

const UserDataIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M 18 6 H 62 L 82 26 V 94 H 18 Z" fill={color} />
    <path d="M 62 6 V 26 H 82" fill="#C9D6EA" />
    <circle cx={50} cy={46} r={12} fill={BLUE} />
    <path d="M 28 80 Q 30 62 50 62 Q 70 62 72 80 Z" fill={BLUE} />
  </svg>
);

const MegaphoneIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M 14 40 H 30 L 72 16 V 84 L 30 60 H 14 Z" fill={color} strokeLinejoin="round" />
    <path d="M 30 60 L 38 86 H 50 L 44 62" fill={color} />
    <path d="M 82 36 Q 92 50 82 64" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />
  </svg>
);

const CheckIcon: React.FC<{ size: number; color?: string }> = ({ size, color = C.ink }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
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

// tarjeta de pago genérica (sin marca ni números)
const PayCard: React.FC<{ w: number }> = ({ w }) => {
  const h = w * 0.63;
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: w * 0.06, background: `linear-gradient(135deg, ${BLUE} 0%, #0A2A7A 60%, #061235 100%)`, border: `3px solid ${BLUE_L}`, boxShadow: `0 14px 0 ${C.ink}, 0 0 50px ${BLUE}`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: "-30%", top: "-60%", width: "80%", height: "220%", rotate: "25deg", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent)" }} />
      <div style={{ position: "absolute", left: w * 0.08, top: h * 0.3, width: w * 0.16, height: h * 0.22, borderRadius: 8, background: `linear-gradient(135deg, ${GOLD_L}, ${GOLD})` }} />
      <div style={{ position: "absolute", left: w * 0.08, top: h * 0.64, fontFamily: FONT_BODY, fontWeight: 900, fontSize: w * 0.085, letterSpacing: "0.12em", color: "rgba(255,255,255,0.85)" }}>•••• •••• •••• ••••</div>
    </div>
  );
};

// hoja de calendario «DÍA 1»
const DayOne: React.FC<{ w: number }> = ({ w }) => (
  <div style={{ width: w, borderRadius: 22, overflow: "hidden", background: "#fff", boxShadow: `0 12px 0 ${C.ink}, 0 0 40px rgba(255,255,255,0.35)` }}>
    <div style={{ height: w * 0.26, background: RED, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: w * 0.17, color: "#fff" }}>DÍA</div>
    <div style={{ height: w * 0.62, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: w * 0.56, lineHeight: 1, color: C.ink }}>1</div>
  </div>
);

// cursor de toque (círculo blanco)
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <div style={{ position: "absolute", left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: 38, background: "rgba(255,255,255,0.28)", border: "6px solid #fff", boxShadow: `0 0 0 4px ${C.ink}`, scale: String(down ? 0.8 : 1), opacity }} />
);

// =====================================================================
// 1. GANCHO — se abre con un glitch azul: logo de Meta en 3D + «MUSE», «YA DISPONIBLE», bandera de España y las
//    12 estrellas de la UE
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fAge = w("agente") - 2;
  const fMeta = w("meta") - 2;
  const fDis = w("disponible") - 2;
  const fEsp = w("espana") - 2;
  const fUni = w("union") - 2;
  const fEur = w("europea") - 2;
  const shA = useShake(fDis, 10, 16);
  const shB = useShake(fUni + 10, 9, 14);
  const z = punch(frame, fps, fDis, 0.05) * punch(frame, fps, fUni + 10, 0.04);
  const split = frame >= fDis ? interpolate(frame, [fDis, fDis + 9], [16, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ background: "#020615" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <ClipBg name="bg-ciudad" dur={dur} zoom={[1.04, 1.16]} dim={0.42} tint={BLUE} />
          <Embers n={26} seed="msh" size={0.75} opacity={0.55} speed={0.8} palette={BLUES} />
          <Glint at={fUni + 6} color={BLUE_L} />
        </Open>
        {/* logo real de Meta en 3D + «MUSE» (visible desde el primer fotograma) */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 226, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
              <div style={{ position: "relative", width: 250, height: 180, flex: "none" }}>
                <Stage3D width={330} height={260} left={-40} top={-40} fov={24} fade={0} accent={BLUE} light={BLUE_L}>
                  <Hero3D at={-8} spin={0} sway={0.5} flips={[fMeta, fDis - 2]} float={0} turn={-1.2}>
                    <Logo3D slug="meta" size={5.2} />
                  </Hero3D>
                </Stage3D>
              </div>
              <MetalText text="MUSE" size={176} top="#FFFFFF" mid="#CFE3FF" bot={BLUE} shineAt={16} split={split * 0.5} glow={BLUE} />
            </div>
          </Slam>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 438 }}>
          <Pill at={fAge} size={38}>
            EL AGENTE DE IA DE <span style={{ color: BLUE_L }}>META</span>
          </Pill>
        </div>
        {/* «ya está disponible» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 540, display: "flex", justifyContent: "center", opacity: frame >= fDis ? 1 : 0 }}>
          <div style={{ position: "relative" }}>
            <Starburst at={fDis} r={330} color={BLUE_L} />
            <Slam at={fDis} from={3} dur={5} rotate={-10}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 112, lineHeight: 1.12, color: C.ink, background: C.yellow, padding: "0 42px 4px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)`, whiteSpace: "nowrap" }}>
                YA DISPONIBLE
              </div>
            </Slam>
          </div>
        </div>
        {/* España: la bandera real ondeando (clip de Mixkit) dentro del círculo de 12 estrellas de la UE */}
        <EuStars at={fUni} discAt={fEsp - 4} x={540} y={900} r={160} star={26} />
        <div style={{ position: "absolute", left: 540 - 128, top: 900 - 128, width: 256, height: 256, borderRadius: 128, overflow: "hidden", border: `5px solid ${GOLD_L}`, boxShadow: "0 0 40px rgba(241,191,0,0.55)", opacity: frame >= fEsp ? 1 : 0, scale: String(popSpring(frame, fps, fEsp)) }}>
          <Clip name="card-espana" />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 900 - 30, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 58, lineHeight: 1, color: "#fff", textShadow: `0 4px 0 ${C.ink}, 0 0 18px rgba(0,0,0,0.7)`, opacity: frame >= fEsp + 2 ? interpolate(frame, [fUni + 4, fUni + 12], [1, 0], clamp) : 0, scale: String(popSpring(frame, fps, fEsp + 2)) }}>
          ESPAÑA
        </div>
        {/* postales de ciudades de la UE (clips de Mixkit) que llegan con «Unión Europea» */}
        <Postcard at={fUni + 2} name="card-paris" label="PARÍS" x={34} y={704} w={250} rot={-9} from={[-420, 140]} />
        <Postcard at={fUni + 6} name="card-amsterdam" label="ÁMSTERDAM" x={796} y={692} w={250} rot={8} from={[420, 140]} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1096, display: "flex", justifyContent: "center", opacity: frame >= fUni ? 1 : 0 }}>
          <Slam at={fUni} from={2.4} dur={6}>
            <Glitchy at={fEur} dur={10}>
              <MetalText text="Y EN LA UE" size={130} top="#FFFFFF" mid={GOLD_L} bot={EU_GOLD} shineAt={fEur + 8} glow={BLUE} />
            </Glitchy>
          </Slam>
        </div>
        <Shockwave at={fMeta + 2} x={330} y={316} color={BLUE_L} max={260} width={14} />
        <Shockwave at={fDis} x={540} y={600} color={BLUE_L} />
        <Shockwave at={fUni + 10} x={540} y={900} color={GOLD_L} max={420} />
        <Sparks at={fDis} x={540} y={600} n={30} seed="mhd" speed={26} colors={["#FFFFFF", GOLD_L, BLUE_L, BLUE]} />
        <Sparks at={fUni + 10} x={540} y={900} n={34} seed="mhu" speed={26} colors={["#FFFFFF", GOLD_L, EU_GOLD]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="7 DIC 2026" />
      </div>
      <WhiteFlash at={fDis} peak={0.3} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro azul sobre la ciudad desenfocada)
// =====================================================================
const Lema: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const id = svgId(useId());
  const fMenos = wordF("lema", "menos", startMs);
  const sh = useShake(fMenos - 2, 9, 16);
  const sweep = lerp(frame, 0, dur, 0, 1, EASE_MOVE);
  const ang = lerp(frame, 0, dur, 0, 560, Easing.bezier(0.2, 0.75, 0.3, 1));
  const R = 230;
  const L = 2 * Math.PI * R;
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fMenos - 2, 0.05)) }}>
      <AbsoluteFill style={{ filter: "blur(5px)", scale: "1.08" }}>
        <ClipBg name="bg-ciudad" dur={dur} zoom={[1.18, 1.26]} dim={0.5} tint={BLUE} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <defs>
            <filter id={`${id}g`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
          </defs>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#020a22" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#0b1d4a" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={BLUE} strokeWidth="44" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" filter={`url(#${id}g)`} opacity={0.75} />
          <circle cx="280" cy="280" r={R} fill="none" stroke={BLUE} strokeWidth="34" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" />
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
// 3. QUÉ HACE — sello gta-fx «CONFIRMADO · Meta · 7 dic. 2026»; tarjetas «compra», «reserva viajes» y «reclama
//    reembolsos»; el núcleo de IA (Muse) las conecta y «POR TI»
// =====================================================================
const TaskTile: React.FC<{ at: number; x: number; y: number; clip: string; icon: React.ReactNode; label: React.ReactNode; done?: number; hue: string }> = ({ at, x, y, clip, icon, label, done, hue }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const ok = done !== undefined && frame >= done;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 300, height: 236, scale: String(popSpring(frame, fps, at)), translate: `0 ${interpolate(frame, [at, at + 8], [40, 0], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) })}px` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 26, overflow: "hidden", background: "rgba(3,10,30,0.92)", border: `4px solid ${ok ? OK_GREEN : hue}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 ${ok ? 46 : 30}px ${ok ? OK_GREEN : hue}88` }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 148, overflow: "hidden" }}>
          <Clip name={clip} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 14, top: 112, width: 74, height: 74, borderRadius: 37, background: hue, border: `4px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
      <div style={{ position: "absolute", left: 96, right: 10, top: 152, height: 80, display: "flex", alignItems: "center", fontFamily: FONT_HEAD, fontSize: 36, lineHeight: 1, color: "#fff", textShadow: `0 3px 0 ${C.ink}` }}>{label}</div>
      {ok ? (
        <div style={{ position: "absolute", right: -16, top: -16, width: 62, height: 62, borderRadius: 31, background: OK_GREEN, border: `4px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", scale: String(popSpring(frame, fps, done ?? 0)) }}>
          <CheckIcon size={38} />
        </div>
      ) : null}
    </div>
  );
};

const Que: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("que", q, startMs);
  const fNo = w("no") - 2;
  const fCom = w("compra") - 2;
  const fRsv = w("reserva") - 2;
  const fRec = w("reclama") - 2;
  const fPor = w("por") - 2;
  const stampFrom = Math.max(0, fNo - 2);
  const stampLen = 72; // el sello se va antes de que llegue Muse
  const fCore = Math.min(stampFrom + stampLen - 4, fPor - 10);
  const sh = useShake(stampFrom + 12, 8, 12);
  const shP = useShake(fPor, 10, 16);
  const tiles = [
    { x: 60, at: fCom, hue: BLUE_L, clip: "tile-compra", icon: <CartIcon size={50} color={C.ink} />, label: "COMPRA" },
    { x: 390, at: fRsv, hue: CYAN, clip: "tile-viajes", icon: <PlaneIcon size={50} color={C.ink} />, label: "RESERVA VIAJES" },
    { x: 720, at: fRec, hue: GOLD, clip: "tile-reembolso", icon: <RefundIcon size={56} color={C.ink} />, label: "RECLAMA REEMBOLSOS" },
  ];
  const core = { x: 540, y: 860 };
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shP.x}px ${sh.y + shP.y}px`, scale: String(punch(frame, fps, stampFrom + 12, 0.03) * punch(frame, fps, fPor, 0.05)) }}>
      <ClipBg name="bg-tecleo" dur={dur} zoom={[1.04, 1.14]} dim={0.5} tint={BLUE} />
      <Embers n={18} seed="mqe" size={0.6} opacity={0.5} speed={0.6} palette={BLUES} />
      <Bar active={1} />
      {/* «no solo responde»: la burbuja de chat se queda corta */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", alignItems: "center", gap: 18 }}>
        <div style={{ opacity: frame >= fNo ? 1 : 0, scale: String(popSpring(frame, fps, fNo)), rotate: `${Math.sin(frame / 6) * 4}deg` }}>
          <CommentBubble w={96} />
        </div>
        <MaskLine delay={fNo} size={88} shadow={C.ink}>
          No solo responde…
        </MaskLine>
      </div>
      {/* líneas de energía del núcleo (Muse) a cada tarea */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {tiles.map((t, i) => {
          const t0 = Math.max(fCore + 4 + i * 3, t.at + 2);
          const p = interpolate(frame, [t0, t0 + 8], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
          if (p <= 0) return null;
          const x2 = t.x + 150;
          const y2 = 606;
          return (
            <line key={i} x1={core.x} y1={core.y - 120} x2={core.x + (x2 - core.x) * p} y2={core.y - 120 + (y2 - core.y + 120) * p} stroke={BLUE_L} strokeWidth={8} strokeLinecap="round" strokeDasharray="4 18" strokeDashoffset={-frame * 3} style={{ filter: `drop-shadow(0 0 10px ${BLUE})` }} />
          );
        })}
      </svg>
      {tiles.map((t, i) => (
        <TaskTile key={t.label} at={t.at} x={t.x} y={374} hue={t.hue} clip={t.clip} icon={t.icon} label={t.label} done={Math.max(fCore + 12 + i * 3, t.at + 10)} />
      ))}
      {/* sello gta-fx traducido: «CONFIRMADO · Fuente: Meta · Anunciado · 7 dic. 2026 · Muse ya está disponible en la UE» */}
      <GtaFx name="ia7b-sello" from={stampFrom} durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))} style={{ translate: "0 -110px" }} />
      <Sparks at={stampFrom + 12} x={540} y={760} n={26} seed="mst" speed={22} colors={["#FFFFFF", CYAN_L, "#2EC4B6"]} />
      {/* el núcleo de IA (Muse) aparece cuando se va el sello y hace las tareas «por ti» */}
      <Stage3D top={core.y - 250} height={460} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={BLUE_L}>
        <Hero3D at={fCore} spin={0.02} float={0.06} turn={-1.2}>
          <NeuralCore3D at={fCore} accent={BLUE} light={BLUE_L} radius={1.55} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1084, display: "flex", justifyContent: "center", opacity: frame >= fPor ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fPor} r={300} color={BLUE_L} />
          <Slam at={fPor} from={2.6} dur={6} rotate={-6}>
            <MetalText text="POR TI" size={150} top="#FFFFFF" mid="#CFE3FF" bot={BLUE} shineAt={fPor + 8} glow={BLUE} />
          </Slam>
        </div>
      </div>
      <Shockwave at={fCore + 2} x={core.x} y={core.y} color={BLUE_L} max={380} />
      <Sparks at={fPor} x={540} y={1150} n={32} seed="mpt" speed={26} colors={["#FFFFFF", BLUE_L, BLUE, GOLD_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — «GRATIS», contador gta-fx «18+», la app en el móvil (tarjeta 3D) y la web, y el diálogo de permiso
//    antes de pagar
// =====================================================================
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("util", q, startMs);
  const fGra = w("gratis") - 2;
  const fMov = w("movil") - 2;
  const fWeb = w("web") - 2;
  const fPide = w("pide") - 2;
  const fPer = w("permiso") - 2;
  const fPag = w("pagar") - 2;
  const fxFrom = Math.max(0, fGra - 4);
  const fxLen = Math.max(1, Math.min(126, dur - fxFrom));
  const sideOut = interpolate(frame, [fPide - 4, fPide + 4], [1, 0], clamp);
  const sh = useShake(fPer, 8, 12);
  const dlgS = popSpring(frame, fps, fPide);
  const glowOk = interpolate(frame, [fPag, fPag + 6], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fPer, 0.04)) }}>
      <ClipBg name="bg-barcelona" dur={dur} zoom={[1.04, 1.12]} dim={0.5} tint={BLUE} />
      <Embers n={14} seed="mut" size={0.55} opacity={0.45} speed={0.5} palette={BLUES} />
      <Bar active={2} />
      {/* etiqueta «LO ÚTIL» (consejo de TikTok: detalles útiles) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* «gratis» (con planes de pago si lo usas mucho) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 340, display: "flex", justifyContent: "center", opacity: frame >= fGra ? 1 : 0 }}>
        <Slam at={fGra} from={2.6} dur={6} rotate={-5}>
          <MetalText text="GRATIS" size={120} top="#FFFFFF" mid="#C9FFE9" bot={OK_GREEN} shineAt={fGra + 8} glow={OK_GREEN} />
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 478, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 28, color: "#fff", opacity: frame >= fGra + 8 ? 0.9 : 0, textShadow: `0 2px 0 ${C.ink}` }}>
        (hay planes de pago si lo usas mucho)
      </div>
      {/* contador gta-fx traducido: «Muse · Unión Europea · 18+ · años o más, gratis · En iPhone, Android y muse.ai» */}
      <GtaFx name="ia7b-contador" from={fxFrom} durationInFrames={fxLen} />
      {/* la app en el móvil (fotograma real de Mixkit en tarjeta 3D) y la web */}
      <div style={{ position: "absolute", inset: 0, opacity: sideOut }}>
        <Stage3D left={590} width={470} top={510} height={560} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={BLUE_L}>
          <Hero3D at={fGra + 8} spin={0} sway={0.3} float={0.05} turn={-1.4} scale={1.45} flips={[fMov]}>
            <PhotoCard3D dir={CLIPS} name="still-scroll" width={1.9} accent={BLUE} />
          </Hero3D>
        </Stage3D>
        <div style={{ position: "absolute", left: 590, width: 470, top: 1068, display: "flex", justifyContent: "center", gap: 14 }}>
          <Pill at={fMov} size={32} style={{ display: "flex" }}>
            <PhoneIcon size={36} /> MÓVIL
          </Pill>
          <Pill at={fWeb} size={32} style={{ display: "flex" }}>
            <WebIcon size={36} /> WEB
          </Pill>
        </div>
      </div>
      {/* diálogo de permiso antes de pagar (ilustración, sin precios) */}
      {frame >= fPide ? (
        <div style={{ position: "absolute", left: 110, width: 860, top: 600, scale: String(dlgS), opacity: Math.min(1, dlgS * 1.5) }}>
          <div style={{ borderRadius: 34, background: "rgba(6,12,32,0.95)", border: `4px solid ${BLUE_L}`, boxShadow: `0 14px 0 ${C.ink}, 0 0 60px ${BLUE}`, padding: "34px 40px 36px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ width: 96, height: 96, borderRadius: 24, background: "#11214d", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
                <LockIcon size={74} />
              </div>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 66, lineHeight: 1.05, color: "#fff" }}>
                MUSE TE PIDE <span style={{ color: frame >= fPer ? C.yellow : "#fff" }}>PERMISO</span>
              </div>
            </div>
            <div style={{ marginTop: 18, fontFamily: FONT_BODY, fontWeight: 800, fontSize: 38, color: "#C9D6EA" }}>antes de hacer un pago por ti</div>
            <div style={{ marginTop: 28, display: "flex", gap: 24 }}>
              <div style={{ flex: 1, height: 104, borderRadius: 22, background: BLUE, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: 50, color: "#fff", boxShadow: `0 6px 0 ${C.ink}, 0 0 ${20 + 40 * glowOk}px ${BLUE}`, scale: String(1 + 0.03 * glowOk * Math.sin(frame / 3)) }}>PERMITIR</div>
              <div style={{ flex: 1, height: 104, borderRadius: 22, background: "#3A3F55", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: 50, color: "#fff", boxShadow: `0 6px 0 ${C.ink}` }}>CANCELAR</div>
            </div>
          </div>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1090 }}>
        <Pill at={fPer + 8} size={33} bg={C.yellow} color={C.ink} border={C.ink} glow={GOLD}>
          <CheckIcon size={33} /> SEGÚN META, TÚ DECIDES CADA PAGO
        </Pill>
      </div>
      <Shockwave at={fPer} x={540} y={760} color={BLUE_L} max={420} />
      <Sparks at={fGra} x={540} y={400} n={28} seed="mug" speed={24} colors={["#FFFFFF", "#C9FFE9", OK_GREEN]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. TUS DATOS — escáner cian: logo de Meta, candado 3D y «tus datos» que no llegan a «anuncios»
// =====================================================================
const Datos: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("datos", q, startMs);
  const fMeta = w("meta") - 2;
  const fTus = w("tus") - 2;
  const fDat = w("datos") - 2;
  const fNo = w("no") - 2;
  const fAnu = w("anuncios") - 2;
  const sh = useShake(fNo + 4, 10, 16);
  const A = { x: 250, y: 990 };
  const B = { x: 830, y: 990 };
  // paquetes de datos que salen hacia «anuncios» y se quedan a mitad de camino (bloqueados)
  const N = 5;
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fNo + 4, 0.05)) }}>
      <ClipBg name="bg-amsterdam" dur={dur} zoom={[1.04, 1.12]} dim={0.56} tint={CYAN} />
      <Embers n={14} seed="mda" size={0.55} opacity={0.45} speed={0.5} palette={CYANS} />
      <Bar active={3} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", alignItems: "center", gap: 22, opacity: frame >= fMeta ? 1 : 0 }}>
        <div style={{ scale: String(popSpring(frame, fps, fMeta)) }}>
          <BrandLogo slug="meta" size={78} />
        </div>
        <MaskLine delay={fMeta} size={88} shadow={C.ink}>
          Meta asegura:
        </MaskLine>
      </div>
      {/* candado 3D (cerrado) */}
      <Stage3D top={318} height={470} fov={30} camera={[0, 0, 10]} fade={0} accent={CYAN} light={CYAN_L}>
        <Hero3D at={0} spin={0} sway={0.35} float={0.06} turn={-1.4} scale={1.5} flips={[fNo + 2]}>
          <Padlock3D at={0} color={GOLD} accent={CYAN} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 0, right: 0, top: 786 }}>
        <Pill at={fTus} size={40} border={CYAN_L} glow={CYAN}>
          TUS DATOS EN <span style={{ color: CYAN_L }}>MUSE</span>
        </Pill>
      </div>
      {/* origen: tus datos → destino: anuncios (bloqueado) */}
      {[
        { p: A, at: fDat, label: "TUS DATOS", color: CYAN, icon: <UserDataIcon size={120} /> },
        { p: B, at: fDat + 4, label: "ANUNCIOS", color: RED, icon: <MegaphoneIcon size={120} /> },
      ].map((b) => (
        <div key={b.label} style={{ position: "absolute", left: b.p.x - 120, top: b.p.y - 100, width: 240, opacity: frame >= b.at ? 1 : 0, scale: String(popSpring(frame, fps, b.at)) }}>
          <div style={{ width: 200, height: 200, margin: "0 auto", borderRadius: 100, background: "rgba(3,10,30,0.88)", border: `6px solid ${b.color}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 40px ${b.color}` }}>{b.icon}</div>
        </div>
      ))}
      {Array.from({ length: N }, (_, i) => {
        const t0 = fDat + 6 + i * 4;
        const stop = fNo + 4;
        const p = interpolate(frame, [t0, t0 + 18], [0, 1], { ...clamp, easing: Easing.bezier(0.45, 0, 0.55, 1) });
        if (frame < t0) return null;
        const blocked = frame >= stop;
        const pp = blocked ? Math.min(p, 0.42) : p;
        if (!blocked && p >= 1) return null;
        const x = A.x + 110 + (B.x - A.x - 220) * pp;
        const y = A.y - 30 + Math.sin(i * 1.7) * 26;
        return <div key={i} style={{ position: "absolute", left: x - 16, top: y - 16, width: 32, height: 32, borderRadius: 8, background: CYAN_L, opacity: blocked ? interpolate(frame, [stop, stop + 10], [1, 0], clamp) : 1, boxShadow: `0 0 18px ${CYAN}` }} />;
      })}
      <NoSign at={fNo} size={190} x={540} y={960} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1120, display: "flex", justifyContent: "center", opacity: frame >= fNo ? 1 : 0 }}>
        <Slam at={fNo} from={2.4} dur={6} rotate={-4}>
          <Glitchy at={fAnu} dur={10}>
            <MetalText text="NO VAN A SUS ANUNCIOS" size={86} top="#FFFFFF" mid={CYAN_L} bot={CYAN} shineAt={fAnu + 6} glow={CYAN} />
          </Glitchy>
        </Slam>
      </div>
      <PixelBurst at={fNo + 4} x={540} y={960} seed="mdb" n={32} colors={["#FFFFFF", CYAN_L, CYAN, RED_L]} />
      <Shockwave at={fNo + 4} x={540} y={960} color={RED_L} max={300} width={16} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. MI OPINIÓN — tarjeta «MI OPINIÓN», «es útil», «pero…» la tarjeta de pago tachada el «DÍA 1» + consejo
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("opinion", q, startMs);
  const fUti = w("util") - 2;
  const fPero = w("pero") - 2;
  const fPag = w("pagos") - 2;
  const fPri = w("primer") - 2;
  const fDia = w("dia") - 2;
  const sh = useShake(fDia + 2, 10, 16);
  const cardIn = interpolate(frame, [fPero + 2, fPero + 12], [-560, 0], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const cardPush = interpolate(frame, [fPag, fPag + 8, fDia + 2, fDia + 8], [0, 70, 70, 0], { ...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1) });
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fDia + 2, 0.05)) }}>
      <AbsoluteFill style={{ filter: "blur(4px)", scale: "1.06" }}>
        <ClipBg name="bg-pago" dur={dur} zoom={[1.1, 1.18]} dim={0.56} tint={BLUE} />
      </AbsoluteFill>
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
      <div style={{ position: "absolute", left: 0, right: 0, top: 350, display: "flex", justifyContent: "center", alignItems: "center", gap: 18 }}>
        <div style={{ width: 92, height: 92, borderRadius: 46, background: OK_GREEN, display: "flex", alignItems: "center", justifyContent: "center", opacity: frame >= fUti ? 1 : 0, scale: String(popSpring(frame, fps, fUti)), boxShadow: `0 6px 0 ${C.ink}` }}>
          <CheckIcon size={62} />
        </div>
        <MaskLine delay={fUti} size={112} shadow={C.ink}>
          Es útil
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 482, textAlign: "center" }}>
        <MaskLine delay={fPero} size={74} color={BLUE_L} shadow={C.ink}>
          pero mis pagos…
        </MaskLine>
      </div>
      {/* tarjeta de pago que va hacia el «DÍA 1»… y se tacha */}
      <div style={{ position: "absolute", left: 80, top: 640, translate: `${cardIn + cardPush}px 0`, rotate: "-8deg", opacity: frame >= fPero + 2 ? 1 : 0 }}>
        <PayCard w={440} />
      </div>
      <div style={{ position: "absolute", left: 650, top: 600, rotate: "6deg", opacity: frame >= fPag - 6 ? 1 : 0, scale: String(popSpring(frame, fps, fPag - 6)) }}>
        <DayOne w={300} />
      </div>
      <NoSign at={fDia + 2} size={330} x={300} y={780} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000, display: "flex", justifyContent: "center", opacity: frame >= fDia + 2 ? 1 : 0 }}>
        <Slam at={fDia + 2} from={2.4} dur={6} rotate={-5}>
          <MetalText text="EL PRIMER DÍA, NO" size={104} top="#FFFFFF" mid={RED_L} bot={RED} shineAt={fDia + 10} glow={RED} />
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1140 }}>
        <Pill at={fPag + 2} size={32} bg={C.yellow} color={C.ink} border={C.ink} glow={GOLD}>
          <CheckIcon size={32} /> CONSEJO: EMPIEZA CON TAREAS SIN PAGOS
        </Pill>
      </div>
      <Shockwave at={fPri} x={800} y={770} color={GOLD_L} max={260} width={14} />
      <Shockwave at={fDia + 2} x={300} y={780} color={RED_L} />
      <Sparks at={fDia + 2} x={300} y={780} n={30} seed="mop" speed={26} colors={["#FFFFFF", RED_L, RED, GOLD_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. CIERRE — ¿dejarías que una IA compre por ti? monedas 3D + toque en «SÍ» / «NO»
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fCom = w("compre") - 2;
  const fTe = w("te") - 2;
  const fComent = w("comentarios");
  const fTap = fCom + 12;
  const tx = lerp(frame, fCom - 4, fTap - 2, 960, 330, EASE_MOVE);
  const ty = lerp(frame, fCom - 4, fTap - 2, 1250, 990, EASE_MOVE);
  const press = interpolate(frame, [fTap - 2, fTap, fTap + 3, fTap + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <ClipBg name="bg-tibidabo" dur={dur} zoom={[1.04, 1.14]} dim={0.52} tint={BLUE} />
      <Embers n={14} seed="mci" size={0.55} opacity={0.45} speed={0.5} palette={GOLDS} />
      <Bar active={5} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center" }}>
        <MaskLine delay={0} size={100} shadow={C.ink}>
          ¿Dejarías que una IA
        </MaskLine>
        <MaskLine delay={4} size={100} color={BLUE_L} shadow={C.ink}>
          compre por ti?
        </MaskLine>
      </div>
      <Stage3D top={540} height={350} fov={26} camera={[0, 1.6, 7.2]} lookAt={[0, 0.85, 0]} fade={0} accent={GOLD} light={GOLD_L}>
        <Hero3D at={0} spin={0} float={0} turn={0} sway={0.18}>
          <Coins3D at={-2} stacks={[4, 7, 10]} stagger={0.45} symbol="€" spacing={2.1} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 120, right: 120, top: 905, display: "flex", gap: 40, justifyContent: "center" }}>
        {[
          { t: "SÍ", c: BLUE },
          { t: "NO", c: "#3A3F55" },
        ].map((b, i) => (
          <div
            key={b.t}
            style={{
              position: "relative",
              width: 330,
              height: 170,
              borderRadius: 30,
              background: b.c,
              border: "4px solid #ffffff55",
              color: "#fff",
              fontFamily: FONT_HEAD,
              fontSize: 108,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              scale: String(popSpring(frame, fps, 6 + i * 4) * (i === 0 ? press : 1 + 0.03 * Math.sin((frame + 10) / 5))),
              boxShadow: `0 0 ${i === 0 && frame >= fTap ? 70 : 40}px ${b.c}`,
            }}
          >
            {b.t}
            {i === 0 && frame >= fTap ? (
              <div style={{ position: "absolute", right: -18, top: -18, width: 66, height: 66, borderRadius: 33, background: OK_GREEN, display: "flex", alignItems: "center", justifyContent: "center", scale: String(popSpring(frame, fps, fTap)) }}>
                <CheckIcon size={40} />
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <Shockwave at={fTap} x={330} y={990} color={BLUE_L} max={300} width={20} />
      <Sparks at={fTap} x={330} y={990} n={22} seed="m7t" speed={20} dur={16} colors={["#FFFFFF", BLUE_L, BLUE, GOLD_L]} />
      {frame >= fCom - 4 && frame < fTap + 16 ? <Tap x={tx} y={ty} down={frame >= fTap - 2 && frame < fTap + 4} opacity={interpolate(frame, [fTap + 8, fTap + 16], [1, 0], clamp)} /> : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1112, display: "flex", justifyContent: "center" }}>
        <Slam at={fTe} from={2.4} dur={5} rotate={-8}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 76, lineHeight: 1.15, color: "#fff", background: BLUE, padding: "0 30px 4px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${BLUE}` }}>
            TE LEO EN COMENTARIOS
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 930, top: 1100, scale: String(frame >= fComent - 2 ? popSpring(frame, fps, fComent - 2) : 0), rotate: `${Math.sin(frame / 5) * 5}deg` }}>
        <CommentBubble w={130} />
      </div>
      {[0, 1, 2].map((k) => {
        const t0 = fComent + k * 5;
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
        Fuentes: sala de prensa de Meta (7 dic.) · Reuters (7 dic.) · Infobae (7 dic.) · Vídeos: Mixkit
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#020615" }}>
    <Img src={staticFile(`img/${CLIPS}/still-barcelona.jpg`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", scale: "1.05" }} />
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${BLUE}38, transparent 55%, ${BLUE}1f)`, mixBlendMode: "soft-light" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,4,14,0.66) 0%, rgba(2,4,14,0.32) 26%, rgba(2,4,14,0.22) 52%, rgba(2,4,14,0.82) 100%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 22 }}>
        <div style={{ position: "relative", width: 270, height: 200, flex: "none" }}>
          <Stage3D width={350} height={280} left={-40} top={-40} fov={24} fade={0} accent={BLUE} light={BLUE_L}>
            <Hero3D at={-60} spin={0} float={0} rotation={[0.1, -0.38, 0]}>
              <Logo3D slug="meta" size={5.2} />
            </Hero3D>
          </Stage3D>
        </div>
        <MetalText text="MUSE" size={210} top="#FFFFFF" mid="#CFE3FF" bot={BLUE} shineAt={-100} glow={BLUE} />
      </div>
      <div style={{ marginTop: 20, fontFamily: FONT_HEAD, fontSize: 134, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 46px 4px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)`, whiteSpace: "nowrap" }}>
        YA EN ESPAÑA
      </div>
    </div>
    {/* postales de la UE (fotogramas de los clips) y la bandera real dentro de las 12 estrellas */}
    <Postcard at={-60} still="still-paris" label="PARÍS" x={36} y={866} w={250} rot={-9} />
    <Postcard at={-60} still="still-amsterdam" label="ÁMSTERDAM" x={794} y={854} w={250} rot={8} />
    <EuStars at={-60} x={540} y={1030} r={170} star={28} />
    <div style={{ position: "absolute", left: 540 - 136, top: 1030 - 136, width: 272, height: 272, borderRadius: 136, overflow: "hidden", border: `5px solid ${GOLD_L}`, boxShadow: "0 0 40px rgba(241,191,0,0.55)" }}>
      <Img src={staticFile(`img/${CLIPS}/still-espana.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1030 - 36, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 72, lineHeight: 1, color: "#fff", textShadow: `0 5px 0 ${C.ink}, 0 0 22px rgba(0,0,0,0.75)` }}>Y LA UE</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1268, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_HEAD, fontSize: 70, color: "#fff", background: BLUE, padding: "4px 34px 8px", borderRadius: 20, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${BLUE}` }}>
        EL AGENTE DE IA DE META
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1430, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: "#fff", textShadow: `0 3px 0 ${C.ink}` }}>
      COMPRA, RESERVA Y RECLAMA <span style={{ color: BLUE_L }}>POR TI</span>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", opacity: 0.8 }}>
      NOTICIA IA · EN MENOS DE 1 MINUTO
    </div>
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, Enter: glitchIn, overlap: TEAR, sfx: null },
  { key: "que", firstSeg: "que", C: Que, Enter: glitchOut, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: glitchIn, overlap: TEAR, sfx: null },
  { key: "datos", firstSeg: "datos", C: Datos, Enter: scanIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: scanOut, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: glitchOut, overlap: TEAR, sfx: null },
];

const CUT_SFX: Record<string, string> = { lema: TRANS_SFX.glitch, que: TRANS_SFX.glitch, util: TRANS_SFX.glitch, datos: TRANS_SFX.scan, opinion: TRANS_SFX.scan, cierre: TRANS_SFX.glitch };

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  return (
    <>
      {/* gancho: glitch + golpe, «ya disponible», bandera y las 12 estrellas de la UE */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.glitch} volume={0.42} />
      <Sfx at={at("hook", "agente") - 2} src="pop" volume={0.26} />
      <Sfx at={at("hook", "disponible") - 4} src="whoosh" volume={0.3} />
      <Sfx at={at("hook", "disponible") - 2} src="impact" volume={0.4} />
      <Sfx at={at("hook", "espana") - 2} src="pop" volume={0.3} />
      <Sfx at={at("hook", "union") - 2} src="shimmer" volume={0.3} />
      <Sfx at={at("hook", "union") + 2} src="whoosh" volume={0.26} />
      <Sfx at={at("hook", "union") + 6} src="whoosh" volume={0.22} />
      <Sfx at={at("hook", "union") + 10} src="impact" volume={0.36} />
      <Sfx at={at("hook", "europea") - 2} src="glitch" volume={0.26} />
      {/* corte en cada cambio de escena: glitch o escáner */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={at("que", "no") + 6} src="stamp" volume={0.42} />
      <Sfx at={at("que", "compra") - 2} src="pop" volume={0.3} />
      <Sfx at={at("que", "reserva") - 2} src="pop" volume={0.3} />
      <Sfx at={at("que", "reclama") - 2} src="pop" volume={0.3} />
      <Sfx at={at("que", "por") - 14} src="riser" volume={0.18} />
      <Sfx at={at("que", "por") - 2} src="impact" volume={0.4} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "gratis") - 2} src="cash" volume={0.3} />
      <Sfx at={at("util", "18") - 2} src="tick" volume={0.28} />
      <Sfx at={at("util", "movil") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("util", "web") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "pide") - 2} src="blip" volume={0.32} />
      <Sfx at={at("util", "permiso") - 2} src="lock" volume={0.34} />
      <Sfx at={at("util", "pagar") - 2} src="ding" volume={0.28} />
      <Sfx at={at("datos", "meta") - 2} src="pop" volume={0.28} />
      <Sfx at={at("datos", "datos") - 2} src="scan" volume={0.26} />
      <Sfx at={at("datos", "no") - 2} src="stamp" volume={0.42} />
      <Sfx at={at("datos", "no") + 4} src="impact" volume={0.36} />
      <Sfx at={at("datos", "anuncios") - 2} src="glitch" volume={0.28} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "util") - 2} src="ding" volume={0.28} />
      <Sfx at={at("opinion", "pero") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("opinion", "pagos") - 2} src="whoosh" volume={0.22} />
      <Sfx at={at("opinion", "primer") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "dia")} src="stamp" volume={0.42} />
      <Sfx at={at("opinion", "dia") + 6} src="pop" volume={0.26} />
      <Sfx at={at("cierre", "dejarias") - 2} src="pop" volume={0.3} />
      <Sfx at={at("cierre", "compre") + 10} src="pop" volume={0.38} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
