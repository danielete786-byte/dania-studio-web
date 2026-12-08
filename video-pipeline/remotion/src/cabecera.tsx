/**
 * CABECERA ANIMADA DEL PERFIL DE TIKTOK — DanIA Studio (@dania.studio.es), 8 dic 2026.
 *
 * El perfil nuevo de TikTok pone una imagen o un vídeo de fondo arriba del todo, DETRÁS de la interfaz: los botones en las
 * esquinas de arriba, el nombre grande abajo a la izquierda y la foto de perfil abajo a la derecha (y la app recorta una
 * franja ancha). Por eso esto es un fondo: lo importante va en el centro, no lleva texto grande ni audio, y es un BUCLE
 * PERFECTO de 30 s (900 fotogramas): todo lo que se mueve es periódico con ese periodo, así que el último fotograma
 * enlaza con el primero.
 *
 * Idea, «el estudio dorado»: el monograma DA de su logo 3D real (solo los nodos mono_* del GLB de la web; el nombre ya lo
 * pone TikTok encima) flota bajo luces de escenario, como el escenario de su cabecera anterior. Desde él salen pistas de
 * circuito doradas (los nodos de circuito de su propio logo) por las que corren pulsos hasta los bordes, y a su alrededor
 * orbitan sus servicios: vídeos, webs, apps e IA. Cada 7,5 s, un golpe: barrido de luz por el metal, onda en el suelo y
 * ráfaga de pulsos por todas las pistas; a mitad del bucle, el monograma da una vuelta completa.
 */
import React, { useMemo } from "react";
import { useLoader } from "@react-three/fiber";
import { AbsoluteFill, Easing, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clamp, FONT_HEAD } from "./lib";
import { Stage3D } from "./models3d";

export const LOOP = 900; // 30 s a 30 fps
const BEAT = 225; // un golpe cada 7,5 s (4 por bucle)
const TAU = Math.PI * 2;
// espacio de diseño 16:9 (la composición puede ser de otro tamaño: se escala entera)
const W = 1920;
const H = 1080;
const CX = 960;
const CY = 500; // centro del monograma (un poco por encima del medio: abajo van el nombre y la foto)
const HORIZON = 700;

const GOLD = "#D4A537"; // dorados de la web (tailwind.config.js)
const GOLD_L = "#F2C94C";
const GOLD_D = "#B8862B";
const GOLD_XL = "#FFE7A8";
const INK = "#060507";

/** Fase periódica: k vueltas completas por bucle. */
const ph = (f: number, k = 1) => (TAU * k * f) / LOOP;
const wrap = (v: number, n: number) => ((v % n) + n) % n;
const sinceBeat = (f: number) => wrap(f, BEAT);
const beatGlow = (f: number, decay = 12) => Math.exp(-sinceBeat(f) / decay);
const EASE = Easing.bezier(0.65, 0, 0.35, 1);

type Pt = [number, number];
const polyLen = (pts: Pt[]) => pts.reduce<number[]>((acc, p, i) => (i === 0 ? [0] : [...acc, acc[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])]), []);
const polyAt = (pts: Pt[], L: number[], p: number): Pt => {
  const target = Math.max(0, Math.min(1, p)) * L[L.length - 1];
  let i = 1;
  while (i < L.length - 1 && L[i] < target) i++;
  const t = (target - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]);
  return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
};

