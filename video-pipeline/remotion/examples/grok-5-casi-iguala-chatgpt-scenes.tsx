/**
 * ESCENAS — Grok 5 casi iguala a ChatGPT gastando un tercio (2 ene 2027, segundo vídeo del día; tema pedido).
 * Estructura «retención» (README → Guion): 0-4 s noticia con el titular entero desde el fotograma 0 · «Lo útil» (beta cerrada: pedir plaza en grok.com/grok-5-beta y no
 * pagar Ultra solo por esto) · ranking independiente y la otra cara con la pregunta SÍ/NO en pantalla (MidPoll) · «Mi opinión» · pregunta final.
 * Mundo propio: un lanzamiento espacial. Kit 3D nuevo: cohete3d.tsx (cohetes con el logo real, humo, columnas de gráfico con base cero, torre, tarjeta de embarque, web de
 * acceso recreada, balanza y paletas de jurado) y un corte nuevo en transitions.tsx: «rocket» (un cohete cruza y su humo tapa la pantalla), con «warp» y «glitch».
 * Datos: Artificial Analysis, Intelligence Index v5.1.1 (65, 62, 61, 60 y 59 puntos; coste medio por tarea de 2,98 $ y 9,33 $, que no es la cuota mensual).
 * Grok siempre a la izquierda y ChatGPT a la derecha. Fotos UHD generadas con IA en local (./img.sh). Música a medida: tts/score.py.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { CommentBubble } from "./art";
import { Crowd3D } from "./banco3d";
import { Bot3D } from "./clase3d";
import { Balanza3D, BTN, Columna3D, Embarque3D, Humo3D, Insignia3D, Nave3D, Nota3D, Pala3D, panAt, Torre3D, WebBeta3D } from "./cohete3d";
import { useShake } from "./components";
import { Europa3D } from "./europa3d";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, msToF, popSpring, seg, wordF } from "./lib";
import { Coins3D, Glow3D, Trophy3D, V3 } from "./models3d";
import { FixedLine, GtaFx, HookBadge, MidPoll, NewsBar, SceneDef, SceneProps } from "./news";
import { AiImageNote, UhdPhoto } from "./photo";
import { Cam, projectCam, Reflect3D, Text3D, World3D } from "./print3d";
import { Barrier3D, BrandLogo3D, Confetti3D, Pedestal3D, PriceTag3D } from "./props3d";
import { makeEnter, TRANS_SFX } from "./transitions";

const IMG = "2027-01-02-ia-2"; // ./img.sh stories/2027-01-02-ia-2 (plataforma, pasarela, orbita, control)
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

const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={6} label="NOTICIA IA" date="2 ENE" />;

// ---------- transiciones ----------
const Open = makeEnter("rocket", 1, "#3F8CFF", "#EAF3FF", -11);
const rocketIn = makeEnter("rocket", 1, "#3F8CFF", "#EAF3FF");
const warpIn = makeEnter("warp", 1, BLUE, BLUE_L);
const glitchIn = makeEnter("glitch", 1, RED, BLUE_L);
const rocketDown = makeEnter("rocket", -1, "#FF9A3D", "#FFF0CF");
const warpOut = makeEnter("warp", -1, BLUE, BLUE_L);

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

/** Punto del mundo que cae en el píxel (px, py) a `dist` de la cámara: para anclar un modelo 3D a un titular. */
const spot = (px: number, py: number, c: Cam, dist: number): V3 => {
  const cam = new THREE.Vector3(...c.cam);
  const fwd = new THREE.Vector3(...c.look).sub(cam).normalize();
  const right = fwd.clone().cross(new THREE.Vector3(0, 1, 0)).normalize();
  const up = right.clone().cross(fwd);
  const k = (2 * dist * Math.tan(((c.fov ?? 34) * PI) / 360)) / 1920;
  const p = cam.addScaledVector(fwd, dist).addScaledVector(right, (px - 540) * k).addScaledVector(up, (960 - py) * k);
  return [p.x, p.y, p.z];
};
/** Etiqueta de dos líneas (quién y cuánto) pegada a un punto de la pantalla. */
const Dato: React.FC<{ x: number; y: number; at: number; name: string; n: string; color: string; light?: string; size?: number; pulse?: number; w?: number }> = ({ x, y, at, name, n, color, light = "#FFFFFF", size = 66, pulse = 0, w = 220 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, display: "flex", flexDirection: "column", alignItems: "center", scale: String(popSpring(f, fps, at) * (1 + 0.13 * pulse)) }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 28, lineHeight: 1.2, color: "#fff", background: color, border: `3px solid ${light}`, padding: "2px 16px", borderRadius: 999, whiteSpace: "nowrap" }}>{name}</div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: size, lineHeight: 1.12, color: light, whiteSpace: "nowrap", textShadow: `0 5px 0 ${C.ink}, 0 0 26px ${color}, 0 0 8px #000` }}>{n}</div>
    </div>
  );
};
const GPT = "#0E8F6E";
const GPT_L = "#A6F2DA";
const ICE = "#DCEBFF";

