/**
 * HISTORIA: «Anthropic retira de Claude un módulo oculto que inspeccionaba ordenadores» (IA · 29 dic 2026).
 * - Centro de ayuda de Claude, «Removing a fraud prevention test from Claude»: prueba antifraude en Claude Desktop, del 15 al 27 de diciembre, en
 *   menos del 10 % de las cuentas Free, Pro, Max y Ultra que usan la app (nunca en Team, Enterprise ni API).
 * - Recogía identificadores del equipo (cifrados con hash), componentes, sistema, estado del antivirus, si había VPN o proxy, zona horaria… De ahí
 *   «tus piezas, tu antivirus y si usabas VPN». Anthropic dice que no leyó chats, documentos ni lo que se escribe, y que borra lo recogido salvo lo
 *   que deba guardar por ley. Objetivo que declara: cuentas falsas creadas en masa para revender acceso.
 * - «Oculto» y «sin avisar»: lo destapó un desarrollador al analizar la app; no se había anunciado (The Next Web, Cybernews, Hipertextual).
 * - Lo útil: la versión 20.3155.2 (canal estable, 28 dic) ya no lleva el código; la prueba está apagada para todo el mundo.
 * - «Umber Finch» es el nombre interno; «finch» es pinzón en inglés: de ahí el pájaro.
 * Fuentes: Centro de ayuda de Claude (Anthropic), The Next Web, Hipertextual, Cybernews, BleepingComputer, Gizmodo.
 *
 * Estilo: «el pinzón espía», azul noche y pardo. Kit 3D nuevo: finch3d.tsx (pinzón mecánico de cuerda que vuela y escanea, caja de la app con el logo
 * real en la puerta, portátil, jaula, percha, bloque de datos que se deshace) y dos cortes nuevos en transitions.tsx: «feather» (un ala barre la
 * pantalla) y «cage» (caen y se levantan los barrotes). Sonidos nuevos (aleteo y piada): src/tools/sfx-pajaro.py.
 * Logos reales en 3D. Fotos UHD generadas con IA en local (./img.sh). Música a medida: tts/score.py.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Globe3D } from "./agents3d";
import { CommentBubble } from "./art";
import { Chat3D, Check3D, Shield3D } from "./blocks3d";
import { useShake } from "./components";
import { Button3D, Mask3D, Profile3D } from "./faces3d";
import { AppBox3D, Cage3D, DataBlock3D, Finch3D, Laptop3D, Perch3D, ScanCone3D } from "./finch3d";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, TEAR, WhiteFlash } from "./fx";
import { Doc3D } from "./gov3d";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, msToF, popSpring, seg, wordF } from "./lib";
import { Chip3D, Glow3D, V3 } from "./models3d";
import { GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { Cam, projectCam, Reflect3D, Text3D, World3D } from "./print3d";
import { BrandLogo3D, Pedestal3D, RingTimer3D } from "./props3d";
import { makeEnter, PORTAL, TRANS_SFX } from "./transitions";
import { Plate3D } from "./vault3d";

const IMG = "2026-12-29-ia"; // ./img.sh stories/2026-12-29-ia (nido, placa, archivo, ventana)
const PI = Math.PI;

// ---------- colores ----------
const BLUE = "#1F7BFF";
const BLUE_L = "#8FC4FF";
const BLUE_XL = "#E1F0FF";
const RED = "#E5261F";
const RED_L = "#FFB0A8";
const GOLD = "#F7B733";
const UMB = "#D9782E"; // el pardo anaranjado del pinzón
const UMB_L = "#FFC38A";
const GOLD_L = "#FFE08A";
const YES = "#2ECC71";
const NIGHT = "#030818";
const FLOOR = "#040A1C";
const WARM = "#FFE2C4";
const COOL = "#7FA6FF";
const BODY = "#3C4A6B"; // peanas
const EMB: [string, string, string] = ["#FFF6E6", "#FFD27A", "#8FC4FF"];

// ---------- tiempos (fotogramas dentro de cada escena) ----------
const st = (id: string) => (id === "hook" ? 0 : seg(id).startMs - 160);
const W = (id: string, q: string, n = 0) => wordF(id, q, st(id), n);
const len = (a: string, b: string) => msToF(st(b)) - msToF(st(a));

const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={6} label="NOTICIA IA" date="29 DIC" />;

// ---------- transiciones ----------
const Open = makeEnter("feather", 1, UMB, UMB_L, -4);
const scanIn = makeEnter("scan", 1, BLUE, BLUE_L);
const portalIn = makeEnter("portal", 1, BLUE, BLUE_L);
const maskIn = makeEnter("mask", 1, "#E5261F", RED_L);
const featherIn = makeEnter("feather", -1, UMB, UMB_L);
const cageUp = makeEnter("cage", 1, GOLD, GOLD_L);
const featherIn2 = makeEnter("feather", 1, UMB, UMB_L);
const cageSide = makeEnter("cage", -1, GOLD, GOLD_L);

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
/** Botes amortiguados desde `t`. */
const bounce = (f: number, t: number, amp = 0.2, decay = 9, speed = 3.2) => (f >= t ? Math.abs(Math.sin((f - t) / speed)) * amp * Math.exp(-(f - t) / decay) : 0);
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

/** Plumas que saltan desde un punto y caen balanceándose. */
const QUILL = "M 0 0 C 10 -10 40 -15 72 -13 C 90 -12 100 -7 100 0 C 100 7 90 12 72 13 C 40 15 10 10 0 0 Z";
const Feathers: React.FC<{ at: number; x: number; y: number; seed: string; n?: number }> = ({ at, x, y, seed, n = 10 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 46) return null;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.45))" }}>
      {Array.from({ length: n }, (_, i) => {
        const r = (k: string) => random(`${seed}${k}${i}`);
        const a = -PI / 2 + (i % 2 ? 1 : -1) * (0.62 + 0.95 * r("a"));
        const v = 16 + 20 * r("v");
        const d = 1 - Math.exp(-f / 7);
        const px = x + (i % 2 ? 60 : -60) + Math.cos(a) * v * 10 * d + 26 * Math.sin(f / 5 + i);
        const py = y + Math.sin(a) * v * 7 * d + 0.16 * f * f + 1.4 * f;
        return (
          <g key={i} transform={`translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${(r("r") * 360 + 40 * Math.sin(f / 6 + i)).toFixed(1)}) scale(${(0.7 + 0.75 * r("s")).toFixed(2)} ${(0.8 + 0.4 * Math.cos(f / 4 + i)).toFixed(2)})`} opacity={interpolate(f, [30, 46], [1, 0], clamp)}>
            <path d={QUILL} fill={["#74421D", UMB, UMB_L, "#A85F28"][i % 4]} />
            <path d="M 2 0 H 92" stroke="rgba(255,240,220,0.8)" strokeWidth={2} />
          </g>
        );
      })}
    </svg>
  );
};

