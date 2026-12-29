/**
 * HISTORIA: «Hackean a Google y roban código de dos modelos de Gemini» (IA · 29 dic 2026).
 * - Alphabet, formulario 8-K ante la SEC del 29 dic 2026, y comunicado de Google: un atacante entró los días 24 y 25 de diciembre en un entorno de
 *   pruebas aislado en la nube para modelos Gemini, aprovechando un fallo relacionado con la credencial de un empleado, y se llevó copias de código
 *   de versiones de Gemini 4 Hydrogen y Gemini 4 Carbon.
 * - «No hay señales» de manipulación de modelos, de ayuda desde dentro ni de acceso a datos de clientes, usuarios o entrenamiento. Colabora con las
 *   autoridades para identificar al atacante (de ahí el nivel de búsqueda).
 * - No se sabe quién fue, cuánto código es ni si incluía los pesos: Google habla solo de código y no menciona los pesos (Xataka, Reuters).
 * - Lo útil es un consejo propio, no algo que pida Google: Revisión de Seguridad de la cuenta (myaccount.google.com/security-checkup); la página
 *   oficial habla de dos minutos y repasa dispositivos, aplicaciones con acceso y actividad reciente.
 * - Hidrógeno (1 electrón) y carbono (6): de ahí los átomos con la estrella de Gemini por núcleo.
 * Fuentes: Alphabet (SEC, 8-K), CNBC, Reuters, Xataka, Hipertextual, The Hacker News.
 *
 * Estilo: «robo de Navidad en el laboratorio», azul noche con los cuatro colores de Google. Kit 3D nuevo: heist3d.tsx (ladrón con gorro de Navidad,
 * saco, átomos, campanas de cristal, credencial, lector, puerta de laboratorio, láseres, iceberg, lista de seguridad, bolas) y dos cortes nuevos en
 * transitions.tsx: «door» (puerta corredera con franjas de peligro) y «card» (una credencial gigante pasa por el lector).
 * Logos reales en 3D. Fotos UHD generadas con IA en local (./img.sh). Música a medida: tts/score.py.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { CommentBubble } from "./art";
import { Check3D, Shield3D } from "./blocks3d";
import { useShake } from "./components";
import { Profile3D } from "./faces3d";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, TEAR, WhiteFlash } from "./fx";
import { Atom3D, Bauble3D, Checkup3D, GlassCase3D, GOO, Iceberg3D, KeyCard3D, LabDoor3D, Lasers3D, Reader3D, Sack3D, Thief3D } from "./heist3d";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, msToF, popSpring, seg, wordF } from "./lib";
import { Brain3D, Magnifier3D } from "./limit3d";
import { Glow3D, V3 } from "./models3d";
import { GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { Cam, projectCam, Reflect3D, Text3D, World3D } from "./print3d";
import { BrandLogo3D, Pedestal3D, RingTimer3D, Snow3D } from "./props3d";
import { makeEnter, PORTAL, TRANS_SFX } from "./transitions";

const IMG = "2026-12-30-ia"; // ./img.sh stories/2026-12-30-ia (servidores, puerta, laboratorio, salon)
const PI = Math.PI;

// ---------- colores ----------
const BLUE = "#1F7BFF";
const BLUE_L = "#8FC4FF";
const BLUE_XL = "#E1F0FF";
const RED = "#E5261F";
const RED_L = "#FFB0A8";
const GOLD = "#F7B733";
const GOLD_L = "#FFE08A";
const YES = "#2ECC71";
const YES_L = "#9CF0BD";
const NIGHT = "#030818";
const FLOOR = "#040A1C";
const WARM = "#FFE2C4";
const COOL = "#7FA6FF";
const BODY = "#3C4A6B"; // peanas
const EMB: [string, string, string] = ["#FFFFFF", "#D6E8FF", "#8FC4FF"]; // nieve
const GO4 = [GOO.blue, GOO.red, GOO.yellow, GOO.green];

// ---------- tiempos (fotogramas dentro de cada escena) ----------
const st = (id: string) => (id === "hook" ? 0 : seg(id).startMs - 160);
const W = (id: string, q: string, n = 0) => wordF(id, q, st(id), n);
const len = (a: string, b: string) => msToF(st(b)) - msToF(st(a));

const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={7} label="NOTICIA IA" date="29 DIC" />;

// ---------- transiciones ----------
const Open = makeEnter("door", 1, BLUE, BLUE_L, -4);
const scanIn = makeEnter("scan", 1, BLUE, BLUE_L);
const cardIn = makeEnter("card", 1, "#2F6FE0", BLUE_L);
const doorIn = makeEnter("door", 1, BLUE, BLUE_L);
const cipherIn = makeEnter("cipher", 1, BLUE, BLUE_L);
const cardIn2 = makeEnter("card", -1, "#1FA05A", YES_L);
const levelIn = makeEnter("level", 1, BLUE, BLUE_L);
const doorDown = makeEnter("door", -1, GOLD, GOLD_L);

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
const SWEEP = Easing.bezier(0.6, 0, 0.2, 1);
const kick = (f: number, t: number, d = 6) => (f >= t ? Math.exp(-(f - t) / d) : 0);

// ---------- piezas 2D ----------
const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(4,14,38,0.93)",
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
const NameTag: React.FC<{ x: number; y: number; at: number; out?: number; children: React.ReactNode; size?: number; bg?: string }> = ({ x, y, at, out = 1e6, children, size = 32, bg = "rgba(4,14,38,0.92)" }) => {
  const f = useCurrentFrame();
  if (f < at || f > out + 5) return null;
  return (
    <div style={{ position: "absolute", left: x - 220, width: 440, top: y, display: "flex", justifyContent: "center", opacity: 1 - lerp(f, out, out + 5, 0, 1), scale: String(popSpring(f, 30, at)) }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: size, lineHeight: 1.15, color: "#fff", background: bg, border: "3px solid rgba(255,255,255,0.6)", borderRadius: 999, padding: "4px 20px", whiteSpace: "nowrap", boxShadow: "0 8px 20px rgba(0,0,0,0.5)" }}>{children}</div>
    </div>
  );
};

/** Trocitos de código en 3D que vuelan de un punto a otro (de `at` en adelante). */
const TOKENS = ["</>", "01", "#", "()", "10", "<>", "+", "</>"];
const CodeFlight: React.FC<{ at: number; from: V3; to: V3; n?: number; gap?: number; up?: number; color?: string; size?: number; dur?: number }> = ({ at, from, to, n = 8, gap = 2.2, up = 0.7, color = "#7CC8FF", size = 0.2, dur = 15 }) => {
  const f = useCurrentFrame();
  const m = useMemo(() => new THREE.MeshBasicMaterial({ color, toneMapped: false }), [color]);
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const t = f - at - i * gap;
        if (t < 0 || t > dur) return null;
        const q = t / dur;
        const e = q * q * (3 - 2 * q);
        const dx = 0.5 * (random(`cx${i}`) - 0.5);
        const dy = 0.6 * (random(`cy${i}`) - 0.3);
        const p: V3 = [lerpN(from[0] + dx, to[0], e), lerpN(from[1] + dy, to[1], e) + up * Math.sin(PI * q), lerpN(from[2], to[2], e)];
        return <Text3D key={i} text={TOKENS[i % TOKENS.length]} material={m} mode="none" size={size} depth={0.04} bevel={0.008} position={p} rotation={[0.2, Math.sin(t / 3 + i) * 0.7, 0.3 * Math.sin(t / 4 + i * 2)]} scale={Math.min(1, t / 3) * (1 - 0.6 * Math.max(0, q - 0.7) / 0.3)} />;
      })}
    </>
  );
};
/** Paso de puntillas: fase para ir de `x0` a `x1`. */
const steps = (d: number, stride = 0.42) => (d / stride) * PI;

