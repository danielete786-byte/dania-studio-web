/**
 * HISTORIA: «Epic regala Sea of Stars: gratis en PC solo hasta el 25 de diciembre a las 17:00» (VIDEOJUEGOS · 24 dic 2026).
 * - Es el juego sorpresa de Nochebuena de Epic Games Store: Sea of Stars: Sunset Edition, gratis en PC desde el 24 dic a las 17:00 y
 *   durante 24 horas (hora peninsular; 16:00 en Canarias). Se reclama con una cuenta gratuita y se queda en la biblioteca.
 * - Fuera de la promoción cuesta unos 35 € (33,99 € en Steam y 34,99 € en Xbox). Solo vale para PC, en Epic.
 * - Ganó el premio al mejor juego independiente de The Game Awards 2023 (comprobado en thegameawards.com).
 * - La Sunset Edition incluye la expansión Throes of the Watchmaker.
 * - Epic cambia de juego cada día a esa hora: el 25 dic a las 17:00 llega otro, todavía sin anunciar.
 * - Opinión del canal, dicha como opinión: es el mejor regalo de Epic estas fiestas, al menos hasta ahora.
 * Fuentes: Vandal, 3DJuegos, SomosXbox, GameRant, Notebookcheck, The Game Awards (palmarés de 2023).
 *
 * Estilo: «mar de estrellas en Nochebuena», en rosa y oro. Kit 3D nuevo: stars3d.tsx (mar de estrellas, luna y sol, barco, cajas de juego,
 * engranaje, monitor, balda) y corte nuevo «wrap» (papel de regalo) en transitions.tsx. Logo real de Epic Games en 3D
 * (node src/tools/logos.mjs epicgames). Fotos UHD generadas con IA en local (./img.sh). Música a medida: tts/score.py.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { CommentBubble } from "./art";
import { Check3D } from "./blocks3d";
import { useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, TEAR, WhiteFlash } from "./fx";
import { Star3D } from "./gov3d";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, msToF, popSpring, seg, wordF } from "./lib";
import { Gamepad3D, Glow3D, Trophy3D, V3 } from "./models3d";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { Cam, projectCam, Reflect3D, Text3D, World3D } from "./print3d";
import { BrandLogo3D, Confetti3D, Crown3D, Gift3D, Pedestal3D, Pointer3D, PriceTag3D, RingTimer3D, Snow3D } from "./props3d";
import { GameCase3D, Gear3D, Monitor3D, Moon3D, seaY, Shelf3D, Ship3D, StarBurst3D, StarSea3D } from "./stars3d";
import { makeEnter, PORTAL, TRANS_SFX } from "./transitions";

const IMG = "2026-12-24-videojuegos"; // ./img.sh stories/2026-12-24-videojuegos (mar, arbol, templo)
const PI = Math.PI;

// ---------- colores ----------
const PINK = "#FF2E88";
const PINK_L = "#FF8FC2";
const PINK_XL = "#FFE1EF";
const GOLD = "#F7B733";
const GOLD_L = "#FFE08A";
const BLUE = "#4C7DFF";
const BLUE_L = "#A9C8FF";
const RED = "#FF3B30";
const RED_L = "#FFB0A8";
const YES = "#2ECC71";
const NIGHT = "#060418";
const SEA = "#050A24";
const LOGO_W = "#B4B4C4"; // con las luces queda blanco, sin quemarse
const WARM = "#FFE2C4";
const COOL = "#7FA6FF";
const BODY = "#4B4F78"; // peanas
const EMB: [string, string, string] = ["#FFF6E6", "#FFD27A", "#FF8FC2"];

// ---------- tiempos (fotogramas dentro de cada escena) ----------
const st = (id: string) => (id === "hook" ? 0 : seg(id).startMs - 160);
const W = (id: string, q: string, n = 0) => wordF(id, q, st(id), n);
const len = (a: string, b: string) => msToF(st(b)) - msToF(st(a));

const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={6} label="VIDEOJUEGOS" date="24 DIC" />;

// ---------- transiciones ----------
const Open = makeEnter("pixel", 1, PINK, PINK_L, -3);
const seaIn = makeEnter("level", 1, "#1B2C8F", "#CFE0FF");
const portalIn = makeEnter("portal", 1, PINK, PINK_L);
const warpIn = makeEnter("warp", 1, BLUE, "#E6EEFF");
const pixelIn = makeEnter("pixel", 1, PINK, GOLD_L);
const irisIn = makeEnter("iris", 1, GOLD, GOLD_L);
const curtainIn = makeEnter("curtain", 1, "#8E0F47", GOLD_L);
const wrapIn = makeEnter("wrap", 1, "#D81F70", "#FF8FC2");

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
  bg = "rgba(16,6,34,0.92)",
  border = PINK_L,
  size = 38,
  glow = PINK,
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
type Tone = "pink" | "gold" | "red" | "white" | "green";
const TONES: Record<Tone, [string, string, string, string]> = {
  pink: ["#FFF4FA", "#FF9CCB", "#FF2E88", PINK],
  gold: ["#FFFBEA", GOLD_L, "#E08A1E", GOLD],
  red: ["#FFF1EF", "#FF9C93", "#F0302B", RED],
  white: ["#FFFFFF", "#F3ECFF", "#B9ABDD", "rgba(255,46,136,0.7)"],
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
/** Reloj con las manecillas en las 5. */
const Clock: React.FC<{ size: number; color?: string }> = ({ size, color = GOLD_L }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <circle cx={20} cy={20} r={16.5} fill="none" stroke={color} strokeWidth={4.4} />
    <path d="M 20 9 V 20 L 25 28.6" fill="none" stroke={color} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <svg width={150} height={170} viewBox="0 0 150 170" style={{ position: "absolute", left: x - 52, top: y - 12, opacity, scale: String(down ? 0.86 : 1), transformOrigin: "52px 12px", filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.6))" }}>
    <path d="M 40 20 a 13 13 0 0 1 26 0 V 74 l 6 -1 a 12 12 0 0 1 14 9 l 5 0 a 12 12 0 0 1 13 9 l 4 0 a 12 12 0 0 1 12 13 l -2 26 a 34 34 0 0 1 -34 32 H 68 a 34 34 0 0 1 -28 -15 L 14 108 a 12 12 0 0 1 18 -16 l 8 8 Z" fill="#fff" stroke="#1A0720" strokeWidth={7} strokeLinejoin="round" />
  </svg>
);
const Note: React.FC<{ top?: number }> = ({ top = 160 }) => <AiImageNote top={top} align="right" text="FONDO GENERADO CON IA" />;
const vignette = (k = 0.7) => <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(8,3,24,${k}) 0%, rgba(8,3,24,0) 26%, rgba(8,3,24,0) 60%, rgba(8,3,24,${k * 1.1}) 78%, rgba(8,3,24,${k * 1.15}) 100%)` }} />;
/** Sombra desde los subtítulos (y 1290) hasta abajo: se pone encima del mundo 3D para apagar los reflejos del suelo. */
const capShade = (k = 0.5) => <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(6,3,20,0) 62.5%, rgba(6,3,20,${k}) 68%, rgba(6,3,20,${k}) 78%, rgba(6,3,20,${k * 1.2}) 100%)` }} />;
/** Cinta de texto con fondo (dato corto). */
const Tag: React.FC<{ at: number; top: number; children: React.ReactNode; bg?: string; color?: string; size?: number; rot?: number }> = ({ at, top, children, bg = `linear-gradient(180deg, ${GOLD_L}, ${GOLD})`, color = "#2A0A1C", size = 60, rot = -2 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>
    <Slam at={at} from={2.2} dur={5} rotate={-6}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT_HEAD, fontSize: size, lineHeight: 1.16, color, background: bg, padding: "0 30px 4px", borderRadius: 14, rotate: `${rot}deg`, boxShadow: `0 10px 0 ${C.ink}, 0 0 46px rgba(0,0,0,0.5)`, whiteSpace: "nowrap" }}>{children}</div>
    </Slam>
  </div>
);
/** La misma hora en cuatro países (25 dic, 16:00 UTC). */
const HOURS: [string, string][] = [
  ["17:00", "ESPAÑA"],
  ["10:00", "MÉXICO"],
  ["11:00", "COLOMBIA"],
  ["13:00", "ARGENTINA"],
];
const Hours: React.FC<{ at: number; top: number }> = ({ at, top }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top, display: "flex", justifyContent: "space-between" }}>
      {HOURS.map(([h, p], i) => (
        <div key={p} style={{ width: 218, padding: "7px 0 9px", borderRadius: 20, textAlign: "center", background: i ? "rgba(16,6,34,0.9)" : `linear-gradient(180deg, ${GOLD_L}, ${GOLD})`, border: `3px solid ${i ? PINK_L : "#fff"}`, color: i ? "#fff" : "#2A0A1C", boxShadow: "0 8px 22px rgba(0,0,0,0.5)", opacity: f >= at + i * 3 ? 1 : 0, scale: String(popSpring(f, 30, at + i * 3)) }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 60, lineHeight: 1.08 }}>{h}</div>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 27, lineHeight: 1.1, letterSpacing: "0.03em" }}>{p}</div>
        </div>
      ))}
    </div>
  );
};