// =====================================================================
// 1. GANCHO — dos cohetes suben casi a la misma altura (61 y 60 puntos); al llegar, cada uno enseña lo que gasta: 9 monedas contra 3
// =====================================================================
const HK = { nue: W("hook", "nuevo"), grok: W("hook", "grok"), casi: W("hook", "casi"), igu: W("hook", "iguala"), gpt: W("hook", "chatgpt"), gas: W("hook", "gastando"), ter: W("hook", "tercio"), end: len("hook", "util") };
const NS = 0.62; // escala de los dos cohetes
const XC = 0.72; // ChatGPT, siempre a la derecha
const XG = -0.72; // Grok, siempre a la izquierda
const Y61 = 0.46; // altura de 61 puntos; la de Grok es la misma por 60/61
const NOSE = 2.35 * NS;
const TOP = HK.igu + 4; // llegan arriba
const climb = (f: number, lag = 0) => lerp(f, 4 + lag, TOP, 0, 1, Easing.bezier(0.55, 0, 0.25, 1));
const hookCam = (f: number): Cam => orbit(keys(f, [0, TOP, HK.gas, HK.end + 8], [-0.12, 0.02, 0.05, -0.08], SINE), keys(f, [0, TOP, TOP + 4, HK.gas, HK.end + 8], [12.6, 11.9, 11.6, 11.8, 11.3]), 1.5, 1142);
const LogoHook: React.FC<{ f: number; cam: Cam; x?: number; y?: number; size?: number }> = ({ f, cam, x = 268, y = 292, size = 0.5 }) => {
  const p = spot(x, y, cam, 9);
  return (
    <group position={p} rotation={[0, Math.atan2(cam.cam[0] - p[0], cam.cam[2] - p[2]) + 0.5 * Math.sin(f / 11), 0]}>
      <BrandLogo3D slug="grok" size={size} depth={0.12} color="#F4F8FF" metal={0.2} rough={0.25} glow={0.55} />
    </group>
  );
};
const HookWorld: React.FC = () => {
  const f = useCurrentFrame();
  const th = 0.42 + 0.5 * lerp(f, 2, 9, 0, 1) - 0.52 * lerp(f, TOP - 6, TOP + 6, 0, 1);
  const win = lerp(f, HK.ter - 2, HK.ter + 5, 0, 1);
  const hov = (k: number) => 0.018 * Math.sin(f / 5 + k) * lerp(f, TOP, TOP + 8, 0, 1);
  return (
    <World3D {...hookCam(f)} warm={WARM} cool={COOL} env={0.72} sunK={1.7} sun={[2.5, 6, 6]} bloom={0.68}>
      <Reflect3D y={0} strength={0.24} size={13} color={FLOOR}>
        {() => (
          <>
            <group position={[XC, Y61 * climb(f) + hov(0), 0]} rotation={[0, -0.16 + 0.1 * Math.sin(f / 17), 0]} scale={NS}>
              <Nave3D marca="chatgpt" thrust={th} seed="c" />
            </group>
            <group position={[XG, ((Y61 * 60) / 61) * climb(f, 1) + hov(2), 0]} rotation={[0, 0.16 + 0.1 * Math.sin(f / 15), 0]} scale={NS}>
              <Nave3D marca="grok" thrust={th} seed="g" glow={0.4 + 0.5 * win} />
            </group>
            <group position={[1.42, 0, 0.4]} scale={0.42}>
              <Coins3D stacks={[9]} at={HK.gas - 10} stagger={1.1} />
            </group>
            <group position={[-1.42, 0, 0.4]} scale={0.42 * (1 + 0.1 * kick(f, HK.ter + 1, 7))}>
              <Coins3D stacks={[3]} at={HK.gas - 6} stagger={2.6} />
            </group>
          </>
        )}
      </Reflect3D>
      {[XC, XG].map((x, i) => (
        <React.Fragment key={x}>
          <Humo3D at={-20 + i * 3} x={x} n={12} spread={1.15} size={0.5} rise={0.12} life={58} seed={`ha${i}`} />
          <Humo3D at={5 + i} x={x} n={13} spread={1.35} size={0.7} rise={0.2} life={46} seed={`hb${i}`} />
        </React.Fragment>
      ))}
      <LogoHook f={f} cam={hookCam(f)} />
      <Ripple at={HK.ter} x={-1.42} z={0.4} r={1.5} color={YES_L} />
      <Glow3D color={GPT} size={4} position={[1.1, 1.2, -2]} opacity={0.5} />
      <Glow3D color={BLUE} size={4.6} position={[-1.1, 1.2, -2]} opacity={0.55 + 0.25 * win} />
    </World3D>
  );
};
const Hook: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(5, 9, 22);
  const b = useShake(HK.ter, 6, 7);
  const cam = hookCam(f);
  const n61 = projectCam([XC, Y61 + NOSE, 0], cam);
  const n60 = projectCam([XG, (Y61 * 60) / 61 + NOSE, 0], cam);
  const line = lerp(f, TOP - 3, TOP + 5, 0, 1, Easing.out(Easing.quad));
  const c9 = projectCam([1.42, 0.7, 0.4], cam);
  const c3 = projectCam([-1.42, 0.3, 0.4], cam);
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <Open>
        <AbsoluteFill style={{ background: NIGHT }}>
          <UhdPhoto dir={IMG} name="plataforma" dur={dur} zoom={[1.1, 1.22]} base={[0, 0]} par={[-18, 46]} dim={0.06} tint={BLUE} />
          {vignette(0.62)}
          <HookWorld />
          {capShade(0.6)}
          <Embers n={24} seed="hk" size={0.8} speed={1.5} opacity={0.65} palette={["#FFF3DC", "#FFC98A", "#6FB1FF"]} />
        </AbsoluteFill>
      </Open>
      {line > 0.01 ? (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <path d={`M ${n60.x - 200 * line} ${n61.y} H ${n61.x + 200 * line}`} stroke={ICE} strokeWidth={6} strokeDasharray="22 14" strokeLinecap="round" opacity={0.9} style={{ filter: `drop-shadow(0 0 10px ${BLUE})` }} />
        </svg>
      ) : null}
      <Shockwave at={TOP} x={n61.x} y={n61.y} color={GPT_L} max={300} width={15} />
      <Shockwave at={TOP + 2} x={n60.x} y={n60.y} color={ICE} max={340} width={17} />
      <Sparks at={TOP + 2} x={n60.x} y={n60.y} seed="ig" n={34} speed={24} colors={["#fff", ICE, BLUE_L]} />
      <Dato x={n61.x + 176} y={n61.y + 18} at={TOP + 1} name="ChatGPT" n="61" color={GPT} light={GPT_L} size={84} />
      <Dato x={n60.x - 176} y={n60.y + 18} at={TOP + 4} name="Grok 5" n="60" color="#101623" light={ICE} size={84} />
      <Dato x={Math.min(906, c9.x)} y={c9.y - 92} at={HK.gas - 2} name="gasta" n="9,33 $" color={GPT} light={GPT_L} size={62} />
      <Dato x={Math.max(176, c3.x)} y={c3.y - 104} at={HK.gas + 2} name="gasta" n="2,98 $" color="#101623" light={YES_L} size={72} pulse={kick(f, HK.ter, 7)} />
      <Sparks at={HK.ter} x={c3.x} y={c3.y + 20} seed="tc" n={30} speed={22} colors={["#fff", YES_L, GOLD_L]} />
      <HookBadge label="ÚLTIMA HORA" date="2 ENE 2027" />
      <Note top={106} />
      <div style={{ position: "absolute", inset: 0, translate: "96px 0" }}>
        <Title text="GROK 5" at={-16} size={190} top={188} tone="white" shine={3} />
      </div>
      <Title text="CASI IGUALA A CHATGPT" at={-16} size={102} top={384} tone="blue" shine={HK.igu} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 494, display: "flex", justifyContent: "center", scale: String(1 + 0.05 * kick(f, HK.gas, 7) + 0.1 * kick(f, HK.ter, 7)) }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 68, lineHeight: 1.16, color: "#04210F", background: `linear-gradient(180deg, #D9FFE8, ${YES} 58%, #139A4E)`, padding: "0 30px 5px", borderRadius: 14, rotate: "-1.5deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 46px ${YES}88`, whiteSpace: "nowrap" }}>GASTANDO UN TERCIO</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1184, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 25, lineHeight: 1.3, color: "#fff", whiteSpace: "nowrap", textShadow: "0 2px 6px #000, 0 0 14px #000" }}>Nota y coste por tarea en las pruebas de Artificial Analysis</div>
      <FixedLine />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LO ÚTIL — todavía es una beta cerrada: pedir plaza en grok.com (tarjeta de embarque «en espera») y no pagar Ultra solo por esto