// =====================================================================
// FONDO: luz cálida y bokeh dorado
// =====================================================================
const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const g = Math.min(1, 0.78 + 0.08 * Math.sin(ph(frame, 2)) + 0.14 * beatGlow(frame, 18));
  const bokeh = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        x: random(`cb-x${i}`) * W,
        y: 60 + random(`cb-y${i}`) * 820,
        r: 30 + random(`cb-r${i}`) * 90,
        o: 0.05 + random(`cb-o${i}`) * 0.12,
        k: 1 + Math.floor(random(`cb-k${i}`) * 3),
        p: random(`cb-p${i}`) * TAU,
        bl: 8 + random(`cb-b${i}`) * 22,
      })),
    [],
  );
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 62% 72% at 50% 44%, rgba(78,54,16,${g.toFixed(3)}) 0%, rgba(31,22,9,0.97) 40%, ${INK} 80%)` }}>
      {bokeh.map((b, i) => {
        const x = b.x + 40 * Math.sin(ph(frame, b.k) + b.p);
        const y = b.y + 26 * Math.cos(ph(frame, b.k) + b.p * 1.3);
        const o = b.o * (0.6 + 0.4 * Math.sin(ph(frame, b.k + 1) + b.p));
        return (
          <div
            key={i}
            style={{ position: "absolute", left: x - b.r, top: y - b.r, width: b.r * 2, height: b.r * 2, borderRadius: "50%", background: `radial-gradient(circle, ${GOLD_XL} 0%, ${GOLD} 50%, rgba(0,0,0,0) 72%)`, opacity: o, filter: `blur(${b.bl.toFixed(1)}px)` }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// =====================================================================
// LUCES DE ESCENARIO (conos que barren despacio y se encienden en cada golpe)
// =====================================================================
const BEAMS = [
  { x: 280, a: 20, w: 6.5, k: 1, p: 0.3 },
  { x: 690, a: 9, w: 5.2, k: 2, p: 1.7 },
  { x: 960, a: 0, w: 7.5, k: 1, p: 3.1 },
  { x: 1230, a: -9, w: 5.2, k: 2, p: 4.4 },
  { x: 1640, a: -20, w: 6.5, k: 1, p: 5.6 },
];
const Beams: React.FC = () => {
  const frame = useCurrentFrame();
  const flash = beatGlow(frame, 10);
  const L = 1500;
  const beams = BEAMS.map((b) => {
    const a = ((b.a + 13 * Math.sin(ph(frame, b.k) + b.p)) * Math.PI) / 180;
    const w = (b.w * Math.PI) / 180;
    const o: Pt = [b.x, -170];
    const p1: Pt = [o[0] + L * Math.sin(a - w), o[1] + L * Math.cos(a - w)];
    const p2: Pt = [o[0] + L * Math.sin(a + w), o[1] + L * Math.cos(a + w)];
    const end: Pt = [o[0] + L * Math.sin(a), o[1] + L * Math.cos(a)];
    const op = 0.2 + 0.06 * Math.sin(ph(frame, b.k + 2) + b.p) + 0.28 * flash;
    return { o, p1, p2, end, op };
  });
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
      <defs>
        <filter id="cab-beam" x="-30%" y="-10%" width="160%" height="120%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
        {beams.map((b, i) => (
          <linearGradient key={i} id={`cab-bg${i}`} gradientUnits="userSpaceOnUse" x1={b.o[0]} y1={b.o[1]} x2={b.end[0]} y2={b.end[1]}>
            <stop offset="0" stopColor={GOLD_XL} stopOpacity={0.9} />
            <stop offset="0.35" stopColor={GOLD_L} stopOpacity={0.38} />
            <stop offset="0.72" stopColor={GOLD} stopOpacity={0.08} />
            <stop offset="1" stopColor={GOLD} stopOpacity={0} />
          </linearGradient>
        ))}
      </defs>
      {beams.map((b, i) => (
        <polygon key={i} points={[b.o, b.p1, b.p2].map((q) => q.join(",")).join(" ")} fill={`url(#cab-bg${i})`} opacity={b.op} filter="url(#cab-beam)" />
      ))}
    </svg>
  );
};

