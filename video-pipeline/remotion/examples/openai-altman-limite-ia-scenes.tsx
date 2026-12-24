/**
 * HISTORIA: «El jefe de OpenAI pide una agencia que ponga un límite a lo lista que puede ser la IA» (IA · 24 dic 2026).
 * - Sam Altman lo publicó el miércoles 23 dic en su cuenta de X: dice que los modelos ya son más listos que las personas en algunos
 *   aspectos importantes y que ese cambio «requiere la atención del Gobierno federal» de Estados Unidos.
 * - Pide una agencia federal centrada solo en el puñado de empresas con los sistemas más avanzados, que pueda inspeccionarlos y,
 *   con el tiempo, limitar lo listos que pueden ser respecto a las personas.
 * - Dice que OpenAI ha frenado mucho la mejora de sus modelos para centrarse en la seguridad (sin cifras ni fechas).
 * - Útil: es solo una propuesta. Nada cambia hoy para quien usa ChatGPT; una agencia nueva necesita una ley del Congreso.
 * - Opinión del canal, dicha como opinión: el límite hace falta, pero no deberían escribirlo las propias empresas.
 * Fuentes: X (Sam Altman), TechCrunch, SiliconANGLE, TheWrap, Yahoo News, Business Standard, Expansión.
 *
 * Estilo: «medidor de inteligencia», en azul con una única línea roja (el límite). Kit 3D nuevo: limit3d.tsx (cerebro, medidor con aro,
 * edificio de gobierno, torres, lupa, esfera de ritmo, móvil) y corte nuevo «level» en transitions.tsx. Logo real de OpenAI en 3D
 * (node src/tools/logos.mjs openai). Fotos UHD generadas con IA en local (./img.sh). Música a medida: tts/score.py.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { CommentBubble } from "./art";
import { Check3D, Shield3D } from "./blocks3d";
import { useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, TEAR, WhiteFlash } from "./fx";
import { Arrow3D, Doc3D, Pen3D } from "./gov3d";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, msToF, popSpring, seg, wordF } from "./lib";
import { Brain3D, Capitol3D, Dial3D, Gauge3D, Magnifier3D, Person3D, Phone3D, Pillar3D, Tower3D } from "./limit3d";
import { Glow3D, V3 } from "./models3d";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { Cam, projectCam, Reflect3D, Text3D, World3D } from "./print3d";
import { BrandLogo3D, Pedestal3D, RingTimer3D } from "./props3d";
import { makeEnter, PORTAL, TRANS_SFX } from "./transitions";

const IMG = "2026-12-24-ia"; // ./img.sh stories/2026-12-24-ia (laboratorio, gobierno, servidores)
const IMG_AYER = "2026-12-23-ia"; // hemiciclo y despacho vacíos (generados para el vídeo del 23 dic)
const IMG_CASA = "2026-12-23-videojuegos"; // salón de una casa (generado el 23 dic)
const PI = Math.PI;

// ---------- colores ----------
const BLUE = "#1F7BFF";
const BLUE_L = "#8FC4FF";
const BLUE_XL = "#E1F0FF";
const CYAN = "#39D0FF";
const RED = "#FF3B30";
const RED_L = "#FFB0A8";
const YES = "#2ECC71";
const GOLD = "#F7B733";
const GOLD_L = "#FFE08A";
const NIGHT = "#030713";
const LOGO_W = "#CDD3E2"; // con las luces queda blanco, sin quemarse
const WARM = "#BFD9FF";
const COOL = "#5FB4FF";
const BODY = "#7486A6"; // peanas
const EMB: [string, string, string] = ["#F0F7FF", "#8FC4FF", "#1F7BFF"];

// ---------- tiempos (fotogramas dentro de cada escena) ----------
const st = (id: string) => (id === "hook" ? 0 : seg(id).startMs - 160);
const W = (id: string, q: string, n = 0) => wordF(id, q, st(id), n);
const len = (a: string, b: string) => msToF(st(b)) - msToF(st(a));

const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={6} label="NOTICIA IA" date="24 DIC" />;

// ---------- transiciones ----------
const Open = makeEnter("glitch", 1, BLUE, BLUE_L, -3);
const levelIn = makeEnter("level", 1, BLUE, BLUE_XL);
const levelBack = makeEnter("level", -1, BLUE, BLUE_XL);
const portalIn = makeEnter("portal", 1, BLUE, BLUE_L);
const scanIn = makeEnter("scan", 1, BLUE, "#CFE6FF");
const tapeIn = makeEnter("tape", 1, RED, RED_L);
const glitchIn = makeEnter("glitch", -1, BLUE, BLUE_L);
const curtainIn = makeEnter("curtain", 1, "#0D3C9C", BLUE_L);

/** Altura a la que debe mirar la cámara para que el punto `p` caiga en la línea `py` de la pantalla. */
const aim = (cam: V3, p: V3, py: number, fov = 34): V3 => {
  let lo = -9;
  let hi = 12;
  for (let i = 0; i < 20; i++) {
    const m = (lo + hi) / 2;
    if (projectCam(p, { cam, look: [0, m, 0], fov }).y > py) hi = m;
    else lo = m;
  }
  return [0, (lo + hi) / 2, 0];
};
/** Cámara en órbita: ángulo, distancia y altura; la base (x, 0, 0) queda en la línea `floor` de la pantalla. */
const orbit = (a: number, d: number, h: number, floor: number, x = 0, fov = 34): Cam => {
  const cam: V3 = [Math.sin(a) * d, h, Math.cos(a) * d];
  const look = aim(cam, [0, 0, 0], floor, fov);
  return { cam: [cam[0] + x, cam[1], cam[2]], look: [look[0] + x, look[1], look[2]], fov };
};
/** Interpolación suave por tramos. */
const keys = (f: number, xs: number[], ys: number[], easing = Easing.bezier(0.45, 0, 0.3, 1)) => {
  const x = [...xs]; // si dos palabras caen muy juntas, separa los tramos para que siempre crezcan
  for (let i = 1; i < x.length; i++) x[i] = Math.max(x[i], x[i - 1] + 1);
  return interpolate(f, x, ys, { ...clamp, easing });
};
const SINE = Easing.inOut(Easing.sin);
const SWEEP = Easing.bezier(0.6, 0, 0.2, 1);
/** Botes amortiguados desde `t`. */
const bounce = (f: number, t: number, amp = 0.2, decay = 9, speed = 3.2) => (f >= t ? Math.abs(Math.sin((f - t) / speed)) * amp * Math.exp(-(f - t) / decay) : 0);

// ---------- piezas 2D ----------
const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(5,12,30,0.92)",
  border = BLUE_L,
  size = 38,
  glow = BLUE,
  color = "#fff",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", justifyContent: "center", opacity: frame >= at ? 1 : 0, scale: String(popSpring(frame, fps, at)), ...style }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_BODY, fontWeight: 900, fontSize: size, lineHeight: 1.15, color, background: bg, border: `3px solid ${border}`, padding: "9px 26px", borderRadius: 999, boxShadow: `0 0 30px ${glow}77, 0 8px 24px rgba(0,0,0,0.5)`, whiteSpace: "nowrap" }}>{children}</div>
    </div>
  );
};
type Tone = "blue" | "gold" | "red" | "white" | "green";
const TONES: Record<Tone, [string, string, string, string]> = {
  blue: ["#F3F9FF", "#8FC4FF", "#1F7BFF", BLUE],
  gold: ["#FFFBEA", GOLD_L, "#E08A1E", GOLD],
  red: ["#FFF1EF", "#FF9C93", "#F0302B", RED],
  white: ["#FFFFFF", "#EAF2FF", "#A9BEDD", "rgba(31,123,255,0.75)"],
  green: ["#F4FFF8", "#9CF0BD", "#1FB765", YES],
};
/** Titular metálico centrado que cae en `at` y (si se pide) sale en `out`. */
const Title: React.FC<{ text: string; at: number; size: number; top: number; out?: number; tone?: Tone; shine?: number }> = ({ text, at, size, top, out = 1e6, tone = "white", shine }) => {
  const frame = useCurrentFrame();
  if (frame >= out + 5) return null;
  const c = TONES[tone];
  const o = lerp(frame, out, out + 5, 0, 1, Easing.in(Easing.quad));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", translate: `0 ${-60 * o}px`, opacity: 1 - o }}>
      <Slam at={at} from={1.9} dur={6}>
        <MetalText text={text} size={size} top={c[0]} mid={c[1]} bot={c[2]} shineAt={shine ?? at + 8} glow={c[3]} />
      </Slam>
    </div>
  );
};
const Check: React.FC<{ size: number; color?: string }> = ({ size, color = YES }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <circle cx={20} cy={20} r={18} fill={color} />
    <path d="M 11 21 L 18 28 L 30 13" fill="none" stroke="#fff" strokeWidth={5.4} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <svg width={150} height={170} viewBox="0 0 150 170" style={{ position: "absolute", left: x - 52, top: y - 12, opacity, scale: String(down ? 0.86 : 1), transformOrigin: "52px 12px", filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.6))" }}>
    <path d="M 40 20 a 13 13 0 0 1 26 0 V 74 l 6 -1 a 12 12 0 0 1 14 9 l 5 0 a 12 12 0 0 1 13 9 l 4 0 a 12 12 0 0 1 12 13 l -2 26 a 34 34 0 0 1 -34 32 H 68 a 34 34 0 0 1 -28 -15 L 14 108 a 12 12 0 0 1 18 -16 l 8 8 Z" fill="#fff" stroke="#071226" strokeWidth={7} strokeLinejoin="round" />
  </svg>
);
const Note: React.FC<{ top?: number }> = ({ top = 160 }) => <AiImageNote top={top} align="right" text="FONDO GENERADO CON IA" />;
const vignette = (k = 0.7) => <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(3,7,20,${k}) 0%, rgba(3,7,20,0) 26%, rgba(3,7,20,0) 60%, rgba(3,7,20,${k * 1.1}) 78%, rgba(3,7,20,${k * 1.15}) 100%)` }} />;
/** Sombra desde los subtítulos (y 1290) hasta abajo: se pone encima del mundo 3D para apagar los reflejos del suelo. */
const capShade = (k = 0.5) => <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(3,6,16,0) 62.5%, rgba(3,6,16,${k}) 68%, rgba(3,6,16,${k}) 78%, rgba(3,6,16,${k * 1.2}) 100%)` }} />;
/** Cinta de texto con fondo (dato corto). */
const Tag: React.FC<{ at: number; top: number; children: React.ReactNode; bg?: string; color?: string; size?: number; rot?: number }> = ({ at, top, children, bg = `linear-gradient(180deg, ${GOLD_L}, ${GOLD})`, color = "#071226", size = 60, rot = -2 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>
    <Slam at={at} from={2.2} dur={5} rotate={-6}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT_HEAD, fontSize: size, lineHeight: 1.16, color, background: bg, padding: "0 30px 4px", borderRadius: 14, rotate: `${rot}deg`, boxShadow: `0 10px 0 ${C.ink}, 0 0 46px rgba(0,0,0,0.5)`, whiteSpace: "nowrap" }}>{children}</div>
    </Slam>
  </div>
);

