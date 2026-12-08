/**
 * PROMO: «DanIA Studio — webs y tiendas, apps a medida y automatización» (TikTok promocional, 8 dic 2026).
 * Brief del usuario (guion de locución exacto y textos en pantalla, en este orden):
 * - Gancho: un móvil rodeado de notas, pedidos y horarios; «¿Tu negocio depende de 20 mensajes?».
 * - Web y tienda (su imagen 1): barrido del portátil al móvil; se busca y se elige un producto; «Webs y tiendas online».
 * - App a medida (su imagen 2): se acerca a la tablet y pasa de registrar un reto a revisar el informe; «Apps a medida».
 * - Automatización (su imagen 3): línea dorada formulario → hoja de registro → resumen; «Menos tareas repetidas».
 * - Cierre: fondo oscuro, «DanIA Studio» (su logo 3D real: public/brand/dania-logo-3d.glb, copiado de /public/logo de
 *   la web, con el texto en blanco como en su logo original) y «Escríbeme "DEMO" por privado», legible más de 3 s.
 * Negro, blanco y dorado (los dorados de la web: #D4A537, #F2C94C, #B8862B), luz cálida y detalles 3D. Nada de robots ni
 * de empezar con el logo. Las tres imágenes son maquetas del usuario: solo se mueve la cámara (sin deformarlas) y todo lo
 * añadido (textos, toques, selección, línea dorada…) va encima, en edición. Sin clientes, cifras ni testimonios
 * inventados: los mensajes y notas del gancho son genéricos. Borde derecho e inferior libres para la interfaz de TikTok.
 * Música: el lecho propio del canal (tts/audio_fx.py, sin derechos de terceros), bajo durante la voz (Video.tsx).
 */
import React, { useMemo } from "react";
import { useLoader } from "@react-three/fiber";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MaskLine, punch, useShake } from "./components";
import { Embers, lerp, sceneF, Sfx, Shockwave, Slam, Sparks, TEAR, WhiteFlash } from "./fx";
import { clamp, EASE_MOVE, FONT_BODY, FONT_HAND, FONT_HEAD, msToF, popSpring, seg, wordF, wordMs } from "./lib";
import { SceneDef, SceneProps } from "./news";
import { Hero3D, Stage3D } from "./models3d";
import { makeEnter, TRANS_SFX } from "./transitions";

const IMG = "2026-12-08-promo-dania"; // las 3 imágenes del usuario escaladas a 2160×3840 (ver script.json → imagenes_usuario)

const GOLD = "#D4A537"; // dorados de la web (tailwind.config.js: gold, goldl, goldd)
const GOLD_L = "#F2C94C";
const GOLD_D = "#B8862B";
const GOLD_XL = "#FFE7A8";
const INK = "#060507";
const GOLDS: [string, string, string] = ["#FFFFFF", GOLD_XL, GOLD_L];
const GOLD_GRAD = `linear-gradient(180deg, ${GOLD_XL} 0%, ${GOLD_L} 38%, ${GOLD} 72%, ${GOLD_D} 100%)`;

// corte del tema (marca premium, pantallas y móviles): diafragma dorado que gira a un lado y al otro
const irisR = makeEnter("iris", 1, GOLD, GOLD_XL);
const irisL = makeEnter("iris", -1, GOLD, GOLD_XL);

// =====================================================================
// CÁMARA SOBRE LAS IMÁGENES DEL USUARIO (coordenadas medidas en el original de 941×1672)
// =====================================================================
type Cam = { cx: number; cy: number; s: number };
type P = [number, number];
const BW = 941;
const BH = 1672;
const K = 1080 / BW; // a pantalla completa
const mixCam = (a: Cam, b: Cam, p: number): Cam => ({ cx: a.cx + (b.cx - a.cx) * p, cy: a.cy + (b.cy - a.cy) * p, s: a.s * Math.pow(b.s / a.s, p) });
const toFrame = (cam: Cam, bx: number, by: number) => ({ x: 540 + (bx - cam.cx) * K * cam.s, y: 960 + (by - cam.cy) * K * cam.s });

/** La imagen se mueve entera (sin deformarse); los hijos van en coordenadas del original y se mueven con ella. */
const Shot: React.FC<{ name: string; cam: Cam; blur?: number; children?: React.ReactNode }> = ({ name, cam, blur = 0, children }) => {
  const k = K * cam.s;
  const left = 540 - cam.cx * k;
  const top = 960 - cam.cy * k;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: INK }}>
      <Img src={staticFile(`img/${IMG}/${name}.jpg`)} style={{ position: "absolute", left, top, width: BW * k, height: BH * k, maxWidth: "none", filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined }} />
      <div style={{ position: "absolute", left, top, width: BW, height: BH, transformOrigin: "0 0", scale: String(k) }}>{children}</div>
    </AbsoluteFill>
  );
};

/** Recorte de la imagen (para la miniatura que vuela al carrito). */
const Crop: React.FC<{ name: string; box: [number, number, number, number]; w: number; radius?: number }> = ({ name, box, w, radius = 12 }) => {
  const sc = w / (box[2] - box[0]);
  return (
    <div style={{ position: "relative", width: w, height: (box[3] - box[1]) * sc, overflow: "hidden", borderRadius: radius }}>
      <Img src={staticFile(`img/${IMG}/${name}.jpg`)} style={{ position: "absolute", left: -box[0] * sc, top: -box[1] * sc, width: BW * sc, height: BH * sc, maxWidth: "none" }} />
    </div>
  );
};

/** Polígono con esquinas redondeadas (las tarjetas del móvil se ven en perspectiva). */
const roundPoly = (pts: P[], r: number) => {
  const n = pts.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const u = (a: P, b: P): P => {
      const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
      return [(a[0] - b[0]) / l, (a[1] - b[1]) / l];
    };
    const v1 = u(p0, p1);
    const v2 = u(p2, p1);
    const a = `${(p1[0] + v1[0] * r).toFixed(1)} ${(p1[1] + v1[1] * r).toFixed(1)}`;
    const b = `${(p1[0] + v2[0] * r).toFixed(1)} ${(p1[1] + v2[1] * r).toFixed(1)}`;
    d += `${i === 0 ? "M" : " L"} ${a} Q ${p1[0]} ${p1[1]} ${b}`;
  }
  return d + " Z";
};

// curva suave (Catmull-Rom) por puntos de paso + punto a una fracción de su longitud
const catmull = (pts: P[], n = 14): P[] => {
  const out: P[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
};
const cumLen = (pts: P[]) => pts.reduce<number[]>((acc, p, i) => (i === 0 ? [0] : [...acc, acc[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])]), []);
const pointAt = (pts: P[], L: number[], p: number): P => {
  const target = Math.max(0, Math.min(1, p)) * L[L.length - 1];
  let i = 1;
  while (i < L.length - 1 && L[i] < target) i++;
  const t = (target - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]);
  return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
};