// =====================================================================
// PISTAS DE CIRCUITO (salen del monograma hacia los bordes; pulsos dorados las recorren)
// =====================================================================
const RIGHT: Pt[][] = [
  [[1150, 392], [1330, 392], [1390, 332], [1700, 332], [1745, 287], [1920, 287]],
  [[1185, 455], [1520, 455], [1575, 510], [1785, 510]],
  [[1195, 532], [1430, 532], [1490, 592], [1920, 592]],
  [[1160, 612], [1300, 612], [1350, 662], [1640, 662]],
  [[1120, 352], [1235, 352], [1295, 292], [1520, 292], [1575, 237], [1845, 237]],
  [[1205, 493], [1920, 493]],
];
const TRACES: Pt[][] = [...RIGHT, ...RIGHT.map((t) => t.map(([x, y]) => [W - x, y] as Pt))];
const TRACE_DATA = TRACES.map((pts, i) => ({
  pts,
  L: polyLen(pts),
  d: "M " + pts.map(([x, y]) => `${x} ${y}`).join(" L "),
  k: 2 + (i % 4), // pulsos por bucle (periodo 450/300/225/180 fotogramas: divide 900)
  phase: random(`cab-tr${i}`),
  pad: pts[pts.length - 1][0] > 40 && pts[pts.length - 1][0] < W - 40,
}));
const PULSE_T = 62; // fotogramas que tarda un pulso en recorrer su pista

const Comet: React.FC<{ d: string; head: Pt; p: number; tail: number; bright: number }> = ({ d, head, p, tail, bright }) => {
  const fade = interpolate(p, [0, 0.06, 0.9, 1], [0, 1, 1, 0], clamp) * bright;
  if (fade <= 0.01) return null;
  return (
    <g opacity={fade}>
      <path d={d} fill="none" stroke={GOLD_L} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={`${tail} 2`} strokeDashoffset={tail - p} opacity={0.45} filter="url(#cab-glow)" />
      <path d={d} fill="none" stroke={GOLD_XL} strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray={`${tail} 2`} strokeDashoffset={tail - p} />
      <circle cx={head[0]} cy={head[1]} r={16} fill="url(#cab-head)" />
      <circle cx={head[0]} cy={head[1]} r={4} fill="#FFFFFF" />
    </g>
  );
};