/** La foto del mar, encuadrada para que su luna (en 540, 418 y de radio 146 sin ampliar) caiga en (x, y) ampliada `s` veces. */
const Sea: React.FC<{ dur: number; x?: number; y: number; s?: number; par?: [number, number]; tint?: string; dim?: number }> = ({ dur, x = 540, y, s = 1.64, par = [-14, 14], tint = PINK, dim = 0.04 }) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <AbsoluteFill style={{ transformOrigin: "540px 418px", scale: String(s), translate: `${x - 540}px ${y - 418}px`, maskImage: "linear-gradient(180deg, transparent 0%, #000 15%)" }}>
      <UhdPhoto dir={IMG} name="mar" dur={dur} zoom={[1, 1.04]} par={par} dim={dim} tint={tint} />
    </AbsoluteFill>
  </AbsoluteFill>
);

// ---------- piezas 3D sueltas ----------
/** Logo real de Epic Games: el escudo claro y, dentro, una placa oscura para que se lean las letras (son huecos). */
const Epic: React.FC<{ size?: number; depth?: number }> = ({ size = 1.2, depth = 0.26 }) => (
  <>
    <BrandLogo3D slug="epicgames" size={size} depth={depth} color={LOGO_W} metal={0.12} rough={0.3} />
    <mesh position={[0, 0.05 * size, 0]}>
      <boxGeometry args={[0.74 * size, 0.7 * size, 0.86 * depth]} />
      <meshPhysicalMaterial color="#0C0A14" roughness={0.6} clearcoat={0.2} />
    </mesh>
  </>
);
const GIFT = "#D81F70";
const RIB = "#F2B545";
/** Icono del juego: luna con una estrella (dibujo propio). */
const SeaIcon: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <group scale={s}>
    <group scale={0.34}>
      <Moon3D k={0.9} />
    </group>
    <group position={[0.24, 0.2, 0.3]} scale={0.17} rotation={[0, 0, 0.2]}>
      <Star3D color={PINK} depth={0.2} />
    </group>
  </group>
);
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
/** Anillo de espuma que se abre sobre el agua. */
const Ripple: React.FC<{ at: number; x?: number; z?: number; r?: number; color?: string }> = ({ at, x = 0, z = 0, r = 2.6, color = "#CFE0FF" }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 40) return null;
  return (
    <>
      {[0, 7, 14].map((d) => {
        const q = Math.max(0, Math.min(1, (f - d) / 26));
        if (q <= 0) return null;
        const e = 1 - (1 - q) ** 2;
        return (
          <mesh key={d} position={[x, 0.03, z]} rotation={[-PI / 2, 0, 0]} scale={0.4 + e * r} renderOrder={3}>
            <ringGeometry args={[0.93, 1, 80]} />
            <meshBasicMaterial color={color} transparent opacity={0.8 * (1 - q)} depthWrite={false} toneMapped={false} />
          </mesh>
        );
      })}
    </>
  );
};
/** Signo de interrogación de oro. */
const Question: React.FC<{ size?: number }> = ({ size = 0.9 }) => {
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#F0A92C", emissive: "#A05A00", emissiveIntensity: 0.4, roughness: 0.32, clearcoat: 1 }), []);
  return <Text3D text="?" mode="none" material={m} size={size} depth={size * 0.24} bevel={size * 0.03} />;
};