// =====================================================================
// PIEZAS COMUNES
// =====================================================================
const Check: React.FC<{ size: number; color?: string; w?: number }> = ({ size, color = "#fff", w = 6 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <path d="M 8 21 L 17 30 L 33 11" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CalendarIcon: React.FC<{ size: number; color?: string }> = ({ size, color = GOLD_D }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <rect x={5} y={8} width={30} height={27} rx={5} fill="none" stroke={color} strokeWidth={3.5} />
    <path d="M 5 16 L 35 16 M 13 4 L 13 11 M 27 4 L 27 11" stroke={color} strokeWidth={3.5} strokeLinecap="round" />
    <circle cx={14} cy={24} r={2.4} fill={color} />
    <circle cx={21} cy={24} r={2.4} fill={color} />
    <circle cx={28} cy={24} r={2.4} fill={color} />
  </svg>
);

// avión de papel (mensaje privado)
const PlaneIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <path d="M 4 19 L 36 5 L 27 35 L 19 24 Z" fill={GOLD_L} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M 19 24 L 36 5" stroke={INK} strokeWidth={2.5} />
  </svg>
);

const DocIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size * 0.8} height={size} viewBox="0 0 32 40">
    <path d="M 3 2 L 21 2 L 29 10 L 29 38 L 3 38 Z" fill="#fff" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M 21 2 L 21 10 L 29 10" fill="none" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
    <rect x={8} y={26} width={4} height={7} fill={GOLD_D} />
    <rect x={14} y={21} width={4} height={12} fill={GOLD} />
    <rect x={20} y={16} width={4} height={17} fill={GOLD_L} />
  </svg>
);

/** Toque en pantalla (círculo blanco con halo dorado). */
const TapDot: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <div style={{ position: "absolute", left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: 40, background: "rgba(255,255,255,0.3)", border: "6px solid #fff", boxShadow: `0 0 0 4px ${INK}, 0 0 34px ${GOLD_L}`, scale: String(down ? 0.78 : 1), opacity }} />
);

/** El dedo llega a (x, y) y toca en `at`. */
const useTap = (at: number, from: P, to: { x: number; y: number }) => {
  const frame = useCurrentFrame();
  const m = interpolate(frame, [at - 14, at - 2], [0, 1], { ...clamp, easing: EASE_MOVE });
  return {
    show: frame >= at - 14 && frame < at + 16,
    x: from[0] + (to.x - from[0]) * m,
    y: from[1] + (to.y - from[1]) * m,
    down: frame >= at - 1 && frame < at + 4,
    opacity: interpolate(frame, [at + 8, at + 16], [1, 0], clamp),
  };
};

/** Aviso de la app (blanco con check dorado). */
const Toast: React.FC<{ at: number; x: number; y: number; until?: number; children: React.ReactNode }> = ({ at, x, y, until, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const out = until === undefined ? 1 : interpolate(frame, [until, until + 6], [1, 0], clamp);
  if (out <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(popSpring(frame, fps, at) * (0.7 + 0.3 * out)), opacity: out, display: "flex", alignItems: "center", gap: 14, padding: "10px 30px 10px 12px", borderRadius: 999, background: "rgba(255,255,255,0.97)", boxShadow: `0 16px 34px rgba(0,0,0,0.5), 0 0 0 3px ${GOLD}, 0 0 40px ${GOLD}88`, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: INK, whiteSpace: "nowrap" }}>
      <div style={{ width: 50, height: 50, borderRadius: 25, background: GOLD_GRAD, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Check size={32} color={INK} />
      </div>
      {children}
    </div>
  );
};

/** Etiqueta pequeña dorada (pasos de la automatización). */
const Tag: React.FC<{ at: number; x: number; y: number; n: number; children: React.ReactNode }> = ({ at, x, y, n, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(popSpring(frame, fps, at)), display: "flex", alignItems: "center", gap: 10, padding: "6px 20px 6px 8px", borderRadius: 999, background: "rgba(10,8,6,0.88)", border: `3px solid ${GOLD_L}`, boxShadow: `0 0 26px ${GOLD}99`, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 26, letterSpacing: "0.06em", color: "#fff", whiteSpace: "nowrap" }}>
      <div style={{ width: 34, height: 34, borderRadius: 17, background: GOLD_GRAD, color: INK, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>{n}</div>
      {children}
    </div>
  );
};

/** Título de cada servicio (texto añadido en edición) + nota «maqueta de ejemplo». */
const SceneTitle: React.FC<{ at: number; children: React.ReactNode; top?: number; size?: number; note?: string }> = ({ at, children, top = 168, size = 96, note }) => {
  const frame = useCurrentFrame();
  const bar = interpolate(frame, [at + 4, at + 16], [0, 1], { ...clamp, easing: EASE_MOVE });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <MaskLine delay={at} size={size} shadow={INK}>
        {children}
      </MaskLine>
      <div style={{ marginTop: 2, height: 7, width: 240 * bar, borderRadius: 4, background: GOLD_GRAD, boxShadow: `0 0 18px ${GOLD}` }} />
      {note ? (
        <div style={{ marginTop: 10, padding: "5px 16px 5px 19px", borderRadius: 999, background: "rgba(6,5,7,0.72)", border: `1.5px solid ${GOLD}88`, fontFamily: FONT_BODY, fontWeight: 800, fontSize: 20, letterSpacing: "0.2em", color: "rgba(255,255,255,0.9)", opacity: interpolate(frame, [at + 8, at + 16], [0, 1], clamp) }}>{note}</div>
      ) : null}
    </div>
  );
};

/** Sombra arriba (títulos) y abajo (subtítulos) para que el texto se lea sobre las imágenes claras. */
const Shade: React.FC<{ top?: number; bottom?: number }> = ({ top = 0.62, bottom = 0.55 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,${top}) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 60%, rgba(0,0,0,${bottom}) 100%)`, pointerEvents: "none" }} />
);

/** Fondo oscuro con luz cálida, bokeh dorado y el arco dorado de la marca. */
const WarmBg: React.FC<{ seed: string; glowY?: number }> = ({ seed, glowY = 44 }) => {
  const frame = useCurrentFrame();
  const dots = Array.from({ length: 16 }, (_, i) => {
    const r = 24 + random(`${seed}r${i}`) * 80;
    const y0 = random(`${seed}y${i}`) * 2100;
    const sp = 0.3 + random(`${seed}s${i}`) * 0.7;
    return {
      r,
      x: random(`${seed}x${i}`) * 1080 + Math.sin(frame / 40 + i) * 12,
      y: (((y0 - frame * sp) % 2100) + 2100) % 2100 - 90,
      o: 0.05 + random(`${seed}o${i}`) * 0.14,
      bl: 6 + random(`${seed}b${i}`) * 18,
    };
  });
  const p = (frame % 150) / 150;
  const arc = "M -80 1600 A 1300 1300 0 0 1 980 -60";
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 55% at 50% ${glowY}%, #2e200b 0%, #160f08 45%, ${INK} 82%)` }}>
      {dots.map((d, i) => (
        <div key={i} style={{ position: "absolute", left: d.x - d.r, top: d.y - d.r, width: d.r * 2, height: d.r * 2, borderRadius: "50%", background: `radial-gradient(circle, ${GOLD_XL} 0%, ${GOLD} 52%, rgba(0,0,0,0) 72%)`, opacity: d.o, filter: `blur(${d.bl.toFixed(1)}px)` }} />
      ))}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id={`${seed}arc`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor={GOLD_D} stopOpacity={0} />
            <stop offset="0.5" stopColor={GOLD_L} stopOpacity={0.9} />
            <stop offset="1" stopColor={GOLD_D} stopOpacity={0} />
          </linearGradient>
          <filter id={`${seed}blur`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="12" />
          </filter>
        </defs>
        <path d={arc} fill="none" stroke={`url(#${seed}arc)`} strokeWidth={18} filter={`url(#${seed}blur)`} opacity={0.5} />
        <path d={arc} fill="none" stroke={`url(#${seed}arc)`} strokeWidth={3} />
        <path d={arc} fill="none" stroke="#FFF6D8" strokeWidth={5} pathLength={1} strokeDasharray="0.05 0.95" strokeDashoffset={-p} strokeLinecap="round" opacity={0.85} />
      </svg>
    </AbsoluteFill>
  );
};