const Circuits: React.FC = () => {
  const frame = useCurrentFrame();
  const sb = sinceBeat(frame);
  const burst = sb / 48; // ráfaga de cada golpe: todas las pistas a la vez
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <filter id="cab-glow" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <radialGradient id="cab-head">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.3" stopColor={GOLD_XL} stopOpacity={0.9} />
          <stop offset="1" stopColor={GOLD} stopOpacity={0} />
        </radialGradient>
      </defs>
      {TRACE_DATA.map((t, i) => (
        <g key={`b${i}`}>
          <path d={t.d} fill="none" stroke={GOLD_D} strokeWidth={7} strokeLinejoin="round" opacity={0.12} filter="url(#cab-glow)" />
          <path d={t.d} fill="none" stroke="#9C7630" strokeWidth={2.4} strokeLinejoin="round" opacity={0.55} />
          {t.pts.slice(1, -1).map((q, j) => (
            <circle key={j} cx={q[0]} cy={q[1]} r={3.6} fill={GOLD_D} opacity={0.75} />
          ))}
        </g>
      ))}
      {TRACE_DATA.map((t, i) => {
        // pulso propio de la pista
        const P = LOOP / t.k;
        const tt = wrap(frame + t.phase * P, P);
        const p = tt / PULSE_T;
        const own = p <= 1 ? <Comet d={t.d} head={polyAt(t.pts, t.L, p)} p={p} tail={0.2} bright={0.9} /> : null;
        const ring = burst <= 1 ? <Comet d={t.d} head={polyAt(t.pts, t.L, burst)} p={burst} tail={0.32} bright={1} /> : null;
        // la almohadilla del final se enciende cuando llega un pulso
        const hit = Math.max(interpolate(p, [0.92, 1, 1.25], [0, 1, 0], clamp), interpolate(burst, [0.92, 1, 1.25], [0, 1, 0], clamp));
        const end = t.pts[t.pts.length - 1];
        return (
          <g key={`p${i}`}>
            {own}
            {ring}
            {t.pad ? (
              <g>
                <circle cx={end[0]} cy={end[1]} r={9} fill={INK} stroke={GOLD} strokeWidth={2.4} />
                <circle cx={end[0]} cy={end[1]} r={4} fill={GOLD_XL} opacity={0.35 + 0.65 * hit} />
                {hit > 0.02 ? <circle cx={end[0]} cy={end[1]} r={9 + 22 * hit} fill="url(#cab-head)" opacity={hit} /> : null}
              </g>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};

// =====================================================================
// SUELO DE ESCENARIO (rejilla en perspectiva que avanza; onda en cada golpe)
// =====================================================================
const Floor: React.FC = () => {
  const frame = useCurrentFrame();
  const sb = sinceBeat(frame);
  const ring = interpolate(sb, [0, 44], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const scroll = wrap(frame, 150) / 150;
  const VP: Pt = [CX, HORIZON - 70];
  const rows = Array.from({ length: 9 }, (_, j) => {
    const z = (j + scroll) / 9;
    return { y: HORIZON + (H - HORIZON) * z * z, o: 0.06 + 0.3 * z };
  });
  const cols = Array.from({ length: 25 }, (_, i) => i - 12);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: HORIZON, bottom: 0, background: "linear-gradient(180deg, rgba(18,13,6,0.55) 0%, rgba(8,6,3,0.92) 55%, rgba(4,3,2,0.98) 100%)" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="cab-floor">
            <rect x={0} y={HORIZON} width={W} height={H - HORIZON} />
          </clipPath>
          <radialGradient id="cab-pool">
            <stop offset="0" stopColor={GOLD_XL} stopOpacity={0.55} />
            <stop offset="0.45" stopColor={GOLD} stopOpacity={0.22} />
            <stop offset="1" stopColor={GOLD} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="cab-hz" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={GOLD} stopOpacity={0} />
            <stop offset="0.5" stopColor={GOLD_XL} stopOpacity={0.9} />
            <stop offset="1" stopColor={GOLD} stopOpacity={0} />
          </linearGradient>
        </defs>
        <g clipPath="url(#cab-floor)">
          {cols.map((c) => (
            <line key={c} x1={VP[0]} y1={VP[1]} x2={CX + c * 190} y2={H} stroke={GOLD} strokeWidth={1.4} opacity={0.2 * (1 - Math.abs(c) / 14)} />
          ))}
          {rows.map((r, j) => (
            <line key={j} x1={0} y1={r.y} x2={W} y2={r.y} stroke={GOLD} strokeWidth={1.3} opacity={r.o} />
          ))}
        </g>
        <rect x={0} y={HORIZON - 1} width={W} height={2} fill="url(#cab-hz)" opacity={0.7} />
        {/* charco de luz bajo el monograma */}
        <ellipse cx={CX} cy={HORIZON + 14} rx={460} ry={58} fill="url(#cab-pool)" opacity={0.75 + 0.25 * beatGlow(frame, 14)} />
        {/* onda de cada golpe */}
        {sb < 44 ? <ellipse cx={CX} cy={HORIZON + 14} rx={130 + 920 * ring} ry={16 + 120 * ring} fill="none" stroke={GOLD_XL} strokeWidth={1 + 3 * (1 - ring)} opacity={0.85 * (1 - ring)} /> : null}
      </svg>
    </AbsoluteFill>
  );
};

// =====================================================================
// SERVICIOS EN ÓRBITA (vídeos, webs, apps, IA)
// =====================================================================
const SERVICES = [
  { key: "video", label: "VÍDEOS" },
  { key: "web", label: "WEBS" },
  { key: "app", label: "APPS" },
  { key: "ia", label: "IA" },
] as const;
type ServiceKey = (typeof SERVICES)[number]["key"];

const Glyph: React.FC<{ kind: ServiceKey; size: number }> = ({ kind, size }) => {
  const st = { fill: "none", stroke: GOLD_XL, strokeWidth: 3.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      {kind === "video" ? (
        <>
          <rect x={7} y={13} width={50} height={38} rx={8} {...st} />
          <path d="M 27 23 L 41 32 L 27 41 Z" fill={GOLD_L} stroke={GOLD_XL} strokeWidth={2} strokeLinejoin="round" />
        </>
      ) : null}
      {kind === "web" ? (
        <>
          <rect x={6} y={10} width={52} height={44} rx={7} {...st} />
          <path d="M 6 22 L 58 22" {...st} />
          <circle cx={13} cy={16} r={1.8} fill={GOLD_XL} />
          <circle cx={19} cy={16} r={1.8} fill={GOLD_XL} />
          <circle cx={25} cy={16} r={1.8} fill={GOLD_XL} />
          <rect x={13} y={29} width={22} height={7} rx={3.5} fill={GOLD_L} />
          <path d="M 13 43 L 51 43 M 13 48 L 40 48" {...st} strokeWidth={2.6} opacity={0.75} />
        </>
      ) : null}
      {kind === "app" ? (
        <>
          <rect x={18} y={5} width={28} height={54} rx={7} {...st} />
          <path d="M 28 11 L 36 11" {...st} strokeWidth={2.6} />
          <rect x={24} y={19} width={7} height={7} rx={2} fill={GOLD_L} />
          <rect x={33} y={19} width={7} height={7} rx={2} fill={GOLD_XL} opacity={0.8} />
          <rect x={24} y={29} width={7} height={7} rx={2} fill={GOLD_XL} opacity={0.8} />
          <rect x={33} y={29} width={7} height={7} rx={2} fill={GOLD_L} />
          <path d="M 25 46 L 39 46" {...st} strokeWidth={2.6} opacity={0.75} />
        </>
      ) : null}
      {kind === "ia" ? (
        <>
          <path d="M 28 8 C 30 22 36 28 50 30 C 36 32 30 38 28 52 C 26 38 20 32 6 30 C 20 28 26 22 28 8 Z" fill={GOLD_L} stroke={GOLD_XL} strokeWidth={2} strokeLinejoin="round" />
          <path d="M 49 6 C 50 11 52 13 57 14 C 52 15 50 17 49 22 C 48 17 46 15 41 14 C 46 13 48 11 49 6 Z" fill={GOLD_XL} />
          <circle cx={50} cy={50} r={3.4} fill={GOLD_XL} />
        </>
      ) : null}
    </svg>
  );
};

// Órbita inclinada (lado derecho más alto): así los iconos no se paran justo detrás de los botones del perfil, que están
// a la altura del monograma (el lápiz a la izquierda y los tres botones a la derecha).
const ORBIT = { rx: 615, ry: 170, tilt: -0.16 };
const orbitOf = (f: number, i: number) => {
  const th = ph(f, 1) + Math.PI / 4 + (i * TAU) / 4;
  const c = Math.cos(th);
  const s = Math.sin(th);
  const ex = ORBIT.rx * s;
  const ey = ORBIT.ry * c;
  const ct = Math.cos(ORBIT.tilt);
  const st = Math.sin(ORBIT.tilt);
  return { x: CX + ex * ct - ey * st, y: CY + ex * st + ey * ct, depth: (c + 1) / 2, front: c > 0, side: s };
};

const OrbitIcons: React.FC<{ layer: "back" | "front" }> = ({ layer }) => {
  const frame = useCurrentFrame();
  const items = SERVICES.map((sv, i) => ({ sv, i, o: orbitOf(frame, i) }))
    .filter((it) => (layer === "front" ? it.o.front : !it.o.front))
    .sort((a, b) => a.o.depth - b.o.depth);
  return (
    <>
      {/* anillo de la órbita (solo detrás: delante lo tapa el monograma) */}
      {layer === "back" ? (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <ellipse cx={CX} cy={CY} rx={ORBIT.rx} ry={ORBIT.ry} transform={`rotate(${((ORBIT.tilt * 180) / Math.PI).toFixed(2)} ${CX} ${CY})`} fill="none" stroke={GOLD} strokeWidth={1.6} opacity={0.22} strokeDasharray="4 10" />
        </svg>
      ) : null}
      {items.map(({ sv, o }) => {
        const sc = 0.6 + 0.4 * o.depth;
        const size = 124 * sc;
        const glow = 10 + 36 * o.depth;
        const labelO = interpolate(Math.abs(o.side), [0.3, 0.75], [0, 1], clamp) * (0.55 + 0.45 * o.depth);
        const right = o.side > 0;
        return (
          <div key={sv.key} style={{ position: "absolute", left: o.x, top: o.y, opacity: 0.55 + 0.45 * o.depth, filter: o.depth < 0.45 ? `blur(${((0.45 - o.depth) * 6).toFixed(2)}px)` : undefined }}>
            <div
              style={{
                position: "absolute",
                left: -size / 2,
                top: -size / 2,
                width: size,
                height: size,
                borderRadius: "50%",
                background: "radial-gradient(circle at 35% 30%, #3d2d10 0%, #150f07 62%, #0a0705 100%)",
                boxShadow: `0 0 0 ${(3.2 * sc).toFixed(2)}px ${GOLD}, 0 0 ${glow.toFixed(1)}px ${GOLD}99, inset 0 0 ${(18 * sc).toFixed(1)}px rgba(255,220,140,0.28)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Glyph kind={sv.key} size={size * 0.56} />
            </div>
            {labelO > 0.01 ? (
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  [right ? "left" : "right"]: size / 2 + 16 * sc,
                  translate: "0 -50%",
                  fontFamily: FONT_HEAD,
                  fontSize: 48 * sc, // en el perfil la cabecera se ve a ~0,47x: 48 px quedan como el texto pequeño de la app
                  letterSpacing: "0.08em",
                  color: GOLD_L,
                  textShadow: `0 3px 0 ${INK}, 0 0 18px ${INK}`,
                  whiteSpace: "nowrap",
                  opacity: labelO,
                }}
              >
                {sv.label}
              </div>
            ) : null}
          </div>
        );
      })}
    </>
  );
};

// =====================================================================
// MONOGRAMA 3D (solo el DA del logo de la web)
// =====================================================================
const dracoPath = staticFile("draco/draco_decoder.js").replace("draco_decoder.js", "");

const Monogram: React.FC<{ width: number }> = ({ width }) => {
  const gltf = useLoader(GLTFLoader, staticFile("brand/dania-logo-3d.glb"), (loader) => {
    const draco = new DRACOLoader();
    draco.setDecoderPath(dracoPath);
    (loader as GLTFLoader).setDRACOLoader(draco);
  });
  const obj = useMemo(() => {
    const root = gltf.scene.clone(true);
    const isMono = (o: THREE.Object3D | null): boolean => (o ? o.name.startsWith("mono_") || isMono(o.parent) : false);
    const drop: THREE.Object3D[] = [];
    root.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && !isMono(o)) drop.push(o);
    });
    drop.forEach((o) => o.parent?.remove(o));
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    root.position.sub(c);
    const g = new THREE.Group();
    g.add(root);
    g.scale.setScalar(width / size.x);
    return g;
  }, [gltf, width]);
  return <primitive object={obj} />;
};

const MonoRig: React.FC = () => {
  const frame = useCurrentFrame();
  const sb = sinceBeat(frame);
  const flipT = interpolate(wrap(frame, LOOP), [450, 484], [0, 1], { ...clamp, easing: EASE });
  const flip = flipT > 0 && flipT < 1 ? TAU * flipT : 0; // una vuelta completa a mitad del bucle (2π ≡ 0)
  const pulse = 1 + 0.045 * Math.exp(-sb / 9) * Math.sin(Math.min(Math.PI, (sb / 16) * Math.PI));
  return (
    <group position={[0, 0.06 * Math.sin(ph(frame, 3)), 0]} rotation={[0.07 * Math.sin(ph(frame, 2)), 0.32 * Math.sin(ph(frame, 1)) + flip, 0]} scale={pulse}>
      <Monogram width={3.25} />
    </group>
  );
};

/** Luz que barre el metal en cada golpe. */
const SweepLight: React.FC = () => {
  const frame = useCurrentFrame();
  const sb = sinceBeat(frame);
  const x = interpolate(sb, [0, 44], [-5.5, 5.5], clamp);
  return <pointLight position={[x, 0.9, 3.2]} color={GOLD_XL} intensity={sb < 48 ? 120 : 0} distance={14} decay={2} />;
};

/** Destello anamórfico cuando el barrido pasa por el centro. */
const Flare: React.FC = () => {
  const frame = useCurrentFrame();
  const sb = sinceBeat(frame);
  const x = CX + interpolate(sb, [0, 44], [-430, 430], clamp);
  const o = sb < 48 ? Math.max(0, 1 - Math.abs(x - CX) / 330) * 0.7 : 0;
  if (o <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, mixBlendMode: "screen", pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: x - 520, top: CY - 3, width: 1040, height: 6, borderRadius: 3, background: `linear-gradient(90deg, rgba(0,0,0,0) 0%, ${GOLD_XL} 50%, rgba(0,0,0,0) 100%)`, opacity: o, filter: "blur(1.5px)" }} />
      <div style={{ position: "absolute", left: x - 90, top: CY - 90, width: 180, height: 180, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,247,225,0.9) 0%, ${GOLD_L}55 35%, rgba(0,0,0,0) 70%)`, opacity: o }} />
    </div>
  );
};

// =====================================================================
// POLVO DORADO (sube y vuelve a entrar por abajo: periodo exacto del bucle)
// =====================================================================
const Dust: React.FC<{ layer: "back" | "front" }> = ({ layer }) => {
  const frame = useCurrentFrame();
  const n = layer === "back" ? 64 : 14;
  const parts = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => {
        const s = `cab-d${layer}${i}`;
        return {
          x: random(`${s}x`) * W,
          y: random(`${s}y`) * H,
          up: 1 + Math.floor(random(`${s}u`) * 2), // vueltas verticales por bucle
          ax: 15 + random(`${s}a`) * 45,
          k: 1 + Math.floor(random(`${s}k`) * 3),
          p: random(`${s}p`) * TAU,
          r: layer === "back" ? 1.4 + random(`${s}r`) * 3.2 : 5 + random(`${s}r`) * 9,
          o: layer === "back" ? 0.3 + random(`${s}o`) * 0.6 : 0.18 + random(`${s}o`) * 0.3,
        };
      }),
    [n, layer],
  );
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {parts.map((d, i) => {
        const y = wrap(d.y - (d.up * H * frame) / LOOP, H + 40) - 20;
        const x = d.x + d.ax * Math.sin(ph(frame, d.k) + d.p);
        const tw = 0.55 + 0.45 * Math.sin(ph(frame, d.k * 3) + d.p * 2);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - d.r,
              top: y - d.r,
              width: d.r * 2,
              height: d.r * 2,
              borderRadius: "50%",
              background: `radial-gradient(circle, #FFF6DA 0%, ${GOLD_L} 45%, rgba(0,0,0,0) 72%)`,
              opacity: d.o * tw,
              filter: layer === "front" ? "blur(3px)" : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Viñeta y grano (el grano cambia cada fotograma con 6 semillas: 900 es múltiplo de 6). */
const Finish: React.FC = () => {
  const frame = useCurrentFrame();
  const seed = frame % 6;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 78% 82% at 50% 46%, rgba(0,0,0,0) 56%, rgba(0,0,0,0.62) 100%)" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id={`cab-n${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
        </filter>
        <rect width={W} height={H} filter={`url(#cab-n${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

// =====================================================================
// COMPOSICIÓN
// =====================================================================
export const CabeceraPerfil: React.FC = () => {
  const { width } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", scale: String(width / W) }}>
        <Backdrop />
        <Beams />
        <Circuits />
        <Floor />
        <OrbitIcons layer="back" />
        <Dust layer="back" />
        <Stage3D left={CX - 560} top={CY - 400} width={1120} height={800} fov={28} camera={[0, 0, 9]} fade={0} accent={GOLD_L} light={GOLD_XL} env={1.15}>
          <MonoRig />
          <SweepLight />
        </Stage3D>
        <Flare />
        <OrbitIcons layer="front" />
        <Dust layer="front" />
        <Finish />
      </div>
    </AbsoluteFill>
  );
};