// =====================================================================
// 1. GANCHO — el regalo cae del cielo sobre el mar de estrellas, se abre y sale el barco con la luna detrás
// =====================================================================
const HK = { epi: W("hook", "epic"), reg: W("hook", "regala"), sea: W("hook", "sea"), sta: W("hook", "stars"), gra: W("hook", "gratis"), pc: W("hook", "pc"), sol: W("hook", "solo"), nav: W("hook", "navidad"), hor: W("hook", "17"), end: len("hook", "lema") };
const HIT1 = HK.reg + 3; // el regalo toca el agua
const POP = HK.sea + 2; // se abre
const HIT2 = HK.gra + 1; // «gratis»
const GX = 0.5; // el regalo, a la derecha
const LX = -1.02; // el logo de Epic, a la izquierda
const hookCam = (f: number): Cam => {
  const a = keys(f, [-6, HIT1, HIT2, HK.end + 8], [-0.3, -0.06, 0.1, 0.24], SINE);
  const d = keys(f, [-4, HIT1 + 3, POP, HIT2 + 3, HK.end + 8], [12.6, 11.4, 11.3, 10.6, 10.3]);
  return orbit(a, d, 2.3, 1150, keys(f, [HIT1, HIT2 + 4], [-0.12, -0.05], SINE));
};
const HookWorld: React.FC = () => {
  const f = useCurrentFrame();
  const fall = f < HIT1 ? 5.4 * (1 - lerp(f, -6, HIT1, 0, 1, Easing.in(Easing.quad))) : 0;
  const sink = f >= HIT1 ? -0.22 * Math.exp(-(f - HIT1) / 8) * Math.cos((f - HIT1) / 3.4) : 0;
  const float = f >= HIT1 ? seaY(GX, 0, f) : 0;
  const open = lerp(f, POP, POP + 9, 0, 1, Easing.linear);
  const rise = lerp(f, POP + 3, POP + 22, 0, 1, Easing.bezier(0.2, 0.9, 0.3, 1));
  const k1 = f >= HIT1 ? Math.exp(-(f - HIT1) / 6) : 0;
  const k2 = f >= HIT2 ? Math.exp(-(f - HIT2) / 7) : 0;
  return (
    <World3D {...hookCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.45} sun={[2.5, 6, 6]} bloom={0.75}>
      <Reflect3D y={0} strength={0.42} size={12} color={SEA}>
        {(m) => (
          <>
            <group position={[LX, 0.78 + seaY(LX, 0.3, f) + bounce(f, HIT1, 0.3, 7, 3) + bounce(f, HIT2, 0.14, 6, 3), 0.35]} rotation={[0, 0.3 + 0.2 * Math.sin(f / 17), 0.05 * Math.sin(f / 9) + 0.12 * k1]}>
              <Epic size={1.2} depth={0.3} />
            </group>
            <group position={[GX, fall + sink + float - 0.08, 0]} rotation={[0.04 * Math.sin(f / 11) + (f < HIT1 ? 0.25 : 0), 0.5 + (f < HIT1 ? f / 14 : HIT1 / 14), 0.05 * Math.sin(f / 13)]} scale={[0.56 * (1 + 0.1 * k1), 0.56 * (1 - 0.14 * k1), 0.56 * (1 + 0.1 * k1)]}>
              <Gift3D open={open} color={GIFT} ribbon={RIB} light="#FFC46B" glow={0.4} />
            </group>
            {rise > 0 && !m ? (
              <group position={[GX, 0.3 + rise * 0.44 + 0.04 * Math.sin(f / 7), 0.12]} rotation={[0.06 * Math.sin(f / 9), -0.45 + 0.35 * Math.sin(f / 19), 0.06 * Math.sin(f / 8)]} scale={0.53 * rise * (1 + 0.1 * k2)}>
                <Ship3D />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <StarSea3D />
      <Ripple at={HIT1} x={GX} r={3.2} />
      <Ripple at={HIT2} x={GX} r={2.6} color="#FFE3A3" />
      <StarBurst3D at={POP + 1} n={34} origin={[GX, 0.9, 0.2]} power={1.05} />
      <Snow3D n={46} seed="hk" box={[6, 5, 5]} />
      <Glow3D color={f >= POP ? GOLD : PINK} size={5} position={[GX, 1.3, -1.8]} opacity={0.4 + 0.35 * (k1 + k2)} />
    </World3D>
  );
};
const Hook: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(HIT1, 13, 15);
  const b = useShake(HIT2, 11, 12);
  const h1 = projectCam([GX, 0.2, 0.2], hookCam(HIT1));
  const h2 = projectCam([GX, 1.2, 0.2], hookCam(HIT2));
  const hp = projectCam([GX, 1.0, 0.2], hookCam(POP));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <Open>
        <AbsoluteFill style={{ background: NIGHT }}>
          <Sea dur={dur} x={705} y={810} />
          {vignette(0.72)}
          <SpeedLines cx={700} cy={760} opacity={f < HIT1 ? 0.42 : lerp(f, HIT1, HIT1 + 5, 0.42, 0)} />
          <HookWorld />
          {capShade(0.6)}
        </AbsoluteFill>
      </Open>
      <Shockwave at={HIT1} x={h1.x} y={h1.y} color={BLUE_L} max={820} width={28} />
      <Sparks at={HIT1} x={h1.x} y={h1.y} seed="m1" n={50} speed={34} colors={["#fff", BLUE_L, PINK_L]} />
      <WhiteFlash at={HIT1} peak={0.42} dur={6} />
      <Shockwave at={POP + 1} x={hp.x} y={hp.y} color={GOLD_L} max={760} width={26} />
      <WhiteFlash at={POP + 1} peak={0.34} dur={6} />
      <Shockwave at={HIT2} x={h2.x} y={h2.y} color="#fff" max={980} width={30} />
      <Sparks at={HIT2} x={h2.x} y={h2.y} seed="m2" n={58} speed={38} colors={["#fff", GOLD_L, PINK_L, PINK]} />
      <WhiteFlash at={HIT2} peak={0.4} dur={7} />
      <HookBadge label="ÚLTIMA HORA" date="24 DIC 2026" />
      <Note top={184} />
      <Title text="EPIC REGALA" at={-6} size={164} top={208} out={HK.gra - 5} tone="white" shine={4} />
      <Title text="SEA OF STARS" at={HK.sea - 2} size={164} top={382} out={HK.gra - 5} tone="gold" shine={HK.sta + 5} />
      <Title text="GRATIS EN PC" at={HK.gra - 3} size={168} top={208} tone="pink" shine={HIT2 + 5} />
      <Title text="SOLO HASTA NAVIDAD" at={HK.sol - 1} size={116} top={394} tone="white" shine={HK.nav + 4} />
      <Pill at={8} size={40} style={{ position: "absolute", left: 0, right: 0, top: 1204, ...(f >= HK.nav ? { opacity: 0 } : {}) }}>
        <BrandLogo slug="epicgames" size={40} color="#fff" /> EN EPIC GAMES STORE
      </Pill>
      <Pill at={HK.nav} size={42} border={GOLD_L} glow={GOLD} style={{ position: "absolute", left: 0, right: 0, top: 1202 }}>
        <Clock size={42} /> 25 DIC · 17:00, HORA DE ESPAÑA
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — cronómetro de neón con las piezas del vídeo en órbita
// =====================================================================
const LM = { menos: W("lema", "menos"), min: W("lema", "minuto"), dur: len("lema", "premio") };
const RS = PORTAL.r; // 1 unidad = radio del aro
const LCAM_D = 1920 / (2 * RS * Math.tan((17 * PI) / 180));
const LCAM: Cam = { cam: [0, 0, LCAM_D], look: [0, 0, 0], fov: 34 };
const LYC = (960 - PORTAL.y) / RS;
const LemaWorld: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [-4, LM.dur - 4], [0, 1], { ...clamp, easing: Easing.bezier(0.4, 0, 0.5, 1) });
  const pale = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#E6DCEB", roughness: 0.5, clearcoat: 0.2, envMapIntensity: 0.5 }), []);
  const pink = useMemo(() => new THREE.MeshPhysicalMaterial({ color: PINK, roughness: 0.28, clearcoat: 1, emissive: "#B0104F", emissiveIntensity: 0.6 }), []);
  const items: React.ReactNode[] = [
    <group key="g" scale={0.27} position={[0, -0.2, 0]} rotation={[0.2, f / 14, 0]}>
      <Gift3D open={0} color={GIFT} ribbon={RIB} />
    </group>,
    <group key="s" scale={0.32} position={[0, -0.24, 0]} rotation={[0.05, -0.4 + Math.sin(f / 9) * 0.4, 0]}>
      <Ship3D />
    </group>,
    <group key="m" scale={0.27}>
      <Moon3D />
    </group>,
    <group key="e" scale={0.42} rotation={[0, Math.sin(f / 7) * 0.7, -0.05]}>
      <Epic size={1.1} depth={0.26} />
    </group>,
    <group key="k" scale={0.24} rotation={[0.1, f / 10, 0.1]}>
      <Gear3D hands spin={f / 20} />
    </group>,
  ];
  const pulse = 1 + 0.06 * Math.exp(-Math.max(0, f - LM.menos) / 5) * (f >= LM.menos ? 1 : 0);
  return (
    <World3D {...LCAM} warm="#FFE9DC" cool={COOL} env={0.65} sunK={1.2} bloom={0.8}>
      <group position={[0, LYC, 0]} scale={pulse}>
        <RingTimer3D p={p} r={1} color={PINK} light={PINK_L} />
        <Text3D text="<1" at={-2} stagger={2} mode="flip" material={pink} size={0.7} depth={0.18} bevel={0.024} position={[0, 0.17, 0.05]} rotation={[0, Math.sin(f / 15) * 0.22, 0]} />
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
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 60% at 50% ${PORTAL.y}px, #7A1450 0%, #2B0B3E 52%, #080318 100%)` }}>
      <SpeedLines cx={PORTAL.x} cy={PORTAL.y} opacity={0.75} />
      <Embers n={30} seed="lm" size={0.9} speed={2.4} palette={EMB} />
      <LemaWorld />
      <Shockwave at={LM.menos} x={PORTAL.x} y={PORTAL.y} color={PINK_L} max={760} width={26} />
      <Sparks at={LM.menos} x={540} y={1150} seed="lm2" n={34} speed={26} colors={["#fff", PINK_L, GOLD_L]} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1004, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1.1, color: "#fff", textShadow: `0 5px 0 ${C.ink}`, scale: String(popSpring(f, 30, 1)) }}>TE LO CUENTO EN</div>
        <Slam at={LM.menos - 3} from={2.2} dur={6}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 116, lineHeight: 1.16, color: "#33061C", background: `linear-gradient(180deg, ${PINK_XL}, ${PINK_L} 55%, ${PINK})`, padding: "0 34px 6px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${PINK}`, whiteSpace: "nowrap" }}>MENOS DE 1 MINUTO</div>
        </Slam>
      </div>
      <WhiteFlash at={dur - 1} peak={0.25} dur={5} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. PRECIO Y PREMIO — la etiqueta de 35 € cae tachada y sale la de 0 €; después, el trofeo de 2023 bajo el eclipse
// =====================================================================
const PR = { cue: W("premio", "cuesta"), tre: W("premio", "35"), eur: W("premio", "euros"), gan: W("premio", "gano"), pre: W("premio", "premio"), mej: W("premio", "mejor"), ind: W("premio", "independiente"), ano: W("premio", "2023"), dur: len("premio", "edicion") };
const X2 = 5.4; // segunda parada de la cámara
const CUT = PR.eur - 2; // se tacha el precio
const PP = PR.gan - 7; // la cámara pasa al trofeo
const TROPHY = PR.pre + 2;
const prCam = (f: number): Cam =>
  orbit(keys(f, [0, PP, PP + 12, PR.dur], [-0.26, 0.04, -0.2, 0.18], SINE), keys(f, [0, CUT, PP, PP + 12, PR.dur], [12.2, 11, 11, 13.2, 12.2]), 2.1, keys(f, [PP, PP + 12], [1130, 872]), keys(f, [PP, PP + 12], [0, X2], SWEEP));
const SUN: V3 = [X2, 0.55, -4.6];
const PrWorld: React.FC = () => {
  const f = useCurrentFrame();
  const kc = f >= CUT ? Math.exp(-(f - CUT) / 6) : 0;
  const drop = lerp(f, 0, 8, 3, 0, Easing.out(Easing.back(1.4)));
  const off = lerp(f, CUT + 5, CUT + 16, 0, 1, Easing.in(Easing.quad));
  const zero = lerp(f, CUT + 4, CUT + 11, 3.4, 0, Easing.out(Easing.back(1.5)));
  const red = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#F0302B", emissive: new THREE.Color("#C01810"), emissiveIntensity: 0.5, roughness: 0.3, clearcoat: 1 }), []);
  const cut = lerp(f, CUT - 2, CUT + 2, 0, 1);
  const up = lerp(f, TROPHY - 9, TROPHY, 0, 1, Easing.out(Easing.back(1.5)));
  const kt = f >= TROPHY ? Math.exp(-(f - TROPHY) / 7) : 0;
  const ecl = lerp(f, PP + 4, PR.ind, 1.7, 0.05, SINE);
  const eye = prCam(f).cam;
  const shade = SUN.map((s, i) => eye[i] + (s - eye[i]) * 0.94 + [ecl, ecl * 0.15, 0][i]) as V3; // el disco oscuro, en la línea entre la cámara y el sol
  return (
    <World3D {...prCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.45} sun={[2.5, 6, 6]} bloom={0.75}>
      <Reflect3D y={0} strength={0.24} size={30} color={SEA}>
        {(m) => (
          <>
            {f < PP + 11 && !m ? (
              <>
                <group position={[-0.05 - 2.6 * off, 3.05 + drop - 0.8 * off, 0]} rotation={[0, 0.12 * Math.sin(f / 10), -0.5 * off]}>
                  <PriceTag3D title="35 €" sub="PRECIO NORMAL" swing={0.09 * Math.sin(f / 5) + 0.16 * kc * Math.sin((f - CUT) / 1.6)} w={2.5} h={1.5} color="#E9C46A" />
                  {cut > 0 ? (
                    <group position={[0, -2.36, 0.26]} rotation={[0, 0, 0.26]} scale={[cut, 1, 1]}>
                      <mesh material={red}>
                        <boxGeometry args={[2.5, 0.16, 0.12]} />
                      </mesh>
                    </group>
                  ) : null}
                </group>
                {f >= CUT + 4 ? (
                  <group position={[0.1, 3.05 + zero, 0.5]} rotation={[0, -0.1 + 0.12 * Math.sin(f / 9), 0]}>
                    <PriceTag3D title="0 €" sub="HASTA EL 25 DIC" swing={0.1 * Math.sin(f / 5 + 1)} w={2.5} h={1.5} color={PINK} />
                  </group>
                ) : null}
              </>
            ) : null}
            {f >= PP ? (
              <>
                <group position={[X2, 0, 0]}>
                  <Pedestal3D h={0.42} r={0.74} color={GOLD} body={BODY} on={0.6 + 0.4 * up} />
                </group>
                <group position={[X2, 0.42 + 0.74 * up - 0.03, 0]} rotation={[0, 0.35 * Math.sin(f / 16) + (1 - up) * 3, 0.03 * kt * Math.sin(f)]} scale={Math.max(0.001, up * (0.44 + 0.04 * kt))}>
                  <Trophy3D at={TROPHY} accent={GOLD} />
                </group>
              </>
            ) : null}
          </>
        )}
      </Reflect3D>
      {f >= PP ? (
        <>
          <group position={SUN} scale={1.3}>
            <Moon3D sun k={0.85} />
          </group>
          <group position={shade} scale={1.16}>
            <mesh>
              <sphereGeometry args={[1, 48, 32]} />
              <meshBasicMaterial color="#0A0820" toneMapped={false} />
            </mesh>
          </group>
          {f >= TROPHY ? <Confetti3D at={TROPHY} n={70} origin={[X2, 1.0, 0.3]} colors={[GOLD, PINK, "#F4E9D0", BLUE]} seed="tr" /> : null}
          <StarBurst3D at={PR.ano} n={18} origin={[X2, 1.2, 0.5]} power={0.9} seed="an" />
        </>
      ) : null}
      <StarSea3D x={X2 / 2} w={17} n={2300} seed="pr" />
      <Glow3D color={f < PP + 4 ? PINK : GOLD} size={5.4} position={[f < PP + 4 ? 0 : X2, 1.4, -2]} opacity={0.36 + 0.4 * Math.max(kc, kt)} />
    </World3D>
  );
};
const Premio: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const s1 = useShake(CUT, 9, 12);
  const s2 = useShake(TROPHY, 9, 11);
  const p = projectCam([0, 1.1, 0.3], prCam(CUT));
  const t = projectCam([X2, 1.5, 0.2], prCam(TROPHY));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${s1.x + s2.x}px ${s1.y + s2.y}px` }}>
      <UhdPhoto dir={IMG} name={f < PP + 6 ? "arbol" : "templo"} dur={dur} zoom={f < PP + 6 ? [1.08, 1.3] : [1.5, 1.64]} par={[-26, 28]} dim={0.08} blur={f < PP + 6 ? 3 : 0} tint={PINK} />
      {vignette(0.72)}
      <PrWorld />
      {capShade(0.62)}
      <Shockwave at={CUT} x={p.x} y={p.y} color={RED_L} max={620} width={24} />
      <Sparks at={CUT} x={p.x} y={p.y} seed="ct" n={40} speed={28} colors={["#fff", RED_L, GOLD_L]} />
      <WhiteFlash at={CUT} peak={0.26} dur={6} />
      <Shockwave at={TROPHY} x={t.x} y={t.y} color={GOLD_L} max={760} width={26} />
      <Sparks at={TROPHY} x={t.x} y={t.y} seed="tr" n={46} speed={30} colors={["#fff", GOLD_L, PINK_L]} />
      <WhiteFlash at={TROPHY} peak={0.3} dur={6} />
      <Bar active={1} />
      <Note />
      <Title text="CUESTA UNOS" at={PR.cue - 1} size={138} top={214} out={PP} tone="white" shine={PR.tre} />
      <Title text="35 EUROS" at={PR.tre - 2} size={176} top={362} out={PP} tone="gold" shine={PR.eur + 3} />
      <Title text="MEJOR INDIE DE 2023" at={PR.pre - 2} size={117} top={212} tone="gold" shine={PR.ano} />
      <GtaFx name="vj24-sello" from={PP + 4} durationInFrames={84} style={{ translate: "36px -92px", scale: "0.8", transformOrigin: "504px 1372px" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LA EDICIÓN — el barco cruza el mar hacia la luna; después, el juego y su expansión se juntan en una sola edición
// =====================================================================
const ED = { es: W("edicion", "es"), ave: W("edicion", "aventura"), rol: W("edicion", "rol"), lle: W("edicion", "llevas"), edi: W("edicion", "edicion"), com: W("edicion", "completa"), con: W("edicion", "con"), exp: W("edicion", "expansion"), dur: len("edicion", "util") };
const EP = ED.lle - 7;
const JOIN = ED.com + 2;
const edCam = (f: number): Cam =>
  orbit(keys(f, [0, EP, EP + 12, ED.dur], [-0.42, -0.1, -0.18, 0.16], SINE), keys(f, [0, EP, EP + 12, JOIN, ED.dur], [11.2, 9.8, 12, 10.9, 10.3]), keys(f, [0, EP], [1.5, 2.1]), 1140, keys(f, [EP, EP + 12], [0, X2], SWEEP));
const CS = 1.2; // tamaño de las cajas
const EdWorld: React.FC = () => {
  const f = useCurrentFrame();
  const sx = lerp(f, -2, EP + 8, -0.75, 0.6, Easing.linear);
  const y = seaY(sx, 0, f, 1.6);
  const pitch = 0.9 * (seaY(sx + 0.8, 0, f, 1.6) - seaY(sx - 0.8, 0, f, 1.6));
  const gap = f < JOIN ? keys(f, [EP + 4, JOIN - 6, JOIN], [0.8, 0.78, 0.63], Easing.in(Easing.quad)) : 0.63;
  const kj = f >= JOIN ? Math.exp(-(f - JOIN) / 6) : 0;
  const inn = [0, 3].map((d) => 3.4 * (1 - lerp(f, EP + d, EP + d + 11, 0, 1, Easing.out(Easing.cubic)))); // caen del cielo
  const ex = f >= ED.exp ? Math.exp(-(f - ED.exp) / 7) : 0;
  return (
    <World3D {...edCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.45} sun={[-2, 6, 6]} bloom={0.75}>
      <Reflect3D y={0} strength={0.42} size={22} color={SEA}>
        {() => (
          <>
            {f < EP + 11 ? (
              <group position={[sx, y - 0.04, 0.2]} rotation={[0.06 * Math.sin(f / 9), -0.28, pitch]} scale={0.8}>
                <Ship3D />
              </group>
            ) : null}
            {f >= EP ? (
              <>
                <group scale={CS} position={[X2 - gap * CS, 0.02 + inn[0] + seaY(X2 - 1, 0, f) + bounce(f, JOIN, 0.22, 7, 2.8), 0]} rotation={[0, 0.3 - 0.2 * (f >= JOIN ? 1 : 0) + 0.05 * Math.sin(f / 11), 0.05 * kj]}>
                  <GameCase3D title={["SEA OF", "STARS"]} color="#23366F" band={PINK}>
                    <SeaIcon s={1.1} />
                  </GameCase3D>
                </group>
                <group position={[X2 + gap * CS, 0.02 + inn[1] + seaY(X2 + 1, 0, f) + bounce(f, JOIN, 0.22, 7, 2.8), 0]} rotation={[0, -0.3 + 0.2 * (f >= JOIN ? 1 : 0) + 0.05 * Math.sin(f / 11 + 1), -0.05 * kj]} scale={CS * (1 + 0.07 * ex)}>
                  <GameCase3D title={["THROES OF THE", "WATCHMAKER"]} color="#6A3A17" band={GOLD} size={0.15}>
                    <group scale={0.36}>
                      <Gear3D hands spin={f / 16} />
                    </group>
                  </GameCase3D>
                </group>
              </>
            ) : null}
          </>
        )}
      </Reflect3D>
      {f >= EP
        ? [[0.78, 1.0, -0.55, 1.06, 1], [1.62, 0.28, -0.75, 0.4, -1]].map(([x, yy, z, s, d], i) => (
            <group key={i} position={[X2 + x, yy, z]} scale={s * popSpring(f, 30, ED.con - 2 + i * 3)}>
              <Gear3D spin={(d * f) / 14} teeth={12 - i} />
            </group>
          ))
        : null}
      <StarSea3D x={X2 / 2} w={17} n={2300} seed="ed" amp={1.6} />
      <Ripple at={JOIN} x={X2} r={2.8} color="#FFE3A3" />
      <Snow3D n={34} seed="ed" box={[6, 5, 5]} />
      <Glow3D color={f < EP + 4 ? BLUE : GOLD} size={5} position={[f < EP + 4 ? 0.2 : X2, 1.4, -2]} opacity={0.36 + 0.4 * kj} />
    </World3D>
  );
};
const Edicion: React.FC<SceneProps> = ({ dur }) => {
  const sh = useShake(JOIN, 10, 12);
  const j = projectCam([X2, 1.0, 0.3], edCam(JOIN));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${sh.x}px ${sh.y}px` }}>
      <Sea dur={dur} x={540} y={820} s={1.75} par={[14, -14]} tint={BLUE} />
      {vignette(0.72)}
      <EdWorld />
      {capShade(0.62)}
      <Shockwave at={JOIN} x={j.x} y={j.y} color={GOLD_L} max={820} width={28} />
      <Sparks at={JOIN} x={j.x} y={j.y} seed="jn" n={52} speed={32} colors={["#fff", GOLD_L, PINK_L]} />
      <WhiteFlash at={JOIN} peak={0.36} dur={6} />
      <Bar active={2} />
      <Note />
      <Title text="UNA AVENTURA" at={1} size={140} top={214} out={EP} tone="white" shine={ED.ave} />
      <Title text="DE ROL" at={ED.rol - 2} size={186} top={356} out={EP} tone="pink" shine={ED.rol + 4} />
      <Title text="EDICIÓN COMPLETA" at={ED.edi - 2} size={128} top={216} tone="gold" shine={JOIN + 4} />
      <Title text="CON SU EXPANSIÓN" at={ED.con - 2} size={124} top={356} tone="white" shine={ED.exp + 4} />
      <Pill at={JOIN + 2} size={40} border={GOLD_L} glow={GOLD} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        <Check size={40} /> SUNSET EDITION, LA MÁS RECIENTE
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. LO ÚTIL — se pulsa «Obtener» en el PC; después, el juego cae en la balda de tu cuenta
// =====================================================================
const UT = { pul: W("util", "pulsa"), obt: W("util", "obtener"), tie: W("util", "tienda"), epi: W("util", "epic"), que: W("util", "queda"), cue: W("util", "cuenta"), aun: W("util", "aunque"), no: W("util", "no"), ins: W("util", "instales"), dur: len("util", "otro") };
const PRESS = UT.obt + 4;
const UP = UT.que - 9;
const LAND = UT.cue - 2;
const utCam = (f: number): Cam =>
  orbit(keys(f, [0, PRESS, UP + 12, UT.dur], [-0.3, 0.06, -0.16, 0.14], SINE), keys(f, [0, PRESS, UP, UP + 12, UT.dur], [12.4, 10.4, 10.2, 12.9, 12.1]), 2, keys(f, [UP, UP + 12], [1136, 962]), keys(f, [UP, UP + 12], [0, X2], SWEEP));
