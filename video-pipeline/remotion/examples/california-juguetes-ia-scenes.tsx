/**
 * ESCENAS — California prohíbe desde hoy los juguetes con chatbot de IA (1 ene 2027).
 * Estructura «retención» (README → Guion): 0-4 s noticia con el titular entero desde el fotograma 0 · 4-12 s «Lo útil» · la prueba y la industria con la
 * pregunta SÍ/NO en pantalla a mitad (MidPoll) · «Mi opinión» · pregunta final. «Te lo cuento en menos de 1 minuto» va escrito, no dicho.
 * Mundo propio: una juguetería de noche con un panda de peluche que habla. Kit 3D nuevo: peluche3d.tsx (peluches con pelo y altavoz, taco de cuchillos, señal de
 * prohibido, silueta de California, micrófono, cámara, diez pistas, cinta y escáner) y un corte nuevo en transitions.tsx: «zip» (cremallera), con «wrap» (papel de regalo).
 * Las diez pistas salen tapadas: no se enseña ninguna. Fotos UHD generadas con IA en local (./img.sh). Música a medida: tts/score.py.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { CommentBubble } from "./art";
import { Toggle3D } from "./agents3d";
import { Chat3D } from "./blocks3d";
import { CAST, Human3D } from "./burro3d";
import { useShake } from "./components";
import { EuPose, Flag3D, idlePose } from "./europa3d";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, msToF, popSpring, seg, wordF } from "./lib";
import { Magnifier3D } from "./limit3d";
import { Glow3D, V3 } from "./models3d";
import { FixedLine, GtaFx, HookBadge, MidPoll, NewsBar, SceneDef, SceneProps } from "./news";
import { Arms, Ban3D, Belt3D, Cali3D, Cam3D, Gate3D, Knife3D, KnifeBlock3D, Mic3D, Plush3D, REST, Ten3D } from "./peluche3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { Cam, projectCam, Reflect3D, Text3D, World3D } from "./print3d";
import { Barrier3D, BrandLogo3D, Confetti3D, Crown3D, Gift3D, Pedestal3D } from "./props3d";
import { makeEnter, TRANS_SFX } from "./transitions";

const IMG = "2027-01-01-ia"; // ./img.sh stories/2027-01-01-ia (jugueteria, salon, cocina, fabrica)
const PI = Math.PI;

// ---------- colores ----------
const BLUE = "#1F7BFF";
const BLUE_L = "#8FC4FF";
const BLUE_XL = "#E1F0FF";
const RED = "#F02A3C";
const RED_L = "#FFB0A8";
const GOLD = "#F7B733";
const GOLD_L = "#FFE08A";
const YES = "#2ECC71";
const YES_L = "#9CF0BD";
const NIGHT = "#030818";
const FLOOR = "#040A1C";
const WARM = "#FFE2B4";
const COOL = "#7FA6FF";
const EMB: [string, string, string] = ["#F2F8FF", "#A9D2FF", "#4D9BFF"]; // chispas azules

// ---------- tiempos (fotogramas dentro de cada escena) ----------
const st = (id: string) => (id === "hook" ? 0 : seg(id).startMs - 160);
const W = (id: string, q: string, n = 0) => wordF(id, q, st(id), n);
const len = (a: string, b: string) => msToF(st(b)) - msToF(st(a));

const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={6} label="NOTICIA IA" date="1 ENE" />;

// ---------- transiciones ----------
const Open = makeEnter("zip", 1, "#2653C7", "#BFD8FF", -6);
const giftIn = makeEnter("wrap", 1, "#C4203C", GOLD_L);
const zipIn = makeEnter("zip", 1, "#A81E2E", "#FFD0C6");
const tapeIn = makeEnter("tape", 1, "#F5B81C", "#FFF3C4");
const zipUp = makeEnter("zip", -1, "#2653C7", "#BFD8FF");
const giftBack = makeEnter("wrap", -1, "#1D5FD0", GOLD_L);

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
type Tone = "blue" | "gold" | "red" | "white" | "green";
const TONES: Record<Tone, [string, string, string, string]> = {
  blue: ["#F2F9FF", BLUE_L, "#1F7BFF", BLUE],
  gold: ["#FFFBEA", GOLD_L, "#E08A1E", GOLD],
  red: ["#FFF1EF", "#FF9C93", "#F0302B", RED],
  white: ["#FFFFFF", "#EAF3FF", "#A9BEDF", "rgba(31,123,255,0.7)"],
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

// ---------- poses ----------
const joyPose = (t: number, k = 1): EuPose => ({ hands: [[-0.6, 1.82 + 0.05 * Math.sin(t / 3), 0.1], [0.6, 1.82 + 0.05 * Math.sin(t / 3 + 0.8), 0.1]], squat: 0.04, hop: 0.12 * k * Math.abs(Math.sin(t / 4.2)), elbows: [1, -0.3, -0.2] });
const mix = (a: EuPose, b: EuPose, k0: number): EuPose => {
  const k = Math.max(0, Math.min(1, k0));
  const l = (p: V3, q: V3): V3 => [lerpN(p[0], q[0], k), lerpN(p[1], q[1], k), lerpN(p[2], q[2], k)];
  return { hands: [l(a.hands[0], b.hands[0]), l(a.hands[1], b.hands[1])], squat: lerpN(a.squat ?? 0, b.squat ?? 0, k), lean: lerpN(a.lean ?? 0, b.lean ?? 0, k), hop: lerpN(a.hop ?? 0, b.hop ?? 0, k), elbows: k < 0.5 ? a.elbows : b.elbows };
};
/** Letrero del nombre bajo un robot (2D, encima del mundo). */
const NameTag: React.FC<{ x: number; y: number; at: number; text: string; bg: string; color?: string; size?: number }> = ({ x, y, at, text, bg, color = "#fff", size = 44 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x - 260, width: 520, top: y, display: "flex", justifyContent: "center", scale: String(popSpring(f, fps, at)) }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: size, lineHeight: 1.18, color, background: bg, padding: "0 22px 3px", borderRadius: 12, whiteSpace: "nowrap", boxShadow: `0 7px 0 ${C.ink}, 0 0 26px rgba(0,0,0,0.5)` }}>{text}</div>
    </div>
  );
};