// =====================================================================
const UT = { util: W("util", "util"), aun: W("util", "aun"), tod: W("util", "todos"), pide: W("util", "pide"), pla: W("util", "plaza"), web: W("util", "web"), gro: W("util", "grok"), nop: W("util", "no", 1), pag: W("util", "pagues"), ult: W("util", "ultra"), solo: W("util", "solo"), esto: W("util", "esto"), end: len("util", "ranking") };
const GO1 = UT.pide - 5; // entra el móvil
const PRESS = UT.pla + 4; // el dedo pulsa «Request beta»
const PASS = PRESS + 5; // sale la tarjeta
const GO2 = UT.nop - 4; // cae la etiqueta de Ultra
const STOP = UT.solo + 1; // tachada
const PS = 1.06; // escala y altura del móvil
const PY = 1.26;
const utCam = (f: number): Cam => orbit(keys(f, [0, GO1, GO2, UT.end + 10], [0.14, 0.02, -0.06, 0.08], SINE), keys(f, [0, GO1, GO1 + 9, GO2, UT.end + 10], [12.9, 12.1, 11.7, 11.6, 11.2]), 1.6, 1128);
const Gente: React.FC<{ d: 1 | -1; out: number }> = ({ d, out }) => {
  const f = useCurrentFrame();
  return (
    <group position={[d * (1.32 + 2.6 * out), 0, 0.5]} rotation={[0, -d * 0.34, 0]}>
      <Crowd3D n={16} cols={4} dx={0.27} dy={0.25} dz={-0.3} s={0.4} mood={(i) => ["#5F7BB8", 0.5 * Math.max(0, Math.sin(f / 5 + i * 1.7 + d))]} />
    </group>
  );
};
const UtWorld: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = lerp(f, GO1 - 2, GO1 + 9, 0, 1, Easing.in(Easing.quad));
  const ph = popSpring(f, fps, GO1);
  const c2 = lerp(f, GO2 - 2, GO2 + 10, 0, 1, EASE_MOVE);
  const press = Math.sin(PI * lerp(f, PRESS - 1, PRESS + 6, 0, 1));
  const ok = lerp(f, PRESS + 3, PRESS + 6, 0, 1);
  const pass = f < PASS ? 0 : popSpring(f, fps, PASS);
  const tag = f < GO2 ? 1 : 1 - lerp(f, GO2, GO2 + 10, 0, 1, Easing.out(Easing.back(1.4)));
  const swing = f < GO2 ? 0 : 0.2 * Math.exp(-(f - GO2) / 24) * Math.sin((f - GO2) / 4.6) + 0.2 * kick(f, STOP, 9) * Math.sin((f - STOP) / 2.2);
  return (
    <World3D {...utCam(f)} warm={WARM} cool={COOL} env={0.72} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.22} size={12} color={FLOOR}>
        {() => (
          <>
            {out < 1 ? (
              <>
                <group position={[0, 0.02 + 3.4 * out, -0.9]} rotation={[0, 0.3 * Math.sin(f / 15), 0]} scale={0.84}>
                  <Nave3D marca="grok" thrust={0.16 + 0.9 * out} seed="u" glow={0.5} />
                </group>
                <Gente d={-1} out={out} />
                <Gente d={1} out={out} />
                <group position={[-0.95 - 3.4 * out, 0, 0.9]} scale={0.58}>
                  <Barrier3D down={lerp(f, UT.aun - 3, UT.aun + 3, 0.25, 1, Easing.out(Easing.back(1.8)))} len={3.5} blink />
                </group>
              </>
            ) : null}
          </>
        )}
      </Reflect3D>
      {f >= GO1 ? (
        <group position={[-0.1 - 0.84 * lerp(f, PASS - 3, PASS + 6, 0, 1, EASE_MOVE) - 0.04 * c2, lerpN(PY, 1.06, c2) - 3.2 * (1 - ph) + 0.02 * Math.sin(f / 9), 0.5]} rotation={[0, 0.2 + 0.08 * Math.sin(f / 14), 0.02]} scale={lerpN(PS, 0.9, c2)}>
          <WebBeta3D press={press} ok={ok} t={f} on={1} />
        </group>
      ) : null}
      {pass > 0 && c2 < 1 ? (
        <group position={[lerpN(-0.6, 0.5, pass) + 3.6 * c2, lerpN(1.0, 1.36, pass) + 0.9 * c2 + 0.03 * Math.sin(f / 8), lerpN(0.2, 0.95, pass)]} rotation={[0.02, -0.2 + 0.1 * Math.sin(f / 13), 0.07 + 0.03 * Math.sin(f / 10) + 0.5 * c2]} scale={lerpN(0.3, 0.88, pass)}>
          <Embarque3D sello={0} />
        </group>
      ) : null}
      {f >= GO2 - 1 ? (
        <group position={[0.6, 2.8 + 2.4 * tag, 0.9]} scale={0.72}>
          <PriceTag3D title="ULTRA" sub="200 $ AL MES" swing={swing} w={2.5} h={1.2} color={f >= STOP ? "#FF8A7C" : "#FFC929"} />
        </group>
      ) : null}
      <Ripple at={UT.aun + 2} z={0.9} r={2.4} color={RED_L} />
      <Glow3D color={f < GO1 ? RED : f < GO2 ? BLUE : GOLD} size={5.6} position={[0, 1.3, -2.2]} opacity={0.5} />
      <Glow3D color={BLUE_L} size={2.4} position={[-0.5, 0.7, 0.2]} opacity={0.5 * kick(f, PRESS, 9)} />
    </World3D>
  );
};
const Util: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(UT.aun + 2, 6, 7);
  const b = useShake(STOP, 8, 9);
  const cam = utCam(f);
  const btn = projectCam([-0.1 + PS * (BTN[0] * 0.98 + BTN[2] * 0.2), PY + PS * BTN[1], 0.5 + PS * BTN[2]], utCam(PRESS));
  const t = projectCam([0.6, 1.13, 0.95], cam);
  const x = lerp(f, STOP - 1, STOP + 3, 0, 1, Easing.out(Easing.quad));
  const fx = interpolate(f, [PRESS - 10, PRESS - 1, PRESS + 6, PRESS + 15], [btn.x + 190, btn.x, btn.x, btn.x + 130], { ...clamp, easing: EASE_MOVE });
  const fy = interpolate(f, [PRESS - 10, PRESS - 1, PRESS + 6, PRESS + 15], [btn.y + 240, btn.y + 2, btn.y + 2, btn.y + 260], { ...clamp, easing: EASE_MOVE });
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <UhdPhoto dir={IMG} name="pasarela" dur={dur} zoom={[1.08, 1.26]} base={[0, 0]} par={[16, -14]} dim={0.22} blur={f >= GO1 ? 1.5 : 0} tint={BLUE} />
      {vignette(0.76)}
      <UtWorld />
      {capShade(0.6)}
      <Embers n={18} seed="ut" size={0.7} speed={0.9} opacity={0.5} palette={EMB} />
      <Shockwave at={PRESS} x={btn.x} y={btn.y} color={ICE} max={380} width={18} />
      <Sparks at={PRESS} x={btn.x} y={btn.y} seed="pr" n={32} speed={24} colors={["#fff", BLUE_L, YES_L]} />
      {f >= PRESS - 10 && f < PRESS + 15 ? <Tap x={fx} y={fy} down={f >= PRESS - 1 && f < PRESS + 5} opacity={interpolate(f, [PRESS + 9, PRESS + 15], [1, 0], clamp)} /> : null}
      {x > 0.01 ? (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <path d={`M ${t.x - 225} ${t.y + 92} L ${t.x - 225 + 450 * x} ${t.y + 92 - 184 * x}`} stroke="#fff" strokeWidth={34} strokeLinecap="round" />
          <path d={`M ${t.x - 225} ${t.y + 92} L ${t.x - 225 + 450 * x} ${t.y + 92 - 184 * x}`} stroke={RED} strokeWidth={22} strokeLinecap="round" />
        </svg>
      ) : null}
      <Shockwave at={STOP + 2} x={t.x} y={t.y} color={RED_L} max={430} width={20} />
      <Sparks at={STOP + 2} x={t.x} y={t.y} seed="st" n={34} speed={26} colors={["#fff", RED_L, GOLD_L]} />
      <Bar active={2} />
      <Note />
      <Pill at={UT.util - 4} size={40} bg={YES} border="#fff" glow={YES} style={{ position: "absolute", left: 0, right: 0, top: 186, rotate: "-2deg" }}>
        LO ÚTIL
      </Pill>
      <Title text="AÚN NO ES PARA TODOS" at={UT.aun - 15} size={110} top={268} out={GO1 - 2} tone="red" shine={UT.tod} />
      <Pill at={UT.aun + 1} size={34} border={RED_L} glow={RED} style={{ position: "absolute", left: 0, right: 0, top: 404, opacity: f >= UT.aun + 1 && f < GO1 - 2 ? 1 : 0 }}>
        Beta: de 1.000 a 10.000 usuarios, según Musk
      </Pill>
      <Title text="PIDE PLAZA EN SU WEB" at={UT.pide - 2} size={112} top={268} out={GO2 - 2} tone="white" shine={UT.web + 2} />
      <Title text="NO PAGUES ULTRA" at={UT.pag - 3} size={138} top={262} tone="gold" shine={UT.ult + 4} />
      <Title text="SOLO POR ESTO" at={UT.solo - 2} size={112} top={402} tone="red" shine={UT.esto + 3} />
      {f >= GO1 + 4 ? (
        <Pill at={GO1 + 4} size={39} bg="rgba(4,12,34,0.96)" border={BLUE_L} style={{ position: "absolute", left: 0, right: 0, top: 1138 }}>
          <span style={{ color: BLUE_L }}>grok.com/grok-5-beta</span>
          <span style={{ fontFamily: FONT_HEAD, fontWeight: 400, fontSize: 40 }}>→</span>
          <span>Request beta</span>
        </Pill>
      ) : null}
      {f >= GO2 + 3 ? (
        <Pill at={GO2 + 3} size={31} border={GOLD_L} glow={GOLD} style={{ position: "absolute", left: 0, right: 0, top: 1216 }}>
          Ultra: el acceso llega por tandas y sin fecha
        </Pill>
      ) : f >= GO1 + 8 ? (
        <Pill at={GO1 + 8} size={28} style={{ position: "absolute", left: 0, right: 0, top: 1216 }}>
          Es una solicitud: no hay fecha ni plaza asegurada
        </Pill>
      ) : null}
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. RANKING — cinco cohetes sobre columnas que nacen en cero (65, 62, 61, 60 y 59 puntos): Grok es el cuarto
// =====================================================================
const RA = { ran: W("ranking", "ranking"), ind: W("ranking", "independiente"), cua: W("ranking", "cuarto"), det: W("ranking", "detras"), cla: W("ranking", "claude"), gpt: W("ranking", "chatgpt"), end: len("ranking", "examen") };
const FX1 = Math.max(1, RA.cua - 29); // el efecto pasa del 5.º al 4.º a los 29 fotogramas
const RANK = [
  { m: "claude", a: "Claude", b: "Opus 5.6", n: 65, c: "#D9683F", l: "#FFD9C6" },
  { m: "claude", a: "Claude", b: "Fable 5.2", n: 62, c: "#D9683F", l: "#FFD9C6" },
  { m: "chatgpt", a: "ChatGPT", b: "GPT-6.3", n: 61, c: "#12A37F", l: GPT_L },
  { m: "grok", a: "Grok 5", b: "beta", n: 60, c: "#3F8CFF", l: ICE },
  { m: "gemini", a: "Gemini 4", b: "Neon", n: 59, c: "#6C7FF0", l: "#DDE3FF" },
] as const;
const DX = 0.79;
const KH = 1.13 / 65; // alto por punto: la escala empieza en cero
const raCam = (f: number): Cam => orbit(keys(f, [0, RA.cua, RA.det, RA.end + 10], [-0.16, 0.0, 0.04, 0.12], SINE), keys(f, [0, 14, RA.cua, RA.cua + 5, RA.end + 10], [14.6, 13.6, 13.3, 12.9, 12.7]), 1.35, 1034);
const raUp = (i: number, f: number) => lerp(f, 3 + i * 2, 20 + i * 3, 0, 1, Easing.out(Easing.back(1.15)));
const raOn = (i: number, f: number) => {
  const me = i === 3 ? lerp(f, RA.cua - 2, RA.cua + 4, 0, 1) * (1 - 0.35 * lerp(f, RA.cla, RA.cla + 6, 0, 1)) : 0;
  const cl = i < 2 ? lerp(f, RA.cla + i * 4 - 2, RA.cla + i * 4 + 3, 0, 1) : 0;
  const gp = i === 2 ? lerp(f, RA.gpt - 2, RA.gpt + 3, 0, 1) : 0;
  return Math.max(0.28 + 0.3 * (1 - lerp(f, RA.cua - 6, RA.cua, 0, 1)), me, cl, gp);
};
const RaWorld: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <World3D {...raCam(f)} warm={WARM} cool={COOL} env={0.72} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.2} size={12} color="#030714">
        {() => (
          <>
            {RANK.map((r, i) => {
              const h = r.n * KH * raUp(i, f);
              const on = raOn(i, f);
              const jump = 0.12 * kick(f, [RA.cla, RA.cla + 4, RA.gpt, RA.cua, 9999][i], 7);
              return (
                <group key={i} position={[(i - 2) * DX, 0, 0]}>
                  <Columna3D h={h} color={r.c} light={r.l} on={on} />
                  <group position={[0, h + 0.03 + jump, 0]} rotation={[0, -0.12 * (i - 2) + 0.12 * Math.sin(f / 15 + i), 0]} scale={0.35 * (i === 3 ? 1 + 0.1 * lerp(f, RA.cua - 2, RA.cua + 4, 0, 1, Easing.out(Easing.back(2))) : 1)}>
                    <Nave3D marca={r.m} thrust={0.1 + 0.5 * (1 - raUp(i, f)) + 0.5 * kick(f, RA.cua, 9) * (i === 3 ? 1 : 0)} seed={`r${i}`} glow={0.25 + 0.5 * on} windows={false} />
                  </group>
                </group>
              );
            })}
          </>
        )}
      </Reflect3D>
      <Ripple at={RA.cua} x={DX} r={1.8} color={ICE} />
      <Ripple at={RA.cla} x={-1.5 * DX} r={1.9} color="#FFC2A3" />
      <Ripple at={RA.gpt} x={0} r={1.5} color={GPT_L} />
      <Glow3D color={f < RA.cla ? BLUE : "#D9683F"} size={5.2} position={[f < RA.cla ? 0.8 : -1, 1.2, -2]} opacity={0.5} />
    </World3D>
  );
};
const Ranking: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(RA.cua, 9, 9);
  const cam = raCam(f);
  const k = projectCam([DX, 60 * KH + 0.45, 0], raCam(RA.cua));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="orbita" dur={dur} zoom={[1.06, 1.18]} base={[0, 0]} par={[-16, 18]} dim={0.1} tint={BLUE} />
      {vignette(0.7)}
      <RaWorld />
      {capShade(0.6)}
      <Embers n={18} seed="ra" size={0.6} speed={0.7} opacity={0.5} palette={EMB} />
      {RANK.map((r, i) => {
        const on = raOn(i, f);
        const p = projectCam([(i - 2) * DX, r.n * KH * 0.52, 0.3], cam);
        const q = projectCam([(i - 2) * DX, 0, 0.4], cam);
        const o = lerp(f, 14 + i * 3, 20 + i * 3, 0, 1);
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: p.x - 100, width: 200, top: p.y - 48, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 78, lineHeight: 1.18, color: "#fff", opacity: o, scale: String((i === 3 ? 1 + 0.16 * lerp(f, RA.cua - 2, RA.cua + 4, 0, 1) : 1) * (1 + 0.14 * kick(f, [RA.cla, RA.cla + 4, RA.gpt, RA.cua, 9999][i], 6))), textShadow: `0 5px 0 ${C.ink}, 0 0 22px ${r.c}, 0 0 8px #000` }}>{r.n}</div>
            <div style={{ position: "absolute", left: q.x - 110, width: 220, top: q.y + 10, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 29, lineHeight: 1.12, color: on > 0.6 ? r.l : "#DCE6FA", opacity: o, textShadow: "0 2px 6px #000, 0 0 12px #000", whiteSpace: "nowrap" }}>
              {r.a}
              <br />
              <span style={{ fontWeight: 800, fontSize: 24, opacity: 0.9 }}>{r.b}</span>
            </div>
          </React.Fragment>
        );
      })}
      <Shockwave at={RA.cua} x={k.x} y={k.y} color={ICE} max={520} width={22} />
      <Sparks at={RA.cua} x={k.x} y={k.y} seed="cu" n={46} speed={30} colors={["#fff", ICE, BLUE_L]} />
      <WhiteFlash at={RA.cua} peak={0.14} dur={5} />
      <Bar active={3} />
      <Note />
      <Pill at={2} size={34} style={{ position: "absolute", left: 0, right: 0, top: 188 }}>
        Ranking independiente · Artificial Analysis
      </Pill>
      <GtaFx name="ia02b-carrera" from={FX1} durationInFrames={Math.max(40, RA.end + 14 - FX1)} style={{ translate: "0px -20px", scale: "0.96" }} />
      <Title text="DETRÁS DE CLAUDE Y CHATGPT" at={RA.det - 2} size={82} top={438} tone="white" shine={RA.cla + 2} />
      <MidPoll at={12} question="¿CAMBIARÍAS CHATGPT POR GROK?" size={46} color={BLUE} light={BLUE_L} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. EL EXAMEN — Grok celebra que gana en ingeniería; el jurado levanta las paletas: son Tesla y SpaceX
