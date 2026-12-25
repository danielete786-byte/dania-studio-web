/**
 * HISTORIA: «Epic regala Deathloop por Navidad: gratis en PC hasta el 26 de diciembre a las 17:00» (VIDEOJUEGOS · 25 dic 2026).
 * - Epic Games Store regala Deathloop (edición estándar, PC) desde el 25 dic a las 17:00 y durante 24 horas (hora peninsular). Se reclama
 *   con una cuenta gratuita y se queda en la biblioteca. Anuncio oficial de Epic Games en X.
 * - Sin oferta cuesta unos 60 € (ahora mismo también está rebajado en Steam): por eso en pantalla se dice siempre «sin oferta».
 * - Ganó dos premios en The Game Awards 2021: mejor dirección de juego y mejor dirección de arte.
 * - Epic ya lo había regalado en 2025: lo útil es mirar la biblioteca antes de pulsar «Obtener».
 * - Es de Arkane Lyon; según The Verge, Microsoft está cerca de vender el estudio (sin firmar todavía): nunca «vendido».
 * - Opinión del canal, dicha como opinión: a 0 € ni lo dudes, pero no es un juego para los peques (ESRB: mayores de 17).
 * Fuentes: Epic Games (X), Neowin, 3DJuegos, Generación Xbox, PC Gamer, Game Informer, The Verge (vía Gamereactor).
 *
 * Estilo: «bucle temporal retro de los años 60», en rosa, naranja y verde azulado. Kit 3D nuevo: loop3d.tsx (reloj de pared, reloj de
 * paletas, vinilos, caja de discos, fichas de objetivos, estudio en miniatura, cuerda) y corte nuevo «clock» (una manecilla barre la
 * pantalla; dir -1 rebobina) en transitions.tsx. Logos reales de Epic Games y Xbox en 3D (node src/tools/logos.mjs epicgames xbox).
 * Ilustraciones propias: nada de capturas ni arte oficial. Fotos UHD generadas con IA en local (./img.sh). Música: tts/score.py.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { CommentBubble } from "./art";
import { BlockBuddy3D, Check3D } from "./blocks3d";
import { useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, msToF, popSpring, seg, wordF } from "./lib";
import { Pillar3D } from "./limit3d";
import { Clock3D, Crate3D, Flip3D, RETRO, Rope3D, Spiral3D, Studio3D, Target3D, Vinyl3D } from "./loop3d";
import { Glow3D, Trophy3D, V3 } from "./models3d";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { AiImageNote, UhdPhoto } from "./photo";
import { Cam, projectCam, Reflect3D, Text3D, World3D } from "./print3d";
import { BrandLogo3D, Confetti3D, Pedestal3D, RingTimer3D, Snow3D } from "./props3d";
import { GameCase3D, StarBurst3D } from "./stars3d";
import { makeEnter, PORTAL, TRANS_SFX } from "./transitions";

const IMG = "2026-12-25-videojuegos"; // ./img.sh stories/2026-12-25-videojuegos (isla, salon, playa)
const PI = Math.PI;

// ---------- colores ----------
const PINK = "#FF2E88";
const PINK_L = "#FF8FC2";
const PINK_XL = "#FFE1EF";
const GOLD = "#F7B733";
const GOLD_L = "#FFE08A";
const ORANGE = "#FF7A2E";
const ORANGE_L = "#FFC79A";
const TEAL = "#19A7B5";
const TEAL_L = "#A5EEF2";
const RED = "#FF3B30";
const RED_L = "#FFB0A8";
const YES = "#2ECC71";
const NIGHT = "#0A0616";
const FLOOR = "#0A0716";
const LOGO_W = "#B4B4C4"; // con las luces queda blanco, sin quemarse
const XBOX = "#107C10";
const WARM = "#FFDCB8";
const COOL = "#6FD6E0";
const BODY = "#5A4A55"; // peanas
const EMB: [string, string, string] = ["#FFF6E6", "#FFC27A", "#FF8FC2"];

// ---------- tiempos (fotogramas dentro de cada escena) ----------
const st = (id: string) => (id === "hook" ? 0 : seg(id).startMs - 160);
const W = (id: string, q: string, n = 0) => wordF(id, q, st(id), n);
const len = (a: string, b: string) => msToF(st(b)) - msToF(st(a));

const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={6} label="VIDEOJUEGOS" date="25 DIC" />;

// ---------- transiciones ----------
const Open = makeEnter("clock", 1, PINK, GOLD_L, -5);
const backIn = makeEnter("clock", -1, ORANGE, GOLD_L); // rebobina
const portalIn = makeEnter("portal", 1, PINK, PINK_L);
const clockIn = makeEnter("clock", 1, TEAL, TEAL_L);
const irisIn = makeEnter("iris", 1, ORANGE, ORANGE_L);
const scanIn = makeEnter("scan", 1, YES, "#C9FFDD");
const curtainIn = makeEnter("curtain", 1, "#8E0F47", GOLD_L);
const loopIn = makeEnter("clock", -1, PINK, PINK_XL);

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
type Tone = "pink" | "gold" | "orange" | "white" | "green";
const TONES: Record<Tone, [string, string, string, string]> = {
  pink: ["#FFF4FA", "#FF9CCB", "#FF2E88", PINK],
  gold: ["#FFFBEA", GOLD_L, "#E08A1E", GOLD],
  orange: ["#FFF6EC", ORANGE_L, "#E8622A", ORANGE],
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

/** Caja del juego con dibujo propio: una espiral (el bucle). */
const LoopCase: React.FC<{ spin?: number }> = ({ spin = 0 }) => (
  <GameCase3D title={["DEATHLOOP"]} color="#17626C" band={PINK} ink="#D9C79C" size={0.24}>
    <group scale={0.42}>
      <Spiral3D spin={spin} />
    </group>
  </GameCase3D>
);
/** Fondo de rayos retro que giran (años 60). */
const Rays: React.FC<{ y?: number; speed?: number; a?: string; b?: string; o?: number }> = ({ y = 700, speed = 0.5, a = "#2A0E38", b = "#5A1446", o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: o, background: `repeating-conic-gradient(from ${(f * speed).toFixed(2)}deg at 540px ${y}px, ${a} 0deg 11.25deg, ${b} 11.25deg 22.5deg)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 62% at 540px ${y}px, rgba(10,6,22,0) 0%, rgba(10,6,22,0.35) 55%, rgba(10,6,22,0.94) 100%)` }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 1. GANCHO — un reloj de pared enloquece; de su esfera sale la caja del juego y las manecillas se clavan en las 5
// =====================================================================
const HK = { epi: W("hook", "epic"), reg: W("hook", "regala"), dea: W("hook", "deathloop"), gra: W("hook", "gratis"), pc: W("hook", "pc"), has: W("hook", "hasta"), dia: W("hook", "26"), dic: W("hook", "diciembre"), hor: W("hook", "17"), end: len("hook", "lema") };
const HIT1 = HK.dea + 4; // la caja cae delante del reloj
const HIT2 = HK.gra + 1; // «gratis»
const ASIDE = HK.has - 3; // el logo y la caja se apartan
const FIVE = HK.hor + 3; // las 5 en punto
const hookCam = (f: number): Cam => {
  const a = keys(f, [-6, HIT1, HIT2, HK.end + 8], [-0.24, -0.05, 0.08, 0.2], SINE);
  const d = keys(f, [-4, HIT1 + 3, HIT2 + 3, FIVE, HK.end + 8], [12.8, 11.5, 10.9, 10.2, 10]);
  return orbit(a, d, 1.9, keys(f, [ASIDE, ASIDE + 14], [1150, 1192], SINE));
};
const hookH = (f: number) => (f < FIVE ? keys(f, [-8, HIT1, HIT2 + 4, FIVE], [3.2, 9.4, 13.1, 17], Easing.bezier(0.3, 0.1, 0.3, 1)) : 17 + 0.035 * Math.exp(-(f - FIVE) / 4) * Math.sin((f - FIVE) * 1.1));
const HookWorld: React.FC = () => {
  const f = useCurrentFrame();
  const out = lerp(f, HK.dea - 5, HIT1, 0, 1, Easing.bezier(0.3, 0, 0.6, 1)); // la caja sale de la esfera
  const arc = Math.sin(out * PI) * 0.7;
  const side = keys(f, [ASIDE, ASIDE + 12], [0, 1], SWEEP);
  const k1 = f >= HIT1 ? Math.exp(-(f - HIT1) / 6) : 0;
  const k2 = f >= HIT2 ? Math.exp(-(f - HIT2) / 7) : 0;
  const k3 = f >= FIVE ? Math.exp(-(f - FIVE) / 7) : 0;
  const v = (hookH(f) - hookH(f - 1)) * PI * 2;
  return (
    <World3D {...hookCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.5} sun={[2.5, 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.26} size={13} color={FLOOR}>
        {(m) => (
          <>
            <group position={[0, 1.6, -0.9]} rotation={[0, 0.05 * Math.sin(f / 13), 0.02 * Math.sin(f / 9) + 0.05 * k1]} scale={0.84 * (1 + 0.05 * (k1 + k2) + 0.08 * k3)}>
              <Clock3D h={hookH(f)} trail={f < FIVE ? Math.min(3.6, v * 2.6) : 0} glow={k3} />
            </group>
            <group position={[-1.02 - 0.06 * side, 0.62 + 0.62 * side + bounce(f, HIT1, 0.26, 7, 3) + bounce(f, HIT2, 0.16, 6, 3) + 0.03 * Math.sin(f / 8), 0.5]} rotation={[0, 0.28 + 0.16 * Math.sin(f / 15), 0.04 * Math.sin(f / 9)]} scale={1.14 - 0.38 * side}>
              <Epic size={1.1} depth={0.3} />
            </group>
            {out > 0 && !(m && out < 1) ? (
              <group position={[0.98 * out + 0.16 * side, (1 - out) * 1.2 + arc + 0.62 * side + bounce(f, HIT1, 0.12, 6, 2.6) + bounce(f, HIT2, 0.16, 6, 3), -0.7 + 1.25 * out]} rotation={[0, -0.26 + (1 - out) * 7 + 0.14 * Math.sin(f / 13), 0.05 * k1]} scale={Math.max(0.02, out) * (0.98 - 0.26 * side + 0.05 * k2)}>
                <LoopCase spin={-f / 14} />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={HIT1} x={0.98} r={2.6} color={ORANGE_L} />
      <Ripple at={HIT2} r={3} color={PINK_L} />
      <StarBurst3D at={HIT1} n={26} origin={[0.9, 0.9, 0.4]} power={1} colors={[RETRO.orange, RETRO.mustard, RETRO.pink, RETRO.cream]} />
      {f >= HIT2 ? <Confetti3D at={HIT2} n={64} origin={[0, 1.4, 0.3]} colors={[ORANGE, PINK, RETRO.cream, TEAL]} seed="hk" /> : null}
      <Snow3D n={44} seed="hk" box={[6, 5, 5]} />
      <Glow3D color={f >= HIT2 ? PINK : ORANGE} size={6} position={[0, 1.5, -2]} opacity={0.46 + 0.35 * (k1 + k2)} />
    </World3D>
  );
};
const Hook: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(HIT1, 13, 15);
  const b = useShake(HIT2, 11, 12);
  const h1 = projectCam([0.98, 0.5, 0.5], hookCam(HIT1));
  const h2 = projectCam([0, 1.5, 0], hookCam(HIT2));
  const h3 = projectCam([0, 1.6, -0.9], hookCam(FIVE));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <Open>
        <AbsoluteFill style={{ background: NIGHT }}>
          <UhdPhoto dir={IMG} name="isla" dur={dur} zoom={[1.06, 1.2]} par={[-26, 26]} dim={0.06} tint={ORANGE} />
          {vignette(0.72)}
          <SpeedLines cx={540} cy={720} opacity={f < HIT1 ? 0.4 : lerp(f, HIT1, HIT1 + 5, 0.4, 0)} />
          <HookWorld />
          {capShade(0.6)}
        </AbsoluteFill>
      </Open>
      <Shockwave at={HIT1} x={h1.x} y={h1.y} color={ORANGE_L} max={820} width={28} />
      <Sparks at={HIT1} x={h1.x} y={h1.y} seed="m1" n={50} speed={34} colors={["#fff", ORANGE_L, PINK_L]} />
      <WhiteFlash at={HIT1} peak={0.4} dur={6} />
      <Shockwave at={HIT2} x={h2.x} y={h2.y} color="#fff" max={980} width={30} />
      <Sparks at={HIT2} x={h2.x} y={h2.y} seed="m2" n={58} speed={38} colors={["#fff", GOLD_L, PINK_L, PINK]} />
      <WhiteFlash at={HIT2} peak={0.38} dur={7} />
      <Shockwave at={FIVE} x={h3.x} y={h3.y} color={GOLD_L} max={620} width={22} />
      <HookBadge label="ÚLTIMA HORA" date="25 DIC 2026" />
      <Note top={184} />
      <Title text="EPIC REGALA" at={-6} size={164} top={208} out={HK.gra - 5} tone="white" shine={4} />
      <Title text="DEATHLOOP" at={HK.dea - 2} size={190} top={382} out={HK.gra - 5} tone="orange" shine={HIT1 + 5} />
      <Title text="GRATIS EN PC" at={HK.gra - 3} size={168} top={208} tone="pink" shine={HIT2 + 5} />
      <Title text="HASTA EL 26 DIC" at={HK.has - 1} size={138} top={394} tone="white" shine={HK.dic} />
      <Pill at={8} size={40} style={{ position: "absolute", left: 0, right: 0, top: 1204, ...(f >= HK.gra - 3 ? { opacity: 0 } : {}) }}>
        <BrandLogo slug="epicgames" size={40} color="#fff" /> EN EPIC GAMES STORE
      </Pill>
      <Pill at={HK.hor} size={44} border={GOLD_L} glow={GOLD} style={{ position: "absolute", left: 0, right: 0, top: 562 }}>
        <Clock size={44} /> A LAS 17:00, HORA DE ESPAÑA
      </Pill>
      <GtaFx name="vj25-sello" from={HK.has + 2} durationInFrames={Math.max(60, HK.end + 13 - HK.has - 2)} style={{ translate: "-82px -112px", scale: "0.8", transformOrigin: "504px 1372px" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — cronómetro de neón sobre rayos retro, con las piezas del vídeo en órbita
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
    <group key="c" scale={0.24} rotation={[0, 0.5 * Math.sin(f / 9), 0]}>
      <Clock3D h={3 + f / 9} />
    </group>,
    <group key="v" scale={0.42} rotation={[-0.35, 0.4 * Math.sin(f / 8), 0]}>
      <Vinyl3D spin={f / 4} />
    </group>,
    <group key="t" scale={0.4} rotation={[0, 0.6 * Math.sin(f / 7), 0.06]}>
      <Target3D n={3} x={0} />
    </group>,
    <group key="e" scale={0.42} rotation={[0, Math.sin(f / 7) * 0.7, -0.05]}>
      <Epic size={1.1} depth={0.26} />
    </group>,
    <group key="k" scale={0.38} position={[0, -0.3, 0]} rotation={[0.05, -0.5 + 0.6 * Math.sin(f / 9), 0]}>
      <LoopCase spin={-f / 10} />
    </group>,
  ];
  const pulse = 1 + 0.06 * Math.exp(-Math.max(0, f - LM.menos) / 5) * (f >= LM.menos ? 1 : 0);
  return (
    <World3D {...LCAM} warm="#FFE9DC" cool={COOL} env={0.65} sunK={1.2} bloom={0.75}>
      <group position={[0, LYC, 0]} scale={pulse}>
        <RingTimer3D p={p} r={1} color={PINK} light={PINK_L} />
        <Text3D text="<1" at={-2} stagger={2} mode="flip" material={pink} size={0.7} depth={0.18} bevel={0.024} position={[0, 0.17, 0.05]} rotation={[0, Math.sin(f / 15) * 0.22, 0]} />
        <Text3D text="MIN" at={2} stagger={1} mode="rise" material={pale} size={0.27} depth={0.06} bevel={0.01} position={[0, -0.38, 0.05]} rotation={[0, Math.sin(f / 15) * 0.14, 0]} />
        {items.map((it, i) => {
          const a = -f / 21 + (i / items.length) * PI * 2 + 0.5;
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
    <AbsoluteFill style={{ background: NIGHT }}>
      <Rays y={PORTAL.y} speed={-1.1} />
      <Embers n={26} seed="lm" size={0.9} speed={2.2} palette={EMB} />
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
// 3. PRECIO Y PREMIOS — el reloj de paletas pasa de 60 € a 0 €; después, los dos trofeos de 2021
// =====================================================================
const PR = { cue: W("premio", "cuesta"), num: W("premio", "60"), eur: W("premio", "euros"), gan: W("premio", "gano"), dos: W("premio", "dos"), pre: W("premio", "premios"), the: W("premio", "the"), awa: W("premio", "awards"), dur: len("premio", "juego") };
const X2 = 5.6; // segunda parada de la cámara
const DROP0 = PR.eur - 1; // empiezan a pasar las paletas
const ZERO = DROP0 + 9; // 0 €
const PP = Math.max(ZERO + 14, PR.gan + 2); // la cámara pasa a los trofeos
const CUPS = [Math.max(PP + 9, PR.dos + 2), Math.max(PP + 15, PR.pre + 3)];
const FLAPS = ["60", "48", "35", "19", "7", "0"];
const prCam = (f: number): Cam =>
  orbit(keys(f, [0, PP, PP + 12, PR.dur], [-0.3, 0.08, -0.2, 0.16], SINE), keys(f, [0, ZERO, PP, PP + 12, PR.dur], [11.6, 10.2, 10.4, 12.6, 11.6]), 1.7, keys(f, [PP, PP + 12], [1104, 1120]), keys(f, [PP, PP + 12], [0, X2], SWEEP));
const PrWorld: React.FC = () => {
  const f = useCurrentFrame();
  const v = interpolate(f, [DROP0, ZERO], [0, FLAPS.length - 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.7, 1) });
  const kz = f >= ZERO ? Math.exp(-(f - ZERO) / 6) : 0;
  const shiver = f >= DROP0 && f < ZERO ? 0.025 * Math.sin(f * 2.4) : 0;
  return (
    <World3D {...prCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.5} sun={[2.5, 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.22} size={30} color={FLOOR}>
        {(m) => (
          <>
            {f < PP + 11 ? (
              <group position={[0, bounce(f, ZERO, 0.24, 6, 2.8), 0]} rotation={[0, 0.06 * Math.sin(f / 12), shiver]} scale={1.02 * popSpring(f, 30, -3) * (1 + 0.05 * kz)}>
                <Flip3D vals={FLAPS} v={v} lit={f >= ZERO ? 1 : 0} />
              </group>
            ) : null}
            {f >= PP
              ? CUPS.map((t, i) => {
                  const up = lerp(f, t - 8, t, 0, 1, Easing.out(Easing.back(1.5)));
                  const kt = f >= t ? Math.exp(-(f - t) / 7) : 0;
                  const x = X2 + (i ? 0.86 : -0.86);
                  return (
                    <React.Fragment key={i}>
                      <group position={[x, 0, 0]}>
                        <Pedestal3D h={0.5} r={0.66} color={i ? ORANGE : PINK} body={BODY} on={0.5 + 0.5 * up} />
                      </group>
                      {up > 0.02 && !(m && up < 1) ? (
                        <group position={[x, 0.5 + 0.62 * up, 0]} rotation={[0, 0.35 * Math.sin(f / 16 + i) + (1 - up) * 3, 0.03 * kt * Math.sin(f)]} scale={up * (0.375 + 0.04 * kt)}>
                          <Trophy3D at={t} accent={GOLD} />
                        </group>
                      ) : null}
                    </React.Fragment>
                  );
                })
              : null}
          </>
        )}
      </Reflect3D>
      {f >= PP ? (
        <group position={[X2, 1.55, -2.2]} rotation={[0, 0, 0]} scale={1.1}>
          <Clock3D h={9 + f / 26} />
        </group>
      ) : null}
      {f >= PP ? <pointLight position={[X2, 1.7, 2.4]} color="#FFE0B0" intensity={16} distance={7} decay={2} /> : null}
      {CUPS.map((t, i) => (f >= t ? <Confetti3D key={i} at={t} n={40} origin={[X2 + (i ? 0.86 : -0.86), 1.2, 0.3]} colors={[GOLD, PINK, RETRO.cream, TEAL]} seed={`tr${i}`} /> : null))}
      <StarBurst3D at={ZERO} n={24} origin={[-0.4, 1.3, 0.6]} power={0.95} seed="zz" colors={[RETRO.orange, RETRO.mustard, RETRO.pink, RETRO.cream]} />
      <Snow3D n={30} seed="pr" box={[6, 5, 4]} />
      <Glow3D color={f < PP + 4 ? ORANGE : GOLD} size={5.6} position={[f < PP + 4 ? 0 : X2, 1.3, f < PP + 4 ? -1.7 : -3]} opacity={0.38 + 0.35 * kz} />
    </World3D>
  );
};
const Premio: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const s1 = useShake(ZERO, 9, 12);
  const s2 = useShake(CUPS[1], 8, 11);
  const p = projectCam([0, 1.05, 0.3], prCam(ZERO));
  const cam = prCam(f);
  const lab = (i: number, t: string) => (
    <div key={t} style={{ position: "absolute", left: projectCam([X2 + (i ? 0.86 : -0.86), 0.2, 0.6], cam).x - 225, width: 450, top: 1034, display: "flex", justifyContent: "center", opacity: f >= CUPS[i] ? 1 : 0, scale: String(popSpring(f, 30, CUPS[i])) }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 35, lineHeight: 1.15, color: "#fff", background: i ? "#B8480F" : "#C2145F", border: "3px solid rgba(255,255,255,0.75)", borderRadius: 999, padding: "6px 22px", whiteSpace: "nowrap", boxShadow: "0 8px 20px rgba(0,0,0,0.5)" }}>{t}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${s1.x + s2.x}px ${s1.y + s2.y}px` }}>
      <UhdPhoto dir={IMG} name={f < PP + 6 ? "salon" : "isla"} dur={dur} zoom={f < PP + 6 ? [1.1, 1.3] : [1.5, 1.62]} par={[-26, 28]} dim={0.1} blur={f < PP + 6 ? 3 : 2} tint={ORANGE} />
      {vignette(0.74)}
      <PrWorld />
      {capShade(0.62)}
      <Shockwave at={ZERO} x={p.x} y={p.y} color={PINK_L} max={760} width={26} />
      <Sparks at={ZERO} x={p.x} y={p.y} seed="ct" n={46} speed={30} colors={["#fff", ORANGE_L, PINK_L]} />
      <WhiteFlash at={ZERO} peak={0.3} dur={6} />
      {CUPS.map((t, i) => {
        const q = projectCam([X2 + (i ? 0.86 : -0.86), 1.3, 0.2], prCam(t));
        return (
          <React.Fragment key={t}>
            <Shockwave at={t} x={q.x} y={q.y} color={GOLD_L} max={520} width={22} />
            <Sparks at={t} x={q.x} y={q.y} seed={`c${i}`} n={34} speed={26} colors={["#fff", GOLD_L, i ? ORANGE_L : PINK_L]} />
          </React.Fragment>
        );
      })}
      <WhiteFlash at={CUPS[1]} peak={0.26} dur={6} />
      <Bar active={1} />
      <Note />
      <Title text="SIN OFERTA CUESTA" at={PR.cue - 1} size={120} top={214} out={ZERO - 2} tone="white" shine={PR.num} />
      <Title text="60 EUROS" at={PR.num - 2} size={176} top={348} out={ZERO - 2} tone="orange" shine={PR.eur} />
      <Title text="HOY, 0 €" at={ZERO - 1} size={214} top={240} out={PP + 2} tone="pink" shine={ZERO + 3} />
      <Title text="DOS PREMIOS" at={Math.max(PP + 5, PR.dos - 2)} size={164} top={208} tone="gold" shine={PR.the} />
      <Title text="THE GAME AWARDS" at={Math.max(PP + 9, PR.the - 3)} size={132} top={386} tone="white" shine={PR.awa + 4} />
      {f >= PP ? [lab(0, "MEJOR DIRECCIÓN"), lab(1, "MEJOR ARTE")] : null}
      <Pill at={CUPS[1] + 5} size={40} border={GOLD_L} glow={GOLD} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        GALA DE 2021
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. EL JUEGO — ocho fichas giran alrededor del reloj y se tachan una a una; a medianoche, todo se rebobina
// =====================================================================
const JU = { viv: W("juego", "vives"), buc: W("juego", "bucle"), dia: W("juego", "dia"), eli: W("juego", "eliminar"), och: W("juego", "ocho"), obj: W("juego", "objetivos"), o: W("juego", "o"), tod: W("juego", "todo"), vue: W("juego", "vuelve"), emp: W("juego", "empezar"), dur: len("juego", "util") };
const N8 = 8;
const REW = Math.max(JU.tod - 2, JU.obj + 12); // medianoche: empieza a rebobinar
const BACK = JU.emp + 5; // vuelta al principio
const T0 = JU.dia + 2;
const STEP = Math.max(3, (REW - 9 - T0) / N8);
const crossAt = (i: number) => Math.round(T0 + i * STEP);
const HOURS_ON = [6, 24];
const hourOf = (f: number) => (f < REW ? interpolate(f, [0, T0, REW - 3], [6, 7.2, HOURS_ON[1]], clamp) : interpolate(f, [REW, BACK], [24, 6], { ...clamp, easing: Easing.bezier(0.45, 0, 0.35, 1) }));
const juRot = (f: number) => {
  const a = Math.min(f, REW) * 0.022;
  return a - interpolate(f, [REW, BACK], [0, PI * 2.5], { ...clamp, easing: Easing.bezier(0.45, 0, 0.35, 1) }) + Math.max(0, f - BACK) * 0.02;
};
const juCam = (f: number): Cam => orbit(keys(f, [0, REW, BACK, JU.dur], [-0.2, 0.12, -0.1, 0.08], SINE), keys(f, [0, REW - 4, REW + 6, BACK, JU.dur], [12.8, 11.2, 12.4, 11.4, 11]), 3.7, 1002);
const crossed = (f: number, i: number) => {
  const on = lerp(f, crossAt(i), crossAt(i) + 5, 0, 1, Easing.linear);
  const t = REW + 2 + (N8 - 1 - i) * ((BACK - REW - 8) / N8); // se destachan en orden inverso
  return on * (1 - lerp(f, t, t + 5, 0, 1, Easing.linear));
};
const JuWorld: React.FC = () => {
  const f = useCurrentFrame();
  const h = hourOf(f);
  const v = (h - hourOf(f - 1)) * PI * 2;
  const kb = f >= BACK ? Math.exp(-(f - BACK) / 7) : 0;
  const km = f >= REW ? Math.exp(-(f - REW) / 6) : 0;
  const r = juRot(f);
  return (
    <World3D {...juCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.5} sun={[2, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={13} color={FLOOR}>
        {(m) => (
          <>
            <Pedestal3D h={0.62} r={0.52} color={f >= REW && f < BACK ? PINK : ORANGE} body={BODY} on={0.6 + 0.4 * Math.max(kb, km)} />
            <group position={[0, 1.42, 0]} rotation={[-0.12, 0, 0.03 * Math.sin(f / 8)]} scale={0.6 * (1 + 0.1 * km + 0.12 * kb)}>
              <Clock3D h={h} trail={Math.max(-4.4, Math.min(3.4, v * 1.3))} glow={Math.max(km, kb)} />
            </group>
            {Array.from({ length: N8 }, (_, i) => {
              const a = (i / N8) * PI * 2 + r;
              const z = Math.cos(a) * 1.25;
              const x = crossed(f, i);
              const hit = f >= crossAt(i) && f < REW ? Math.exp(-(f - crossAt(i)) / 5) : 0;
              const s = popSpring(f, 30, i * 1.5 - 4);
              return m && z < 0 ? null : (
                <group key={i} position={[Math.sin(a) * 1.52, 0.52 + 0.04 * Math.sin(f / 7 + i) + 0.14 * hit + bounce(f, BACK, 0.2, 6, 2.6), z]} rotation={[-0.14, 0.42 * Math.sin(a), 0.03 * Math.sin(f / 9 + i * 2)]} scale={s * 0.74 * (1 + 0.14 * hit)}>
                  <Target3D n={i} x={x} lit={0.35 * hit + 0.3 * kb} />
                </group>
              );
            })}
          </>
        )}
      </Reflect3D>
      <Ripple at={BACK} r={3} color={PINK_L} />
      {f >= BACK ? <Confetti3D at={BACK} n={54} origin={[0, 1.5, 0.3]} colors={[ORANGE, PINK, RETRO.cream, TEAL]} seed="bk" /> : null}
      <Snow3D n={34} seed="ju" box={[6, 5, 5]} />
      <Glow3D color={f >= REW && f < BACK ? PINK : TEAL} size={5.8} position={[0, 1.4, -1.9]} opacity={0.42 + 0.4 * Math.max(km, kb)} />
    </World3D>
  );
};
/** Líneas de cinta de vídeo mientras se rebobina. */
const RewindLines: React.FC<{ k: number }> = ({ k }) => {
  const f = useCurrentFrame();
  if (k <= 0.01) return null;
  return (
    <AbsoluteFill style={{ opacity: k, mixBlendMode: "screen", pointerEvents: "none" }}>
      {Array.from({ length: 9 }, (_, i) => {
        const y = (((i * 227 - f * (54 + (i % 3) * 22)) % 1500) + 1500) % 1500;
        return <div key={i} style={{ position: "absolute", left: 0, right: 0, top: y - 60, height: 8 + ((i * 37 + f * 5) % 34), background: `linear-gradient(90deg, rgba(255,143,194,0) 0%, rgba(255,143,194,0.5) ${20 + ((i * 31 + f * 9) % 60)}%, rgba(165,238,242,0.12) 100%)` }} />;
      })}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 2px, transparent 2px, transparent 7px)" }} />
    </AbsoluteFill>
  );
};
const Juego: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const s1 = useShake(REW, 11, 13);
  const s2 = useShake(BACK, 11, 13);
  const c = projectCam([0, 1.42, 0], juCam(REW));
  const c2 = projectCam([0, 1.42, 0], juCam(BACK));
  const back = lerp(f, REW, REW + 4, 0, 1) * (1 - lerp(f, BACK - 3, BACK + 1, 0, 1));
  const done = Array.from({ length: N8 }, (_, i) => crossed(f, i) > 0.45).filter(Boolean).length;
  const hh = Math.floor(hourOf(f) + 1e-4);
  const mm = Math.floor(((hourOf(f) + 1e-4) % 1) * 60);
  const clock = `${String(hh % 24).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${s1.x + s2.x}px ${s1.y + s2.y}px` }}>
      <AbsoluteFill style={{ filter: back > 0.02 ? `saturate(${1 - 0.45 * back}) contrast(${1 + 0.12 * back})` : undefined }}>
        <UhdPhoto dir={IMG} name="isla" dur={dur} zoom={[1.22, 1.36]} par={[26, -26]} dim={0.1} blur={2} tint={TEAL} />
        {vignette(0.72)}
        <JuWorld />
        {capShade(0.62)}
      </AbsoluteFill>
      <RewindLines k={back} />
      <Shockwave at={REW} x={c.x} y={c.y} color={PINK_L} max={820} width={28} />
      <WhiteFlash at={REW} peak={0.34} dur={6} />
      <Shockwave at={BACK} x={c2.x} y={c2.y} color={GOLD_L} max={980} width={30} />
      <Sparks at={BACK} x={c2.x} y={c2.y} seed="bk" n={60} speed={36} colors={["#fff", GOLD_L, PINK_L, TEAL_L]} />
      <WhiteFlash at={BACK} peak={0.42} dur={7} />
      <Bar active={2} />
      <Note />
      <Title text="VIVES EN BUCLE" at={JU.viv - 1} size={146} top={210} out={JU.eli - 5} tone="orange" shine={JU.buc + 3} />
      <Title text="UN DÍA, 8 OBJETIVOS" at={JU.eli - 3} size={112} top={216} out={REW - 1} tone="white" shine={JU.obj} />
      <Title text="O TODO VUELVE" at={REW + 1} size={148} top={210} tone="pink" shine={JU.vue + 3} />
      <Title text="A EMPEZAR" at={JU.emp - 3} size={176} top={374} tone="white" shine={BACK + 4} />
      {/* contador de objetivos con la hora del día */}
      <div style={{ position: "absolute", left: 0, right: 0, top: f < JU.eli - 3 ? 386 : 352, display: "flex", justifyContent: "center", opacity: f >= 6 && f < JU.emp - 5 ? 1 : 0, scale: String(popSpring(f, 30, 6)), ...(f >= REW ? { top: 384 } : {}) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1.15, color: back > 0.3 ? PINK_L : GOLD_L, background: "rgba(14,8,28,0.92)", border: `4px solid ${back > 0.3 ? PINK : ORANGE}`, borderRadius: 20, padding: "2px 30px 6px", boxShadow: `0 0 34px ${back > 0.3 ? PINK : ORANGE}88` }}>
          {back > 0.3 ? (
            <svg width={66} height={48} viewBox="0 0 66 48">
              <path d="M 32 4 V 44 L 4 24 Z M 62 4 V 44 L 34 24 Z" fill={PINK_L} opacity={f % 8 < 5 ? 1 : 0.45} />
            </svg>
          ) : (
            <Clock size={56} />
          )}
          <span style={{ fontVariantNumeric: "tabular-nums", width: 176, textAlign: "center" }}>{clock}</span>
          <span style={{ width: 4, height: 54, background: "rgba(255,255,255,0.35)" }} />
          <span style={{ color: "#fff", width: 104, textAlign: "center" }}>{done}/8</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. LO ÚTIL — se repasa la caja de discos (tu biblioteca) hasta encontrar la funda del juego
// =====================================================================
const UT = { uti: W("util", "util"), ya: W("util", "ya"), reg: W("util", "regalo"), ano: W("util", "2025"), mir: W("util", "mira"), bib: W("util", "biblioteca"), ant: W("util", "antes"), pul: W("util", "pulsar"), obt: W("util", "obtener"), dur: len("util", "estudio") };
const YEAR = UT.ano + 2;
const LOOK = UT.mir - 5; // la cámara se acerca a la caja
const PICK = UT.bib + 7; // aparece la funda
const utCam = (f: number): Cam =>
  orbit(keys(f, [0, LOOK, PICK, UT.dur], [-0.3, 0.05, -0.14, 0.16], SINE), keys(f, [0, YEAR, LOOK, PICK, UT.dur], [12.6, 11.4, 11.2, 11, 10.4]), keys(f, [LOOK, PICK], [2.7, 2.4]), keys(f, [LOOK, PICK + 4], [1106, 1366]));
const UtWorld: React.FC = () => {
  const f = useCurrentFrame();
  const flips = interpolate(f, [LOOK, PICK - 3], [0, 6], { ...clamp, easing: Easing.bezier(0.35, 0, 0.6, 1) });
  const pick = lerp(f, PICK - 5, PICK + 5, 0, 1, Easing.out(Easing.back(1.4)));
  const out = lerp(f, PICK + 7, PICK + 18, 0, 1, Easing.out(Easing.cubic));
  const ky = f >= YEAR ? Math.exp(-(f - YEAR) / 6) : 0;
  const kp = f >= PICK ? Math.exp(-(f - PICK) / 7) : 0;
  const year = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#E8622A", emissive: "#B23A08", emissiveIntensity: 0.4, roughness: 0.32, clearcoat: 1 }), []);
  const yOut = lerp(f, LOOK - 2, LOOK + 6, 0, 1, Easing.in(Easing.quad));
  return (
    <World3D {...utCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.5} sun={[2.5, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.2} size={14} color={FLOOR}>
        {(m) => (
          <>
            <group position={[-0.36 * out, bounce(f, YEAR, 0.1, 5, 2.4) + bounce(f, PICK, 0.08, 5, 2.4), -0.2]} rotation={[0, 0.16 * Math.sin(f / 26), 0]} scale={popSpring(f, 30, -4)}>
              <Crate3D p={flips} pick={pick} out={out} spin={f / 5} />
            </group>
            {f >= YEAR - 6 && yOut < 1 && !m ? (
              <group position={[0, 0.5 + 2.4 * (1 - lerp(f, YEAR - 6, YEAR, 0, 1, Easing.in(Easing.quad))) + bounce(f, YEAR, 0.22, 6, 2.6) - 0.6 * yOut, 1.25]} rotation={[-0.06 + 1.2 * yOut, 0.08 * Math.sin(f / 9), 0]} scale={(1 + 0.08 * ky) * (1 - yOut)}>
                <Text3D text="2025" mode="none" material={year} size={0.86} depth={0.26} bevel={0.03} />
              </group>
            ) : null}
            {f >= PICK + 12 && !m ? (
              <group position={[0.42, 1.86, 0.72]} scale={0.28 * popSpring(f, 30, PICK + 12)}>
                <OkBadge />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={YEAR} z={1.1} r={2.4} color={ORANGE_L} />
      <StarBurst3D at={PICK} n={28} origin={[0, 1.9, 0.5]} power={0.9} seed="pk" colors={[RETRO.orange, RETRO.mustard, RETRO.pink, RETRO.cream]} />
      <Snow3D n={26} seed="ut" box={[6, 5, 4]} />
      <Glow3D color={f < PICK ? ORANGE : PINK} size={5.4} position={[0, 1.7, -1.9]} opacity={0.4 + 0.35 * Math.max(ky, kp)} />
    </World3D>
  );
};
const Util: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const s1 = useShake(YEAR, 8, 10);
  const s2 = useShake(PICK, 8, 10);
  const y = projectCam([0, 0.6, 1.25], utCam(YEAR));
  const p = projectCam([0, 1.9, 0.3], utCam(PICK));
  const press = f >= UT.obt + 5 ? 1 - 0.08 * Math.sin(interpolate(f, [UT.obt + 5, UT.obt + 12], [0, PI], clamp)) : 1;
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${s1.x + s2.x}px ${s1.y + s2.y}px` }}>
      <UhdPhoto dir={IMG} name="salon" dur={dur} zoom={[1.06, 1.22]} par={[-26, 28]} dim={0.12} blur={2} tint={ORANGE} />
      {vignette(0.74)}
      <UtWorld />
      {capShade(0.66)}
      <Shockwave at={YEAR} x={y.x} y={y.y} color={ORANGE_L} max={620} width={24} />
      <Sparks at={YEAR} x={y.x} y={y.y} seed="yr" n={38} speed={26} colors={["#fff", ORANGE_L, GOLD_L]} />
      <WhiteFlash at={YEAR} peak={0.24} dur={6} />
      <Shockwave at={PICK} x={p.x} y={p.y} color={PINK_L} max={760} width={26} />
      <Sparks at={PICK} x={p.x} y={p.y} seed="pk" n={44} speed={28} colors={["#fff", GOLD_L, PINK_L]} />
      <WhiteFlash at={PICK} peak={0.28} dur={6} />
      <Bar active={3} />
      <Note />
      <Pill at={1} size={46} bg={PINK} border="#fff" glow={PINK} style={{ position: "absolute", left: 0, right: 0, top: 262, rotate: "-2deg", ...(f >= UT.ya - 3 ? { opacity: 0 } : {}) }}>
        📌 LO ÚTIL
      </Pill>
      <Title text="EPIC YA LO REGALÓ" at={UT.ya - 2} size={122} top={214} out={LOOK} tone="white" shine={UT.reg + 3} />
      <Title text="EN 2025" at={UT.ano - 3} size={176} top={350} out={LOOK} tone="orange" shine={YEAR + 4} />
      <Title text="MIRA TU BIBLIOTECA" at={UT.mir - 2} size={118} top={212} tone="pink" shine={UT.bib + 4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 352, display: "flex", justifyContent: "center", alignItems: "center", gap: 20, opacity: f >= UT.ant - 1 ? 1 : 0, scale: String(popSpring(f, 30, UT.ant - 1)) }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 66, lineHeight: 1.2, color: "#fff", textShadow: `0 5px 0 ${C.ink}, 0 0 24px #000` }}>ANTES DE PULSAR</div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 66, lineHeight: 1.2, color: "#fff", background: `linear-gradient(180deg, ${PINK_L}, ${PINK} 45%, #C2145F)`, border: "4px solid rgba(255,255,255,0.7)", padding: "0 26px 4px", borderRadius: 18, opacity: f >= UT.obt - 2 ? 1 : 0, scale: String(popSpring(f, 30, UT.obt - 2) * press), boxShadow: `0 9px 0 ${C.ink}, 0 0 44px ${PINK}` }}>OBTENER</div>
      </div>
      <GtaFx name="vj25-objetivo" from={UT.mir + 2} durationInFrames={Math.max(60, UT.dur + 12 - UT.mir - 2)} style={{ translate: "0 746px" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. EL ESTUDIO — Arkane Lyon en miniatura, atado al logo de Xbox; la cuerda se tensa y casi se suelta
// =====================================================================
const ES = { ark: W("estudio", "arkane"), lyo: W("estudio", "lyon"), est: W("estudio", "estudio"), xbo: W("estudio", "xbox"), cer: W("estudio", "cerca"), ven: W("estudio", "vender"), seg: W("estudio", "segun"), ver: W("estudio", "verge"), dur: len("estudio", "opinion") };
const TIE = ES.xbo + 4; // el logo cae y la cuerda queda atada
const PULL = ES.ven + 3; // tirón
const esCam = (f: number): Cam =>
  orbit(keys(f, [0, TIE, PULL, ES.dur], [-0.42, -0.08, 0.08, 0.2], SINE), keys(f, [0, ES.est, TIE, PULL, ES.dur], [11.8, 10.7, 11.4, 11.6, 11]), 2.3, 1146, keys(f, [0, TIE - 8, TIE + 4], [0, 0, 0], SINE));
const EsWorld: React.FC = () => {
  const f = useCurrentFrame();
  const go = keys(f, [TIE - 9, TIE + 3], [0, 1], SWEEP); // el estudio se aparta para dejar sitio al logo
  const pull = lerp(f, PULL - 6, PULL + 2, 0, 1, Easing.out(Easing.cubic));
  const kt = f >= TIE ? Math.exp(-(f - TIE) / 6) : 0;
  const kp = f >= PULL ? Math.exp(-(f - PULL) / 9) : 0;
  const drop = f < TIE ? 4.6 * (1 - lerp(f, TIE - 9, TIE, 0, 1, Easing.in(Easing.quad))) : 0;
  const tug = f >= PULL ? 0.03 * Math.sin((f - PULL) * 0.9) : 0;
  const sx = 0.52 * go + 0.12 * pull + tug;
  const s = 0.94 - 0.2 * go;
  const lx = -1.12 - 0.04 * pull;
  const red = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#D8231D", roughness: 0.4, clearcoat: 0.8 }), []);
  const pale = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#D6CDBE", roughness: 0.6, envMapIntensity: 0.4 }), []);
  const post = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#6E3F20", roughness: 0.6 }), []);
  const sale = popSpring(f, 30, ES.cer);
  const a: V3 = [lx + 0.42, 0.84, 0.36];
  const b: V3 = [sx - 0.93 * s, 0.86 * s, 0.12];
  return (
    <World3D {...esCam(f)} warm={WARM} cool={COOL} env={0.62} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.22} size={13} color={FLOOR}>
        {(m) => (
          <>
            <group position={[sx, 0.02 + bounce(f, TIE, 0.08, 5, 2.4), 0]} rotation={[0, -0.3 + 0.1 * go + 0.05 * Math.sin(f / 22), -0.035 * pull * (1 + Math.sin(f * 0.9) * kp)]} scale={s * popSpring(f, 30, -3)}>
              <Studio3D on={Math.min(1, lerp(f, ES.ark - 4, ES.ark + 6, 0.15, 1))} />
              {f >= ES.cer ? (
                <group position={[1.0, 0.14, 0.72]} scale={sale} rotation={[0, 0.1, 0.03 * Math.sin(f / 5)]}>
                  <mesh material={post} position={[0, 0.42, 0]}>
                    <boxGeometry args={[0.08, 0.86, 0.08]} />
                  </mesh>
                  <mesh material={red} position={[-0.12, 0.86, 0.05]}>
                    <boxGeometry args={[0.98, 0.38, 0.06]} />
                  </mesh>
                  <Text3D text="¿SE VENDE?" mode="none" material={pale} size={0.17} depth={0.03} bevel={0.005} position={[-0.12, 0.86, 0.1]} />
                </group>
              ) : null}
            </group>
            {f >= TIE - 9 ? (
              <group position={[lx, 0.8 + drop + bounce(f, TIE, 0.24, 7, 2.9), 0.3]} rotation={[0, 0.34 + 0.1 * Math.sin(f / 15), 0.05 * pull + 0.06 * kt * Math.sin(f)]}>
                <BrandLogo3D slug="xbox" size={1.02} depth={0.26} color={XBOX} metal={0.15} rough={0.3} />
                <mesh rotation={[PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.485, 0.485, 0.17, 60]} />
                  <meshPhysicalMaterial color={LOGO_W} roughness={0.5} clearcoat={0.3} />
                </mesh>
              </group>
            ) : null}
            {f >= TIE && !m ? <Rope3D a={a} b={b} sag={0.34 * (1 - pull) + 0.02} vib={0.05 * kp * Math.sin(f * 2.2) + 0.012 * pull * Math.sin(f * 1.3)} r={0.035 - 0.009 * pull} /> : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={TIE} x={lx} z={0.3} r={2.4} color="#9CF0BD" />
      <Snow3D n={30} seed="es" box={[6, 5, 5]} />
      <Glow3D color={f < TIE ? ORANGE : f < PULL ? YES : PINK} size={5.6} position={[f < TIE ? 0 : -0.4, 1.3, -1.9]} opacity={0.4 + 0.35 * Math.max(kt, kp)} />
    </World3D>
  );
};
const Estudio: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const s1 = useShake(TIE, 10, 12);
  const s2 = useShake(PULL, 11, 14);
  const l = projectCam([-1.12, 0.8, 0.3], esCam(TIE));
  const p = projectCam([-0.45, 0.85, 0.3], esCam(PULL));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${s1.x + s2.x}px ${s1.y + s2.y}px` }}>
      <UhdPhoto dir={IMG} name="playa" dur={dur} zoom={[1.08, 1.22]} par={[-26, 26]} dim={0.1} blur={2} tint={f < TIE ? ORANGE : "#1FA653"} />
      {vignette(0.74)}
      <EsWorld />
      {capShade(0.62)}
      <Shockwave at={TIE} x={l.x} y={l.y} color="#9CF0BD" max={700} width={26} />
      <Sparks at={TIE} x={l.x} y={l.y} seed="xb" n={44} speed={28} colors={["#fff", "#9CF0BD", GOLD_L]} />
      <WhiteFlash at={TIE} peak={0.28} dur={6} />
      <Sparks at={PULL} x={p.x} y={p.y} seed="pl" n={34} speed={24} colors={["#fff", "#E3C38E", ORANGE_L]} />
      <Shockwave at={PULL} x={p.x} y={p.y} color={RED_L} max={620} width={22} />
      <WhiteFlash at={PULL} peak={0.24} dur={6} />
      <Bar active={4} />
      <Note />
      <Title text="LO HIZO" at={1} size={140} top={212} out={ES.xbo - 3} tone="white" shine={ES.ark} />
      <Title text="ARKANE LYON" at={ES.ark - 2} size={166} top={360} out={ES.xbo - 3} tone="orange" shine={ES.lyo + 4} />
      <Title text="XBOX ESTÁ CERCA" at={ES.xbo - 1} size={138} top={212} tone="green" shine={ES.cer} />
      <Title text="DE VENDERLO" at={ES.ven - 4} size={166} top={358} tone="white" shine={PULL + 4} />
      <Pill at={ES.seg - 1} size={38} border={RED_L} glow={RED} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        SEGÚN THE VERGE · AÚN SIN FIRMAR
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. OPINIÓN — a 0 € la caja está al alcance de todos… hasta que la columna sube y el muñeco ya no llega
// =====================================================================
const OP = { op: W("opinion", "opinion"), cer: W("opinion", "0"), eur: W("opinion", "euros"), ni: W("opinion", "ni"), dud: W("opinion", "dudes"), per: W("opinion", "pero"), no: W("opinion", "no"), jue: W("opinion", "juego"), peq: W("opinion", "peques"), dur: len("opinion", "cierre") };
const COIN = OP.cer + 2;
const RISE = OP.per + 1;
const TOP = OP.no + 7;
const opCam = (f: number): Cam => orbit(keys(f, [0, RISE, OP.dur], [-0.24, 0.06, 0.24], SINE), keys(f, [0, COIN, TOP, OP.dur], [11.6, 10.4, 11.2, 10.7]), 1.9, 1140);
const OpWorld: React.FC = () => {
  const f = useCurrentFrame();
  const h = 0.34 + 0.86 * lerp(f, RISE, TOP, 0, 1, Easing.bezier(0.4, 0, 0.3, 1.2));
  const kc = f >= COIN ? Math.exp(-(f - COIN) / 7) : 0;
  const drop = f < COIN ? 3.6 * (1 - lerp(f, COIN - 8, COIN, 0, 1, Easing.in(Easing.quad))) : 0;
  const off = lerp(f, RISE - 3, RISE + 7, 0, 1, Easing.in(Easing.quad)); // la moneda se va rodando
  const walk = lerp(f, RISE - 6, TOP - 2, 0, 1, Easing.out(Easing.quad));
  const phase = Math.max(0, f - TOP + 2);
  const jump = f >= TOP - 2 ? Math.abs(Math.sin(phase / 4.6)) * 0.27 : Math.abs(Math.sin(f / 3)) * 0.05;
  const up = f >= TOP - 2 ? -2.75 : -0.4;
  const gold = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#D9932A", metalness: 0.75, roughness: 0.3, clearcoat: 0.6 }), []);
  const ink = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#3A1B06", roughness: 0.6 }), []);
  return (
    <World3D {...opCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.5} sun={[1.5, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={13} color={FLOOR}>
        {(m) => (
          <>
            <group position={[0.46, 0, 0]}>
              <Pillar3D h={h} r={0.6} color={f >= RISE ? PINK : ORANGE} body={BODY} on={0.7} />
              <group position={[0, h + 0.05 + bounce(f, COIN, 0.12, 6, 2.6) + bounce(f, TOP, 0.08, 5, 2.4), 0]} rotation={[0, -0.12 + 0.24 * Math.sin(f / 13), 0]} scale={0.7 * popSpring(f, 30, -4)}>
                <LoopCase spin={-f / 13} />
              </group>
            </group>
            {off < 1 && !(m && drop > 0) ? (
              <group position={[-0.92 - 2.6 * off, 0.52 + drop + bounce(f, COIN, 0.3, 7, 2.9), 0.5]} rotation={[0, 0.3 + 0.2 * Math.sin(f / 9), 3.2 * off]}>
                <mesh rotation={[PI / 2, 0, 0]} material={gold}>
                  <cylinderGeometry args={[0.5, 0.5, 0.12, 60]} />
                </mesh>
                <mesh material={gold} position={[0, 0, 0.06]}>
                  <torusGeometry args={[0.44, 0.03, 12, 60]} />
                </mesh>
                <Text3D text="0 €" mode="none" material={ink} size={0.32} depth={0.04} bevel={0.006} position={[0, 0, 0.08]} />
              </group>
            ) : null}
            {f >= RISE - 6 ? (
              <group position={[-2.3 + 1.52 * walk, jump, 0.52]} rotation={[0, 0.62, 0]} scale={0.43}>
                <BlockBuddy3D shirt={RETRO.teal} pants="#5B3A20" cap={ORANGE} armL={[up, 0.16]} armR={[up, 0.16]} legs={f < TOP - 2 ? 0.6 * Math.sin(f / 1.9) : 0.24 * Math.sin(phase / 2.3)} head={[f >= TOP - 2 ? -0.42 : 0, 0, 0]} />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      {f >= COIN ? <Confetti3D at={COIN} n={40} origin={[-0.9, 0.8, 0.5]} colors={[GOLD, PINK, RETRO.cream, TEAL]} seed="cn" power={0.9} /> : null}
      <Ripple at={COIN} x={-0.92} z={0.5} r={2} color={GOLD_L} />
      <Snow3D n={30} seed="op" box={[6, 5, 4]} />
      <Glow3D color={f >= RISE ? PINK : GOLD} size={5.2} position={[0.3, 1.4, -1.8]} opacity={0.42 + 0.35 * kc} />
    </World3D>
  );
};
const Opinion: React.FC<SceneProps> = ({ dur }) => {
  const s1 = useShake(COIN, 8, 10);
  const s2 = useShake(TOP, 8, 10);
  const c = projectCam([-0.92, 0.6, 0.5], opCam(COIN));
  const t = projectCam([0.46, 1.6, 0.2], opCam(TOP));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${s1.x + s2.x}px ${s1.y + s2.y}px` }}>
      <UhdPhoto dir={IMG} name="salon" dur={dur} zoom={[1.36, 1.2]} par={[24, -26]} dim={0.14} blur={2} tint={PINK} />
      {vignette(0.74)}
      <OpWorld />
      {capShade(0.62)}
      <Embers n={18} seed="op" size={0.7} speed={0.9} opacity={0.6} palette={EMB} />
      <Shockwave at={COIN} x={c.x} y={c.y} color={GOLD_L} max={620} width={24} />
      <Sparks at={COIN} x={c.x} y={c.y} seed="cr" n={40} speed={28} colors={["#fff", GOLD_L, PINK_L]} />
      <WhiteFlash at={COIN} peak={0.26} dur={6} />
      <Shockwave at={TOP} x={t.x} y={t.y} color={PINK_L} max={620} width={24} />
      <WhiteFlash at={TOP} peak={0.22} dur={6} />
      <Bar active={5} />
      <Note />
      <Pill at={OP.op - 3} size={42} bg={PINK} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 210, rotate: "-2deg" }}>
        <svg width={38} height={36} viewBox="0 0 38 36">
          <path d="M 6 3 H 32 a 4 4 0 0 1 4 4 V 22 a 4 4 0 0 1 -4 4 H 18 L 9 34 V 26 H 6 a 4 4 0 0 1 -4 -4 V 7 a 4 4 0 0 1 4 -4 Z" fill="#fff" />
          <path d="M 9 11 H 29 M 9 18 H 23" stroke={PINK} strokeWidth={3.4} strokeLinecap="round" />
        </svg>
        MI OPINIÓN
      </Pill>
      <Title text="A 0 €, NI LO DUDES" at={OP.cer - 2} size={122} top={304} out={RISE - 1} tone="gold" shine={OP.dud} />
      <Title text="NO ES PARA LOS PEQUES" at={OP.no - 2} size={104} top={308} tone="pink" shine={OP.peq + 3} />
      <Pill at={OP.jue} size={37} border={PINK_L} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        CLASIFICACIÓN ESRB: MAYORES DE 17
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 8. CIERRE — la pregunta: dos vinilos, SÍ y NO; el que se toca, gira
// =====================================================================
const CI = { ya: W("cierre", "ya"), ten: W("cierre", "tenias"), te: W("cierre", "te", 1), com: W("cierre", "comentarios") };
const TAPS = [CI.ten + 5, CI.ten + 19];
const ciCam = (f: number): Cam => orbit(keys(f, [0, 130], [-0.12, 0.12], SINE), keys(f, [0, 20, 130], [12.6, 11.4, 10.9]), 1.7, 990);
/** Vueltas de cada disco: van despacio hasta que se toca su botón. */
const ciSpin = (f: number, i: number) => {
  const t = Math.max(0, f - TAPS[i]);
  return f * 0.05 + 3.2 * (1 - Math.exp(-t / 9)) + t * 0.12;
};
const CiWorld: React.FC = () => {
  const f = useCurrentFrame();
  const DISCS: [string, string][] = [
    ["#23A55A", "SÍ"],
    ["#D8231D", "NO"],
  ];
  return (
    <World3D {...ciCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.5} sun={[2, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={13} color={FLOOR}>
        {() => (
          <>
            {DISCS.map(([c, t], i) => {
              const k = f >= TAPS[i] ? Math.exp(-(f - TAPS[i]) / 7) : 0;
              return (
                <group key={t} position={[i ? 0.9 : -0.9, 0.84 + bounce(f, TAPS[i], 0.2, 7, 2.8), 0.1]} rotation={[-0.12, i ? -0.2 : 0.2, 0]} scale={0.98 * popSpring(f, 30, 1 + i * 3) * (1 + 0.1 * k)}>
                  <Vinyl3D spin={ciSpin(f, i)} label={c} text={t} />
                </group>
              );
            })}
            <group position={[0, 0.06, 0.72]} rotation={[0, 0.2 * Math.sin(f / 16), 0]} scale={0.7 * popSpring(f, 30, -3)}>
              <LoopCase spin={-f / 12} />
            </group>
            <group position={[0, 1.42, -1.2]} scale={0.72 * popSpring(f, 30, -2)}>
              <Clock3D h={keys(f, [0, 96], [6.2, 3.2], SINE)} />
            </group>
          </>
        )}
      </Reflect3D>
      <Snow3D n={30} seed="ci" box={[6, 5, 5]} />
      <Glow3D color={f >= TAPS[1] ? PINK : f >= TAPS[0] ? YES : ORANGE} size={5.4} position={[0, 1.1, -1.8]} opacity={0.5} />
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
      <UhdPhoto dir={IMG} name="playa" dur={dur} zoom={[1.24, 1.1]} par={[24, -24]} dim={0.1} blur={1} tint={PINK} />
      {vignette(0.72)}
      <CiWorld />
      {capShade(0.62)}
      <Embers n={18} seed="ci" size={0.7} speed={0.9} opacity={0.6} palette={EMB} />
      <Bar active={5} />
      <Note />
      <Title text="¿YA LO TENÍAS?" at={0} size={152} top={218} tone="pink" shine={CI.ten + 3} />
      {B.map((p, i) => (
        <div key={p.t} style={{ position: "absolute", left: bx[i] - 200, width: 400, top: tapY - 56, height: 112, borderRadius: 28, background: `linear-gradient(180deg, ${p.l}, ${p.c} 45%)`, color: "#fff", border: "4px solid rgba(255,255,255,0.65)", fontFamily: FONT_HEAD, fontSize: 84, lineHeight: "102px", textAlign: "center", scale: String(popSpring(f, fps, 8 + i * 4) * press(TAPS[i])), textShadow: "0 3px 8px rgba(0,0,0,0.45)", boxShadow: `0 10px 0 ${C.ink}, 0 0 ${f >= TAPS[i] && f < TAPS[i] + 14 ? 70 : 26}px ${p.c}` }}>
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
      <Tag at={CI.te - 2} top={1128} size={80}>
        TE LEO EN COMENTARIOS
      </Tag>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1246, textAlign: "center", whiteSpace: "nowrap", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 22, lineHeight: 1.3, color: "#fff", opacity: lerp(f, 6, 16, 0, 0.85), textShadow: "0 2px 6px #000" }}>
        Fuentes: Epic Games · Neowin · 3DJuegos · PC Gamer · Game Informer · The Verge
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada 1080×1920; zona clave y 240-1680)
// =====================================================================
const ThumbWorld: React.FC = () => (
  <World3D {...orbit(-0.06, 9.6, 1.9, 1096, 0)} warm={WARM} cool={COOL} env={0.64} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.7}>
    <Reflect3D y={0} strength={0.26} size={13} color={FLOOR}>
      {() => (
        <>
          <group position={[0, 1.56, -0.8]} scale={0.94}>
            <Clock3D h={17} glow={0.5} />
          </group>
          <group position={[-0.8, 0.76, 0.6]} rotation={[0, 0.3, -0.05]}>
            <Epic size={1.24} depth={0.3} />
          </group>
          <group position={[0.76, 0.02, 0.6]} rotation={[0, -0.3, -0.03]} scale={1.04}>
            <LoopCase spin={0.4} />
          </group>
        </>
      )}
    </Reflect3D>
    <Snow3D n={40} seed="th" box={[6, 5, 5]} />
    <Glow3D color={ORANGE} size={6} position={[0, 1.6, -2]} opacity={0.7} />
  </World3D>
);
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <UhdPhoto dir={IMG} name="isla" dur={1} zoom={[1.1, 1.1]} par={[0, 0]} dim={0} tint={ORANGE} />
    {vignette(0.6)}
    <ThumbWorld />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,6,22,0) 54%, rgba(10,6,22,0.88) 65%, rgba(10,6,22,0.95) 100%)" }} />
    <div style={{ position: "absolute", left: 80, top: 244, display: "flex" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1110, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <MetalText text="DEATHLOOP" size={212} top="#FFF6EC" mid={ORANGE_L} bot="#E8622A" shineAt={-100} glow={ORANGE} />
      <div style={{ marginTop: 2 }}>
        <MetalText text="GRATIS EN PC" size={176} top="#FFF4FA" mid="#FF9CCB" bot="#FF2E88" shineAt={-100} glow={PINK} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1576, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1.14, color: "#2A0A1C", background: `linear-gradient(180deg, #FFF3CF, ${GOLD_L} 55%, ${GOLD})`, padding: "0 30px 5px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${GOLD}aa`, whiteSpace: "nowrap" }}>
        <Clock size={66} color="#2A0A1C" /> HASTA EL 26 DIC · 17:00
      </div>
    </div>
    <AiImageNote top={1704} text="FONDO GENERADO CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: LemaScene, Enter: backIn, overlap: TEAR, sfx: null },
  { key: "premio", firstSeg: "premio", C: Premio, Enter: portalIn, overlap: TEAR, sfx: null },
  { key: "juego", firstSeg: "juego", C: Juego, Enter: clockIn, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: irisIn, overlap: TEAR, sfx: null },
  { key: "estudio", firstSeg: "estudio", C: Estudio, Enter: scanIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: curtainIn, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: loopIn, overlap: TEAR, sfx: null },
];

const CUTS: [string, string, number][] = [
  ["lema", TRANS_SFX.clock, 0.5],
  ["premio", TRANS_SFX.portal, 0.5],
  ["juego", TRANS_SFX.clock, 0.5],
  ["util", TRANS_SFX.iris, 0.5],
  ["estudio", TRANS_SFX.scan, 0.46],
  ["opinion", TRANS_SFX.curtain, 0.5],
  ["cierre", TRANS_SFX.clock, 0.5],
];
export const SfxCues: React.FC = () => {
  const g = (id: string, f: number) => (id === "hook" ? 0 : sceneF(id)) + f;
  const cue = (id: string, f: number, src: string, volume: number) => <Sfx key={`${id}-${f}-${src}`} at={g(id, f)} src={src} volume={volume} />;
  return (
    <>
      {CUTS.map(([id, src, v]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={v} />
      ))}
      {/* los cortes de reloj llevan además un barrido y el golpe de la manecilla */}
      {["lema", "juego", "cierre"].flatMap((id) => [cue(id, 0, "whoosh", 0.42), cue(id, 5, "tick", 0.42), cue(id, 10, "tick", 0.46)])}
      {/* gancho: el reloj se acelera, cae la caja y dan las 5 */}
      {cue("hook", 0, "boom", 0.4)}
      {cue("hook", 1, "warp", 0.26)}
      {[6, 11, 16].map((k) => cue("hook", k, "tick", 0.3))}
      {cue("hook", HIT1 - 8, "whoosh_down", 0.32)}
      {cue("hook", HIT1, "impact", 0.46)}
      {cue("hook", HIT2, "boom", 0.36)}
      {cue("hook", HIT2, "magic", 0.38)}
      {cue("hook", ASIDE, "whoosh", 0.28)}
      {cue("hook", HK.has + 22, "stamp", 0.42)}
      {[HK.dic, HK.dic + 8].map((k) => cue("hook", k, "tick", 0.3))}
      {cue("hook", FIVE, "ding", 0.42)}
      {/* lema */}
      {cue("lema", LM.menos - 1, "stamp", 0.44)}
      {cue("lema", LM.min, "ding", 0.26)}
      {/* precio y premios */}
      {cue("premio", PR.num - 2, "pop", 0.3)}
      {[0, 2, 4, 6].map((k) => cue("premio", DROP0 + k, "tick", 0.4))}
      {cue("premio", ZERO, "cash", 0.44)}
      {cue("premio", ZERO, "impact", 0.36)}
      {cue("premio", PP + 1, "whoosh", 0.32)}
      {CUPS.map((t) => cue("premio", t, "stamp", 0.36))}
      {cue("premio", CUPS[0], "ding", 0.32)}
      {cue("premio", CUPS[1], "crown", 0.38)}
      {/* el juego: ocho tachones, medianoche y rebobinado */}
      {Array.from({ length: N8 }, (_, i) => cue("juego", crossAt(i), i % 2 ? "stamp" : "slash", 0.24))}
      {cue("juego", REW, "boom", 0.4)}
      {cue("juego", REW + 1, "whoosh_down", 0.34)}
      {cue("juego", REW + 2, "bars", 0.24)}
      {[6, 11, 16, 21].map((k) => cue("juego", REW + k, "tick", 0.3))}
      {cue("juego", BACK, "impact", 0.48)}
      {cue("juego", BACK + 1, "magic", 0.32)}
      {/* útil */}
      {cue("util", 2, "pop", 0.3)}
      {cue("util", YEAR, "stamp", 0.44)}
      {Array.from({ length: 6 }, (_, i) => cue("util", LOOK + 2 + Math.round((i * (PICK - 5 - LOOK)) / 6), "snap", 0.24))}
      {cue("util", PICK, "magic", 0.42)}
      {cue("util", PICK + 12, "ding", 0.36)}
      {cue("util", UT.obt + 5, "pop", 0.42)}
      {/* estudio */}
      {cue("estudio", ES.ark - 1, "pop", 0.3)}
      {cue("estudio", TIE - 8, "whoosh_down", 0.3)}
      {cue("estudio", TIE, "impact", 0.44)}
      {cue("estudio", ES.cer, "pop", 0.34)}
      {cue("estudio", PULL - 6, "riser", 0.2)}
      {cue("estudio", PULL, "snap", 0.46)}
      {cue("estudio", PULL, "lock", 0.34)}
      {/* opinión */}
      {cue("opinion", OP.op - 2, "pop", 0.28)}
      {cue("opinion", COIN, "cash", 0.44)}
      {cue("opinion", RISE, "whoosh", 0.34)}
      {cue("opinion", TOP, "lock", 0.38)}
      {[14, 28].map((k) => cue("opinion", TOP + k, "blip", 0.24))}
      {/* cierre */}
      {cue("cierre", 9, "pop", 0.26)}
      {TAPS.map((t) => cue("cierre", t, "pop", 0.42))}
      {TAPS.map((t) => cue("cierre", t + 2, "whoosh", 0.22))}
      {cue("cierre", CI.te - 2, "impact", 0.36)}
      {cue("cierre", CI.com, "pop", 0.4)}
    </>
  );
};
