/**
 * ESCENAS — «Los humanos son muy estúpidos»: el jefe de IA de Meta, en un audio filtrado (30 dic 2026, vídeo de prueba con la estructura nueva).
 * Estructura «retención» (README → Guion): 0-4 s noticia con el titular entero desde el fotograma 0 · 4-12 s «Lo útil» · contexto con la pregunta
 * SÍ/NO en pantalla a mitad (MidPoll) · «Mi opinión» · pregunta final. «Te lo cuento en menos de 1 minuto» va escrito, no dicho.
 * Estilo: azul de Meta y rosa de Instagram. Kit 3D nuevo: burro3d.tsx (personitas articuladas, orejas de burro, móvil grabadora, tira de audio,
 * tijeras, publicaciones, rascacielos, móvil con ajustes) y tres cortes nuevos en transitions.tsx: «audio» (onda de voz), «cut» (tijeras) y «grid» (cuadrícula de perfil).
 * No se representa a ninguna persona real: el que habla es un móvil. Fotos UHD generadas con IA en local (./img.sh). Música a medida: tts/score.py.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { Block3D, CAST, Case3D, Ears3D, Human3D, HuMood, Post3D, Rec3D, Scissors3D, Settings3D, Sky3D, TAPE, Tape3D, Tie3D } from "./burro3d";
import { useShake } from "./components";
import { EuPose, Europa3D, idlePose, StarRing3D } from "./europa3d";
import { News3D } from "./faces3d";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, msToF, popSpring, seg, wordF } from "./lib";
import { Brain3D } from "./limit3d";
import { Glow3D, V3 } from "./models3d";
import { FixedLine, GtaFx, HookBadge, MidPoll, NewsBar, SceneDef, SceneProps } from "./news";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { Cam, projectCam, Reflect3D, World3D } from "./print3d";
import { BrandLogo3D, Crown3D, Pointer3D } from "./props3d";
import { Shop3D } from "./trade3d";
import { makeEnter, TRANS_SFX } from "./transitions";

const IMG = "2026-12-30-ia-3"; // ./img.sh stories/2026-12-30-ia-3 (salon, galeria, ciudad, plato)
const PI = Math.PI;

// ---------- colores ----------
const BLUE = "#0A66FF"; // azul de Meta
const BLUE_L = "#82BEFF";
const BLUE_XL = "#E1F0FF";
const RED = "#F02A3C";
const RED_L = "#FFB0A8";
const GOLD = "#F7B733";
const GOLD_L = "#FFE08A";
const PINK = "#F0388A"; // Instagram
const PINK_L = "#FFB3D3";
const YES = "#2ECC71";
const YES_L = "#9CF0BD";
const NIGHT = "#030818";
const FLOOR = "#040A1C";
const WARM = "#FFE2B4";
const COOL = "#7FA6FF";
const BODY = "#3C4A6B"; // peanas
const EMB: [string, string, string] = ["#F2F8FF", "#A9D2FF", "#4D9BFF"]; // chispas azules

// ---------- tiempos (fotogramas dentro de cada escena) ----------
const st = (id: string) => (id === "hook" ? 0 : seg(id).startMs - 160);
const W = (id: string, q: string, n = 0) => wordF(id, q, st(id), n);
const len = (a: string, b: string) => msToF(st(b)) - msToF(st(a));

const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={6} label="NOTICIA IA" date="30 DIC" />;

// ---------- transiciones ----------
const Open = makeEnter("audio", 1, BLUE, BLUE_L, -10);
const gridIn = makeEnter("grid", 1, PINK, "#FFFFFF");
const audioIn = makeEnter("audio", 1, BLUE, BLUE_L);
const cutIn = makeEnter("cut", 1, "#E2202E", "#FFE3E6");
const audioBack = makeEnter("audio", -1, BLUE, BLUE_L);
const cutBack = makeEnter("cut", -1, "#E2202E", "#FFE3E6");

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
const lerpN = (a: number, b: number, t: number) => a + (b - a) * t;
const kick = (f: number, t: number, d = 6) => (f >= t ? Math.exp(-(f - t) / d) : 0);

// ---------- piezas 2D ----------
const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(4,12,34,0.93)",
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
type Tone = "blue" | "gold" | "red" | "white" | "green" | "pink";
const TONES: Record<Tone, [string, string, string, string]> = {
  blue: ["#F2F9FF", BLUE_L, "#1F7BFF", BLUE],
  gold: ["#FFFBEA", GOLD_L, "#E08A1E", GOLD],
  red: ["#FFF1EF", "#FF9C93", "#F0302B", RED],
  white: ["#FFFFFF", "#EAF3FF", "#A9BEDF", "rgba(31,123,255,0.7)"],
  green: ["#F4FFF8", "#9CF0BD", "#1FB765", YES],
  pink: ["#FFF3F8", "#FF9CC6", "#F0388A", PINK],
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
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <svg width={150} height={170} viewBox="0 0 150 170" style={{ position: "absolute", left: x - 52, top: y - 12, opacity, scale: String(down ? 0.86 : 1), transformOrigin: "52px 12px", filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.6))" }}>
    <path d="M 40 20 a 13 13 0 0 1 26 0 V 74 l 6 -1 a 12 12 0 0 1 14 9 l 5 0 a 12 12 0 0 1 13 9 l 4 0 a 12 12 0 0 1 12 13 l -2 26 a 34 34 0 0 1 -34 32 H 68 a 34 34 0 0 1 -28 -15 L 14 108 a 12 12 0 0 1 18 -16 l 8 8 Z" fill="#fff" stroke="#071633" strokeWidth={7} strokeLinejoin="round" />
  </svg>
);
const Note: React.FC<{ top?: number }> = ({ top = 160 }) => <AiImageNote top={top} align="right" text="FONDO GENERADO CON IA" />;
const vignette = (k = 0.7) => <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(3,8,24,${k}) 0%, rgba(3,8,24,0) 28%, rgba(3,8,24,0) 60%, rgba(3,8,24,${k * 1.1}) 78%, rgba(3,8,24,${k * 1.15}) 100%)` }} />;
/** Sombra desde los subtítulos (y 1290) hasta abajo: se pone encima del mundo 3D para apagar los reflejos del suelo. */
const capShade = (k = 0.5) => <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(3,8,24,0) 62.5%, rgba(3,8,24,${k}) 68%, rgba(3,8,24,${k}) 78%, rgba(3,8,24,${k * 1.2}) 100%)` }} />;
/** Cinta de texto con fondo (dato corto). */
const Tag: React.FC<{ at: number; top: number; children: React.ReactNode; bg?: string; color?: string; size?: number; rot?: number }> = ({ at, top, children, bg = `linear-gradient(180deg, ${BLUE_XL}, ${BLUE_L} 60%, ${BLUE})`, color = "#04173A", size = 60, rot = -2 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>
    <Slam at={at} from={2.2} dur={5} rotate={-6}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT_HEAD, fontSize: size, lineHeight: 1.16, color, background: bg, padding: "0 30px 4px", borderRadius: 14, rotate: `${rot}deg`, boxShadow: `0 10px 0 ${C.ink}, 0 0 46px rgba(0,0,0,0.5)`, whiteSpace: "nowrap" }}>{children}</div>
    </Slam>
  </div>
);
// ---------- piezas 3D sueltas ----------
/** Anillo de luz que se abre en el suelo. */
const Ripple: React.FC<{ at: number; x?: number; z?: number; r?: number; color?: string }> = ({ at, x = 0, z = 0, r = 2.6, color = BLUE_L }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 40) return null;
  return (
    <>
      {[0, 7].map((d) => {
        const q = Math.max(0, Math.min(1, (f - d) / 24));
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

// ---------- piezas de esta historia ----------
/** Orejas de burro que caen y tocan la cabeza en `at` (antes flotan encima); en `off` salen volando. Va en `hat` de Human3D. */
const FallEars: React.FC<{ at: number; from?: number; dur?: number; off?: number; scale?: number }> = ({ at, from = 1.35, dur = 6, off = 1e6, scale = 1 }) => {
  const f = useCurrentFrame();
  if (f > off + 13) return null;
  const p = lerp(f, at - dur, at, 0, 1, Easing.linear);
  const o = lerp(f, off, off + 13, 0, 1, Easing.out(Easing.quad));
  const y = from * (1 - p * p) + (p <= 0 ? 0.05 * Math.sin(f / 4) : 0) + 2.6 * o;
  const t = f - at;
  const wob = t >= 0 ? 0.42 * Math.exp(-t / 8) * Math.sin(t / 1.6) + 0.03 * Math.sin(f / 7) : 0.1 * Math.sin(f / 3);
  const sq = t >= 0 ? 1 - 0.32 * Math.exp(-t / 3) : 1.08;
  return (
    <group position={[1.3 * o, y, 0]} rotation={[0, 0, -3.4 * o]} scale={[scale, scale * sq, scale]}>
      <Ears3D wob={wob} />
    </group>
  );
};
const sadPose = (t: number): EuPose => ({ hands: [[-0.36, 0.62, 0.12], [0.36, 0.62 + 0.01 * Math.sin(t / 8), 0.12]], squat: 0.14, lean: 0.1 });
const stopPose = (t: number): EuPose => ({ hands: [[-0.46, 0.8, 0.1], [0.3, 1.36 + 0.02 * Math.sin(t / 5), 0.74]], squat: 0.06, lean: -0.04, elbows: [0.8, -0.6, -0.2] });
const gaspPose = (t: number): EuPose => ({ hands: [[-0.34, 1.5 + 0.02 * Math.sin(t / 2), 0.36], [0.34, 1.5 + 0.02 * Math.sin(t / 2 + 1), 0.36]], squat: 0.08, elbows: [1, -0.5, -0.1] });
const joyPose = (t: number, k = 1): EuPose => ({ hands: [[-0.6, 1.82 + 0.05 * Math.sin(t / 3), 0.1], [0.6, 1.82 + 0.05 * Math.sin(t / 3 + 0.8), 0.1]], squat: 0.04, hop: 0.12 * k * Math.abs(Math.sin(t / 4.2)), elbows: [1, -0.3, -0.2] });
const mix = (a: EuPose, b: EuPose, k0: number): EuPose => {
  const k = Math.max(0, Math.min(1, k0));
  const l = (p: V3, q: V3): V3 => [lerpN(p[0], q[0], k), lerpN(p[1], q[1], k), lerpN(p[2], q[2], k)];
  return { hands: [l(a.hands[0], b.hands[0]), l(a.hands[1], b.hands[1])], squat: lerpN(a.squat ?? 0, b.squat ?? 0, k), lean: lerpN(a.lean ?? 0, b.lean ?? 0, k), hop: lerpN(a.hop ?? 0, b.hop ?? 0, k), elbows: k < 0.5 ? a.elbows : b.elbows };
};
/** El robot jefe: la IA de Meta, con corbata (y maletín en la mano izquierda si `bag`). */
const Boss: React.FC<{ t: number; pose: EuPose; mood?: "on" | "happy" | "wide" | "effort" | "off"; look?: [number, number]; bag?: boolean }> = ({ t, pose, mood = "on", look, bag }) => {
  const hip = 0.7 - 0.3 * (pose.squat ?? 0) + (pose.hop ?? 0);
  return (
    <group>
      <Europa3D t={t} pose={pose} mood={mood} look={look} shell="#DDE6F5" trim="#9FB1D2" band="#0A5BE0" eye="#5CC0FF" star={false} />
      <group position={[0, hip, 0]} rotation={[pose.lean ?? 0, 0, 0]}>
        <group position={[0, 0.555, 0.262]} rotation={[-0.05, 0, 0]}>
          <Tie3D />
        </group>
      </group>
      {bag ? (
        <group position={[pose.hands[0][0], pose.hands[0][1] - 0.02, pose.hands[0][2]]} rotation={[0, 0.5, 0.04 * Math.sin(t / 8)]}>
          <Case3D />
        </group>
      ) : null}
    </group>
  );
};

// =====================================================================
// 1. GANCHO — un móvil gigante reproduce el audio y a cuatro personitas les van cayendo orejas de burro
// =====================================================================
const HK = { hum: W("hook", "humanos"), son: W("hook", "son"), muy: W("hook", "muy"), est: W("hook", "estupidos"), lo: W("hook", "lo", 1), jefe: W("hook", "jefe"), ia: W("hook", "ia"), meta: W("hook", "meta"), end: len("hook", "util") };
const HIT = HK.est + 5; // última oreja: el golpe de «estúpidos»
const ROW: { x: number; z: number; who: number; at: number }[] = [
  { x: -0.95, z: 0.6, who: 0, at: HK.hum + 2 },
  { x: 1.56, z: -0.25, who: 1, at: HK.son + 2 },
  { x: -1.56, z: -0.25, who: 3, at: HK.muy + 3 },
  { x: 0.95, z: 0.6, who: 4, at: HIT },
];
const HS = 0.63; // tamaño de las personitas
const hookCam = (f: number): Cam => orbit(keys(f, [-8, HIT, HK.jefe, HK.end + 8], [-0.24, -0.03, 0.02, 0.2], SINE), keys(f, [-8, HIT, HIT + 6, HK.jefe, HK.meta, HK.end + 8], [12.0, 12.9, 12.6, 12.8, 12.1, 11.9]), 1.9, 1204);
const HookWorld: React.FC = () => {
  const f = useCurrentFrame();
  const met = kick(f, HK.meta + 1, 8);
  const grow = lerp(f, HK.jefe - 2, HK.meta + 2, 0, 1);
  return (
    <World3D {...hookCam(f)} warm={WARM} cool={COOL} env={0.66} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {() => (
          <>
            <group position={[0, 1.33 + 0.02 * Math.sin(f / 6), -1.5]} rotation={[-0.03, 0.05 * Math.sin(f / 17), 0.012 * Math.sin(f * 1.9) * (f < HK.lo ? 1 : 0.4)]} scale={0.79}>
              <Rec3D t={f} talk={0.5 + 0.5 * Math.abs(Math.sin(f * 0.71))} secs={lerp(f, -6, HK.lo + 4, 60, 2700, Easing.out(Easing.quad))} />
            </group>
            {ROW.map((p, i) => {
              const on = f >= p.at;
              const mood: HuMood = !on ? (i === 0 ? "ok" : "shock") : f < p.at + 13 ? "shock" : i % 2 ? "sad" : "angry";
              const dip = 0.16 * kick(f, p.at, 4);
              const base = !on ? gaspPose(f + i * 5) : mix(gaspPose(f + i * 5), i % 2 ? sadPose(f + i * 7) : idlePose(f + i * 7), lerp(f, p.at + 12, p.at + 20, 0, 1));
              return (
                <group key={i} position={[p.x, 0, p.z]} rotation={[0, -Math.sign(p.x) * 0.24, 0]} scale={HS}>
                  <Human3D t={f + i * 11} seed={i} who={CAST[p.who]} pose={{ ...(i === 0 && !on ? idlePose(f) : base), squat: (base.squat ?? 0) + dip }} mood={mood} look={[-Math.sign(p.x) * 0.2 * lerp(f, HK.lo, HK.lo + 8, 0, 1), !on ? -0.22 : 0.05 * Math.sin(f / 9 + i)]} hat={<FallEars at={p.at} from={0.62 + 0.24 * i} />} />
                </group>
              );
            })}
            <group position={[0, 0.5 + 0.03 * Math.sin(f / 7) + 0.1 * grow, 1.0]} rotation={[0, 0.3 * Math.sin(f / 14), 0]} scale={(0.86 + 0.3 * grow) * (1 + 0.2 * met)}>
              <BrandLogo3D slug="meta" size={0.95} depth={0.2} metal={0.15} rough={0.3} glow={0.22 + 0.4 * met} />
            </group>
          </>
        )}
      </Reflect3D>
      {ROW.map((p, i) => (
        <Ripple key={i} at={p.at} x={p.x} z={p.z} r={i === 3 ? 2.2 : 1.1} color={i === 3 ? RED_L : BLUE_L} />
      ))}
      <Ripple at={HK.meta + 1} z={1} r={2.8} />
      <Glow3D color={f < HK.jefe ? RED : BLUE} size={6.2} position={[0, 1.4, -2.6]} opacity={0.42} />
    </World3D>
  );
};
const Hook: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(HIT, 11, 14);
  const b = useShake(HK.meta + 1, 9, 9);
  const m = projectCam([0, 0.6, 1], hookCam(HK.meta + 1));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <Open>
        <AbsoluteFill style={{ background: NIGHT }}>
          <UhdPhoto dir={IMG} name="salon" dur={dur} zoom={[1.24, 1.08]} base={[0, 0]} par={[-22, 24]} dim={0.08} tint={BLUE} />
          {vignette(0.74)}
          <HookWorld />
          {capShade(0.6)}
          <Embers n={20} seed="hk" size={0.7} speed={1.1} opacity={0.6} palette={EMB} />
        </AbsoluteFill>
      </Open>
      {ROW.map((p, i) => {
        const h = projectCam([p.x, 1.98 * HS, p.z], hookCam(p.at));
        return (
          <React.Fragment key={i}>
            <Shockwave at={p.at} x={h.x} y={h.y} color={i === 3 ? RED_L : BLUE_L} max={i === 3 ? 760 : 220} width={i === 3 ? 26 : 12} />
            <Sparks at={p.at} x={h.x} y={h.y} seed={`er${i}`} n={i === 3 ? 46 : 18} speed={i === 3 ? 30 : 18} colors={["#fff", GOLD_L, i === 3 ? RED_L : BLUE_L]} />
          </React.Fragment>
        );
      })}
      <WhiteFlash at={HIT} peak={0.26} dur={6} />
      <Shockwave at={HK.meta + 1} x={m.x} y={m.y} color={BLUE_L} max={820} width={28} />
      <Sparks at={HK.meta + 1} x={m.x} y={m.y} seed="mt" n={50} speed={32} colors={["#fff", BLUE_L, BLUE]} />
      <HookBadge label="ÚLTIMA HORA" date="30 DIC 2026" />
      <Note top={106} />
      <Title text="«LOS HUMANOS SON" at={-16} size={122} top={196} tone="white" shine={3} />
      <Title text="MUY ESTÚPIDOS»" at={-16} size={146} top={316} tone="red" shine={HIT + 2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 482, display: "flex", justifyContent: "center", scale: String(1 + 0.09 * kick(f, HK.meta + 1, 7)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT_HEAD, fontSize: 56, lineHeight: 1.16, color: "#fff", background: `linear-gradient(180deg, #4C93FF, ${BLUE} 55%, #0647BE)`, padding: "1px 30px 6px", borderRadius: 14, rotate: "-1.5deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 46px ${BLUE}99`, whiteSpace: "nowrap" }}>
          LO DIJO EL JEFE DE IA DE META
        </div>
      </div>
      <FixedLine />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LO ÚTIL — la IA de Meta se traga las publicaciones; en Europa se le puede decir que no: el corro de estrellas la rodea,
//    las publicaciones vuelven y aparece el móvil con los tres pasos
// =====================================================================
const UT = { met: W("util", "meta"), ent: W("util", "entrena"), pub: W("util", "publicaciones"), pu2: W("util", "publicas"), lo: W("util", "lo"), eur: W("util", "europa"), pue: W("util", "puedes"), neg: W("util", "negarte"), cen: W("util", "centro"), pri: W("util", "privacidad"), ins: W("util", "instagram"), end: len("util", "negocios") };
const BACK = UT.eur - 2; // salen las estrellas y las publicaciones dan media vuelta
const PHONE = UT.cen - 6; // sube el móvil con los ajustes
const STEPS = [UT.cen + 3, UT.pri + 5, UT.ins + 3];
const BR: V3 = [0, 1.5, -0.35]; // centro del cerebro
const utCam = (f: number): Cam => orbit(keys(f, [0, BACK, PHONE, UT.end + 8], [0.24, -0.06, -0.04, 0.12], SINE), keys(f, [0, 12, BACK, BACK + 6, PHONE, PHONE + 10, UT.end + 8], [13.4, 12.4, 12.7, 12.2, 12.4, 12.0, 11.6]), 1.85, 1204);
const NP = 18;
const FlyPosts: React.FC = () => {
  const f = useCurrentFrame();
  const swell = popSpring(f, 30, 0);
  return (
    <>
      {Array.from({ length: NP }, (_, i) => {
        const at = (g: number) => (((g * 0.0155 + i / NP) % 1) + 1) % 1;
        const fwd = f < BACK;
        const q = fwd ? at(f) : Math.max(0, at(BACK) - (f - BACK) * 0.075);
        const a = i * 2.39996 + 0.4;
        const from: V3 = [2.15 * Math.cos(a), 1.35 + 1.0 * Math.sin(a), 0.75 * Math.sin(a * 1.7) + 0.1];
        const e = q * q * (3 - 2 * q);
        const tw = 1.9 * e * (1 - 0.4 * e);
        const [dx, dy] = [(from[0] - BR[0]) * (1 - e), (from[1] - BR[1]) * (1 - e)];
        const p: V3 = [BR[0] + dx * Math.cos(tw) - dy * Math.sin(tw), BR[1] + dx * Math.sin(tw) * 0.8 + dy * Math.cos(tw), lerpN(from[2], BR[2] + 0.35, e)];
        const born = fwd ? Math.min(1, q * 9) : 1;
        const gone = fwd ? Math.min(1, (1 - q) * 8) : 1;
        const away = lerp(f, PHONE - 2, PHONE + 12, 0, 1); // dejan sitio al móvil
        return (
          <group key={i} position={[p[0] * (1 + 0.24 * away), p[1] + 0.05 * Math.sin(f / 9 + i), p[2] - 0.5 * away]} rotation={[0.12 * Math.sin(f / 11 + i), 0.4 * Math.sin(f / 13 + i * 1.3) + e * 2.4, (fwd ? 1 : 0.4) * (0.16 * Math.sin(i * 3.1) + e * 1.5)]} scale={Math.max(0.001, (0.62 - 0.47 * e) * born * gone * swell)}>
            <Post3D kind={i} />
          </group>
        );
      })}
    </>
  );
};
const UtWorld: React.FC = () => {
  const f = useCurrentFrame();
  const eat = 0.5 + 0.5 * Math.sin(f * 0.7);
  const no = lerp(f, BACK, BACK + 9, 0, 1);
  const rise = lerp(f, PHONE, PHONE + 11, 0, 1, Easing.out(Easing.back(1.25)));
  const step = STEPS.reduce((n, t) => n + lerp(f, t, t + 5, 0, 1, Easing.linear), 0);
  const row = Math.min(2, STEPS.filter((t) => f >= t - 8).length - 1);
  const rowY = keys(f, [STEPS[0], STEPS[1] - 7, STEPS[1] - 1, STEPS[2] - 7, STEPS[2] - 1], [0, 0, 1, 1, 2]);
  const PH = 0.625;
  return (
    <World3D {...utCam(f)} warm={WARM} cool={COOL} env={0.68} sunK={1.55} sun={[2.5, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={13} color={FLOOR}>
        {() => (
          <>
            {/* peana, logo y cerebro que se los traga */}
            <mesh position={[0, 0.34, BR[2]]}>
              <cylinderGeometry args={[0.52, 0.66, 0.68, 56]} />
              <meshPhysicalMaterial color="#243560" roughness={0.36} clearcoat={0.8} metalness={0.2} />
            </mesh>
            <group position={[0, 0.38, BR[2] + 0.68]} rotation={[-0.08, 0, 0]}>
              <BrandLogo3D slug="meta" size={0.62} depth={0.1} metal={0.15} rough={0.3} glow={0.3 * (1 - 0.6 * no)} />
            </group>
            <group position={[BR[0], BR[1] + 0.03 * Math.sin(f / 7), BR[2]]} rotation={[0, 0.5 * Math.sin(f / 19), 0]} scale={(0.62 + 0.035 * eat * (1 - no)) * (1 - 0.12 * no)}>
              <Brain3D glow={(0.7 + 1.0 * eat) * (1 - no) + 0.08} heat={0.25 * no} />
            </group>
            <group position={[-1.4, 0, 1.0]} rotation={[0, 0.5, 0]} scale={0.63}>
              <Human3D
                t={f}
                seed={2}
                who={CAST[0]}
                pose={f < BACK - 6 ? mix(idlePose(f), gaspPose(f), lerp(f, UT.pub - 4, UT.pub + 4, 0, 1)) : mix(mix(gaspPose(f), stopPose(f), lerp(f, BACK - 4, BACK + 4, 0, 1)), idlePose(f), lerp(f, PHONE, PHONE + 9, 0, 1))}
                mood={f < UT.pub - 2 ? "ok" : f < BACK - 2 ? "shock" : f < PHONE - 4 ? "angry" : "happy"}
                look={[f < PHONE ? 0.16 : 0.32, -0.08]}
                hat={<Ears3D wob={0.05 * Math.sin(f / 6)} />}
              />
            </group>
            {f > PHONE - 1 ? (
              <group position={[lerpN(3.4, 0.1, rise), 1.0 + 0.02 * Math.sin(f / 9), 1.45]} rotation={[-0.03, -0.1 + 0.06 * Math.sin(f / 16) + 2.6 * (1 - rise), 0.25 * (1 - rise)]} scale={PH}>
                <Settings3D
                  step={step}
                  rows={[
                    { a: "CENTRO DE", b: "PRIVACIDAD" },
                    { a: "TU DERECHO", b: "DE OPOSICIÓN" },
                    { a: "RELLENA EL", b: "FORMULARIO" },
                  ]}
                />
                {row >= 0 && f < STEPS[2] + 16 ? (
                  <group position={[0.62, 0.52 - rowY * 0.66, 0.55]}>
                    <Pointer3D size={0.42} press={STEPS.reduce((n, t) => n + kick(f, t, 4), 0)} />
                  </group>
                ) : null}
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <FlyPosts />
      {f >= BACK ? (
        <group position={[BR[0], BR[1] - 0.12 * lerp(f, PHONE, PHONE + 10, 0, 1), 0.35]} scale={1 + 0.05 * kick(f, UT.neg, 7)}>
          <StarRing3D r={1.24} size={0.17} p={lerp(f, BACK, BACK + 10, 0, 12, Easing.linear)} spin={f / 90} beat={kick(f, UT.neg, 8)} glow={1 + 0.6 * kick(f, UT.neg, 9)} />
        </group>
      ) : null}
      <Ripple at={UT.neg} r={2.8} color={GOLD_L} />
      <Glow3D color={f < BACK ? PINK : BLUE} size={5.6} position={[0, 1.5, -1.9]} opacity={0.55} />
    </World3D>
  );
};
const Util: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(UT.neg, 11, 13);
  const c = projectCam([BR[0], BR[1], 0.3], utCam(UT.neg));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="galeria" dur={dur} zoom={[1.06, 1.26]} base={[0, 0]} par={[-26, 26]} dim={0.1} tint={PINK} />
      {vignette(0.72)}
      <SpeedLines cx={540} cy={830} opacity={0.4 * (1 - lerp(f, BACK - 4, BACK, 0, 1))} />
      <UtWorld />
      {capShade(0.62)}
      <Embers n={22} seed="ut" size={0.8} speed={1.2} opacity={0.6} palette={["#FFF0F7", PINK_L, PINK]} />
      <Shockwave at={UT.neg} x={c.x} y={c.y} color={GOLD_L} max={940} width={30} />
      <Sparks at={UT.neg} x={c.x} y={c.y} seed="ng" n={60} speed={36} colors={["#fff", GOLD_L, GOLD, BLUE_L]} />
      <WhiteFlash at={UT.neg} peak={0.24} dur={6} />
      <Bar active={2} />
      <Note />
      <Title text="META ENTRENA SU IA" at={-1} size={122} top={206} out={UT.lo - 3} tone="white" shine={UT.ent + 6} />
      <Title text="CON TUS PUBLICACIONES" at={UT.pub - 5} size={104} top={332} out={UT.lo - 3} tone="pink" shine={UT.pub + 5} />
      {f < UT.lo - 3 ? (
        <Tag at={UT.pu2 - 2} top={456} size={46}>
          LAS PÚBLICAS, DE ADULTOS
        </Tag>
      ) : null}
      <Pill at={UT.lo - 2} size={48} bg={BLUE} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 196, rotate: "-2deg" }}>
        📌 LO ÚTIL
      </Pill>
      <Title text="EN EUROPA" at={UT.eur - 3} size={118} top={294} out={PHONE - 9} tone="white" shine={UT.eur + 6} />
      <Title text="PUEDES NEGARTE" at={UT.pue - 2} size={144} top={414} out={PHONE - 9} tone="gold" shine={UT.neg + 4} />
      <GtaFx name="ia30c-objetivo" from={PHONE - 8} style={{ translate: "0 -10px" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. NEGOCIOS — el periódico con la noticia; después, el puesto de la persona contra el rascacielos que levanta el robot jefe
// =====================================================================
const NE = { yor: W("negocios", "new"), tam: W("negocios", "tambien"), ia: W("negocios", "ia"), mon: W("negocios", "montara"), neg: W("negocios", "negocios"), mej: W("negocios", "mejor"), nos: W("negocios", "nosotros"), end: len("negocios", "perdon") };
const LAND = NE.yor - 6; // el periódico se planta justo antes de que la voz diga su nombre
const SWAP = NE.ia - 14; // se va el periódico y entran los dos negocios
const FL = 1112; // suelo más alto: debajo va la pregunta
const NEWS_Y = 1.7; // el periódico flota arriba; debajo, el sello GTA
const neCam = (f: number): Cam => orbit(keys(f, [0, SWAP, NE.end + 8], [-0.2, 0.05, 0.22], SINE), keys(f, [0, 12, SWAP, SWAP + 8, NE.end + 8], [13.2, 12.2, 12.4, 13.0, 12.2]), 1.8, FL);
const NeWorld: React.FC = () => {
  const f = useCurrentFrame();
  const land = lerp(f, -4, LAND, 0, 1, Easing.out(Easing.cubic));
  const out = lerp(f, SWAP - 2, SWAP + 9, 0, 1, Easing.in(Easing.quad));
  const inn = (d: number) => popSpring(f, 30, SWAP + d);
  const n = lerp(f, NE.mon - 5, NE.mej + 3, 0, 14.2, Easing.bezier(0.4, 0, 0.6, 1));
  const won = lerp(f, NE.mej, NE.mej + 6, 0, 1);
  return (
    <World3D {...neCam(f)} warm={WARM} cool={COOL} env={0.68} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.62}>
      <Reflect3D y={0} strength={0.24} size={13} color={FLOOR}>
        {() => (
          <>
            {out < 1 ? (
              <group position={[-3.4 * out, NEWS_Y + 0.03 * Math.sin(f / 8) + 0.5 * out, 0.9 - 3.6 * (1 - land)]} rotation={[-0.05, (1 - land) * 7.4 + 0.12 * Math.sin(f / 13) - 1.6 * out, (1 - land) * 0.6 + 0.3 * out]} scale={0.98 * (0.35 + 0.65 * land)}>
                <News3D title="THE NEW YORK TIMES">
                  <group rotation={[0, 0, PI / 2]} position={[0, 0, 0.06]} scale={0.268}>
                    <Rec3D t={f} talk={0.6 + 0.4 * Math.sin(f * 0.8)} secs={2700} />
                  </group>
                </News3D>
              </group>
            ) : null}
            {f >= SWAP - 1 ? (
              <>
                <group position={[-0.72, 0, -0.9]} rotation={[0, 0.12, 0]} scale={0.72 * inn(1)}>
                  <Shop3D title="TÚ">
                    {[-0.62, -0.2, 0.22, 0.64].map((x, i) => (
                      <mesh key={i} position={[x, 0.14, 0.05]}>
                        <sphereGeometry args={[0.15, 22, 16]} />
                        <meshPhysicalMaterial color={["#F6B21C", "#F07A1E", "#F6B21C", "#7CC24A"][i]} roughness={0.5} clearcoat={0.5} />
                      </mesh>
                    ))}
                  </Shop3D>
                </group>
                <group position={[-1.3, 0, 0.75]} rotation={[0, 0.5, 0]} scale={0.74 * inn(3)}>
                  <Human3D
                    t={f}
                    seed={4}
                    who={CAST[2]}
                    pose={mix(mix(idlePose(f), gaspPose(f), lerp(f, NE.mon - 2, NE.mon + 6, 0, 1)), sadPose(f), lerp(f, NE.mej + 1, NE.mej + 9, 0, 1))}
                    mood={f < NE.mon ? "ok" : f < NE.mej + 3 ? "shock" : "sad"}
                    look={[0.3, -0.34 * lerp(f, NE.mon, NE.mej, 0, 1) + 0.3 * lerp(f, NE.mej + 4, NE.mej + 12, 0, 1)]}
                    hat={<Ears3D wob={0.05 * Math.sin(f / 6) + 0.2 * kick(f, NE.mej, 6) * Math.sin(f)} />}
                  />
                </group>
                <group position={[1.2, 0, -0.95]} rotation={[0, -0.3, 0]} scale={0.66}>
                  <Sky3D n={Math.max(0.001, n)} />
                </group>
                <group position={[0.36, 0, 0.8]} rotation={[0, -0.12, 0]} scale={0.8 * inn(5)}>
                  <Boss t={f} bag pose={mix({ ...idlePose(f), hands: [[-0.5, 0.72, 0.18], [0.5, 0.74, 0.16]] }, { hands: [[-0.5, 0.72, 0.18], [0.62, 1.72 + 0.03 * Math.sin(f / 4), 0.05]], squat: 0.04, elbows: [1, -0.4, -0.2] }, lerp(f, NE.mon - 4, NE.mon + 4, 0, 1))} mood={won > 0.4 ? "happy" : "on"} look={[0.24 * lerp(f, NE.mon - 4, NE.mon + 4, 0, 1), -0.12]} />
                </group>
              </>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={LAND} z={0.8} r={2.2} />
      <Ripple at={NE.mej + 2} x={1.16} z={-0.8} r={2.2} color={GOLD_L} />
      <Glow3D color={BLUE} size={6} position={[0.5, 1.4, -2.4]} opacity={0.4 + 0.2 * won} />
    </World3D>
  );
};
const Negocios: React.FC<SceneProps> = ({ dur }) => {
  const a = useShake(LAND, 8, 9);
  const b = useShake(NE.mej + 2, 10, 11);
  const p = projectCam([0, NEWS_Y, 0.9], neCam(LAND));
  const t = projectCam([1.2, 2.5, -0.9], neCam(NE.mej + 2));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <UhdPhoto dir={IMG} name="ciudad" dur={dur} zoom={[1.08, 1.26]} base={[0, 0]} par={[24, -24]} dim={0.1} tint={BLUE} />
      {vignette(0.72)}
      <NeWorld />
      {capShade(0.62)}
      <Embers n={20} seed="ne" size={0.7} speed={1.1} opacity={0.55} palette={EMB} />
      <Shockwave at={LAND} x={p.x} y={p.y} color={BLUE_L} max={760} width={24} />
      <Shockwave at={NE.mej + 2} x={t.x} y={t.y} color={GOLD_L} max={620} width={22} />
      <Sparks at={NE.mej + 2} x={t.x} y={t.y} seed="sk" n={54} speed={34} colors={["#fff", GOLD_L, GOLD, BLUE_L]} />
      <Bar active={3} />
      <Note />
      <Title text="SEGÚN EL NEW YORK TIMES" at={-1} size={93} top={208} out={SWAP - 1} tone="white" shine={NE.yor + 8} />
      <GtaFx name="ia30c-sello" from={LAND - 4} durationInFrames={61} style={{ translate: "36px -112px", scale: "0.86", transformOrigin: "504px 1372px" }} />
      <Title text="«LA IA MONTARÁ NEGOCIOS" at={SWAP + 1} size={93} top={210} tone="white" shine={NE.neg + 2} />
      <Title text="MEJOR QUE NOSOTROS»" at={NE.mej - 4} size={106} top={316} tone="gold" shine={NE.nos + 4} />
      <MidPoll at={NE.mon + 2} question="¿TIENE RAZÓN?" color={BLUE} light={BLUE_L} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. PERDÓN — el móvil recibe sus propias orejas y pide disculpas; después, unas tijeras sacan una frase de la tira de audio
// =====================================================================
const PE = { ped: W("perdon", "pedido"), per: W("perdon", "perdon"), pero: W("perdon", "pero"), ase: W("perdon", "asegura"), sac: W("perdon", "sacado"), con: W("perdon", "contexto"), end: len("perdon", "opinion") };
const TURN = PE.pero - 2; // sale el móvil y entra la tira
const SNIP = [PE.sac - 1, Math.round((PE.sac + PE.con) / 2) + 1]; // los dos tijeretazos
const LIFT = PE.con; // el trozo sale de la tira
const TS = 0.8; // tamaño de la tira
const TY = 0.86;
const peCam = (f: number): Cam => orbit(keys(f, [0, TURN, PE.end + 8], [0.2, -0.03, -0.16], SINE), keys(f, [0, 12, TURN, TURN + 8, LIFT, PE.end + 8], [13.2, 12.2, 12.4, 12.8, 12.2, 11.9]), 1.8, FL);
const PeWorld: React.FC = () => {
  const f = useCurrentFrame();
  const away = lerp(f, TURN, TURN + 9, 0, 1, Easing.in(Easing.quad));
  const tape = lerp(f, TURN + 1, TURN + 11, 0, 1, Easing.out(Easing.cubic));
  const gap = lerp(f, LIFT - 2, LIFT + 7, 0, 1, Easing.out(Easing.back(1.4)));
  const bub = popSpring(f, 30, 5); // pronto: hay que leerlo antes de que entre la tira
  // tijeras: bajan, cortan, suben, se mueven y vuelven a cortar
  const sx = keys(f, [SNIP[0] + 3, SNIP[1] - 4], [TAPE.cut0 * TS, TAPE.cut1 * TS]);
  const sy = keys(f, [TURN + 2, SNIP[0] - 2, SNIP[0] + 1, SNIP[0] + 5, SNIP[1] - 4, SNIP[1], SNIP[1] + 4, SNIP[1] + 14], [4.6, 2.5, 1.92, 2.34, 2.34, 1.92, 2.3, 5.2]);
  const jaw = 0.07 + 0.3 * (1 - Math.max(...SNIP.map((t) => Math.max(0, 1 - Math.abs(f - t - 0.5) / 3.2)))) * (0.75 + 0.25 * Math.sin(f / 2));
  return (
    <World3D {...peCam(f)} warm={WARM} cool={COOL} env={0.68} sunK={1.55} sun={[2.5, 6, 6]} bloom={0.62}>
      <Reflect3D y={0} strength={0.24} size={13} color={FLOOR}>
        {() => (
          <>
            {away < 1 ? (
              <>
                <group position={[-1.04 - 3.2 * away, 0.99, -0.1]} rotation={[-0.04, 0.34, 0.03 * Math.sin(f / 9)]} scale={0.58}>
                  <Rec3D t={f} talk={f < PE.per ? 0.55 : 0.16} secs={2700} label="PERDÓN" accent="#FFB3A8" />
                  <group position={[0, 1.66, 0]} scale={1.75}>
                    <FallEars at={PE.per + 3} from={0.62} />
                  </group>
                </group>
                <group position={[0.74 + 3.4 * away, 1.24 + 0.03 * Math.sin(f / 8), 0.5]} rotation={[0, -0.16 + 0.05 * Math.sin(f / 11), -0.03]} scale={0.49 * bub}>
                  <Block3D lines={["«FUE TONTO", "Y ESTUVO MAL»"]} size={0.44} tail={-1} />
                </group>
              </>
            ) : null}
            {f >= TURN ? (
              <group position={[7 * (1 - tape), TY, 0.55]} rotation={[0, 0.03 * Math.sin(f / 12), 0.012 * Math.sin(f / 7)]} scale={TS}>
                <Tape3D gap={gap} t={f} hot={lerp(f, SNIP[1], LIFT, 0, 1)} />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      {f >= TURN && f < SNIP[1] + 14 ? (
        <group position={[sx, sy, 0.6]} rotation={[0, 0, 0.05 * Math.sin(f / 3)]} scale={0.78}>
          <Scissors3D open={jaw} />
        </group>
      ) : null}
      <Ripple at={PE.per + 3} x={-0.9} r={2} color={RED_L} />
      <Ripple at={LIFT} z={0.6} r={2.8} color={RED_L} />
      <Glow3D color={f < TURN ? BLUE : RED} size={5.6} position={[0, 1.2, -2]} opacity={0.42} />
    </World3D>
  );
};
const Perdon: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(PE.per + 3, 7, 8);
  const b = useShake(SNIP[0] + 1, 5, 8);
  const c = useShake(SNIP[1] + 1, 5, 8);
  const cuts = SNIP.map((t, i) => projectCam([(i ? TAPE.cut1 : TAPE.cut0) * TS, TY, 0.6], peCam(t)));
  const l = projectCam([0, TY + 0.6, 1], peCam(LIFT));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x + c.x}px ${a.y + b.y + c.y}px` }}>
      <UhdPhoto dir={IMG} name="salon" dur={dur} zoom={[1.22, 1.06]} base={[0, 0]} par={[22, -22]} dim={0.16} blur={1} tint={f < TURN ? BLUE : RED} />
      {vignette(0.74)}
      <PeWorld />
      {capShade(0.62)}
      <Embers n={20} seed="pe" size={0.7} speed={1} opacity={0.55} palette={EMB} />
      {cuts.map((q, i) => (
        <React.Fragment key={i}>
          <Shockwave at={SNIP[i] + 1} x={q.x} y={q.y} color={RED_L} max={320} width={14} />
          <Sparks at={SNIP[i] + 1} x={q.x} y={q.y} seed={`sn${i}`} n={28} speed={24} colors={["#fff", RED_L, "#C6CFDF"]} />
        </React.Fragment>
      ))}
      <Shockwave at={LIFT + 1} x={l.x} y={l.y} color={RED_L} max={820} width={26} />
      <Sparks at={LIFT + 1} x={l.x} y={l.y} seed="lf" n={46} speed={30} colors={["#fff", RED_L, RED]} />
      <Bar active={4} />
      <Note />
      <Title text="YA HA PEDIDO PERDÓN" at={-1} size={116} top={214} out={TURN - 1} tone="white" shine={PE.per + 3} />
      {f < TURN - 1 ? (
        <Tag at={PE.per - 1} top={348} size={46}>
          ALEXANDR WANG, EN X
        </Tag>
      ) : null}
      <Title text="PERO DICE QUE ESTÁ" at={TURN + 1} size={108} top={212} tone="white" shine={PE.ase + 8} />
      <Title text="SACADO DE CONTEXTO" at={PE.sac - 3} size={116} top={330} tone="red" shine={PE.con + 5} />
      <MidPoll at={-40} question="¿TIENE RAZÓN?" color={BLUE} light={BLUE_L} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. OPINIÓN — el robot se inclina ante la persona: fuera orejas, y una corona en su sitio
// =====================================================================
const OP = { op: W("opinion", "opinion"), qui: W("opinion", "quien"), ia: W("opinion", "ia"), usa: W("opinion", "usas"), deb: W("opinion", "deberia"), res: W("opinion", "respetarte"), end: len("opinion", "cierre") };
const OFF = OP.usa + 1; // salen volando las orejas
const CROWN = OP.res + 5; // cae la corona
const OS = 0.87; // tamaño de la persona y el robot
const opCam = (f: number): Cam => orbit(keys(f, [0, OFF, CROWN, OP.end + 10], [-0.22, 0.02, 0.06, 0.2], SINE), keys(f, [0, 12, OFF, CROWN, CROWN + 6, OP.end + 10], [13.0, 12.0, 12.2, 12.4, 11.7, 11.4]), 1.75, 1204);
const bow = (t: number, k: number): EuPose => ({ hands: [[lerpN(-0.52, -0.14, k), lerpN(0.74, 0.9, k), lerpN(0.16, 0.5, k)], [lerpN(0.52, 0.62, k), lerpN(0.74, 0.86, k), lerpN(0.16, -0.12, k)]], squat: 0.05 + 0.16 * k + 0.02 * Math.sin(t / 9), lean: 0.82 * k });
const OpWorld: React.FC = () => {
  const f = useCurrentFrame();
  const k = lerp(f, OP.deb - 2, OP.res + 3, 0, 1, Easing.inOut(Easing.cubic));
  const joy = lerp(f, CROWN, CROWN + 7, 0, 1);
  const fall = lerp(f, CROWN - 9, CROWN, 0, 1, Easing.linear);
  const t = f - CROWN;
  return (
    <World3D {...opCam(f)} warm={WARM} cool={COOL} env={0.68} sunK={1.65} sun={[2.5, 6, 6]} bloom={0.68}>
      <Reflect3D y={0} strength={0.24} size={13} color={FLOOR}>
        {() => (
          <>
            <group position={[-0.82, 0, 0.3]} rotation={[0, 0.34, 0]} scale={OS}>
              <Human3D
                t={f}
                seed={6}
                who={CAST[0]}
                pose={mix(mix(idlePose(f), gaspPose(f), lerp(f, OFF, OFF + 5, 0, 1)), joyPose(f, 0.7), joy)}
                mood={f < OFF ? "angry" : f < CROWN ? "shock" : "happy"}
                look={[0.24 * (1 - joy), f < OFF ? 0 : -0.16 * (1 - joy)]}
                hat={
                  <>
                    <FallEars at={-30} off={OFF} />
                    {f >= CROWN - 9 ? (
                      <group position={[0, 1.5 * (1 - fall * fall) - 0.02, 0.02]} rotation={[0.02, f / 60, t >= 0 ? 0.12 * Math.exp(-t / 9) * Math.sin(t / 2) : 0.1]} scale={0.6}>
                        <Crown3D gems={["#0A66FF", "#F0388A"]} glow={0.6} />
                      </group>
                    ) : null}
                  </>
                }
              />
            </group>
            <group position={[0.84, 0, 0.3]} rotation={[0, lerpN(-0.34, -0.72, k), 0]} scale={OS * 0.97}>
              <Boss t={f} pose={bow(f, k)} mood={k > 0.5 ? "happy" : "on"} look={[-0.1, 0.1 * k]} />
            </group>
          </>
        )}
      </Reflect3D>
      <Ripple at={CROWN} x={-0.8} z={0.3} r={2.6} color={GOLD_L} />
      <Glow3D color={joy > 0.3 ? GOLD : BLUE} size={5.8} position={[-0.6, 1.5, -1.9]} opacity={0.42 + 0.3 * joy} />
    </World3D>
  );
};
const Opinion: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(CROWN, 9, 10);
  const o = projectCam([-0.82, 2.1 * OS, 0.3], opCam(OFF));
  const c = projectCam([-0.82, 2.05 * OS, 0.3], opCam(CROWN));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="ciudad" dur={dur} zoom={[1.28, 1.1]} base={[0, 0]} par={[-22, 22]} dim={0.14} blur={1} tint={f < CROWN ? BLUE : GOLD} />
      {vignette(0.7)}
      <OpWorld />
      {capShade(0.6)}
      <Embers n={24} seed="op" size={0.8} speed={1.4} opacity={0.65} palette={["#FFF6D8", GOLD_L, GOLD]} />
      <Sparks at={OFF} x={o.x} y={o.y} seed="of" n={26} speed={22} colors={["#fff", BLUE_L, "#C9B79F"]} />
      <Shockwave at={CROWN} x={c.x} y={c.y} color={GOLD_L} max={860} width={28} />
      <Sparks at={CROWN} x={c.x} y={c.y} seed="cr" n={64} speed={36} colors={["#fff", GOLD_L, GOLD]} />
      <WhiteFlash at={CROWN} peak={0.2} dur={6} />
      <Bar active={5} />
      <Note />
      <Pill at={OP.op - 4} size={42} bg={BLUE} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 198, rotate: "-2deg" }}>
        <svg width={38} height={36} viewBox="0 0 38 36">
          <path d="M 6 3 H 32 a 4 4 0 0 1 4 4 V 22 a 4 4 0 0 1 -4 4 H 18 L 9 34 V 26 H 6 a 4 4 0 0 1 -4 -4 V 7 a 4 4 0 0 1 4 -4 Z" fill="#fff" />
          <path d="M 9 11 H 29 M 9 18 H 23" stroke={BLUE} strokeWidth={3.4} strokeLinecap="round" />
        </svg>
        MI OPINIÓN
      </Pill>
      <Title text="QUIEN HACE TU IA" at={OP.qui - 3} size={130} top={284} tone="white" shine={OP.ia + 4} />
      <Title text="DEBERÍA RESPETARTE" at={OP.deb - 3} size={118} top={414} tone="gold" shine={CROWN + 3} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿tiene razón? Con el SÍ salta quien lleva orejas; con el NO, quien lleva corona
// =====================================================================
const CI = { tie: W("cierre", "tiene"), raz: W("cierre", "razon"), te: W("cierre", "te"), com: W("cierre", "comentarios") };
const TAPS = [CI.raz + 7, CI.raz + 20];
const ciCam = (f: number): Cam => orbit(keys(f, [0, 110], [-0.14, 0.14], SINE), keys(f, [0, 16, 110], [13.6, 12.5, 11.8]), 1.65, 956);
const CiWorld: React.FC = () => {
  const f = useCurrentFrame();
  const yes = lerp(f, TAPS[0], TAPS[0] + 5, 0, 1, Easing.out(Easing.back(1.5))) - lerp(f, TAPS[1] - 3, TAPS[1] + 3, 0, 1);
  const no = lerp(f, TAPS[1], TAPS[1] + 6, 0, 1, Easing.out(Easing.back(1.4)));
  const both = lerp(f, CI.com - 4, CI.com + 8, 0, 1);
  const y = Math.max(0, Math.min(1, yes));
  const n = Math.max(0, Math.min(1, no));
  const foot = (c: string, on: boolean) => (
    <mesh position={[0, 0.07, 0]}>
      <cylinderGeometry args={[0.56, 0.66, 0.14, 48]} />
      <meshPhysicalMaterial color={on ? c : BODY} roughness={0.4} clearcoat={0.8} />
    </mesh>
  );
  return (
    <World3D {...ciCam(f)} warm={WARM} cool={COOL} env={0.66} sunK={1.55} sun={[2, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {() => (
          <>
            <group position={[0, 0.98, -1.35]} rotation={[-0.03, 0.05 * Math.sin(f / 14), 0]} scale={0.56}>
              <Rec3D t={f} talk={0.35} secs={2700} />
            </group>
            <group position={[-1.02, 0, 0.25 + 0.3 * y]}>
              {foot("#1A9A50", yes > 0.4)}
              <group position={[0, 0.14, 0]} rotation={[0, 0.2, 0]} scale={0.68}>
                <Human3D t={f} seed={3} who={CAST[4]} pose={mix(mix(idlePose(f), joyPose(f, 1.1), y), idlePose(f), both)} mood={y > 0.3 ? "happy" : "ok"} look={[0.1 * Math.sin(f / 8), 0]} hat={<Ears3D wob={0.06 * Math.sin(f / 5) + 0.25 * kick(f, TAPS[0], 7) * Math.sin(f * 0.9)} />} />
              </group>
            </group>
            <group position={[1.02, 0, 0.25 + 0.3 * n * (1 - both)]}>
              {foot("#D9361E", no > 0.4 && both < 0.5)}
              <group position={[0, 0.14, 0]} rotation={[0, -0.2, 0]} scale={0.68}>
                <Human3D
                  t={f + 9}
                  seed={5}
                  who={CAST[1]}
                  pose={mix(mix(idlePose(f), joyPose(f, 1.1), n), idlePose(f), both)}
                  mood={n > 0.3 ? "happy" : "ok"}
                  look={[-0.1 * Math.sin(f / 9), 0]}
                  hat={
                    <group position={[0, 0.02, 0.02]} scale={0.6}>
                      <Crown3D gems={["#0A66FF", "#F0388A"]} glow={0.5 + 0.5 * n} />
                    </group>
                  }
                />
              </group>
            </group>
          </>
        )}
      </Reflect3D>
      <Ripple at={TAPS[0] + 2} x={-1.02} r={1.9} color={YES_L} />
      <Ripple at={TAPS[1] + 2} x={1.02} r={1.9} color={RED_L} />
      <Glow3D color={yes > 0.4 ? YES : no > 0.4 ? RED : BLUE} size={5.4} position={[0, 1, -1.9]} opacity={0.45} />
    </World3D>
  );
};
const Cierre: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bx = [294, 786];
  const tapY = 1036;
  const tx = interpolate(f, [TAPS[0] - 9, TAPS[0] - 2, TAPS[0] + 3, TAPS[1] - 3], [bx[0] - 150, bx[0], bx[0], bx[1]], { ...clamp, easing: EASE_MOVE });
  const ty = tapY + 4 + interpolate(f, [TAPS[0] - 9, TAPS[0] - 2], [170, 0], clamp);
  const press = (at: number) => 1 - 0.1 * Math.sin(interpolate(f, [at, at + 7], [0, PI], clamp));
  const B = [
    { t: "SÍ", c: "#1D9C55", l: YES_L },
    { t: "NO", c: "#D9361E", l: "#FF9C7C" },
  ];
  const c = projectCam([-1.02, 1.1, 0.4], ciCam(TAPS[0] + 4));
  const d = projectCam([1.02, 1.1, 0.4], ciCam(TAPS[1] + 4));
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      <UhdPhoto dir={IMG} name="plato" dur={dur} zoom={[1.08, 1.24]} par={[24, -24]} dim={0.1} tint={BLUE} />
      {vignette(0.72)}
      <CiWorld />
      {capShade(0.62)}
      <Embers n={22} seed="ci" size={0.7} speed={0.9} opacity={0.6} palette={EMB} />
      <Shockwave at={TAPS[0] + 2} x={c.x} y={c.y} color={YES_L} max={560} width={20} />
      <Sparks at={TAPS[0] + 2} x={c.x} y={c.y} seed="ci1" n={34} speed={25} colors={["#fff", YES_L, GOLD_L]} />
      <Shockwave at={TAPS[1] + 2} x={d.x} y={d.y} color={RED_L} max={560} width={20} />
      <Sparks at={TAPS[1] + 2} x={d.x} y={d.y} seed="ci2" n={34} speed={25} colors={["#fff", GOLD_L, RED_L]} />
      <Bar active={6} />
      <Note />
      <Title text="¿TIENE RAZÓN?" at={-1} size={176} top={236} tone="gold" shine={CI.raz + 4} />
      {B.map((p, i) => (
        <div key={p.t} style={{ position: "absolute", left: bx[i] - 200, width: 400, top: tapY - 56, height: 112, borderRadius: 28, background: `linear-gradient(180deg, ${p.l}, ${p.c} 45%)`, color: "#fff", border: "4px solid rgba(255,255,255,0.65)", fontFamily: FONT_HEAD, fontSize: 84, lineHeight: "102px", textAlign: "center", textShadow: "0 5px 0 rgba(0,0,0,0.35)", boxShadow: `0 10px 0 ${C.ink}, 0 0 40px ${p.c}aa`, scale: String(popSpring(f, fps, 2 + i * 3) * press(TAPS[i])) }}>
          {p.t}
        </div>
      ))}
      {TAPS.map((t, i) => (
        <React.Fragment key={t}>
          <Shockwave at={t} x={bx[i]} y={tapY} color={B[i].l} max={300} width={16} />
          <Sparks at={t} x={bx[i]} y={tapY} seed={`tp${i}`} n={20} speed={20} dur={16} colors={["#fff", B[i].l]} />
        </React.Fragment>
      ))}
      {f >= TAPS[0] - 9 && f < TAPS[1] + 18 ? <Tap x={tx} y={ty} down={TAPS.some((t) => f >= t - 2 && f < t + 4)} opacity={interpolate(f, [TAPS[1] + 8, TAPS[1] + 18], [1, 0], clamp)} /> : null}
      {f >= TAPS[1] + 4 ? <Glint at={TAPS[1] + 8} /> : null}
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const t0 = CI.com - 4 + k * 6;
        const p = lerp(f, t0, t0 + 46, 0, 1, Easing.bezier(0.2, 0.6, 0.4, 1));
        if (f < t0) return null;
        const x = [120, 960, 540, 850, 210, 640][k];
        return (
          <div key={k} style={{ position: "absolute", left: x - 80, top: 1040 - p * 560, opacity: Math.min(1, (1 - p) * 2.4), rotate: `${Math.sin(f / 6 + k) * 10}deg`, scale: String(0.55 + 0.45 * Math.min(1, p * 5)) }}>
            <CommentBubble w={160} color={BLUE} />
          </div>
        );
      })}
      <Tag at={CI.te - 2} top={1128} size={80}>
        TE LEO EN COMENTARIOS
      </Tag>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1246, textAlign: "center", whiteSpace: "nowrap", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 22, lineHeight: 1.3, color: "#fff", opacity: lerp(f, 6, 16, 0, 0.85), textShadow: "0 2px 6px #000" }}>
        Fuentes: The New York Times · CNN · Bloomberg · Fortune · OCU
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada 1080×1920; zona clave y 240-1680)
// =====================================================================
const ThumbWorld: React.FC = () => (
  <World3D {...orbit(-0.12, 11.2, 1.75, 1100, 0)} warm={WARM} cool={COOL} env={0.74} sunK={1.8} sun={[2.5, 6, 6]} bloom={0.66}>
    <Reflect3D y={0} strength={0.26} size={12} color={FLOOR}>
      {() => (
        <>
          <group position={[0.82, 1.24, -0.9]} rotation={[-0.03, -0.24, 0.05]} scale={0.76}>
            <Rec3D t={14} talk={0.95} secs={2700} />
          </group>
          <group position={[-0.62, 0, 0.55]} rotation={[0, 0.22, 0]} scale={0.97}>
            <Human3D t={20} who={CAST[0]} pose={gaspPose(4)} mood="shock" look={[0.12, -0.04]} hat={<Ears3D wob={0.04} />} />
          </group>
          <group position={[0.92, 0.46, 1.0]} rotation={[0, -0.24, 0]}>
            <BrandLogo3D slug="meta" size={1.12} depth={0.22} metal={0.15} rough={0.3} glow={0.35} />
          </group>
        </>
      )}
    </Reflect3D>
    <Glow3D color={BLUE} size={6} position={[0.4, 1.4, -2.2]} opacity={0.75} />
    <Glow3D color={RED} size={4} position={[-1, 1.6, -1.9]} opacity={0.35} />
  </World3D>
);
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <UhdPhoto dir={IMG} name="salon" dur={1} zoom={[1.1, 1.1]} par={[0, 0]} dim={0} tint={BLUE} />
    {vignette(0.5)}
    <ThumbWorld />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,8,24,0) 54%, rgba(3,8,24,0.9) 65%, rgba(3,8,24,0.985) 100%)" }} />
    <div style={{ position: "absolute", left: 80, top: 244, display: "flex" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1130, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <MetalText text="«LOS HUMANOS SON" size={130} top="#FFFFFF" mid="#EAF3FF" bot="#A9BEDF" shineAt={-100} glow="rgba(31,95,240,0.8)" />
      <div style={{ marginTop: 16 }}>
        <MetalText text="MUY ESTÚPIDOS»" size={154} top="#FFF1EF" mid="#FF9C93" bot="#F0302B" shineAt={-100} glow={RED} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1512, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 80, lineHeight: 1.14, color: "#fff", background: `linear-gradient(180deg, #4C93FF, ${BLUE} 55%, #0647BE)`, padding: "0 32px 5px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${BLUE}88`, whiteSpace: "nowrap" }}>EL JEFE DE IA DE META</div>
    </div>
    <AiImageNote top={1700} text="FONDO GENERADO CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "util", firstSeg: "util", C: Util, Enter: gridIn, overlap: TEAR, sfx: null },
  { key: "negocios", firstSeg: "negocios", C: Negocios, Enter: audioIn, overlap: TEAR, sfx: null },
  { key: "perdon", firstSeg: "perdon", C: Perdon, Enter: cutIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: audioBack, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: cutBack, overlap: TEAR, sfx: null },
];

const CUTS: [string, string, number][] = [
  ["util", TRANS_SFX.grid, 0.4],
  ["negocios", TRANS_SFX.audio, 0.44],
  ["perdon", TRANS_SFX.cut, 0.5],
  ["opinion", TRANS_SFX.audio, 0.42],
  ["cierre", TRANS_SFX.cut, 0.5],
];
export const SfxCues: React.FC = () => {
  const g = (id: string, f: number) => (id === "hook" ? 0 : sceneF(id)) + f;
  const cue = (id: string, f: number, src: string, volume: number) => <Sfx key={`${id}-${f}-${src}`} at={g(id, f)} src={src} volume={volume} />;
  return (
    <>
      {CUTS.map(([id, src, v]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={v} />
      ))}
      {/* cortes: la cuadrícula salta casilla a casilla y las tijeras silban */}
      {[2, 5].map((k) => cue("util", k, "pop", 0.3))}
      {["perdon", "cierre"].map((id) => cue(id, 4, "whoosh", 0.36))}
      {cue("negocios", 6, "whoosh", 0.3)}
      {/* gancho: las cuatro orejas y el logo */}
      {cue("hook", 0, "bars", 0.4)}
      {cue("hook", 0, "boom", 0.34)}
      {ROW.slice(0, 3).map((p) => cue("hook", p.at, "pop", 0.46))}
      {cue("hook", HIT, "impact", 0.5)}
      {cue("hook", HIT, "stamp", 0.4)}
      {cue("hook", HK.jefe - 2, "riser", 0.24)}
      {cue("hook", HK.meta + 1, "impact", 0.44)}
      {cue("hook", HK.meta + 2, "shimmer", 0.32)}
      {/* útil: se las traga, media vuelta y tres toques */}
      {[UT.ent, UT.pub, UT.pu2 + 4].map((t) => cue("util", t, "whoosh_down", 0.24))}
      {cue("util", UT.pub - 4, "stamp", 0.3)}
      {cue("util", UT.lo - 1, "pop", 0.32)}
      {cue("util", BACK, "shimmer", 0.34)}
      {cue("util", UT.neg, "impact", 0.46)}
      {cue("util", UT.neg, "boom", 0.34)}
      {cue("util", PHONE + 1, "whoosh", 0.34)}
      {STEPS.map((t) => cue("util", t, "pop", 0.38))}
      {cue("util", STEPS[2] + 4, "ding", 0.36)}
      {/* negocios: periódico, plantas del rascacielos y golpe */}
      {cue("negocios", LAND, "impact", 0.3)}
      {cue("negocios", LAND + 9, "stamp", 0.44)}
      {cue("negocios", SWAP, "flutter", 0.34)}
      {cue("negocios", SWAP + 4, "pop", 0.3)}
      {[0, 1, 2, 3, 4].map((i) => cue("negocios", Math.round(lerpN(NE.mon - 2, NE.mej, i / 4)), "tick", 0.36))}
      {cue("negocios", NE.mon - 3, "riser", 0.22)}
      {cue("negocios", NE.mej + 2, "impact", 0.42)}
      {cue("negocios", NE.mej + 4, "cash", 0.34)}
      {/* perdón: orejas al móvil y dos tijeretazos */}
      {cue("perdon", PE.per + 3, "pop", 0.44)}
      {cue("perdon", TURN + 2, "whoosh", 0.32)}
      {SNIP.map((t) => cue("perdon", t, "snap", 0.52))}
      {cue("perdon", LIFT + 1, "impact", 0.38)}
      {/* opinión */}
      {cue("opinion", OP.op - 3, "pop", 0.28)}
      {cue("opinion", OFF, "whoosh", 0.36)}
      {cue("opinion", OP.deb, "whoosh_down", 0.24)}
      {cue("opinion", CROWN, "crown", 0.46)}
      {cue("opinion", CROWN, "impact", 0.32)}
      {/* cierre */}
      {cue("cierre", CI.raz, "stamp", 0.34)}
      {TAPS.map((t) => cue("cierre", t, "pop", 0.42))}
      {cue("cierre", TAPS[0] + 3, "ding", 0.34)}
      {cue("cierre", TAPS[1] + 3, "crown", 0.3)}
      {cue("cierre", CI.te - 2, "impact", 0.32)}
      {cue("cierre", CI.com, "pop", 0.4)}
    </>
  );
};