// =====================================================================
const EX = { mus: W("examen", "musk"), gan: W("examen", "gana"), ing: W("examen", "ingenieria"), pero: W("examen", "pero"), exa: W("examen", "examenes"), sus: W("examen", "sus"), pro: W("examen", "propias"), emp: W("examen", "empresas"), end: len("examen", "opinion") };
const FX2 = Math.max(4, EX.gan - 12);
const PAL = [EX.exa + 1, EX.exa + 9]; // se levantan las paletas
const exCam = (f: number): Cam => orbit(keys(f, [0, EX.pero, EX.pro, EX.end + 10], [0.16, 0.02, -0.03, -0.14], SINE), keys(f, [0, 14, EX.pero, EX.exa + 4, EX.end + 10], [12.2, 11.4, 11.3, 12.2, 11.8]), 1.55, 1104);
/** Jurado: robot con paleta detrás de una mesita con luz. */
const Juez: React.FC<{ d: 1 | -1; slug: string; logo: string; shell: string; trim: string; band: string; up: number }> = ({ d, slug, logo, shell, trim, band, up }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = f < up ? 0 : popSpring(f, fps, up);
  const wood = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#26385F", metalness: 0.4, roughness: 0.35, clearcoat: 0.8 }), []);
  const led = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  led.color.set(k > 0.5 ? "#FF6A5A" : "#4D9BFF");
  const hx = -d * 0.34;
  const hy = 0.98 + 0.52 * k;
  return (
    <group position={[d * 1.3, 0, 0.35]} rotation={[0, -d * 0.42, 0]} scale={0.66}>
      <Europa3D t={f} seed={d + 3} star={false} shell={shell} trim={trim} band={band} eye="#DCEBFF" mood={k > 0.5 ? "happy" : "on"} look={[-d * 0.25, 0]} pose={{ hands: d > 0 ? [[hx, hy, 0.42], [0.5, 0.86, 0.3]] : [[-0.5, 0.86, 0.3], [hx, hy, 0.42]], squat: 0.06 }} />
      <group position={[hx, hy - 0.02, 0.44]} rotation={[-0.06 + 0.5 * (1 - k), d * 0.1, d * (0.1 + 0.05 * Math.sin(f / 5)) * k]} scale={0.3 + 0.86 * k}>
        {k > 0.02 ? <Pala3D slug={slug} logo={logo} size={slug === "spacex" ? 0.66 : 0.46} /> : null}
      </group>
      <group position={[0, 0.36, 0.52]}>
        <mesh material={wood}>
          <boxGeometry args={[1.24, 0.72, 0.3]} />
        </mesh>
        <mesh material={led} position={[0, 0.33, 0.153]}>
          <boxGeometry args={[1.22, 0.03, 0.01]} />
        </mesh>
        <Text3D text="JURADO" material={led} mode="none" size={0.2} depth={0.012} bevel={0.001} track={0.09} position={[0, -0.02, 0.155]} />
      </group>
    </group>
  );
};
const ExWorld: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const joy = lerp(f, EX.gan - 3, EX.gan + 4, 0, 1) * (1 - lerp(f, EX.pero - 3, EX.pero + 3, 0, 1));
  const arm = lerp(f, EX.gan - 4, EX.gan + 4, 0, 1, Easing.out(Easing.back(1.8)));
  const caught = lerp(f, EX.pero - 3, EX.pero + 7, 0, 1, EASE_MOVE); // lo han pillado: baja el trofeo y se rasca la cabeza
  const hop = 0.12 * joy * Math.abs(Math.sin(f / 3.4));
  const cup = f < EX.gan - 4 ? 0 : popSpring(f, fps, EX.gan - 4);
  const hy = 0.78 + 0.96 * arm;
  const red = lerp(f, PAL[0] - 2, PAL[0] + 4, 0, 1);
  return (
    <World3D {...exCam(f)} warm={WARM} cool={COOL} env={0.72} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={13} color={FLOOR}>
        {() => (
          <>
            <Juez d={-1} slug="tesla" logo="#CC0000" shell="#C9D2E2" trim="#77839B" band="#C4151C" up={PAL[0]} />
            <Juez d={1} slug="spacex" logo="#0A2F5C" shell="#F0F4FB" trim="#8492AD" band="#0B5A96" up={PAL[1]} />
            <group position={[0, 0, -0.25]}>
              <Pedestal3D h={0.4} r={0.58} color={red > 0.5 ? RED : YES} body="#33456F" on={0.5 + 0.5 * joy} />
              <group position={[0, 0.42, 0]} rotation={[0, 0.06 * Math.sin(f / 10), 0]} scale={0.7}>
                <Bot3D t={f} brand="grok" seed={5} mood={joy > 0.4 ? "happy" : red > 0.5 ? "wide" : "on"} look={[red * 0.5 * Math.sin(f / 7), 0]} pose={{ hands: [[lerpN(-0.5 - 0.06 * arm, -0.44, caught), lerpN(hy, 1.5 + 0.05 * Math.sin(f / 2), caught), 0.2], [lerpN(0.5 + 0.06 * arm, 0.66, caught), lerpN(hy, 0.92, caught), lerpN(0.18, 0.3, caught)]], squat: 0.05 + 0.08 * caught, hop }} />
                {cup > 0.02 ? (
                  <group position={[lerpN(0, 0.74, caught), lerpN(hy + hop + 0.24, 1.0, caught), lerpN(0.16, 0.36, caught)]} rotation={[0, 0, -0.16 * caught]} scale={0.3 * cup}>
                    <Trophy3D at={-60} accent={YES} />
                  </group>
                ) : null}
              </group>
            </group>
          </>
        )}
      </Reflect3D>
      <Confetti3D at={EX.gan + 3} n={38} origin={[0, 1.7, 0.2]} colors={["#FFD66B", "#9CF0BD", "#FFFFFF", "#6FB1FF"]} seed="ex" power={0.5} />
      <Ripple at={EX.gan} r={2} color={YES_L} />
      <Ripple at={PAL[0]} x={-1.3} z={0.3} r={1.7} color={RED_L} />
      <Ripple at={PAL[1]} x={1.3} z={0.3} r={1.7} color={RED_L} />
      <Glow3D color={red > 0.5 ? RED : YES} size={5.6} position={[0, 1.4, -2]} opacity={0.45} />
    </World3D>
  );
};
const Examen: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(PAL[0], 8, 8);
  const b = useShake(PAL[1], 8, 8);
  const q = [-1, 1].map((d, i) => projectCam([d * 1.1, 1.35, 0.7], exCam(PAL[i])));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <UhdPhoto dir={IMG} name="control" dur={dur} zoom={[1.24, 1.08]} base={[0, 0]} par={[-20, 18]} dim={0.16} blur={1} tint={f < PAL[0] ? BLUE : RED} />
      {vignette(0.74)}
      <ExWorld />
      {capShade(0.6)}
      <Embers n={20} seed="ex" size={0.7} speed={1} opacity={0.55} palette={EMB} />
      {q.map((p, i) => (
        <React.Fragment key={i}>
          <Shockwave at={PAL[i]} x={p.x} y={p.y} color={RED_L} max={430} width={20} />
          <Sparks at={PAL[i]} x={p.x} y={p.y} seed={`pl${i}`} n={34} speed={26} colors={["#fff", RED_L, GOLD_L]} />
        </React.Fragment>
      ))}
      <Bar active={4} />
      <Note />
      <Pill at={-4} size={34} style={{ position: "absolute", left: 0, right: 0, top: 184 }}>
        {f < EX.pero ? "Lo dice Elon Musk" : "Pruebas de Tesla y SpaceX, difíciles de comprobar"}
      </Pill>
      <GtaFx name="ia02b-examen" from={FX2} durationInFrames={Math.max(40, EX.end + 14 - FX2)} style={{ translate: "0px 12px" }} />
      <MidPoll at={-40} question="¿CAMBIARÍAS CHATGPT POR GROK?" size={46} color={BLUE} light={BLUE_L} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. OPINIÓN — la balanza: con la nota casi empatan (61 y 60); con lo que gasta cada uno, se inclina del todo
