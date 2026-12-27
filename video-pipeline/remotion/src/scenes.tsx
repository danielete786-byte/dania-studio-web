/**
 * HISTORIA: «Hackers norcoreanos usaron ChatGPT, Gemini, Claude y Grok en un robo de más de 400 M$ en cripto» (IA · 27 dic 2026).
 * - Investigación de The Wall Street Journal (26 dic) con datos de los servidores de los propios hackers: usaron las cuatro IA en casi
 *   todas las fases (crear el virus, ordenar lo robado, elegir víctimas y preparar las videollamadas falsas).
 * - Es el grupo que el FBI llama FaceStealer. FBI y Departamento de Justicia (12 nov): más de 400 M$ en cripto en 18 meses y más de 900
 *   vídeos de webcam de víctimas incautados.
 * - El método: roban la cuenta de un conocido, invitan a una falsa llamada de Zoom o Teams, ponen un vídeo grabado a una víctima
 *   anterior, escriben que no te oyen y piden una «actualización» que es un virus: abre la cartera y graba la cámara.
 * - OpenAI y Anthropic dijeron al Journal que ya habían cerrado cuentas vinculadas; Google dice que prohíbe ese uso.
 * - Consejo: comprobarlo por otra vía, como una llamada de teléfono (BleepingComputer). Aviso del FBI: fbi.gov/facestealer.
 * Las cuatro IA se tratan igual: mismo tamaño, mismo tiempo y el orden de la voz.
 * Fuentes: The Wall Street Journal (vía TechCrunch, The Next Web y Jerusalem Post), FBI, Departamento de Justicia y BleepingComputer.
 *
 * Estilo: «el ladrón de caras», azul contra rojo. Kit 3D nuevo: faces3d.tsx (hacker encapuchado, careta, videollamada, virus, cartera,
 * sirena, periódico) y dos cortes nuevos en transitions.tsx: «tiles» (ventanitas de llamada) y «mask» (se entra por un ojo de la careta).
 * Logos reales en 3D. Fotos UHD generadas con IA en local (./img.sh). Música a medida: tts/score.py.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { CommentBubble } from "./art";
import { Check3D, Shield3D } from "./blocks3d";
import { useShake } from "./components";
import { Button3D, CallWin3D, Crypto3D, Friend3D, Grip3D, Hacker3D, HangBtn3D, Mask3D, Moth3D, News3D, Profile3D, Siren3D, Virus3D, Wallet3D } from "./faces3d";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, msToF, popSpring, seg, wordF } from "./lib";
import { Glow3D, V3 } from "./models3d";
import { GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { Cam, projectCam, Reflect3D, Text3D, World3D } from "./print3d";
import { BrandLogo3D, Pedestal3D, RingTimer3D } from "./props3d";
import { Call3D, Warn3D, Waves3D } from "./trade3d";
import { makeEnter, PORTAL, TRANS_SFX } from "./transitions";

const IMG = "2026-12-27-ia"; // ./img.sh stories/2026-12-27-ia (guarida, salon, servidores, cocina)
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

const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={6} label="NOTICIA IA" date="27 DIC" />;

// ---------- transiciones ----------
const Open = makeEnter("glitch", 1, BLUE, BLUE_L, -3);
const maskIn = makeEnter("mask", 1, "#4F8FFF", "#CFE3FF");
const tilesIn = makeEnter("tiles", 1, BLUE, BLUE_L);
const glitchIn = makeEnter("glitch", -1, "#E5261F", RED_L);
const scanIn = makeEnter("scan", 1, BLUE, BLUE_L);
const irisIn = makeEnter("iris", 1, BLUE, BLUE_L);
const tapeIn = makeEnter("tape", 1, BLUE, "#BFE0FF");
const maskIn2 = makeEnter("mask", -1, "#E5443B", "#FFD3CC");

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

/** Las cuatro IA, en el orden de la voz y todas iguales de grandes. */
const AIS: { slug: string; name: string; color?: string }[] = [
  { slug: "openai", name: "CHATGPT", color: "#AEBDDA" },
  { slug: "gemini", name: "GEMINI" },
  { slug: "claude", name: "CLAUDE" },
  { slug: "grok", name: "GROK", color: "#AEBDDA" },
];
const AiLogo: React.FC<{ i: number; size?: number }> = ({ i, size = 0.66 }) => <BrandLogo3D slug={AIS[i].slug} size={size} depth={0.2} color={AIS[i].color} />;
/** Hilo de luz entre dos puntos. */
const Beam: React.FC<{ a: V3; b: V3; color?: string; o: number; r?: number }> = ({ a, b, color = BLUE_L, o, r = 0.016 }) => {
  const A = new THREE.Vector3(...a);
  const d = new THREE.Vector3(...b).sub(A);
  const L = d.length();
  if (L < 0.02 || o <= 0.01) return null;
  const m = A.clone().addScaledVector(d, 0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return (
    <mesh position={[m.x, m.y, m.z]} quaternion={q} scale={[1, L, 1]} renderOrder={3}>
      <cylinderGeometry args={[r, r, 1, 8]} />
      <meshBasicMaterial color={color} transparent opacity={o} depthWrite={false} toneMapped={false} />
    </mesh>
  );
};
/** Montón de monedas que cae del cielo delante del hacker. */
const MOUND = Array.from({ length: 34 }, (_, i) => {
  const L = i < 17 ? 0 : i < 27 ? 1 : 2;
  const a = random(`ma${i}`) * PI * 2;
  const R = [1.36, 0.92, 0.46][L] * Math.sqrt(0.12 + 0.88 * random(`mr${i}`));
  return { x: Math.cos(a) * R, z: 1.05 + Math.sin(a) * R * 0.4, y: 0.06 + L * 0.1, a: (random(`mt${i}`) - 0.5) * 0.7, b: (random(`mu${i}`) - 0.5) * 0.6, c: random(`mv${i}`) * 6, t: i * 1.05 };
});
const CoinRain: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  return (
    <>
      {MOUND.map((c, i) => {
        const t = f - at - c.t;
        if (t < 0) return null;
        const q = Math.min(1, t / 10);
        const y = c.y + 3.9 * (1 - q * q) + bounce(f, at + c.t + 10, 0.12, 4, 1.9);
        const s = 1 - q;
        return (
          <group key={i} position={[c.x, y, c.z]} rotation={[-PI / 2 + c.a + s * 7, c.b + s * 3, c.c]} scale={0.38}>
            <Crypto3D />
          </group>
        );
      })}
    </>
  );
};