// =====================================================================
// 1. GANCHO — móvil rodeado de notas, pedidos y horarios; los mensajes no paran: «¿Tu negocio depende de 20 mensajes?»
// =====================================================================
const MSGS: { t: string; out?: boolean }[] = [
  { t: "¿Tenéis hueco el martes?" },
  { t: "Te paso el pedido por aquí" },
  { t: "2 camisetas, talla M" },
  { t: "¿A qué hora es el entreno?" },
  { t: "Ahora lo miro", out: true },
  { t: "Cambio la reserva al jueves" },
  { t: "¿Me lo guardas hasta el sábado?" },
  { t: "¿Puedo pagar al recogerlo?" },
  { t: "¿Al final cuántos sois?" },
  { t: "Vale, te confirmo luego", out: true },
  { t: "¿Hacéis envíos?" },
  { t: "¿Sigue en pie lo de las 6?" },
  { t: "Perdona, ¿me confirmas?" },
  { t: "¿Me mandas la ubicación?" },
];
const msgAt = (i: number) => -26 + i * 8;

const PHONE_W = 380;
const PHONE_H = 780;

const ChatScreen: React.FC<{ count: number }> = ({ count }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #19161c 0%, #0e0d11 100%)" }}>
      <div style={{ position: "absolute", left: 30, right: 30, top: 15, display: "flex", justifyContent: "space-between", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 18, color: "#fff" }}>
        <span>18:30</span>
        <span style={{ letterSpacing: 3, fontSize: 12, paddingTop: 4 }}>●●●●</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 56, height: 66, display: "flex", alignItems: "center", gap: 12, padding: "0 22px", borderBottom: "1px solid rgba(255,255,255,0.09)" }}>
        <div style={{ flex: 1, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, color: "#fff" }}>Mensajes</div>
        <div style={{ minWidth: 54, height: 42, padding: "0 12px", borderRadius: 21, background: GOLD_GRAD, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 25, color: INK }}>{count}</div>
      </div>
      <div style={{ position: "absolute", left: 14, right: 14, top: 128, bottom: 78, display: "flex", flexDirection: "column", justifyContent: "flex-end", overflow: "hidden" }}>
        {MSGS.map((m, i) => {
          const a = msgAt(i);
          if (frame < a) return null;
          const s = spring({ frame: frame - a, fps, config: { damping: 14, stiffness: 200, mass: 0.6 } });
          return (
            <div key={i} style={{ display: "flex", justifyContent: m.out ? "flex-end" : "flex-start", maxHeight: 130 * s, marginTop: 10 * Math.min(1, s), opacity: Math.min(1, s * 1.4), flexShrink: 0 }}>
              <div
                style={{
                  maxWidth: "80%",
                  padding: "10px 16px",
                  borderRadius: 20,
                  borderBottomLeftRadius: m.out ? 20 : 6,
                  borderBottomRightRadius: m.out ? 6 : 20,
                  background: m.out ? GOLD_GRAD : "#FFFFFF",
                  color: INK,
                  fontFamily: FONT_BODY,
                  fontWeight: 800,
                  fontSize: 22,
                  lineHeight: 1.25,
                  scale: String(0.8 + 0.2 * s),
                  transformOrigin: m.out ? "right bottom" : "left bottom",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.35)",
                }}
              >
                {m.t}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 16, right: 16, bottom: 16, height: 48, borderRadius: 24, background: "rgba(255,255,255,0.09)", display: "flex", alignItems: "center", padding: "0 20px", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 18, color: "rgba(255,255,255,0.45)" }}>Escribe un mensaje…</div>
    </AbsoluteFill>
  );
};

// móvil con marco dorado (como el de la imagen de la tienda)
const PhoneBody: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ width: PHONE_W, height: PHONE_H, borderRadius: 62, padding: 7, background: "linear-gradient(135deg, #6a4912 0%, #f7df9a 20%, #a8792a 42%, #f2d283 66%, #5a3d0e 100%)", boxShadow: "0 60px 110px rgba(0,0,0,0.8), 0 0 80px rgba(212,165,55,0.3)" }}>
    <div style={{ width: "100%", height: "100%", borderRadius: 55, background: "#050505", padding: 9 }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 46, overflow: "hidden" }}>
        {children}
        <div style={{ position: "absolute", left: "50%", top: 12, width: 104, height: 30, marginLeft: -52, borderRadius: 15, background: "#000" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 30%)" }} />
      </div>
    </div>
  </div>
);

/** Tarjeta flotante en 3D (entra con muelle, flota y se balancea). */
const Float: React.FC<{ x: number; y: number; rot: number; at: number; seed: number; ry?: number; children: React.ReactNode }> = ({ x, y, rot, at, seed, ry = 0, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        translate: `${Math.sin(frame / 23 + seed) * 8}px ${Math.cos(frame / 19 + seed * 1.7) * 10}px`,
        transform: `perspective(1200px) rotateY(${ry + Math.sin(frame / 31 + seed) * 6}deg) rotateZ(${rot + Math.sin(frame / 29 + seed) * 2}deg)`,
        scale: String(popSpring(frame, fps, at)),
        opacity: frame >= at ? 1 : 0,
        filter: "drop-shadow(0 26px 28px rgba(0,0,0,0.6))",
      }}
    >
      {children}
    </div>
  );
};

const StickyNote: React.FC = () => (
  <div style={{ position: "relative", width: 290, padding: "26px 24px 22px", background: "linear-gradient(170deg, #FFF9E2 0%, #F4E2AC 100%)", borderRadius: 6, fontFamily: FONT_HAND, color: "#2A2112" }}>
    <div style={{ position: "absolute", left: 100, top: -16, width: 92, height: 30, background: "rgba(212,165,55,0.7)", rotate: "-4deg" }} />
    <div style={{ fontSize: 40, lineHeight: 1 }}>PEDIDOS</div>
    {["2 camisetas M", "Balón talla 5", "¿Pagado?"].map((t) => (
      <div key={t} style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 12, fontSize: 27 }}>
        <div style={{ width: 22, height: 22, border: "3px solid #2A2112", borderRadius: 4, flexShrink: 0 }} />
        {t}
      </div>
    ))}
  </div>
);