// =====================================================================
const OP = { op: W("opinion", "opinion"), imp: W("opinion", "importante"), no: W("opinion", "no"), nota: W("opinion", "nota"), sino: W("opinion", "sino"), gas: W("opinion", "gaste"), men: W("opinion", "menos"), end: len("opinion", "cierre") };
const SWAP = OP.sino - 4; // las notas salen volando
const TIP = OP.gas - 8; // caen las monedas y la balanza se inclina
const tiltAt = (f: number) => {
  const t0 = -0.02 + 0.05 * kick(f, 6, 12) * Math.sin(f / 4);
  if (f < TIP) return t0 * (1 - lerp(f, SWAP, TIP, 0, 1));
  const t = f - TIP;
  return -0.36 * (1 - Math.exp(-t / 5.5) * Math.cos(t / 4.2));
};
const opCam = (f: number): Cam => orbit(keys(f, [0, SWAP, TIP, OP.end + 10], [-0.2, -0.02, 0.05, 0.16], SINE), keys(f, [0, 12, OP.imp - 8, OP.imp + 4, SWAP, TIP + 6, OP.end + 10], [11.6, 10.7, 10.9, 12.7, 12.6, 12.2, 11.9]), 1.7, 1190);
const BS = 0.98;
const OpWorld: React.FC = () => {
  const f = useCurrentFrame();
  const tilt = tiltAt(f);
  const go = lerp(f, SWAP, SWAP + 9, 0, 1, Easing.in(Easing.quad));
  const win = lerp(f, OP.men - 1, OP.men + 6, 0, 1);
  return (
    <World3D {...opCam(f)} warm={WARM} cool={COOL} env={0.78} sunK={1.7} sun={[2.5, 6, 6]} bloom={0.64}>
      <Reflect3D y={0} strength={0.26} size={13} color={FLOOR}>
        {() => (
          <group scale={BS}>
            <Balanza3D
              tilt={tilt}
              left={
                <>
                  {go < 1 ? (
                    <group position={[-2.2 * go, 2.6 * go, 0]} rotation={[0, 0, 2.4 * go]}>
                      <Nota3D text="60" color="#1B2438" />
                    </group>
                  ) : null}
                  <group scale={0.5 * (1 + 0.1 * kick(f, OP.men, 7))}>
                    <Coins3D stacks={[3]} at={TIP - 7} stagger={2} />
                  </group>
                </>
              }
              right={
                <>
                  {go < 1 ? (
                    <group position={[2.2 * go, 2.6 * go, 0]} rotation={[0, 0, -2.4 * go]}>
                      <Nota3D text="61" color={GPT} />
                    </group>
                  ) : null}
                  <group scale={0.5}>
                    <Coins3D stacks={[9]} at={TIP - 9} stagger={1.1} />
                  </group>
                </>
              }
            />
            {([-1, 1] as const).map((d) => {
              const p = panAt(d, tilt);
              return (
                <group key={d} position={[p[0], p[1] + 1.02 + 0.07, 0.12]} rotation={[0, 0.12 * Math.sin(f / 14 + d), 0]}>
                  <Insignia3D marca={d > 0 ? "chatgpt" : "grok"} size={0.86} glow={0.4 + (d < 0 ? 0.5 * win : 0)} />
                </group>
              );
            })}
          </group>
        )}
      </Reflect3D>
      <Confetti3D at={OP.men + 2} n={34} origin={[-1, 1.9, 0.4]} colors={["#FFD66B", "#9CF0BD", "#FFFFFF"]} seed="op" power={0.45} />
      <Ripple at={TIP} x={0} r={2.6} color={GOLD_L} />
      <Glow3D color={GPT} size={4} position={[1.2, 1.3, -2]} opacity={0.45} />
      <Glow3D color={win > 0.4 ? YES : BLUE} size={4.6} position={[-1.2, 1.5, -2]} opacity={0.5} />
    </World3D>
  );
};
const Opinion: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(TIP, 8, 9);
  const cam = opCam(f);
  const tilt = tiltAt(f);
  const P = ([-1, 1] as const).map((d) => {
    const p = panAt(d, tilt);
    return projectCam([p[0] * BS, p[1] * BS - 0.1, 0.5], cam);
  });
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="pasarela" dur={dur} zoom={[1.34, 1.14]} base={[0, 0]} par={[22, -18]} dim={0.24} blur={2} tint={BLUE} />
      {vignette(0.76)}
      <OpWorld />
      {capShade(0.6)}
      <Embers n={22} seed="op" size={0.8} speed={1.2} opacity={0.6} palette={["#FFF3DC", "#FFD98A", "#6FB1FF"]} />
      <Shockwave at={TIP} x={P[1].x} y={P[1].y} color={GOLD_L} max={520} width={22} />
      <Sparks at={TIP} x={P[1].x} y={P[1].y} seed="tp" n={40} speed={28} colors={["#fff", GOLD_L, GOLD]} />
      <Sparks at={OP.men} x={P[0].x} y={P[0].y} seed="mn" n={36} speed={26} colors={["#fff", YES_L, YES]} />
      <Dato x={P[1].x} y={P[1].y + 14} at={9} name="ChatGPT" n={f < TIP - 2 ? "61 puntos" : "9,33 $"} color={GPT} light={GPT_L} size={f < TIP - 2 ? 50 : 70} w={300} />
      <Dato x={P[0].x} y={P[0].y + 14} at={6} name="Grok 5" n={f < TIP - 2 ? "60 puntos" : "2,98 $"} color="#101623" light={f < TIP - 2 ? ICE : YES_L} size={f < TIP - 2 ? 50 : 76} w={300} pulse={kick(f, OP.men, 7)} />
      <Bar active={5} />
      <Note />
      <Pill at={OP.op - 4} size={42} bg={BLUE} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 186, rotate: "-2deg" }}>
        <svg width={38} height={36} viewBox="0 0 38 36">
          <path d="M 6 3 H 32 a 4 4 0 0 1 4 4 V 22 a 4 4 0 0 1 -4 4 H 18 L 9 34 V 26 H 6 a 4 4 0 0 1 -4 -4 V 7 a 4 4 0 0 1 4 -4 Z" fill="#fff" />
          <path d="M 9 11 H 29 M 9 18 H 23" stroke={BLUE} strokeWidth={3.4} strokeLinecap="round" />
        </svg>
        MI OPINIÓN
      </Pill>
      <Title text="LO IMPORTANTE" at={OP.imp - 4} size={112} top={268} out={TIP - 2} tone="white" shine={OP.imp + 4} />
      <Title text="NO ES LA NOTA" at={OP.no - 2} size={136} top={380} out={TIP - 2} tone="red" shine={OP.nota + 2} />
      <Title text="ES QUE GASTE MENOS" at={TIP + 1} size={116} top={294} tone="green" shine={OP.men + 3} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1236, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 24, lineHeight: 1.3, color: "#fff", whiteSpace: "nowrap", opacity: lerp(f, TIP, TIP + 6, 0, 0.92), textShadow: "0 2px 6px #000, 0 0 14px #000" }}>Coste por tarea en las pruebas de Artificial Analysis, no la cuota mensual</div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿cambiarías ChatGPT por Grok? Con el SÍ despega Grok; con el NO, ChatGPT. Al final los dos vuelven a la plataforma (bucle con el gancho)