// =====================================================================
// 1. GANCHO — el hacker en su guarida: saltan los cuatro logos según los nombra la voz y cae la lluvia de criptomonedas
// =====================================================================
const HK = { nor: W("hook", "norcoreanos"), usa: W("hook", "usaron"), rob: W("hook", "robo"), mil: W("hook", "400"), cri: W("hook", "cripto"), end: len("hook", "lema") };
const LG = [W("hook", "chatgpt"), W("hook", "gemini"), W("hook", "claude"), W("hook", "grok")];
const SWAP = HK.rob - 5; // cambia el titular
const HIT1 = HK.mil + 2; // cae el dinero y se enciende la quinta estrella
const LPOS: V3[] = [
  [-1.28, 1.8, 0.3],
  [1.28, 1.8, 0.3],
  [-1.32, 0.74, 0.45],
  [1.32, 0.74, 0.45],
];
const hookCam = (f: number): Cam => {
  const a = keys(f, [-6, LG[0], SWAP, HK.end + 8], [-0.34, -0.08, 0.08, 0.22], SINE);
  const d = keys(f, [-4, 9, SWAP - 4, HIT1 + 3, HK.end + 8], [9.8, 11.7, 11.4, 10.7, 10.3]);
  return orbit(a, d, 1.9, 1098);
};
const HookWorld: React.FC = () => {
  const f = useCurrentFrame();
  const k = kick(f, HIT1, 8);
  const eyes = lerp(f, -3, 5, 0, 1) * (1 + 0.5 * k);
  const back = lerp(f, SWAP, HIT1, 0, 1, SWEEP);
  return (
    <World3D {...hookCam(f)} warm={WARM} cool={COOL} env={0.62} sunK={1.5} sun={[2.5, 6, 6]} bloom={0.72}>
      <Reflect3D y={0} strength={0.26} size={12} color={FLOOR}>
        {(m) => (
          <>
            <group position={[0, 0, -0.1]} scale={0.84}>
              <Hacker3D eyes={eyes} flag look={0.16 * Math.sin(f / 15)} nod={0.05 * Math.sin(f / 9) + 0.12 * k} />
            </group>
            {!m
              ? LPOS.map((p, i) => {
                  const t = LG[i];
                  if (f < t - 3) return null;
                  const q = lerp(f, t - 3, t + 5, 0, 1, Easing.out(Easing.back(1.5)));
                  const x = p[0] * q * (1 - 0.09 * back);
                  const y = 1.1 + (p[1] - 1.1) * q + 0.05 * Math.sin(f / 9 + i * 2) - (i < 2 ? 0.2 : 0) * back;
                  return (
                    <React.Fragment key={i}>
                      <Beam a={[0, 1.05, 0.5]} b={[x, y, p[2]]} o={0.55 * q * (1 - back)} color={BLUE_L} />
                      <group position={[x, y, p[2]]} rotation={[0, 0.35 * Math.sin(f / 13 + i) + (1 - q) * 3, 0]} scale={0.25 + 0.75 * q}>
                        <AiLogo i={i} />
                      </group>
                    </React.Fragment>
                  );
                })
              : null}
            <CoinRain at={HIT1 - 12} />
          </>
        )}
      </Reflect3D>
      <Ripple at={HIT1} z={0.6} r={2.8} color={GOLD_L} />
      <Glow3D color={f >= SWAP ? RED : BLUE} size={5.4} position={[0, 1.4, -1.7]} opacity={0.5 + 0.3 * k} />
    </World3D>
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
const Hook: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(HIT1, 13, 15);
  const cam = hookCam(f);
  const h = projectCam([0, 0.4, 1], hookCam(HIT1));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <Open>
        <AbsoluteFill style={{ background: NIGHT }}>
          <UhdPhoto dir={IMG} name="guarida" dur={dur} zoom={[1.3, 1.14]} base={[0, 40]} par={[-24, 26]} dim={0.08} tint={BLUE} />
          {vignette(0.74)}
          <SpeedLines cx={540} cy={820} opacity={f < LG[0] ? 0.32 : lerp(f, LG[0], LG[0] + 6, 0.32, 0)} />
          <HookWorld />
          {capShade(0.6)}
        </AbsoluteFill>
      </Open>
      {LG.map((t, i) => {
        const p = projectCam(LPOS[i], hookCam(t));
        return (
          <React.Fragment key={i}>
            <Shockwave at={t} x={p.x} y={p.y} color={BLUE_L} max={260} width={14} />
            <Sparks at={t} x={p.x} y={p.y} seed={`lg${i}`} n={16} speed={16} dur={14} colors={["#fff", BLUE_L]} />
          </React.Fragment>
        );
      })}
      <Shockwave at={HIT1} x={h.x} y={h.y} color={GOLD_L} max={980} width={30} />
      <Sparks at={HIT1} x={h.x} y={h.y} seed="m2" n={56} speed={36} colors={["#fff", GOLD_L, GOLD, RED_L]} />
      <WhiteFlash at={HIT1} peak={0.36} dur={7} />
      <HookBadge label="ÚLTIMA HORA" date="27 DIC 2026" />
      <Note top={164} />
      <Title text="HACKERS NORCOREANOS" at={-6} size={106} top={214} out={SWAP - 1} tone="red" shine={HK.nor + 2} />
      <Title text="USARON 4 IA" at={HK.usa - 4} size={164} top={340} out={SWAP - 1} tone="white" shine={LG[1]} />
      <Title text="UN ROBO DE MÁS DE" at={SWAP + 1} size={120} top={210} tone="white" shine={HIT1 + 8} />
      <Title text="400 M$ EN CRIPTO" at={HIT1 - 3} size={132} top={348} tone="gold" shine={HIT1 + 6} />
      {LPOS.map((p, i) => {
        const q = projectCam([p[0], p[1] - 0.42, p[2]], cam);
        return (
          <NameTag key={i} x={q.x} y={q.y} at={LG[i] + 1} out={HIT1 - 6}>
            {AIS[i].name}
          </NameTag>
        );
      })}
      <div style={{ position: "absolute", left: 60, right: 60, top: 1072, height: 220, background: "radial-gradient(closest-side, rgba(3,8,24,0.92), rgba(3,8,24,0.7) 55%, rgba(3,8,24,0) 100%)", opacity: Math.min(lerp(f, FX1, FX1 + 8, 0, 1), 1 - lerp(f, FX1 + FX1_LEN - 10, FX1 + FX1_LEN, 0, 1)) }} />
      <GtaFx name="ia27-busqueda" from={FX1} durationInFrames={FX1_LEN} style={{ translate: "0 542px" }} />
    </AbsoluteFill>
  );
};
/** Nivel de búsqueda (GTA): cada IA enciende una estrella y el robo, la quinta. */
const FX1 = LG[0] - 12;
const FX1_LEN = 150;