// =====================================================================
// 1. GANCHO — la app de Claude se abre: dentro hay un pinzón mecánico que sale volando y escanea un ordenador
// =====================================================================
const HK = { ret: W("hook", "retira"), cla: W("hook", "claude"), mod: W("hook", "modulo"), ocu: W("hook", "oculto"), ins: W("hook", "inspeccionaba"), ord: W("hook", "ordenadores"), sin: W("hook", "sin"), avi: W("hook", "avisar"), end: len("hook", "lema") };
const OPEN = HK.mod - 5; // se abre la puerta del logo
const FLY = HK.ins - 8; // el pinzón echa a volar
const LAND = FLY + 15; // y se planta encima del portátil
const ALERT = HK.sin + 2;
const BOX_H: V3 = [-0.74, 0, -0.15];
const LAP_H: V3 = [0.95, 0, 0.55];
const hookCam = (f: number): Cam => orbit(keys(f, [-6, OPEN, FLY, HK.end + 8], [-0.26, -0.06, 0.04, 0.16], SINE), keys(f, [-4, OPEN - 3, OPEN + 8, FLY, LAND + 4, HK.end + 8], [10.6, 10.9, 10.1, 10.4, 11.4, 11]), 1.75, 1112);
/** Vuelo en arco entre dos puntos. */
const arc = (q: number, a: V3, b: V3, up: number): V3 => [lerpN(a[0], b[0], q), lerpN(a[1], b[1], q) + up * Math.sin(PI * q), lerpN(a[2], b[2], q)];
const HookWorld: React.FC = () => {
  const f = useCurrentFrame();
  const open = lerp(f, OPEN, OPEN + 13, 0, 1, Easing.out(Easing.back(1.25)));
  const fly = lerp(f, FLY, LAND, 0, 1, Easing.inOut(Easing.quad));
  const out = lerp(f, FLY - 4, FLY + 4, 0, 1);
  const lap = lerp(f, FLY - 6, FLY + 6, 0, 1, Easing.out(Easing.back(1.1)));
  const logoOut = lerp(f, FLY - 8, FLY + 3, 0, 1, SWEEP);
  const alert = lerp(f, ALERT - 1, ALERT + 2, 0, 1);
  const hover = f >= LAND ? 0.05 * Math.sin((f - LAND) / 3.2) : 0;
  const B = arc(fly, [BOX_H[0], 0.24, BOX_H[2] + 0.12], [LAP_H[0] - 0.06, 1.16, LAP_H[2] + 0.2], 0.5);
  const peek = lerp(f, OPEN + 6, OPEN + 14, 0, 1);
  const anth = lerp(f, -6, 1, 0, 1, Easing.out(Easing.back(1.3)));
  const scan = lerp(f, LAND - 1, LAND + 4, 0, 1);
  return (
    <World3D {...hookCam(f)} warm={WARM} cool={COOL} env={0.62} sunK={1.5} sun={[2.5, 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {(m) => (
          <>
            <group position={BOX_H} rotation={[0, 0.16 - 0.06 * open + 0.03 * Math.sin(f / 13), 0]} scale={0.84 * (1 + 0.04 * kick(f, OPEN, 5))}>
              <AppBox3D open={open} glow={1} />
            </group>
            {logoOut < 1 ? (
              <group position={[1.02 + 1.9 * logoOut, 0, 0.2]}>
                <Pedestal3D h={0.62} r={0.42} color={UMB} body={BODY} on={1} />
                <group position={[0, 1.16 + 0.05 * Math.sin(f / 8), 0.05]} rotation={[0, 0.3 * Math.sin(f / 13), 0]} scale={anth}>
                  <BrandLogo3D slug="anthropic" size={0.92} depth={0.2} color="#E7D9C6" />
                </group>
              </group>
            ) : null}
            {lap > 0 ? (
              <group position={[LAP_H[0] + 2.2 * (1 - lap), 0, LAP_H[2]]} rotation={[0, -0.2, 0]} scale={0.62}>
                <Laptop3D on={1} screen={alert > 0.5 ? "#7A1414" : "#12357E"} scan={f >= LAND ? ((f - LAND) / 22) % 1 : 0} scanColor={alert > 0.5 ? "#FF9C93" : "#7CC4FF"}>
                  {[0.4, 0.12, -0.16, -0.44].map((y, i) => (
                    <mesh key={y} position={[-0.26 + 0.05 * i, y, 0]}>
                      <planeGeometry args={[1.3 - 0.24 * i, 0.1]} />
                      <meshBasicMaterial color={alert > 0.5 ? "#D96A60" : "#4E86D8"} toneMapped={false} />
                    </mesh>
                  ))}
                </Laptop3D>
              </group>
            ) : null}
            {open > 0.05 ? (
              <group position={[B[0], B[1] + hover, B[2]]} rotation={[0, keys(f, [OPEN + 8, OPEN + 18, FLY, LAND], [0.2, -0.15, 0.9, -0.12]), 0]} scale={lerpN(0.6, 0.5, fly)}>
                <Finch3D open={out} flap={out * 0.62 * Math.sin(f * 1.25)} legs={1 - out} look={f < FLY ? 0.5 * Math.sin((f - OPEN) / 5) : 0} nod={f >= LAND ? 0.5 : 0} beak={f < FLY ? peek * Math.max(0, Math.sin((f - OPEN) / 2.4)) : 0} eye={1} eyeColor={alert > 0.5 ? "#FF5A48" : "#58B4FF"} fan={out} />
              </group>
            ) : null}
            {!m ? <ScanCone3D from={[LAP_H[0] - 0.04, 1.66 + hover, LAP_H[2] + 0.42]} to={[LAP_H[0], 0.14, LAP_H[2] + 0.1]} r={0.78} on={scan} color={alert > 0.5 ? "#FF5A48" : "#3FA2FF"} /> : null}
            {!m && f >= LAND
              ? [0, 1, 2, 3, 4].map((i) => {
                  const q = ((f - LAND) / 20 + i / 5) % 1;
                  return (
                    <mesh key={i} position={[LAP_H[0] + (0.42 - 0.34 * q) * Math.cos(i * 2.4), 0.2 + 1.35 * q, LAP_H[2] + 0.3 + 0.3 * Math.sin(i * 2.4)]} rotation={[0.2, f / 9 + i, 0.2]} scale={Math.sin(PI * q)}>
                      <boxGeometry args={[0.13, 0.13, 0.02]} />
                      <meshBasicMaterial color={alert > 0.5 ? "#FF9C93" : "#9CD0FF"} toneMapped={false} />
                    </mesh>
                  );
                })
              : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={OPEN + 3} x={BOX_H[0]} z={0.6} r={2} color={UMB_L} />
      <Ripple at={LAND} x={LAP_H[0]} z={0.7} r={1.9} />
      <Glow3D color={alert > 0.5 ? RED : BLUE} size={5.6} position={[0.3, 1.1, -1.9]} opacity={0.5} />
    </World3D>
  );
};
const Hook: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(OPEN + 2, 10, 11);
  const b = useShake(ALERT, 11, 11);
  const h = projectCam([BOX_H[0], 0.85, 0.6], hookCam(OPEN + 2));
  const s = projectCam([LAP_H[0], 0.7, 0.8], hookCam(ALERT));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <Open>
        <AbsoluteFill style={{ background: NIGHT }}>
          <UhdPhoto dir={IMG} name="placa" dur={dur} zoom={[1.28, 1.12]} base={[0, 0]} par={[-24, 26]} dim={0.1} tint={f >= ALERT ? RED : BLUE} />
          {vignette(0.74)}
          <SpeedLines cx={540} cy={820} opacity={f < OPEN ? 0.3 : lerp(f, OPEN, OPEN + 6, 0.3, 0)} />
          <HookWorld />
          {capShade(0.6)}
        </AbsoluteFill>
      </Open>
      <Shockwave at={OPEN + 1} x={h.x} y={h.y} color={UMB_L} max={820} width={26} />
      <Sparks at={OPEN + 1} x={h.x} y={h.y} seed="op" n={46} speed={32} colors={["#fff", UMB_L, UMB, BLUE_L]} />
      <Feathers at={OPEN + 3} x={h.x} y={h.y} seed="hk" n={9} />
      <WhiteFlash at={OPEN + 1} peak={0.3} dur={6} />
      <Feathers at={FLY + 3} x={h.x + 150} y={h.y - 60} seed="hk2" n={7} />
      <Shockwave at={ALERT} x={s.x} y={s.y} color={RED_L} max={760} width={26} />
      <Sparks at={ALERT} x={s.x} y={s.y} seed="al" n={44} speed={30} colors={["#fff", RED_L, RED]} />
      <HookBadge label="ÚLTIMA HORA" date="29 DIC 2026" />
      <Note top={164} />
      <Title text="CLAUDE TENÍA" at={-6} size={160} top={208} out={FLY - 1} tone="white" shine={6} />
      <Title text="UN MÓDULO OCULTO" at={HK.mod - 4} size={126} top={388} out={FLY - 1} tone="gold" shine={HK.ocu + 3} />
      <Title text="INSPECCIONABA" at={FLY + 1} size={150} top={212} tone="white" shine={HK.ins + 10} />
      <Title text="ORDENADORES" at={HK.ord - 4} size={158} top={380} tone="blue" shine={HK.ord + 7} />
      <div style={{ position: "absolute", inset: 0, translate: "-214px 0" }}>
        <Tag at={HK.sin - 1} top={560} size={84} bg={`linear-gradient(180deg, #FFD7D2, #FF6A5E 50%, ${RED})`} color="#2A0503">
          SIN AVISAR
        </Tag>
      </div>
      <Pill at={8} size={38} border={UMB_L} glow={UMB} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        ANTHROPIC YA LO HA RETIRADO
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — cronómetro de neón con las piezas del vídeo en órbita
// =====================================================================
const LM = { menos: W("lema", "menos"), min: W("lema", "minuto"), dur: len("lema", "pajaro") };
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
    <group key="b" scale={0.36} position={[0, -0.34, 0]} rotation={[0, Math.sin(f / 9) * 0.5, 0]}>
      <AppBox3D />
    </group>,
    <group key="f" scale={0.5} position={[0, -0.36, 0]} rotation={[0, Math.sin(f / 8) * 0.4, 0]}>
      <Finch3D open={0.9} flap={0.6 * Math.sin(f * 1.1)} legs={0} fan={0.8} />
    </group>,
    <group key="c" scale={0.34} position={[0, -0.38, 0]} rotation={[0, f / 14, 0]}>
      <Cage3D />
    </group>,
    <group key="l" scale={0.32} position={[0, -0.2, 0]} rotation={[0.1, Math.sin(f / 10) * 0.6, 0]}>
      <Laptop3D scan={(f / 20) % 1}>
        <BrandLogo3D slug="claude" size={0.8} depth={0.06} />
      </Laptop3D>
    </group>,
    <group key="s" scale={0.34} rotation={[0, Math.sin(f / 9 + 2) * 0.6, 0]}>
      <Shield3D color="#1F7BFF" back="#0B3FA8" rim="#A9B8D0" />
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
// 3. UMBER FINCH — el pinzón abre las alas y después va apuntando: tus piezas, tu antivirus y si usas VPN
// =====================================================================
const PA = { umb: W("pajaro", "umber"), fin: W("pajaro", "umber") + 10, nom: W("pajaro", "nombre"), paj: W("pajaro", "pajaro"), apu: W("pajaro", "apuntaba"), pie: W("pajaro", "piezas"), ant: W("pajaro", "antivirus"), usa: W("pajaro", "usabas"), vpn: W("pajaro", "vpn"), dur: len("pajaro", "prueba") };
const SPREAD = PA.fin - 2; // abre las alas
const TOUR = PA.apu - 7; // empieza la ronda
const STOPS = [PA.pie, PA.ant, PA.vpn]; // se planta encima de cada cosa
const PX = [-1.2, 0, 1.2];
const paCam = (f: number): Cam => orbit(keys(f, [0, SPREAD, TOUR, PA.dur], [0.42, 0.12, -0.08, 0.14], SINE), keys(f, [0, SPREAD - 3, SPREAD + 5, TOUR - 1, TOUR + 11, PA.dur], [8, 7.6, 8.2, 8, 12.3, 11.9]), 1.8, keys(f, [TOUR - 1, TOUR + 11], [1150, 1096]));
const PaWorld: React.FC = () => {
  const f = useCurrentFrame();
  const ink = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#C9DBF7", roughness: 0.5, envMapIntensity: 0.5 }), []);
  const sp = lerp(f, SPREAD - 3, SPREAD + 5, 0, 1, Easing.out(Easing.back(1.6)));
  const tour = lerp(f, TOUR - 1, TOUR + 9, 0, 1, SWEEP);
  const wings = f < TOUR ? sp * (1 - 0.25 * lerp(f, SPREAD + 16, SPREAD + 26, 0, 1)) : 1;
  const flap = f < TOUR ? 0.42 * sp * Math.sin((f - SPREAD) / 2.6) * Math.exp(-(f - SPREAD) / 26) : 0.6 * Math.sin(f * 1.25);
  const bx = keys(f, [TOUR, STOPS[0] - 3, STOPS[0] + 5, STOPS[1] - 3, STOPS[1] + 6, STOPS[2] - 3], [0, PX[0], PX[0], PX[1], PX[1], PX[2]]);
  const dip = STOPS.reduce((s, t) => s + kick(f, t, 5) * (f >= t ? 1 : 0), 0);
  const by = lerpN(0.36, 1.56, tour) - 0.12 * dip + (f >= TOUR ? 0.05 * Math.sin(f / 3.4) : 0);
  const cone = f >= STOPS[0] - 4 ? 1 : 0;
  const next = (x: number) => Math.min(1, Math.abs(bx - x) < 0.35 ? 1 : 0);
  return (
    <World3D {...paCam(f)} warm={WARM} cool={COOL} env={0.62} sunK={1.5} sun={[2, 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {(m) => (
          <>
            <group position={[0, 0, -3 * tour]} scale={1 - 0.999 * tour}>
              <Perch3D h={0.36} w={1.05} />
            </group>
            <group position={[bx, by, lerpN(0, 0.1, tour)]} rotation={[0, f < TOUR ? -0.2 + 0.14 * Math.sin(f / 15) : 0.24 * Math.sin(f / 9), 0]} scale={lerpN(0.74, 0.42, tour) * popSpring(f, 30, -5)}>
              <Finch3D open={wings} flap={flap} legs={1 - tour} look={f < TOUR ? 0.4 * Math.sin(f / 9) : 0} nod={tour * 0.55} tilt={f < TOUR ? 0.16 * Math.sin(f / 12) : 0} beak={f < TOUR ? Math.max(0, Math.sin((f - SPREAD) / 2.2)) * (f >= SPREAD && f < SPREAD + 18 ? 1 : 0) : 0} fan={wings} />
            </group>
            {tour > 0
              ? PX.map((x, i) => {
                  const q = popSpring(f, 30, TOUR + 1 + i * 2);
                  const hit = STOPS[i];
                  const on = f >= hit ? 1 : 0.35;
                  return (
                    <group key={x} position={[x, 0, 0.1]} scale={q}>
                      <Pedestal3D h={0.42} r={0.4} color={f >= hit ? UMB : BLUE} body={BODY} on={on} />
                      <group position={[0, 0.82 + 0.03 * Math.sin(f / 8 + i), 0.05]} scale={1 + 0.14 * kick(f, hit, 6)}>
                        {i === 0 ? (
                          <group rotation={[0.92, 0.32 * Math.sin(f / 13), 0.06]} scale={0.165}>
                            <Chip3D accent="#3FA2FF" lidColor="#24448A">
                              <Text3D text="CPU" at={TOUR - 6} stagger={1} mode="rise" material={ink} size={1.05} depth={0.05} bevel={0.01} position={[0, 0, 0.02]} />
                            </Chip3D>
                          </group>
                        ) : i === 1 ? (
                          <group rotation={[0, 0.24 * Math.sin(f / 11), 0]} scale={0.38}>
                            <Shield3D color="#1F7BFF" back="#0B3FA8" rim="#A9B8D0" />
                            <group position={[0, 0.06, 0.22]} scale={0.7}>
                              <Check3D color="#DDEBFF" />
                            </group>
                          </group>
                        ) : (
                          <group scale={0.32}>
                            <Globe3D on={0.8} color="#5CC2FF" t={f * 2.4} />
                            <mesh rotation={[1.25, 0.2, 0]} material={tunnel()}>
                              <torusGeometry args={[1.32, 0.1, 16, 72]} />
                            </mesh>
                          </group>
                        )}
                      </group>
                    </group>
                  );
                })
              : null}
            {!m && cone ? <ScanCone3D from={[bx, by + 0.42, 0.34]} to={[bx, 0.44, 0.16]} r={0.46} on={0.5 + 0.5 * Math.max(...PX.map(next))} /> : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={SPREAD} r={2.6} color={UMB_L} />
      {STOPS.map((t, i) => (
        <Ripple key={i} at={t} x={PX[i]} z={0.2} r={1.3} color={UMB_L} />
      ))}
      <Glow3D color={f < TOUR ? UMB : BLUE} size={5.8} position={[0, 1.2, -2.2]} opacity={0.5} />
    </World3D>
  );
};
const tunnel = (() => {
  let v: THREE.MeshPhysicalMaterial | null = null;
  return () => (v ??= new THREE.MeshPhysicalMaterial({ color: "#D9782E", roughness: 0.3, clearcoat: 1 }));
})();
const Pajaro: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(SPREAD, 9, 10);
  const c = projectCam([0, 0.95, 0.3], paCam(SPREAD));
  const cam = paCam(f);
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="nido" dur={dur} zoom={[1.1, 1.3]} base={[0, 0]} par={[-26, 26]} dim={0.1} blur={f >= TOUR ? 3 : 1} tint={BLUE} />
      {vignette(0.76)}
      <PaWorld />
      {capShade(0.62)}
      <Embers n={20} seed="pa" size={0.7} speed={1.1} opacity={0.6} palette={EMB} />
      <Shockwave at={SPREAD} x={c.x} y={c.y} color={UMB_L} max={860} width={26} />
      <Sparks at={SPREAD} x={c.x} y={c.y} seed="sp" n={36} speed={30} colors={["#fff", UMB_L, GOLD_L]} />
      <Feathers at={SPREAD + 1} x={c.x} y={c.y} seed="pa" n={12} />
      {STOPS.map((t, i) => {
        const p = projectCam([PX[i], 0.85, 0.3], paCam(t));
        return (
          <React.Fragment key={i}>
            <Shockwave at={t} x={p.x} y={p.y} color={UMB_L} max={360} width={16} />
            <Sparks at={t} x={p.x} y={p.y} seed={`it${i}`} n={24} speed={22} dur={16} colors={["#fff", UMB_L, BLUE_L]} />
          </React.Fragment>
        );
      })}
      <Bar active={1} />
      <Note />
      <Title text="UMBER FINCH" at={PA.umb - 4} size={168} top={208} out={TOUR - 1} tone="gold" shine={SPREAD + 5} />
      <Title text="NOMBRE DE PÁJARO" at={PA.nom - 3} size={124} top={392} out={TOUR - 1} tone="white" shine={PA.paj + 4} />
      <Title text="APUNTABA DATOS" at={TOUR + 1} size={142} top={212} tone="white" shine={PA.apu + 8} />
      <Title text="DE TU EQUIPO" at={TOUR + 6} size={146} top={374} tone="blue" shine={PA.pie + 6} />
      {PX.map((x, i) => {
        const p = projectCam([x, 0, 0.5], cam);
        return (
          <NameTag key={x} x={p.x} y={p.y + 24} at={STOPS[i] - 1} size={i === 1 ? 31 : 34}>
            <span style={{ color: "#8FF0B4", marginRight: 8 }}>✓</span>
            {["PIEZAS", "ANTIVIRUS", "VPN"][i]}
          </NameTag>
        );
      })}
      <Pill at={PA.paj - 3} size={38} border={UMB_L} glow={UMB} style={{ position: "absolute", left: 0, right: 0, top: 1204, ...(f >= TOUR - 1 ? { opacity: 0 } : {}) }}>
        «FINCH» ES PINZÓN EN INGLÉS
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LA PRUEBA — según Anthropic, contra perfiles falsos; muro de diez cuentas con una sola marcada
// =====================================================================
const PR = { seg: W("prueba", "segun"), emp: W("prueba", "empresa"), era: W("prueba", "era"), pru: W("prueba", "prueba"), con: W("prueba", "contra"), per: W("prueba", "perfiles"), fal: W("prueba", "falsos"), men: W("prueba", "menos"), pct: W("prueba", "10"), cue: W("prueba", "cuentas"), dur: len("prueba", "calma") };
const CARDS = PR.con - 5; // entran las fichas
const MASKS = PR.fal - 2; // caen las caretas
const WALL = PR.men - 5; // muro de diez cuentas
const PICK = PR.pct + 6; // se enciende una
const prCam = (f: number): Cam => orbit(keys(f, [0, CARDS, WALL, PR.dur], [-0.26, 0, 0.1, -0.12], SINE), keys(f, [0, CARDS, MASKS + 3, WALL - 1, WALL + 10, PR.dur], [10.4, 11, 10.6, 10.8, 12.2, 11.7]), 1.8, 1110);
const WX = (i: number): V3 => [((i % 5) - 2) * 0.68, i < 5 ? 1.32 : 0.48, 0.1];
const LIT = 7;
const PrWorld: React.FC = () => {
  const f = useCurrentFrame();
  const a = 1 - lerp(f, CARDS - 2, CARDS + 7, 0, 1, SWEEP);
  const b = lerp(f, CARDS, CARDS + 9, 0, 1, SWEEP) - lerp(f, WALL - 2, WALL + 7, 0, 1, SWEEP);
  const w = lerp(f, WALL, WALL + 8, 0, 1);
  const pick = lerp(f, PICK - 2, PICK + 4, 0, 1);
  const bird: V3 = f < CARDS ? [0, 1.43, 0.1] : [keys(f, [CARDS, MASKS, WALL, WALL + 8, PICK - 7, PICK + 3], [0, 1.05, 1.0, 1.12, 1.12, WX(LIT)[0]]), keys(f, [CARDS, CARDS + 8, WALL, WALL + 8, PICK - 7, PICK + 3], [1.43, 1.26, 1.3, 2.16, 2.16, 0.98]), keys(f, [WALL, PICK], [0.5, 0.75])];
  const air = f < CARDS ? 0 : 1;
  return (
    <World3D {...prCam(f)} warm={WARM} cool={COOL} env={0.62} sunK={1.5} sun={[2, 6, 6]} bloom={0.68}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {(m) => (
          <>
            {a > 0 ? (
              <group position={[0, 0, -2.6 * (1 - a)]} scale={0.3 + 0.7 * a}>
                <Pedestal3D h={0.4} r={0.6} color={UMB} body={BODY} on={a} />
                <group position={[0, 1.0, 0.05]} rotation={[0, 0.2 * Math.sin(f / 12), 0]}>
                  <BrandLogo3D slug="anthropic" size={1.24} depth={0.26} color="#E7D9C6" />
                </group>
              </group>
            ) : null}
            {b > 0
              ? [-1.16, 0, 1.16].map((x, i) => {
                  const q = lerp(f, CARDS + i * 2, CARDS + 9 + i * 2, 0, 1, Easing.out(Easing.back(1.3)));
                  const d = lerp(f, MASKS - 5 + i * 2, MASKS + 1 + i * 2, 0, 1, Easing.in(Easing.quad));
                  return (
                    <group key={x} position={[x * (0.4 + 0.6 * b), 0.62 - 1.4 * (1 - q), 0.1]} rotation={[0, -x * 0.12 + 0.07 * Math.sin(f / 10 + i), 0]} scale={0.72 * Math.max(0.001, b)}>
                      <Profile3D />
                      {d > 0 ? (
                        <group position={[0, 0.34 + 1.6 * (1 - d), 0.34]} rotation={[-0.5 * (1 - d), 0, 0.05 * Math.sin(f / 7 + i)]} scale={0.6}>
                          <Mask3D color="#D85A50" edge="#FFC9C2" />
                        </group>
                      ) : null}
                    </group>
                  );
                })
              : null}
            {w > 0
              ? Array.from({ length: 10 }, (_, i) => {
                  const [x, y, z] = WX(i);
                  const q = lerp(f, WALL + (i % 5) + (i < 5 ? 0 : 2), WALL + 8 + (i % 5) + (i < 5 ? 0 : 2), 0, 1, Easing.out(Easing.back(1.4)));
                  const on = i === LIT ? pick : 0;
                  return (
                    <group key={i} position={[x, y, z + 0.34 * on]} rotation={[0, 0.1 * Math.sin(f / 11 + i), 0]} scale={0.46 * q * (1 + 0.2 * on)}>
                      <Profile3D />
                      {on > 0 ? (
                        <mesh key="marco" position={[0, 0, -0.07]}>
                          <boxGeometry args={[1.46, 1.76, 0.06]} />
                          <meshBasicMaterial color="#F0913A" toneMapped={false} />
                        </mesh>
                      ) : (
                        <mesh key="sombra" position={[0, 0, 0.3]} renderOrder={4}>
                          <planeGeometry args={[1.32, 1.62]} />
                          <meshBasicMaterial color="#030818" transparent opacity={0.45 * pick} depthWrite={false} />
                        </mesh>
                      )}
                    </group>
                  );
                })
              : null}
            <group position={[bird[0], bird[1] + 0.04 * Math.sin(f / 3.4) * air, bird[2]]} rotation={[0, f < CARDS ? 0.35 * Math.sin(f / 11) : -0.2 * Math.sin(f / 9), 0]} scale={0.4 * popSpring(f, 30, -5)}>
              <Finch3D open={air} flap={0.6 * air * Math.sin(f * 1.25)} legs={1 - air} nod={0.4 * air} look={f < CARDS ? 0.4 * Math.sin(f / 8) : 0} fan={air} />
            </group>
            {!m && f >= CARDS + 4 && f < WALL ? <ScanCone3D from={[bird[0], bird[1] + 0.4, 0.75]} to={[bird[0], 0.3, 0.3]} r={0.5} on={0.9} /> : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={MASKS + 1} r={2.8} color={RED_L} />
      <Ripple at={PICK} x={WX(LIT)[0]} z={0.4} r={2} color={UMB_L} />
      <Glow3D color={f >= CARDS && f < WALL ? RED : BLUE} size={5.8} position={[0, 1.2, -2.2]} opacity={0.44} />
    </World3D>
  );
};
const Prueba: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(MASKS + 1, 10, 11);
  const p = projectCam([WX(LIT)[0], WX(LIT)[1], 0.5], prCam(PICK));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="archivo" dur={dur} zoom={[1.1, 1.3]} base={[0, 0]} par={[24, -24]} dim={0.12} blur={1.5} tint={f >= MASKS && f < WALL ? RED : BLUE} />
      {vignette(0.76)}
      <PrWorld />
      {capShade(0.62)}
      {[-1.16, 0, 1.16].map((x, i) => {
        const q = projectCam([x, 0.88, 0.4], prCam(MASKS + 1 + i * 2));
        return (
          <React.Fragment key={x}>
            <Shockwave at={MASKS + 1 + i * 2} x={q.x} y={q.y} color={RED_L} max={360} width={16} />
            <Sparks at={MASKS + 1 + i * 2} x={q.x} y={q.y} seed={`ms${i}`} n={20} speed={22} dur={15} colors={["#fff", RED_L, RED]} />
          </React.Fragment>
        );
      })}
      <Shockwave at={PICK} x={p.x} y={p.y} color={UMB_L} max={520} width={20} />
      <Sparks at={PICK} x={p.x} y={p.y} seed="pk" n={34} speed={26} colors={["#fff", UMB_L, GOLD_L]} />
      <Bar active={2} />
      <Note />
      <Title text="ERA UNA PRUEBA" at={PR.emp - 4} size={142} top={212} out={CARDS + 1} tone="white" shine={PR.era + 2} />
      <Pill at={PR.seg + 1} size={42} border={UMB_L} glow={UMB} style={{ position: "absolute", left: 0, right: 0, top: 1204, ...(f >= WALL ? { opacity: 0 } : {}) }}>
        ESO DICE ANTHROPIC
      </Pill>
      <Title text="CONTRA PERFILES" at={CARDS + 3} size={132} top={212} out={WALL - 1} tone="white" shine={PR.per + 4} />
      <Title text="FALSOS" at={PR.fal - 4} size={176} top={362} out={WALL - 1} tone="red" shine={MASKS + 6} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 176, height: 478, opacity: lerp(f, WALL, WALL + 6, 0, 1), background: "linear-gradient(90deg, rgba(3,8,24,0.86) 0%, rgba(3,8,24,0.7) 52%, rgba(3,8,24,0) 88%)", maskImage: "linear-gradient(180deg, transparent, #000 16%, #000 84%, transparent)" }} />
      <GtaFx name="ia29-contador" from={WALL + 1} durationInFrames={90} style={{ translate: "20px -372px", scale: "0.87", transformOrigin: "80px 590px" }} />
      <Pill at={PICK} size={36} border={UMB_L} glow={UMB} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        PLANES FREE, PRO, MAX Y ULTRA
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. LO QUE ASEGURA — el haz se estrella en un cristal: chats y documentos, sin leer; después, los datos se borran
// =====================================================================
const CL = { ase: W("calma", "asegura"), ley: W("calma", "leyo"), cha: W("calma", "chats"), doc: W("calma", "documentos"), bor: W("calma", "borrando"), dat: W("calma", "datos"), dur: len("calma", "util") };
const STOPB = CL.ley + 1; // el haz choca con el cristal
const ERASE = CL.bor - 5; // cambia la escena
const clCam = (f: number): Cam => orbit(keys(f, [0, ERASE, CL.dur], [-0.2, 0.06, -0.14], SINE), keys(f, [0, STOPB - 3, STOPB + 4, ERASE, ERASE + 9, CL.dur], [11.8, 11.4, 11, 11.2, 10.4, 10]), 1.8, 1112);
const ClWorld: React.FC = () => {
  const f = useCurrentFrame();
  const sw = lerp(f, ERASE - 2, ERASE + 8, 0, 1, SWEEP);
  const plate = lerp(f, STOPB - 7, STOPB, 0, 1);
  const hit = f >= STOPB ? ((f - STOPB) / 18) % 2.2 : 0;
  const era = lerp(f, ERASE + 5, CL.dur + 4, 0, 1, Easing.inOut(Easing.quad));
  return (
    <World3D {...clCam(f)} warm={WARM} cool={COOL} env={0.62} sunK={1.5} sun={[2, 6, 6]} bloom={0.68}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {(m) => (
          <>
            {sw < 1 ? (
              <group position={[3.8 * sw, 0, 0]}>
                <group position={[0.42, 1.16 + 0.04 * Math.sin(f / 8), 0]} rotation={[0, -0.3 + 0.08 * Math.sin(f / 11), 0]} scale={0.66 * popSpring(f, 30, Math.min(2, CL.cha - 8)) * (1 + 0.12 * kick(f, CL.cha, 6))}>
                  <Chat3D color="#A9BEE2" dots={BLUE} />
                </group>
                <group position={[1.22, 0.76 + 0.03 * Math.sin(f / 9 + 1), -0.1]} rotation={[0, -0.36 + 0.06 * Math.sin(f / 10), 0.04]} scale={0.46 * popSpring(f, 30, 0) * (1 + 0.12 * kick(f, CL.doc, 6))}>
                  <Doc3D title={["TUS", "DOCUMENTOS"]} accent="#1F7BFF" sign={0} lines={6} size={0.24} />
                </group>
                {!m && plate > 0 ? (
                  <group position={[-0.24, 0.98, 0.5]} rotation={[0, -0.85, 0]} scale={0.98}>
                    <Plate3D on={plate} hit={Math.min(1, hit)} color="#1C9A58" light="#C9FFDF" />
                  </group>
                ) : null}
                <group position={[-1.12, 0, 0.1]}>
                  <Perch3D h={0.5} w={0.7} />
                  <group position={[0, 0.5, 0]} rotation={[0, 1.1 + 0.06 * Math.sin(f / 9), 0]} scale={0.62}>
                    <Finch3D open={0.35 * kick(f, STOPB, 7)} flap={0.4} nod={0.1} look={0.1 * Math.sin(f / 7)} tilt={0.1 * Math.sin(f / 11)} />
                  </group>
                </group>
                {!m ? <ScanCone3D from={[-0.78, 1.3, 0.3]} to={[-0.22, 1.0, 0.44]} r={0.36} on={lerp(f, STOPB - 8, STOPB - 2, 0, 1)} rings={2} /> : null}
              </group>
            ) : null}
            {sw > 0 ? (
              <group position={[-3.6 * (1 - sw), 0, 0]}>
                <Pedestal3D h={0.16} r={0.95} color={BLUE} body={BODY} on={1} />
                <group position={[-0.12, 0.14, 0]} rotation={[0, -0.22 + 0.06 * Math.sin(f / 12), 0]} scale={0.86}>
                  <DataBlock3D p={era} />
                </group>
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={STOPB} x={-0.2} z={0.4} r={2.4} color="#9CF0BD" />
      <Glow3D color={f >= ERASE ? BLUE : YES} size={5.6} position={[0, 1.2, -2]} opacity={0.42} />
    </World3D>
  );
};
const Calma: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(STOPB, 8, 10);
  const c = projectCam([-0.24, 1, 0.6], clCam(STOPB));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="archivo" dur={dur} zoom={[1.42, 1.28]} base={[0, 0]} par={[24, -24]} dim={0.16} blur={2} tint={f >= ERASE ? BLUE : "#1C9A58"} />
      {vignette(0.76)}
      <ClWorld />
      {capShade(0.62)}
      <Shockwave at={STOPB} x={c.x} y={c.y} color="#9CF0BD" max={760} width={24} />
      <Sparks at={STOPB} x={c.x} y={c.y} seed="cl" n={40} speed={28} colors={["#fff", "#9CF0BD", YES]} />
      <WhiteFlash at={STOPB} peak={0.24} dur={6} />
      {f >= ERASE + 6 ? <Embers n={34} seed="er" size={0.9} speed={2.2} opacity={0.8} palette={EMB} /> : null}
      <Bar active={3} />
      <Note />
      <Title text="DICE QUE NO LEYÓ" at={CL.ase - 1} size={128} top={212} out={ERASE - 1} tone="white" shine={STOPB + 3} />
      <Title text="CHATS NI DOCUMENTOS" at={CL.cha - 4} size={111} top={364} out={ERASE - 1} tone="green" shine={CL.doc + 3} />
      <Title text="Y ESTÁ BORRANDO" at={ERASE + 1} size={132} top={212} tone="white" shine={CL.bor + 6} />
      <Title text="LOS DATOS" at={CL.dat - 5} size={172} top={364} tone="blue" shine={CL.dat + 4} />
      <Pill at={3} size={40} border="#9CF0BD" glow={YES} style={{ position: "absolute", left: 0, right: 0, top: 1204, ...(f >= ERASE ? { opacity: 0 } : {}) }}>
        LO AFIRMA ANTHROPIC
      </Pill>
      <Pill at={ERASE + 3} size={38} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        SALVO LO QUE EXIJA LA LEY
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. LO ÚTIL — se actualiza la app en el ordenador y el pinzón sale volando de la pantalla
// =====================================================================
const UT = { uti: W("util", "util"), act: W("util", "actualiza"), cla: W("util", "claude"), ord: W("util", "ordenador"), ver: W("util", "version"), nue: W("util", "nueva"), ya: W("util", "ya"), lle: W("util", "lleva"), dur: len("util", "opinion") };
const PUSH = UT.cla + 5; // se pulsa el botón
const DONE_AT = UT.ver + 1; // termina la actualización
const GO = UT.nue - 2; // el pinzón se va
const FX2 = UT.nue - 12; // el sello cae 17 fotogramas después
const utCam = (f: number): Cam => orbit(keys(f, [0, DONE_AT, UT.dur], [-0.22, 0.02, 0.18], SINE), keys(f, [0, PUSH - 4, PUSH + 4, GO, UT.dur], [11.4, 10.4, 10, 10.6, 11.2]), 1.9, 1112);
const UtWorld: React.FC = () => {
  const f = useCurrentFrame();
  const press = f >= PUSH ? 1 - lerp(f, PUSH + 3, PUSH + 7, 0, 1) : 0;
  const prog = lerp(f, PUSH + 3, DONE_AT - 1, 0, 1);
  const done = f >= DONE_AT;
  const go = lerp(f, GO, GO + 38, 0, 1);
  const pop = lerp(f, GO - 1, GO + 6, 0, 1);
  const B: V3 = [keys(f, [GO, GO + 8, GO + 25, GO + 38], [0.2, 0.92, 1.06, 2.9]), keys(f, [GO, GO + 8, GO + 25, GO + 38], [0.8, 0.98, 0.96, 1.5]) + 0.05 * Math.sin(f / 3), keys(f, [GO, GO + 8, GO + 38], [-0.3, 0.6, 1])];
  const size = keys(f, [GO, GO + 8, GO + 38], [0.12, 0.5, 0.58]);
  const drop = lerp(f, -5, 2, 0, 1, Easing.out(Easing.back(1.2)));
  return (
    <World3D {...utCam(f)} warm={WARM} cool={COOL} env={0.68} sunK={1.65} sun={[-2.5, 6, 6]} bloom={0.62}>
      <Reflect3D y={0} strength={0.22} size={12} color={FLOOR}>
        {(m) => (
          <>
            <group position={[0, 1.6 * (1 - drop), 0.1]} rotation={[0, 0.05 * Math.sin(f / 13), 0]} scale={0.98 * (1 + 0.03 * kick(f, DONE_AT, 6))}>
              <Laptop3D on={1} screen={done ? "#0F5A36" : "#12357E"} scan={done ? 0 : prog > 0 ? (prog * 2.2) % 1 : 0}>
                <group position={[0, 0.3, 0.04]} rotation={[0, 0.3 * Math.sin(f / 12), 0]}>
                  <BrandLogo3D slug="claude" size={0.62} depth={0.12} />
                </group>
                <group position={[0, -0.34, 0.1]} scale={0.62 * popSpring(f, 30, 2)}>
                  <Button3D text={done ? "AL DÍA" : "ACTUALIZAR"} color={done ? "#12924A" : "#D9662E"} press={press} p={done ? 0 : prog} />
                </group>
              </Laptop3D>
            </group>
            {done ? (
              <group position={[-1.02, 1.42, 0.35]} rotation={[0, 0.2, 0]} scale={0.4 * popSpring(f, 30, DONE_AT)}>
                <mesh rotation={[PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.72, 0.72, 0.16, 48]} />
                  <meshPhysicalMaterial color="#189A50" roughness={0.35} clearcoat={0.8} />
                </mesh>
                <group position={[0, 0.02, 0.14]} scale={0.8}>
                  <Check3D color="#E8FFF1" />
                </group>
              </group>
            ) : null}
            {!m && pop > 0 && go < 1 ? (
              <group position={B} rotation={[0, keys(f, [GO, GO + 10, GO + 22, GO + 30], [0.2, -0.3, -0.1, 1.1]), -0.06]} scale={size}>
                <Finch3D open={1} flap={0.7 * Math.sin(f * 1.3)} legs={0} fan={1} beak={Math.max(0, Math.sin(f / 2.2))} />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={DONE_AT} r={2.8} color="#9CF0BD" />
      <Glow3D color={done ? YES : BLUE} size={5.2} position={[0, 1.2, -2]} opacity={0.36} />
    </World3D>
  );
};
const Util: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(DONE_AT, 7, 10);
  const p = projectCam([0, 0.52, -0.3], utCam(PUSH));
  const d = projectCam([0, 0.9, -0.2], utCam(DONE_AT));
  const g = projectCam([0.92, 1.3, 0.6], utCam(GO + 8));
  const tap = lerp(f, PUSH - 10, PUSH - 2, 1, 0, EASE_MOVE);
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <AbsoluteFill style={{ filter: "brightness(1.6) saturate(1.22)" }}>
        <UhdPhoto dir={IMG} name="ventana" dur={dur} zoom={[1.1, 1.24]} base={[0, 0]} par={[-24, 24]} dim={0} blur={0.6} tint={f >= DONE_AT ? "#1C7A48" : "#3A2A12"} />
      </AbsoluteFill>
      {vignette(0.46)}
      <UtWorld />
      {capShade(0.62)}
      <Shockwave at={PUSH} x={p.x} y={p.y} color={UMB_L} max={360} width={18} />
      <Sparks at={PUSH} x={p.x} y={p.y} seed="pu" n={20} speed={20} dur={15} colors={["#fff", UMB_L]} />
      <Shockwave at={DONE_AT} x={d.x} y={d.y} color="#9CF0BD" max={860} width={26} />
      <Sparks at={DONE_AT} x={d.x} y={d.y} seed="dn" n={44} speed={30} colors={["#fff", "#9CF0BD", YES]} />
      <WhiteFlash at={DONE_AT} peak={0.22} dur={6} />
      <Feathers at={GO + 6} x={g.x} y={g.y} seed="ut" n={8} />
      <Bar active={4} />
      <Note />
      <Pill at={2} size={46} bg={BLUE} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 206, rotate: "-2deg" }}>
        📌 LO ÚTIL
      </Pill>
      <Title text="ACTUALIZA CLAUDE" at={UT.act - 4} size={126} top={288} out={DONE_AT + 1} tone="white" shine={UT.act + 8} />
      <Title text="EN TU ORDENADOR" at={UT.ord - 5} size={128} top={430} out={DONE_AT + 1} tone="blue" shine={UT.ord + 5} />
      <Title text="LA VERSIÓN NUEVA" at={DONE_AT + 3} size={124} top={290} tone="white" shine={UT.nue + 4} />
      <Title text="YA NO LO LLEVA" at={UT.ya - 3} size={142} top={428} tone="green" shine={UT.lle + 3} />
      {f >= PUSH - 12 && f < PUSH + 12 ? <Tap x={p.x + 150 * tap} y={p.y + 190 * tap} down={f >= PUSH - 1 && f < PUSH + 4} opacity={interpolate(f, [PUSH - 12, PUSH - 8, PUSH + 6, PUSH + 12], [0, 1, 1, 0], clamp)} /> : null}
      <Pill at={UT.act + 6} size={38} style={{ position: "absolute", left: 0, right: 0, top: 1204, ...(f >= FX2 ? { opacity: 0 } : {}) }}>
        DESCARGA OFICIAL: CLAUDE.AI/DOWNLOAD
      </Pill>
      <GtaFx name="ia29-sello" from={FX2} durationInFrames={64} style={{ translate: "0 -46px", scale: "0.78" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. OPINIÓN — la jaula atrapa al perfil falso (bien); el pinzón escondido queda bajo el foco (no)
// =====================================================================
const OP = { op: W("opinion", "opinion"), caz: W("opinion", "cazar"), tra: W("opinion", "tramposos"), bie: W("opinion", "bien"), hac: W("opinion", "hacerlo"), esc: W("opinion", "escondidas"), no: W("opinion", "no"), dur: len("opinion", "cierre") };
const TRAP = OP.tra + 3; // cae la jaula
const DARK = OP.hac - 5; // se apaga la luz
const SPOT = OP.esc + 3; // el foco descubre al pinzón
const NOPE = OP.no + 1;
const opCam = (f: number): Cam => orbit(keys(f, [0, TRAP, DARK, OP.dur], [-0.24, 0, 0.08, -0.12], SINE), keys(f, [0, TRAP - 4, TRAP + 4, DARK, SPOT, OP.dur], [12, 11.4, 10.8, 11.2, 10.4, 9.9]), 1.8, 1118);
const OpWorld: React.FC = () => {
  const f = useCurrentFrame();
  const fall = lerp(f, TRAP - 8, TRAP, 0, 1, Easing.in(Easing.quad));
  const out = lerp(f, DARK - 2, DARK + 8, 0, 1, SWEEP);
  const inn = lerp(f, DARK, DARK + 9, 0, 1, Easing.out(Easing.cubic));
  const spot = lerp(f, SPOT - 2, SPOT + 1, 0, 1);
  const red = lerp(f, NOPE - 1, NOPE + 2, 0, 1);
  const jump = kick(f, SPOT, 9);
  return (
    <World3D {...opCam(f)} warm={WARM} cool={COOL} env={0.62 - 0.2 * out} sunK={1.55 - 0.75 * out + 0.5 * spot} sun={[2, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {(m) => (
          <>
            {out < 1 ? (
              <group position={[-3.8 * out, 0, 0]}>
                <group position={[0, 0.6 + 0.04 * Math.sin(f / 7) - 0.02 * fall, 0]} rotation={[0, 0.25 * Math.sin(f / (f > TRAP ? 4 : 11)), 0]} scale={0.52 * popSpring(f, 30, -3)}>
                  <Profile3D />
                  <group position={[0, 0.34, 0.34]} scale={0.6}>
                    <Mask3D color="#D85A50" edge="#FFC9C2" />
                  </group>
                </group>
                {fall > 0 ? (
                  <group position={[0, 2.9 * (1 - fall) + bounce(f, TRAP, 0.12, 5, 2), 0]} rotation={[0, 0.2, 0.03 * kick(f, TRAP, 7) * Math.sin(f * 1.6)]} scale={0.74}>
                    <Cage3D />
                  </group>
                ) : null}
                {f >= OP.bie - 3 ? (
                  <group position={[1.18, 1.1, 0.5]} rotation={[0, -0.2 + 0.1 * Math.sin(f / 8), 0]} scale={0.5 * popSpring(f, 30, OP.bie - 3)}>
                    <mesh rotation={[PI / 2, 0, 0]}>
                      <cylinderGeometry args={[0.72, 0.72, 0.16, 48]} />
                      <meshPhysicalMaterial color="#189A50" roughness={0.35} clearcoat={0.8} />
                    </mesh>
                    <group position={[0, 0.02, 0.14]} scale={0.8}>
                      <Check3D color="#E8FFF1" />
                    </group>
                  </group>
                ) : null}
              </group>
            ) : null}
            {inn > 0 ? (
              <group position={[3.4 * (1 - inn), 0, 0]}>
                <group position={[-0.42, 0, -0.2]} rotation={[0, 0.24, 0]} scale={0.8}>
                  <AppBox3D open={0.52} glow={0.4} />
                </group>
                <group position={[0.5 + 0.24 * spot, 0.12 * jump, 0.62]} rotation={[0, -0.24 + 0.2 * Math.sin(f / 8) * (1 - spot), 0]} scale={0.72}>
                  <Finch3D open={0.75 * jump} flap={0.5 * Math.sin(f * 1.1)} look={spot > 0 ? 0.16 * Math.sin(f / 3) : 0.6 * Math.sin(f / 6)} nod={0.1} beak={jump} eye={1} eyeColor={red > 0.5 ? "#FF5A48" : "#58B4FF"} fan={0.3 + 0.5 * jump} />
                </group>
                {!m ? <ScanCone3D from={[0.2, 3.9, 1.8]} to={[0.72, 0, 0.62]} r={0.95} on={0.75 * spot} color={red > 0.5 ? "#FF5A48" : "#FFDFA0"} rings={0} /> : null}
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={TRAP} r={2.8} color={GOLD_L} />
      <Ripple at={SPOT} x={0.7} z={0.6} r={2.2} color={GOLD_L} />
      <Ripple at={NOPE} x={0.7} z={0.6} r={2.8} color={RED_L} />
      <Glow3D color={red > 0.5 ? RED : f >= DARK ? "#2A3F78" : YES} size={5.6} position={[0, 1.2, -2]} opacity={0.4} />
    </World3D>
  );
};
const Opinion: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(TRAP, 11, 11);
  const b = useShake(NOPE, 11, 11);
  const c = projectCam([0, 0.7, 0.8], opCam(TRAP));
  const g = projectCam([0.72, 0.7, 0.9], opCam(NOPE));
  const night = lerp(f, DARK - 2, DARK + 6, 0, 1);
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <UhdPhoto dir={IMG} name="nido" dur={dur} zoom={[1.34, 1.2]} base={[0, 0]} par={[26, -26]} dim={0.14 + 0.3 * night} blur={2.4} tint={f >= NOPE ? RED : f >= DARK ? "#1B2C58" : "#1C9A58"} />
      {vignette(0.76)}
      <OpWorld />
      {capShade(0.62)}
      <Embers n={18} seed="op" size={0.7} speed={0.9} opacity={0.55} palette={EMB} />
      <Shockwave at={TRAP} x={c.x} y={c.y} color={GOLD_L} max={780} width={26} />
      <Sparks at={TRAP} x={c.x} y={c.y} seed="tr" n={44} speed={30} colors={["#fff", GOLD_L, GOLD]} />
      <WhiteFlash at={TRAP} peak={0.24} dur={6} />
      <Feathers at={SPOT + 1} x={g.x} y={g.y - 40} seed="op" n={8} />
      <Shockwave at={NOPE} x={g.x} y={g.y} color={RED_L} max={820} width={28} />
      <Sparks at={NOPE} x={g.x} y={g.y} seed="no" n={46} speed={30} colors={["#fff", RED_L, RED]} />
      <Bar active={5} />
      <Note />
      <Pill at={OP.op - 3} size={42} bg={BLUE} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 206, rotate: "-2deg" }}>
        <svg width={38} height={36} viewBox="0 0 38 36">
          <path d="M 6 3 H 32 a 4 4 0 0 1 4 4 V 22 a 4 4 0 0 1 -4 4 H 18 L 9 34 V 26 H 6 a 4 4 0 0 1 -4 -4 V 7 a 4 4 0 0 1 4 -4 Z" fill="#fff" />
          <path d="M 9 11 H 29 M 9 18 H 23" stroke={BLUE} strokeWidth={3.4} strokeLinecap="round" />
        </svg>
        MI OPINIÓN
      </Pill>
      <Title text="CAZAR TRAMPOSOS" at={OP.caz - 3} size={130} top={290} out={DARK - 1} tone="white" shine={TRAP + 3} />
      <Title text="ESTÁ BIEN" at={OP.bie - 5} size={156} top={434} out={DARK - 1} tone="green" shine={OP.bie + 4} />
      <Title text="A ESCONDIDAS" at={DARK + 3} size={150} top={290} tone="white" shine={SPOT + 3} />
      <Title text="NO" at={NOPE - 4} size={196} top={450} tone="red" shine={NOPE + 5} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 8. CIERRE — la pregunta: con el SÍ, el pinzón abre las alas y te escanea; con el NO, cae la jaula
// =====================================================================
const CI = { segu: W("cierre", "seguirias"), usa: W("cierre", "usando"), mir: W("cierre", "mira"), equ: W("cierre", "equipo"), avi: W("cierre", "avisar"), te: W("cierre", "te"), com: W("cierre", "comentarios") };
const TAPS = [CI.equ - 2, CI.equ + 15];
const ciCam = (f: number): Cam => orbit(keys(f, [0, 130], [-0.18, 0.16], SINE), keys(f, [0, 20, 130], [12.4, 11.6, 11]), 1.6, 958);
const CiWorld: React.FC = () => {
  const f = useCurrentFrame();
  const yes = lerp(f, TAPS[0] + 1, TAPS[0] + 6, 0, 1, Easing.out(Easing.back(1.5))) - lerp(f, TAPS[1] - 2, TAPS[1] + 3, 0, 1);
  const fall = lerp(f, TAPS[1] - 4, TAPS[1] + 4, 0, 1, Easing.in(Easing.quad));
  const shut = TAPS[1] + 4;
  const caught = f >= shut;
  return (
    <World3D {...ciCam(f)} warm={WARM} cool={COOL} env={0.62} sunK={1.5} sun={[2, 6, 6]} bloom={0.68}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {(m) => (
          <>
            <group position={[0, 0.02 + 0.16 * Math.max(0, yes) + bounce(f, shut, 0.08, 6, 2), 0]} rotation={[0, 0.16 * Math.sin(f / 11), 0]} scale={0.68 * popSpring(f, 30, -4)}>
              <Finch3D open={Math.max(0, yes)} flap={0.5 * Math.sin(f * 1.1) * Math.max(0, yes)} legs={1} look={f < TAPS[0] ? 0.5 * Math.sin(f / 9) : caught ? 0.4 * Math.sin(f / 5) : 0} tilt={0.14 * Math.sin(f / 10)} beak={yes > 0.5 ? 0.6 : 0} eye={1} fan={Math.max(0.3, yes)} />
            </group>
            {fall > 0 ? (
              <group position={[0, 2.8 * (1 - fall) + bounce(f, shut, 0.08, 5, 2), 0]} rotation={[0, 0.2, 0]} scale={0.63}>
                <Cage3D />
              </group>
            ) : null}
            {!m && yes > 0 ? <ScanCone3D from={[0, 0.94, 0.6]} to={[0, 0.5, 5.4]} r={1.5} on={0.5 * yes} /> : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={shut} r={2.6} color={GOLD_L} />
      <Glow3D color={yes > 0.4 ? BLUE : UMB} size={5} position={[0, 1, -1.8]} opacity={0.5} />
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
    { t: "SÍ", c: BLUE, l: BLUE_L },
    { t: "NO", c: "#D9551E", l: UMB_L },
  ];
  const c = projectCam([0, 0.7, 0.4], ciCam(TAPS[1] + 4));
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      <UhdPhoto dir={IMG} name="placa" dur={dur} zoom={[1.24, 1.1]} par={[24, -24]} dim={0.12} blur={1} tint={BLUE} />
      {vignette(0.72)}
      <CiWorld />
      {capShade(0.62)}
      <Embers n={18} seed="ci" size={0.7} speed={0.9} opacity={0.6} palette={EMB} />
      <Shockwave at={TAPS[1] + 4} x={c.x} y={c.y} color={GOLD_L} max={620} width={22} />
      <Feathers at={TAPS[1] + 5} x={c.x} y={c.y - 40} seed="ci" n={10} />
      <Bar active={6} />
      <Note />
      <Title text="¿SEGUIRÍAS" at={1} size={164} top={212} tone="white" shine={CI.segu + 8} />
      <Title text="USÁNDOLA?" at={CI.usa - 2} size={172} top={386} tone="gold" shine={CI.usa + 8} />
      {B.map((p, i) => (
        <div key={p.t} style={{ position: "absolute", left: bx[i] - 200, width: 400, top: tapY - 56, height: 112, borderRadius: 28, background: `linear-gradient(180deg, ${p.l}, ${p.c} 45%)`, color: "#fff", border: "4px solid rgba(255,255,255,0.65)", fontFamily: FONT_HEAD, fontSize: 84, lineHeight: "102px", textAlign: "center", scale: String(popSpring(f, fps, 6 + i * 3) * press(TAPS[i])), textShadow: "0 3px 8px rgba(0,0,0,0.45)", boxShadow: `0 10px 0 ${C.ink}, 0 0 ${f >= TAPS[i] && f < TAPS[i] + 14 ? 70 : 26}px ${p.c}` }}>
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
        Fuentes: Centro de ayuda de Claude · The Next Web · Hipertextual · Cybernews
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada 1080×1920; zona clave y 240-1680)
// =====================================================================
const ThumbWorld: React.FC = () => (
  <World3D {...orbit(-0.04, 9.3, 1.8, 1066, 0)} warm={WARM} cool={COOL} env={0.68} sunK={1.65} sun={[2.5, 6, 6]} bloom={0.72}>
    <Reflect3D y={0} strength={0.26} size={12} color={FLOOR}>
      {() => (
        <>
          <group position={[0.36, 0, -0.35]} rotation={[0, -0.06, 0]} scale={1.02}>
            <AppBox3D open={0.62} glow={1} />
          </group>
          <group position={[0.62, 0.02, 0.85]} rotation={[0, -0.34, 0]} scale={1.02}>
            <Finch3D look={0.1} beak={0.7} tilt={-0.08} fan={0.6} open={0.12} flap={0.2} />
          </group>
        </>
      )}
    </Reflect3D>
    <Glow3D color={BLUE} size={5.8} position={[0.2, 1.4, -1.8]} opacity={0.62} />
    <Glow3D color={UMB} size={3.6} position={[0.5, 0.9, -1.6]} opacity={0.4} />
  </World3D>
);
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <UhdPhoto dir={IMG} name="placa" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0} tint={BLUE} />
    {vignette(0.6)}
    <ThumbWorld />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,8,24,0) 54%, rgba(3,8,24,0.88) 65%, rgba(3,8,24,0.95) 100%)" }} />
    <div style={{ position: "absolute", left: 80, top: 244, display: "flex" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1106, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <MetalText text="CLAUDE TENÍA" size={180} top="#FFFFFF" mid="#EAF3FF" bot="#A9BEDF" shineAt={-100} glow="rgba(31,123,255,0.7)" />
      <div style={{ marginTop: 4 }}>
        <MetalText text="UN MÓDULO OCULTO" size={134} top="#FFFBEA" mid={GOLD_L} bot="#E08A1E" shineAt={-100} glow={GOLD} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1530, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 68, lineHeight: 1.14, color: "#04173A", background: `linear-gradient(180deg, ${BLUE_XL}, ${BLUE_L} 55%, ${BLUE})`, padding: "0 30px 5px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${BLUE}88`, whiteSpace: "nowrap" }}>INSPECCIONABA ORDENADORES</div>
    </div>
    <AiImageNote top={1700} text="FONDO GENERADO CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: LemaScene, Enter: scanIn, overlap: TEAR, sfx: null },
  { key: "pajaro", firstSeg: "pajaro", C: Pajaro, Enter: portalIn, overlap: TEAR, sfx: null },
  { key: "prueba", firstSeg: "prueba", C: Prueba, Enter: maskIn, overlap: TEAR, sfx: null },
  { key: "calma", firstSeg: "calma", C: Calma, Enter: featherIn, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: cageUp, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: featherIn2, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: cageSide, overlap: TEAR, sfx: null },
];

const CUTS: [string, string, number][] = [
  ["lema", TRANS_SFX.scan, 0.46],
  ["pajaro", TRANS_SFX.portal, 0.5],
  ["prueba", TRANS_SFX.mask, 0.46],
  ["calma", TRANS_SFX.feather, 0.46],
  ["util", TRANS_SFX.cage, 0.5],
  ["opinion", TRANS_SFX.feather, 0.46],
  ["cierre", TRANS_SFX.cage, 0.5],
];
export const SfxCues: React.FC = () => {
  const g = (id: string, f: number) => (id === "hook" ? 0 : sceneF(id)) + f;
  const cue = (id: string, f: number, src: string, volume: number) => <Sfx key={`${id}-${f}-${src}`} at={g(id, f)} src={src} volume={volume} />;
  return (
    <>
      {CUTS.map(([id, src, v]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={v} />
      ))}
      {/* cortes nuevos: el aleteo del ala y el golpe de los barrotes */}
      {["calma", "opinion"].map((id) => cue(id, 0, "flutter", 0.4))}
      {["util", "cierre"].map((id) => cue(id, 3, "impact", 0.34))}
      {/* gancho: se abre la app, asoma el pinzón, vuela y escanea */}
      {cue("hook", 0, "flutter", 0.4)}
      {cue("hook", 2, "boom", 0.34)}
      {cue("hook", OPEN, "lock", 0.44)}
      {cue("hook", OPEN + 2, "impact", 0.36)}
      {cue("hook", OPEN + 9, "chirp", 0.34)}
      {cue("hook", FLY, "flutter", 0.46)}
      {cue("hook", LAND, "scan", 0.4)}
      {cue("hook", HK.ord, "tick", 0.3)}
      {cue("hook", ALERT, "impact", 0.42)}
      {cue("hook", ALERT + 1, "glitch", 0.3)}
      {/* lema */}
      {cue("lema", LM.menos - 1, "stamp", 0.44)}
      {cue("lema", LM.min, "ding", 0.26)}
      {/* umber finch */}
      {cue("pajaro", SPREAD - 2, "flutter", 0.46)}
      {cue("pajaro", SPREAD, "impact", 0.34)}
      {cue("pajaro", SPREAD + 6, "chirp", 0.36)}
      {cue("pajaro", TOUR, "whoosh", 0.32)}
      {cue("pajaro", TOUR + 3, "flutter", 0.34)}
      {STOPS.map((t, i) => cue("pajaro", t, "scan", [0.32, 0.3, 0.32][i]))}
      {STOPS.map((t, i) => cue("pajaro", t + 1, "tick", [0.4, 0.4, 0.42][i]))}
      {/* la prueba */}
      {cue("prueba", PR.emp - 4, "pop", 0.3)}
      {cue("prueba", CARDS, "whoosh", 0.32)}
      {[0, 1, 2].map((i) => cue("prueba", MASKS + 1 + i * 2, "stamp", 0.36))}
      {cue("prueba", MASKS + 1, "impact", 0.34)}
      {cue("prueba", WALL, "bars", 0.3)}
      {cue("prueba", WALL + 6, "tick", 0.3)}
      {cue("prueba", PICK, "ding", 0.42)}
      {cue("prueba", PICK, "impact", 0.3)}
      {/* lo que asegura */}
      {cue("calma", STOPB - 8, "scan", 0.3)}
      {cue("calma", STOPB, "lock", 0.4)}
      {cue("calma", STOPB, "impact", 0.32)}
      {cue("calma", CL.cha, "pop", 0.34)}
      {cue("calma", CL.doc, "pop", 0.32)}
      {cue("calma", ERASE, "whoosh", 0.3)}
      {cue("calma", ERASE + 6, "shimmer", 0.36)}
      {cue("calma", CL.dat, "collapse", 0.26)}
      {/* útil */}
      {cue("util", UT.uti - 1, "pop", 0.3)}
      {cue("util", PUSH, "pop", 0.46)}
      {cue("util", PUSH + 4, "scan", 0.26)}
      {cue("util", DONE_AT, "ding", 0.46)}
      {cue("util", GO, "flutter", 0.46)}
      {cue("util", GO + 4, "chirp", 0.36)}
      {cue("util", FX2 + 17, "stamp", 0.44)}
      {/* opinión */}
      {cue("opinion", OP.op - 2, "pop", 0.28)}
      {cue("opinion", TRAP - 8, "whoosh_down", 0.3)}
      {cue("opinion", TRAP, "lock", 0.46)}
      {cue("opinion", TRAP, "impact", 0.4)}
      {cue("opinion", OP.bie, "ding", 0.36)}
      {cue("opinion", DARK, "whoosh", 0.3)}
      {cue("opinion", SPOT, "snap", 0.42)}
      {cue("opinion", SPOT + 2, "chirp", 0.34)}
      {cue("opinion", NOPE, "impact", 0.46)}
      {cue("opinion", NOPE, "stamp", 0.4)}
      {/* cierre */}
      {cue("cierre", 11, "pop", 0.26)}
      {TAPS.map((t) => cue("cierre", t, "pop", 0.42))}
      {cue("cierre", TAPS[0] + 2, "flutter", 0.4)}
      {cue("cierre", TAPS[0] + 3, "scan", 0.28)}
      {cue("cierre", TAPS[1] + 4, "lock", 0.46)}
      {cue("cierre", TAPS[1] + 6, "chirp", 0.3)}
      {cue("cierre", CI.te - 2, "impact", 0.34)}
      {cue("cierre", CI.com, "pop", 0.4)}
    </>
  );
};