// =====================================================================
const CI = { cam: W("cierre", "cambiarias"), gpt: W("cierre", "chatgpt"), gro: W("cierre", "grok"), te: W("cierre", "te"), com: W("cierre", "comentarios") };
const TAPS = [CI.gro + 2, CI.gro + 18];
const BACK = CI.com + 8; // los dos aterrizan
const ciCam = (f: number): Cam => orbit(keys(f, [0, 110], [-0.13, 0.12], SINE), keys(f, [0, 16, 110], [13.4, 12.4, 11.8]), 1.6, 956);
const CiWorld: React.FC = () => {
  const f = useCurrentFrame();
  const fly = [
    lerp(f, TAPS[0] + 1, TAPS[0] + 11, 0, 1, Easing.out(Easing.back(1.5))) * (1 - lerp(f, TAPS[1] + 2, TAPS[1] + 14, 0, 1, EASE_MOVE)),
    lerp(f, TAPS[1] + 1, TAPS[1] + 11, 0, 1, Easing.out(Easing.back(1.5))) * (1 - lerp(f, BACK, BACK + 14, 0, 1, EASE_MOVE)),
  ];
  return (
    <World3D {...ciCam(f)} warm={WARM} cool={COOL} env={0.72} sunK={1.65} sun={[2, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {() => (
          <>
            {(["grok", "chatgpt"] as const).map((m, i) => (
              <group key={m} position={[(i ? 1 : -1) * 0.98, 0.3 * fly[i] + 0.015 * Math.sin(f / 5 + i * 2), 0]} rotation={[0, (i ? -1 : 1) * 0.2 + 0.1 * Math.sin(f / 15 + i), 0.03 * fly[i] * Math.sin(f / 3)]} scale={0.6 * (1 + 0.05 * kick(f, TAPS[i], 7))}>
                <Nave3D marca={m} thrust={0.14 + 0.5 * fly[i] + 0.25 * kick(f, TAPS[i], 9)} seed={`z${i}`} glow={0.3 + 0.5 * fly[i]} />
              </group>
            ))}
            {[-1, 1].map((d) => (
              <group key={d} position={[d * 1.86, 0, -0.7]}>
                <Torre3D h={2.1} dir={d > 0 ? -1 : 1} arm={0.25 + 0.75 * fly[d < 0 ? 0 : 1]} t={f + d * 5} />
              </group>
            ))}
          </>
        )}
      </Reflect3D>
      {TAPS.map((t, i) => (
        <Humo3D key={t} at={t} x={(i ? 1 : -1) * 0.98} n={13} spread={0.95} size={0.5} rise={0.15} life={46} seed={`hz${i}`} />
      ))}
      <Confetti3D at={TAPS[0] + 6} n={36} origin={[-0.9, 1.5, 0.5]} colors={["#FFD66B", "#6FB1FF", "#FFFFFF", "#9CF0BD"]} seed="ci" power={0.45} />
      <Ripple at={TAPS[0] + 2} x={-0.98} r={2} color={YES_L} />
      <Ripple at={TAPS[1] + 2} x={0.98} r={2} color={RED_L} />
      <Glow3D color={BLUE} size={4.6} position={[-1.1, 1.1, -2]} opacity={0.4 + 0.35 * fly[0]} />
      <Glow3D color={GPT} size={4.6} position={[1.1, 1.1, -2]} opacity={0.4 + 0.35 * fly[1]} />
    </World3D>
  );
};
const Cierre: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const bx = [294, 786];
  const tapY = 1036;
  const a = useShake(TAPS[0] + 2, 6, 9);
  const b = useShake(TAPS[1] + 2, 6, 9);
  const tx = interpolate(f, [TAPS[0] - 9, TAPS[0] - 2, TAPS[0] + 3, TAPS[1] - 3], [bx[0] - 150, bx[0], bx[0], bx[1]], { ...clamp, easing: EASE_MOVE });
  const ty = tapY + 4 + interpolate(f, [TAPS[0] - 9, TAPS[0] - 2], [170, 0], clamp);
  const press = (at: number) => 1 - 0.1 * Math.sin(interpolate(f, [at, at + 7], [0, PI], clamp));
  const B = [
    { t: "SÍ", n: "Grok 5", c: "#1D9C55", l: YES_L, k: "#101623", kl: ICE },
    { t: "NO", n: "ChatGPT", c: "#D9361E", l: "#FF9C7C", k: GPT, kl: GPT_L },
  ];
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <UhdPhoto dir={IMG} name="plataforma" dur={dur} zoom={[1.28, 1.1]} par={[22, -22]} dim={0.1} tint={BLUE} />
      {vignette(0.72)}
      <CiWorld />
      {capShade(0.62)}
      <Embers n={22} seed="ci" size={0.7} speed={1.2} opacity={0.6} palette={["#FFF3DC", "#FFC98A", "#6FB1FF"]} />
      <Bar active={6} />
      <Note />
      <Title text="¿CAMBIARÍAS CHATGPT" at={-1} size={112} top={196} tone="white" shine={CI.gpt + 4} />
      <Title text="POR GROK?" at={CI.gpt} size={160} top={304} tone="blue" shine={CI.gro + 4} />
      {B.map((p, i) => (
        <React.Fragment key={p.t}>
          <div style={{ position: "absolute", left: bx[i] - 200, width: 400, top: tapY - 56, height: 112, borderRadius: 28, background: `linear-gradient(180deg, ${p.l}, ${p.c} 45%)`, color: "#fff", border: "4px solid rgba(255,255,255,0.65)", fontFamily: FONT_HEAD, fontSize: 84, lineHeight: "102px", textAlign: "center", textShadow: "0 5px 0 rgba(0,0,0,0.35)", boxShadow: `0 10px 0 ${C.ink}, 0 0 40px ${p.c}aa`, scale: String(press(TAPS[i])), opacity: lerp(f, 2 + i * 3, 8 + i * 3, 0, 1) }}>{p.t}</div>
          <div style={{ position: "absolute", left: bx[i] - 200, width: 400, top: tapY - 118, display: "flex", justifyContent: "center", opacity: lerp(f, 4 + i * 3, 10 + i * 3, 0, 1) }}>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, lineHeight: 1.2, color: "#fff", background: p.k, border: `3px solid ${p.kl}`, padding: "1px 20px", borderRadius: 999 }}>{p.n}</div>
          </div>
        </React.Fragment>
      ))}
      {TAPS.map((t, i) => (
        <React.Fragment key={t}>
          <Shockwave at={t} x={bx[i]} y={tapY} color={B[i].l} max={300} width={16} />
          <Sparks at={t} x={bx[i]} y={tapY} seed={`tp${i}`} n={20} speed={20} dur={16} colors={["#fff", B[i].l]} />
        </React.Fragment>
      ))}
      {f >= TAPS[0] - 9 && f < TAPS[1] + 18 ? <Tap x={tx} y={ty} down={TAPS.some((t) => f >= t - 2 && f < t + 4)} opacity={interpolate(f, [TAPS[1] + 8, TAPS[1] + 18], [1, 0], clamp)} /> : null}
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const t0 = CI.com - 4 + k * 5;
        const p = lerp(f, t0, t0 + 46, 0, 1, Easing.bezier(0.2, 0.6, 0.4, 1));
        if (f < t0) return null;
        const x = [120, 960, 540, 850, 210, 640][k];
        return (
          <div key={k} style={{ position: "absolute", left: x - 80, top: 770 - p * 330, opacity: Math.min(1, (1 - p) * 2.4), rotate: `${Math.sin(f / 6 + k) * 10}deg`, scale: String(0.55 + 0.45 * Math.min(1, p * 5)) }}>
            <CommentBubble w={160} color={BLUE} />
          </div>
        );
      })}
      <Tag at={CI.te - 2} top={1128} size={80}>
        TE LEO EN COMENTARIOS
      </Tag>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1246, textAlign: "center", whiteSpace: "nowrap", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 22, lineHeight: 1.3, color: "#fff", opacity: lerp(f, 6, 16, 0, 0.85), textShadow: "0 2px 6px #000" }}>
        Fuentes: x.ai · Artificial Analysis · DataCamp · 9to5Mac · The Decoder
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada 1080×1920; zona clave y 240-1680)
// =====================================================================
const thCam: Cam = orbit(-0.04, 10.8, 1.5, 1098, 0);
const ThumbWorld: React.FC = () => (
  <World3D {...thCam} warm={WARM} cool={COOL} env={0.8} sunK={1.8} sun={[2.5, 6, 6]} bloom={0.7}>
    <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
      {() => (
        <>
          <group position={[-0.68, 0.62, 0.3]} rotation={[0, 0.14, 0.03]} scale={0.83}>
            <Nave3D marca="grok" thrust={0.5} seed="t1" glow={0.6} />
          </group>
          <group position={[0.68, 0.665, 0.3]} rotation={[0, -0.14, -0.03]} scale={0.83}>
            <Nave3D marca="chatgpt" thrust={0.5} seed="t2" glow={0.45} />
          </group>
          <group position={[-1.36, 0, 0.9]} scale={0.42}>
            <Coins3D stacks={[3]} at={-90} stagger={0} />
          </group>
          <group position={[1.4, 0, 0.9]} scale={0.42}>
            <Coins3D stacks={[9]} at={-90} stagger={0} />
          </group>
        </>
      )}
    </Reflect3D>
    <Humo3D at={-26} x={-0.68} z={-0.3} n={15} spread={1.2} size={0.46} rise={0.1} life={90} seed="t1" />
    <Humo3D at={-26} x={0.68} z={-0.3} n={15} spread={1.2} size={0.46} rise={0.1} life={90} seed="t2" />
    <Glow3D color={BLUE} size={5.6} position={[-1.1, 1.4, -2]} opacity={0.7} />
    <Glow3D color={GPT} size={5.2} position={[1.1, 1.4, -2]} opacity={0.6} />
  </World3D>
);
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <UhdPhoto dir={IMG} name="plataforma" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0} tint={BLUE} />
    {vignette(0.5)}
    <ThumbWorld />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,8,24,0) 54%, rgba(3,8,24,0.9) 64%, rgba(3,8,24,0.985) 100%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1112, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <MetalText text="GROK 5" size={276} top="#FFFFFF" mid="#EAF3FF" bot="#A9BEDF" shineAt={-100} glow="rgba(31,95,240,0.8)" />
      <div style={{ marginTop: 4 }}>
        <MetalText text="CASI IGUALA A CHATGPT" size={112} top="#F2F9FF" mid="#8FC4FF" bot="#1F7BFF" shineAt={-100} glow={BLUE} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1560, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 88, lineHeight: 1.14, color: "#04210F", background: `linear-gradient(180deg, #D9FFE8, ${YES} 58%, #139A4E)`, padding: "0 36px 6px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${YES}88`, whiteSpace: "nowrap" }}>GASTANDO UN TERCIO</div>
    </div>
    <AiImageNote top={1712} text="FONDO GENERADO CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "util", firstSeg: "util", C: Util, Enter: rocketIn, overlap: TEAR, sfx: null },
  { key: "ranking", firstSeg: "ranking", C: Ranking, Enter: warpIn, overlap: TEAR, sfx: null },
  { key: "examen", firstSeg: "examen", C: Examen, Enter: glitchIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: rocketDown, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: warpOut, overlap: TEAR, sfx: null },
];