// ---------- nodos que flotan al fondo (profundidad) ----------
const FLOAT: [number, number, number, number][] = [
  [-1.7, 1.62, -2.4, 0.06],
  [1.86, 1.75, -2.8, 0.07],
  [-2.05, 0.7, -3.2, 0.065],
  [2.05, 0.85, -2.2, 0.05],
  [-1.25, 1.9, -3.6, 0.055],
  [1.3, 2.0, -3.8, 0.055],
  [-2.4, 1.2, -4.2, 0.07],
];
const Nodes: React.FC<{ x?: number; color?: string }> = ({ x = 0, color = BLUE }) => {
  const f = useCurrentFrame();
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ color, emissive: new THREE.Color(BLUE), emissiveIntensity: 0.5, roughness: 0.35, clearcoat: 0.6 }), [color]);
  return (
    <>
      {FLOAT.map(([px, py, pz, s], i) => (
        <mesh key={i} material={m} position={[x + px, py + 0.12 * Math.sin(f / 14 + i * 1.7), pz]} rotation={[f / 30 + i, f / 24 + i * 2, 0]} scale={s}>
          <octahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </>
  );
};
/** Placa roja «LÍMITE» (letras claras sobre rojo oscuro: se lee sin quemarse). */
const LimitSign: React.FC<{ w?: number; text?: string }> = ({ w = 1.02, text = "LÍMITE" }) => {
  const plate = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#A80F0A", roughness: 0.45, clearcoat: 0.5, envMapIntensity: 0.4 }), []);
  const pale = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#F0DCD9", roughness: 0.6, envMapIntensity: 0.4 }), []);
  const edge = useMemo(() => new THREE.MeshBasicMaterial({ color: "#FF6A5E", toneMapped: false }), []);
  return (
    <group scale={w / 1.02}>
      <mesh material={edge} position={[0, 0, -0.02]}>
        <boxGeometry args={[1.08, 0.36, 0.05]} />
      </mesh>
      <mesh material={plate}>
        <boxGeometry args={[1.02, 0.3, 0.07]} />
      </mesh>
      <Text3D text={text} material={pale} mode="none" size={0.17} depth={0.025} bevel={0.005} position={[0, 0, 0.05]} />
    </group>
  );
};
/** Disco verde con el visto. */
const OkBadge: React.FC = () => (
  <>
    <mesh rotation={[PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.9, 0.9, 0.16, 48]} />
      <meshPhysicalMaterial color="#159A4C" emissive="#0E8A40" emissiveIntensity={0.35} roughness={0.35} clearcoat={0.8} />
    </mesh>
    <group position={[0, 0, 0.16]}>
      <Check3D />
    </group>
  </>
);
const OpenAi: React.FC<{ size?: number; depth?: number }> = ({ size = 1.2, depth = 0.3 }) => <BrandLogo3D slug="openai" size={size} depth={depth} color={LOGO_W} metal={0.12} rough={0.3} />;

// =====================================================================
// 1. GANCHO — el logo de OpenAI y un medidor con un cerebro que sube; el aro rojo «LÍMITE» se cierra y el cerebro choca contra él
// =====================================================================
const HK = { ope: W("hook", "openai"), pid: W("hook", "pide"), lim: W("hook", "limite"), lis: W("hook", "lista"), pue: W("hook", "puede"), ia: W("hook", "ia"), end: len("hook", "lema") };
const HIT1 = HK.lim + 2; // se cierra el aro
const HIT2 = HK.lis + 4; // el nivel sube de golpe y choca
const GH = 1.9;
const GR = 0.66;
const LIM = 0.8;
const GX = 0.66; // el medidor, a la derecha
const LX = -0.92; // el logo, a la izquierda
const TOP = 0.43; // nivel con el que el cerebro toca el aro
const hookLevel = (f: number) => {
  if (f < HIT1) return keys(f, [-6, HIT1 - 2, HIT1], [0.02, 0.27, 0.24]);
  if (f < HIT2) return keys(f, [HIT1, HIT1 + 4, HIT2 - 6, HIT2], [0.24, 0.2, 0.2, TOP], Easing.in(Easing.quad));
  const g = f - HIT2;
  return TOP - 0.055 * Math.exp(-g / 7) * Math.abs(Math.sin(g / 2.6)) - 0.018 * Math.abs(Math.sin(g / 3.1));
};
const brainY = (level: number, h = GH) => 0.1 + level * h + 0.2;
const hookCam = (f: number): Cam => {
  const a = keys(f, [-6, HIT1, HIT2, HK.end + 8], [-0.3, -0.04, 0.1, 0.24], SINE);
  const d = keys(f, [-4, HIT1 + 3, HIT2 - 4, HIT2 + 3, HK.end + 8], [11.8, 10.7, 10.9, 10.35, 10.2]);
  return orbit(a, d, 2.1, 1186, keys(f, [HIT1, HIT2 + 4], [-0.1, -0.03], SINE));
};
const HookWorld: React.FC = () => {
  const f = useCurrentFrame();
  const lv = hookLevel(f);
  const ring = f < HIT1 - 6 ? 0 : lerp(f, HIT1 - 6, HIT1, 0.02, 1, Easing.in(Easing.cubic));
  const k1 = f >= HIT1 ? Math.exp(-(f - HIT1) / 6) : 0;
  const k2 = f >= HIT2 ? Math.exp(-(f - HIT2) / 7) : 0;
  const heat = lerp(f, HIT2, HIT2 + 14, 0, 0.75) + 0.2 * k2;
  const ringY = 0.1 + LIM * GH;
  const sq = 1 - 0.16 * k2;
  return (
    <World3D {...hookCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.5} sun={[2.5, 6, 6]} bloom={0.75}>
      <Reflect3D y={0} strength={0.16} size={24} color="#03060f">
        {(m) => (
          <>
            <group position={[LX, 0, 0.35]}>
              <Pedestal3D h={0.32} r={0.5} color={BLUE} body={BODY} />
            </group>
            <group position={[LX - 0.1 * k1, 1.12 + 0.04 * Math.sin(f / 9) + bounce(f, HIT1, 0.24, 7, 3) + bounce(f, HIT2, 0.12, 6, 3), 0.35]} rotation={[0, 0.28 + 0.3 * Math.sin(f / 17), 0.1 * k1 * Math.sin((f - HIT1) / 2)]}>
              <OpenAi size={1.28} depth={0.34} />
            </group>
            <group position={[GX, 0, 0]} rotation={[0, 0, 0.02 * k2 * Math.sin((f - HIT2) * 1.6)]}>
              <group position={[0, brainY(lv) + 0.02 * Math.sin(f / 6), 0]} rotation={[0.1 * Math.sin(f / 11), -0.5 + f / 26, 0.05 * Math.sin(f / 8)]} scale={[0.62 * (2 - sq), 0.62 * sq, 0.6]}>
                <Brain3D glow={0.55 + 0.4 * k2} heat={heat} />
              </group>
              <Gauge3D level={lv} h={GH} r={GR} color={f >= HIT2 ? "#5A6BFF" : BLUE} light={BLUE_XL} limit={LIM} ring={ring} ringGlow={k1 + (f >= HIT2 ? 0.6 + 0.4 * Math.sin(f / 2.2) : 0)} />
              {f >= HIT1 - 2 && !m ? (
                <group position={[0, ringY + 0.02 + bounce(f, HIT2, 0.1, 6, 2.4), GR * 1.2 + 0.12]} rotation={[0, 0, 0.05 * k2 * Math.sin(f)]} scale={popSpring(f, 30, HIT1 - 2)}>
                  <LimitSign />
                </group>
              ) : null}
            </group>
          </>
        )}
      </Reflect3D>
      <Nodes />
      <Glow3D color={f >= HIT2 ? RED : BLUE} size={5.2} position={[GX, 1.3, -1.6]} opacity={0.5 + 0.35 * (k1 + k2)} />
      <pointLight position={[GX, 1.5, 1.8]} color={f >= HIT2 ? RED : CYAN} intensity={2.6 + 4 * k2} distance={4.5} />
    </World3D>
  );
};
const Hook: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(HIT1, 13, 14);
  const b = useShake(HIT2, 16, 18);
  const ringY = 0.1 + LIM * GH;
  const h1 = projectCam([GX, ringY, 0.4], hookCam(HIT1));
  const h2 = projectCam([GX, ringY, 0.4], hookCam(HIT2));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <Open>
        <AbsoluteFill style={{ background: NIGHT }}>
          <UhdPhoto dir={IMG} name="laboratorio" dur={dur} zoom={[1.08, 1.3]} par={[-28, 30]} dim={0.08} tint={BLUE} />
          {vignette(0.7)}
          <SpeedLines cx={760} cy={760} opacity={f < HIT1 ? 0.4 : lerp(f, HIT1, HIT1 + 5, 0.4, 0)} />
          <HookWorld />
          {capShade(0.6)}
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at 62% 42%, transparent 40%, #ff1408 140%)", opacity: f >= HIT2 ? 0.34 : 0, mixBlendMode: "screen" }} />
        </AbsoluteFill>
      </Open>
      <Shockwave at={HIT1} x={h1.x} y={h1.y} color={RED_L} max={760} width={28} />
      <Sparks at={HIT1} x={h1.x} y={h1.y} seed="m1" n={46} speed={32} colors={["#fff", RED_L, RED]} />
      <WhiteFlash at={HIT1} peak={0.44} dur={6} />
      <Shockwave at={HIT2} x={h2.x} y={h2.y} color="#fff" max={980} width={32} />
      <Sparks at={HIT2} x={h2.x} y={h2.y} seed="m2" n={60} speed={40} colors={["#fff", BLUE_L, RED_L, RED]} />
      <WhiteFlash at={HIT2} peak={0.5} dur={7} />
      <HookBadge label="ÚLTIMA HORA" date="24 DIC 2026" />
      <Note top={184} />
      <Title text="EL JEFE DE OPENAI" at={-6} size={130} top={212} out={HK.lis - 5} tone="white" shine={4} />
      <Title text="PIDE UN LÍMITE" at={HK.pid - 2} size={164} top={362} out={HK.lis - 5} tone="red" shine={HIT1 + 4} />
      <Title text="A LO LISTA QUE" at={HK.lis - 4} size={142} top={212} tone="white" shine={HIT2 + 2} />
      <Title text="PUEDE SER LA IA" at={HK.pue - 2} size={152} top={362} tone="blue" shine={HK.ia + 4} />
      <Pill at={8} size={40} style={{ position: "absolute", left: 0, right: 0, top: 1204, ...(f >= HK.pue ? { opacity: 0 } : {}) }}>
        <BrandLogo slug="openai" size={38} color="#fff" /> SAM ALTMAN, CEO DE OPENAI
      </Pill>
      <Pill at={HK.pue} size={40} border={RED_L} glow={RED} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        QUIERE UNA AGENCIA EN EE. UU.
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — cronómetro de neón con las piezas del vídeo en órbita
// =====================================================================
const LM = { menos: W("lema", "menos"), min: W("lema", "minuto"), dur: len("lema", "aviso") };
const RS = PORTAL.r; // 1 unidad = radio del aro
const LCAM_D = 1920 / (2 * RS * Math.tan((17 * PI) / 180));
const LCAM: Cam = { cam: [0, 0, LCAM_D], look: [0, 0, 0], fov: 34 };
const LYC = (960 - PORTAL.y) / RS;
const LemaWorld: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [-4, LM.dur - 4], [0, 1], { ...clamp, easing: Easing.bezier(0.4, 0, 0.5, 1) });
  const pale = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#D5E1F2", roughness: 0.5, clearcoat: 0.2, envMapIntensity: 0.5 }), []);
  const blue = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#3E90FF", roughness: 0.28, clearcoat: 1, emissive: "#1250C8", emissiveIntensity: 0.6 }), []);
  const items: React.ReactNode[] = [
    <group key="b" scale={0.36} rotation={[0.1, f / 9, 0]}>
      <Brain3D glow={0.5} />
    </group>,
    <group key="c" scale={0.27} position={[0, -0.26, 0]} rotation={[0.12, Math.sin(f / 9) * 0.5, 0]}>
      <Capitol3D />
    </group>,
    <group key="d" scale={0.31} rotation={[0, Math.sin(f / 8) * 0.5, 0]}>
      <Dial3D v={0.5 + 0.35 * Math.sin(f / 6)} />
    </group>,
    <group key="g" scale={0.3} position={[0, -0.32, 0]} rotation={[0.1, Math.sin(f / 7) * 0.4, 0]}>
      <Gauge3D level={0.45 + 0.15 * Math.sin(f / 5)} h={1.9} r={0.6} ring={1} ringGlow={0.5} />
    </group>,
    <group key="l" scale={0.4} rotation={[0, Math.sin(f / 7) * 0.7, -0.05]}>
      <OpenAi size={1.1} depth={0.26} />
    </group>,
  ];
  const pulse = 1 + 0.06 * Math.exp(-Math.max(0, f - LM.menos) / 5) * (f >= LM.menos ? 1 : 0);
  return (
    <World3D {...LCAM} warm="#D6E6FF" cool={COOL} env={0.65} sunK={1.2} bloom={0.8}>
      <group position={[0, LYC, 0]} scale={pulse}>
        <RingTimer3D p={p} r={1} color={BLUE} light={BLUE_L} />
        <Text3D text="<1" at={-2} stagger={2} mode="flip" material={blue} size={0.7} depth={0.18} bevel={0.024} position={[0, 0.17, 0.05]} rotation={[0, Math.sin(f / 15) * 0.22, 0]} />
        <Text3D text="MIN" at={2} stagger={1} mode="rise" material={pale} size={0.27} depth={0.06} bevel={0.01} position={[0, -0.38, 0.05]} rotation={[0, Math.sin(f / 15) * 0.14, 0]} />
        {items.map((it, i) => {
          const a = f / 21 + (i / items.length) * PI * 2 + 0.5;
          const s = popSpring(f, 30, 1 + i * 2);
          return (
            <group key={i} position={[Math.cos(a) * 1.6, -0.08 - Math.sin(a) * 0.86, Math.sin(a) * 1.7]} scale={s * 0.92}>
              {it}
            </group>
          );
        })}
      </group>
    </World3D>
  );
};
const LemaScene: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 60% at 50% ${PORTAL.y}px, #0f3f9e 0%, #071a44 52%, #030713 100%)` }}>
      <SpeedLines cx={PORTAL.x} cy={PORTAL.y} opacity={0.75} />
      <Embers n={30} seed="lm" size={0.9} speed={2.4} palette={EMB} />
      <LemaWorld />
      <Shockwave at={LM.menos} x={PORTAL.x} y={PORTAL.y} color={BLUE_L} max={760} width={26} />
      <Sparks at={LM.menos} x={540} y={1150} seed="lm2" n={34} speed={26} colors={["#fff", BLUE_L, BLUE]} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1004, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1.1, color: "#fff", textShadow: `0 5px 0 ${C.ink}`, scale: String(popSpring(f, 30, 1)) }}>TE LO CUENTO EN</div>
        <Slam at={LM.menos - 3} from={2.2} dur={6}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 116, lineHeight: 1.16, color: "#041433", background: `linear-gradient(180deg, ${BLUE_XL}, ${BLUE_L} 55%, ${BLUE})`, padding: "0 34px 6px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${BLUE}`, whiteSpace: "nowrap" }}>MENOS DE 1 MINUTO</div>
        </Slam>
      </div>
      <WhiteFlash at={dur - 1} peak={0.25} dur={5} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. EL AVISO — dos columnas: la del cerebro crece y pasa a la de la persona («en algunas cosas», según Altman)