const UtWorld: React.FC = () => {
  const f = useCurrentFrame();
  const pr = f >= PRESS - 2 ? Math.max(0, 1 - Math.abs(f - PRESS) / 4) : 0;
  const px = keys(f, [4, PRESS - 3], [1.7, 0.64], Easing.out(Easing.cubic));
  const py = keys(f, [4, PRESS - 3], [0.1, 0.63], Easing.out(Easing.cubic));
  const fall = lerp(f, UP + 6, LAND, 3.2, 0, Easing.in(Easing.quad));
  const kl = f >= LAND ? Math.exp(-(f - LAND) / 6) : 0;
  return (
    <World3D {...utCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.45} sun={[2.5, 6, 6]} bloom={0.65}>
      <Reflect3D y={0} strength={0.17} size={30} color="#07041A">
        {(m) => (
          <>
            {f < UP + 11 ? (
              <>
                <group position={[0, 0.02 + bounce(f, PRESS, 0.1, 5, 2.4), 0]} rotation={[0, 0.05 * Math.sin(f / 15), 0]} scale={popSpring(f, 30, -3)}>
                  <Monitor3D title="SEA OF STARS" off="35 €" price="0 €" press={pr} done={f >= PRESS + 5} />
                </group>
                {!m ? (
                  <group position={[px, py + 0.02 * Math.sin(f / 5), 0.42]}>
                    <Pointer3D size={0.42} press={pr} />
                  </group>
                ) : null}
                <group position={[-1.14, 0, 0.85]} rotation={[0, 0.5, 0]} scale={0.26 * popSpring(f, 30, 5)}>
                  <Gift3D open={lerp(f, PRESS, PRESS + 9, 0, 1, Easing.linear)} color={GIFT} ribbon={RIB} light="#FFC46B" glow={0.35} />
                </group>
              </>
            ) : null}
            {f >= UP ? (
              <group position={[X2, 0.08, 0]}>
                <Shelf3D />
                {[[-1.4, "#3A4468", "#6E7BA6"], [1.4, "#4A3A5E", "#8A74A8"]].map(([x, c, b], i) => (
                  <group key={i} position={[x as number, 0, 0.05]} rotation={[0, i ? -0.12 : 0.12, 0]}>
                    <GameCase3D title={["TU", "JUEGO"]} color={c as string} band={b as string} ink="#A9AEC6">
                      <group scale={0.14}>
                        <Gamepad3D color="#7C83A0" accent="#6E7BA6" />
                      </group>
                    </GameCase3D>
                  </group>
                ))}
                <group position={[0, fall + bounce(f, LAND, 0.16, 6, 2.6), 0.16 + 0.35 * (fall / 3.2)]} rotation={[0, 0.08 * Math.sin(f / 10), 0.12 * (fall / 3.2)]} scale={1.04 + 0.05 * kl}>
                  <GameCase3D title={["SEA OF", "STARS"]} color="#23366F" band={PINK}>
                    <SeaIcon s={1.1} />
                  </GameCase3D>
                </group>
                {f >= UT.cue + 5 && !m ? (
                  <group position={[0.62, 1.42, 0.62]} scale={0.3 * popSpring(f, 30, UT.cue + 5)}>
                    <OkBadge />
                  </group>
                ) : null}
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <StarBurst3D at={PRESS + 5} n={24} origin={[-1.14, 0.5, 0.9]} power={0.9} seed="pg" />
      <StarBurst3D at={LAND} n={20} origin={[X2, 1.4, 0.6]} power={0.8} seed="ln" />
      <Snow3D n={30} seed="ut" box={[6, 5, 4]} />
      <Glow3D color={f < UP + 4 ? PINK : GOLD} size={5} position={[f < UP + 4 ? 0 : X2, 1.2, -1.8]} opacity={0.4 + 0.3 * Math.max(pr, kl)} />
    </World3D>
  );
};
const Util: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const s1 = useShake(PRESS, 7, 9);
  const s2 = useShake(LAND, 9, 11);
  const b = projectCam([0.65, 0.68, 0.2], utCam(PRESS));
  const l = projectCam([X2, 0.9, 0.3], utCam(LAND));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${s1.x + s2.x}px ${s1.y + s2.y}px` }}>
      <UhdPhoto dir={IMG} name="arbol" dur={dur} zoom={[1.08, 1.24]} par={[-26, 28]} dim={0.12} blur={2} tint={PINK} />
      {vignette(0.72)}
      <UtWorld />
      {capShade(0.62)}
      <Shockwave at={PRESS} x={b.x} y={b.y} color={PINK_L} max={560} width={22} />
      <Sparks at={PRESS} x={b.x} y={b.y} seed="bt" n={36} speed={26} colors={["#fff", PINK_L, GOLD_L]} />
      <WhiteFlash at={PRESS} peak={0.24} dur={6} />
      <Shockwave at={LAND} x={l.x} y={l.y} color={GOLD_L} max={700} width={24} />
      <Sparks at={LAND} x={l.x} y={l.y} seed="ld" n={42} speed={28} colors={["#fff", GOLD_L, "#9CF0BD"]} />
      <WhiteFlash at={LAND} peak={0.28} dur={6} />
      <Bar active={3} />
      <Note />
      <Pill at={1} size={46} bg={PINK} border="#fff" glow={PINK} style={{ position: "absolute", left: 0, right: 0, top: 262, rotate: "-2deg", ...(f >= UT.pul - 3 ? { opacity: 0 } : {}) }}>
        📌 LO ÚTIL
      </Pill>
      <Title text="PULSA «OBTENER»" at={UT.pul - 2} size={132} top={214} out={UP} tone="white" shine={PRESS + 3} />
      <Title text="EN LA TIENDA DE EPIC" at={UT.tie - 4} size={112} top={352} out={UP} tone="pink" shine={UT.epi + 3} />
      <Title text="SE QUEDA EN TU CUENTA" at={UT.que - 2} size={103} top={218} tone="green" shine={UT.cue + 4} />
      <Title text="AUNQUE NO LO INSTALES" at={UT.aun - 1} size={103} top={334} tone="white" shine={UT.ins + 3} />
      <Pill at={UT.pul + 2} size={34} style={{ position: "absolute", left: 0, right: 0, top: 1206, ...(f >= UP + 2 ? { opacity: 0 } : {}) }}>
        EPIC PUEDE PEDIR VERIFICACIÓN EN DOS PASOS
      </Pill>
      <GtaFx name="vj24-objetivo" from={UP + 3} style={{ translate: "0 746px" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. ¿LLEGAS TARDE? — el regalo del 24 se cierra y el del 25 da un salto: a la misma hora, otro juego sorpresa
// =====================================================================
const OT = { lle: W("otro", "llegas"), tar: W("otro", "tarde"), esa: W("otro", "esa"), hor: W("otro", "hora"), reg: W("otro", "regalan"), otr: W("otro", "otro"), dur: len("otro", "opinion") };
const SHUT = OT.tar + 5;
const NEXT = OT.reg + 1;
const GS = 1.14; // separación entre regalos
const otCam = (f: number): Cam => orbit(keys(f, [0, OT.dur], [-0.22, 0.12], SINE), keys(f, [0, SHUT, NEXT, OT.dur], [12.6, 11.8, 11, 10.4]), 2.1, 1006, keys(f, [0, OT.esa, NEXT], [0.02, 0.06, 0.25], SINE));
const OtWorld: React.FC = () => {
  const f = useCurrentFrame();
  const shut = 1 - lerp(f, OT.tar - 1, SHUT, 0, 1, Easing.in(Easing.quad));
  const kn = f >= NEXT ? Math.exp(-(f - NEXT) / 8) : 0;
  const shiver = f >= OT.esa && f < NEXT ? 0.06 * Math.sin(f * 1.9) : 0;
  const day = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#C9BCC8", roughness: 0.6, envMapIntensity: 0.4 }), []);
  const G: [string, string, string, number][] = [
    ["23", "#3B4270", "#7A84B8", 0],
    ["24", GIFT, RIB, shut],
    ["25", "#2B57D6", RIB, 0],
  ];
  return (
    <World3D {...otCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.45} sun={[2.5, 6, 6]} bloom={0.72}>
      <Reflect3D y={0} strength={0.4} size={12} color={SEA}>
        {(m) => (
          <>
            {G.map(([n, c, r, o], i) => {
              const x = (i - 1) * GS;
              const hop = i === 2 ? bounce(f, NEXT, 0.55, 9, 3.4) : i === 1 ? bounce(f, SHUT, 0.12, 6, 2.6) : 0;
              const s = (i === 2 ? 0.46 + 0.07 * lerp(f, NEXT - 3, NEXT + 4, 0, 1) : i === 1 ? 0.46 : 0.36) * popSpring(f, 30, i * 2 - 3);
              return (
                <group key={n} position={[x + (i === 2 ? 0.1 : 0), seaY(x, i === 2 ? 0.4 : 0, f) + hop - 0.03, i === 2 ? 0.4 : i ? 0 : -0.4]}>
                  <group rotation={[0, 0.42 + (i === 2 ? shiver * 1.6 : 0), i === 2 ? shiver : 0.03 * Math.sin(f / 11 + i)]} scale={s}>
                    <Gift3D open={o} color={c} ribbon={r} light="#FFC46B" glow={0.35} />
                  </group>
                  {!m ? (
                    <group position={[0, 0.3, 0.76]} scale={(0.86 * s) / 0.46}>
                      <mesh position={[0, 0, -0.03]}>
                        <boxGeometry args={[0.5, 0.36, 0.05]} />
                        <meshPhysicalMaterial color={i === 2 ? "#17348F" : "#3A0A28"} roughness={0.5} clearcoat={0.5} />
                      </mesh>
                      <Text3D text={n} mode="none" material={day} size={0.22} depth={0.03} bevel={0.006} position={[0, 0, 0.02]} />
                    </group>
                  ) : null}
                </group>
              );
            })}
            {f >= NEXT - 1 && !m ? (
              <group position={[GS + 0.08, 1.33 + 0.04 * Math.sin(f / 6) + bounce(f, NEXT, 0.16, 8, 3), 0.5]} rotation={[0, 0.5 * Math.sin(f / 9), 0.08 * Math.sin(f / 7)]} scale={popSpring(f, 30, NEXT - 1)}>
                <Question size={0.5} />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <StarSea3D seed="ot" />
      <Ripple at={NEXT} x={GS} z={0.4} r={2.6} />
      <StarBurst3D at={NEXT} n={30} origin={[GS, 0.9, 0.5]} power={1} seed="nx" />
      <Snow3D n={40} seed="ot" box={[6, 5, 5]} />
      <Glow3D color={f >= NEXT ? BLUE : PINK} size={4.8} position={[f >= NEXT ? GS : 0, 1.2, -1.8]} opacity={0.42 + 0.4 * kn} />
    </World3D>
  );
};
const Otro: React.FC<SceneProps> = ({ dur }) => {
  const sh = useShake(NEXT, 9, 12);
  const n = projectCam([GS, 0.7, 0.5], otCam(NEXT));
  const c = projectCam([0, 0.8, 0.2], otCam(SHUT));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${sh.x}px ${sh.y}px` }}>
      <Sea dur={dur} x={330} y={780} s={1.56} />
      {vignette(0.72)}
      <OtWorld />
      {capShade(0.62)}
      <Shockwave at={SHUT} x={c.x} y={c.y} color={PINK_L} max={420} width={20} />
      <Shockwave at={NEXT} x={n.x} y={n.y} color={BLUE_L} max={820} width={28} />
      <Sparks at={NEXT} x={n.x} y={n.y} seed="nx" n={50} speed={32} colors={["#fff", BLUE_L, GOLD_L]} />
      <WhiteFlash at={NEXT} peak={0.32} dur={6} />
      <Bar active={4} />
      <Note />
      <Title text="¿LLEGAS TARDE?" at={OT.lle - 2} size={142} top={212} out={OT.reg - 5} tone="white" shine={OT.tar + 3} />
      <Title text="25 DIC, MISMA HORA" at={OT.esa - 1} size={116} top={362} out={OT.reg - 5} tone="pink" shine={OT.hor + 3} />
      <Title text="REGALAN OTRO" at={OT.reg - 3} size={152} top={212} tone="gold" shine={OT.otr + 4} />
      <Title text="JUEGO SORPRESA" at={OT.reg + 5} size={136} top={372} tone="white" shine={OT.otr + 9} />
      <Hours at={OT.esa} top={1106} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. OPINIÓN — tres regalos de la campaña en el podio; la corona cae sobre el de Sea of Stars
// =====================================================================
const OP = { op: W("opinion", "opinion"), mej: W("opinion", "mejor"), reg: W("opinion", "regalo"), epi: W("opinion", "epic"), fie: W("opinion", "fiestas"), men: W("opinion", "menos"), aho: W("opinion", "ahora"), dur: len("opinion", "cierre") };
const CROWN = OP.reg + 3;
const opCam = (f: number): Cam => orbit(keys(f, [0, CROWN, OP.dur], [-0.24, 0.04, 0.2], SINE), keys(f, [0, CROWN - 4, CROWN + 4, OP.dur], [13, 12.2, 11.8, 11.4]), 2.1, 1066);
const PX = 1.18;
const OpWorld: React.FC = () => {
  const f = useCurrentFrame();
  const hC = keys(f, [OP.mej - 6, OP.mej + 4], [0.3, 0.58], Easing.out(Easing.back(1.4)));
  const kc = f >= CROWN ? Math.exp(-(f - CROWN) / 7) : 0;
  const cy = lerp(f, CROWN - 9, CROWN, 3.2, 0, Easing.in(Easing.quad));
  const sq = 1 - 0.12 * kc;
  return (
    <World3D {...opCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.4} sun={[1.5, 6, 6]} bloom={0.68}>
      <Reflect3D y={0} strength={0.16} size={18} color="#0A0418">
        {() => (
          <>
            {([[-PX, "#3B6E63", "#C9D6D0"], [PX, "#5B4A8E", "#C9C0E0"]] as [number, string, string][]).map(([x, c, r], i) => (
              <group key={i} position={[x, 0, 0.1]}>
                <Pedestal3D h={0.3} r={0.5} color={BLUE} body={BODY} on={0.5} />
                <group position={[0, 0.3 + bounce(f, CROWN, 0.12, 6, 2.6), 0]} rotation={[0, 0.4 - 0.8 * i, 0]} scale={0.4 * popSpring(f, 30, 1 + i * 3)}>
                  <Gift3D open={0} color={c} ribbon={r} />
                </group>
              </group>
            ))}
            <Pedestal3D h={hC} r={0.62} color={GOLD} body={BODY} on={0.6 + 0.4 * kc} />
            <group position={[0, hC + 0.02, 0]} rotation={[0, 0.4 + 0.25 * Math.sin(f / 15), 0.03 * kc * Math.sin(f)]} scale={[0.45 * (2 - sq), 0.45 * sq, 0.45 * (2 - sq)]}>
              <Gift3D open={0} color={GIFT} ribbon={RIB} />
            </group>
            {f >= CROWN - 9 ? (
              <group position={[0, hC + 0.02 + 0.45 * 1.62 * sq + cy + bounce(f, CROWN, 0.1, 6, 2.6), 0]} rotation={[0.1, 0.3 + 0.25 * Math.sin(f / 15), -0.06]} scale={0.52}>
                <Crown3D gems={[PINK, BLUE]} glow={0.4 * kc} />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      {f >= CROWN ? <Confetti3D at={CROWN} n={60} origin={[0, 1.9, 0.3]} colors={[GOLD, PINK, "#F4E9D0", BLUE]} seed="cw" /> : null}
      <Snow3D n={34} seed="op" box={[6, 5, 4]} />
      <Glow3D color={f >= CROWN ? GOLD : PINK} size={5.2} position={[0, 1.6, -1.8]} opacity={0.42 + 0.35 * kc} />
    </World3D>
  );
};
const Opinion: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const sh = useShake(CROWN, 10, 13);
  const c = projectCam([0, 1.8, 0.3], opCam(CROWN));
  const cam = opCam(f);
  const lab = (x: number, at: number, lines: string[]) => (
    <div key={lines[0]} style={{ position: "absolute", left: projectCam([x, 0, 0.5], cam).x - 160, width: 320, top: 1078, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 31, lineHeight: 1.12, color: "#E6E0F5", textShadow: "0 3px 10px #000, 0 0 18px #000", opacity: lerp(f, at, at + 6, 0, 1) }}>
      {lines.map((t) => (
        <div key={t}>{t}</div>
      ))}
    </div>
  );
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="arbol" dur={dur} zoom={[1.26, 1.1]} par={[24, -26]} dim={0.16} blur={2} tint={PINK} />
      {vignette(0.72)}
      <OpWorld />
      {capShade(0.62)}
      <Embers n={20} seed="op" size={0.7} speed={0.9} opacity={0.6} palette={EMB} />
      <Shockwave at={CROWN} x={c.x} y={c.y} color={GOLD_L} max={760} width={28} />
      <Sparks at={CROWN} x={c.x} y={c.y} seed="cr" n={50} speed={32} colors={["#fff", GOLD_L, PINK_L]} />
      <WhiteFlash at={CROWN} peak={0.32} dur={6} />
      <Bar active={5} />
      <Note />
      <Pill at={OP.op - 3} size={42} bg={PINK} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 210, rotate: "-2deg" }}>
        <svg width={38} height={36} viewBox="0 0 38 36">
          <path d="M 6 3 H 32 a 4 4 0 0 1 4 4 V 22 a 4 4 0 0 1 -4 4 H 18 L 9 34 V 26 H 6 a 4 4 0 0 1 -4 -4 V 7 a 4 4 0 0 1 4 -4 Z" fill="#fff" />
          <path d="M 9 11 H 29 M 9 18 H 23" stroke={PINK} strokeWidth={3.4} strokeLinecap="round" />
        </svg>
        MI OPINIÓN
      </Pill>
      <Title text="EL MEJOR REGALO" at={OP.mej - 2} size={136} top={300} tone="gold" shine={CROWN + 4} />
      <Title text="DE EPIC ESTAS FIESTAS" at={OP.epi - 3} size={106} top={444} tone="white" shine={OP.fie + 4} />
      {lab(-PX, 8, ["SKULL AND", "BONES"])}
      {lab(PX, 11, ["GRAVEYARD", "KEEPER"])}
      {lab(0, CROWN + 2, ["SEA OF STARS"])}
      <Pill at={OP.men - 1} size={42} border={GOLD_L} glow={GOLD} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        AL MENOS, HASTA AHORA
      </Pill>
      {f >= CROWN ? <Glint at={CROWN + 3} /> : null}
    </AbsoluteFill>
  );
};

// =====================================================================
// 8. CIERRE — la pregunta: con el SÍ se abre el regalo y sale el barco; con el NO se cierra
// =====================================================================
const CI = { has: W("cierre", "has"), ped: W("cierre", "pedido"), ya: W("cierre", "ya"), te: W("cierre", "te"), com: W("cierre", "comentarios") };
const TAPS = [CI.ya + 3, CI.ya + 17];
const ciCam = (f: number): Cam => orbit(keys(f, [0, 130], [-0.16, 0.14], SINE), keys(f, [0, 20, 130], [13.2, 12.2, 11.6]), 2.1, 938);
const CiWorld: React.FC = () => {
  const f = useCurrentFrame();
  const open = f < TAPS[1] ? lerp(f, TAPS[0], TAPS[0] + 8, 0, 1, Easing.linear) : 1 - lerp(f, TAPS[1] + 1, TAPS[1] + 7, 0, 1);
  const tap = TAPS.reduce((k, t) => k + bounce(f, t, 0.12, 6, 2.6), 0);
  const ship = Easing.out(Easing.cubic)(open);
  return (
    <World3D {...ciCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.45} sun={[2, 6, 6]} bloom={0.72}>
      <Reflect3D y={0} strength={0.4} size={12} color={SEA}>
        {(m) => (
          <>
            <group position={[0, seaY(0, 0, f) - 0.03 + bounce(f, TAPS[1] + 6, 0.1, 5, 2.4), 0]} rotation={[0, 0.42 + 0.1 * Math.sin(f / 14), 0.03 * Math.sin(f / 9)]} scale={0.58 * popSpring(f, 30, -2)}>
              <Gift3D open={open} color={GIFT} ribbon={RIB} light="#FFC46B" glow={0.4} />
            </group>
            {ship > 0.05 && !m ? (
              <group position={[0, 0.35 + 0.42 * ship + 0.03 * Math.sin(f / 7), 0.1]} rotation={[0, -0.45 + 0.3 * Math.sin(f / 13), 0.05 * Math.sin(f / 8)]} scale={0.5 * ship}>
                <Ship3D />
              </group>
            ) : null}
            <group position={[-1.32, 0.66 + seaY(-1.3, 0.2, f) + tap, 0.2]} rotation={[0, 0.3 + 0.3 * Math.sin(f / 16), 0]} scale={popSpring(f, 30, 2)}>
              <Epic size={1.0} depth={0.26} />
            </group>
            <group position={[1.32, 0.6 + seaY(1.3, 0.2, f) + tap, 0.2]} rotation={[0.25, -0.35 + 0.2 * Math.sin(f / 13), 0.06 * Math.sin(f / 8)]} scale={0.21 * popSpring(f, 30, 5)}>
              <Gamepad3D color="#A79DB8" accent={PINK} press={TAPS} />
            </group>
          </>
        )}
      </Reflect3D>
      <StarSea3D seed="ci" />
      <StarBurst3D at={TAPS[0] + 1} n={28} origin={[0, 0.9, 0.3]} power={1} seed="si" />
      <Snow3D n={40} seed="ci" box={[6, 5, 5]} />
      <Glow3D color={open > 0.4 ? GOLD : PINK} size={5} position={[0, 1, -1.6]} opacity={0.45} />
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
      <Sea dur={dur} x={540} y={640} s={1.5} par={[14, -14]} />
      {vignette(0.7)}
      <CiWorld />
      {capShade(0.62)}
      <Embers n={18} seed="ci" size={0.7} speed={0.9} opacity={0.6} palette={EMB} />
      <Bar active={6} />
      <Note />
      <Title text="¿LO HAS PEDIDO YA?" at={1} size={121} top={214} tone="pink" shine={CI.ya + 4} />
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
            <CommentBubble w={110} color={PINK} />
          </div>
        );
      })}
      <Tag at={CI.te - 2} top={1128} size={80} color="#33061C" bg={`linear-gradient(180deg, ${PINK_XL}, ${PINK_L} 60%, ${PINK})`}>
        TE LEO EN COMENTARIOS
      </Tag>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1246, textAlign: "center", whiteSpace: "nowrap", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 22, lineHeight: 1.3, color: "#fff", opacity: lerp(f, 6, 16, 0, 0.85), textShadow: "0 2px 6px #000" }}>
        Fuentes: Vandal · 3DJuegos · SomosXbox · GameRant · The Game Awards
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada 1080×1920; zona clave y 240-1680)
// =====================================================================
const ThumbWorld: React.FC = () => (
  <World3D {...orbit(-0.1, 9.6, 2.1, 1050, 0.02)} warm={WARM} cool={COOL} env={0.66} sunK={1.55} sun={[2.5, 6, 6]} bloom={0.8}>
    <Reflect3D y={0} strength={0.42} size={12} color={SEA}>
      {(m) => (
        <>
          <group position={[-0.84, 0.72, 0.35]} rotation={[0, 0.3, -0.04]}>
            <Epic size={1.16} depth={0.3} />
          </group>
          <group position={[0.52, 0, 0]} rotation={[0, 0.5, 0]} scale={0.6}>
            <Gift3D open={1} color={GIFT} ribbon={RIB} light="#FFC46B" glow={0.4} />
          </group>
          {!m ? (
            <group position={[0.52, 0.82, 0.15]} rotation={[0, -0.4, 0.04]} scale={0.6}>
              <Ship3D />
            </group>
          ) : null}
        </>
      )}
    </Reflect3D>
    <StarSea3D />
    <Glow3D color={GOLD} size={4.8} position={[0.55, 1.4, -1.4]} opacity={0.6} />
    <Glow3D color={PINK} size={4.6} position={[-1, 1, -1.4]} opacity={0.55} />
  </World3D>
);
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <Sea dur={1} x={760} y={650} s={1.72} par={[0, 0]} dim={0} />
    {vignette(0.6)}
    <ThumbWorld />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,3,24,0) 54%, rgba(8,3,24,0.86) 65%, rgba(8,3,24,0.94) 100%)" }} />
    <div style={{ position: "absolute", left: 80, top: 244, display: "flex" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1082, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <MetalText text="SEA OF STARS" size={186} top="#FFFBEA" mid={GOLD_L} bot="#E08A1E" shineAt={-100} glow={GOLD} />
      <div style={{ marginTop: 2 }}>
        <MetalText text="GRATIS" size={262} top="#FFF4FA" mid="#FF9CCB" bot="#FF2E88" shineAt={-100} glow={PINK} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1580, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 78, lineHeight: 1.14, color: "#33061C", background: `linear-gradient(180deg, ${PINK_XL}, ${PINK_L} 55%, ${PINK})`, padding: "0 30px 5px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${PINK}aa`, whiteSpace: "nowrap" }}>EN EPIC, HASTA EL 25 DIC</div>
    </div>
    <AiImageNote top={1700} text="FONDO GENERADO CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: LemaScene, Enter: seaIn, overlap: TEAR, sfx: null },
  { key: "premio", firstSeg: "premio", C: Premio, Enter: portalIn, overlap: TEAR, sfx: null },
  { key: "edicion", firstSeg: "edicion", C: Edicion, Enter: warpIn, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: pixelIn, overlap: TEAR, sfx: null },
  { key: "otro", firstSeg: "otro", C: Otro, Enter: irisIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: curtainIn, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: wrapIn, overlap: TEAR, sfx: null },
];

const CUTS: [string, string, number][] = [
  ["lema", TRANS_SFX.level, 0.5],
  ["premio", TRANS_SFX.portal, 0.5],
  ["edicion", TRANS_SFX.warp, 0.46],
  ["util", TRANS_SFX.pixel, 0.46],
  ["otro", TRANS_SFX.iris, 0.46],
  ["opinion", TRANS_SFX.curtain, 0.5],
  ["cierre", TRANS_SFX.wrap, 0.5],
];
export const SfxCues: React.FC = () => {
  const g = (id: string, f: number) => (id === "hook" ? 0 : sceneF(id)) + f;
  const cue = (id: string, f: number, src: string, volume: number) => <Sfx key={`${id}-${f}-${src}`} at={g(id, f)} src={src} volume={volume} />;
  return (
    <>
      {CUTS.map(([id, src, v]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={v} />
      ))}
      {/* el mar sube; el lazo del regalo se ata y se abre */}
      {cue("lema", 4, "shimmer", 0.3)}
      {cue("cierre", 4, "pop", 0.34)}
      {cue("cierre", 7, "magic", 0.3)}
      {/* gancho: cae el regalo, se abre y «gratis» */}
      {cue("hook", 0, "boom", 0.4)}
      {cue("hook", 1, "blip", 0.3)}
      {cue("hook", HIT1 - 7, "whoosh_down", 0.34)}
      {cue("hook", HIT1, "impact", 0.46)}
      {cue("hook", POP, "pop", 0.4)}
      {cue("hook", POP + 1, "magic", 0.42)}
      {cue("hook", HIT2, "impact", 0.44)}
      {cue("hook", HIT2, "ding", 0.36)}
      {cue("hook", HK.nav, "pop", 0.3)}
      {[0, 6, 12].map((k) => cue("hook", HK.hor + k, "tick", 0.24))}
      {/* lema */}
      {cue("lema", LM.menos - 1, "stamp", 0.44)}
      {cue("lema", LM.min, "ding", 0.26)}
      {/* precio y premio */}
      {cue("premio", 4, "whoosh_down", 0.24)}
      {cue("premio", PR.tre, "cash", 0.3)}
      {cue("premio", CUT, "slash", 0.4)}
      {cue("premio", CUT + 10, "pop", 0.36)}
      {cue("premio", PP + 1, "whoosh", 0.32)}
      {cue("premio", TROPHY, "crown", 0.42)}
      {cue("premio", TROPHY, "impact", 0.34)}
      {cue("premio", PP + 34, "stamp", 0.36)}
      {/* edición */}
      {cue("edicion", ED.rol, "impact", 0.34)}
      {cue("edicion", EP + 1, "whoosh", 0.32)}
      {cue("edicion", JOIN, "lock", 0.48)}
      {cue("edicion", JOIN, "impact", 0.36)}
      {[2, 8, 14].map((k) => cue("edicion", ED.con + k, "tick", 0.26))}
      {/* útil */}
      {cue("util", 2, "pop", 0.3)}
      {cue("util", PRESS, "snap", 0.46)}
      {cue("util", PRESS + 5, "magic", 0.36)}
      {cue("util", UP + 1, "whoosh", 0.32)}
      {cue("util", LAND, "impact", 0.4)}
      {cue("util", UT.cue + 5, "ding", 0.42)}
      {cue("util", UT.aun, "pop", 0.26)}
      {/* ¿llegas tarde? */}
      {cue("otro", SHUT, "lock", 0.4)}
      {[0, 6, 12, 18].map((k) => cue("otro", OT.esa + k, "tick", 0.26))}
      {cue("otro", NEXT, "impact", 0.42)}
      {cue("otro", NEXT + 1, "magic", 0.36)}
      {cue("otro", OT.otr + 2, "pop", 0.3)}
      {/* opinión */}
      {cue("opinion", OP.op - 2, "pop", 0.28)}
      {cue("opinion", OP.mej - 4, "riser", 0.18)}
      {cue("opinion", CROWN, "crown", 0.44)}
      {cue("opinion", CROWN, "impact", 0.38)}
      {cue("opinion", OP.men - 1, "pop", 0.3)}
      {/* cierre */}
      {cue("cierre", 13, "pop", 0.26)}
      {TAPS.map((t) => cue("cierre", t, "pop", 0.42))}
      {cue("cierre", TAPS[0] + 2, "shimmer", 0.34)}
      {cue("cierre", TAPS[1] + 7, "lock", 0.36)}
      {cue("cierre", CI.te - 2, "impact", 0.36)}
      {cue("cierre", CI.com, "pop", 0.4)}
    </>
  );
};