const CUTS: [string, string, number][] = [
  ["util", TRANS_SFX.rocket, 0.5],
  ["ranking", TRANS_SFX.warp, 0.5],
  ["examen", TRANS_SFX.glitch, 0.46],
  ["opinion", TRANS_SFX.rocket, 0.46],
  ["cierre", TRANS_SFX.warp, 0.46],
];
export const SfxCues: React.FC = () => {
  const g = (id: string, f: number) => (id === "hook" ? 0 : sceneF(id)) + f;
  const cue = (id: string, f: number, src: string, volume: number) => <Sfx key={`${id}-${f}-${src}`} at={g(id, f)} src={src} volume={volume} />;
  return (
    <>
      {CUTS.map(([id, src, v]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={v} />
      ))}
      {cue("util", 2, "whoosh", 0.34)}
      {cue("opinion", 2, "whoosh_down", 0.34)}
      {/* gancho: encendido, subida, 61 y 60, monedas */}
      {cue("hook", 0, "boom", 0.36)}
      {cue("hook", 2, "roar", 0.34)}
      {cue("hook", Math.max(3, TOP - 18), "whoosh", 0.3)}
      {cue("hook", TOP, "ding", 0.36)}
      {cue("hook", TOP + 3, "ding", 0.3)}
      {[0, 3, 6, 9].map((t) => cue("hook", HK.gas - 8 + t, "tick", 0.3))}
      {cue("hook", HK.gas + 2, "pop", 0.32)}
      {cue("hook", HK.ter, "cash", 0.46)}
      {/* útil: barrera, despegue, móvil, pulsación, tarjeta, etiqueta y tachón */}
      {cue("util", UT.util - 3, "pop", 0.26)}
      {cue("util", UT.aun - 2, "barrier", 0.42)}
      {cue("util", UT.aun + 3, "impact", 0.36)}
      {cue("util", GO1 - 2, "roar", 0.22)}
      {cue("util", GO1 + 1, "whoosh", 0.3)}
      {cue("util", PRESS, "pop", 0.44)}
      {cue("util", PRESS + 4, "ding", 0.38)}
      {cue("util", PASS + 1, "print", 0.32)}
      {cue("util", PASS + 4, "flutter", 0.26)}
      {cue("util", GO2 + 1, "whoosh_down", 0.32)}
      {cue("util", GO2 + 9, "snap", 0.3)}
      {cue("util", STOP, "slash", 0.36)}
      {cue("util", STOP + 2, "stamp", 0.42)}
      {/* ranking: columnas, cuarto puesto, Claude y ChatGPT */}
      {RANK.map((_, i) => cue("ranking", 8 + i * 3, "blip", 0.24))}
      {cue("ranking", RA.cua - 1, "impact", 0.44)}
      {cue("ranking", RA.cua, "crown", 0.34)}
      {cue("ranking", RA.cla, "pop", 0.32)}
      {cue("ranking", RA.cla + 4, "pop", 0.28)}
      {cue("ranking", RA.gpt, "pop", 0.34)}
      {/* examen: «superado», trofeo y paletas */}
      {cue("examen", FX2 + 12, "stamp", 0.4)}
      {cue("examen", EX.gan + 1, "crown", 0.34)}
      {PAL.map((t) => cue("examen", t, "impact", 0.4))}
      {PAL.map((t) => cue("examen", t - 3, "whoosh", 0.24))}
      {cue("examen", PAL[1] + 4, "glitch", 0.22)}
      {/* opinión: notas fuera, monedas, balanza */}
      {cue("opinion", OP.op - 3, "pop", 0.28)}
      {cue("opinion", OP.nota - 3, "stamp", 0.3)}
      {cue("opinion", SWAP, "whoosh", 0.32)}
      {[-6, -3, 0].map((t) => cue("opinion", TIP + t, "tick", 0.3))}
      {cue("opinion", TIP, "cash", 0.4)}
      {cue("opinion", TIP + 2, "collapse", 0.28)}
      {cue("opinion", OP.men, "ding", 0.42)}
      {/* cierre */}
      {cue("cierre", CI.gpt, "stamp", 0.26)}
      {TAPS.map((t) => cue("cierre", t, "pop", 0.42))}
      {TAPS.map((t) => cue("cierre", t + 1, "roar", 0.22))}
      {cue("cierre", TAPS[0] + 6, "ding", 0.34)}
      {cue("cierre", CI.te - 2, "impact", 0.28)}
      {cue("cierre", CI.com, "pop", 0.4)}
    </>
  );
};