// =====================================================================
// 1. GANCHO — se abre la puerta: el ladrón con gorro de Navidad roba el código a la G de Google y de su saco salen los dos modelos de Gemini
// =====================================================================
const HK = { hac: W("hook", "hackean"), goo: W("hook", "google"), rob: W("hook", "roban"), cod: W("hook", "codigo"), dos: W("hook", "dos"), mod: W("hook", "modelos"), gem: W("hook", "gemini"), end: len("hook", "lema") };
const GRAB = HK.rob - 2; // salta la alarma y empieza a robar
const POP = HK.dos - 5; // la G se va y salen los modelos del saco
const POP2 = Math.max(POP + 7, HK.mod - 3);
const hookCam = (f: number): Cam => orbit(keys(f, [-6, GRAB, POP, HK.end + 8], [-0.2, 0.02, 0.06, -0.12], SINE), keys(f, [-4, GRAB - 3, GRAB + 6, POP, POP + 10, HK.end + 8], [10.4, 10.9, 10.2, 10.5, 11.1, 10.6]), 1.7, 1116);
const HookWorld: React.FC = () => {
  const f = useCurrentFrame();
  const alarm = lerp(f, GRAB - 1, GRAB + 2, 0, 1);
  const creep = lerp(f, -8, GRAB - 1, 0, 1, Easing.inOut(Easing.quad));
  const out = lerp(f, POP - 3, POP + 7, 0, 1, SWEEP);
  const mid = lerp(f, POP - 2, POP + 8, 0, 1, Easing.inOut(Easing.cubic));
  const tx = lerpN(lerpN(1.75, 0.92, creep), 0, mid);
  const reach = lerp(f, GRAB - 3, GRAB + 3, 0, 1) * (1 - mid);
  const h1 = lerp(f, POP, POP + 9, 0, 1, Easing.out(Easing.back(1.7)));
  const h2 = lerp(f, POP2, POP2 + 9, 0, 1, Easing.out(Easing.back(1.7)));
  const shine = kick(f, HK.gem, 8);
  const blink = alarm * (0.55 + 0.45 * Math.sin(f / 2.2));
  return (
    <World3D {...hookCam(f)} warm={WARM} cool={COOL} env={0.64} sunK={1.55} sun={[2.5, 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {(m) => (
          <>
            {out < 1 ? (
              <group position={[-0.82 - 3.4 * out, 0, -0.25]}>
                <Pedestal3D h={0.3} r={0.64} color={alarm > 0.5 ? RED : BLUE} body={BODY} on={1} />
                <group position={[0.05 * alarm * Math.sin(f * 1.9), 1.12 + 0.03 * Math.sin(f / 8), 0]} rotation={[0, 0.34 * Math.sin(f / 15 + 0.6), 0.05 * alarm * Math.sin(f * 1.7)]} scale={1 - 0.1 * alarm * (0.5 + 0.5 * Math.sin(f / 3))}>
                  <BrandLogo3D slug="google" size={1.28} depth={0.32} glow={0.1} />
                </group>
              </group>
            ) : null}
            <group position={[tx, 0, 0.35 - 0.5 * mid]} rotation={[0, lerpN(-0.5, 0, mid) + 0.05 * Math.sin(f / 7), 0]} scale={0.8}>
              <Thief3D
                walk={steps(1.75 - tx, 0.2)}
                amp={f < GRAB ? 0.5 : 0.5 * Math.sin(PI * mid)}
                look={f < GRAB ? 0.45 * Math.sin(f / 6) : -0.1 + 0.15 * Math.sin(f / 5)}
                nod={0.05}
                wide={alarm > 0.5 && mid < 0.5 ? 1.35 : 1}
                armL={[lerpN(0.35, 1.55, reach) * (1 - mid) + 1.0 * mid, 0.3 + 0.75 * mid]}
                armR={[lerpN(0.35, 1.45, reach) * (1 - mid) + 1.0 * mid, 0.3 + 0.75 * mid]}
                sack={mid > 0.4 ? 0 : 0.45 + 0.4 * reach}
                lean={0.05}
              />
            </group>
            {mid > 0.4 ? (
              <group position={[0, 0.05 * kick(f, POP + 6, 5), 0.72]} scale={[0.8 + 0.06 * kick(f, POP, 5), 0.72 * popSpring(f, 30, POP + 2), 0.8]}>
                <Sack3D open />
              </group>
            ) : null}
            {[[h1, -1.08, 1] as const, [h2, 1.08, 6] as const].map(([q, x, n]) =>
              q > 0 ? (
                <group key={x} position={[x * Math.min(1, q), lerpN(0.75, 1.24 + 0.05 * Math.sin(f / 7 + x), Math.min(1, q)), 0.6]} rotation={[0, 0.16 * Math.sin(f / 11 + x), 0]} scale={Math.max(0.01, 0.54 * q * (1 + 0.12 * shine))}>
                  <Atom3D n={n} t={f} />
                </group>
              ) : null,
            )}
            {!m && f >= GRAB ? <CodeFlight at={GRAB} from={[-0.7, 1.2, 0.2]} to={[1.1, 1.05, 0.1]} n={9} gap={2} size={0.23} color="#9AD4FF" /> : null}
            <group position={[0, 0, -1.7]}>
              <Lasers3D on={(f < GRAB ? 0.85 : 0.35 + 0.65 * blink) * (1 - out)} w={5.4} h={2.7} />
            </group>
          </>
        )}
      </Reflect3D>
      <Ripple at={GRAB} x={-0.6} z={0.5} r={2.6} color={RED_L} />
      <Ripple at={POP + 4} z={0.7} r={2.4} />
      <Snow3D n={26} seed="hk" box={[5, 5, 4]} color="#DCEBFF" />
      <Glow3D color={alarm > 0.5 && mid < 0.6 ? RED : BLUE} size={6} position={[0, 1.2, -2.3]} opacity={0.42 + 0.2 * blink} />
    </World3D>
  );
};
const Hook: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(GRAB, 13, 13);
  const b = useShake(POP + 2, 9, 10);
  const g = projectCam([-0.75, 1.12, 0.2], hookCam(GRAB));
  const s = projectCam([0, 0.75, 0.8], hookCam(POP + 2));
  const L = projectCam([-1.08, 0.6, 0.7], hookCam(f));
  const R = projectCam([1.08, 0.6, 0.7], hookCam(f));
  const red = f >= GRAB && f < POP + 2;
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <Open>
        <AbsoluteFill style={{ background: NIGHT }}>
          <UhdPhoto dir={IMG} name="servidores" dur={dur} zoom={[1.3, 1.14]} base={[0, 0]} par={[-22, 24]} dim={0.08} tint={red ? RED : BLUE} />
          {vignette(0.72)}
          <SpeedLines cx={540} cy={820} opacity={f < 14 ? 0.3 : lerp(f, 14, 24, 0.3, 0)} />
          <HookWorld />
          {capShade(0.6)}
        </AbsoluteFill>
      </Open>
      {red ? <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 60% at 50% 45%, rgba(229,38,31,0) 40%, rgba(229,38,31,0.42) 100%)`, opacity: 0.5 + 0.5 * Math.sin(f / 2.2) }} /> : null}
      <Shockwave at={GRAB} x={g.x} y={g.y} color={RED_L} max={840} width={26} />
      <Sparks at={GRAB} x={g.x} y={g.y} seed="gr" n={50} speed={32} colors={["#fff", ...GO4]} />
      <WhiteFlash at={GRAB} peak={0.3} dur={6} />
      <Shockwave at={POP + 2} x={s.x} y={s.y} color={BLUE_L} max={820} width={26} />
      <Sparks at={POP + 2} x={s.x} y={s.y} seed="po" n={46} speed={32} colors={["#fff", BLUE_L, GOLD_L]} />
      <Sparks at={HK.gem} x={L.x} y={L.y - 170} seed="g1" n={24} speed={22} dur={16} colors={["#fff", BLUE_L]} />
      <Sparks at={HK.gem} x={R.x} y={R.y - 170} seed="g2" n={24} speed={22} dur={16} colors={["#fff", BLUE_L]} />
      <HookBadge label="ÚLTIMA HORA" date="29 DIC 2026" />
      <Note top={106} />
      <Title text="HACKEAN" at={-6} size={172} top={200} out={GRAB - 1} tone="red" shine={6} />
      <Title text="A GOOGLE" at={HK.goo - 4} size={164} top={386} out={GRAB - 1} tone="white" shine={HK.goo + 6} />
      <Title text="ROBAN CÓDIGO" at={GRAB + 1} size={156} top={208} tone="white" shine={HK.cod + 6} />
      <Title text="DE 2 MODELOS DE GEMINI" at={POP} size={100} top={384} tone="gold" shine={HK.gem} />
      <NameTag x={L.x} y={L.y} at={POP + 9} size={34} bg="rgba(9,38,104,0.94)">
        HYDROGEN
      </NameTag>
      <NameTag x={R.x} y={R.y} at={POP2 + 9} size={34} bg="rgba(9,38,104,0.94)">
        CARBON
      </NameTag>
      <Pill at={8} size={38} border={BLUE_L} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        CONFIRMADO POR GOOGLE
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — cronómetro de neón con las piezas del robo en órbita
// =====================================================================
const LM = { menos: W("lema", "menos"), min: W("lema", "minuto"), dur: len("lema", "asalto") };
const RS = PORTAL.r; // 1 unidad = radio del aro
const LCAM_D = 1920 / (2 * RS * Math.tan((17 * PI) / 180));
const LCAM: Cam = { cam: [0, 0, LCAM_D], look: [0, 0, 0], fov: 34 };
const LYC = (960 - PORTAL.y) / RS;
const LemaWorld: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [-4, LM.dur - 4], [0, 1], { ...clamp, easing: Easing.bezier(0.4, 0, 0.5, 1) });
  const pale = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#D5E2F5", roughness: 0.5, clearcoat: 0.2, envMapIntensity: 0.5 }), []);
  const blue = useMemo(() => new THREE.MeshPhysicalMaterial({ color: BLUE, roughness: 0.28, clearcoat: 1, emissive: "#0B3FA8", emissiveIntensity: 0.6 }), []);
  const items: React.ReactNode[] = [
    <group key="t" scale={0.36} position={[0, -0.42, 0]} rotation={[0, Math.sin(f / 9) * 0.5, 0]}>
      <Thief3D walk={f / 2.4} amp={0.5} armL={[0.5, 0.5]} armR={[0.5, 0.5]} />
    </group>,
    <group key="a" scale={0.38}>
      <Atom3D n={6} t={f * 1.5} />
    </group>,
    <group key="k" scale={0.42} rotation={[0.1, Math.sin(f / 8) * 0.6, 0.12]}>
      <KeyCard3D strap={false} />
    </group>,
    <group key="g" scale={0.52} rotation={[0, Math.sin(f / 10) * 0.6, 0]}>
      <BrandLogo3D slug="google" size={1.2} depth={0.3} />
    </group>,
    <group key="s" scale={0.52} position={[0, -0.28, 0]} rotation={[0, Math.sin(f / 9 + 2) * 0.5, 0]}>
      <Sack3D />
    </group>,
  ];
  const pulse = 1 + 0.06 * kick(f, LM.menos, 5);
  return (
    <World3D {...LCAM} warm="#EAF2FF" cool={COOL} env={0.65} sunK={1.2} bloom={0.75}>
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
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 60% at 50% ${PORTAL.y}px, #12479E 0%, #0A1E4E 52%, #030818 100%)` }}>
      <SpeedLines cx={PORTAL.x} cy={PORTAL.y} opacity={0.75} />
      <Embers n={30} seed="lm" size={0.9} speed={2.4} palette={EMB} />
      <LemaWorld />
      <Shockwave at={LM.menos} x={PORTAL.x} y={PORTAL.y} color={BLUE_L} max={760} width={26} />
      <Sparks at={LM.menos} x={540} y={1150} seed="lm2" n={34} speed={26} colors={["#fff", BLUE_L, GOLD_L]} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1004, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1.1, color: "#fff", textShadow: `0 5px 0 ${C.ink}`, scale: String(popSpring(f, 30, 1)) }}>TE LO CUENTO EN</div>
        <Slam at={LM.menos - 3} from={2.2} dur={6}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 116, lineHeight: 1.16, color: "#04173A", background: `linear-gradient(180deg, ${BLUE_XL}, ${BLUE_L} 55%, ${BLUE})`, padding: "0 34px 6px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${BLUE}`, whiteSpace: "nowrap" }}>MENOS DE 1 MINUTO</div>
        </Slam>
      </div>
      <WhiteFlash at={dur - 1} peak={0.25} dur={5} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. EL ASALTO — de puntillas por la nieve hasta el entorno de pruebas; después, la credencial agrietada que el lector da por buena