const ScheduleCard: React.FC = () => (
  <div style={{ width: 262, padding: "18px 22px 20px", background: "#FFFFFF", borderRadius: 18, fontFamily: FONT_BODY, color: INK, boxShadow: `inset 0 0 0 3px ${GOLD}` }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 900, fontSize: 24, letterSpacing: "0.08em", color: GOLD_D }}>
      <CalendarIcon size={30} />
      HORARIOS
    </div>
    {[
      ["LUN", "18:00"],
      ["MIÉ", "19:30"],
      ["VIE", "17:00"],
      ["SÁB", "10:00"],
    ].map(([d, h], i) => (
      <div key={d} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10, fontWeight: 800, fontSize: 25 }}>
        <span>{d}</span>
        {i === 1 ? (
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontFamily: FONT_HAND, fontSize: 23, color: GOLD_D, rotate: "-7deg" }}>¿20:00?</span>
            <span style={{ fontSize: 19, textDecoration: "line-through", textDecorationThickness: 3, color: "#9a948a" }}>{h}</span>
          </span>
        ) : (
          <span>{h}</span>
        )}
      </div>
    ))}
  </div>
);

const Receipt: React.FC = () => (
  <div style={{ position: "relative", width: 250, padding: "20px 22px 34px", background: "#FFFFFF", fontFamily: FONT_BODY, color: INK, clipPath: "polygon(0 0, 100% 0, 100% 97%, 92% 100%, 84% 97%, 76% 100%, 68% 97%, 60% 100%, 52% 97%, 44% 100%, 36% 97%, 28% 100%, 20% 97%, 12% 100%, 4% 97%, 0 100%)" }}>
    <div style={{ fontWeight: 900, fontSize: 26, letterSpacing: "0.14em" }}>PEDIDO</div>
    <div style={{ borderTop: "2px dashed #bbb", margin: "10px 0 4px" }} />
    {[0.92, 0.7, 0.82, 0.5].map((w, i) => (
      <div key={i} style={{ height: 12, width: `${w * 100}%`, background: "#E6E1D8", borderRadius: 6, marginTop: 11 }} />
    ))}
    <div style={{ position: "absolute", right: 12, bottom: 30, rotate: "-12deg", border: `4px solid ${GOLD_D}`, color: GOLD_D, fontWeight: 900, fontSize: 21, padding: "2px 10px", borderRadius: 8, letterSpacing: "0.06em", background: "rgba(255,255,255,0.85)" }}>PENDIENTE</div>
  </div>
);

const HandNote: React.FC = () => (
  <div style={{ position: "relative", width: 226, padding: "24px 20px 20px", background: "#FFFDF5", borderRadius: 4, fontFamily: FONT_HAND, fontSize: 29, lineHeight: 1.15, color: "#2A2112" }}>
    <div style={{ position: "absolute", left: "50%", top: -14, width: 28, height: 28, marginLeft: -14, borderRadius: 14, background: `radial-gradient(circle at 35% 35%, ${GOLD_XL}, ${GOLD_D})`, boxShadow: "0 4px 6px rgba(0,0,0,0.4)" }} />
    ¡Confirmar las reservas de mañana!
  </div>
);

const BigBadge: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", left: x - 86, top: y - 86, width: 172, height: 172, borderRadius: 86, background: GOLD_GRAD, border: `6px solid ${INK}`, boxShadow: `0 0 0 5px ${GOLD_XL}, 0 0 70px ${GOLD_L}, 0 18px 30px rgba(0,0,0,0.6)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: 112, lineHeight: 1, color: INK, scale: String(popSpring(frame, fps, at) * (1 + 0.04 * Math.sin((frame - at) / 4))) }}>
      20
    </div>
  );
};

/** El móvil con los mensajes y lo que lo rodea (también para la miniatura). */
const HookWorld: React.FC<{ f20: number; tilt: number }> = ({ f20, tilt }) => {
  const frame = useCurrentFrame();
  const count = Math.round(interpolate(frame, [-8, f20], [4, 20], clamp));
  return (
    <>
      <div style={{ position: "absolute", left: 540 - PHONE_W / 2, top: 470 }}>
        <div style={{ transform: `perspective(1600px) rotateY(${-12 + tilt}deg) rotateX(5deg)` }}>
          <PhoneBody>
            <ChatScreen count={count} />
          </PhoneBody>
        </div>
      </div>
      <Float x={64} y={548} rot={-9} at={-14} seed={1} ry={14}>
        <StickyNote />
      </Float>
      <Float x={704} y={606} rot={7} at={-10} seed={2} ry={-16}>
        <ScheduleCard />
      </Float>
      <Float x={92} y={930} rot={6} at={-6} seed={3} ry={12}>
        <Receipt />
      </Float>
      <Float x={690} y={968} rot={-6} at={-2} seed={4} ry={-12}>
        <HandNote />
      </Float>
      <BigBadge at={f20} x={712} y={478} />
    </>
  );
};

