/**
 * HISTORIA: «Trump confirma que firmará la ley que frena los chips de IA para China, y Pekín promete responder» (IA · 25 dic 2026).
 * - 24 dic, por teléfono con NBC News: «I think it's a bill that can cause lots of problems but I'm going to sign it». Aún NO está firmada.
 * - Plazo: el texto le llegó el 21 dic y tiene 10 días sin contar domingos: hasta el 1 de enero de 2027 (Reuters).
 * - La ley prohíbe vender a empresas de China los chips de IA más potentes (como los de Nvidia). Senado, por unanimidad; Cámara, 331 a 0.
 * - Pekín promete «contramedidas firmes», sin detallarlas. Reuters, con fuentes anónimas: estudia restringir más las tierras raras, incluso vetarlas.
 * - China fabrica cerca del 94 % de los imanes más potentes (AIE); van en móviles y en coches eléctricos.
 * - «De momento, nada cambia en las tiendas»: la ley no está en vigor y regula exportaciones a China.
 * Fuentes: NBC News, Reuters, AP, Infobae, Nikkei Asia y AIE.
 *
 * Estilo: «Nochebuena en el despacho y guerra de imanes», azul contra rojo. Kit 3D nuevo: trade3d.tsx (imán, roca con cristales, coche
 * eléctrico, calendario, reyes de ajedrez, sello, llamada, tienda) y dos cortes nuevos en transitions.tsx: «sign» (firma) y «magnet» (imán).
 * Logo real de Nvidia en 3D. Fotos UHD generadas con IA en local (./img.sh). Música a medida: tts/score.py.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { CommentBubble } from "./art";
import { Check3D } from "./blocks3d";
import { useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, TEAR, WhiteFlash } from "./fx";
import { Doc3D, Pen3D } from "./gov3d";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, msToF, popSpring, seg, wordF } from "./lib";
import { Chip3D, Coins3D, Glow3D, Padlock3D, V3 } from "./models3d";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { Cam, projectCam, Reflect3D, Text3D, World3D } from "./print3d";
import { Confetti3D, Pedestal3D, RingTimer3D, Snow3D } from "./props3d";
import { Board3D, Calendar3D, Call3D, ECar3D, King3D, Magnet3D, Mobile3D, Ore3D, Seal3D, Shop3D, Warn3D, Waves3D } from "./trade3d";
import { makeEnter, PORTAL, TRANS_SFX } from "./transitions";

const IMG = "2026-12-25-ia"; // ./img.sh stories/2026-12-25-ia (mesa, mina, calle)
const PI = Math.PI;

// ---------- colores ----------
const BLUE = "#1F7BFF";
const BLUE_L = "#8FC4FF";
const BLUE_XL = "#E1F0FF";
const RED = "#E5261F";
const RED_L = "#FFB0A8";
const GOLD = "#F7B733";
const GOLD_L = "#FFE08A";
const NV = "#76B900";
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

const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={5} label="NOTICIA IA" date="25 DIC" />;

// ---------- transiciones ----------
const Open = makeEnter("glitch", 1, BLUE, BLUE_L, -3);
const signIn = makeEnter("sign", 1, "#1552C8", "#BFE0FF");
const portalIn = makeEnter("portal", 1, BLUE, BLUE_L);
const magnetIn = makeEnter("magnet", 1, "#D8231D", "#FFC2B8");
const scanIn = makeEnter("scan", 1, BLUE, BLUE_L);
const curtainIn = makeEnter("curtain", 1, "#123C9C", GOLD_L);
const magnetIn2 = makeEnter("magnet", -1, "#D8231D", "#FFC2B8");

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
/** Chip de pie, de cara a la cámara, con el logo real de Nvidia. */
const NvChip: React.FC<{ s?: number; at?: number }> = ({ s = 0.24, at = -30 }) => (
  <group scale={s} rotation={[PI / 2 - 0.08, 0, 0]}>
    <Chip3D at={at} accent={NV} logo="nvidia" logoColor="#5E9A00" logoSize={1.7} lidColor="#1A2233" />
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

// =====================================================================
// 1. GANCHO — la pluma baja sobre la ley; llega el chip de Nvidia, cae el candado y el imán rojo de Pekín lo atrapa
// =====================================================================
const HK = { tru: W("hook", "trump"), con: W("hook", "confirma"), fir: W("hook", "firmara"), ley: W("hook", "ley"), fre: W("hook", "frena"), chi: W("hook", "chips"), cha: W("hook", "china"), pek: W("hook", "pekin"), pro: W("hook", "promete"), res: W("hook", "responder"), end: len("hook", "lema") };
const HIT1 = HK.fir + 3; // la pluma toca el papel
const LOCK = HK.fre + 8; // el candado cierra el chip
const HIT2 = HK.pek + 4; // cae el imán
const DX = -0.66; // el documento, a la izquierda
const CX = 0.92; // el chip, a la derecha
const hookCam = (f: number): Cam => {
  const a = keys(f, [-6, HIT1, LOCK, HK.end + 8], [-0.34, -0.12, 0.06, 0.2], SINE);
  const d = keys(f, [-4, HIT1 + 3, HK.fre, HIT2 + 3, HK.end + 8], [11.6, 10.2, 11.2, 10.9, 10.5]);
  return orbit(a, d, 1.9, 1150, keys(f, [HK.fre - 9, HK.fre + 6], [DX, 0.06], SWEEP));
};
const HookWorld: React.FC = () => {
  const f = useCurrentFrame();
  const down = lerp(f, -2, HIT1, 1, 0, Easing.in(Easing.quad));
  const after = lerp(f, HIT1 + 6, HIT1 + 22, 0, 1, SINE);
  const k1 = kick(f, HIT1);
  const kl = kick(f, LOCK);
  const k2 = kick(f, HIT2, 7);
  const slide = lerp(f, HK.fre - 8, HK.fre + 5, 3.2, 0, Easing.out(Easing.back(1.2)));
  const lock = lerp(f, LOCK - 7, LOCK, 2.4, 0, Easing.in(Easing.quad));
  const mag = lerp(f, HK.pek - 5, HIT2, 3.4, 0, Easing.in(Easing.quad));
  const up = lerp(f, HIT2, HIT2 + 16, 0, 0.09, Easing.out(Easing.cubic)) + 0.03 * Math.sin(f / 6) * (f >= HIT2 ? 1 : 0);
  return (
    <World3D {...hookCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.5} sun={[2.5, 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.26} size={12} color={FLOOR}>
        {(m) => (
          <>
            <group position={[DX, 0.02 + bounce(f, HIT1, 0.06, 5, 2.4), -0.3]} rotation={[-0.05, 0.16 + 0.05 * Math.sin(f / 18), 0]} scale={0.74}>
              <Doc3D title={["LEY DE LOS", "CHIPS DE IA"]} accent="#1552C8" size={0.2} lines={5} />
              <group position={[0.78, 2.3, 0.1]} scale={0.27} rotation={[0, 0, 0.1 * Math.sin(f / 12)]}>
                <Seal3D />
              </group>
              {!m ? (
                <group position={[0.12 + 0.1 * Math.sin(f / 9) * after, 0.42 + 2.2 * down + 0.16 * after + 0.05 * Math.sin(f / 7) * after, 0.12 + 0.5 * down]} rotation={[0.55, 0, -0.62 - 0.35 * down]} scale={0.78}>
                  <Pen3D accent="#1552C8" />
                </group>
              ) : null}
            </group>
            {f >= HK.fre - 8 ? (
              <group position={[CX + slide, 0.55 + up + 0.02 * Math.sin(f / 8), 0.5]} rotation={[0, -0.18 + 0.1 * Math.sin(f / 15) - slide * 0.3, 0.05 * k2 * Math.sin(f * 1.3)]}>
                <NvChip s={0.235 * (1 + 0.06 * kl)} at={HK.fre} />
                {f >= LOCK - 7 && !m ? (
                  <group position={[0.36, -0.3 + lock, 0.26]} rotation={[0, 0, 0.1 * kl * Math.sin(f)]} scale={0.17}>
                    <Padlock3D at={0} color="#D8963A" accent={BLUE} />
                  </group>
                ) : null}
              </group>
            ) : null}
            {f >= HK.pek - 5 ? (
              <group position={[CX, 1.545 + mag + up, 0.46]} rotation={[0, -0.18 + 0.1 * Math.sin(f / 15), 0.04 * k2 * Math.sin(f * 1.3)]} scale={0.5}>
                <Magnet3D on={0.9 * lerp(f, HIT2, HIT2 + 6, 0, 1)} />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={HIT2} x={CX} z={0.4} r={2.4} color={RED_L} />
      <Snow3D n={40} seed="hk" box={[6, 5, 5]} />
      <Glow3D color={f >= HIT2 ? RED : BLUE} size={5} position={[f >= HK.fre ? CX : DX, 1.2, -1.8]} opacity={0.4 + 0.35 * (k1 + k2)} />
    </World3D>
  );
};
const Hook: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(HIT1, 9, 9);
  const l = useShake(LOCK, 8, 9);
  const b = useShake(HIT2, 13, 15);
  const h1 = projectCam([DX, 0.34, 0], hookCam(HIT1));
  const hl = projectCam([CX + 0.3, 0.3, 0.6], hookCam(LOCK));
  const h2 = projectCam([CX, 1.1, 0.5], hookCam(HIT2));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x + l.x}px ${a.y + b.y + l.y}px` }}>
      <Open>
        <AbsoluteFill style={{ background: NIGHT }}>
          <UhdPhoto dir={IMG} name="mesa" dur={dur} zoom={[1.28, 1.4]} base={[0, 190]} par={[-22, 26]} dim={0.06} tint={BLUE} />
          {vignette(0.74)}
          <SpeedLines cx={540} cy={820} opacity={f < HIT1 ? 0.36 : lerp(f, HIT1, HIT1 + 5, 0.36, 0)} />
          <HookWorld />
          {capShade(0.6)}
        </AbsoluteFill>
      </Open>
      <Shockwave at={HIT1} x={h1.x} y={h1.y} color={BLUE_L} max={700} width={24} />
      <Sparks at={HIT1} x={h1.x} y={h1.y} seed="m1" n={34} speed={26} colors={["#fff", BLUE_L, GOLD_L]} />
      <WhiteFlash at={HIT1} peak={0.3} dur={6} />
      <Shockwave at={LOCK} x={hl.x} y={hl.y} color={GOLD_L} max={420} width={18} />
      <Sparks at={LOCK} x={hl.x} y={hl.y} seed="lk" n={26} speed={22} colors={["#fff", GOLD_L]} />
      <Shockwave at={HIT2} x={h2.x} y={h2.y} color={RED_L} max={980} width={30} />
      <Sparks at={HIT2} x={h2.x} y={h2.y} seed="m2" n={58} speed={38} colors={["#fff", RED_L, RED, GOLD_L]} />
      <WhiteFlash at={HIT2} peak={0.4} dur={7} />
      <HookBadge label="ÚLTIMA HORA" date="25 DIC 2026" />
      <Note top={164} />
      <Title text="TRUMP FIRMARÁ" at={-6} size={150} top={210} out={HK.pek - 5} tone="white" shine={HIT1 + 2} />
      <Title text="LA LEY DE LOS CHIPS" at={HK.ley - 3} size={112} top={376} out={HK.pek - 5} tone="blue" shine={HK.fre + 6} />
      <Title text="PEKÍN PROMETE" at={HK.pek - 2} size={150} top={210} tone="red" shine={HIT2 + 6} />
      <Title text="RESPONDER" at={HK.res - 4} size={160} top={374} tone="white" shine={HK.res + 6} />
      <Pill at={HIT1 + 4} size={40} border={GOLD_L} glow={GOLD} style={{ position: "absolute", left: 0, right: 0, top: 1204, ...(f >= HK.fre - 4 ? { opacity: 0 } : {}) }}>
        TODAVÍA NO ESTÁ FIRMADA
      </Pill>
      <Pill at={HK.fre} size={34} border="#C6F26B" glow={NV} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        <BrandLogo slug="nvidia" size={42} color="#A6E22E" /> LOS MÁS POTENTES, COMO LOS DE NVIDIA
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — cronómetro de neón con las piezas del vídeo en órbita
// =====================================================================
const LM = { menos: W("lema", "menos"), min: W("lema", "minuto"), dur: len("lema", "cita") };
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
    <group key="c" rotation={[0, Math.sin(f / 8) * 0.6, 0]}>
      <NvChip s={0.13} />
    </group>,
    <group key="m" scale={0.28} rotation={[0, f / 13, 0.1]} position={[0, 0.02, 0]}>
      <Magnet3D on={0} />
    </group>,
    <group key="k" scale={0.29} position={[0, -0.32, 0]} rotation={[0, Math.sin(f / 9) * 0.5, 0]}>
      <Calendar3D days={[["ENE", "1"]]} at={[]} />
    </group>,
    <group key="e" scale={0.27} position={[0, -0.16, 0]} rotation={[0.1, f / 12, 0]}>
      <ECar3D />
    </group>,
    <group key="r" scale={0.33} position={[0, -0.16, 0]} rotation={[0.1, f / 15, 0]}>
      <Ore3D />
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
// 3. LA CITA — la entrevista por teléfono: saltan los avisos con «problemas» y llega la pluma con «la voy a firmar»
// =====================================================================
const CT = { dij: W("cita", "dijo"), noc: W("cita", "nochebuena"), pue: W("cita", "puede"), cau: W("cita", "causar"), muc: W("cita", "muchos"), prob: W("cita", "problemas"), per: W("cita", "pero"), voy: W("cita", "voy"), fir: W("cita", "firmar"), dur: len("cita", "china") };
const QT = CT.pue - 5; // el móvil sube y entra la ficha
const WARN = CT.prob + 1;
const SIGN = CT.fir + 2;
const ctCam = (f: number): Cam => orbit(keys(f, [0, QT, SIGN, CT.dur], [-0.3, 0.05, -0.1, 0.18], SINE), keys(f, [0, QT, SIGN, CT.dur], [11.6, 11, 10.8, 10.4]), 1.7, 1150);
const CtWorld: React.FC = () => {
  const f = useCurrentFrame();
  const u = lerp(f, QT, QT + 10, 0, 1, SWEEP);
  const kw = kick(f, WARN);
  const ks = kick(f, SIGN, 7);
  const off = lerp(f, CT.per, CT.per + 8, 0, 1, Easing.in(Easing.quad));
  const pen = lerp(f, CT.voy - 4, SIGN, 1, 0, Easing.in(Easing.quad));
  const y = 1.02 + 0.37 * u;
  const ring = f < CT.noc ? 0.05 * Math.sin(f * 2.3) : 0; // vibra mientras suena
  return (
    <World3D {...ctCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.5} sun={[2.5, 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.2} size={12} color={FLOOR}>
        {(m) => (
          <>
            <group position={[0, y + 0.03 * Math.sin(f / 8), 0]} rotation={[-0.04, 0.22 * Math.sin(f / 17), ring + 0.06 * kw * Math.sin(f * 1.5)]} scale={lerp(f, QT, QT + 10, 0.92, 0.6, SWEEP) * popSpring(f, 30, -3)}>
              <Call3D title="NBC NEWS" sub="ENTREVISTA" talk={0.35 + 0.65 * Math.abs(Math.sin(f / 5))} />
            </group>
            {!m ? (
              <group position={[0, y, 0.05]} scale={0.92 - 0.2 * u}>
                <Waves3D on={0.9} r={0.72} />
              </group>
            ) : null}
            {!m && f >= WARN - 1 && off < 1
              ? [[-1.15, 1.72, 0.2, 0.62], [1.18, 1.5, 0.2, 0.7], [-1.02, 0.98, 0.5, 0.44], [1.04, 0.86, 0.5, 0.4]].map(([x, yy, z, s], i) => (
                  <group key={i} position={[x, yy - 3 * off + 0.05 * Math.sin(f / 6 + i), z]} rotation={[0, 0.35 * Math.sin(f / 9 + i * 2), 0.1 * Math.sin(f / 7 + i) + (i % 2 ? -1 : 1) * off]} scale={s * popSpring(f, 30, WARN - 1 + i * 2)}>
                    <Warn3D />
                  </group>
                ))
              : null}
            {!m && f >= CT.voy - 4 ? (
              <>
                <group position={[0.98 + 2.4 * pen, 0.98 + 1.4 * pen + 0.05 * Math.sin(f / 7), 0.35]} rotation={[0.2, 0, -0.42 - 0.6 * pen]} scale={0.66 * (1 + 0.06 * ks)}>
                  <Pen3D accent="#1552C8" />
                </group>
                <group position={[-1.12, 1.6 + 0.04 * Math.sin(f / 8), 0.2]} rotation={[0, 0.4 * Math.sin(f / 10), 0]} scale={0.36 * popSpring(f, 30, SIGN - 2)}>
                  <Seal3D />
                </group>
              </>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Snow3D n={34} seed="ct" box={[6, 5, 5]} />
      <Glow3D color={f >= CT.per ? BLUE : f >= WARN ? RED : BLUE} size={5} position={[0, 1.4, -1.6]} opacity={0.42 + 0.35 * Math.max(kw, ks)} />
    </World3D>
  );
};
const Cita: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const s1 = useShake(WARN, 10, 13);
  const s2 = useShake(SIGN, 9, 11);
  const c = projectCam([0, 1.5, 0.2], ctCam(WARN));
  const p = projectCam([0.98, 1.0, 0.35], ctCam(SIGN));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${s1.x + s2.x}px ${s1.y + s2.y}px` }}>
      <UhdPhoto dir={IMG} name="mesa" dur={dur} zoom={[1.5, 1.36]} base={[0, 210]} par={[26, -26]} dim={0.14} blur={3} tint={f >= WARN && f < CT.per ? RED : BLUE} />
      {vignette(0.74)}
      <CtWorld />
      {capShade(0.62)}
      <Shockwave at={WARN} x={c.x} y={c.y} color={RED_L} max={760} width={26} />
      <Sparks at={WARN} x={c.x} y={c.y} seed="wr" n={40} speed={30} colors={["#fff", RED_L, GOLD_L]} />
      <WhiteFlash at={WARN} peak={0.26} dur={6} />
      <Shockwave at={SIGN} x={p.x} y={p.y} color={BLUE_L} max={760} width={26} />
      <Sparks at={SIGN} x={p.x} y={p.y} seed="sg" n={44} speed={30} colors={["#fff", BLUE_L, GOLD_L]} />
      <WhiteFlash at={SIGN} peak={0.3} dur={6} />
      <Bar active={1} />
      <Note />
      <Title text="LO DIJO EN" at={-1} size={128} top={212} out={QT} tone="white" shine={CT.noc} />
      <Title text="NOCHEBUENA" at={CT.noc - 3} size={160} top={350} out={QT} tone="gold" shine={CT.noc + 4} />
      <Title text="«PUEDE CAUSAR" at={CT.pue - 2} size={144} top={212} out={CT.per - 3} tone="white" shine={CT.muc} />
      <Title text="MUCHOS PROBLEMAS" at={CT.muc - 2} size={122} top={366} out={CT.per - 3} tone="red" shine={WARN + 4} />
      <Title text="PERO LA VOY" at={CT.per - 1} size={150} top={212} tone="white" shine={CT.voy + 2} />
      <Title text="A FIRMAR»" at={CT.fir - 3} size={168} top={368} tone="blue" shine={SIGN + 4} />
      <GtaFx name="ia25-sello" from={QT} durationInFrames={90} style={{ translate: "36px -112px", scale: "0.8", transformOrigin: "504px 1372px" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. CHINA — las tierras raras quedan bajo candado; después, el imán atrapa el móvil y el coche eléctrico
// =====================================================================
const CH = { reu: W("china", "reuters"), chi: W("china", "china"), est: W("china", "estudia"), cor: W("china", "cortar"), tie: W("china", "tierras"), rar: W("china", "raras"), cla: W("china", "clave"), mov: W("china", "moviles"), coc: W("china", "coches"), ele: W("china", "electricos"), dur: len("china", "util") };
const X2 = 5.6; // segunda parada de la cámara
const SHUT = CH.cor + 5; // cae el candado
const GO = CH.cla - 7; // la cámara pasa al imán
const SNAP1 = CH.mov + 4;
const SNAP2 = CH.coc + 5;
const chCam = (f: number): Cam =>
  orbit(keys(f, [0, SHUT, GO, GO + 12, CH.dur], [-0.42, -0.02, 0.14, -0.14, 0.14], SINE), keys(f, [0, SHUT, GO, GO + 12, CH.dur], [11.8, 10.6, 10.8, 11.8, 11]), 1.9, 1150, keys(f, [GO, GO + 12], [0, X2], SWEEP));
/** Imán tumbado que atrapa el móvil (arriba) y el coche (abajo). `a` y `b`: 0 = lejos, 1 = pegado. */
const MagnetSet: React.FC<{ a: number; b: number; on: number; jolt?: number }> = ({ a, b, on, jolt = 0 }) => {
  const f = useCurrentFrame();
  const far = (q: number, d: number) => d * (1 - q);
  return (
    <>
      <group position={[-1.0 + 0.05 * jolt, 0.78, 0]} rotation={[0, 0.16, PI / 2]} scale={0.66 * (1 + 0.04 * jolt)}>
        <Magnet3D on={on} letters={false} />
      </group>
      <group position={[0.17 + far(a, 3.2), 1.27 + 0.02 * Math.sin(f / 5) + far(a, 0.5), 0.05]} rotation={[0.1, 0.1 - far(a, 1.4), PI / 2 + 0.05 * Math.sin(f / 4) + far(a, 1.2)]} scale={0.5}>
        <Mobile3D />
      </group>
      <group position={[0.42 + far(b, 3.2), 0, 0.12]} rotation={[0, 0.12, 0.03 * jolt * Math.sin(f * 1.4)]} scale={0.64}>
        <ECar3D spin={f / 2.2} />
      </group>
    </>
  );
};
const ChWorld: React.FC = () => {
  const f = useCurrentFrame();
  const kc = kick(f, SHUT);
  const lock = lerp(f, SHUT - 7, SHUT, 3, 0, Easing.in(Easing.quad));
  const s1 = lerp(f, SNAP1 - 9, SNAP1, 0, 1, Easing.in(Easing.cubic));
  const s2 = lerp(f, SNAP2 - 9, SNAP2, 0, 1, Easing.in(Easing.cubic));
  const j = Math.max(kick(f, SNAP1), kick(f, SNAP2));
  return (
    <World3D {...chCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.55} sun={[2.5, 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.24} size={30} color="#120606">
        {(m) => (
          <>
            {f < GO + 11 ? (
              <>
                <Pedestal3D h={0.3} r={0.86} color={RED} body={BODY} on={0.8} />
                <group position={[0, 0.29 - 0.03 * kc, 0]} rotation={[0, f / 40 - 0.3, 0]} scale={[1.04, 1.04 * (1 - 0.05 * kc), 1.04]}>
                  <Ore3D glow={lerp(f, SHUT, SHUT + 5, 0.75, 0.28)} />
                </group>
                {f >= SHUT - 7 && !m ? (
                  <group position={[0.02, 0.86 + lock, 1.0]} rotation={[0, 0.06 * Math.sin(f / 9), 0.09 * kc * Math.sin(f * 1.2)]} scale={0.4 * (1 + 0.05 * kc)}>
                    <Padlock3D at={0} color="#C9211B" accent={RED} />
                  </group>
                ) : null}
              </>
            ) : null}
            {f >= GO ? (
              <group position={[X2 + 0.14, 0, 0]}>
                <MagnetSet a={s1} b={s2} on={0.5 + 0.5 * j} jolt={j} />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={SHUT} r={2.6} color={RED_L} />
      <Glow3D color={RED} size={5.2} position={[f < GO + 5 ? 0 : X2 - 0.8, 1.2, -1.8]} opacity={0.42 + 0.35 * Math.max(kc, j)} />
    </World3D>
  );
};
const China: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(SHUT, 11, 14);
  const b = useShake(SNAP1, 7, 9);
  const c = useShake(SNAP2, 8, 11);
  const q = projectCam([0, 0.9, 1], chCam(SHUT));
  const p1 = projectCam([X2 - 0.22, 1.25, 0.1], chCam(SNAP1));
  const p2 = projectCam([X2 - 0.22, 0.36, 0.1], chCam(SNAP2));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x + c.x}px ${a.y + b.y + c.y}px` }}>
      <UhdPhoto dir={IMG} name="mina" dur={dur} zoom={[1.06, 1.26]} par={[-28, 30]} dim={0.06} blur={f < GO + 6 ? 0 : 2} tint={RED} />
      {vignette(0.76)}
      <ChWorld />
      {capShade(0.62)}
      <Shockwave at={SHUT} x={q.x} y={q.y} color={RED_L} max={880} width={28} />
      <Sparks at={SHUT} x={q.x} y={q.y} seed="sh" n={52} speed={32} colors={["#fff", RED_L, GOLD_L]} />
      <WhiteFlash at={SHUT} peak={0.34} dur={6} />
      <Shockwave at={SNAP1} x={p1.x} y={p1.y} color={BLUE_L} max={420} width={18} />
      <Sparks at={SNAP1} x={p1.x} y={p1.y} seed="s1" n={28} speed={24} colors={["#fff", BLUE_L, GOLD_L]} />
      <Shockwave at={SNAP2} x={p2.x} y={p2.y} color={RED_L} max={560} width={22} />
      <Sparks at={SNAP2} x={p2.x} y={p2.y} seed="s2" n={36} speed={28} colors={["#fff", RED_L, GOLD_L]} />
      <WhiteFlash at={SNAP2} peak={0.26} dur={6} />
      <Bar active={2} />
      <Note />
      <Title text="CHINA ESTUDIA CORTAR" at={CH.chi - 2} size={105} top={214} out={GO} tone="white" shine={CH.cor} />
      <Title text="LAS TIERRAS RARAS" at={CH.tie - 3} size={123} top={334} out={GO} tone="red" shine={CH.rar + 5} />
      <Pill at={2} size={38} border={RED_L} glow={RED} style={{ position: "absolute", left: 0, right: 0, top: 1204, ...(f >= GO + 2 ? { opacity: 0 } : {}) }}>
        SEGÚN REUTERS, CON FUENTES ANÓNIMAS
      </Pill>
      <GtaFx name="ia25-contador" from={GO + 2} style={{ translate: "20px -372px", scale: "0.87", transformOrigin: "80px 590px" }} />
      <Pill at={SNAP2 + 1} size={38} border={RED_L} glow={RED} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        ESTÁN EN MÓVILES Y COCHES ELÉCTRICOS
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. LO ÚTIL — saltan las hojas del calendario hasta el 1 de enero; después, la tienda sigue igual
// =====================================================================
const UT = { lo: W("util", "lo"), uti: W("util", "util"), tru: W("util", "trump"), tie: W("util", "tiene"), has: W("util", "hasta"), uno: W("util", "1"), mom: W("util", "momento"), nad: W("util", "nada"), cam: W("util", "cambia"), tds: W("util", "tiendas"), dur: len("util", "opinion") };
const PAGES: [string, string][] = [["DIC", "25"], ["DIC", "26"], ["DIC", "28"], ["DIC", "30"], ["DIC", "31"], ["ENE", "1"]];
const LAST = UT.uno + 4; // queda a la vista el 1 de enero
const FLIPS = [0, 1, 2, 3, 4].map((i) => Math.round(UT.tie + ((LAST - UT.tie) * i) / 4));
const UP = UT.mom - 12;
const OK = UT.cam + 3;
const utCam = (f: number): Cam =>
  orbit(keys(f, [0, LAST, UP, UP + 12, UT.dur], [-0.36, 0.02, 0.1, -0.2, 0.16], SINE), keys(f, [0, LAST, UP, UP + 12, UT.dur], [12, 10.6, 10.7, 11.9, 11]), 1.9, 1150, keys(f, [UP, UP + 12], [0, X2], SWEEP));
const UtWorld: React.FC = () => {
  const f = useCurrentFrame();
  const kl = kick(f, LAST);
  const ko = kick(f, OK);
  return (
    <World3D {...utCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.5} sun={[2.5, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={30} color={FLOOR}>
        {(m) => (
          <>
            {f < UP + 11 ? (
              <group position={[0, 0.02 + bounce(f, LAST, 0.12, 6, 2.6), 0]} rotation={[0, 0.12 * Math.sin(f / 13), 0]} scale={0.9 * popSpring(f, 30, -4) * (1 + 0.05 * kl)}>
                <Calendar3D days={PAGES} at={m ? FLIPS.map((t) => t) : FLIPS} color="#1552C8" />
              </group>
            ) : null}
            {f >= UP ? (
              <group position={[X2, 0, 0]} rotation={[0, 0.06 * Math.sin(f / 15), 0]} scale={0.8}>
                <Shop3D>
                  <group position={[-0.72, 0.4, 0.05]} rotation={[-0.12, 0.25, 0]} scale={0.36}>
                    <Mobile3D />
                  </group>
                  <group position={[0.02, 0.0, 0.05]} rotation={[0, -0.5, 0]} scale={0.3}>
                    <ECar3D color="#D8231D" />
                  </group>
                  <group position={[0.74, 0.36, 0.05]} rotation={[0, -0.25 + 0.1 * Math.sin(f / 9), 0]}>
                    <NvChip s={0.135} />
                  </group>
                </Shop3D>
              </group>
            ) : null}
            {f >= OK - 2 && !m ? (
              <group position={[X2 + 0.92, 1.62, 0.7]} rotation={[0, -0.1, 0.08 * ko * Math.sin(f)]} scale={0.34 * popSpring(f, 30, OK - 2)}>
                <OkBadge />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      {f >= LAST ? <Confetti3D at={LAST} n={34} origin={[0, 1.4, 0.4]} colors={[BLUE, GOLD, "#D5E2F5", RED]} seed="cal" power={0.8} /> : null}
      <Snow3D n={40} seed="ut" box={[7, 5, 5]} />
      <Glow3D color={f < UP + 4 ? BLUE : GOLD} size={5} position={[f < UP + 4 ? 0 : X2, 1.2, -1.8]} opacity={0.4 + 0.3 * Math.max(kl, ko)} />
    </World3D>
  );
};
const Util: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const s1 = useShake(LAST, 9, 11);
  const s2 = useShake(OK, 7, 8);
  const p = projectCam([0, 1.0, 0.3], utCam(LAST));
  const o = projectCam([X2 + 0.92, 1.62, 0.7], utCam(OK));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${s1.x + s2.x}px ${s1.y + s2.y}px` }}>
      <UhdPhoto dir={IMG} name="calle" dur={dur} zoom={[1.06, 1.22]} par={[-26, 28]} dim={0.1} tint={BLUE} />
      {vignette(0.74)}
      <UtWorld />
      {capShade(0.62)}
      <Shockwave at={LAST} x={p.x} y={p.y} color={GOLD_L} max={760} width={26} />
      <Sparks at={LAST} x={p.x} y={p.y} seed="cl" n={42} speed={30} colors={["#fff", GOLD_L, BLUE_L]} />
      <WhiteFlash at={LAST} peak={0.3} dur={6} />
      <Shockwave at={OK} x={o.x} y={o.y} color="#9CF0BD" max={460} width={20} />
      <Sparks at={OK} x={o.x} y={o.y} seed="ok" n={30} speed={24} colors={["#fff", "#9CF0BD", GOLD_L]} />
      <Bar active={3} />
      <Note />
      <Pill at={1} size={50} bg={BLUE} border="#fff" glow={BLUE} style={{ position: "absolute", left: 0, right: 0, top: 262, rotate: "-2deg", ...(f >= UT.tru - 3 ? { opacity: 0 } : {}) }}>
        📌 LO ÚTIL
      </Pill>
      <Title text="TRUMP TIENE HASTA" at={UT.tru - 2} size={121} top={214} out={UP} tone="white" shine={UT.has} />
      <Title text="EL 1 DE ENERO" at={UT.uno - 2} size={160} top={350} out={UP} tone="gold" shine={LAST + 4} />
      <Title text="DE MOMENTO, NADA" at={UT.mom - 5} size={126} top={214} tone="white" shine={UT.nad + 3} />
      <Title text="CAMBIA EN TIENDAS" at={UT.cam - 3} size={121} top={354} tone="green" shine={UT.tds + 3} />
      <Pill at={UT.tie} size={38} style={{ position: "absolute", left: 0, right: 0, top: 1204, ...(f >= UP + 2 ? { opacity: 0 } : {}) }}>
        PLAZO PARA FIRMAR, SEGÚN REUTERS
      </Pill>
      <Pill at={OK + 4} size={38} border="#9CF0BD" glow={YES} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        LA LEY AÚN NO ESTÁ EN VIGOR
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. OPINIÓN — el rey azul guarda el chip; en la guerra comercial los dos reyes chocan y las monedas las ponemos todos
// =====================================================================
const OP = { op: W("opinion", "opinion"), pro: W("opinion", "proteger"), chi: W("opinion", "chips"), sen: W("opinion", "sentido"), per: W("opinion", "pero"), gue: W("opinion", "guerra"), com: W("opinion", "comercial"), pag: W("opinion", "pagamos"), tod: W("opinion", "todos"), dur: len("opinion", "cierre") };
const CLASH = OP.gue + 5;
const PAY = OP.pag + 3;
const opCam = (f: number): Cam => orbit(keys(f, [0, CLASH, OP.dur], [-0.3, 0.02, 0.24], SINE), keys(f, [0, CLASH - 4, CLASH + 4, OP.dur], [12.2, 11.6, 11, 10.6]), 2.4, 1108);
const OpWorld: React.FC = () => {
  const f = useCurrentFrame();
  const kc = kick(f, CLASH, 7);
  const near = lerp(f, CLASH - 8, CLASH, 0, 1, Easing.in(Easing.quad));
  const hop = Math.sin(Math.min(1, near) * PI) * 0.35;
  const chip = 1 - lerp(f, CLASH - 7, CLASH - 1, 0, 1, Easing.in(Easing.quad));
  const x = 1.06 - 0.5 * near + 0.1 * (1 - Math.exp(-Math.max(0, f - CLASH) / 5)) * (f >= CLASH ? 1 : 0);
  const lean = 0.2 * near - 0.1 * (f >= CLASH ? 1 - kc : 0);
  return (
    <World3D {...opCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.5} sun={[1.5, 6, 6]} bloom={0.66}>
      <Board3D n={10} m={7} size={0.6} />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * x, hop, -0.1]} rotation={[0, s * 0.3, -s * (lean + 0.03 * Math.sin(f / 9 + s))]} scale={0.8 * popSpring(f, 30, s < 0 ? -2 : 2)}>
          <King3D color={s < 0 ? "#1552C8" : "#C9211B"} />
        </group>
      ))}
      {chip > 0.02 ? (
        <group position={[0, 0.5 + 0.04 * Math.sin(f / 7), 0.45]} rotation={[0, 0.3 * Math.sin(f / 12), 0]} scale={chip * popSpring(f, 30, OP.chi - 8)}>
          <NvChip s={0.17} at={OP.chi - 6} />
        </group>
      ) : null}
      {f >= PAY - 9 ? (
        <group position={[0, 0.03, 0.98]} scale={0.36}>
          <Coins3D stacks={[3, 5, 6, 4]} at={PAY - 9} stagger={0.8} symbol="€" spacing={1.3} />
        </group>
      ) : null}
      <Ripple at={CLASH} r={2.8} color={GOLD_L} />
      {f >= CLASH ? <Confetti3D at={CLASH} n={46} origin={[0, 1.2, 0.3]} colors={[GOLD, BLUE, RED, "#F4E9D0"]} seed="cl" power={0.9} /> : null}
      <Snow3D n={30} seed="op" box={[6, 5, 4]} />
      <Glow3D color={f >= CLASH ? RED : BLUE} size={5.2} position={[0, 1.4, -1.8]} opacity={0.42 + 0.4 * kc} />
    </World3D>
  );
};
const Opinion: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const cam = opCam(f);
  const near = lerp(f, CLASH - 8, CLASH, 0, 1);
  const who = (x: number, t: string, c: string, at: number) => (
    <div key={t} style={{ position: "absolute", left: projectCam([x, 0, 0.4], cam).x - 150, width: 300, top: 1128, display: "flex", justifyContent: "center", opacity: 1 - lerp(f, PAY - 6, PAY, 0, 1), scale: String(popSpring(f, 30, at)) }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, lineHeight: 1.15, color: "#fff", background: c, border: "3px solid rgba(255,255,255,0.75)", borderRadius: 999, padding: "5px 24px", whiteSpace: "nowrap", boxShadow: "0 8px 20px rgba(0,0,0,0.5)" }}>{t}</div>
    </div>
  );
  const sh = useShake(CLASH, 13, 17);
  const c = projectCam([0, 1.3, 0.1], opCam(CLASH));
  const m = projectCam([0, 0.3, 1], opCam(PAY));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="mesa" dur={dur} zoom={[1.42, 1.28]} base={[0, 200]} par={[26, -26]} dim={0.16} blur={3} tint={f >= CLASH ? RED : BLUE} />
      {vignette(0.74)}
      <OpWorld />
      {capShade(0.62)}
      <Embers n={20} seed="op" size={0.7} speed={0.9} opacity={0.6} palette={EMB} />
      <Shockwave at={CLASH} x={c.x} y={c.y} color={GOLD_L} max={980} width={30} />
      <Sparks at={CLASH} x={c.x} y={c.y} seed="cr" n={60} speed={38} colors={["#fff", GOLD_L, RED_L, BLUE_L]} />
      <WhiteFlash at={CLASH} peak={0.4} dur={7} />
      <Sparks at={PAY} x={m.x} y={m.y} seed="py" n={30} speed={24} colors={["#fff", GOLD_L]} />
      <Bar active={4} />
      <Note />
      <Pill at={OP.op - 3} size={42} bg={BLUE} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 210, rotate: "-2deg" }}>
        <svg width={38} height={36} viewBox="0 0 38 36">
          <path d="M 6 3 H 32 a 4 4 0 0 1 4 4 V 22 a 4 4 0 0 1 -4 4 H 18 L 9 34 V 26 H 6 a 4 4 0 0 1 -4 -4 V 7 a 4 4 0 0 1 4 -4 Z" fill="#fff" />
          <path d="M 9 11 H 29 M 9 18 H 23" stroke={BLUE} strokeWidth={3.4} strokeLinecap="round" />
        </svg>
        MI OPINIÓN
      </Pill>
      {who(-1.06 + 0.5 * near, "EE. UU.", "#1552C8", 5)}
      {who(1.06 - 0.5 * near, "CHINA", "#C9211B", 9)}
      <Title text="PROTEGER LOS CHIPS" at={OP.pro - 2} size={116} top={296} out={OP.per - 2} tone="blue" shine={OP.chi + 4} />
      <Title text="TIENE SENTIDO" at={OP.sen - 7} size={148} top={424} out={OP.per - 2} tone="white" shine={OP.sen + 4} />
      <Title text="LA GUERRA COMERCIAL" at={OP.gue - 3} size={109} top={296} tone="red" shine={OP.com + 3} />
      <Title text="LA PAGAMOS TODOS" at={OP.pag - 3} size={127} top={418} tone="gold" shine={OP.tod + 4} />
      {f >= PAY ? <Glint at={PAY + 3} /> : null}
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. CIERRE — la pregunta: con el SÍ el imán atrapa el móvil y el coche; con el NO los suelta
// =====================================================================
const CI = { cum: W("cierre", "cumplira"), chi: W("cierre", "china"), ame: W("cierre", "amenaza"), te: W("cierre", "te"), com: W("cierre", "comentarios") };
const TAPS = [CI.ame + 3, CI.ame + 17];
const ciCam = (f: number): Cam => orbit(keys(f, [0, 130], [-0.16, 0.14], SINE), keys(f, [0, 20, 130], [13.4, 12.6, 12]), 1.7, 956);
const CiWorld: React.FC = () => {
  const f = useCurrentFrame();
  const inn = 1 - lerp(f, -2, 10, 0, 1, Easing.out(Easing.cubic));
  const grab = (d: number) => {
    const t = TAPS[0] + d;
    if (f < TAPS[1]) return 0.86 - 1.6 * inn + lerp(f, t, t + 6, 0, 0.14, Easing.in(Easing.cubic));
    const pull = f >= CI.te ? 0.035 * Math.sin((f - CI.te) / 4 + d) : 0; // el imán sigue tirando
    return 1 - lerp(f, TAPS[1] + d, TAPS[1] + d + 9, 0, 0.14, Easing.out(Easing.cubic)) + pull;
  };
  const on = f < TAPS[0] ? 0.25 : f < TAPS[1] ? 1 : Math.max(1 - lerp(f, TAPS[1], TAPS[1] + 5, 0, 1), f >= CI.te ? 0.35 + 0.3 * Math.sin(f / 4) : 0);
  const j = kick(f, TAPS[0] + 6);
  return (
    <World3D {...ciCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.5} sun={[2, 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.24} size={12} color="#120606">
        {() => (
          <group position={[0.12, 0, 0]}>
            <MagnetSet a={grab(0)} b={grab(2)} on={on} jolt={j} />
          </group>
        )}
      </Reflect3D>
      <Snow3D n={30} seed="ci" box={[6, 5, 5]} />
      <Glow3D color={f >= TAPS[1] ? BLUE : RED} size={5} position={[-0.6, 1, -1.6]} opacity={0.45 + 0.3 * j} />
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
      <UhdPhoto dir={IMG} name="mina" dur={dur} zoom={[1.24, 1.1]} par={[24, -24]} dim={0.1} blur={1} tint={RED} />
      {vignette(0.72)}
      <CiWorld />
      {capShade(0.62)}
      <Embers n={18} seed="ci" size={0.7} speed={0.9} opacity={0.6} palette={EMB} />
      <Bar active={5} />
      <Note />
      <Title text="¿CUMPLIRÁ CHINA" at={1} size={140} top={210} tone="white" shine={CI.chi + 4} />
      <Title text="SU AMENAZA?" at={CI.ame - 5} size={160} top={362} tone="red" shine={CI.ame + 4} />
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
            <CommentBubble w={110} color={BLUE} />
          </div>
        );
      })}
      <Tag at={CI.te - 2} top={1128} size={80}>
        TE LEO EN COMENTARIOS
      </Tag>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1246, textAlign: "center", whiteSpace: "nowrap", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 22, lineHeight: 1.3, color: "#fff", opacity: lerp(f, 6, 16, 0, 0.85), textShadow: "0 2px 6px #000" }}>
        Fuentes: NBC News · Reuters · AP · Infobae · Nikkei Asia · AIE
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada 1080×1920; zona clave y 240-1680)
// =====================================================================
const ThumbWorld: React.FC = () => (
  <World3D {...orbit(-0.08, 9.4, 1.9, 1062, 0)} warm={WARM} cool={COOL} env={0.66} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.75}>
    <Reflect3D y={0} strength={0.26} size={12} color={FLOOR}>
      {(m) => (
        <>
          <group position={[-0.74, 0.02, -0.35]} rotation={[-0.05, 0.22, 0.04]} scale={0.76}>
            <Doc3D title={["LEY DE LOS", "CHIPS DE IA"]} accent="#1552C8" size={0.2} lines={5} />
            <group position={[0.78, 2.3, 0.1]} scale={0.27}>
              <Seal3D />
            </group>
            {!m ? (
              <group position={[0.02, 0.44, 0.12]} rotation={[0.55, 0, -0.5]} scale={0.8}>
                <Pen3D accent="#1552C8" />
              </group>
            ) : null}
          </group>
          <group position={[0.72, 0.62, 0.55]} rotation={[0, -0.2, 0.03]}>
            <NvChip s={0.26} />
          </group>
          <group position={[0.72, 1.78, 0.5]} rotation={[0, -0.2, 0.03]} scale={0.62}>
            <Magnet3D on={0.9} />
          </group>
        </>
      )}
    </Reflect3D>
    <Glow3D color={RED} size={5} position={[0.8, 1.5, -1.4]} opacity={0.62} />
    <Glow3D color={BLUE} size={4.6} position={[-1, 1, -1.4]} opacity={0.55} />
  </World3D>
);
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <UhdPhoto dir={IMG} name="mesa" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0} tint={BLUE} />
    {vignette(0.6)}
    <ThumbWorld />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,8,24,0) 54%, rgba(3,8,24,0.88) 65%, rgba(3,8,24,0.95) 100%)" }} />
    <div style={{ position: "absolute", left: 80, top: 244, display: "flex" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1096, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <MetalText text="TRUMP FIRMARÁ" size={160} top="#F2F9FF" mid={BLUE_L} bot="#1F7BFF" shineAt={-100} glow={BLUE} />
      <div style={{ marginTop: 4 }}>
        <MetalText text="CHINA AVISA" size={214} top="#FFF1EF" mid="#FF9C93" bot="#F0302B" shineAt={-100} glow={RED} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1574, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1.14, color: "#04173A", background: `linear-gradient(180deg, ${BLUE_XL}, ${BLUE_L} 55%, ${BLUE})`, padding: "0 30px 5px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${BLUE}aa`, whiteSpace: "nowrap" }}>LA LEY DE LOS CHIPS DE IA</div>
    </div>
    <AiImageNote top={1700} text="FONDO GENERADO CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: LemaScene, Enter: signIn, overlap: TEAR, sfx: null },
  { key: "cita", firstSeg: "cita", C: Cita, Enter: portalIn, overlap: TEAR, sfx: null },
  { key: "china", firstSeg: "china", C: China, Enter: magnetIn, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: scanIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: curtainIn, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: magnetIn2, overlap: TEAR, sfx: null },
];

const CUTS: [string, string, number][] = [
  ["lema", TRANS_SFX.sign, 0.5],
  ["cita", TRANS_SFX.portal, 0.5],
  ["china", TRANS_SFX.magnet, 0.5],
  ["util", TRANS_SFX.scan, 0.46],
  ["opinion", TRANS_SFX.curtain, 0.5],
  ["cierre", TRANS_SFX.magnet, 0.5],
];
export const SfxCues: React.FC = () => {
  const g = (id: string, f: number) => (id === "hook" ? 0 : sceneF(id)) + f;
  const cue = (id: string, f: number, src: string, volume: number) => <Sfx key={`${id}-${f}-${src}`} at={g(id, f)} src={src} volume={volume} />;
  return (
    <>
      {CUTS.map(([id, src, v]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={v} />
      ))}
      {/* los polos del imán chocan */}
      {cue("china", 3, "impact", 0.42)}
      {cue("cierre", 3, "impact", 0.4)}
      {cue("lema", 4, "shimmer", 0.3)}
      {/* gancho: la pluma, el candado y el imán */}
      {cue("hook", 0, "boom", 0.4)}
      {cue("hook", 1, "glitch", 0.28)}
      {cue("hook", HIT1 - 6, "whoosh_down", 0.3)}
      {cue("hook", HIT1, "stamp", 0.42)}
      {cue("hook", HK.fre - 7, "whoosh", 0.32)}
      {cue("hook", LOCK, "lock", 0.44)}
      {cue("hook", HK.pek - 5, "whoosh_down", 0.34)}
      {cue("hook", HIT2, "impact", 0.48)}
      {cue("hook", HIT2, "lock", 0.34)}
      {cue("hook", HK.res - 2, "boom", 0.3)}
      {/* lema */}
      {cue("lema", LM.menos - 1, "stamp", 0.44)}
      {cue("lema", LM.min, "ding", 0.26)}
      {/* cita */}
      {[2, 9].map((k) => cue("cita", k, "blip", 0.28))}
      {cue("cita", CT.noc - 1, "pop", 0.3)}
      {cue("cita", QT + 1, "whoosh", 0.3)}
      {cue("cita", QT + 68, "stamp", 0.42)}
      {cue("cita", WARN, "barrier", 0.42)}
      {cue("cita", WARN, "impact", 0.36)}
      {cue("cita", CT.per + 1, "whoosh_down", 0.26)}
      {cue("cita", SIGN, "slash", 0.4)}
      {cue("cita", SIGN + 1, "ding", 0.36)}
      {/* china */}
      {cue("china", CH.chi, "pop", 0.26)}
      {cue("china", SHUT - 6, "whoosh_down", 0.32)}
      {cue("china", SHUT, "lock", 0.5)}
      {cue("china", SHUT, "impact", 0.4)}
      {cue("china", GO + 1, "whoosh", 0.32)}
      {[8, 14, 20, 26].map((k) => cue("china", GO + k, "tick", 0.26))}
      {cue("china", SNAP1, "snap", 0.44)}
      {cue("china", SNAP2, "snap", 0.44)}
      {cue("china", SNAP2, "impact", 0.36)}
      {/* útil */}
      {cue("util", 2, "pop", 0.3)}
      {FLIPS.slice(0, 4).map((t) => cue("util", t, "tick", 0.36))}
      {cue("util", LAST, "stamp", 0.44)}
      {cue("util", LAST + 1, "shimmer", 0.3)}
      {cue("util", UP + 1, "whoosh", 0.32)}
      {cue("util", OK, "ding", 0.44)}
      {/* opinión */}
      {cue("opinion", OP.op - 2, "pop", 0.28)}
      {cue("opinion", OP.chi - 6, "shimmer", 0.3)}
      {cue("opinion", CLASH - 14, "riser", 0.2)}
      {cue("opinion", CLASH, "impact", 0.48)}
      {cue("opinion", CLASH, "boom", 0.34)}
      {cue("opinion", PAY, "cash", 0.4)}
      {/* cierre */}
      {cue("cierre", 13, "pop", 0.26)}
      {TAPS.map((t) => cue("cierre", t, "pop", 0.42))}
      {cue("cierre", TAPS[0] + 6, "snap", 0.4)}
      {cue("cierre", TAPS[1] + 3, "whoosh", 0.28)}
      {cue("cierre", CI.te - 2, "impact", 0.36)}
      {cue("cierre", CI.com, "pop", 0.4)}
    </>
  );
};