// =====================================================================
const AS = { nav: W("asalto", "navidad"), alg: W("asalto", "alguien"), col: W("asalto", "colo"), ent: W("asalto", "entorno"), pru: W("asalto", "pruebas"), fal: W("asalto", "fallo"), cre: W("asalto", "credencial"), emp: W("asalto", "empleado"), dur: len("asalto", "botin") };
const DOOR = AS.col - 3; // se abre la puerta
const PAN = AS.fal - 7; // la cámara se va al lector
const SWIPE = AS.cre + 6; // la credencial toca el lector
const X2 = 6.2;
const asCam = (f: number): Cam => {
  const x = lerp(f, PAN, PAN + 10, 0, X2, SWEEP);
  return orbit(keys(f, [0, DOOR, PAN, PAN + 10, AS.dur], [-0.2, -0.02, 0.06, -0.12, 0.12], SINE), keys(f, [0, DOOR - 2, DOOR + 10, PAN, PAN + 10, SWIPE, AS.dur], [13.2, 12.6, 11.9, 11.8, 9.7, 9.2, 8.9]), 1.62, 1116, x);
};
const AsWorld: React.FC = () => {
  const f = useCurrentFrame();
  const open = lerp(f, DOOR, DOOR + 10, 0, 1, Easing.inOut(Easing.cubic));
  const walk = lerp(f, 2, DOOR + 4, 0, 1, Easing.inOut(Easing.quad));
  const inn = lerp(f, DOOR + 6, PAN + 4, 0, 1, Easing.inOut(Easing.quad));
  const tx = lerpN(-1.85, 0, walk);
  const tz = lerpN(1.35, 0.95, walk) - 1.15 * inn;
  const card = lerp(f, PAN + 4, PAN + 14, 0, 1, Easing.out(Easing.back(1.3)));
  const go = lerp(f, SWIPE - 8, SWIPE, 0, 1, Easing.in(Easing.quad));
  const bad = lerp(f, AS.cre - 2, AS.cre + 3, 0, 1);
  const ok = lerp(f, SWIPE + 1, SWIPE + 4, 0, 1);
  const post = usePost();
  return (
    <World3D {...asCam(f)} warm={WARM} cool={COOL} env={0.64} sunK={1.55} sun={[2 + (f > PAN ? X2 : 0), 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.22} size={26} color={FLOOR}>
        {(m) => (
          <>
            {f < PAN + 10 ? (
              <>
                <group position={[0, 0, -0.35]} scale={0.72}>
                  <LabDoor3D open={open} glow={0.75 + 0.35 * open} />
                  {GO4.map((c, i) => (
                    <group key={c} position={[-1.8 + i * 1.2, 2.78, 0.42]}>
                      <Bauble3D color={c} r={0.15} drop={0.12 + 0.1 * (i % 2)} swing={0.16 * Math.sin(f / 9 + i * 1.4)} />
                    </group>
                  ))}
                </group>
                {open > 0.04
                  ? [-1, 1].map((s) => (
                      <group key={s} position={[s * 0.5, 1.2 + 0.04 * Math.sin(f / 7 + s), -0.78]} scale={0.3 * Math.min(1, open * 1.4)}>
                        <Atom3D n={s < 0 ? 1 : 6} t={f} />
                      </group>
                    ))
                  : null}
                <group position={[tx, 0, tz]} rotation={[0, lerpN(0.95, 0, lerp(f, DOOR - 4, DOOR + 6, 0, 1)) + PI * lerp(f, DOOR + 3, DOOR + 10, 0, 1, Easing.inOut(Easing.quad)), 0]} scale={0.7}>
                  <Thief3D walk={steps(walk * 1.9 + inn * 1.6, 0.21)} amp={0.62 * (walk < 1 || inn > 0 ? 1 : 0)} look={f < DOOR ? -0.5 * Math.sin(f / 5) : 0} armL={[0.75, 0.5]} armR={[0.75, 0.5]} sack={0.35} lean={0.1} />
                </group>
              </>
            ) : null}
            {f > PAN ? (
              <group position={[X2, 0, 0]}>
                <group position={[0.72, 0, 0]} rotation={[0, -0.3 + 0.04 * Math.sin(f / 9), 0]}>
                  <mesh material={post} position={[0, 0.2, -0.05]}>
                    <cylinderGeometry args={[0.1, 0.16, 0.6, 24]} />
                  </mesh>
                  <group position={[0, 1.06 - 0.05 * kick(f, SWIPE, 4), 0]} scale={1.06}>
                    <Reader3D ok={ok} pulse={kick(f, SWIPE + 1, 8)} />
                  </group>
                </group>
                <group position={[lerpN(lerpN(-3.4, -0.78, card), -0.06, go) - 0.5 * lerp(f, SWIPE + 3, SWIPE + 12, 0, 1, Easing.out(Easing.quad)), 0.98 + 0.03 * Math.sin(f / 7), 0.62]} rotation={[0, 0.3 - 0.22 * go + 0.12 * Math.sin(f / 10), 0.16 * (1 - card) - 0.06 * Math.sin(f / 8)]} scale={0.86}>
                  <KeyCard3D bad={bad} strap={!m} />
                </group>
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={DOOR + 2} z={0.8} r={2.4} />
      <Ripple at={SWIPE} x={X2 + 0.4} z={0.8} r={2.3} color={YES_L} />
      <Snow3D n={80} seed="as" box={[6, 6, 5]} color="#DCEBFF" />
      <Glow3D color={BLUE} size={6} position={[0, 1.2, -2.2]} opacity={0.5} />
      <Glow3D color="#7DBBFF" size={2.4} position={[0, 1.2, -1.02]} opacity={0.75 * open * (f < PAN + 10 ? 1 : 0)} />
      <Glow3D color={ok > 0.5 ? YES : RED} size={5.4} position={[X2, 1.2, -1.8]} opacity={0.42} />
    </World3D>
  );
};
const usePost = () => useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#5E719C", metalness: 0.4, roughness: 0.35, clearcoat: 0.6 }), []);
const Asalto: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(DOOR + 1, 8, 10);
  const b = useShake(SWIPE, 11, 11);
  const d = projectCam([0, 1, 0.3], asCam(DOOR + 2));
  const c = projectCam([X2 - 0.6, 1.0, 0.8], asCam(AS.cre));
  const r = projectCam([X2 + 0.5, 1.05, 0.5], asCam(SWIPE));
  const pan = lerp(f, PAN, PAN + 10, 0, 1, SWEEP);
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <AbsoluteFill style={{ translate: `${(-46 * pan).toFixed(1)}px 0`, scale: "1.1" }}>
        <UhdPhoto dir={IMG} name="puerta" dur={dur} zoom={[1.08, 1.26]} base={[0, 0]} par={[-20, 20]} dim={0.1 + 0.08 * pan} blur={1 + 2.4 * pan} tint={f >= SWIPE ? YES : f >= AS.cre - 2 ? RED : BLUE} />
      </AbsoluteFill>
      {vignette(0.76)}
      <AsWorld />
      {capShade(0.62)}
      <Embers n={26} seed="as" size={0.8} speed={0.8} opacity={0.75} palette={EMB} />
      <Shockwave at={DOOR + 1} x={d.x} y={d.y} color={BLUE_L} max={720} width={24} />
      <Sparks at={DOOR + 1} x={d.x} y={d.y} seed="do" n={34} speed={26} colors={["#fff", BLUE_L]} />
      <Shockwave at={AS.cre} x={c.x} y={c.y} color={RED_L} max={520} width={22} />
      <Sparks at={AS.cre} x={c.x} y={c.y} seed="cr" n={34} speed={26} colors={["#fff", RED_L, RED]} />
      <Shockwave at={SWIPE + 1} x={r.x} y={r.y} color={YES_L} max={760} width={24} />
      <Sparks at={SWIPE + 1} x={r.x} y={r.y} seed="sw" n={40} speed={28} colors={["#fff", YES_L, YES]} />
      <WhiteFlash at={SWIPE + 1} peak={0.2} dur={6} />
      <Bar active={2} />
      <Note />
      <Title text="EN NAVIDAD" at={AS.nav - 6} size={164} top={212} out={DOOR - 2} tone="gold" shine={AS.nav + 5} />
      {f < PAN + 1 ? (
        <Tag at={AS.nav + 5} top={404} size={62}>
          {f < DOOR - 2 ? "24 Y 25 DE DICIEMBRE" : "DONDE PRUEBAN GEMINI"}
        </Tag>
      ) : null}
      <Title text="SE COLÓ" at={DOOR} size={176} top={206} out={PAN + 1} tone="white" shine={AS.col + 6} />
      <Title text="POR UN FALLO" at={PAN + 3} size={146} top={212} tone="white" shine={AS.fal + 6} />
      <Title text="CON UNA CREDENCIAL" at={AS.cre - 4} size={118} top={376} tone="red" shine={AS.cre + 6} />
      <Pill at={AS.emp - 2} size={38} border={RED_L} glow={RED} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        LA CREDENCIAL ERA DE UN EMPLEADO
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. EL BOTÍN — se levantan las campanas y una copia de luz de cada modelo vuela al saco (los originales siguen ahí)
// =====================================================================
const BO = { cop: W("botin", "copio"), cod: W("botin", "codigo"), gem: W("botin", "gemini"), hyd: W("botin", "hydrogen"), car: W("botin", "carbon"), dur: len("botin", "datos") };
const LIFT = BO.cop - 1;
const FLYS = [BO.hyd - 6, BO.car - 6];
const LANDS = [FLYS[0] + 14, FLYS[1] + 14];
const FX1 = BO.gem - 4; // efecto GTA: nivel de búsqueda
const boCam = (f: number): Cam => orbit(keys(f, [0, LIFT, FLYS[0], BO.dur], [0.18, 0.04, -0.05, 0.08], SINE), keys(f, [0, LIFT + 8, FLYS[0], BO.dur], [12.2, 11.4, 11.5, 10.9]), 1.8, 1112);
const CX = 1.14;
const BoWorld: React.FC = () => {
  const f = useCurrentFrame();
  const lift = lerp(f, LIFT, LIFT + 12, 0, 1, Easing.out(Easing.cubic));
  const hit = LANDS.reduce((s, t) => s + kick(f, t, 5), 0);
  return (
    <World3D {...boCam(f)} warm={WARM} cool={COOL} env={0.64} sunK={1.55} sun={[2, 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {(m) => (
          <>
            {[-1, 1].map((s, i) => {
              const n = (i === 0 ? 1 : 6) as 1 | 6;
              const q = lerp(f, FLYS[i], LANDS[i], 0, 1, Easing.inOut(Easing.quad));
              const base: V3 = [s * CX, 0.88, 0];
              const to: V3 = [0, 0.72, 1.05];
              return (
                <React.Fragment key={s}>
                  <group position={[s * CX, 0, 0]} rotation={[0, -s * 0.12, 0]} scale={0.6}>
                    <GlassCase3D lift={1.46 * lift + 0.05 * Math.sin(f / 9 + i) * lift} label={i === 0 ? "HYDROGEN" : "CARBON"} on={0.8 + kick(f, FLYS[i], 8)} color={BLUE} rise={0.74}>
                      <group scale={0.7 + 0.08 * kick(f, FLYS[i], 7)}>
                        <Atom3D n={n} t={f} />
                      </group>
                    </GlassCase3D>
                  </group>
                  {!m && q > 0 && q < 1 ? (
                    <group position={[lerpN(base[0], to[0], q), lerpN(base[1], to[1], q) + 0.75 * Math.sin(PI * q), lerpN(base[2] + 0.4, to[2], q)]} rotation={[0, q * 3.2 * s, 0]} scale={lerpN(0.5, 0.2, q * q)}>
                      <Atom3D n={n} t={f * 2} holo />
                    </group>
                  ) : null}
                </React.Fragment>
              );
            })}
            <group position={[0, 0, 0.05]} scale={0.74}>
              <Thief3D look={f < FLYS[0] ? 0.4 * Math.sin(f / 5) : f < FLYS[1] ? -0.4 : 0.4} nod={0.08 + 0.1 * hit} armL={[1.1 + 0.6 * lift, 0.7 + 0.25 * Math.sin(f / 4) * lift]} armR={[1.1 + 0.6 * lift, 0.7 - 0.25 * Math.sin(f / 4) * lift]} wide={1 + 0.3 * lift} />
            </group>
            <group position={[0, 0.03 * hit, 1.05]} scale={[0.66 * (1 + 0.1 * hit), 0.66 * (1 - 0.06 * hit), 0.66 * (1 + 0.1 * hit)]}>
              <Sack3D open />
            </group>
          </>
        )}
      </Reflect3D>
      <CodeFlight at={LIFT + 8} from={[-CX, 0.95, 0.4]} to={[0, 0.7, 1.1]} n={7} gap={3} size={0.15} dur={16} up={0.6} />
      <CodeFlight at={LIFT + 10} from={[CX, 0.95, 0.4]} to={[0, 0.7, 1.1]} n={7} gap={3} size={0.15} dur={16} up={0.6} color="#FFD98A" />
      <Ripple at={LIFT} r={2.6} />
      {LANDS.map((t) => (
        <Ripple key={t} at={t} z={1.1} r={2} color={GOLD_L} />
      ))}
      <Glow3D color={BLUE} size={6} position={[0, 1.2, -2.2]} opacity={0.55} />
    </World3D>
  );
};
const Botin: React.FC<SceneProps> = ({ dur }) => {
  const a = useShake(LIFT + 1, 8, 10);
  const b = useShake(LANDS[1], 10, 10);
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <UhdPhoto dir={IMG} name="laboratorio" dur={dur} zoom={[1.12, 1.28]} base={[0, 0]} par={[22, -22]} dim={0.12} blur={1} tint={BLUE} />
      {vignette(0.8)}
      <BoWorld />
      {capShade(0.62)}
      <Embers n={18} seed="bo" size={0.7} speed={0.9} opacity={0.55} palette={EMB} />
      {[0, 1].map((i) => {
        const p = projectCam([i ? CX : -CX, 0.88, 0.2], boCam(FLYS[i]));
        const q = projectCam([0, 0.75, 1.1], boCam(LANDS[i]));
        return (
          <React.Fragment key={i}>
            <Shockwave at={FLYS[i]} x={p.x} y={p.y} color={BLUE_L} max={400} width={18} />
            <Sparks at={FLYS[i]} x={p.x} y={p.y} seed={`fl${i}`} n={26} speed={22} dur={16} colors={["#fff", BLUE_L]} />
            <Shockwave at={LANDS[i]} x={q.x} y={q.y} color={GOLD_L} max={560} width={22} />
            <Sparks at={LANDS[i]} x={q.x} y={q.y} seed={`la${i}`} n={34} speed={26} colors={["#fff", GOLD_L, BLUE_L]} />
          </React.Fragment>
        );
      })}
      <Bar active={3} />
      <Note />
      <Title text="COPIÓ CÓDIGO" at={BO.cop - 4} size={160} top={216} out={FX1 - 1} tone="white" shine={BO.cod + 5} />
      <GtaFx name="ia30-busca" from={FX1} style={{ translate: "0 -58px" }} />
      <Pill at={BO.gem} size={38} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        2 MODELOS DE GEMINI 4
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. TUS DATOS Y LOS PESOS — la lupa no encuentra nada raro en tus datos; en la otra campana, el cerebro aparece y desaparece
// =====================================================================
const DA = { goo: W("datos", "google"), sen: W("datos", "senales"), toc: W("datos", "tocara"), dat: W("datos", "datos"), per: W("datos", "pero"), acl: W("datos", "aclara"), rob: W("datos", "robo"), pes: W("datos", "pesos"), cer: W("datos", "cerebro"), dur: len("datos", "util") };
const SAFE = DA.dat - 2; // escudo con el visto
const PAN2 = DA.per - 2;
const ASK = DA.rob - 2; // el cerebro empieza a fallar
const daCam = (f: number): Cam => {
  const x = lerp(f, PAN2, PAN2 + 11, 0, X2, SWEEP);
  return orbit(keys(f, [0, SAFE, PAN2, PAN2 + 11, DA.dur], [0.2, 0.02, -0.04, 0.14, -0.14], SINE), keys(f, [0, SAFE - 3, SAFE + 5, PAN2, PAN2 + 11, DA.cer, DA.dur], [10.8, 10.2, 9.7, 9.9, 10.4, 9.7, 9.4]), 1.7, 1112, x);
};
const DaWorld: React.FC = () => {
  const f = useCurrentFrame();
  const gold = useMemo(() => new THREE.MeshPhysicalMaterial({ color: GOLD, roughness: 0.28, clearcoat: 1, emissive: "#8A4E00", emissiveIntensity: 0.6 }), []);
  const look = lerp(f, 2, SAFE - 4, 0, 1);
  const safe = popSpring(f, 30, SAFE - 3);
  const t = f - ASK;
  const there = t < 0 ? 1 : random(`pz${Math.floor(t / 4)}`) > 0.46 || Math.floor(t / 4) % 3 === 0 ? 1 : 0;
  const ask = popSpring(f, 30, ASK + 1);
  return (
    <World3D {...daCam(f)} warm={WARM} cool={COOL} env={0.64} sunK={1.5} sun={[2 + (f > PAN2 ? X2 : 0), 6, 6]} bloom={0.68}>
      <Reflect3D y={0} strength={0.24} size={26} color={FLOOR}>
        {(m) => (
          <>
            {f < PAN2 + 11 ? (
              <>
                <group position={[-0.5, 0, -0.1]}>
                  <Pedestal3D h={0.34} r={0.7} color={f >= SAFE ? YES : BLUE} body={BODY} on={1} />
                  <group position={[0, 1.16 + 0.03 * Math.sin(f / 8), 0.02]} rotation={[0, 0.24 * Math.sin(f / 12), 0]} scale={0.8 * popSpring(f, 30, -4)}>
                    <Profile3D />
                  </group>
                </group>
                <group position={[0.92, 0.82 + 0.04 * Math.sin(f / 7), 0.5]} rotation={[0, -0.24 + 0.1 * Math.sin(f / 9), 0]} scale={0.56 * safe}>
                  <Shield3D color="#1F9A55" back="#0E5C31" rim="#A9B8D0" />
                  <group position={[0, 0.06, 0.22]} scale={0.72}>
                    <Check3D color="#D9F7E6" />
                  </group>
                </group>
                {!m && f < SAFE + 8 ? (
                  <group position={[-0.5 + 0.55 * Math.sin(look * 7), 1.42 + 0.42 * Math.cos(look * 5.2), 0.95]} rotation={[0, 0, -0.5]} scale={0.9 * (1 - lerp(f, SAFE - 2, SAFE + 7, 0, 1)) * popSpring(f, 30, 0)}>
                    <Magnifier3D />
                  </group>
                ) : null}
              </>
            ) : null}
            {f > PAN2 ? (
              <group position={[X2, 0, 0]}>
                <group position={[-0.34, 0, 0]} scale={0.78}>
                  <GlassCase3D label="PESOS" color={f >= ASK ? GOLD : BLUE} on={0.8 + 0.4 * kick(f, ASK, 9)} rise={0.86}>
                    <group visible={there === 1} rotation={[0, -0.5 + f / 26, 0]} scale={0.66}>
                      <Brain3D glow={0.6 + kick(f, DA.cer, 9)} />
                    </group>
                    <group visible={there === 0} rotation={[0, f / 26, 0]} scale={0.6}>
                      <mesh>
                        <icosahedronGeometry args={[0.92, 2]} />
                        <meshBasicMaterial color="#5FB4FF" wireframe transparent opacity={0.4} toneMapped={false} />
                      </mesh>
                    </group>
                  </GlassCase3D>
                </group>
                <group position={[1.0, 1.06 + 0.05 * Math.sin(f / 6), 0.5]} rotation={[0, -0.25 + 0.3 * Math.sin(f / 9), 0.08 * Math.sin(f / 7)]} scale={ask * (1 + 0.14 * kick(f, DA.pes, 6))}>
                  <Text3D text="?" material={gold} mode="none" size={1.14} depth={0.3} bevel={0.045} />
                </group>
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={SAFE} x={0.3} z={0.5} r={2.5} color={YES_L} />
      <Ripple at={ASK} x={X2} z={0.5} r={2.5} color={GOLD_L} />
      <Ripple at={DA.cer} x={X2 - 0.3} z={0.4} r={2.2} />
      <Glow3D color={f >= SAFE ? YES : BLUE} size={5.6} position={[0, 1.2, -2]} opacity={0.42} />
      <Glow3D color={f >= ASK ? "#B87A12" : BLUE} size={5.6} position={[X2, 1.2, -2]} opacity={0.42} />
    </World3D>
  );
};
const Datos: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(SAFE, 8, 10);
  const b = useShake(ASK, 10, 11);
  const s = projectCam([0.92, 0.84, 0.6], daCam(SAFE));
  const q = projectCam([X2 + 1.1, 1.2, 0.6], daCam(ASK));
  const c = projectCam([X2 - 0.34, 1.3, 0.2], daCam(DA.cer));
  const pan = lerp(f, PAN2, PAN2 + 11, 0, 1, SWEEP);
  const go = f >= PAN2 + 1;
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <AbsoluteFill style={{ translate: `${(-46 * pan).toFixed(1)}px 0`, scale: "1.1" }}>
        <UhdPhoto dir={IMG} name="servidores" dur={dur} zoom={[1.34, 1.18]} base={[0, 0]} par={[-22, 22]} dim={0.16} blur={2.2} tint={f >= ASK ? "#B87A12" : f >= SAFE && !go ? "#1C9A58" : BLUE} />
      </AbsoluteFill>
      {vignette(0.78)}
      <DaWorld />
      {capShade(0.62)}
      <Embers n={18} seed="da" size={0.7} speed={0.9} opacity={0.55} palette={EMB} />
      <Shockwave at={SAFE} x={s.x} y={s.y} color={YES_L} max={760} width={24} />
      <Sparks at={SAFE} x={s.x} y={s.y} seed="sa" n={40} speed={28} colors={["#fff", YES_L, YES]} />
      <Shockwave at={ASK} x={q.x} y={q.y} color={GOLD_L} max={760} width={26} />
      <Sparks at={ASK} x={q.x} y={q.y} seed="as2" n={44} speed={30} colors={["#fff", GOLD_L, GOLD]} />
      <Sparks at={DA.cer} x={c.x} y={c.y} seed="ce" n={34} speed={24} colors={["#fff", BLUE_L]} />
      <Bar active={4} />
      <Note />
      <Title text="TUS DATOS" at={DA.goo - 2} size={164} top={210} out={PAN2} tone="white" shine={DA.dat + 2} />
      <Title text="SIN SEÑALES DE ACCESO" at={DA.sen - 4} size={104} top={394} out={PAN2} tone="green" shine={SAFE + 3} />
      <Title text="PERO NO ACLARA" at={PAN2 + 3} size={142} top={212} out={ASK - 3} tone="white" shine={DA.acl + 2} />
      <Title text="¿ROBÓ LOS PESOS?" at={ASK - 2} size={130} top={214} tone="gold" shine={DA.pes + 5} />
      <Title text="EL CEREBRO DE LA IA" at={DA.cer - 4} size={114} top={370} tone="blue" shine={DA.cer + 8} />
      <Pill at={6} size={38} style={{ position: "absolute", left: 0, right: 0, top: 1204, ...(go ? { opacity: 0 } : {}) }}>
        SEGÚN GOOGLE
      </Pill>
      <Pill at={ASK + 5} size={38} border={GOLD_L} glow={GOLD} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        GOOGLE NO LO ACLARA
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. LO ÚTIL — la Revisión de Seguridad de la cuenta de Google, paso a paso
// =====================================================================
const UT = { uti: W("util", "util"), pas: W("util", "pasa"), rev: W("util", "revision"), seg: W("util", "seguridad"), cue: W("util", "cuenta"), goo: W("util", "google"), dos: W("util", "dos"), min: W("util", "minutos"), dur: len("util", "opinion") };
const ROWS = [
  { text: "DISPOSITIVOS", at: UT.seg + 2 },
  { text: "APPS CON ACCESO", at: UT.cue + 4 },
  { text: "ACTIVIDAD", at: UT.goo + 6 },
];
const FX2 = UT.cue - 6; // efecto GTA: objetivo de misión
const FIN = UT.min + 2;
const utCam = (f: number): Cam => orbit(keys(f, [0, UT.seg, FIN, UT.dur], [0.24, 0.02, -0.1, 0.06], SINE), keys(f, [0, UT.rev, UT.cue, FIN - 2, FIN + 5, UT.dur], [11.6, 10.6, 10.9, 10.7, 10.1, 9.9]), 1.65, 1118);
const UtWorld: React.FC = () => {
  const f = useCurrentFrame();
  const inn = popSpring(f, 30, -3);
  const done = popSpring(f, 30, FIN - 2);
  return (
    <World3D {...utCam(f)} warm={WARM} cool={COOL} env={0.66} sunK={1.55} sun={[2, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {() => (
          <>
            <group position={[-0.02 - 0.4 * Math.min(1, done), 0.92 + 0.025 * Math.sin(f / 9), 0]} rotation={[-0.05, 0.14 * Math.sin(f / 13) - 0.05, 0]} scale={0.68 * inn}>
              <Checkup3D rows={ROWS} title="REVISIÓN" color={GOO.blue} />
            </group>
            {done > 0.01 ? (
              <group position={[0.96, 0.74 + 0.04 * Math.sin(f / 7), 0.6]} rotation={[0, -0.26 + 0.12 * Math.sin(f / 9), 0]} scale={0.56 * done}>
                <Shield3D color="#1F9A55" back="#0E5C31" rim="#A9B8D0" />
                <group position={[0, 0.06, 0.22]} scale={0.72}>
                  <Check3D color="#D9F7E6" />
                </group>
              </group>
            ) : null}
            {GO4.map((c, i) => (
              <group key={c} position={[[-1.72, 1.62, -1.3, 1.34][i], [2.9, 2.75, 3.2, 3.15][i], [-0.3, -0.4, 0.1, 0][i]]}>
                <Bauble3D color={c} r={0.15} drop={0.5 + 0.2 * (i % 2)} swing={0.12 * Math.sin(f / 10 + i * 1.6)} />
              </group>
            ))}
          </>
        )}
      </Reflect3D>
      <Ripple at={UT.seg} r={2.5} />
      <Ripple at={FIN} x={0.6} z={0.6} r={2.7} color={YES_L} />
      <Snow3D n={24} seed="ut" box={[5, 5, 4]} color="#EAF3FF" />
      <Glow3D color={f >= FIN ? YES : BLUE} size={5.8} position={[0, 1.3, -1.9]} opacity={0.4} />
    </World3D>
  );
};
const Util: React.FC<SceneProps> = ({ dur }) => {
  const a = useShake(FIN, 9, 10);
  const d = projectCam([0.96, 0.76, 0.7], utCam(FIN));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <AbsoluteFill style={{ filter: "brightness(1.24) saturate(1.12)" }}>
        <UhdPhoto dir={IMG} name="salon" dur={dur} zoom={[1.08, 1.22]} base={[0, 0]} par={[-24, 24]} dim={0.04} blur={1} tint={BLUE} />
      </AbsoluteFill>
      {vignette(0.56)}
      <UtWorld />
      {capShade(0.62)}
      {ROWS.map((r, i) => {
        const p = projectCam([-0.57, 1.06 - i * 0.354, 0.2], utCam(r.at));
        return (
          <React.Fragment key={r.text}>
            <Shockwave at={r.at} x={p.x} y={p.y} color={YES_L} max={230} width={13} />
            <Sparks at={r.at} x={p.x} y={p.y} seed={`rw${i}`} n={18} speed={17} dur={14} colors={["#fff", YES_L]} />
          </React.Fragment>
        );
      })}
      <Shockwave at={FIN} x={d.x} y={d.y} color={YES_L} max={820} width={26} />
      <Sparks at={FIN} x={d.x} y={d.y} seed="fi" n={46} speed={30} colors={["#fff", YES_L, YES]} />
      <WhiteFlash at={FIN} peak={0.2} dur={6} />
      <Bar active={5} />
      <Note />
      <Pill at={2} size={46} bg={BLUE} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 198, rotate: "-2deg" }}>
        📌 LO ÚTIL
      </Pill>
      <Title text="PASA LA REVISIÓN" at={UT.pas - 4} size={122} top={276} out={FX2 - 1} tone="white" shine={UT.rev + 4} />
      <Title text="DE SEGURIDAD" at={UT.seg - 5} size={140} top={404} out={FX2 - 1} tone="blue" shine={UT.seg + 5} />
      <GtaFx name="ia30-objetivo" from={FX2} style={{ translate: "0 8px" }} />
      <Pill at={UT.rev + 4} size={34} style={{ position: "absolute", left: 0, right: 0, top: 1206 }}>
        MYACCOUNT.GOOGLE.COM/SECURITY-CHECKUP
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. OPINIÓN — el iceberg: arriba, lo que Google cuenta; debajo del agua, lo que no aclara
// =====================================================================
const OP = { op: W("opinion", "opinion"), pre: W("opinion", "preocupa"), mas: W("opinion", "mas"), goo: W("opinion", "google"), no: W("opinion", "no"), acl: W("opinion", "aclara"), dur: len("opinion", "cierre") };
const DIVE = OP.mas - 5; // la cámara baja y se ve lo de debajo
const DEEP = OP.no; // se ilumina la parte hundida
const opCam = (f: number): Cam => orbit(keys(f, [0, DIVE, OP.dur], [-0.26, -0.06, 0.16], SINE), keys(f, [0, DIVE, DIVE + 14, OP.dur], [9.2, 9.6, 12.2, 11.6]), 1.15, keys(f, [0, DIVE, DIVE + 14, OP.dur], [1120, 1100, 914, 904]));
const OpWorld: React.FC = () => {
  const f = useCurrentFrame();
  const deep = lerp(f, DEEP - 2, DEEP + 4, 0, 1);
  const gold = useMemo(() => new THREE.MeshPhysicalMaterial({ color: GOLD, roughness: 0.28, clearcoat: 1, emissive: "#C67A08", emissiveIntensity: 1.25, transparent: true }), []);
  const water = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#1C5FC4", transparent: true, opacity: 0.5, roughness: 0.12, clearcoat: 1, envMapIntensity: 1.1, depthWrite: false, side: THREE.DoubleSide }), []);
  const bob = 0.05 * Math.sin(f / 10);
  const ice = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#9CC0EE", roughness: 0.35, clearcoat: 0.9, flatShading: true }), []);
  return (
    <World3D {...opCam(f)} warm={WARM} cool={COOL} env={0.5} sunK={1.0} sun={[4, 5, 5]} bloom={0.6}>
      <group position={[-0.2, bob, 0]} rotation={[0, 0.35 + f / 160, 0.02 * Math.sin(f / 12)]} scale={0.76}>
        <Iceberg3D glow={0.5 * deep} color="#6E9BD6" />
      </group>
      <group position={[-0.28, 1.05 + bob, 0.1]} rotation={[0, 0.3 * Math.sin(f / 13), 0]} scale={popSpring(f, 30, 0)}>
        <BrandLogo3D slug="google" size={0.54} depth={0.16} glow={0.1} />
      </group>
      {/* el ladrón se aleja sobre una placa de hielo */}
      <group position={[lerpN(0.92, 1.18, lerp(f, 0, OP.dur, 0, 1)), 0.04 + 0.04 * Math.sin(f / 8 + 1), lerpN(0.9, 0.1, lerp(f, 0, OP.dur, 0, 1))]} rotation={[0.03 * Math.sin(f / 9), -0.35, 0.04 * Math.sin(f / 7)]}>
        <mesh material={ice} scale={[0.5, 0.12, 0.4]}>
          <cylinderGeometry args={[1, 0.8, 1, 9]} />
        </mesh>
        <group position={[0, 0.06, 0]} scale={0.36}>
          <Thief3D sack={0.9} look={0.4 * Math.sin(f / 9)} armL={[0.4, 0.4]} armR={[2.5 + 0.3 * Math.sin(f / 3), 0.35]} />
        </group>
      </group>
      <mesh rotation={[-PI / 2, 0, 0]} material={water} renderOrder={-1}>
        <circleGeometry args={[16, 72]} />
      </mesh>
      {[1.7, 2.3, 3.1].map((r, i) => (
        <mesh key={r} rotation={[-PI / 2, 0, 0]} position={[-0.2, 0.012, 0]} scale={r + 0.12 * Math.sin(f / 9 + i)} renderOrder={4}>
          <ringGeometry args={[0.985, 1, 96]} />
          <meshBasicMaterial color="#BFE0FF" transparent opacity={0.34 - 0.08 * i} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      {deep > 0 ? (
        <group position={[-0.16, -0.66 + bob, 1.5]} rotation={[0, 0.25 * Math.sin(f / 9), 0]} scale={popSpring(f, 30, DEEP - 2) * (1 + 0.12 * kick(f, OP.acl, 6))}>
          <Text3D text="?" material={gold} mode="none" size={0.92} depth={0.26} bevel={0.04} />
        </group>
      ) : null}
      <Glow3D color="#3E86F0" size={7} position={[-0.2, -1.2, -2.2]} opacity={0.35 + 0.35 * deep} />
    </World3D>
  );
};
const Opinion: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(DEEP, 11, 11);
  const line = projectCam([0, 0, 2.4], opCam(f)).y;
  const far = projectCam([0, 0, -13], opCam(f)).y;
  const tip = projectCam([-0.28, 1.05, 0], opCam(f));
  const deepP = projectCam([-0.16, -0.66, 1.5], opCam(DEEP));
  const deep = lerp(f, DEEP - 2, DEEP + 4, 0, 1);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #050B22 0%, #0B2050 34%, #1B4C9C 58%, #0A1E4E 100%)", translate: `${a.x}px ${a.y}px` }}>
      {/* cielo con estrellas y luna */}
      {Array.from({ length: 46 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: random(`sx${i}`) * 1080, top: random(`sy${i}`) * 900, width: 3 + 3 * random(`ss${i}`), height: 3 + 3 * random(`ss${i}`), borderRadius: 9, background: "#DCEBFF", opacity: 0.35 + 0.5 * Math.abs(Math.sin(f / 14 + i)) }} />
      ))}
      <div style={{ position: "absolute", left: 104, top: 566, width: 118, height: 118, borderRadius: 999, background: "radial-gradient(circle at 38% 36%, #F4F8FF, #B7CBEF 62%, #8FA9DA)", boxShadow: "0 0 90px 30px rgba(143,196,255,0.45)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: far, bottom: 0, background: "linear-gradient(180deg, #2E74D6 0px, #12408F 170px, #071C4C 520px, #030A22 100%)" }} />
      {/* rayos de luz bajo el agua */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: 0.22, filter: "blur(9px)" }}>
        {[0, 1, 2, 3, 4].map((i) => {
          const x = 110 + i * 215 + 26 * Math.sin(f / 16 + i);
          return <polygon key={i} points={`${x},${line} ${x + 80},${line} ${x + 190 - i * 60},${line + 760} ${x - 60 - i * 40},${line + 760}`} fill="url(#ray)" />;
        })}
        <defs>
          <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9CD0FF" stopOpacity="0.7" />
            <stop offset="1" stopColor="#9CD0FF" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
      <OpWorld />
      {/* bruma del agua por delante de la parte hundida */}
      <div style={{ position: "absolute", left: 0, right: 0, top: line, bottom: 0, background: `linear-gradient(180deg, rgba(18,72,170,${0.3 - 0.26 * deep}) 0%, rgba(6,24,74,${0.42 - 0.38 * deep}) 32%, rgba(3,8,24,0.92) 60%, rgba(3,8,24,0.96) 100%)` }} />
      {vignette(0.6)}
      {capShade(0.5)}
      <Embers n={34} seed="op" size={0.9} speed={0.7} opacity={0.8} palette={EMB} />
      <Shockwave at={DEEP} x={deepP.x} y={deepP.y} color={GOLD_L} max={820} width={28} />
      <Sparks at={DEEP} x={deepP.x} y={deepP.y} seed="dp" n={46} speed={30} colors={["#fff", GOLD_L, GOLD]} />
      <Bar active={6} />
      <Pill at={OP.op - 3} size={42} bg={BLUE} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 198, rotate: "-2deg" }}>
        <svg width={38} height={36} viewBox="0 0 38 36">
          <path d="M 6 3 H 32 a 4 4 0 0 1 4 4 V 22 a 4 4 0 0 1 -4 4 H 18 L 9 34 V 26 H 6 a 4 4 0 0 1 -4 -4 V 7 a 4 4 0 0 1 4 -4 Z" fill="#fff" />
          <path d="M 9 11 H 29 M 9 18 H 23" stroke={BLUE} strokeWidth={3.4} strokeLinecap="round" />
        </svg>
        MI OPINIÓN
      </Pill>
      <Title text="ME PREOCUPA MÁS" at={OP.pre - 4} size={118} top={272} tone="white" shine={OP.mas + 4} />
      <Title text="LO QUE NO ACLARA" at={OP.goo - 3} size={122} top={398} tone="gold" shine={OP.acl + 5} />
      <NameTag x={tip.x + 226} y={tip.y - 34} at={OP.op + 6} size={32}>
        LO QUE CUENTA
      </NameTag>
      <NameTag x={deepP.x + 262} y={deepP.y + 40} at={DEEP + 6} size={32} bg="rgba(122,72,0,0.94)">
        ¿Y LOS PESOS?
      </NameTag>
      {f >= dur - 1 ? <WhiteFlash at={dur - 1} peak={0.2} dur={4} /> : null}
    </AbsoluteFill>
  );
};

// =====================================================================
// 8. CIERRE — la pregunta: con el SÍ, visto bueno; con el NO, el ladrón asoma por detrás de la G
// =====================================================================
const CI = { cre: W("cierre", "crees"), con: W("cierre", "contado"), tod: W("cierre", "todo"), te: W("cierre", "te"), com: W("cierre", "comentarios") };
const TAPS = [CI.con - 1, CI.con + 14];
const ciCam = (f: number): Cam => orbit(keys(f, [0, 120], [-0.16, 0.14], SINE), keys(f, [0, 20, 120], [12.2, 11.4, 10.8]), 1.6, 956);
const CiWorld: React.FC = () => {
  const f = useCurrentFrame();
  const yes = lerp(f, TAPS[0] + 1, TAPS[0] + 6, 0, 1, Easing.out(Easing.back(1.5))) - lerp(f, TAPS[1] - 2, TAPS[1] + 3, 0, 1);
  const pop = lerp(f, TAPS[1], TAPS[1] + 8, 0, 1, Easing.out(Easing.back(1.4)));
  const gold = useMemo(() => new THREE.MeshPhysicalMaterial({ color: GOLD, roughness: 0.28, clearcoat: 1, emissive: "#8A4E00", emissiveIntensity: 0.6 }), []);
  return (
    <World3D {...ciCam(f)} warm={WARM} cool={COOL} env={0.64} sunK={1.5} sun={[2, 6, 6]} bloom={0.68}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {() => (
          <>
            <group position={[-0.42 * pop, 0, 0]}>
              <Pedestal3D h={0.2} r={0.56} color={yes > 0.4 ? YES : pop > 0.5 ? GOLD : BLUE} body={BODY} on={1} />
              <group position={[0, 0.8 + 0.025 * Math.sin(f / 8) + 0.06 * Math.max(0, yes), 0.04]} rotation={[0, 0.3 * Math.sin(f / 13), 0.06 * kick(f, TAPS[1], 9) * Math.sin(f)]}>
                <BrandLogo3D slug="google" size={0.92} depth={0.26} glow={0.1} />
              </group>
              {yes > 0.02 ? (
                <group position={[0.74, 0.56, 0.55]} rotation={[0, -0.2, 0]} scale={0.56 * yes}>
                  <mesh rotation={[PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.6, 0.6, 0.14, 48]} />
                    <meshPhysicalMaterial color="#189A50" roughness={0.35} clearcoat={0.8} />
                  </mesh>
                  <group position={[0, 0.02, 0.12]} scale={0.7}>
                    <Check3D color="#D9F7E6" />
                  </group>
                </group>
              ) : null}
            </group>
            {pop > 0 ? (
              <group position={[lerpN(0.1, 0.92, pop), 0, lerpN(-0.6, 0.3, pop)]} rotation={[0, -0.24 + 0.1 * Math.sin(f / 6), 0]} scale={0.62}>
                <Thief3D sack={0.8} wide={1.25} look={-0.2 + 0.25 * Math.sin(f / 5)} armR={[2.6 + 0.35 * Math.sin(f / 2.6), 0.4]} armL={[0.3, 0.35]} />
              </group>
            ) : null}
            {pop > 0
              ? [[-1.5, 1.35, 0.2, 0.46], [1.62, 1.62, -0.3, 0.4]].map(([x, y, z, s], i) => (
                  <group key={i} position={[x, y + 0.05 * Math.sin(f / 6 + i), z]} rotation={[0, 0.4 * Math.sin(f / 8 + i), i ? -0.14 : 0.14]} scale={popSpring(f, 30, TAPS[1] + 4 + i * 3)}>
                    <Text3D text="?" material={gold} mode="none" size={s} depth={0.14} bevel={0.02} />
                  </group>
                ))
              : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={TAPS[1] + 4} r={2.6} color={GOLD_L} />
      <Snow3D n={22} seed="ci" box={[5, 5, 4]} color="#DCEBFF" />
      <Glow3D color={yes > 0.4 ? YES : BLUE} size={5} position={[0, 1, -1.8]} opacity={0.5} />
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
    { t: "SÍ", c: "#1D9C55", l: YES_L },
    { t: "NO", c: "#D9551E", l: GOLD_L },
  ];
  const c = projectCam([0.7, 0.9, 0.4], ciCam(TAPS[1] + 4));
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      <UhdPhoto dir={IMG} name="laboratorio" dur={dur} zoom={[1.28, 1.12]} par={[24, -24]} dim={0.14} blur={1.4} tint={BLUE} />
      {vignette(0.74)}
      <CiWorld />
      {capShade(0.62)}
      <Embers n={20} seed="ci" size={0.7} speed={0.9} opacity={0.6} palette={EMB} />
      <Shockwave at={TAPS[1] + 3} x={c.x} y={c.y} color={GOLD_L} max={640} width={22} />
      <Sparks at={TAPS[1] + 3} x={c.x} y={c.y} seed="ci2" n={36} speed={26} colors={["#fff", ...GO4]} />
      <Bar active={7} />
      <Note />
      <Title text="¿LO HA CONTADO" at={1} size={140} top={212} tone="white" shine={CI.con + 4} />
      <Title text="TODO?" at={CI.tod - 4} size={176} top={360} tone="gold" shine={CI.tod + 6} />
      {B.map((p, i) => (
        <div key={p.t} style={{ position: "absolute", left: bx[i] - 200, width: 400, top: tapY - 56, height: 112, borderRadius: 28, background: `linear-gradient(180deg, ${p.l}, ${p.c} 45%)`, color: "#fff", border: "4px solid rgba(255,255,255,0.65)", fontFamily: FONT_HEAD, fontSize: 84, lineHeight: "102px", textAlign: "center", scale: String(popSpring(f, fps, 5 + i * 3) * press(TAPS[i])), textShadow: "0 3px 8px rgba(0,0,0,0.45)", boxShadow: `0 10px 0 ${C.ink}, 0 0 40px ${p.c}88` }}>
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
      {f >= TAPS[1] + 4 ? <Glint at={TAPS[1] + 8} /> : null}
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
      <Tag at={CI.te - 2} top={1128} size={80}>
        TE LEO EN COMENTARIOS
      </Tag>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1246, textAlign: "center", whiteSpace: "nowrap", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 22, lineHeight: 1.3, color: "#fff", opacity: lerp(f, 6, 16, 0, 0.85), textShadow: "0 2px 6px #000" }}>
        Fuentes: Alphabet (SEC) · CNBC · Reuters · Xataka · The Hacker News
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada 1080×1920; zona clave y 240-1680)
// =====================================================================
const ThumbWorld: React.FC = () => (
  <World3D {...orbit(-0.06, 9.2, 1.75, 1064, 0)} warm={WARM} cool={COOL} env={0.7} sunK={1.7} sun={[2.5, 6, 6]} bloom={0.72}>
    <Reflect3D y={0} strength={0.26} size={12} color={FLOOR}>
      {() => (
        <>
          <group position={[-0.62, 0, -0.5]}>
            <Pedestal3D h={0.3} r={0.74} color={RED} body={BODY} on={1} />
            <group position={[0, 1.25, 0.02]} rotation={[0, 0.3, 0]}>
              <BrandLogo3D slug="google" size={1.6} depth={0.4} glow={0.12} />
            </group>
          </group>
          <group position={[0.72, 0, 0.5]} rotation={[0, -0.36, 0]} scale={0.9}>
            <Thief3D sack={0.95} look={0.16} tilt={-0.06} wide={1.2} armL={[1.25, 0.25]} armR={[0.5, 0.45]} walk={0.9} amp={0.35} />
          </group>
          <group position={[0, 0, -1.9]}>
            <Lasers3D w={5.6} h={2.9} />
          </group>
        </>
      )}
    </Reflect3D>
    <Glow3D color={RED} size={5} position={[0.4, 1.4, -2]} opacity={0.5} />
    <Glow3D color={BLUE} size={5} position={[-0.8, 1.2, -1.8]} opacity={0.55} />
  </World3D>
);
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <UhdPhoto dir={IMG} name="servidores" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0} tint={BLUE} />
    {vignette(0.6)}
    <ThumbWorld />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,8,24,0) 54%, rgba(3,8,24,0.88) 65%, rgba(3,8,24,0.95) 100%)" }} />
    <div style={{ position: "absolute", left: 80, top: 244, display: "flex" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1106, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <MetalText text="HACKEAN" size={196} top="#FFF1EF" mid="#FF9C93" bot="#F0302B" shineAt={-100} glow={RED} />
      <div style={{ marginTop: 2 }}>
        <MetalText text="A GOOGLE" size={186} top="#FFFFFF" mid="#EAF3FF" bot="#A9BEDF" shineAt={-100} glow="rgba(31,123,255,0.7)" />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1552, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 70, lineHeight: 1.14, color: "#04173A", background: `linear-gradient(180deg, ${BLUE_XL}, ${BLUE_L} 55%, ${BLUE})`, padding: "0 30px 5px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${BLUE}88`, whiteSpace: "nowrap" }}>ROBAN CÓDIGO DE GEMINI</div>
    </div>
    <AiImageNote top={1700} text="FONDO GENERADO CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: LemaScene, Enter: scanIn, overlap: TEAR, sfx: null },
  { key: "asalto", firstSeg: "asalto", C: Asalto, Enter: cardIn, overlap: TEAR, sfx: null },
  { key: "botin", firstSeg: "botin", C: Botin, Enter: doorIn, overlap: TEAR, sfx: null },
  { key: "datos", firstSeg: "datos", C: Datos, Enter: cipherIn, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: cardIn2, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: levelIn, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: doorDown, overlap: TEAR, sfx: null },
];

const CUTS: [string, string, number][] = [
  ["lema", TRANS_SFX.scan, 0.46],
  ["asalto", TRANS_SFX.card, 0.44],
  ["botin", TRANS_SFX.door, 0.5],
  ["datos", TRANS_SFX.cipher, 0.46],
  ["util", TRANS_SFX.card, 0.44],
  ["opinion", TRANS_SFX.level, 0.46],
  ["cierre", TRANS_SFX.door, 0.5],
];
export const SfxCues: React.FC = () => {
  const g = (id: string, f: number) => (id === "hook" ? 0 : sceneF(id)) + f;
  const cue = (id: string, f: number, src: string, volume: number) => <Sfx key={`${id}-${f}-${src}`} at={g(id, f)} src={src} volume={volume} />;
  return (
    <>
      {CUTS.map(([id, src, v]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={v} />
      ))}
      {/* cortes nuevos: el golpe de la puerta y el pitido de la credencial */}
      {["botin", "cierre"].map((id) => cue(id, 3, "impact", 0.36))}
      {["botin", "cierre"].map((id) => cue(id, 6, "whoosh", 0.3))}
      {["asalto", "util"].map((id) => cue(id, 6, "blip", 0.3))}
      {/* gancho: se abre la puerta, salta la alarma, roba y salen los dos modelos */}
      {cue("hook", 0, "lock", 0.46)}
      {cue("hook", 2, "boom", 0.36)}
      {cue("hook", HK.goo - 2, "impact", 0.34)}
      {cue("hook", GRAB, "glitch", 0.36)}
      {cue("hook", GRAB, "impact", 0.44)}
      {cue("hook", GRAB + 6, "whoosh", 0.32)}
      {cue("hook", HK.cod, "slash", 0.24)}
      {cue("hook", POP, "whoosh", 0.34)}
      {cue("hook", POP + 2, "pop", 0.44)}
      {cue("hook", POP2 + 1, "pop", 0.42)}
      {cue("hook", HK.gem, "shimmer", 0.4)}
      {/* lema */}
      {cue("lema", LM.menos - 1, "stamp", 0.44)}
      {cue("lema", LM.min, "ding", 0.26)}
      {/* el asalto */}
      {cue("asalto", AS.nav, "ding", 0.34)}
      {cue("asalto", AS.nav + 6, "stamp", 0.34)}
      {cue("asalto", DOOR, "lock", 0.42)}
      {cue("asalto", DOOR + 2, "whoosh", 0.32)}
      {cue("asalto", AS.ent, "tick", 0.3)}
      {cue("asalto", PAN + 1, "whoosh", 0.36)}
      {cue("asalto", AS.cre, "glitch", 0.36)}
      {cue("asalto", SWIPE, "blip", 0.44)}
      {cue("asalto", SWIPE + 2, "ding", 0.42)}
      {cue("asalto", SWIPE + 2, "impact", 0.3)}
      {/* el botín */}
      {cue("botin", LIFT + 1, "riser", 0.24)}
      {cue("botin", BO.cod, "scan", 0.28)}
      {FLYS.map((t) => cue("botin", t, "whoosh", 0.32))}
      {LANDS.map((t, i) => cue("botin", t, "pop", [0.42, 0.46][i]))}
      {LANDS.map((t) => cue("botin", t + 1, "impact", 0.32))}
      {/* tus datos y los pesos */}
      {cue("datos", 6, "scan", 0.28)}
      {cue("datos", SAFE, "ding", 0.42)}
      {cue("datos", SAFE, "impact", 0.3)}
      {cue("datos", PAN2 + 1, "whoosh", 0.34)}
      {cue("datos", ASK, "impact", 0.4)}
      {cue("datos", ASK + 3, "glitch", 0.3)}
      {cue("datos", DA.pes, "stamp", 0.34)}
      {cue("datos", DA.cer, "magic", 0.3)}
      {/* útil */}
      {cue("util", UT.uti - 1, "pop", 0.3)}
      {ROWS.map((r) => cue("util", r.at, "tick", 0.46))}
      {ROWS.map((r) => cue("util", r.at + 1, "pop", 0.3))}
      {cue("util", FX2 + 2, "whoosh", 0.26)}
      {cue("util", FIN, "ding", 0.46)}
      {cue("util", FIN, "impact", 0.28)}
      {/* opinión */}
      {cue("opinion", OP.op - 2, "pop", 0.28)}
      {cue("opinion", OP.pre, "stamp", 0.32)}
      {cue("opinion", DIVE, "whoosh_down", 0.36)}
      {cue("opinion", DEEP, "boom", 0.42)}
      {cue("opinion", DEEP + 1, "impact", 0.4)}
      {/* cierre */}
      {cue("cierre", 10, "pop", 0.26)}
      {TAPS.map((t) => cue("cierre", t, "pop", 0.42))}
      {cue("cierre", TAPS[0] + 3, "ding", 0.32)}
      {cue("cierre", TAPS[1] + 3, "impact", 0.36)}
      {cue("cierre", TAPS[1] + 5, "glitch", 0.26)}
      {cue("cierre", CI.te - 2, "impact", 0.34)}
      {cue("cierre", CI.com, "pop", 0.4)}
    </>
  );
};