const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f20 = wordF("hook", "20", startMs) - 2;
  const fPed = wordF("hook", "pedido", startMs) - 2;
  const sh = useShake(f20, 10, 14);
  const shP = useShake(fPed, 8, 9);
  const z = interpolate(frame, [0, dur], [1, 1.06]) * punch(frame, fps, f20, 0.05);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <WarmBg seed="hk" />
      <Embers n={22} seed="hke" size={0.6} opacity={0.5} speed={0.5} palette={GOLDS} />
      <AbsoluteFill style={{ scale: String(z), translate: `${sh.x + shP.x}px ${sh.y + shP.y}px` }}>
        <HookWorld f20={f20} tilt={Math.sin(frame / 30) * 3} />
        <Shockwave at={f20} x={712} y={478} color={GOLD_L} max={420} />
        <Sparks at={f20} x={712} y={478} n={26} seed="hk20" speed={22} colors={["#FFFFFF", GOLD_XL, GOLD_L, GOLD]} />
      </AbsoluteFill>
      {/* texto del gancho, en pantalla desde el primer fotograma */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 158, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <MaskLine delay={-5} size={94} shadow={INK}>
          ¿Tu negocio depende
        </MaskLine>
        <MaskLine delay={-2} size={94} shadow={INK}>
          de <span style={{ color: GOLD_L }}>20 mensajes</span>?
        </MaskLine>
      </div>
      <WhiteFlash at={f20} peak={0.16} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. WEBS Y TIENDAS — imagen 1 del usuario: barrido del portátil al móvil; se busca «gorra», se toca, se marca y vuela al
//    carrito («Añadido al carrito»)
// =====================================================================
const CAP_TILE: P[] = [
  [536.5, 1001],
  [679, 1012.5],
  [663.5, 1215],
  [516, 1185],
];
const webTimes = (t0: number) => {
  const w = (q: string) => wordF("web", q, t0);
  const fWebs = w("webs") - 2;
  const fTie = w("tiendas") - 2;
  const fEnc = w("encuentren") - 2;
  const endF = msToF(seg("app").startMs - 160 - t0);
  const sA = fTie;
  const sB = sA + 16;
  const typeA = sB + 2;
  const tapAt = Math.min(Math.max(typeA + 14, fEnc), endF - 30);
  return { fWebs, fTie, fEnc, endF, sA, sB, typeA, tapAt };
};

const Web: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = webTimes(startMs);
  const p = interpolate(frame, [T.sA, T.sB], [0, 1], { ...clamp, easing: EASE_MOVE });
  const camLap: Cam = { cx: lerp(frame, 0, T.sA, 420, 470), cy: lerp(frame, 0, T.sA, 630, 600), s: lerp(frame, 0, T.sA, 1.2, 1.3) };
  const camPh: Cam = { cx: 690, cy: lerp(frame, T.sB, dur, 985, 1000), s: lerp(frame, T.sB, dur, 1.45, 1.52) };
  const cam = mixCam(camLap, camPh, p);
  const query = "gorra";
  const typed = query.slice(0, Math.max(0, Math.min(query.length, Math.floor((frame - T.typeA) / 2) + 1)));
  const caretOn = frame >= T.typeA && Math.floor(frame / 8) % 2 === 0;
  const tile = toFrame(cam, 597, 1105);
  const cart = toFrame(cam, 831, 700);
  const tap = useTap(T.tapAt, [760, 1700], tile);
  const sel = interpolate(frame, [T.tapAt + 1, T.tapAt + 9], [0, 1], { ...clamp, easing: EASE_MOVE });
  const flyA = T.tapAt + 6;
  const fly = interpolate(frame, [flyA, flyA + 14], [0, 1], { ...clamp, easing: Easing.bezier(0.5, 0, 0.4, 1) });
  const cartBump = interpolate(frame, [flyA + 13, flyA + 16, flyA + 22], [1, 1.35, 1], clamp);
  const glint = interpolate(frame, [T.fWebs - 6, T.fWebs + 14], [-0.3, 1.3], clamp);
  return (
    <AbsoluteFill>
      <Shot name="tienda" cam={cam} blur={Math.sin(Math.PI * p) * 7}>
        {/* brillo que recorre el escaparate de la web */}
        <div style={{ position: "absolute", left: 88, top: 368, width: 727, height: 264, borderRadius: 14, overflow: "hidden" }}>
          <div style={{ position: "absolute", top: -60, bottom: -60, width: 140, left: `${glint * 100}%`, background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,248,225,0.55) 50%, rgba(255,255,255,0) 100%)", rotate: "14deg" }} />
        </div>
        {/* búsqueda en el móvil */}
        {frame >= T.typeA - 1 ? (
          <div style={{ position: "absolute", left: 641, top: 688, height: 20, display: "flex", alignItems: "center", rotate: "1deg", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 13.5, color: "#3b3530" }}>
            {typed}
            <div style={{ width: 1.6, height: 15, marginLeft: 1, background: GOLD_D, opacity: caretOn ? 1 : 0 }} />
          </div>
        ) : null}
        {/* la gorra queda seleccionada (como las zapatillas de la imagen) */}
        <svg width={BW} height={BH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <path d={roundPoly(CAP_TILE, 12)} fill="none" stroke={GOLD_L} strokeWidth={9} opacity={0.35 * sel} style={{ filter: "blur(4px)" }} />
          <path d={roundPoly(CAP_TILE, 12)} fill="none" stroke="#C3922F" strokeWidth={3.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - sel} />
        </svg>
        {frame >= T.tapAt + 5 ? (
          <div style={{ position: "absolute", left: 653 - 16, top: 1037 - 16, width: 32, height: 32, borderRadius: 16, background: "#C3922F", display: "flex", alignItems: "center", justifyContent: "center", scale: String(popSpring(frame, fps, T.tapAt + 5)) }}>
            <Check size={22} w={5} />
          </div>
        ) : null}
        {/* el carrito salta al recibir el producto */}
        {frame >= flyA + 13 ? <div style={{ position: "absolute", left: 831 - 20, top: 700 - 20, width: 40, height: 40, borderRadius: 20, border: `2px solid ${GOLD_XL}`, scale: String(interpolate(frame, [flyA + 13, flyA + 26], [1, 2.4], clamp)), opacity: interpolate(frame, [flyA + 13, flyA + 26], [0.9, 0], clamp) }} /> : null}
        {frame >= flyA + 14 ? (
          <div style={{ position: "absolute", left: 848 - 12, top: 684 - 12, width: 24, height: 24, borderRadius: 12, background: INK, border: `1.5px solid ${GOLD_XL}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 11, color: "#fff", scale: String(popSpring(frame, fps, flyA + 14)) }}>+1</div>
        ) : null}
      </Shot>
      <Shade top={0.66} bottom={0.5} />
      {/* la gorra vuela al carrito */}
      {fly > 0 && fly < 1 ? (
        <div style={{ position: "absolute", left: tile.x + (cart.x - tile.x) * fly, top: tile.y + (cart.y - tile.y) * fly - Math.sin(Math.PI * fly) * 220, translate: "-50% -50%", scale: String(1 - 0.75 * fly), filter: `drop-shadow(0 10px 18px rgba(0,0,0,0.5)) drop-shadow(0 0 16px ${GOLD})` }}>
          <Crop name="tienda" box={[532, 1008, 668, 1128]} w={180} radius={18} />
        </div>
      ) : null}
      {frame >= flyA + 13 ? <div style={{ position: "absolute", left: cart.x - 36, top: cart.y - 36, width: 72, height: 72, borderRadius: 36, background: `radial-gradient(circle, ${GOLD_XL}cc 0%, rgba(0,0,0,0) 70%)`, scale: String(cartBump), opacity: interpolate(frame, [flyA + 13, flyA + 28], [1, 0], clamp) }} /> : null}
      <Toast at={flyA + 16} x={540} y={560}>
        Añadido al carrito
      </Toast>
      {tap.show ? <TapDot x={tap.x} y={tap.y} down={tap.down} opacity={tap.opacity} /> : null}
      <SceneTitle at={T.fWebs - 4} note="MAQUETA DE EJEMPLO">
        Webs y tiendas <span style={{ color: GOLD_L }}>online</span>
      </SceneTitle>
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. APPS A MEDIDA — imagen 2 del usuario: se acerca a la tablet, el entrenador marca un reto (check dorado) y pasa al
//    informe (gráfica que se dibuja)
// =====================================================================
const CHART: P[] = [
  [511.7, 1115],
  [543.3, 1100],
  [603.3, 1062.7],
  [661.7, 1031],
  [720, 998.3],
];
const appTimes = (t0: number) => {
  const w = (q: string) => wordF("app", q, t0);
  const fApps = w("apps") - 2;
  const fEje = w("ejemplo") - 2;
  const fReto = w("reto") - 2;
  const fLue = w("luego") - 2;
  const fInf = w("informe") - 2;
  const tapAt = Math.min(fReto, fLue - 8);
  return { fApps, fEje, fReto, fLue, fInf, tapAt };
};

const App: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = appTimes(startMs);
  const camA: Cam = { cx: 480, cy: 770, s: lerp(frame, 0, T.fEje, 1.06, 1.12) };
  const camB: Cam = { cx: 500, cy: 650, s: 1.45 };
  const camC: Cam = { cx: 540, cy: 1075, s: 1.6 };
  const pB = interpolate(frame, [T.fEje, T.fEje + 20], [0, 1], { ...clamp, easing: EASE_MOVE });
  const pC = interpolate(frame, [T.fLue, T.fLue + 18], [0, 1], { ...clamp, easing: EASE_MOVE });
  const cam = mixCam(mixCam(camA, camB, pB), camC, pC);
  const check = toFrame(cam, 678.5, 576);
  const tap = useTap(T.tapAt, [900, 1500], check);
  const on = frame >= T.tapAt;
  const draw = interpolate(frame, [T.fInf - 4, T.fInf + 26], [0, 1], { ...clamp, easing: EASE_MOVE });
  const shine = interpolate(frame, [T.fInf + 28, T.fInf + 52], [-0.25, 1.25], clamp);
  const panel = toFrame(cam, 600, 958);
  return (
    <AbsoluteFill>
      <Shot name="app" cam={cam} blur={Math.sin(Math.PI * pC) * 5}>
        {/* fila 2: el reto queda registrado (check dorado, como los de las filas 1, 3 y 5) */}
        <div style={{ position: "absolute", left: 186, top: 532, width: 537, height: 88, borderRadius: 18, border: `2px solid ${GOLD_L}`, boxShadow: `0 0 22px ${GOLD}`, opacity: on ? interpolate(frame, [T.tapAt, T.tapAt + 6, T.tapAt + 40], [0, 1, 0.55], clamp) : 0 }} />
        {on ? (
          <div style={{ position: "absolute", left: 649.5, top: 547.5, width: 58, height: 57.5, borderRadius: 12, background: "linear-gradient(160deg, #B08142 0%, #8D6232 60%, #7A5329 100%)", border: "2px solid #E3B064", boxShadow: `0 0 18px ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", scale: String(popSpring(frame, fps, T.tapAt)) }}>
            <Check size={38} w={5} />
          </div>
        ) : null}
        {/* informe: la gráfica se dibuja en dorado */}
        <svg width={BW} height={BH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <polyline points={CHART.map((q) => q.join(",")).join(" ")} fill="none" stroke={GOLD_L} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} opacity={0.4} style={{ filter: "blur(4px)" }} />
          <polyline points={CHART.map((q) => q.join(",")).join(" ")} fill="none" stroke={GOLD_XL} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
          {CHART.slice(1).map((q, i) => {
            const at = T.fInf - 4 + ((i + 1) / 4) * 30;
            const k = interpolate(frame, [at - 1, at + 5], [0, 1], clamp);
            return <circle key={i} cx={q[0]} cy={q[1]} r={7.5 + 6 * (1 - k)} fill="none" stroke={GOLD_XL} strokeWidth={2.5} opacity={k > 0 ? 1 - 0.6 * k : 0} />;
          })}
        </svg>
        {/* al pasar al informe, la lista se oscurece (el informe es el protagonista) */}
        <div style={{ position: "absolute", left: 0, top: 0, width: BW, height: 952, background: "linear-gradient(180deg, rgba(4,3,2,0.78) 0%, rgba(4,3,2,0.72) 85%, rgba(4,3,2,0) 100%)", opacity: pC }} />
        {/* brillo dorado que recorre las barras del informe */}
        <div style={{ position: "absolute", left: 532, top: 1030, width: 218, height: 142, overflow: "hidden", opacity: shine > -0.2 && shine < 1.2 ? 1 : 0 }}>
          <div style={{ position: "absolute", top: -30, bottom: -30, width: 70, left: `${shine * 100}%`, translate: "-50% 0", background: "linear-gradient(90deg, rgba(255,240,200,0) 0%, rgba(255,240,200,0.6) 50%, rgba(255,240,200,0) 100%)", rotate: "12deg" }} />
        </div>
      </Shot>
      <Shade top={0.66} bottom={0.5} />
      <Toast at={T.tapAt + 4} x={540} y={555} until={T.fLue + 2}>
        Reto registrado
      </Toast>
      {frame >= T.fInf - 2 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: panel.y - 112, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, T.fInf - 2)) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "8px 30px 8px 18px", borderRadius: 999, background: GOLD_GRAD, boxShadow: `0 12px 0 ${INK}, 0 0 44px ${GOLD}`, fontFamily: FONT_HEAD, fontSize: 56, lineHeight: 1.1, color: INK }}>
            <DocIcon size={46} />
            INFORME LISTO
          </div>
        </div>
      ) : null}
      {tap.show ? <TapDot x={tap.x} y={tap.y} down={tap.down} opacity={tap.opacity} /> : null}
      <SceneTitle at={T.fApps - 4} note="MAQUETA DE EJEMPLO">
        Apps <span style={{ color: GOLD_L }}>a medida</span>
      </SceneTitle>
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. AUTOMATIZACIÓN — imagen 3 del usuario: línea dorada formulario → hoja de registro → resumen (y vuelve a pasar: «todas
//    las semanas»); con «Si tienes una de esas» la cámara se acerca al resumen
// =====================================================================
const FLOW: P[] = catmull([
  [205, 1112],
  [300, 1090],
  [320, 965],
  [362, 905],
  [430, 872],
  [500, 857],
  [585, 848],
  [626, 790],
  [668, 722],
  [735, 704],
  [798, 684],
]);
const FLOW_L = cumLen(FLOW);
const FLOW_D = "M " + FLOW.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ");
const fracAt = (x: number, y: number) => {
  let best = 0;
  FLOW.forEach((q, i) => {
    if (Math.hypot(q[0] - x, q[1] - y) < Math.hypot(FLOW[best][0] - x, FLOW[best][1] - y)) best = i;
  });
  return FLOW_L[best] / FLOW_L[FLOW_L.length - 1];
};
const ROW_FRAC = fracAt(500, 857);
const DRAW_EASE = Easing.bezier(0.45, 0, 0.35, 1);
const autoTimes = (t0: number) => {
  const w = (q: string) => wordF("auto", q, t0);
  const fAut = w("automatizamos") - 2;
  const fSem = w("semanas") - 2;
  const fSi = wordF("cierre", "si", t0) - 2;
  const drawA = Math.max(fAut + 8, 20);
  const drawB = drawA + 36;
  // fotograma en que la línea llega a la fila dorada de la hoja
  let rowF = drawA;
  while (rowF < drawB && DRAW_EASE((rowF - drawA) / (drawB - drawA)) < ROW_FRAC) rowF++;
  const pulseA = Math.max(drawB + 6, fSem - 4);
  const pulseB = pulseA + 24;
  return { fAut, fSem, fSi, drawA, drawB, rowF, pulseA, pulseB };
};

const Auto: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = autoTimes(startMs);
  const camA: Cam = { cx: lerp(frame, 0, T.fSi, 470, 495), cy: lerp(frame, 0, T.fSi, 838, 805), s: lerp(frame, 0, T.fSi, 1.0, 1.06) };
  const camB: Cam = { cx: 740, cy: 700, s: 1.5 };
  const pB = interpolate(frame, [T.fSi, T.fSi + 26], [0, 1], { ...clamp, easing: EASE_MOVE });
  const cam = mixCam(camA, camB, pB);
  const pDraw = interpolate(frame, [T.drawA, T.drawB], [0, 1], { ...clamp, easing: DRAW_EASE });
  const pPulse = interpolate(frame, [T.pulseA, T.pulseA + 22], [0, 1], { ...clamp, easing: DRAW_EASE });
  const pPulse2 = interpolate(frame, [T.pulseB, T.pulseB + 22], [0, 1], { ...clamp, easing: DRAW_EASE });
  const head = pointAt(FLOW, FLOW_L, pDraw);
  const comet = pointAt(FLOW, FLOW_L, pPulse);
  const comet2 = pointAt(FLOW, FLOW_L, pPulse2);
  const btn = toFrame(cam, 182, 1112);
  const tap = useTap(T.drawA - 2, [300, 1600], btn);
  const rowFlash = interpolate(frame, [T.rowF, T.rowF + 3, T.rowF + 16], [0, 1, 0.25], clamp) + interpolate(frame, [T.pulseA + 9, T.pulseA + 11, T.pulseA + 20], [0, 0.8, 0], clamp) + interpolate(frame, [T.pulseB + 9, T.pulseB + 11, T.pulseB + 20], [0, 0.8, 0], clamp);
  const done = T.drawB;
  const tags = [
    { n: 1, t: "FORMULARIO", at: T.drawA - 2, b: [177, 718] as P },
    { n: 2, t: "REGISTRO", at: T.rowF, b: [496, 540] as P },
    { n: 3, t: "RESUMEN", at: done, b: [762, 352] as P },
  ];
  return (
    <AbsoluteFill>
      <Shot name="auto" cam={cam}>
        <svg width={BW} height={BH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <defs>
            <filter id="flowGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
            <radialGradient id="cometG">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="0.35" stopColor={GOLD_XL} />
              <stop offset="1" stopColor={GOLD} stopOpacity={0} />
            </radialGradient>
          </defs>
          {/* la fila dorada de la hoja se enciende al llegar la línea */}
          <rect x={386} y={843} width={228} height={28} rx={3} fill={GOLD_XL} opacity={0.55 * rowFlash} filter="url(#flowGlow)" />
          <rect x={386} y={843} width={228} height={28} rx={3} fill="#FFF3C9" opacity={0.35 * rowFlash} />
          <path d={FLOW_D} fill="none" stroke={GOLD_L} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pDraw} opacity={0.45} filter="url(#flowGlow)" />
          <path d={FLOW_D} fill="none" stroke={GOLD_XL} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pDraw} />
          {pDraw > 0 && pDraw < 1 ? <circle cx={head[0]} cy={head[1]} r={22} fill="url(#cometG)" /> : null}
          {pPulse > 0 && pPulse < 1 ? <circle cx={comet[0]} cy={comet[1]} r={26} fill="url(#cometG)" /> : null}
          {pPulse2 > 0 && pPulse2 < 1 ? <circle cx={comet2[0]} cy={comet2[1]} r={26} fill="url(#cometG)" /> : null}
          {/* el resumen se confirma */}
          {frame >= done ? <circle cx={798} cy={684} r={40} fill="none" stroke={GOLD_XL} strokeWidth={4} opacity={interpolate(frame, [done, done + 16], [1, 0], clamp)} transform={`translate(798 684) scale(${interpolate(frame, [done, done + 16], [1, 1.9], clamp)}) translate(-798 -684)`} /> : null}
        </svg>
        {frame >= done ? (
          <div style={{ position: "absolute", left: 798 - 40, top: 684 - 40, width: 80, height: 80, borderRadius: 40, background: `radial-gradient(circle at 40% 35%, ${GOLD_XL}, ${GOLD_L} 45%, ${GOLD_D})`, boxShadow: `0 0 30px ${GOLD_L}`, display: "flex", alignItems: "center", justifyContent: "center", scale: String(interpolate(popSpring(frame, fps, done), [0, 1], [0.6, 1]) * (1 + 0.1 * [T.pulseA + 20, T.pulseB + 20].reduce((a, f) => a + (frame >= f && frame < f + 8 ? Math.sin(((frame - f) / 8) * Math.PI) : 0), 0))) }}>
            <Check size={50} color={INK} w={5.5} />
          </div>
        ) : null}
        {/* se envía el formulario */}
        <div style={{ position: "absolute", left: 73, top: 1077, width: 219, height: 70, borderRadius: 14, background: "#FFF6D6", opacity: interpolate(frame, [T.drawA - 2, T.drawA, T.drawA + 10], [0, 0.55, 0], clamp) }} />
      </Shot>
      <Shade top={0.55} bottom={0.45} />
      {tags.map((t) => {
        const q = toFrame(cam, t.b[0], t.b[1]);
        return (
          <Tag key={t.n} at={t.at} x={q.x} y={q.y} n={t.n}>
            {t.t}
          </Tag>
        );
      })}
      {tap.show ? <TapDot x={tap.x} y={tap.y} down={tap.down} opacity={tap.opacity} /> : null}
      <SceneTitle at={T.fAut - 4} size={90}>
        Menos tareas <span style={{ color: GOLD_L }}>repetidas</span>
      </SceneTitle>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. CIERRE — fondo oscuro, logo 3D real de DanIA Studio y «Escríbeme "DEMO" por privado»
// =====================================================================
const dracoPath = staticFile("draco/draco_decoder.js").replace("draco_decoder.js", "");

/** Logo 3D de la web (DA dorado + «DanIA Studio»); el texto azul marino pasa a blanco, como en su logo sobre fondo oscuro. */
const DaniaLogo3D: React.FC<{ width?: number }> = ({ width = 4.9 }) => {
  const gltf = useLoader(GLTFLoader, staticFile("brand/dania-logo-3d.glb"), (loader) => {
    const draco = new DRACOLoader();
    draco.setDecoderPath(dracoPath);
    (loader as GLTFLoader).setDRACOLoader(draco);
  });
  const obj = useMemo(() => {
    const root = gltf.scene.clone(true);
    const white = new THREE.MeshPhysicalMaterial({ color: "#F6F3EC", metalness: 0.1, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.18 });
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && (m.material as THREE.Material).name === "navy") m.material = white;
    });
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

/** Luz dorada que barre el logo (brillo del metal). */
const Sweep: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [at, at + 40], [-5, 5], clamp);
  return <pointLight position={[x, 0.6, 3]} color={GOLD_XL} intensity={frame >= at && frame < at + 44 ? 90 : 0} distance={14} decay={2} />;
};