// =====================================================================
const AV = { alt: W("aviso", "altman"), mod: W("aviso", "modelos"), sup: W("aviso", "superan"), per: W("aviso", "personas"), alg: W("aviso", "algunas"), imp: W("aviso", "importantes"), dur: len("aviso", "agencia") };
const CARD = 84; // la ficha gta-fx dura 2,8 s
const PASS = AV.sup + 4;
const avCam = (f: number): Cam =>
  orbit(keys(f, [0, PASS, AV.dur], [-0.26, 0.04, 0.24], SINE), keys(f, [0, PASS, CARD - 13, CARD + 1, AV.dur], [13, 12.3, 12.2, 10.6, 10.1]), 2.1, keys(f, [CARD - 13, CARD + 1], [868, 1166]));
const PX = 0.82;
const pilB = (f: number) => keys(f, [2, 14, PASS - 9, PASS, PASS + 5, AV.alg, AV.imp], [0.02, 0.16, 0.2, 0.92, 0.84, 0.88, 1.02]);
const AvWorld: React.FC = () => {
  const f = useCurrentFrame();
  const hP = keys(f, [0, 11], [0.02, 0.4]);
  const hB = pilB(f);
  const k = f >= PASS ? Math.exp(-(f - PASS) / 6) : 0;
  const shock = lerp(f, PASS, PASS + 6, 0, 1, Easing.out(Easing.quad));
  return (
    <World3D {...avCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.5} sun={[-2, 6, 6]} bloom={0.75}>
      <Reflect3D y={0} strength={0.16} size={18} color="#03060f">
        {() => (
          <>
            <group position={[-PX, 0, 0]}>
              <Pillar3D h={hP} color="#C7D6F2" body="#66758F" on={0.5} />
              <group position={[0, hP + 0.05 + bounce(f, PASS, 0.12, 5, 2.4), 0]} rotation={[0, 0.35 + 0.3 * shock, -0.05 * k]} scale={0.56 * popSpring(f, 30, 3)}>
                <Person3D wave={2.3 * shock} look={0.6 * shock} color="#C99B6B" />
              </group>
            </group>
            <group position={[PX, 0, 0]}>
              <Pillar3D h={hB} color={CYAN} body="#3C6FC4" on={0.8 + 0.6 * k} />
              <group position={[0, hB + 0.46 + 0.03 * Math.sin(f / 7), 0]} rotation={[0, -0.4 + f / 24, 0]} scale={(0.5 + 0.1 * k) * popSpring(f, 30, 6)}>
                <Brain3D glow={0.5 + 0.5 * k} />
              </group>
            </group>
            {f >= PASS - 4
              ? [0, 1, 2].map((i) => {
                  const q = ((f - PASS + 4) / 16 + i / 3) % 1;
                  return (
                    <group key={i} position={[0, 0.35 + q * 1.15, 0.2]} scale={0.17 * Math.sin(q * PI)} rotation={[0, 0.3, 0]}>
                      <Arrow3D color={CYAN} down={false} />
                    </group>
                  );
                })
              : null}
          </>
        )}
      </Reflect3D>
      <Nodes />
      <Glow3D color={BLUE} size={5} position={[PX, 1.3, -1.6]} opacity={0.45 + 0.4 * k} />
    </World3D>
  );
};
const Aviso: React.FC<SceneProps> = ({ dur }) => {
  const sh = useShake(PASS, 9, 12);
  const p = projectCam([PX, 1.3, 0.2], avCam(PASS));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="servidores" dur={dur} zoom={[1.06, 1.24]} par={[-26, 28]} dim={0.06} blur={1} tint={BLUE} />
      {vignette(0.7)}
      <AvWorld />
      {capShade(0.62)}
      <Shockwave at={PASS} x={p.x} y={p.y} color={BLUE_L} max={720} width={26} />
      <Sparks at={PASS} x={p.x} y={p.y} seed="ps" n={46} speed={30} colors={["#fff", BLUE_L, CYAN]} />
      <WhiteFlash at={PASS} peak={0.3} dur={6} />
      <Bar active={1} />
      <Note />
      <Title text="SEGÚN SAM ALTMAN" at={2} size={119} top={222} out={AV.mod - 4} tone="white" shine={14} />
      <Title text="LOS MODELOS SUPERAN" at={AV.mod - 1} size={106} top={218} tone="white" shine={PASS + 2} />
      <Title text="A LAS PERSONAS" at={AV.per - 3} size={146} top={340} tone="blue" shine={AV.per + 6} />
      <GtaFx name="ia24-sello" from={1} durationInFrames={CARD - 3} style={{ translate: "36px -112px", scale: "0.8", transformOrigin: "504px 1372px" }} />
      <Pill at={CARD + 1} size={42} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        SOLO EN ALGUNAS COSAS, DICE
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LA AGENCIA — el edificio se levanta; después, la lupa revisa las tres torres más grandes y deja en paz a las pequeñas
// =====================================================================
const AG = { qui: W("agencia", "quiere"), age: W("agencia", "agencia"), fed: W("agencia", "federal"), vig: W("agencia", "vigile"), poc: W("agencia", "pocas"), emp: W("agencia", "empresas"), con: W("agencia", "con"), ia: W("agencia", "ia"), pot: W("agencia", "potente"), dur: len("agencia", "freno") };
const X2 = 8;
const AP = AG.vig - 7;
const agCam = (f: number): Cam =>
  orbit(keys(f, [0, AP, AP + 12, AG.dur], [-0.34, -0.02, -0.2, 0.16], SINE), keys(f, [0, AG.fed, AP, AP + 12, AG.dur], [12.4, 11.2, 11.4, 11.8, 10.6]), 2.2, 1170, keys(f, [AP, AP + 12], [0, X2], SWEEP));
const TOW: V3[] = [
  [-1.02, 0, 0.1],
  [0, 0, -0.25],
  [1.02, 0, 0.1],
];
const SMALL: [number, number, number][] = [
  [-1.9, -2.2, 0.42],
  [-1.15, -2.8, 0.5],
  [-0.5, -2.3, 0.38],
  [0.5, -2.4, 0.44],
  [1.2, -2.9, 0.5],
  [1.95, -2.2, 0.4],
  [-1.72, 1.05, 0.2],
  [1.74, 1.0, 0.22],
];
const STOPS = [AG.vig + 7, AG.emp + 2, AG.ia + 4]; // la lupa llega a cada torre
const AgWorld: React.FC = () => {
  const f = useCurrentFrame();
  const up = lerp(f, 0, AG.age, 0, 1, Easing.bezier(0.2, 0.9, 0.3, 1));
  const lit = lerp(f, AG.fed - 3, AG.fed + 5, 0.1, 1);
  const kf = f >= AG.fed ? Math.exp(-(f - AG.fed) / 7) : 0;
  const mx = keys(f, [AP + 2, STOPS[0], STOPS[0] + 6, STOPS[1], STOPS[1] + 6, STOPS[2], AG.dur], [-2.5, TOW[0][0], TOW[0][0], TOW[1][0], TOW[1][0], TOW[2][0], TOW[2][0] + 0.05]);
  const my = 1.06 + 0.12 * Math.sin(f / 7);
  return (
    <World3D {...agCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.5} sun={[2.5, 6, 6]} bloom={0.75}>
      <Reflect3D y={0} strength={0.16} size={30} color="#03060f">
        {() => (
          <>
            {f < AP + 11 ? (
              <group position={[0, -2.4 * (1 - up), 0]} rotation={[0, 0.16 * Math.sin(f / 26), 0]} scale={0.98 + 0.05 * kf}>
                <Capitol3D on={lit} />
              </group>
            ) : null}
            {f >= AP ? (
              <>
                {SMALL.map(([x, z, s], i) => (
                  <group key={i} position={[X2 + x, 0, z]} scale={s}>
                    <Tower3D seed={`sm${i}`} color="#48618F" />
                  </group>
                ))}
                {TOW.map((t, i) => {
                  const on = lerp(f, STOPS[i], STOPS[i] + 5, 0, 1);
                  return (
                    <group key={i} position={[X2 + t[0], bounce(f, STOPS[i], 0.1, 6, 2.4), t[2]]} rotation={[0, -0.12 * t[0], 0]} scale={1.02}>
                      <Tower3D seed={`tw${i}`} on={on} color="#3D9BFF" />
                      {on > 0 ? (
                        <group position={[0, 2.02 + 0.03 * Math.sin(f / 5 + i) + (f >= AG.pot ? 0.14 * Math.abs(Math.sin((f - AG.pot) / 4 - i * 0.7)) : 0), 0]} scale={0.34 * popSpring(f, 30, STOPS[i])}>
                          <Check3D color="#2ECC71" />
                        </group>
                      ) : null}
                    </group>
                  );
                })}
                <group position={[X2 + mx, my, 0.95]} rotation={[0.05, 0.12 * Math.sin(f / 9), 0.42 + 0.06 * Math.sin(f / 6)]} scale={0.78 * popSpring(f, 30, AP + 3)}>
                  <Magnifier3D />
                </group>
              </>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Glow3D color={f < AP + 4 ? GOLD : BLUE} size={5.4} position={[f < AP + 4 ? 0 : X2, 1.3, -2]} opacity={0.36 + 0.4 * kf} />
      {f >= AP ? <pointLight position={[X2 + mx, 1.4, 2]} color="#CFE8FF" intensity={4} distance={3.6} /> : null}
    </World3D>
  );
};
const Agencia: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const sh = useShake(AG.fed, 9, 12);
  const c = projectCam([0, 1.2, 0.4], agCam(AG.fed));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name={f < AP + 6 ? "gobierno" : "servidores"} dur={dur} zoom={[1.08, 1.26]} par={[-26, 28]} dim={0.1} blur={f < AP + 6 ? 3 : 2} tint={BLUE} />
      {vignette(0.7)}
      <AgWorld />
      {capShade(0.62)}
      <Shockwave at={AG.fed} x={c.x} y={c.y} color={GOLD_L} max={760} width={26} />
      <Sparks at={AG.fed} x={c.x} y={c.y} seed="fd" n={40} speed={28} colors={["#fff", GOLD_L, BLUE_L]} />
      <WhiteFlash at={AG.fed} peak={0.28} dur={6} />
      {STOPS.map((t, i) => {
        const p = projectCam([X2 + TOW[i][0], 1.1, 0.5], agCam(t));
        return <Shockwave key={t} at={t} x={p.x} y={p.y} color="#9CF0BD" max={300} width={16} />;
      })}
      <Bar active={2} />
      <Note />
      <Title text="QUIERE UNA AGENCIA" at={AG.qui - 1} size={118} top={220} out={AP} tone="white" shine={AG.age} />
      <Title text="FEDERAL" at={AG.fed - 3} size={176} top={346} out={AP} tone="blue" shine={AG.fed + 5} />
      <Title text="QUE VIGILE A LAS POCAS" at={AG.vig - 1} size={102} top={222} tone="white" shine={AG.poc} />
      <Title text="CON LA IA MÁS POTENTE" at={AG.con - 2} size={105} top={338} tone="blue" shine={AG.pot + 2} />
      <Pill at={5} size={40} style={{ position: "absolute", left: 0, right: 0, top: 1204, ...(f >= AP ? { opacity: 0 } : {}) }}>
        EN ESTADOS UNIDOS
      </Pill>
      <Pill at={AG.poc} size={40} border="#9CF0BD" glow={YES} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        <Check size={42} /> SOLO A LAS MÁS AVANZADAS
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. EL FRENO — la aguja del ritmo baja; el escudo de la seguridad cae al lado (sin cifras: OpenAI no las da)
// =====================================================================
const FR = { dic: W("freno", "dice"), ope: W("freno", "openai"), baj: W("freno", "bajado"), rit: W("freno", "ritmo"), seg: W("freno", "seguridad"), dur: len("freno", "util") };
const frCam = (f: number): Cam => orbit(keys(f, [0, FR.baj, FR.dur], [0.28, -0.04, -0.2], SINE), keys(f, [0, FR.baj + 4, FR.dur], [11.8, 10.4, 9.9]), 1.9, 1172, keys(f, [0, FR.seg], [-0.05, 0.05], SINE));
const needle = (f: number) => {
  const up = keys(f, [0, 13], [0.05, 0.88], Easing.out(Easing.cubic));
  if (f < FR.baj) return up + 0.02 * Math.sin(f * 1.7);
  const g = f - FR.baj;
  return 0.34 + (up - 0.34) * Math.exp(-g / 4.5) - 0.07 * Math.exp(-g / 9) * Math.sin(g / 2.4);
};
const FrWorld: React.FC = () => {
  const f = useCurrentFrame();
  const v = needle(f);
  const kb = f >= FR.baj ? Math.exp(-(f - FR.baj) / 6) : 0;
  const sY = lerp(f, FR.seg - 6, FR.seg, 1.9, 0, Easing.in(Easing.quad));
  const fast = f < FR.baj ? 1 : Math.exp(-(f - FR.baj) / 6) * 0.8 + 0.2;
  return (
    <World3D {...frCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.5} sun={[2.5, 6, 6]} bloom={0.75}>
      <Reflect3D y={0} strength={0.16} size={18} color="#03060f">
        {() => (
          <>
            <group position={[0.34, 1.0, -0.5]} rotation={[-0.06, -0.12 + 0.05 * Math.sin(f / 12), 0.03 * kb * Math.sin(f * 1.4)]} scale={0.87 * popSpring(f, 30, -2)}>
              <Dial3D v={v} label="RITMO" />
            </group>
            <group position={[-1.0, 0, 0.6]}>
              <Pedestal3D h={0.24} r={0.42} color={BLUE} body={BODY} />
              <group position={[0, 0.8 + 0.03 * Math.sin(f / 8), 0]} rotation={[0, 0.25 + 0.3 * Math.sin(f / 15), 0]} scale={1 - 0.08 * kb}>
                <OpenAi size={0.92} depth={0.26} />
              </group>
            </group>
            {f >= FR.seg - 6 ? (
              <group position={[0.98, 0.56 + sY + bounce(f, FR.seg, 0.16, 6, 2.6), 0.75]} rotation={[0, -0.25 + 0.15 * Math.sin(f / 9), 0]} scale={0.44}>
                <Shield3D color={BLUE} />
              </group>
            ) : null}
            {/* partículas de velocidad que se frenan */}
            {Array.from({ length: 9 }, (_, i) => {
              const q = ((f * (0.045 * fast + 0.004) + i / 9 + (f >= FR.baj ? 0.3 : 0)) % 1) * PI * 1.4;
              const a = PI * 1.2 - q;
              return (
                <mesh key={i} position={[0.34 + Math.cos(a) * 1.13, 1.0 + Math.sin(a) * 1.13, -0.4]}>
                  <sphereGeometry args={[0.03 + 0.02 * fast, 10, 8]} />
                  <meshBasicMaterial color={f < FR.baj ? "#FF7A5C" : CYAN} toneMapped={false} transparent opacity={0.9} />
                </mesh>
              );
            })}
          </>
        )}
      </Reflect3D>
      <Nodes />
      <Glow3D color={f < FR.baj ? RED : BLUE} size={5} position={[0.3, 1.2, -1.8]} opacity={0.45 + 0.3 * kb} />
    </World3D>
  );
};
const Freno: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const sh = useShake(FR.baj, 8, 12);
  const d = projectCam([0.34, 1.0, -0.3], frCam(FR.baj));
  const s = projectCam([0.98, 0.56, 0.75], frCam(FR.seg));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="laboratorio" dur={dur} zoom={[1.3, 1.12]} par={[26, -28]} dim={0.12} blur={3} tint={BLUE} />
      {vignette(0.7)}
      <SpeedLines cx={620} cy={820} opacity={f < FR.baj ? 0.5 : lerp(f, FR.baj, FR.baj + 9, 0.5, 0)} />
      <FrWorld />
      {capShade(0.62)}
      <Shockwave at={FR.baj + 2} x={d.x} y={d.y} color={BLUE_L} max={760} width={26} />
      <WhiteFlash at={FR.baj + 2} peak={0.26} dur={6} />
      <Shockwave at={FR.seg} x={s.x} y={s.y} color={BLUE_L} max={420} width={20} />
      <Sparks at={FR.seg} x={s.x} y={s.y} seed="sg" n={34} speed={26} colors={["#fff", BLUE_L, BLUE]} />
      <Bar active={3} />
      <Note />
      <Title text="DICE QUE OPENAI YA HA" at={1} size={108} top={222} tone="white" shine={FR.ope} />
      <Title text="BAJADO EL RITMO" at={FR.baj - 2} size={141} top={340} tone="blue" shine={FR.rit + 4} />
      <Pill at={FR.seg - 4} size={42} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        POR SEGURIDAD · NO DA CIFRAS
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. LO ÚTIL — el ChatGPT del móvil sigue igual; después, los tres pasos: propuesta (hecho), ley y agencia (pendientes)
// =====================================================================
const UT = { es: W("util", "es"), pro: W("util", "propuesta"), tu: W("util", "tu"), no: W("util", "no"), cam: W("util", "cambia"), fal: W("util", "falta"), ley: W("util", "ley"), con: W("util", "congreso"), dur: len("util", "opinion") };
const UP = UT.es - 6;
const SX = 1.14; // separación de las tres peanas
const utCam = (f: number): Cam =>
  orbit(keys(f, [0, UT.no, UP + 12, UT.dur], [-0.24, 0.1, -0.16, 0.12], SINE), keys(f, [0, UT.no, UP, UP + 12, UT.dur], [12, 10.6, 10.8, 12.3, 11.7]), 2, keys(f, [UP, UP + 12], [1168, 960]), keys(f, [UP, UP + 12], [0, X2], SWEEP));
const UtWorld: React.FC = () => {
  const f = useCurrentFrame();
  const ok = f >= UT.no;
  const st3 = [UT.pro - 3, UT.ley - 2, UT.con + 4];
  return (
    <World3D {...utCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.5} sun={[2.5, 6, 6]} bloom={0.75}>
      <Reflect3D y={0} strength={0.15} size={30} color="#03060f">
        {() => (
          <>
            {f < UP + 11 ? (
              <>
                <group position={[-0.86, bounce(f, UT.no, 0.14, 6, 2.6), 0.25]} rotation={[0, 0.55, 0]} scale={0.66 * popSpring(f, 30, 0)}>
                  <Person3D color="#C99B6B" look={0.4} wave={ok ? 2.4 + 0.3 * Math.sin(f / 2.8) : 0.5} />
                </group>
                <group position={[0.5, 0.9 + 0.03 * Math.sin(f / 8) + bounce(f, UT.no, 0.14, 6, 2.6), 0.2]} rotation={[-0.04, -0.3 + 0.12 * Math.sin(f / 13), 0]} scale={0.8 * popSpring(f, 30, 1)}>
                  <Phone3D />
                </group>
                {ok ? (
                  <group position={[1.1, 1.5, 0.62]} rotation={[0, -0.2, 0]} scale={0.42 * popSpring(f, 30, UT.no)}>
                    <OkBadge />
                  </group>
                ) : null}
              </>
            ) : null}
            {f >= UP ? (
              <>
                {st3.map((t, i) => (
                  <group key={i} position={[X2 + (i - 1) * SX, 0, 0]}>
                    <Pedestal3D h={0.24} r={0.42} color={i === 0 ? YES : f >= t ? GOLD : "#33507F"} body={BODY} on={f >= t ? 1 : 0.3} />
                  </group>
                ))}
                {[0, 1].map((i) => (
                  <group key={`p${i}`} position={[X2 + (i - 0.5) * SX, 0.12, 0.32]}>
                    {[-1, 0, 1].map((j) => (
                      <mesh key={j} position={[j * 0.075, 0, 0]}>
                        <sphereGeometry args={[0.026, 12, 10]} />
                        <meshBasicMaterial color={f >= st3[i + 1] ? GOLD : "#48618F"} toneMapped={false} />
                      </mesh>
                    ))}
                  </group>
                ))}
                <group position={[X2 - SX, 0.25, 0]} rotation={[-0.06, 0.2 * Math.sin(f / 13), 0]} scale={0.35 * popSpring(f, 30, st3[0])}>
                  <Doc3D title={["PROPUESTA"]} accent={YES} size={0.27} lines={6} sign={0} />
                </group>
                <group position={[X2, 0.25 + bounce(f, UT.ley, 0.18, 7, 2.6), 0]} rotation={[-0.06, 0.2 * Math.sin(f / 12 + 1), 0]} scale={0.38 * popSpring(f, 30, st3[1])}>
                  <Doc3D title={["LEY"]} accent={GOLD} size={0.5} lines={4} sign={0} mark={lerp(f, UT.ley + 4, UT.ley + 9, 0, 1)} />
                </group>
                <group position={[X2 + SX, 0.25, 0]} rotation={[0, 0.3 * Math.sin(f / 14), 0]} scale={0.36 * popSpring(f, 30, st3[2])}>
                  <Capitol3D on={0.5} />
                </group>
              </>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Glow3D color={ok && f < UP + 4 ? YES : BLUE} size={5} position={[f < UP + 4 ? 0.5 : X2, 0.9, -1.6]} opacity={0.45} />
    </World3D>
  );
};
const Util: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const sh = useShake(UT.no, 7, 10);
  const d = projectCam([X2 - SX, 0.7, 0.2], utCam(UT.pro));
  const p = projectCam([1.0, 1.35, 0.5], utCam(UT.no));
  const l = projectCam([X2, 0.7, 0.2], utCam(UT.ley));
  const cam = utCam(f);
  const lab = (x: number, at: number, text: string, on: boolean, border: string) => (
    <div key={text} style={{ position: "absolute", left: projectCam([x, 0, 0.5], cam).x - 220, width: 440, top: 950, display: "flex", justifyContent: "center" }}>
      <Pill at={at} size={31} border={border}>
        {on ? <Check size={30} /> : null} {text}
      </Pill>
    </div>
  );
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={f < UP + 6 ? IMG_CASA : IMG_AYER} name={f < UP + 6 ? "salon" : "hemiciclo"} dur={dur} zoom={[1.28, 1.1]} par={[26, -28]} dim={0.14} blur={3} tint={BLUE} />
      {vignette(0.72)}
      <UtWorld />
      {capShade(0.62)}
      <Shockwave at={UT.pro} x={d.x} y={d.y} color={BLUE_L} max={520} width={22} />
      <Shockwave at={UT.no} x={p.x} y={p.y} color="#9CF0BD" max={620} width={24} />
      <Sparks at={UT.no} x={p.x} y={p.y} seed="ok" n={40} speed={28} colors={["#fff", "#9CF0BD", YES]} />
      <Shockwave at={UT.ley} x={l.x} y={l.y} color={GOLD_L} max={520} width={22} />
      <Sparks at={UT.ley} x={l.x} y={l.y} seed="ly" n={34} speed={24} colors={["#fff", GOLD_L, GOLD]} />
      <Bar active={4} />
      <Note />
      <Title text="ES SOLO UNA" at={UT.es - 1} size={132} top={216} out={UT.fal - 5} tone="white" shine={UT.pro} />
      <Title text="PROPUESTA" at={UT.pro - 3} size={160} top={350} out={UT.fal - 5} tone="blue" shine={UT.pro + 5} />
      <Title text="TU CHATGPT" at={UT.tu - 1} size={140} top={214} out={UP} tone="white" shine={UT.no} />
      <Title text="NO CAMBIA" at={UT.no - 2} size={166} top={356} out={UP} tone="green" shine={UT.cam + 4} />
      <Title text="FALTA UNA LEY" at={UT.fal - 2} size={150} top={216} tone="gold" shine={UT.ley + 4} />
      <Title text="DEL CONGRESO" at={UT.con - 3} size={138} top={368} tone="white" shine={UT.con + 5} />
      <Pill at={1} size={46} bg={BLUE} border="#fff" glow={BLUE} style={{ position: "absolute", left: 0, right: 0, top: 250, rotate: "-2deg", ...(f >= UT.tu - 3 ? { opacity: 0 } : {}) }}>
        📌 LO ÚTIL
      </Pill>
      {f >= UP + 5 ? lab(X2 - SX, UT.pro, "PROPUESTA", true, "#9CF0BD") : null}
      {f >= UP + 5 ? lab(X2, UT.ley, "LEY", false, GOLD_L) : null}
      {f >= UP + 5 ? lab(X2 + SX, UT.con + 5, "AGENCIA", false, GOLD_L) : null}
      <GtaFx name="ia24-objetivo" from={UT.es - 2} style={{ translate: "0 746px" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. OPINIÓN — telón: la pluma escribe el límite; las empresas la cogen, se las quita la equis y acaba en manos de la gente
// =====================================================================
const OP = { op: W("opinion", "opinion"), lim: W("opinion", "limite"), hac: W("opinion", "hace"), fal: W("opinion", "falta"), per: W("opinion", "pero"), no: W("opinion", "no"), esc: W("opinion", "escribirlo"), pro: W("opinion", "propias"), emp: W("opinion", "empresas"), dur: len("opinion", "cierre") };
const BAN = OP.esc - 2; // cae la equis sobre las empresas
const GIVE = BAN + 7;
const opCam = (f: number): Cam => orbit(keys(f, [0, OP.per, OP.dur], [-0.2, 0.08, -0.12], SINE), keys(f, [0, OP.fal, OP.per + 6, BAN, OP.dur], [11.8, 10.6, 11.2, 10.7, 10.2]), 2, 1172);
const OpWorld: React.FC = () => {
  const f = useCurrentFrame();
  const inn = lerp(f, OP.per - 2, OP.no + 2, 0, 1, Easing.out(Easing.cubic));
  const back = lerp(f, BAN, BAN + 9, 0, 1, Easing.out(Easing.quad));
  const give = lerp(f, GIVE, GIVE + 14, 0, 1, Easing.inOut(Easing.quad));
  const crowd = lerp(f, GIVE + 2, GIVE + 14, 0, 1, Easing.out(Easing.cubic));
  const kb = f >= BAN ? Math.exp(-(f - BAN) / 6) : 0;
  const w = f / 3.2;
  const doc: V3 = [0, 0.02, -0.25];
  // punta de la pluma: escribe en el documento → la cogen las empresas (derecha) → vuelve a la gente (izquierda)
  const write: V3 = [0.12 + 0.3 * Math.sin(w), 0.82 - 0.1 * Math.floor((f / 14) % 3), 0.12];
  const toR = lerp(f, OP.per, OP.no + 1, 0, 1, Easing.inOut(Easing.quad));
  const pR: V3 = [0.86, 0.86 + 0.04 * Math.sin(f / 4), 0.5];
  const pL: V3 = [-0.14 + 0.13 * Math.sin(w), 0.74, 0.42];
  const a = write.map((v, i) => v + (pR[i] - v) * toR) as V3;
  const pen = a.map((v, i) => v + (pL[i] - v) * give + (i === 1 ? 1.1 * Math.sin(give * PI) : 0)) as V3;
  const red = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#F0302B", emissive: new THREE.Color("#C01810"), emissiveIntensity: 0.5, roughness: 0.3, clearcoat: 1 }), []);
  const lit = lerp(f, OP.fal - 2, OP.fal + 5, 0, 1);
  return (
    <World3D {...opCam(f)} warm={WARM} cool={COOL} env={0.58} sunK={1.4} sun={[1.5, 6, 6]} bloom={0.65}>
      <Reflect3D y={0} strength={0.14} size={18} color="#03060f">
        {(m) => (
          <>
            <group position={doc} rotation={[-0.08, 0.06 * Math.sin(f / 14), 0]} scale={0.62 * popSpring(f, 30, 0)}>
              <Doc3D title={["LÍMITE", "PARA LA IA"]} accent={RED} size={0.24} lines={Math.max(1, Math.min(6, Math.floor((f + 4) / 7)))} sign={0} />
            </group>
            {f >= OP.per - 2 ? (
              <group position={[1.06 + 2.4 * (1 - inn) + 0.07 * back, 0, 0.1]} rotation={[0, -0.25, -0.09 * back * (1 - 0.4 * kb)]}>
                <group scale={0.86}>
                  <Tower3D seed="op1" color={f >= BAN ? RED : BLUE} />
                </group>
                {f >= BAN && !m ? (
                  <group position={[0, 0.8, 0.5]} scale={0.72 * popSpring(f, 30, BAN)}>
                    {[PI / 4, -PI / 4].map((r) => (
                      <mesh key={r} rotation={[0, 0, r]} material={red}>
                        <boxGeometry args={[1.2, 0.2, 0.16]} />
                      </mesh>
                    ))}
                  </group>
                ) : null}
              </group>
            ) : null}
            {f >= GIVE + 2
              ? [-1.3, -0.92, -0.56].map((x, i) => (
                  <group key={i} position={[x - 1.6 * (1 - crowd), bounce(f, OP.emp + i * 2, 0.2, 9, 3), 0.55 - 0.3 * Math.abs(i - 1)]} rotation={[0, 0.35, 0]} scale={0.54 - 0.04 * Math.abs(i - 1)}>
                    <Person3D color={["#C99B6B", "#6FA3E8", "#E0A64A"][i]} wave={f >= OP.emp + i * 2 ? 2.5 + 0.3 * Math.sin(f / 3 + i) : 0.3} />
                  </group>
                ))
              : null}
            <group position={pen} rotation={[0.35, 0, -0.55 + 1.02 * toR + 0.1 * Math.sin(w)]} scale={0.52}>
              <Pen3D accent={BLUE} />
            </group>
            {f >= OP.fal - 1 && f < OP.no + 2 ? (
              <group position={[-0.62, 1.42, 0.25]} rotation={[0, 0.2, 0.08]} scale={0.34 * popSpring(f, 30, OP.fal - 1) * (1 - lerp(f, OP.no - 4, OP.no + 2, 0, 1))}>
                <OkBadge />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Nodes />
      <Glow3D color={f >= BAN && f < GIVE + 8 ? RED : BLUE} size={5.4} position={[0, 1.2, -1.8]} opacity={0.42 + 0.3 * kb + 0.15 * lit} />
    </World3D>
  );
};
const Opinion: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const sh = useShake(BAN, 11, 14);
  const d = projectCam([0, 0.9, 0], opCam(OP.fal));
  const t = projectCam([1.06, 0.8, 0.5], opCam(BAN));
  const g = projectCam([-0.95, 0.8, 0.5], opCam(OP.emp));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG_AYER} name="despacho" dur={dur} zoom={[1.06, 1.2]} par={[-24, 26]} dim={0.2} blur={3} tint={BLUE} />
      {vignette(0.7)}
      <OpWorld />
      {capShade(0.62)}
      <Embers n={20} seed="op" size={0.7} speed={0.9} opacity={0.6} palette={EMB} />
      <Shockwave at={OP.fal} x={d.x} y={d.y} color="#9CF0BD" max={560} width={22} />
      <Shockwave at={BAN} x={t.x} y={t.y} color={RED_L} max={640} width={26} />
      <Sparks at={BAN} x={t.x} y={t.y} seed="bn" n={46} speed={32} colors={["#fff", RED_L, RED]} />
      <WhiteFlash at={BAN} peak={0.3} dur={6} />
      <Shockwave at={OP.emp + 2} x={g.x} y={g.y} color={BLUE_L} max={620} width={24} />
      <Sparks at={OP.emp + 2} x={g.x} y={g.y - 120} seed="gt" n={44} speed={26} colors={["#fff", BLUE_L, GOLD_L, "#9CF0BD"]} />
      <Bar active={5} />
      <Note />
      <Pill at={OP.op - 3} size={42} bg={BLUE} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 210, rotate: "-2deg" }}>
        <svg width={38} height={36} viewBox="0 0 38 36">
          <path d="M 6 3 H 32 a 4 4 0 0 1 4 4 V 22 a 4 4 0 0 1 -4 4 H 18 L 9 34 V 26 H 6 a 4 4 0 0 1 -4 -4 V 7 a 4 4 0 0 1 4 -4 Z" fill="#fff" />
          <path d="M 9 11 H 29 M 9 18 H 23" stroke={BLUE} strokeWidth={3.4} strokeLinecap="round" />
        </svg>
        MI OPINIÓN
      </Pill>
      <Title text="EL LÍMITE" at={OP.lim - 2} size={132} top={296} out={OP.per - 1} tone="white" shine={OP.lim + 6} />
      <Title text="HACE FALTA" at={OP.hac - 2} size={156} top={432} out={OP.per - 1} tone="green" shine={OP.fal + 3} />
      <Title text="NO DEBEN ESCRIBIRLO" at={OP.no - 1} size={110} top={302} tone="white" shine={OP.esc + 3} />
      <Title text="LAS EMPRESAS" at={OP.pro - 1} size={156} top={418} tone="red" shine={OP.emp + 4} />
      {f >= OP.emp ? <Glint at={OP.emp + 2} /> : null}
    </AbsoluteFill>
  );
};

// =====================================================================
// 8. CIERRE — la pregunta: con el SÍ se cierra el aro; con el NO se abre y el cerebro sale disparado
// =====================================================================
const CI = { lim: W("cierre", "limite"), ia: W("cierre", "ia"), te: W("cierre", "te"), com: W("cierre", "comentarios") };
const TAPS = [CI.ia + 3, CI.ia + 17];
const ciCam = (f: number): Cam => orbit(keys(f, [0, 130], [-0.16, 0.14], SINE), keys(f, [0, 20, 130], [13.4, 12.4, 11.8]), 2, 938);
const CH = 1.5;
const CiWorld: React.FC = () => {
  const f = useCurrentFrame();
  const ring = f < TAPS[1] ? lerp(f, TAPS[0] - 1, TAPS[0] + 4, 0, 1, Easing.in(Easing.quad)) : 1 - lerp(f, TAPS[1], TAPS[1] + 4, 0, 1);
  const lv = 0.24 + 0.05 * Math.sin(f / 7) + (f >= TAPS[1] ? 0.3 * lerp(f, TAPS[1], TAPS[1] + 6, 0, 1) : 0);
  const g = Math.max(0, f - TAPS[1] - 2);
  const fly = f >= TAPS[1] + 2 ? 0.24 * g - 0.0075 * g * g : 0; // sube y vuelve a caer dentro
  const by = 0.1 + lv * CH + 0.17 + Math.max(0, fly);
  const tap = TAPS.reduce((k, t) => k + bounce(f, t, 0.12, 6, 2.6), 0);
  return (
    <World3D {...ciCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.5} sun={[2, 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.15} size={18} color="#03060f">
        {(m) => (
          <>
            <group position={[0, by, 0]} rotation={[0.1, f / 18, 0]} scale={0.5}>
              <Brain3D glow={0.55} heat={f >= TAPS[0] && f < TAPS[1] ? 0.5 : 0} />
            </group>
            <Gauge3D level={lv} h={CH} r={0.55} color={BLUE} light={BLUE_XL} limit={0.84} ring={ring} ringGlow={0.6} open />
            {ring > 0.5 && !m ? (
              <group position={[0, 0.1 + 0.84 * CH, 0.55 * 1.2 + 0.1]} scale={0.84}>
                <LimitSign />
              </group>
            ) : null}
            <group position={[-1.2, 0.62 + 0.03 * Math.sin(f / 9) + tap, 0.2]} rotation={[0, 0.3 + 0.3 * Math.sin(f / 16), 0]} scale={popSpring(f, 30, 2)}>
              <OpenAi size={0.86} depth={0.24} />
            </group>
            <group position={[1.2, tap, 0.2]} rotation={[0, -0.35, 0]} scale={0.6 * popSpring(f, 30, 5)}>
              <Person3D color="#C99B6B" wave={2.5 + 0.35 * Math.sin(f / 2.8)} />
            </group>
          </>
        )}
      </Reflect3D>
      <Nodes />
      <Glow3D color={ring > 0.5 ? RED : BLUE} size={5} position={[0, 1, -1.6]} opacity={0.5} />
    </World3D>
  );
};
const Cierre: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bx = [294, 786];
  const tapY = 1036;
  const tx = interpolate(f, [TAPS[0] - 12, TAPS[0] - 3, TAPS[0] + 3, TAPS[1] - 3], [bx[0] - 150, bx[0], bx[0], bx[1]], { ...clamp, easing: EASE_MOVE });
  const ty = tapY + 4 + interpolate(f, [TAPS[0] - 12, TAPS[0] - 3], [170, 0], clamp);
  const press = (at: number) => 1 - 0.1 * Math.sin(interpolate(f, [at, at + 7], [0, PI], clamp));
  const B = [
    { t: "SÍ", c: "#17A854", l: "#7BF0A8" },
    { t: "NO", c: "#E5261F", l: RED_L },
  ];
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      <UhdPhoto dir={IMG} name="laboratorio" dur={dur} zoom={[1.24, 1.1]} par={[26, -28]} dim={0.14} blur={2} tint={BLUE} />
      {vignette(0.68)}
      <CiWorld />
      {capShade(0.62)}
      <Embers n={18} seed="ci" size={0.7} speed={0.9} opacity={0.6} palette={EMB} />
      <Bar active={6} />
      <Note />
      <Title text="¿LE PONDRÍAS UN" at={1} size={130} top={214} tone="white" shine={12} />
      <Title text="LÍMITE A LA IA?" at={CI.lim - 2} size={156} top={350} tone="red" shine={CI.ia + 4} />
      {B.map((p, i) => (
        <div key={p.t} style={{ position: "absolute", left: bx[i] - 200, width: 400, top: tapY - 56, height: 112, borderRadius: 28, background: `linear-gradient(180deg, ${p.l}, ${p.c} 45%)`, color: "#fff", border: "4px solid rgba(255,255,255,0.65)", fontFamily: FONT_HEAD, fontSize: 84, lineHeight: "102px", textAlign: "center", scale: String(popSpring(f, fps, 10 + i * 4) * press(TAPS[i])), textShadow: "0 3px 8px rgba(0,0,0,0.45)", boxShadow: `0 10px 0 ${C.ink}, 0 0 ${f >= TAPS[i] && f < TAPS[i] + 14 ? 70 : 26}px ${p.c}` }}>
          {p.t}
        </div>
      ))}
      {TAPS.map((t, i) => (
        <React.Fragment key={t}>
          <Shockwave at={t} x={bx[i]} y={tapY} color={B[i].l} max={300} width={16} />
          <Sparks at={t} x={bx[i]} y={tapY} seed={`tp${i}`} n={20} speed={20} dur={16} colors={["#fff", B[i].l]} />
        </React.Fragment>
      ))}
      {f >= TAPS[0] - 12 && f < TAPS[1] + 18 ? <Tap x={tx} y={ty} down={TAPS.some((t) => f >= t - 2 && f < t + 4)} opacity={interpolate(f, [TAPS[1] + 8, TAPS[1] + 18], [1, 0], clamp)} /> : null}
      {[0, 1, 2, 3].map((k) => {
        const t0 = CI.com + k * 6;
        const p = lerp(f, t0, t0 + 46, 0, 1, Easing.bezier(0.2, 0.6, 0.4, 1));
        if (f < t0) return null;
        const x = [130, 930, 250, 820][k];
        return (
          <div key={k} style={{ position: "absolute", left: x - 45, top: 1080 - p * 480, opacity: 1 - p, rotate: `${Math.sin(f / 6 + k) * 10}deg`, scale: "0.8" }}>
            <CommentBubble w={110} color={BLUE} />
          </div>
        );
      })}
      <Tag at={CI.te - 2} top={1128} size={80} color="#041433" bg={`linear-gradient(180deg, ${BLUE_XL}, ${BLUE_L} 60%, ${BLUE})`}>
        TE LEO EN COMENTARIOS
      </Tag>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1246, textAlign: "center", whiteSpace: "nowrap", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 22, lineHeight: 1.3, color: "#fff", opacity: lerp(f, 6, 16, 0, 0.85), textShadow: "0 2px 6px #000" }}>
        Fuentes: Sam Altman (X) · TechCrunch · SiliconANGLE · TheWrap · Expansión
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada 1080×1920; zona clave y 240-1680)
// =====================================================================
const ThumbWorld: React.FC = () => (
  <World3D {...orbit(-0.06, 9.3, 1.9, 1030, 0.02)} warm={WARM} cool={COOL} env={0.66} sunK={1.65} sun={[2.5, 6, 6]} bloom={0.8}>
    <Reflect3D y={0} strength={0.17} size={24} color="#03060f">
      {(m) => (
        <>
          <group position={[-0.8, 0, 0.3]}>
            <Pedestal3D h={0.26} r={0.52} color={BLUE} body={BODY} />
          </group>
          <group position={[-0.8, 0.98, 0.3]} rotation={[0, 0.3, -0.04]}>
            <OpenAi size={1.24} depth={0.36} />
          </group>
          <group position={[0.67, 0, 0]}>
            <group position={[0, brainY(0.33, 1.95), 0]} rotation={[0.12, -0.55, 0.04]} scale={0.66}>
              <Brain3D glow={1.1} heat={0} />
            </group>
            <Gauge3D level={0.33} h={1.95} r={0.66} color="#2E86FF" light={BLUE_XL} limit={LIM} ring={1} ringGlow={1} />
            {!m ? (
              <group position={[0, 0.14 + LIM * 1.95, 0.93]} scale={1.12}>
                <LimitSign />
              </group>
            ) : null}
          </group>
        </>
      )}
    </Reflect3D>
    <Nodes />
    <Glow3D color={RED} size={4.6} position={[0.7, 1.4, -1.4]} opacity={0.6} />
    <Glow3D color={BLUE} size={4.6} position={[-0.9, 1.1, -1.4]} opacity={0.6} />
  </World3D>
);
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <UhdPhoto dir={IMG} name="laboratorio" dur={1} zoom={[1.14, 1.14]} par={[0, 0]} dim={0} blur={0} tint={BLUE} />
    {vignette(0.6)}
    <ThumbWorld />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,7,20,0) 54%, rgba(3,7,20,0.86) 65%, rgba(3,7,20,0.94) 100%)" }} />
    <div style={{ position: "absolute", left: 80, top: 244, display: "flex" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1082, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <MetalText text="OPENAI PIDE" size={196} top="#FFFFFF" mid="#EAF2FF" bot="#A9BEDD" shineAt={-100} glow={BLUE} />
      <div style={{ marginTop: 2 }}>
        <MetalText text="UN LÍMITE" size={228} top="#FFF1EF" mid="#FF9C93" bot="#F0302B" shineAt={-100} glow={RED} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1566, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 80, lineHeight: 1.14, color: "#041433", background: `linear-gradient(180deg, ${BLUE_XL}, ${BLUE_L} 55%, ${BLUE})`, padding: "0 30px 5px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${BLUE}aa`, whiteSpace: "nowrap" }}>A LO LISTA QUE PUEDE SER LA IA</div>
    </div>
    <AiImageNote top={1690} text="FONDO GENERADO CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: LemaScene, Enter: levelIn, overlap: TEAR, sfx: null },
  { key: "aviso", firstSeg: "aviso", C: Aviso, Enter: portalIn, overlap: TEAR, sfx: null },
  { key: "agencia", firstSeg: "agencia", C: Agencia, Enter: scanIn, overlap: TEAR, sfx: null },
  { key: "freno", firstSeg: "freno", C: Freno, Enter: tapeIn, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: glitchIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: curtainIn, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: levelBack, overlap: TEAR, sfx: null },
];

const CUTS: [string, string, number][] = [
  ["lema", TRANS_SFX.level, 0.5],
  ["aviso", TRANS_SFX.portal, 0.5],
  ["agencia", TRANS_SFX.scan, 0.44],
  ["freno", TRANS_SFX.tape, 0.46],
  ["util", TRANS_SFX.glitch, 0.42],
  ["opinion", TRANS_SFX.curtain, 0.5],
  ["cierre", TRANS_SFX.level, 0.5],
];
export const SfxCues: React.FC = () => {
  const g = (id: string, f: number) => (id === "hook" ? 0 : sceneF(id)) + f;
  const cue = (id: string, f: number, src: string, volume: number) => <Sfx key={`${id}-${f}-${src}`} at={g(id, f)} src={src} volume={volume} />;
  return (
    <>
      {CUTS.map(([id, src, v]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={v} />
      ))}
      {/* el nivel de luz llega arriba */}
      {["lema", "cierre"].map((id) => cue(id, 4, "shimmer", 0.3))}
      {/* gancho: el aro se cierra y el cerebro choca */}
      {cue("hook", 0, "boom", 0.4)}
      {cue("hook", 1, "glitch", 0.3)}
      {cue("hook", 8, "pop", 0.26)}
      {cue("hook", HIT1 - 6, "whoosh_down", 0.34)}
      {cue("hook", HIT1, "lock", 0.5)}
      {cue("hook", HIT1, "impact", 0.44)}
      {cue("hook", HIT2 - 7, "whoosh", 0.32)}
      {cue("hook", HIT2, "impact", 0.5)}
      {cue("hook", HIT2, "stamp", 0.36)}
      {cue("hook", HK.pue, "pop", 0.3)}
      {/* lema */}
      {cue("lema", LM.menos - 1, "stamp", 0.44)}
      {cue("lema", LM.min, "ding", 0.26)}
      {/* aviso */}
      {cue("aviso", 6, "pop", 0.28)}
      {cue("aviso", 31, "stamp", 0.36)}
      {cue("aviso", PASS - 9, "riser", 0.2)}
      {cue("aviso", PASS, "impact", 0.42)}
      {cue("aviso", AV.per, "pop", 0.32)}
      {cue("aviso", CARD + 1, "pop", 0.3)}
      {/* agencia */}
      {cue("agencia", 3, "whoosh", 0.28)}
      {cue("agencia", AG.fed, "impact", 0.4)}
      {cue("agencia", AG.fed + 1, "shimmer", 0.28)}
      {cue("agencia", AP + 1, "whoosh", 0.32)}
      {STOPS.map((t) => cue("agencia", t, "ding", 0.3))}
      {STOPS.map((t) => cue("agencia", t - 6, "scan", 0.2))}
      {/* freno */}
      {cue("freno", 6, "riser", 0.2)}
      {cue("freno", FR.baj, "whoosh_down", 0.42)}
      {cue("freno", FR.baj + 2, "impact", 0.36)}
      {[5, 10, 16].map((k) => cue("freno", FR.baj + k, "tick", 0.3))}
      {cue("freno", FR.seg, "lock", 0.46)}
      {/* útil */}
      {cue("util", 2, "pop", 0.3)}
      {cue("util", UT.tu, "pop", 0.26)}
      {cue("util", UT.no, "ding", 0.42)}
      {cue("util", UP + 1, "whoosh", 0.32)}
      {cue("util", UT.pro, "stamp", 0.42)}
      {cue("util", UT.ley, "stamp", 0.42)}
      {cue("util", UT.con + 5, "pop", 0.36)}
      {/* opinión */}
      {cue("opinion", OP.op - 2, "pop", 0.28)}
      {[4, 14, 24].map((k) => cue("opinion", OP.op + k, "tick", 0.2))}
      {cue("opinion", OP.fal, "ding", 0.32)}
      {cue("opinion", OP.per, "whoosh", 0.3)}
      {cue("opinion", BAN, "impact", 0.46)}
      {cue("opinion", GIVE + 1, "whoosh", 0.28)}
      {cue("opinion", OP.emp + 2, "crown", 0.3)}
      {cue("opinion", OP.emp + 2, "pop", 0.32)}
      {/* cierre */}
      {cue("cierre", 13, "pop", 0.26)}
      {TAPS.map((t) => cue("cierre", t, "pop", 0.42))}
      {cue("cierre", TAPS[0] + 4, "lock", 0.4)}
      {cue("cierre", TAPS[1] + 2, "whoosh", 0.3)}
      {cue("cierre", CI.te - 2, "impact", 0.36)}
      {cue("cierre", CI.com, "pop", 0.4)}
    </>
  );
};