// =====================================================================
// 2. LEMA — cronómetro de neón con las piezas del vídeo en órbita
// =====================================================================
const LM = { menos: W("lema", "menos"), min: W("lema", "minuto"), dur: len("lema", "truco") };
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
    <group key="m" scale={0.42} rotation={[0, Math.sin(f / 9) * 0.6, 0]}>
      <Mask3D />
    </group>,
    <group key="v" scale={0.25} rotation={[0, Math.sin(f / 8) * 0.5, 0]}>
      <Virus3D open={0.6} />
    </group>,
    <group key="w" scale={0.32} position={[0, -0.18, 0]} rotation={[0.1, Math.sin(f / 10) * 0.6, 0]}>
      <Wallet3D />
    </group>,
    <group key="c" scale={0.46} rotation={[0, f / 7, 0.1]}>
      <Crypto3D />
    </group>,
    <group key="s" scale={0.62} position={[0, -0.18, 0]}>
      <Siren3D on={0.8} />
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
// 3. EL TRUCO — te videollama alguien que conoces… y el hacker baja la ventana como una careta: era una grabación
// =====================================================================
const TR = { lla: W("truco", "llama"), con: W("truco", "conoces"), per: W("truco", "pero"), vid: W("truco", "video"), rob: W("truco", "robado"), dur: len("truco", "virus") };
const REV = TR.per + 3; // asoma el hacker
const STAMP = TR.rob + 2;
const trCam = (f: number): Cam => orbit(keys(f, [0, REV, TR.dur], [0.26, -0.03, -0.18], SINE), keys(f, [0, REV - 5, REV + 5, TR.dur], [11.6, 10.9, 11.3, 10.6]), 1.8, 1150);
const TrWorld: React.FC = () => {
  const f = useCurrentFrame();
  const u = lerp(f, REV - 4, REV + 7, 0, 1, SWEEP);
  const k = kick(f, STAMP, 7);
  const s = 0.76 - 0.2 * u;
  const y = 1.09 - 0.36 * u + 0.025 * Math.sin(f / 8);
  const ring = f < TR.con ? 0.04 * Math.sin(f * 2.2) : 0; // vibra mientras llama
  const w = 1.16 * s; // medio ancho de la ventana
  return (
    <World3D {...trCam(f)} warm={WARM} cool={COOL} env={0.62} sunK={1.5} sun={[2.5, 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {(m) => (
          <>
            {f >= REV - 6 ? (
              <group position={[0, -0.35 * (1 - u), -0.5 - 1.6 * (1 - u)]} scale={0.6 + 0.3 * u}>
                <Hacker3D eyes={u * (1 + 0.6 * k)} flag look={0.12 * Math.sin(f / 10)} nod={0.1 * u + 0.05 * Math.sin(f / 5) * (f >= STAMP ? 1 : 0)} />
              </group>
            ) : null}
            <group position={[0, y, 0.35 + 0.3 * u]} rotation={[-0.03 - 0.1 * u, 0.16 * Math.sin(f / 16) * (1 - u), ring + 0.03 * k * Math.sin(f * 1.4)]} scale={s * popSpring(f, 30, -3)}>
              <CallWin3D name="TU AMIGO" edge={u > 0.4 ? "#FF3B30" : "#2ED06E"} rec={u > 0.4} glow={u > 0.4 ? 1 : 0.6 + 0.4 * Math.sin(f / 3)}>
                <group scale={1.02}>
                  <Friend3D talk={u > 0.4 ? 0 : 0.8} wave={1 - u} />
                </group>
              </CallWin3D>
            </group>
            {u > 0.35 && !m
              ? ([-1, 1] as const).map((q) => (
                  <group key={q} position={[q * w, y + 0.02 + 0.8 * (1 - u), 0.72]} scale={0.95 * lerp(f, REV, REV + 7, 0, 1)}>
                    <Grip3D side={q} />
                  </group>
                ))
              : null}
            {!m && u < 0.5 ? (
              <group position={[0, y, 0.1]} scale={1.05}>
                <Waves3D on={0.9 * (1 - 2 * u)} r={0.86} color="#7BF0A8" />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={REV} z={0.4} r={2.6} color={RED_L} />
      <Glow3D color={u > 0.4 ? RED : BLUE} size={5.4} position={[0, 1.4, -1.9]} opacity={0.5 + 0.35 * k} />
    </World3D>
  );
};
const Truco: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(REV, 9, 10);
  const b = useShake(STAMP, 12, 13);
  const c = projectCam([0, 1.1, 0.4], trCam(REV));
  const p = projectCam([0, 0.72, 0.9], trCam(f));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <UhdPhoto dir={IMG} name="salon" dur={dur} zoom={[1.12, 1.26]} base={[0, 0]} par={[24, -24]} dim={f >= REV ? 0.3 : 0.06} blur={1} tint={f >= REV ? RED : BLUE} />
      {vignette(0.72)}
      <TrWorld />
      {capShade(0.6)}
      <Embers n={18} seed="tr" size={0.7} speed={0.9} opacity={0.55} palette={EMB} />
      <Shockwave at={REV} x={c.x} y={c.y} color={RED_L} max={900} width={26} />
      <Sparks at={REV} x={c.x} y={c.y} seed="rv" n={46} speed={32} colors={["#fff", RED_L, RED, BLUE_L]} />
      <WhiteFlash at={REV} peak={0.36} dur={6} />
      <Bar active={1} />
      <Note />
      <Title text="TE LLAMA ALGUIEN" at={3} size={128} top={214} out={REV - 6} tone="blue" shine={TR.lla + 6} />
      <Title text="QUE CONOCES" at={TR.con - 5} size={160} top={356} out={REV - 6} tone="white" shine={TR.con + 5} />
      <Title text="PERO ES UN" at={REV - 2} size={140} top={210} tone="white" shine={REV + 8} />
      <Title text="VÍDEO ROBADO" at={TR.vid - 2} size={156} top={360} tone="red" shine={STAMP + 3} />
      {f >= STAMP ? (
        <div style={{ position: "absolute", left: p.x - 300, width: 600, top: p.y + 4, display: "flex", justifyContent: "center" }}>
          <Slam at={STAMP} from={2.4} dur={5} rotate={-14}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 80, lineHeight: 1.1, color: "#FF5147", border: "9px solid #FF5147", borderRadius: 16, padding: "0 26px 4px", rotate: "-9deg", background: "rgba(20,3,6,0.72)", whiteSpace: "nowrap", boxShadow: "0 0 40px rgba(229,38,31,0.6)" }}>GRABACIÓN</div>
          </Slam>
        </div>
      ) : null}
      <Pill at={12} size={35} style={{ position: "absolute", left: 0, right: 0, top: 1204, ...(f >= REV - 4 ? { opacity: 0 } : {}) }}>
        EN FALSAS LLAMADAS DE ZOOM O TEAMS
      </Pill>
      <Pill at={REV + 4} size={34} border={RED_L} glow={RED} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        SON VÍDEOS DE VÍCTIMAS ANTERIORES
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. EL VIRUS — llegan los mensajes del timador, la barra de «actualizar» se llena y revienta en un virus que aspira la cartera
// =====================================================================
const VR = { oye: W("virus", "oye"), pid: W("virus", "pide"), act: W("virus", "actualizar"), es: W("virus", "es"), vir: W("virus", "virus"), vac: W("virus", "vacia"), car: W("virus", "cartera"), dur: len("virus", "ia") };
const BURST = VR.vir + 1;
const EAT = VR.vac - 1;
const FX2_LEN = Math.max(60, VR.es + 5);
const vrCam = (f: number): Cam => orbit(keys(f, [0, BURST, VR.dur], [-0.22, 0.04, 0.2], SINE), keys(f, [0, BURST - 5, BURST + 3, VR.dur], [11.8, 11.3, 10.3, 10.9]), 1.9, 1158);
const VrWorld: React.FC = () => {
  const f = useCurrentFrame();
  const u = lerp(f, BURST - 1, BURST + 5, 0, 1);
  const grow = lerp(f, BURST - 1, BURST + 9, 0, 1, Easing.out(Easing.back(2)));
  const k = kick(f, BURST, 8);
  const p = lerp(f, VR.act, BURST - 1, 0.04, 1, Easing.inOut(Easing.quad));
  const press = f >= VR.act - 2 ? 1 - lerp(f, VR.act + 2, VR.act + 7, 0, 1) : 0;
  const jit = f >= VR.act + 3 && f < BURST ? 0.03 * Math.sin(f * 2.4) * p : 0;
  const N = 13;
  const full = 1 - lerp(f, EAT + 6, EAT + 30, 0, 1);
  const eat = f >= EAT + 6 && f < EAT + 40 ? 0.55 + 0.45 * Math.sin(f / 1.6) : 0.35 + 0.15 * Math.sin(f / 5);
  const vy = 1.5 + 0.06 * Math.sin(f / 7);
  return (
    <World3D {...vrCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.5} sun={[2.5, 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {(m) => (
          <>
            {u < 1 ? (
              <>
                <group position={[0, 1.3, -0.35]} rotation={[0, 0.12 * Math.sin(f / 14), 0]} scale={0.68 * (1 - u) * popSpring(f, 30, -3)}>
                  <CallWin3D name="TU AMIGO" edge="#FFB020" muted buttons={false} screen={["#2B5FB0", "#0C1E48", "#FFC98A"]}>
                    <Friend3D />
                  </CallWin3D>
                </group>
                <group position={[jit, 0.42, 0.75]} rotation={[-0.06, 0, jit]} scale={0.92 * (1 + 0.12 * u) * (f < VR.pid - 3 ? 0 : popSpring(f, 30, VR.pid - 3)) * Math.max(0.001, 1 - 1.6 * u)}>
                  <Button3D text="ACTUALIZAR" p={p} press={press} />
                </group>
              </>
            ) : null}
            {grow > 0 ? (
              <group position={[0, vy, 0]} rotation={[0.1 * Math.sin(f / 8), 0.18 * Math.sin(f / 11), 0]} scale={0.68 * grow * (1 + 0.08 * k)}>
                <Virus3D open={eat} />
              </group>
            ) : null}
            {f >= BURST + 2 ? (
              <group position={[2.7 * (1 - lerp(f, BURST + 2, BURST + 12, 0, 1, Easing.out(Easing.cubic))), 0.01 + 0.3 * Math.sin(PI * lerp(f, BURST + 2, BURST + 12, 0, 1)), 0.95]} rotation={[0, 0.14 * Math.sin(f / 9) - 0.9 * (1 - lerp(f, BURST + 2, BURST + 13, 0, 1, Easing.out(Easing.cubic))), 0.03 * Math.sin(f * 1.1) * (f >= EAT && f < EAT + 30 ? 1 : 0)]} scale={0.78}>
                <Wallet3D full={full} />
              </group>
            ) : null}
            {!m
              ? Array.from({ length: N }, (_, i) => {
                  const t = (f - EAT - i * 2.1) / 13;
                  if (t <= 0 || t >= 1) return null;
                  const x = (random(`cx${i}`) - 0.5) * 0.9;
                  const e = t * t * (3 - 2 * t);
                  return (
                    <group key={i} position={[x * (1 - e) + 0.5 * x * Math.sin(t * PI), 0.8 + (vy - 0.16 - 0.8) * e, 0.95 - 0.25 * e + 0.5 * Math.sin(t * PI)]} rotation={[t * 4 + i, t * 6, 0]} scale={0.42 * (1 - 0.55 * e)}>
                      <Crypto3D />
                    </group>
                  );
                })
              : null}
            {!m && f >= EAT + 26 ? (
              <group position={[0.25 + 0.35 * Math.sin((f - EAT) / 7), 0.85 + 0.02 * (f - EAT - 26), 1.2]} rotation={[0.2, 0.3, 0.4 * Math.sin(f / 5)]} scale={0.62}>
                <Moth3D />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={BURST} z={0.4} r={2.8} color={RED_L} />
      <Glow3D color={f >= BURST ? RED : "#FFB020"} size={5.4} position={[0, 1.5, -1.8]} opacity={0.46 + 0.4 * k} />
    </World3D>
  );
};
const Virus: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(BURST, 14, 16);
  const c = projectCam([0, 1.1, 0.5], vrCam(BURST));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="salon" dur={dur} zoom={[1.36, 1.2]} base={[0, 0]} par={[-24, 24]} dim={0.24} blur={3} tint={f >= BURST ? RED : BLUE} />
      {vignette(0.74)}
      <VrWorld />
      {capShade(0.6)}
      <Embers n={18} seed="vr" size={0.7} speed={0.9} opacity={0.55} palette={EMB} />
      <Shockwave at={BURST} x={c.x} y={c.y} color={RED_L} max={980} width={30} />
      <Sparks at={BURST} x={c.x} y={c.y} seed="vb" n={60} speed={38} colors={["#fff", RED_L, RED, GOLD_L]} />
      <WhiteFlash at={BURST} peak={0.42} dur={7} />
      <Bar active={2} />
      <Note />
      <GtaFx name="ia27-mensaje" from={0} durationInFrames={FX2_LEN} style={{ translate: "0 -72px" }} />
      <Title text="ES UN VIRUS" at={BURST - 3} size={164} top={208} tone="red" shine={BURST + 6} />
      <Title text="QUE VACÍA TU CARTERA" at={EAT - 1} size={106} top={376} tone="white" shine={VR.car + 3} />
      <Pill at={VR.oye - 4} size={38} border="#FFD27A" glow="#FFB020" style={{ position: "absolute", left: 0, right: 0, top: 1204, ...(f >= BURST - 1 ? { opacity: 0 } : {}) }}>
        ASÍ ES EL ENGAÑO, SEGÚN EL FBI
      </Pill>
      <Pill at={BURST + 6} size={33} border={RED_L} glow={RED} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        Y GRABA TU CÁMARA PARA ENGAÑAR A OTRO
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. LA IA — el periódico entra girando con la investigación; luego, tres peanas: el virus, las víctimas y las llamadas falsas
// =====================================================================
const IA = { wal: W("ia", "wall"), jou: W("ia", "journal"), la: W("ia", "la"), ia: W("ia", "ia"), ayu: W("ia", "ayudo"), cas: W("ia", "casi"), tod: W("ia", "todo"), dur: len("ia", "util") };
const SPLIT = IA.la - 3;
const LIT = [IA.ayu - 1, IA.ayu + 8, IA.cas + 1];
const IX = [-1.2, 0, 1.2];
const iaCam = (f: number): Cam => orbit(keys(f, [0, SPLIT, IA.dur], [0.2, -0.04, 0.16], SINE), keys(f, [0, SPLIT - 4, SPLIT + 6, IA.dur], [11.4, 10.8, 12.2, 11.7]), 2, 1104);
const IaWorld: React.FC = () => {
  const f = useCurrentFrame();
  const spin = lerp(f, 0, IA.wal + 1, 1, 0, Easing.out(Easing.cubic));
  const out = lerp(f, SPLIT - 3, SPLIT + 6, 0, 1, Easing.in(Easing.quad));
  const k = kick(f, IA.wal + 1, 6);
  const things = [
    <group key="v" position={[0, 0.5, 0]} scale={0.46} rotation={[0, 0.3 * Math.sin(f / 9), 0]}>
      <Virus3D open={0.45 + 0.3 * Math.sin(f / 4)} />
    </group>,
    <group key="p" position={[0, 0.55, 0]} scale={0.66} rotation={[0, 0.28 * Math.sin(f / 10 + 1), 0]}>
      <Profile3D lock={lerp(f, LIT[1], LIT[1] + 8, 0, 1, Easing.out(Easing.cubic))} />
    </group>,
    <group key="c" position={[0, 0.56, 0]} rotation={[0, 0.24 * Math.sin(f / 11 + 2), 0]}>
      <group scale={0.4}>
        <CallWin3D name="" edge="#FF3B30" buttons={false}>
          <Friend3D talk={0.6} headset={false} />
        </CallWin3D>
      </group>
      <group position={[0.2 * lerp(f, LIT[2] + 2, LIT[2] + 12, 0, 1), 0.03 - 0.06 * lerp(f, LIT[2] + 2, LIT[2] + 12, 0, 1), 0.36]} rotation={[0, 0.2, -0.12]} scale={0.44}>
        <Mask3D />
      </group>
    </group>,
  ];
  return (
    <World3D {...iaCam(f)} warm={WARM} cool={COOL} env={0.62} sunK={1.5} sun={[2, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {() => (
          <>
            {out < 1 ? (
              <group position={[-4.6 * out, 1.06 + 0.7 * out + 0.03 * Math.sin(f / 8), 0.2]} rotation={[-0.05, 0.14 * Math.sin(f / 14) - 0.6 * out, spin * 11 + 0.05 + 0.5 * out]} scale={0.8 * (1 - 0.82 * spin) * (1 + 0.05 * k)}>
                <News3D>
                  <group position={[0, -0.44, 0]} scale={[0.38, 0.38, 0.16]}>
                    <Hacker3D eyes={0.9} />
                  </group>
                </News3D>
              </group>
            ) : null}
            {f >= SPLIT
              ? IX.map((x, i) => {
                  const up = lerp(f, SPLIT + i * 2, SPLIT + 10 + i * 2, 0, 1, Easing.out(Easing.back(1.4)));
                  const on = lerp(f, LIT[i], LIT[i] + 4, 0.08, 1);
                  return (
                    <group key={i} position={[x, -1.2 * (1 - up), i === 1 ? 0.15 : 0]}>
                      <Pedestal3D h={0.62} r={0.5} color={BLUE} body={BODY} on={on} />
                      <group position={[0, 0.66 + 0.04 * Math.sin(f / 8 + i), 0]} scale={Math.max(0.001, up) * (1 + 0.14 * kick(f, LIT[i], 5))}>
                        {things[i]}
                      </group>
                    </group>
                  );
                })
              : null}
          </>
        )}
      </Reflect3D>
      {LIT.map((t, i) => (
        <Ripple key={i} at={t} x={IX[i]} z={0.2} r={1.1} />
      ))}
      <Glow3D color={BLUE} size={5.4} position={[0, 1.3, -1.9]} opacity={0.5 + 0.25 * k} />
    </World3D>
  );
};
const IaScene: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(IA.wal + 1, 9, 10);
  const c = projectCam([0, 1.2, 0.2], iaCam(IA.wal));
  const cam = iaCam(f);
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="servidores" dur={dur} zoom={[1.1, 1.3]} base={[0, 0]} par={[0, 0]} dim={0.08} tint={BLUE} />
      {vignette(0.72)}
      <SpeedLines cx={540} cy={820} opacity={f < IA.wal ? 0.4 : lerp(f, IA.wal, IA.wal + 6, 0.4, 0)} />
      <IaWorld />
      {capShade(0.6)}
      <Embers n={18} seed="ia" size={0.7} speed={0.9} opacity={0.55} palette={EMB} />
      <Shockwave at={IA.wal + 1} x={c.x} y={c.y} color={BLUE_L} max={820} width={24} />
      <Sparks at={IA.wal + 1} x={c.x} y={c.y} seed="np" n={36} speed={28} colors={["#fff", BLUE_L, GOLD_L]} />
      {LIT.map((t, i) => {
        const p = projectCam([IX[i], 1.2, 0.2], iaCam(t));
        return <Sparks key={i} at={t} x={p.x} y={p.y} seed={`li${i}`} n={18} speed={18} dur={14} colors={["#fff", BLUE_L]} />;
      })}
      <Bar active={3} />
      <Note />
      <Title text="LA INVESTIGACIÓN DEL" at={3} size={106} top={218} out={SPLIT - 1} tone="white" shine={IA.wal + 2} />
      <Title text="WALL STREET JOURNAL" at={IA.wal - 3} size={108} top={340} out={SPLIT - 1} tone="blue" shine={IA.jou + 3} />
      <Title text="LA IA LES AYUDÓ" at={IA.la - 1} size={136} top={210} tone="blue" shine={IA.ayu + 4} />
      <Title text="EN CASI TODO" at={IA.cas - 4} size={156} top={354} tone="white" shine={IA.tod + 4} />
      {["EL VIRUS", "LAS VÍCTIMAS", "LA LLAMADA"].map((t, i) => {
        const p = projectCam([IX[i], 0, 0.55], cam);
        return (
          <NameTag key={t} x={p.x} y={p.y + 4} at={LIT[i]} size={33} bg="#1552C8">
            {t}
          </NameTag>
        );
      })}
      <Pill at={IA.wal + 5} size={36} style={{ position: "absolute", left: 0, right: 0, top: 1204, ...(f >= SPLIT ? { opacity: 0 } : {}) }}>
        CON DATOS DE SUS PROPIOS SERVIDORES
      </Pill>
      <Pill at={LIT[2] + 4} size={34} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        DEL VIRUS A LAS VIDEOLLAMADAS FALSAS
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. LO ÚTIL — te piden instalar algo en plena llamada: se pulsa el botón rojo, la ventana se apaga y llamas tú por teléfono
// =====================================================================
const UT = { uti: W("util", "util"), pid: W("util", "piden"), ins: W("util", "instalar"), ple: W("util", "plena"), cue: W("util", "cuelga"), lla: W("util", "llama", 1), tu: W("util", "tu"), dur: len("util", "opinion") };
const HANG = UT.cue + 3;
const CALL = UT.lla - 2;
const SAFE = UT.tu + 1;
const utCam = (f: number): Cam => orbit(keys(f, [0, HANG, UT.dur], [-0.24, 0.04, 0.22], SINE), keys(f, [0, HANG - 5, HANG + 3, UT.dur], [11.8, 11, 10.5, 10.9]), 1.8, 1160);
const UtWorld: React.FC = () => {
  const f = useCurrentFrame();
  const off = lerp(f, HANG + 1, HANG + 8, 0, 1, Easing.in(Easing.quad)); // se apaga como una tele vieja
  const btnIn = lerp(f, UT.cue - 9, UT.cue - 1, 0, 1, Easing.out(Easing.back(1.4)));
  const press = f >= HANG - 2 ? 1 - lerp(f, HANG + 3, HANG + 8, 0, 1) : 0;
  const btnOut = lerp(f, CALL - 6, CALL + 1, 0, 1, Easing.in(Easing.quad));
  const ph = lerp(f, CALL - 4, CALL + 8, 0, 1, Easing.out(Easing.back(1.3)));
  const inst = popSpring(f, 30, UT.ins - 3);
  const k = kick(f, SAFE, 7);
  return (
    <World3D {...utCam(f)} warm={WARM} cool={COOL} env={0.66} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.62}>
      <Reflect3D y={0} strength={0.22} size={12} color={FLOOR}>
        {(m) => (
          <>
            {off < 1 ? (
              <group position={[0, 1.02 + 0.025 * Math.sin(f / 8), 0]} rotation={[-0.03, 0.14 * Math.sin(f / 15), 0]} scale={[0.7 * popSpring(f, 30, -3) * (1 + 0.15 * off), 0.7 * popSpring(f, 30, -3) * Math.max(0.012, 1 - off), 0.7]}>
                <CallWin3D name="¿TU AMIGO?" edge="#FFB020" glow={0.7 + 0.3 * Math.sin(f / 4)}>
                  <group scale={0.94}>
                    <Friend3D talk={0.8} />
                  </group>
                </CallWin3D>
              </group>
            ) : null}
            {f >= UT.ins - 3 && off < 1 ? (
              <>
                <group position={[0, 0.5, 0.95]} rotation={[-0.05, 0, 0.02 * Math.sin(f / 3)]} scale={0.86 * inst * (1 - off) * (1 - 0.9 * btnIn)}>
                  <Button3D text="INSTALAR" color="#D9821A" />
                </group>
                {[-1, 1].map((s) => (
                  <group key={s} position={[s * 1.22, 1.32 + 0.06 * Math.sin(f / 6 + s), 0.5]} rotation={[0, 0.4 * Math.sin(f / 8 + s), -s * 0.1]} scale={0.62 * popSpring(f, 30, UT.ins + 2 + (s > 0 ? 3 : 0)) * (1 - off)}>
                    <Warn3D />
                  </group>
                ))}
              </>
            ) : null}
            {btnIn > 0 && btnOut < 1 ? (
              <group position={[0, 0.66 - 1.6 * btnOut, 1.15]} rotation={[-0.08, 0.1 * Math.sin(f / 9), 0]} scale={0.98 * btnIn}>
                <HangBtn3D press={press} />
              </group>
            ) : null}
            {ph > 0 ? (
              <>
                <group position={[-0.62, -1.4 * (1 - ph) + 0.98 + 0.03 * Math.sin(f / 8), 0.3]} rotation={[-0.03, 0.26 + 0.08 * Math.sin(f / 12), 0.03 * Math.sin(f * 1.9) * (f < SAFE ? 1 : 0)]} scale={0.8 * ph}>
                  <Call3D title="TU AMIGO" sub="LLAMAS TÚ" talk={0.35 + 0.65 * Math.abs(Math.sin(f / 5))} color="#2ED06E" />
                </group>
                {!m ? (
                  <group position={[-0.62, 0.98, 0.1]} scale={0.8}>
                    <Waves3D on={0.8 * ph} r={0.8} color="#7BF0A8" />
                  </group>
                ) : null}
              </>
            ) : null}
            {f >= SAFE - 4 ? (
              <group position={[0.84, 0.94 + 0.04 * Math.sin(f / 7), 0.55]} rotation={[0, -0.24 + 0.1 * Math.sin(f / 10), 0]} scale={0.6 * popSpring(f, 30, SAFE - 4) * (1 + 0.1 * k)}>
                <Shield3D color="#189A50" back="#0E6A36" rim="#A9B8D0" />
                <group position={[0, 0.06, 0.2]} scale={0.82}>
                  <Check3D color="#E8FFF1" />
                </group>
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={HANG} z={0.8} r={2.6} color={RED_L} />
      <Ripple at={SAFE} z={0.4} r={2.8} color="#9CF0BD" />
      <Glow3D color={f >= CALL ? YES : BLUE} size={5.4} position={[0, 1.3, -1.8]} opacity={0.42 + 0.3 * k} />
    </World3D>
  );
};
const Util: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(HANG, 11, 12);
  const c = projectCam([0, 0.7, 1.2], utCam(HANG));
  const s = projectCam([0.84, 0.94, 0.6], utCam(SAFE));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="cocina" dur={dur} zoom={[1.1, 1.24]} base={[0, 0]} par={[-24, 24]} dim={0.16} blur={1} tint={f >= CALL ? "#1C7A48" : BLUE} />
      {vignette(0.76)}
      <UtWorld />
      {capShade(0.62)}
      <Shockwave at={HANG} x={c.x} y={c.y} color={RED_L} max={860} width={26} />
      <Sparks at={HANG} x={c.x} y={c.y} seed="hg" n={44} speed={32} colors={["#fff", RED_L, RED]} />
      <WhiteFlash at={HANG} peak={0.32} dur={6} />
      <Shockwave at={SAFE} x={s.x} y={s.y} color="#9CF0BD" max={620} width={22} />
      <Sparks at={SAFE} x={s.x} y={s.y} seed="sf" n={34} speed={26} colors={["#fff", "#9CF0BD", YES]} />
      <Bar active={4} />
      <Note />
      <Pill at={2} size={46} bg={BLUE} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 206, rotate: "-2deg" }}>
        📌 LO ÚTIL
      </Pill>
      <Title text="¿TE PIDEN" at={UT.pid - 6} size={128} top={292} out={HANG - 7} tone="white" shine={UT.pid + 4} />
      <Title text="INSTALAR ALGO?" at={UT.ins - 3} size={138} top={424} out={HANG - 7} tone="gold" shine={UT.ple} />
      <Title text="CUELGA" at={HANG - 3} size={156} top={286} tone="red" shine={HANG + 5} />
      <Title text="Y LLAMA TÚ" at={CALL - 1} size={150} top={442} tone="green" shine={SAFE + 3} />
      <Pill at={UT.ple - 3} size={38} border="#FFD27A" glow="#FFB020" style={{ position: "absolute", left: 0, right: 0, top: 1204, ...(f >= HANG - 4 ? { opacity: 0 } : {}) }}>
        AUNQUE ESTÉS VIENDO SU CARA
      </Pill>
      <Pill at={SAFE - 6} size={35} border="#9CF0BD" glow={YES} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        AL NÚMERO QUE YA TENÍAS GUARDADO
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. OPINIÓN — si una IA echa al hacker, su alarma debería saltar también en las demás
// =====================================================================
const OP = { op: W("opinion", "opinion"), una: W("opinion", "una"), ech: W("opinion", "echa"), deb: W("opinion", "deberia"), avi: W("opinion", "avisar"), dem: W("opinion", "demas"), dur: len("opinion", "cierre") };
const KICK = OP.ech + 2;
const ALARM = [KICK + 2, OP.avi + 1, OP.avi + 6, OP.avi + 11];
const OX = [-1.38, -0.46, 0.46, 1.38];
const opCam = (f: number): Cam => orbit(keys(f, [0, KICK, OP.dur], [-0.22, 0, 0.2], SINE), keys(f, [0, KICK - 4, KICK + 4, OP.dur], [12.5, 12, 11.7, 11.5]), 1.9, 1140);
const OpWorld: React.FC = () => {
  const f = useCurrentFrame();
  const t = Math.max(0, f - KICK);
  const inn = lerp(f, -2, 10, 0, 1, Easing.out(Easing.cubic));
  return (
    <World3D {...opCam(f)} warm={WARM} cool={COOL} env={0.62} sunK={1.5} sun={[1.5, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {(m) => (
          <>
            {OX.map((x, i) => {
              const on = lerp(f, ALARM[i], ALARM[i] + 4, 0, 1);
              const k = kick(f, ALARM[i], 6);
              const up = lerp(f, -4 + i * 2, 8 + i * 2, 0, 1, Easing.out(Easing.back(1.3)));
              return (
                <group key={i} position={[x, -1.4 * (1 - up), 0]}>
                  <Pedestal3D h={0.95} r={0.385} color={on > 0.5 ? "#FF4A3D" : BLUE} body={BODY} on={0.35 + 0.65 * on} />
                  <group position={[0, 1.46 + 0.04 * Math.sin(f / 8 + i), 0.05]} rotation={[0, 0.26 * Math.sin(f / 12 + i), 0]} scale={1 + 0.14 * k}>
                    <AiLogo i={i} size={0.62} />
                  </group>
                  {!m ? (
                    <group position={[0, 0, 0.62]} scale={0.86 * (0.72 + 0.28 * on)}>
                      <Siren3D on={on} phase={i * 0.9} />
                    </group>
                  ) : null}
                </group>
              );
            })}
            {!m && t < 26 ? (
              <group position={[OX[0] + 0.42 + 0.5 * (1 - inn) + 0.11 * t, 0.02 + 0.2 * t - 0.0075 * t * t, 1.15 + 0.07 * t]} rotation={[0.1 * t * 0.4, -0.5, -0.17 * t]} scale={0.46 * inn}>
                <Hacker3D eyes={f >= KICK ? 0.5 + 0.5 * Math.sin(f) : 1} flag={false} look={-0.35} />
              </group>
            ) : null}
            {!m
              ? [0, 1, 2].map((i) => {
                  const q = lerp(f, ALARM[i + 1] - 7, ALARM[i + 1], 0, 1, SINE);
                  if (q <= 0) return null;
                  const a = OX[0] + 0.1;
                  const b = a + (OX[i + 1] - a) * q;
                  return <Beam key={i} a={[a, 1.47, -0.08]} b={[b, 1.47, -0.08]} color="#FF6A5A" o={0.8 * (0.65 + 0.35 * Math.sin(f / 2))} r={0.03} />;
                })
              : null}
          </>
        )}
      </Reflect3D>
      {ALARM.map((a, i) => (
        <Ripple key={i} at={a} x={OX[i]} z={0.4} r={1.2} color={RED_L} />
      ))}
      <Glow3D color={f >= ALARM[1] ? RED : BLUE} size={5.8} position={[0, 1.4, -1.8]} opacity={0.42 + 0.16 * Math.sin(f / 4) * (f >= ALARM[1] ? 1 : 0)} />
    </World3D>
  );
};
const Opinion: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(KICK, 12, 12);
  const c = projectCam([OX[0] + 0.4, 0.6, 1.1], opCam(KICK));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="servidores" dur={dur} zoom={[1.36, 1.2]} base={[0, 0]} par={[26, -26]} dim={0.18} blur={2} tint={f >= ALARM[1] ? RED : BLUE} />
      {vignette(0.74)}
      <OpWorld />
      {capShade(0.62)}
      <Embers n={18} seed="op" size={0.7} speed={0.9} opacity={0.55} palette={EMB} />
      <Shockwave at={KICK} x={c.x} y={c.y} color={BLUE_L} max={760} width={26} />
      <Sparks at={KICK} x={c.x} y={c.y} seed="kk" n={46} speed={32} colors={["#fff", BLUE_L, RED_L]} />
      <WhiteFlash at={KICK} peak={0.32} dur={6} />
      {ALARM.slice(1).map((t, i) => {
        const p = projectCam([OX[i + 1], 1.46, 0.1], opCam(t));
        return <Sparks key={i} at={t} x={p.x} y={p.y} seed={`al${i}`} n={20} speed={18} dur={14} colors={["#fff", RED_L]} />;
      })}
      <Bar active={5} />
      <Note />
      <Pill at={OP.op - 3} size={42} bg={BLUE} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 206, rotate: "-2deg" }}>
        <svg width={38} height={36} viewBox="0 0 38 36">
          <path d="M 6 3 H 32 a 4 4 0 0 1 4 4 V 22 a 4 4 0 0 1 -4 4 H 18 L 9 34 V 26 H 6 a 4 4 0 0 1 -4 -4 V 7 a 4 4 0 0 1 4 -4 Z" fill="#fff" />
          <path d="M 9 11 H 29 M 9 18 H 23" stroke={BLUE} strokeWidth={3.4} strokeLinecap="round" />
        </svg>
        MI OPINIÓN
      </Pill>
      <Title text="SI UNA IA LOS ECHA" at={OP.op + 9} size={118} top={292} tone="white" shine={KICK + 4} />
      <Title text="DEBE AVISAR AL RESTO" at={OP.deb + 2} size={106} top={424} tone="blue" shine={OP.dem + 3} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1172, display: "flex", justifyContent: "center", opacity: f >= KICK + 6 ? 1 : 0, scale: String(popSpring(f, 30, KICK + 6)) }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 32, lineHeight: 1.18, textAlign: "center", color: "#fff", background: "rgba(4,14,38,0.93)", border: `3px solid ${BLUE_L}`, padding: "9px 34px", borderRadius: 34, boxShadow: `0 0 30px ${BLUE}77, 0 8px 24px rgba(0,0,0,0.5)`, whiteSpace: "nowrap" }}>
          OPENAI Y ANTHROPIC DICEN QUE
          <br />
          YA CERRARON ESAS CUENTAS
        </div>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 8. CIERRE — la pregunta: con el SÍ, detrás de la cara estaba el hacker; con el NO, se cuelga y salta el escudo
// =====================================================================
const CI = { cae: W("cierre", "caerias"), tra: W("cierre", "trampa"), te: W("cierre", "te"), com: W("cierre", "comentarios") };
const TAPS = [CI.tra + 1, CI.tra + 16];
const ciCam = (f: number): Cam => orbit(keys(f, [0, 110], [-0.18, 0.16], SINE), keys(f, [0, 20, 110], [13.2, 12.4, 11.8]), 1.7, 956);
const CiWorld: React.FC = () => {
  const f = useCurrentFrame();
  const bad = f >= TAPS[0] + 2 && f < TAPS[1];
  const off = lerp(f, TAPS[1], TAPS[1] + 6, 0, 1, Easing.in(Easing.quad));
  const k = kick(f, TAPS[0] + 2, 6);
  const s = 0.6 * popSpring(f, 30, -4);
  return (
    <World3D {...ciCam(f)} warm={WARM} cool={COOL} env={0.62} sunK={1.5} sun={[2, 6, 6]} bloom={0.68}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {() => (
          <>
            {off < 1 ? (
              <group position={[0, 0.88, 0.1]} rotation={[-0.03, 0.18 * Math.sin(f / 13), 0.05 * k * Math.sin(f * 1.6)]} scale={[s * (1 + 0.2 * off), s * Math.max(0.012, 1 - off), s]}>
                <CallWin3D name={bad ? "HACKER" : "¿TU AMIGO?"} edge={bad ? "#FF3B30" : "#2ED06E"} screen={bad ? ["#5A1016", "#160408", "#FF6A4A"] : undefined}>
                  {bad ? (
                    <group scale={0.88}>
                      <Hacker3D eyes={1.2 + 0.4 * k} look={0.1 * Math.sin(f / 5)} />
                    </group>
                  ) : (
                    <group scale={0.94}>
                      <Friend3D talk={0.8} wave={lerp(f, 0, 8, 0, 1)} />
                    </group>
                  )}
                </CallWin3D>
              </group>
            ) : null}
            {bad || (off > 0 && off < 1)
              ? [-1, 1].map((q) => (
                  <group key={q} position={[q * 1.28, 1.2 + 0.06 * Math.sin(f / 4 + q), 0.4]} rotation={[0, 0.4 * Math.sin(f / 7 + q), 0]} scale={0.34 * popSpring(f, 30, TAPS[0] + 2) * (1 - off)}>
                    <Virus3D open={0.8} />
                  </group>
                ))
              : null}
            {f >= TAPS[1] + 3 ? (
              <group position={[0, 0.9 + 0.03 * Math.sin(f / 8), 0.3]} rotation={[0, 0.3 * Math.sin((f - TAPS[1]) / 12), 0]} scale={0.7 * popSpring(f, 30, TAPS[1] + 3)}>
                <Shield3D color="#189A50" back="#0E6A36" rim="#A9B8D0" />
                <group position={[0, 0.06, 0.2]} scale={0.82}>
                  <Check3D color="#E8FFF1" />
                </group>
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Glow3D color={bad ? RED : f >= TAPS[1] ? YES : BLUE} size={5} position={[0, 1, -1.6]} opacity={0.5 + 0.35 * k} />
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
    { t: "SÍ", c: "#E5261F", l: RED_L },
    { t: "NO", c: "#17A854", l: "#7BF0A8" },
  ];
  const bad = f >= TAPS[0] + 2 && f < TAPS[1];
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      <UhdPhoto dir={IMG} name="guarida" dur={dur} zoom={[1.24, 1.1]} par={[24, -24]} dim={0.12} blur={1} tint={bad ? RED : BLUE} />
      {vignette(0.72)}
      <CiWorld />
      {capShade(0.62)}
      <Embers n={18} seed="ci" size={0.7} speed={0.9} opacity={0.6} palette={EMB} />
      <Bar active={6} />
      <Note />
      <Title text="¿CAERÍAS" at={1} size={150} top={208} tone="white" shine={CI.cae + 5} />
      <Title text="EN LA TRAMPA?" at={CI.tra - 7} size={150} top={362} tone="red" shine={CI.tra + 4} />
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
        Fuentes: The Wall Street Journal · FBI · Dpto. de Justicia · TechCrunch · TNW
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada 1080×1920; zona clave y 240-1680)
// =====================================================================
const TPOS: V3[] = [
  [-1.06, 1.78, 0.2],
  [1.06, 1.94, 0.2],
  [-1.12, 0.92, 0.45],
  [1.12, 0.92, 0.45],
];
const ThumbWorld: React.FC = () => (
  <World3D {...orbit(-0.08, 9.6, 1.9, 1086, 0)} warm={WARM} cool={COOL} env={0.68} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.75}>
    <Reflect3D y={0} strength={0.26} size={12} color={FLOOR}>
      {(m) => (
        <>
          <group position={[0, 0, -0.1]} scale={0.88}>
            <Hacker3D eyes={1.25} flag look={0.04} />
          </group>
          {!m
            ? TPOS.map((p, i) => (
                <group key={i} position={p} rotation={[0, p[0] > 0 ? -0.22 : 0.22, 0]}>
                  <AiLogo i={i} size={0.62} />
                </group>
              ))
            : null}
          {MOUND.map((c, i) => (
            <group key={i} position={[c.x, c.y, c.z]} rotation={[-PI / 2 + c.a, c.b, c.c]} scale={0.42}>
              <Crypto3D />
            </group>
          ))}
        </>
      )}
    </Reflect3D>
    <Glow3D color={RED} size={5.6} position={[0, 1.6, -1.5]} opacity={0.6} />
    <Glow3D color={BLUE} size={4.6} position={[-1.2, 1, -1.6]} opacity={0.5} />
  </World3D>
);
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <UhdPhoto dir={IMG} name="guarida" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0} tint={BLUE} />
    {vignette(0.6)}
    <ThumbWorld />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,8,24,0) 54%, rgba(3,8,24,0.88) 65%, rgba(3,8,24,0.95) 100%)" }} />
    <div style={{ position: "absolute", left: 80, top: 244, display: "flex" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1110, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <MetalText text="ROBAN 400 M$" size={166} top="#FFF1EF" mid="#FF9C93" bot="#F0302B" shineAt={-100} glow={RED} />
      <div style={{ marginTop: 4 }}>
        <MetalText text="CON AYUDA DE IA" size={152} top="#F2F9FF" mid={BLUE_L} bot="#1F7BFF" shineAt={-100} glow={BLUE} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1574, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1.14, color: "#04173A", background: `linear-gradient(180deg, ${BLUE_XL}, ${BLUE_L} 55%, ${BLUE})`, padding: "0 30px 5px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${BLUE}aa`, whiteSpace: "nowrap" }}>HACKERS NORCOREANOS</div>
    </div>
    <AiImageNote top={1700} text="FONDO GENERADO CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: LemaScene, Enter: maskIn, overlap: TEAR, sfx: null },
  { key: "truco", firstSeg: "truco", C: Truco, Enter: tilesIn, overlap: TEAR, sfx: null },
  { key: "virus", firstSeg: "virus", C: Virus, Enter: glitchIn, overlap: TEAR, sfx: null },
  { key: "ia", firstSeg: "ia", C: IaScene, Enter: scanIn, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: irisIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: tapeIn, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: maskIn2, overlap: TEAR, sfx: null },
];

const CUTS: [string, string, number][] = [
  ["lema", TRANS_SFX.mask, 0.5],
  ["truco", TRANS_SFX.tiles, 0.46],
  ["virus", TRANS_SFX.glitch, 0.46],
  ["ia", TRANS_SFX.scan, 0.46],
  ["util", TRANS_SFX.iris, 0.5],
  ["opinion", TRANS_SFX.tape, 0.46],
  ["cierre", TRANS_SFX.mask, 0.5],
];
export const SfxCues: React.FC = () => {
  const g = (id: string, f: number) => (id === "hook" ? 0 : sceneF(id)) + f;
  const cue = (id: string, f: number, src: string, volume: number) => <Sfx key={`${id}-${f}-${src}`} at={g(id, f)} src={src} volume={volume} />;
  return (
    <>
      {CUTS.map(([id, src, v]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={v} />
      ))}
      {/* la careta: golpe al taparlo todo y salto al entrar por el ojo */}
      {cue("lema", 3, "warp", 0.34)}
      {cue("cierre", 3, "warp", 0.32)}
      {cue("lema", 5, "shimmer", 0.26)}
      {/* las ventanitas saltan una a una */}
      {[2, 4].map((k) => cue("truco", k, "blip", 0.28))}
      {/* gancho: un golpe por cada IA y la lluvia de monedas */}
      {cue("hook", 0, "boom", 0.4)}
      {cue("hook", 1, "glitch", 0.28)}
      {cue("hook", HK.usa - 4, "whoosh", 0.26)}
      {LG.map((t) => cue("hook", t, "pop", 0.42))}
      {LG.map((t) => cue("hook", t + 1, "blip", 0.26))}
      {cue("hook", SWAP - 2, "riser", 0.22)}
      {cue("hook", HIT1, "impact", 0.48)}
      {cue("hook", HIT1 + 1, "cash", 0.42)}
      {cue("hook", HIT1 + 16, "cash", 0.26)}
      {/* lema */}
      {cue("lema", LM.menos - 1, "stamp", 0.44)}
      {cue("lema", LM.min, "ding", 0.26)}
      {/* truco */}
      {cue("truco", 14, "ding", 0.3)}
      {cue("truco", 28, "ding", 0.24)}
      {cue("truco", TR.con - 4, "pop", 0.28)}
      {cue("truco", REV - 4, "whoosh_down", 0.34)}
      {cue("truco", REV, "impact", 0.44)}
      {cue("truco", REV + 2, "glitch", 0.3)}
      {cue("truco", STAMP, "stamp", 0.46)}
      {/* virus */}
      {cue("virus", 3, "blip", 0.34)}
      {cue("virus", 28, "blip", 0.36)}
      {cue("virus", VR.act - 1, "tick", 0.42)}
      {cue("virus", VR.act + 4, "riser", 0.24)}
      {cue("virus", BURST, "boom", 0.46)}
      {cue("virus", BURST, "roar", 0.24)}
      {cue("virus", EAT + 6, "cash", 0.4)}
      {cue("virus", EAT + 18, "whoosh", 0.28)}
      {/* la IA */}
      {cue("ia", 6, "whoosh", 0.3)}
      {cue("ia", IA.wal + 1, "print", 0.4)}
      {cue("ia", IA.wal + 1, "impact", 0.3)}
      {cue("ia", SPLIT - 2, "whoosh", 0.3)}
      {LIT.map((t) => cue("ia", t, "lock", 0.36))}
      {cue("ia", IA.tod, "ding", 0.34)}
      {/* útil */}
      {cue("util", 2, "pop", 0.3)}
      {cue("util", UT.ins - 2, "barrier", 0.34)}
      {cue("util", UT.cue - 8, "whoosh", 0.28)}
      {cue("util", HANG, "snap", 0.44)}
      {cue("util", HANG, "impact", 0.38)}
      {cue("util", HANG + 3, "collapse", 0.26)}
      {cue("util", CALL, "whoosh", 0.28)}
      {cue("util", SAFE, "ding", 0.46)}
      {/* opinión */}
      {cue("opinion", OP.op - 2, "pop", 0.28)}
      {cue("opinion", KICK, "impact", 0.46)}
      {cue("opinion", KICK + 1, "whoosh", 0.34)}
      {ALARM.map((t) => cue("opinion", t, "barrier", 0.32))}
      {/* cierre */}
      {cue("cierre", 9, "pop", 0.26)}
      {TAPS.map((t) => cue("cierre", t, "pop", 0.42))}
      {cue("cierre", TAPS[0] + 2, "glitch", 0.36)}
      {cue("cierre", TAPS[1] + 4, "ding", 0.42)}
      {cue("cierre", CI.te - 2, "impact", 0.34)}
      {cue("cierre", CI.com, "pop", 0.4)}
    </>
  );
};