const cierreTimes = (t0: number) => ({ fDemo: wordF("cierre", "demo", t0) - 2 });

const Cierre: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = cierreTimes(startMs);
  const l1 = popSpring(frame, fps, 3);
  const l2 = popSpring(frame, fps, 8);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <WarmBg seed="ci" glowY={38} />
      <Embers n={26} seed="cie" size={0.55} opacity={0.55} speed={0.45} palette={GOLDS} />
      <Stage3D top={300} height={780} fov={28} camera={[0, 0, 9]} fade={0} accent={GOLD_L} light={GOLD_XL} env={1.15}>
        <Hero3D at={-2} spin={0} turn={-1.2} sway={0.22} float={0.05}>
          <DaniaLogo3D width={4.9} />
        </Hero3D>
        <Sweep at={10} />
      </Stage3D>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1010, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: Math.min(1, l1 * 1.5), translate: `-26px ${(1 - l1) * 40}px` }}>
          <span style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 74, color: "#fff", textShadow: `0 5px 0 ${INK}` }}>Escríbeme</span>
          <Slam at={T.fDemo} from={2.2} dur={6} rotate={-6}>
            <span style={{ display: "inline-block", fontFamily: FONT_HEAD, fontSize: 106, lineHeight: 1.12, color: INK, background: GOLD_GRAD, padding: "0 30px 6px", borderRadius: 18, boxShadow: `0 10px 0 ${INK}, 0 0 54px ${GOLD}`, scale: String(1 + 0.025 * Math.sin((frame - T.fDemo) / 6)) }}>“DEMO”</span>
          </Slam>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, opacity: Math.min(1, l2 * 1.5), translate: `0 ${(1 - l2) * 40}px`, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 72, color: "#fff", textShadow: `0 5px 0 ${INK}` }}>
          por privado
          <PlaneIcon size={70} />
        </div>
      </div>
      <Sparks at={T.fDemo} x={735} y={1075} n={24} seed="cid" speed={20} colors={["#FFFFFF", GOLD_XL, GOLD_L, GOLD]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; lo importante en la franja y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <WarmBg seed="th" glowY={46} />
    {/* el gancho tal y como se ve en el segundo 2,3 (con <Freeze> se quedaría en el fotograma 0: la composición dura 1) */}
    <Sequence from={-70} layout="none">
      <AbsoluteFill style={{ scale: "0.8", translate: "0 40px" }}>
        <HookWorld f20={40} tilt={0} />
      </AbsoluteFill>
    </Sequence>
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <MaskLine delay={-20} size={104} shadow={INK}>
        ¿Tu negocio depende
      </MaskLine>
      <MaskLine delay={-20} size={104} shadow={INK}>
        de <span style={{ color: GOLD_L }}>20 mensajes</span>?
      </MaskLine>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1262, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, letterSpacing: "0.08em", color: GOLD_L, textShadow: `0 4px 0 ${INK}` }}>WEBS · APPS · AUTOMATIZACIÓN</div>
    <Stage3D top={1320} height={360} fov={28} camera={[0, 0, 9]} fade={0} accent={GOLD_L} light={GOLD_XL} env={1.15}>
      <group rotation={[0, -0.22, 0]}>
        <DaniaLogo3D width={3.4} />
      </group>
    </Stage3D>
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "web", firstSeg: "web", C: Web, Enter: irisR, overlap: TEAR, sfx: null },
  { key: "app", firstSeg: "app", C: App, Enter: irisL, overlap: TEAR, sfx: null },
  { key: "auto", firstSeg: "auto", C: Auto, Enter: irisR, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", startWord: "escribeme", C: Cierre, Enter: irisL, overlap: TEAR, sfx: null },
];

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const fWeb = sceneF("web");
  const fApp = sceneF("app");
  const fAuto = sceneF("auto");
  const fCie = msToF((wordMs("cierre", "escribeme") ?? seg("cierre").startMs) - 160);
  // los tiempos internos de cada escena, en fotogramas absolutos
  const W = webTimes(0);
  const A = appTimes(0);
  const U = autoTimes(0);
  const D = cierreTimes(0);
  const fPed = at("hook", "pedido");
  return (
    <>
      {/* gancho: los mensajes no paran de llegar y el «20» */}
      {MSGS.map((_, i) => msgAt(i))
        .filter((f, i) => f >= 0 && f < fPed && i % 2 === 0)
        .map((f) => (
          <Sfx key={`m${f}`} at={f} src="pop" volume={0.16} />
        ))}
      <Sfx at={0} src="whoosh" volume={0.3} />
      <Sfx at={at("hook", "20") - 2} src="ding" volume={0.34} />
      <Sfx at={at("hook", "20") - 2} src="impact" volume={0.3} />
      <Sfx at={fPed - 2} src="pop" volume={0.24} />
      {/* cortes: diafragma dorado */}
      {[fWeb, fApp, fAuto, fCie].map((f) => (
        <Sfx key={`c${f}`} at={f - 1} src={TRANS_SFX.iris} volume={0.45} />
      ))}
      {/* web y tienda */}
      <Sfx at={W.fWebs - 2} src="pop" volume={0.26} />
      <Sfx at={W.sA} src="whoosh" volume={0.34} />
      {[0, 2, 4, 6, 8].map((k) => (
        <Sfx key={`t${k}`} at={W.typeA + k} src="tick" volume={0.2} />
      ))}
      <Sfx at={W.tapAt} src="pop" volume={0.34} />
      <Sfx at={W.tapAt + 6} src="whoosh_down" volume={0.22} />
      <Sfx at={W.tapAt + 19} src="cash" volume={0.26} />
      {/* app a medida */}
      <Sfx at={A.fApps - 2} src="pop" volume={0.26} />
      <Sfx at={A.fEje} src="whoosh" volume={0.26} />
      <Sfx at={A.tapAt} src="pop" volume={0.34} />
      <Sfx at={A.tapAt + 4} src="ding" volume={0.26} />
      <Sfx at={A.fLue} src="whoosh_down" volume={0.24} />
      <Sfx at={A.fInf - 4} src="shimmer" volume={0.3} />
      <Sfx at={A.fInf - 2} src="pop" volume={0.28} />
      <Sfx at={A.fInf + 28} src="shimmer" volume={0.18} />
      {/* automatización */}
      <Sfx at={U.fAut - 2} src="pop" volume={0.26} />
      <Sfx at={U.drawA - 2} src="pop" volume={0.3} />
      <Sfx at={U.drawA} src="riser" volume={0.18} />
      <Sfx at={U.rowF} src="blip" volume={0.22} />
      <Sfx at={U.drawB} src="ding" volume={0.3} />
      <Sfx at={U.pulseA} src="shimmer" volume={0.24} />
      <Sfx at={U.pulseB + 20} src="blip" volume={0.2} />
      <Sfx at={U.fSi} src="whoosh" volume={0.2} />
      {/* cierre */}
      <Sfx at={fCie + 2} src="boom" volume={0.26} />
      <Sfx at={fCie + 10} src="shimmer" volume={0.26} />
      <Sfx at={D.fDemo} src="stamp" volume={0.32} />
    </>
  );
};