// =====================================================================
// 1. GANCHO — el panda con IA habla de cuchillos, cae California y la señal de prohibido lo apaga
// =====================================================================
const HK = { ia: W("hook", "ia"), exp: W("hook", "explico"), don: W("hook", "donde"), cuc: W("hook", "cuchillos"), des: W("hook", "desde"), hoy: W("hook", "hoy"), pro: W("hook", "prohibido"), cal: W("hook", "california"), end: len("hook", "util") };
const KNIV = HK.cuc - 3; // saltan los cuchillos
const LAND = HK.hoy + 2; // cae California
const BANG = Math.max(HK.pro + 2, LAND + 6); // cae la señal
const PX = -0.68;
const hookCam = (f: number): Cam => orbit(keys(f, [0, HK.cuc, BANG, HK.end + 8], [-0.17, 0.05, 0.02, -0.1], SINE), keys(f, [0, 10, HK.exp, KNIV, KNIV + 6, BANG - 2, BANG + 5, HK.end + 8], [12.6, 11.8, 11.5, 11.4, 10.9, 11.2, 10.8, 10.6]), 1.7, 1204);
const HookWorld: React.FC = () => {
  const f = useCurrentFrame();
  const red = f >= KNIV - 1;
  const dead = lerp(f, BANG, BANG + 6, 0, 1);
  const talk = lerp(f, HK.exp - 3, HK.exp + 3, 0.25, 1) * (1 - dead);
  const out = lerp(f, HK.des - 3, HK.des + 8, 0, 1, Easing.in(Easing.cubic));
  const cali = lerp(f, LAND - 7, LAND, 0, 1, Easing.in(Easing.quad));
  const ban = lerp(f, BANG - 6, BANG, 0, 1, Easing.in(Easing.quad));
  const aimArm = lerp(f, HK.don - 4, HK.don + 4, 0, 1) * (1 - lerp(f, HK.des, HK.des + 6, 0, 1));
  const bub = popSpring(f, 30, HK.exp - 2) * (1 - lerp(f, KNIV - 2, KNIV + 2, 0, 1));
  const arms: Arms = [[0.35 + 0.25 * talk * Math.max(0, Math.sin(f / 4)), -0.5], [lerpN(0.35, 1.5, aimArm), lerpN(-0.5, -0.35, aimArm)]];
  return (
    <World3D {...hookCam(f)} warm={WARM} cool={COOL} env={0.66} sunK={1.5} sun={[2.5, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={13} color={FLOOR}>
        {() => (
          <>
            <group position={[PX, 0.03 * kick(f, HK.ia, 6), 0.1]} rotation={[0, 0.16 + 0.05 * Math.sin(f / 15), 0]} scale={0.99 * (1 + 0.05 * kick(f, HK.ia, 6))}>
              <Plush3D t={f} eyes={(0.85 + 0.5 * kick(f, HK.ia, 7)) * (1 - dead)} eye={red ? "#FF2A1E" : "#38B6FF"} talk={talk} bad={lerp(f, KNIV - 1, KNIV + 3, 0, 1) * (1 - dead)} arms={arms} look={[0.34 * aimArm - 0.08, 0.22 * dead]} />
            </group>
            {out < 1 ? (
              <group position={[1.06 + 2.6 * out, 0, 0.35]} rotation={[0, -0.24, -0.1 * out]} scale={1.02}>
                <KnifeBlock3D out={[0, 1, 2, 3, 4].map((i) => lerp(f, KNIV + i * 2, KNIV + i * 2 + 7, 0, 1, Easing.out(Easing.back(2.2))))} glow={0.25 + 0.9 * kick(f, KNIV + 6, 9)} />
              </group>
            ) : null}
            {cali > 0 ? (
              <group position={[1.02, lerpN(4.8, 1.06, cali), -0.1]} rotation={[0, -0.2 + 0.12 * Math.sin(f / 14), 0.05 * kick(f, LAND, 7) * Math.sin(f)]} scale={[0.86, 0.86 * (1 - 0.12 * kick(f, LAND, 4)), 0.86]}>
                <Cali3D on={0.35 + 0.9 * kick(f, LAND, 8) + 0.5 * kick(f, HK.cal, 8)} />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      {bub > 0.01 ? (
        <group position={[0.84, 1.86 + 0.03 * Math.sin(f / 6), 0.5]} rotation={[0, -0.12, 0.03 * Math.sin(f / 7)]} scale={0.66 * bub}>
          <Chat3D color={BLUE} dots={BLUE} />
          <group position={[-0.16, 0, 0.26]} rotation={[0, 0, -PI / 2 + 0.16]} scale={0.96}>
            <Knife3D glow={0.9} />
          </group>
        </group>
      ) : null}
      {ban > 0 ? (
        <group position={[PX + 0.03, 0.98, 1.3]} rotation={[0, 0.06 * Math.sin(f / 13), 0.9 * (1 - ban)]} scale={lerpN(3.2, 0.87, ban)}>
          <Ban3D glow={0.2 + 1.1 * kick(f, BANG, 9)} />
        </group>
      ) : null}
      <Ripple at={KNIV} x={1.06} z={0.3} r={1.8} color={RED_L} />
      <Ripple at={LAND} x={1} r={2.2} color={GOLD_L} />
      <Ripple at={BANG} x={PX} z={0.4} r={2.8} color={RED_L} />
      <Glow3D color={red ? RED : BLUE} size={5.2} position={[PX, 1.3, -1.9]} opacity={0.5} />
      <Glow3D color={GOLD} size={4.6} position={[1.1, 1.3, -1.9]} opacity={0.45 * cali + 0.1} />
    </World3D>
  );
};
const Hook: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(BANG, 12, 13);
  const b = useShake(LAND, 7, 8);
  const k = projectCam([1.06, 1.5, 0.4], hookCam(KNIV));
  const l = projectCam([1.02, 0.3, 0], hookCam(LAND));
  const p = projectCam([PX, 0.98, 1.3], hookCam(BANG));
  const n = projectCam([1.02, 0.02, 0.1], hookCam(f));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <Open>
        <AbsoluteFill style={{ background: NIGHT }}>
          <UhdPhoto dir={IMG} name="jugueteria" dur={dur} zoom={[1.24, 1.08]} base={[0, 0]} par={[-22, 24]} dim={0.06} tint={f < BANG ? BLUE : RED} />
          {vignette(0.74)}
          <HookWorld />
          {capShade(0.6)}
          <Embers n={20} seed="hk" size={0.7} speed={1.1} opacity={0.6} palette={EMB} />
        </AbsoluteFill>
      </Open>
      <Sparks at={KNIV + 3} x={k.x} y={k.y} seed="kn" n={34} speed={24} colors={["#fff", "#DCEBFF", RED_L]} />
      <Shockwave at={LAND} x={l.x} y={l.y} color={GOLD_L} max={560} width={20} />
      {f >= BANG - 5 && f < BANG + 5 ? <SpeedLines cx={p.x} cy={p.y} opacity={0.55} /> : null}
      <Shockwave at={BANG} x={p.x} y={p.y} color={RED_L} max={880} width={28} />
      <Sparks at={BANG} x={p.x} y={p.y} seed="bn" n={54} speed={34} colors={["#fff", RED_L, RED]} />
      <WhiteFlash at={BANG} peak={0.22} dur={6} />
      <HookBadge label="ÚLTIMA HORA" date="1 ENE 2027" />
      <Note top={106} />
      <Title text="UN JUGUETE CON IA EXPLICÓ" at={-16} size={91} top={200} tone="white" shine={3} />
      <Title text="DÓNDE HAY CUCHILLOS" at={-16} size={114} top={302} tone="red" shine={KNIV} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 444, display: "flex", justifyContent: "center", scale: String(1 + 0.07 * kick(f, LAND, 7) + 0.1 * kick(f, BANG, 7)) }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 56, lineHeight: 1.18, color: "#fff", background: `linear-gradient(180deg, #4C93FF, ${BLUE} 55%, #0647BE)`, padding: "1px 26px 6px", borderRadius: 14, rotate: "-1.5deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 46px ${BLUE}99`, whiteSpace: "nowrap" }}>
          PROHIBIDO DESDE HOY EN CALIFORNIA
        </div>
      </div>
      <NameTag x={n.x} y={n.y - 44} at={LAND + 1} text="CALIFORNIA" bg={`linear-gradient(180deg, ${GOLD_L}, ${GOLD})`} color="#2B1700" size={46} />
      {f >= BANG + 7 ? (
        <Pill at={BANG + 7} size={31} style={{ position: "absolute", left: 0, right: 0, top: 544 }}>
          Solo los que llevan chatbot · 4 años
        </Pill>
      ) : null}
      <FixedLine />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LO ÚTIL — un regalo de Reyes se abre: micrófono, cámara e interruptor; en España siguen permitidos
// =====================================================================
const UT = { ant: W("util", "antes"), rey: W("util", "reyes"), mir: W("util", "mira"), jug: W("util", "juguete"), mic: W("util", "microfono"), cam: W("util", "camara"), se: W("util", "se"), apa: W("util", "apagan"), esp: W("util", "espana"), sig: W("util", "siguen"), per: W("util", "permitidos"), end: len("util", "prueba") };
const OFF = UT.apa + 2; // los interruptores se apagan
const FX1 = 7; // misión de Reyes (efecto GTA)
const utCam = (f: number): Cam => orbit(keys(f, [0, UT.mic, OFF, UT.end + 8], [0.2, -0.05, 0.04, -0.14], SINE), keys(f, [0, 12, UT.mir, UT.mic, OFF, OFF + 6, UT.end + 8], [13.0, 12.1, 11.9, 11.7, 11.9, 11.5, 11.3]), 1.95, 1204);
const SX = 1.24;
const UtWorld: React.FC = () => {
  const f = useCurrentFrame();
  const open = lerp(f, UT.mir - 7, UT.mir + 2, 0, 1);
  const box = 1 - lerp(f, UT.mir + 2, UT.mir + 9, 0, 1, Easing.in(Easing.quad));
  const bear = popSpring(f, 30, UT.mir + 1);
  const off = lerp(f, OFF, OFF + 5, 0, 1);
  const side = lerp(f, UT.esp - 6, UT.esp + 4, 0, 1, Easing.in(Easing.quad));
  const fl = lerp(f, UT.esp - 4, UT.esp + 8, 0, 1, Easing.out(Easing.back(1.3)));
  const cr = 1 - lerp(f, UT.mir - 2, UT.mir + 5, 0, 1);
  const joy = lerp(f, UT.esp, UT.esp + 8, 0, 1);
  const mx = keys(f, [UT.jug - 9, UT.jug, UT.mic - 3, UT.mic + 3, UT.cam - 2, UT.cam + 3, UT.cam + 12], [2.9, 0.12, -SX, -SX, SX, SX, 3.2]);
  const my = keys(f, [UT.jug - 9, UT.jug, UT.mic - 3, UT.cam - 2, UT.cam + 12], [1.7, 1.0, 1.58, 1.58, 1.9]);
  const wob = 0.05 * Math.sin(f * 0.9) * (1 - open) * (f > UT.rey ? 1.4 : 0.6);
  return (
    <World3D {...utCam(f)} warm={WARM} cool={COOL} env={0.68} sunK={1.55} sun={[2.5, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={13} color={FLOOR}>
        {() => (
          <>
            {box > 0.01 ? (
              <group rotation={[0, 0.5 + 0.1 * Math.sin(f / 9), wob]} scale={0.86 * box}>
                <Gift3D open={open} color="#C4203C" ribbon="#FFD66B" />
              </group>
            ) : null}
            {cr > 0.01
              ? [-1, 0, 1].map((i) => (
                  <group key={i} position={[i * 1.18 * (1 + 0.5 * (1 - cr)), (i === 0 ? 1.72 : 0.72) + 0.07 * Math.sin(f / 7 + i * 1.7) + 0.9 * (1 - cr), i === 0 ? 0 : 0.5]} rotation={[0.16, f / 26 + i, 0]} scale={0.56 * cr * popSpring(f, 30, 1 + (i + 1) * 3)}>
                    <Crown3D gems={[["#2ECC71", "#FF4D5E"], ["#FF4D5E", "#38B6FF"], ["#38B6FF", "#B36BFF"]][i + 1]} glow={0.5} />
                  </group>
                ))
              : null}
            {bear > 0.01 ? (
              <group position={[0, 0.05 * joy * Math.abs(Math.sin(f / 4)), 0.1]} rotation={[0, 0.1 * Math.sin(f / 16), 0]} scale={0.94 * bear}>
                <Plush3D
                  t={f}
                  kind="oso"
                  seed={2}
                  eyes={1 - off}
                  talk={0.7 * (1 - off) * lerp(f, UT.jug, UT.jug + 5, 0, 1)}
                  arms={[[lerpN(0.35, 2.3 + 0.2 * Math.sin(f / 3), joy), -0.5 * (1 - joy)], [lerpN(0.35, 2.3 + 0.2 * Math.sin(f / 3 + 1), joy), -0.5 * (1 - joy)]]}
                  look={[f < UT.mic - 4 || off > 0 ? 0 : f < UT.cam - 4 ? -0.3 : 0.3, 0.16 * off * (1 - joy)]}
                  hat={
                    <group position={[0, -0.06, 0]} rotation={[-0.06, f / 40, 0]} scale={0.5 * popSpring(f, 30, UT.mir + 6)}>
                      <Crown3D gems={["#FF4D5E", "#38B6FF"]} glow={0.4} />
                    </group>
                  }
                />
              </group>
            ) : null}
            {side < 1
              ? [-1, 1].map((d, i) => (
                  <group key={d} position={[d * (SX + 2.6 * side), 0, 0.5]} rotation={[0, -d * 0.16, 0]}>
                    <group position={[0, 1.5 + 0.03 * Math.sin(f / 8 + i), 0]} scale={1.46 * popSpring(f, 30, (i ? UT.cam : UT.mic) - 3) * (1 + 0.1 * kick(f, OFF, 5))}>
                      {i ? <Cam3D on={1 - off} /> : <Mic3D on={1 - off} />}
                    </group>
                    <group position={[0, 0.5, 0.15]} scale={0.325 * popSpring(f, 30, UT.cam + 5 + i * 3) * (1 + 0.14 * kick(f, OFF + i * 2, 5))}>
                      <Toggle3D p={lerp(f, OFF + i * 2, OFF + i * 2 + 4, 0, 1)} />
                    </group>
                  </group>
                ))
              : null}
            {fl > 0
              ? [-1, 1].map((d) => (
                  <group key={d} position={[d * lerpN(3.8, 0.5, fl), 0, -0.8]}>
                    <Flag3D kind="es" w={1.35} pole={2.28} left={d < 0} seed={d} />
                  </group>
                ))
              : null}
          </>
        )}
      </Reflect3D>
      {f > UT.jug - 9 && f < UT.cam + 12 ? (
        <group position={[mx, my, 1.35]} rotation={[0, 0, -0.5]} scale={0.84}>
          <Magnifier3D />
        </group>
      ) : null}
      <Confetti3D at={UT.mir} n={46} origin={[0, 1.1, 0.3]} colors={["#FFD66B", "#FF4D5E", "#38B6FF", "#FFFFFF"]} seed="ut" power={0.8} />
      <Confetti3D at={UT.per - 1} n={40} origin={[0, 1.7, 0.2]} colors={["#F7C61E", "#D9202E", "#FFFFFF"]} seed="es" power={0.8} />
      <Ripple at={UT.mir + 1} r={2.4} color={GOLD_L} />
      <Ripple at={OFF} r={2.8} color={RED_L} />
      <Glow3D color={joy > 0.5 ? GOLD : BLUE} size={5.6} position={[0, 1.4, -2]} opacity={0.5} />
    </World3D>
  );
};
const Util: React.FC<SceneProps> = ({ dur }) => {
  const a = useShake(OFF, 8, 10);
  const m = projectCam([-SX, 1.5, 0.5], utCam(UT.mic));
  const c = projectCam([SX, 1.5, 0.5], utCam(UT.cam));
  const t = [-1, 1].map((d) => projectCam([d * SX, 0.5, 0.65], utCam(OFF)));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="salon" dur={dur} zoom={[1.06, 1.24]} base={[0, 0]} par={[-26, 26]} dim={0.08} tint={BLUE} />
      {vignette(0.72)}
      <UtWorld />
      {capShade(0.62)}
      <Embers n={22} seed="ut" size={0.8} speed={1.2} opacity={0.6} palette={EMB} />
      <Shockwave at={UT.mic - 1} x={m.x} y={m.y} color={BLUE_L} max={340} width={16} />
      <Shockwave at={UT.cam - 1} x={c.x} y={c.y} color={BLUE_L} max={340} width={16} />
      {t.map((q, i) => (
        <Sparks key={i} at={OFF + i * 2} x={q.x} y={q.y} seed={`tg${i}`} n={22} speed={20} colors={["#fff", RED_L, RED]} />
      ))}
      <Bar active={2} />
      <Note />
      <Pill at={-4} size={44} bg={BLUE} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 184, rotate: "-2deg" }}>
        📌 LO ÚTIL
      </Pill>
      <GtaFx name="ia01-mision" from={FX1} durationInFrames={Math.max(30, UT.mic - 3 - FX1)} style={{ translate: "0px -102px" }} />
      <Title text="¿LLEVA MICRÓFONO" at={UT.mic - 3} size={124} top={270} out={UT.se - 3} tone="white" shine={UT.mic + 4} />
      <Title text="O CÁMARA?" at={UT.cam - 3} size={140} top={392} out={UT.se - 3} tone="gold" shine={UT.cam + 4} />
      <Title text="¿SE PUEDEN" at={UT.se - 1} size={112} top={276} out={UT.esp - 4} tone="white" shine={UT.apa} />
      <Title text="APAGAR?" at={UT.apa - 3} size={156} top={384} out={UT.esp - 4} tone="red" shine={OFF + 3} />
      <Title text="EN ESPAÑA" at={UT.esp - 2} size={124} top={270} tone="white" shine={UT.esp + 6} />
      <Title text="SIGUEN PERMITIDOS" at={UT.sig - 2} size={118} top={394} tone="gold" shine={UT.per + 4} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. LA PRUEBA — el panda da diez pistas (tapadas) y Amazon y Walmart lo retiran
// =====================================================================
const PR = { pru: W("prueba", "prueba"), pan: W("prueba", "panda"), dio: W("prueba", "dio"), die: W("prueba", "diez"), pis: W("prueba", "pistas"), par: W("prueba", "para"), cuc: W("prueba", "cuchillos"), ama: W("prueba", "amazon"), wal: W("prueba", "walmart"), ret: W("prueba", "retirado"), end: len("prueba", "industria") };
const SWAP = PR.ama - 5; // se va la pantalla de pistas y entran las tiendas
const GONE = PR.ret + 1; // se llevan el panda
const FX2 = PR.ama - 2; // ficha con el sello «Retirado» (efecto GTA): el sello golpea 17 fotogramas después, con «Walmart»
const prCam = (f: number): Cam => orbit(keys(f, [0, PR.cuc, SWAP, PR.end + 8], [-0.2, 0.04, 0.0, 0.14], SINE), keys(f, [0, 12, PR.die, PR.cuc, SWAP, PR.end + 8], [13.4, 12.5, 12.1, 11.9, 12.2, 11.7]), 1.95, 1112);
const count = (f: number) => lerp(f, PR.dio, Math.max(PR.pis + 7, PR.dio + 16), 0, 10, Easing.linear);
const PrWorld: React.FC = () => {
  const f = useCurrentFrame();
  const white = useMemo(() => new THREE.MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false }), []);
  const n = count(f);
  const swap = lerp(f, SWAP, SWAP + 9, 0, 1, Easing.in(Easing.quad));
  const gone = lerp(f, GONE, GONE + 11, 0, 1, Easing.in(Easing.cubic));
  const talk = lerp(f, PR.dio - 3, PR.dio + 2, 0.2, 1) * (1 - lerp(f, PR.ama - 2, PR.ama + 4, 0, 1));
  const point = lerp(f, PR.dio - 3, PR.dio + 4, 0, 1) * (1 - swap);
  const tap = 0.14 * Math.abs(Math.sin(n * PI)) * (n < 10 ? 1 : 0);
  return (
    <World3D {...prCam(f)} warm={WARM} cool={COOL} env={0.66} sunK={1.5} sun={[2.5, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={13} color={FLOOR}>
        {() => (
          <>
            <group position={[-0.98, 0, 0.1]}>
              <mesh position={[0, 0.06, 0]}>
                <cylinderGeometry args={[0.72, 0.8, 0.12, 60]} />
                <meshPhysicalMaterial color="#5A3317" roughness={0.5} clearcoat={0.6} />
              </mesh>
              {gone < 1 ? (
                <group position={[-2.6 * gone, 0.12 + 0.5 * gone, 0]} rotation={[0, 0.24 - 0.2 * swap, 0.5 * gone]} scale={0.9}>
                  <Plush3D t={f} eyes={1 - lerp(f, GONE - 6, GONE, 0, 1)} eye="#FF2A1E" bad={0.9 * (1 - swap)} talk={talk} arms={[[0.35, -0.5], [lerpN(0.35, 1.45 + tap, point), lerpN(-0.5, -0.4, point)]]} look={[0.36 * point, 0.2 * lerp(f, PR.wal, PR.wal + 8, 0, 1)]} />
                </group>
              ) : null}
            </group>
            {swap < 1 ? (
              <group position={[0.92 + 3 * swap, 1.02, 0.1]} rotation={[0, -0.17 + 0.03 * Math.sin(f / 13), 0]} scale={0.96 * popSpring(f, 30, 3)}>
                <Ten3D n={n} beat={kick(f, PR.die, 8)} />
              </group>
            ) : null}
            {f >= PR.ama - 3 ? (
              <group position={[0.94, 1.4 + 0.02 * Math.sin(f / 9), 0]} rotation={[0, -0.16 + 0.14 * Math.sin(f / 15), 0]} scale={popSpring(f, 30, PR.ama - 3)}>
                <BrandLogo3D slug="amazon" size={1.1} depth={0.2} color="#FF9F1C" metal={0.25} rough={0.28} glow={0.4} />
              </group>
            ) : null}
            {f >= PR.wal - 3 ? (
              <group position={[0.94, 0.42, 0.25]} rotation={[0, -0.14, 0]} scale={popSpring(f, 30, PR.wal - 3)}>
                <mesh>
                  <boxGeometry args={[1.56, 0.46, 0.12]} />
                  <meshPhysicalMaterial color="#0B4FC4" roughness={0.3} clearcoat={0.9} emissive="#0B4FC4" emissiveIntensity={0.35} />
                </mesh>
                <Text3D text="WALMART" material={white} mode="none" size={0.3} depth={0.04} bevel={0.006} position={[0, 0, 0.09]} />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={PR.die} x={0.9} r={2} color={RED_L} />
      <Ripple at={GONE} x={-0.98} r={2.4} color={BLUE_L} />
      <Glow3D color={swap > 0.5 ? BLUE : RED} size={5.6} position={[-0.6, 1.4, -2]} opacity={0.5} />
    </World3D>
  );
};
const Prueba: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(PR.die, 8, 10);
  const b = useShake(FX2 + 17, 9, 10);
  const t = projectCam([0.92, 1.5, 0.1], prCam(PR.die));
  const g = projectCam([-0.98, 0.8, 0.1], prCam(GONE));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <UhdPhoto dir={IMG} name="cocina" dur={dur} zoom={[1.24, 1.08]} base={[0, 0]} par={[24, -22]} dim={0.08} tint={f < SWAP ? RED : BLUE} />
      {vignette(0.72)}
      <PrWorld />
      {capShade(0.62)}
      <Embers n={20} seed="pr" size={0.8} speed={1.2} opacity={0.6} palette={EMB} />
      <Shockwave at={PR.die} x={t.x} y={t.y} color={RED_L} max={620} width={22} />
      <Sparks at={PR.die} x={t.x} y={t.y} seed="di" n={36} speed={26} colors={["#fff", RED_L, RED]} />
      {f >= GONE && f < GONE + 10 ? <SpeedLines cx={g.x} cy={g.y} opacity={0.5} /> : null}
      <Bar active={3} />
      <Note />
      <Pill at={-4} size={36} style={{ position: "absolute", left: 0, right: 0, top: 186, opacity: f < SWAP + 3 ? 1 : 0 }}>
        Prueba del grupo de consumidores PIRG
      </Pill>
      <Title text="UN PANDA CON IA" at={-1} size={104} top={258} out={SWAP} tone="white" shine={PR.pan + 3} />
      <Title text="DIO 10 PISTAS" at={PR.die - 3} size={150} top={362} out={SWAP} tone="red" shine={PR.pis + 3} />
      {f >= PR.par - 3 && f < SWAP + 2 ? (
        <Tag at={PR.par - 3} top={520} size={46} rot={-1}>
          PARA ENCONTRAR CUCHILLOS
        </Tag>
      ) : null}
      <GtaFx name="ia01-retirado" from={FX2} durationInFrames={Math.max(40, PR.end + 14 - FX2)} style={{ translate: "0px -733px", scale: "0.84" }} />
      <MidPoll at={PR.ama + 6} question="¿LOS PROHIBIRÍAS AQUÍ?" size={54} color={BLUE} light={BLUE_L} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LA INDUSTRIA — peluches por el escáner; la señal de prohibido sale despedida
// =====================================================================
const IN = { ind: W("industria", "industria"), pid: W("industria", "pide"), est: W("industria", "estudiarlos"), no: W("industria", "no"), pro: W("industria", "prohibirlos"), end: len("industria", "opinion") };
const SLAP = IN.no - 2; // cae la señal
const FLING = Math.max(IN.pro + 4, SLAP + 9); // y sale despedida
const inCam = (f: number): Cam => orbit(keys(f, [0, IN.est, FLING, IN.end + 10], [0.22, 0.02, -0.04, -0.18], SINE), keys(f, [0, 12, IN.est, FLING, IN.end + 10], [13.4, 12.4, 12.1, 12.2, 11.7]), 1.95, 1112);
const KINDS3 = ["oso", "panda", "conejo", "panda"] as const;
const InWorld: React.FC = () => {
  const f = useCurrentFrame();
  const run = f * 0.03;
  const scan = lerp(f, IN.est - 8, IN.est, 0.35, 1);
  const p = 0.5 - 0.5 * Math.cos(f / 6.5);
  const slap = lerp(f, SLAP - 6, SLAP, 0, 1, Easing.in(Easing.quad));
  const t = Math.max(0, f - FLING);
  const mx = keys(f, [IN.est - 6, IN.est + 4, SLAP - 4, SLAP + 4], [2.8, 0.5, -0.3, -3]);
  return (
    <World3D {...inCam(f)} warm={WARM} cool={COOL} env={0.68} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={13} color={FLOOR}>
        {() => (
          <>
            <Belt3D run={run} />
            {KINDS3.map((k, i) => {
              const L = 5.6;
              const x = ((((i * 1.4 + run) % L) + L) % L) - L / 2;
              const edge = Math.min(1, (L / 2 - Math.abs(x)) * 4);
              const near = Math.max(0, 1 - Math.abs(x) / 0.6);
              return (
                <group key={i} position={[x, 0.49, 0]} scale={0.62 * edge}>
                  <Plush3D t={f} kind={k} seed={i * 3} eyes={1} eye={near > 0.3 ? "#35E0C0" : "#38B6FF"} talk={0.4 * near} arms={REST} look={[0, 0.05]} />
                </group>
              );
            })}
            <group position={[0, 0, 0.78]} scale={0.88}>
              <Gate3D on={scan} p={p} />
            </group>
          </>
        )}
      </Reflect3D>
      {f > IN.est - 6 && f < SLAP + 4 ? (
        <group position={[mx, 1.12 + 0.1 * Math.sin(f / 5), 1.5]} rotation={[0, 0, -0.5]} scale={0.8}>
          <Magnifier3D color="#8FF0DD" />
        </group>
      ) : null}
      {slap > 0 && t < 26 ? (
        <group position={[0.02 + 0.17 * t, 1.12 + 0.15 * t - 0.004 * t * t, 1.5 + 0.05 * t]} rotation={[0.12 * t, 0.16 * t, 0.8 * (1 - slap) - 0.3 * t]} scale={lerpN(3, 0.84, slap)}>
          <Ban3D glow={0.2 + kick(f, SLAP, 8)} />
        </group>
      ) : null}
      <Ripple at={SLAP} z={0.6} r={2.4} color={RED_L} />
      <Ripple at={FLING} z={0.6} r={2.8} color={YES_L} />
      <Glow3D color={f < SLAP ? "#35E0C0" : f < FLING ? RED : YES} size={5.8} position={[0, 1.4, -2]} opacity={0.45} />
    </World3D>
  );
};
const Industria: React.FC<SceneProps> = ({ dur }) => {
  const a = useShake(SLAP, 7, 7);
  const b = useShake(FLING, 10, 11);
  const c = projectCam([0, 1.12, 1.5], inCam(FLING));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <UhdPhoto dir={IMG} name="fabrica" dur={dur} zoom={[1.08, 1.24]} base={[0, 0]} par={[-24, 24]} dim={0.1} tint={BLUE} />
      {vignette(0.72)}
      <InWorld />
      {capShade(0.62)}
      <Embers n={20} seed="in" size={0.8} speed={1.2} opacity={0.6} palette={EMB} />
      <Shockwave at={SLAP} x={c.x} y={c.y} color={RED_L} max={520} width={20} />
      <Shockwave at={FLING} x={c.x} y={c.y} color={YES_L} max={860} width={26} />
      <Sparks at={FLING} x={c.x} y={c.y} seed="fl" n={50} speed={34} colors={["#fff", YES_L, RED_L, RED]} />
      <Bar active={4} />
      <Note />
      <Pill at={-4} size={38} style={{ position: "absolute", left: 0, right: 0, top: 188 }}>
        La patronal juguetera de EE. UU. pide
      </Pill>
      <Title text="ESTUDIARLOS," at={IN.est - 4} size={146} top={270} tone="blue" shine={IN.est + 6} />
      <Title text="NO PROHIBIRLOS" at={IN.no - 1} size={138} top={404} tone="white" shine={FLING + 3} />
      <MidPoll at={-40} question="¿LOS PROHIBIRÍAS AQUÍ?" size={54} color={BLUE} light={BLUE_L} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. OPINIÓN — primero el escáner; la barrera baja entre el panda y el niño
// =====================================================================
const OP = { op: W("opinion", "opinion"), pru: W("opinion", "prueba"), ant: W("opinion", "antes"), no: W("opinion", "no"), con: W("opinion", "con"), hij: W("opinion", "hijo"), end: len("opinion", "cierre") };
const FAIL = OP.ant + 1; // el escáner se pone rojo
const DOWN = OP.no + 3; // baja la barrera
const opCam = (f: number): Cam => orbit(keys(f, [0, OP.ant, DOWN, OP.end + 10], [-0.2, -0.03, 0.05, 0.18], SINE), keys(f, [0, 12, OP.ant, DOWN, DOWN + 6, OP.end + 10], [13.6, 12.7, 12.5, 12.6, 12.0, 11.8]), 1.9, 1204);
const OpWorld: React.FC = () => {
  const f = useCurrentFrame();
  const bad = f >= FAIL;
  const down = f < DOWN ? lerp(f, DOWN - 7, DOWN, 0, 1, Easing.in(Easing.quad)) : 1 - 0.07 * kick(f, DOWN, 5) * Math.abs(Math.sin((f - DOWN) * 0.8));
  const walk = lerp(f, 2, DOWN - 5, 0, 1, Easing.out(Easing.quad));
  const back = lerp(f, DOWN - 3, DOWN + 6, 0, 1);
  return (
    <World3D {...opCam(f)} warm={WARM} cool={COOL} env={0.68} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={13} color={FLOOR}>
        {() => (
          <>
            <group position={[-0.92, 0, 0]} rotation={[0, 0.14, 0]}>
              <group position={[0, 0, -0.15]} scale={0.88}>
                <Plush3D t={f} eyes={1} eye={bad ? "#FF2A1E" : "#38B6FF"} bad={bad ? 0.9 : 0} talk={bad ? 1 : 0.4} arms={bad ? [[1.1, -0.9], [1.1, -0.9]] : REST} look={[0.2, 0]} />
              </group>
              <group position={[0, 0, 0.55]} scale={0.9}>
                <Gate3D on={1} p={0.5 - 0.5 * Math.cos(f / 6)} color={bad ? "#FF3B4E" : "#35E0C0"} />
              </group>
            </group>
            <group position={[lerpN(2.1, 1.14, walk) + 0.16 * back, 0, 0]} rotation={[0, -0.36, 0]} scale={0.76}>
              <Human3D t={f} seed={4} who={CAST[1]} pose={mix(joyPose(f, 1), idlePose(f), back)} mood={f < DOWN - 4 ? "happy" : "ok"} look={[-0.3, 0.02]} />
            </group>
            <group position={[0.3, 0, 0.85]} scale={0.82}>
              <Barrier3D down={down} len={2.15} blink={f >= DOWN - 8 && Math.floor(f / 4) % 2 === 0} />
            </group>
          </>
        )}
      </Reflect3D>
      <Ripple at={FAIL} x={-0.96} z={0.3} r={2.2} color={RED_L} />
      <Ripple at={DOWN} x={1} z={0.8} r={2.6} color={GOLD_L} />
      <Glow3D color={bad ? RED : "#35E0C0"} size={5.4} position={[-1, 1.4, -1.9]} opacity={0.5} />
      <Glow3D color={BLUE} size={4.6} position={[1.2, 1.2, -1.9]} opacity={0.4} />
    </World3D>
  );
};
const Opinion: React.FC<SceneProps> = ({ dur }) => {
  const a = useShake(DOWN, 11, 12);
  const z = projectCam([1.2, 0.85, 1], opCam(DOWN));
  const s = projectCam([-0.96, 1.1, 0.4], opCam(FAIL));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="salon" dur={dur} zoom={[1.3, 1.12]} base={[0, 0]} par={[24, -20]} dim={0.14} blur={1} tint={BLUE} />
      {vignette(0.72)}
      <OpWorld />
      {capShade(0.6)}
      <Embers n={22} seed="op" size={0.8} speed={1.3} opacity={0.6} palette={EMB} />
      <Shockwave at={FAIL} x={s.x} y={s.y} color={RED_L} max={480} width={18} />
      <Shockwave at={DOWN} x={z.x} y={z.y} color={GOLD_L} max={820} width={26} />
      <Sparks at={DOWN} x={z.x} y={z.y} seed="ba" n={50} speed={32} colors={["#fff", GOLD_L, GOLD]} />
      <WhiteFlash at={DOWN} peak={0.16} dur={5} />
      <Bar active={5} />
      <Note />
      <Pill at={OP.op - 4} size={42} bg={BLUE} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 190, rotate: "-2deg" }}>
        <svg width={38} height={36} viewBox="0 0 38 36">
          <path d="M 6 3 H 32 a 4 4 0 0 1 4 4 V 22 a 4 4 0 0 1 -4 4 H 18 L 9 34 V 26 H 6 a 4 4 0 0 1 -4 -4 V 7 a 4 4 0 0 1 4 -4 Z" fill="#fff" />
          <path d="M 9 11 H 29 M 9 18 H 23" stroke={BLUE} strokeWidth={3.4} strokeLinecap="round" />
        </svg>
        MI OPINIÓN
      </Pill>
      <Title text="ESTO SE PRUEBA ANTES" at={OP.pru - 4} size={110} top={280} tone="white" shine={OP.ant + 4} />
      <Title text="NO CON TU HIJO" at={OP.no - 2} size={142} top={388} tone="red" shine={DOWN + 4} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿los prohibirías aquí? Con el SÍ cae la señal; con el NO el panda baila
// =====================================================================
const CI = { pro: W("cierre", "prohibirias"), aqu: W("cierre", "aqui"), tam: W("cierre", "tambien"), te: W("cierre", "te"), com: W("cierre", "comentarios") };
const TAPS = [CI.aqu + 2, CI.aqu + 17];
const ciCam = (f: number): Cam => orbit(keys(f, [0, 110], [-0.16, 0.14], SINE), keys(f, [0, 16, 110], [13.4, 12.2, 11.5]), 1.75, 956);
const CiWorld: React.FC = () => {
  const f = useCurrentFrame();
  const y = lerp(f, TAPS[0], TAPS[0] + 5, 0, 1, Easing.in(Easing.quad));
  const t = Math.max(0, f - TAPS[1] - 1);
  const n = lerp(f, TAPS[1], TAPS[1] + 6, 0, 1);
  const off = y * (1 - n);
  const sw = Math.sin(f / 4.2);
  return (
    <World3D {...ciCam(f)} warm={WARM} cool={COOL} env={0.66} sunK={1.55} sun={[2, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {() => (
          <>
            <Pedestal3D h={0.16} r={0.86} color={n > 0.5 ? YES : y > 0.5 ? RED : BLUE} body="#DCE6F6" on={0.8} />
            <group position={[0, 0.16 + 0.07 * n * Math.abs(sw), 0]} rotation={[0, 0.12 * Math.sin(f / 15) + 0.2 * n * sw, 0.06 * n * sw]} scale={0.765}>
              <Plush3D t={f} eyes={1 - off} talk={0.35 + 0.65 * n - 0.35 * off} arms={[[lerpN(0.35, 2.25 + 0.3 * sw, n), -0.5 * (1 - n)], [lerpN(0.35, 2.25 - 0.3 * sw, n), -0.5 * (1 - n)]]} look={[0, 0.24 * off]} />
            </group>
            {[-1, 1].map((d) => (
              <group key={d} position={[d * 1.42, 0, -0.5]} rotation={[0, -d * 0.3, 0]} scale={0.6}>
                <Plush3D t={f + 9 * d} kind={d < 0 ? "oso" : "conejo"} seed={d + 3} eyes={1 - off} talk={0} arms={[[lerpN(0.35, 2.2 + 0.3 * sw, n), -0.5 * (1 - n)], [lerpN(0.35, 2.2 - 0.3 * sw, n), -0.5 * (1 - n)]]} look={[-d * 0.2, 0.2 * off]} />
              </group>
            ))}
          </>
        )}
      </Reflect3D>
      {f >= TAPS[0] - 2 && t < 24 ? (
        <group position={[0.15 * t, 0.92 + 0.15 * t - 0.004 * t * t, 1.35 + 0.04 * t]} rotation={[0.1 * t, 0.14 * t, 0.7 * (1 - y) - 0.28 * t]} scale={lerpN(2.6, 0.74, y)}>
          <Ban3D glow={0.2 + kick(f, TAPS[0] + 5, 8)} />
        </group>
      ) : null}
      <Confetti3D at={TAPS[1] + 2} n={44} origin={[0, 1.5, 0.4]} colors={["#FFD66B", "#38B6FF", "#FFFFFF", "#9CF0BD"]} seed="ci" power={0.8} />
      <Ripple at={TAPS[0] + 5} r={2.3} color={RED_L} />
      <Ripple at={TAPS[1] + 2} r={2.3} color={YES_L} />
      <Glow3D color={n > 0.4 ? YES : y > 0.4 ? RED : BLUE} size={5.4} position={[0, 1, -1.9]} opacity={0.45} />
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
  const c = projectCam([0, 0.92, 1.2], ciCam(TAPS[0] + 5));
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      <UhdPhoto dir={IMG} name="jugueteria" dur={dur} zoom={[1.24, 1.08]} par={[24, -24]} dim={0.12} tint={BLUE} />
      {vignette(0.72)}
      <CiWorld />
      {capShade(0.62)}
      <Embers n={22} seed="ci" size={0.7} speed={0.9} opacity={0.6} palette={EMB} />
      <Shockwave at={TAPS[0] + 5} x={c.x} y={c.y} color={RED_L} max={520} width={20} />
      <Sparks at={TAPS[0] + 5} x={c.x} y={c.y} seed="ci1" n={34} speed={25} colors={["#fff", RED_L, RED]} />
      <Shockwave at={TAPS[1] + 2} x={c.x} y={c.y} color={YES_L} max={520} width={20} />
      <Bar active={6} />
      <Note />
      <Title text="¿LOS PROHIBIRÍAS" at={-1} size={124} top={196} tone="white" shine={CI.pro + 4} />
      <Title text="AQUÍ TAMBIÉN?" at={CI.aqu - 4} size={146} top={312} tone="gold" shine={CI.tam + 4} />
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
        Fuentes: Senado de California · PIRG · CBS News · The Toy Association · AEPD
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada 1080×1920; zona clave y 240-1680)
// =====================================================================
const ThumbWorld: React.FC = () => (
  <World3D {...orbit(-0.06, 10.4, 1.9, 1092, 0.02)} warm={WARM} cool={COOL} env={0.74} sunK={1.75} sun={[2.5, 6, 6]} bloom={0.66}>
    <Reflect3D y={0} strength={0.26} size={12} color={FLOOR}>
      {() => (
        <>
          <group position={[-0.44, 0, 0.1]} rotation={[0, 0.12, 0]} scale={1.16}>
            <Plush3D t={20} eyes={1} eye="#FF2A1E" bad={0.9} talk={1} arms={[[0.5, -0.5], [1.35, -0.5]]} look={[0.1, 0]} />
          </group>
          <group position={[1.2, 0, 0.4]} rotation={[0, -0.24, 0]} scale={0.9}>
            <KnifeBlock3D out={[1, 1, 1, 1, 1]} glow={0.5} />
          </group>
        </>
      )}
    </Reflect3D>
    <group position={[-0.98, 0.5, 1.3]} rotation={[0, 0.1, 0]} scale={0.47}>
      <Ban3D glow={0.3} />
    </group>
    <Glow3D color={RED} size={5.6} position={[-0.6, 1.4, -2]} opacity={0.7} />
    <Glow3D color={BLUE} size={5.2} position={[1.3, 1.5, -2]} opacity={0.6} />
  </World3D>
);
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <UhdPhoto dir={IMG} name="jugueteria" dur={1} zoom={[1.1, 1.1]} par={[0, 0]} dim={0} tint={BLUE} />
    {vignette(0.5)}
    <ThumbWorld />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,8,24,0) 54%, rgba(3,8,24,0.9) 64%, rgba(3,8,24,0.985) 100%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1130, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <MetalText text="JUGUETES CON IA" size={148} top="#FFFFFF" mid="#EAF3FF" bot="#A9BEDF" shineAt={-100} glow="rgba(31,95,240,0.8)" />
      <div style={{ marginTop: 14 }}>
        <MetalText text="PROHIBIDOS" size={206} top="#FFF1EF" mid="#FF9C93" bot="#F0302B" shineAt={-100} glow={RED} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1532, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 76, lineHeight: 1.14, color: "#fff", background: `linear-gradient(180deg, #4C93FF, ${BLUE} 55%, #0647BE)`, padding: "0 32px 5px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${BLUE}88`, whiteSpace: "nowrap" }}>EN CALIFORNIA, DESDE HOY</div>
    </div>
    <AiImageNote top={1700} text="FONDO GENERADO CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "util", firstSeg: "util", C: Util, Enter: giftIn, overlap: TEAR, sfx: null },
  { key: "prueba", firstSeg: "prueba", C: Prueba, Enter: zipIn, overlap: TEAR, sfx: null },
  { key: "industria", firstSeg: "industria", C: Industria, Enter: tapeIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: zipUp, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: giftBack, overlap: TEAR, sfx: null },
];

const CUTS: [string, string, number][] = [
  ["util", TRANS_SFX.wrap, 0.48],
  ["prueba", TRANS_SFX.zip, 0.5],
  ["industria", TRANS_SFX.tape, 0.42],
  ["opinion", TRANS_SFX.zip, 0.5],
  ["cierre", TRANS_SFX.wrap, 0.48],
];
export const SfxCues: React.FC = () => {
  const g = (id: string, f: number) => (id === "hook" ? 0 : sceneF(id)) + f;
  const cue = (id: string, f: number, src: string, volume: number) => <Sfx key={`${id}-${f}-${src}`} at={g(id, f)} src={src} volume={volume} />;
  return (
    <>
      {CUTS.map(([id, src, v]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={v} />
      ))}
      {/* cortes: el papel se rasga y la cremallera acaba con un golpe de aire */}
      {["util", "cierre"].map((id) => cue(id, 4, "flutter", 0.3))}
      {["prueba", "opinion"].map((id) => cue(id, 5, "whoosh", 0.34))}
      {/* gancho: cremallera, ojos, bocadillo, cuchillos, California y la señal */}
      {cue("hook", 0, "printing", 0.46)}
      {cue("hook", 0, "boom", 0.32)}
      {cue("hook", HK.ia - 1, "chirp", 0.3)}
      {cue("hook", HK.exp - 2, "pop", 0.38)}
      {[0, 2, 4].map((i) => cue("hook", KNIV + i * 2 + 1, "snap", 0.3))}
      {cue("hook", KNIV + 4, "shimmer", 0.34)}
      {cue("hook", HK.des - 1, "whoosh", 0.3)}
      {cue("hook", LAND - 7, "whoosh_down", 0.28)}
      {cue("hook", LAND, "impact", 0.4)}
      {cue("hook", BANG, "stamp", 0.5)}
      {cue("hook", BANG, "impact", 0.46)}
      {/* útil: coronas, regalo, lupa, micrófono, cámara, interruptores y banderas */}
      {[1, 4, 7].map((t) => cue("util", t, "tick", 0.3))}
      {cue("util", UT.ant - 1, "crown", 0.28)}
      {cue("util", UT.mir, "pop", 0.42)}
      {cue("util", UT.mir + 2, "magic", 0.28)}
      {cue("util", UT.jug - 6, "whoosh", 0.24)}
      {cue("util", UT.mic - 2, "pop", 0.4)}
      {cue("util", UT.cam - 2, "shutter", 0.42)}
      {cue("util", OFF, "lock", 0.44)}
      {cue("util", OFF + 2, "whoosh_down", 0.28)}
      {cue("util", UT.esp - 3, "flutter", 0.34)}
      {cue("util", UT.per - 1, "ding", 0.38)}
      {/* prueba: diez casillas, tiendas y retirada */}
      {[0, 2, 4, 6, 8].map((k) => cue("prueba", Math.round(PR.dio + ((Math.max(PR.pis + 7, PR.dio + 16) - PR.dio) * (k + 0.6)) / 10), "blip", 0.26))}
      {cue("prueba", PR.die, "stamp", 0.4)}
      {cue("prueba", SWAP, "whoosh", 0.3)}
      {cue("prueba", PR.ama - 2, "pop", 0.38)}
      {cue("prueba", PR.wal - 2, "pop", 0.34)}
      {cue("prueba", PR.ama + 6, "blip", 0.28)}
      {cue("prueba", FX2 + 17, "stamp", 0.46)}
      {cue("prueba", GONE + 1, "whoosh", 0.34)}
      {/* industria: escáner, señal y golpe */}
      {cue("industria", 2, "barrier", 0.2)}
      {cue("industria", IN.est - 4, "scan", 0.36)}
      {cue("industria", SLAP, "impact", 0.34)}
      {cue("industria", FLING, "slash", 0.3)}
      {cue("industria", FLING, "impact", 0.44)}
      {/* opinión: escáner rojo y barrera */}
      {cue("opinion", OP.op - 3, "pop", 0.28)}
      {cue("opinion", OP.pru - 3, "scan", 0.3)}
      {cue("opinion", FAIL, "glitch", 0.32)}
      {cue("opinion", DOWN - 7, "barrier", 0.34)}
      {cue("opinion", DOWN, "impact", 0.46)}
      {/* cierre */}
      {cue("cierre", CI.aqu - 3, "stamp", 0.28)}
      {TAPS.map((t) => cue("cierre", t, "pop", 0.42))}
      {cue("cierre", TAPS[0] + 5, "impact", 0.36)}
      {cue("cierre", TAPS[1] + 2, "ding", 0.38)}
      {cue("cierre", CI.te - 2, "impact", 0.3)}
      {cue("cierre", CI.com, "pop", 0.4)}
    </>
  );
};
