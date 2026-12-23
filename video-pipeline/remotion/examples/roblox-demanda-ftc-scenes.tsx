/**
 * HISTORIA: «Estados Unidos demanda a Roblox: la acusa de engañar a los padres sobre la seguridad infantil» (VIDEOJUEGOS · 23 dic 2026).
 * - La FTC, Utah y Pensilvania presentaron la demanda el lunes 21 dic en un tribunal federal de Utah contra Roblox Corporation y su
 *   cofundador y CEO, David Baszucki; la FTC la anunció el martes 22 (voto 2-0). Falta la respuesta ante el tribunal y no hay sentencia.
 * - Según la demanda, Roblox decía que filtraba todos los chats, pero los creados por los desarrolladores de los juegos se saltan los
 *   filtros y el control parental. Siempre atribuido en voz y en pantalla («la acusa», «según la demanda»).
 * - Roblox lo rechaza: dice que las acusaciones no se sostienen y que ya exige verificar la edad para chatear.
 * - Útil (centro de ayuda de Roblox): la cuenta de padre o madre se vincula a la del menor y, en Configuración → Controles parentales,
 *   limita el tiempo, el gasto y los juegos.
 * - Opinión del canal, dicha como opinión: el control parental ayuda, pero lo mejor es jugar con ellos.
 * Fuentes: FTC, fiscalía de Utah, TechCrunch, The Hill, The Next Web, ABC7, Yahoo Finance (respuesta de Roblox), Roblox (ayuda).
 *
 * Estilo: «ciudad de ladrillos de juguete», en rosa. Kit 3D nuevo: blocks3d.tsx (ladrillos, muro, muñecos genéricos, mazo, escudo de dos
 * caras, chats, cadena y arco de verificación) y corte nuevo «bricks» en transitions.tsx. Logo real de Roblox en 3D
 * (node src/tools/logos.mjs roblox). Fotos UHD generadas con IA en local (./img.sh). Música a medida: tts/score.py.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { CommentBubble } from "./art";
import { AgeGate3D, BlockBuddy3D, Brick3D, BrickBurst3D, BrickWall3D, Chat3D, Gavel3D, GavelBlock3D, Link3D, Shield3D, TOY } from "./blocks3d";
import { useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, TEAR, WhiteFlash } from "./fx";
import { Doc3D } from "./gov3d";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, msToF, popSpring, seg, wordF } from "./lib";
import { Coins3D, Gamepad3D, Glow3D, Padlock3D, V3 } from "./models3d";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { Cam, projectCam, Reflect3D, Text3D, World3D } from "./print3d";
import { BrandLogo3D, Confetti3D, Pedestal3D, RingTimer3D } from "./props3d";
import { makeEnter, PixelBurst, PORTAL, TRANS_SFX } from "./transitions";

const IMG = "2026-12-23-videojuegos"; // ./img.sh stories/2026-12-23-videojuegos (ciudad, cuarto, tribunal, salon)
const PI = Math.PI;

// ---------- colores ----------
const PINK = "#FF2E88";
const PINK_L = "#FF8FC2";
const PINK_XL = "#FFE3F0";
const BLUE = "#2FA8FF";
const RED = "#FF3B30";
const RED_L = "#FFB0A8";
const YES = "#2ECC71";
const GOLD = "#F7B733";
const GOLD_L = "#FFE08A";
const NIGHT = "#0C0512";
const LOGO_W = "#CDD3E2"; // con las luces queda blanco, sin quemarse
const WARM = "#FFB3D1";
const COOL = "#7CC4FF";
const BODY = "#8B7F96"; // peanas
const EMB: [string, string, string] = ["#FFF0F7", "#FF9ACB", "#FF2E88"];

// ---------- tiempos (fotogramas dentro de cada escena) ----------
const st = (id: string) => (id === "hook" ? 0 : seg(id).startMs - 160);
const W = (id: string, q: string, n = 0) => wordF(id, q, st(id), n);
const len = (a: string, b: string) => msToF(st(b)) - msToF(st(a));

const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={5} label="VIDEOJUEGOS" date="23 DIC" />;

// ---------- transiciones ----------
const Open = makeEnter("pixel", 1, PINK, PINK_L, -3);
const bricksIn = makeEnter("bricks", 1, PINK, PINK_L);
const bricksBack = makeEnter("bricks", -1, PINK, PINK_L);
const portalIn = makeEnter("portal", 1, PINK, PINK_L);
const scanIn = makeEnter("scan", 1, BLUE, "#CFEBFF");
const pixelIn = makeEnter("pixel", -1, PINK, PINK_L);
const curtainIn = makeEnter("curtain", 1, "#8E0F4D", PINK_L);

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
  bg = "rgba(24,6,18,0.92)",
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
type Tone = "pink" | "gold" | "red" | "white" | "green";
const TONES: Record<Tone, [string, string, string, string]> = {
  pink: ["#FFF5FA", "#FF9ACB", "#FF2E88", PINK],
  gold: ["#FFFBEA", GOLD_L, "#E08A1E", GOLD],
  red: ["#FFF1EF", "#FF9C93", "#F0302B", RED],
  white: ["#FFFFFF", "#FDEEF6", "#DDB2C9", "rgba(255,46,136,0.75)"],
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
const Check: React.FC<{ size: number; color?: string }> = ({ size, color = YES }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <circle cx={20} cy={20} r={18} fill={color} />
    <path d="M 11 21 L 18 28 L 30 13" fill="none" stroke="#fff" strokeWidth={5.4} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Gavel2D: React.FC<{ size: number; color?: string }> = ({ size, color = PINK_L }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <g transform="rotate(-42 20 20)" fill={color}>
      <rect x={13} y={5} width={14} height={13} rx={2} />
      <rect x={9.5} y={3.5} width={4} height={16} rx={1.6} />
      <rect x={26.5} y={3.5} width={4} height={16} rx={1.6} />
      <rect x={17.6} y={17} width={4.8} height={20} rx={2.2} />
    </g>
    <rect x={21} y={34} width={17} height={4} rx={2} fill={color} />
  </svg>
);
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <svg width={150} height={170} viewBox="0 0 150 170" style={{ position: "absolute", left: x - 52, top: y - 12, opacity, scale: String(down ? 0.86 : 1), transformOrigin: "52px 12px", filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.6))" }}>
    <path d="M 40 20 a 13 13 0 0 1 26 0 V 74 l 6 -1 a 12 12 0 0 1 14 9 l 5 0 a 12 12 0 0 1 13 9 l 4 0 a 12 12 0 0 1 12 13 l -2 26 a 34 34 0 0 1 -34 32 H 68 a 34 34 0 0 1 -28 -15 L 14 108 a 12 12 0 0 1 18 -16 l 8 8 Z" fill="#fff" stroke="#1d0a18" strokeWidth={7} strokeLinejoin="round" />
  </svg>
);
const Note: React.FC<{ top?: number }> = ({ top = 160 }) => <AiImageNote top={top} align="right" text="FONDO GENERADO CON IA" />;
const vignette = (k = 0.7) => <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(14,4,16,${k}) 0%, rgba(14,4,16,0) 26%, rgba(14,4,16,0) 60%, rgba(14,4,16,${k * 1.1}) 78%, rgba(14,4,16,${k * 1.15}) 100%)` }} />;
/** Sombra desde los subtítulos (y 1290) hasta abajo: se pone encima del mundo 3D para apagar los reflejos del suelo. */
const capShade = (k = 0.5) => <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(10,3,12,0) 62.5%, rgba(10,3,12,${k}) 68%, rgba(10,3,12,${k}) 78%, rgba(10,3,12,${k * 1.2}) 100%)` }} />;
/** Cinta de texto con fondo (dato corto). */
const Tag: React.FC<{ at: number; top: number; children: React.ReactNode; bg?: string; color?: string; size?: number; rot?: number }> = ({ at, top, children, bg = `linear-gradient(180deg, ${GOLD_L}, ${GOLD})`, color = "#1d0a18", size = 60, rot = -2 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>
    <Slam at={at} from={2.2} dur={5} rotate={-6}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT_HEAD, fontSize: size, lineHeight: 1.16, color, background: bg, padding: "0 30px 4px", borderRadius: 14, rotate: `${rot}deg`, boxShadow: `0 10px 0 ${C.ink}, 0 0 46px rgba(0,0,0,0.5)`, whiteSpace: "nowrap" }}>{children}</div>
    </Slam>
  </div>
);

// ---------- ladrillos que flotan al fondo (profundidad) ----------
const FLOAT: [number, number, number, string, number][] = [
  [-1.75, 2.35, -2.4, TOY[1], 0.5],
  [1.85, 2.7, -2.8, TOY[2], 0.55],
  [-2.2, 1.1, -3.2, TOY[5], 0.6],
  [2.3, 1.25, -2.2, TOY[0], 0.46],
  [-1.15, 3.2, -3.6, TOY[3], 0.5],
  [0.9, 3.35, -3.8, TOY[0], 0.55],
];
const Floaters: React.FC<{ x?: number }> = ({ x = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {FLOAT.map(([px, py, pz, c, s], i) => (
        <group key={i} position={[x + px, py + 0.12 * Math.sin(f / 14 + i * 1.7), pz]} rotation={[f / 40 + i, f / 33 + i * 2, 0.3 * i]} scale={s}>
          <Brick3D w={0.9} h={0.34} d={0.46} color={c} />
        </group>
      ))}
    </>
  );
};
const Pad: React.FC<{ s?: number; press?: number[]; color?: string }> = ({ s = 0.12, press = [], color = "#F4F6FB" }) => (
  <group scale={s} rotation={[-0.75, 0, 0]}>
    <Gamepad3D at={-30} color={color} accent={PINK} press={press} />
  </group>
);

// =====================================================================
// 1. GANCHO — el mazo cae dos veces junto al logo de Roblox; la cámara pasa a un escudo de «seguro» que, al girar, es una pregunta
// =====================================================================
const HK = { dem: W("hook", "demanda"), rob: W("hook", "roblox"), acu: W("hook", "acusa"), eng: W("hook", "engañar"), pad: W("hook", "padres"), seg: W("hook", "seguridad"), end: len("hook", "lema") };
const HIT1 = HK.dem + 3;
const HIT2 = HK.rob + 1;
const X2 = 7; // segunda parada de la cámara
const PAN = HK.acu - 8;
const FLIP = HK.eng;
const swing = (f: number) => {
  if (f < HIT1 - 6) return lerp(f, 0, HIT1 - 6, 0.92, 1.3, Easing.inOut(Easing.quad));
  if (f < HIT1) return lerp(f, HIT1 - 6, HIT1, 1.3, 0, Easing.in(Easing.cubic));
  if (f < HIT2 - 5) return lerp(f, HIT1 + 1, HIT1 + 8, 0, 0.9, Easing.out(Easing.cubic));
  if (f < HIT2) return lerp(f, HIT2 - 5, HIT2, 0.9, 0, Easing.in(Easing.cubic));
  return bounce(f, HIT2, 0.2, 5, 2.4);
};
const hookCam = (f: number): Cam => {
  const a = keys(f, [-10, HIT1, HIT2, PAN, HK.acu + 6, HK.end + 10], [-0.24, 0.02, 0.15, 0.1, -0.16, 0.13], SINE);
  const d = keys(f, [0, HIT1 + 3, HIT2 + 3, PAN, HK.acu + 6, HK.end], [11.6, 10.5, 9.9, 10.3, 11.5, 10.5]);
  return orbit(a, d, 2.2, 1180, keys(f, [PAN, HK.acu + 4], [0, X2], SWEEP));
};
const HookWorld: React.FC = () => {
  const f = useCurrentFrame();
  const left = f < HK.acu + 5;
  const right = f >= PAN;
  const k1 = f >= HIT1 ? Math.exp(-(f - HIT1) / 6) : 0;
  const k2 = f >= HIT2 ? Math.exp(-(f - HIT2) / 7) : 0;
  const flip = interpolate(f, [FLIP - 2, FLIP + 9], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 1.45, 0.5, 1) });
  const bad = f >= FLIP + 3;
  const look = lerp(f, FLIP + 4, FLIP + 11, 0, 1, Easing.inOut(Easing.quad));
  const gold = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#FFC93C", roughness: 0.3, clearcoat: 1, emissive: "#B97A00", emissiveIntensity: 0.6 }), []);
  return (
    <World3D {...hookCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.5} sun={[2.5, 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.16} size={26} color="#08040c">
        {(m) => (
          <>
            {left ? (
              <>
                <group
                  position={[-0.3, 1.36 + 0.05 * Math.sin(f / 9) + bounce(f, HIT1, 0.36, 7, 3), -0.5]}
                  rotation={[0, 0.3 * Math.sin(f / 16 + 0.6), 0.14 * k1 * Math.sin((f - HIT1) / 2) - (f >= HIT2 ? 0.2 * (1 - k2 * Math.cos((f - HIT2) / 2.2)) : 0)]}
                >
                  <BrandLogo3D slug="roblox" size={1.7} depth={0.44} color={LOGO_W} metal={0.12} rough={0.3} />
                </group>
                <group position={[0.62, 0, 1]} scale={0.88}>
                  <GavelBlock3D />
                </group>
                <group position={[0.62 + 2 * 0.88, 0.77 * 0.88, 1]} rotation={[0, PI, 0]} scale={0.88}>
                  <group rotation={[0, 0, swing(f)]}>
                    <Gavel3D />
                  </group>
                </group>
                <BrickBurst3D at={HIT1} n={42} origin={[0.45, 0.35, 0.9]} seed="h1" />
                <BrickBurst3D at={HIT2} n={40} origin={[0.2, 0.35, 0.8]} seed="h2" power={1.18} />
              </>
            ) : null}
            {right ? (
              <>
                <group position={[X2, 1.36 + 0.04 * Math.sin(f / 10), -0.6]} rotation={[0, PI * flip + 0.14 * Math.sin(f / 15), 0]} scale={0.72 * (1 + 0.12 * (bad ? Math.exp(-(f - FLIP - 3) / 5) : 0))}>
                  <Shield3D />
                </group>
                <group position={[X2 - 1.06, bounce(f, HK.pad, 0.22), 0.3]} rotation={[0, 0.25, 0]} scale={0.6}>
                  <BlockBuddy3D shirt={TOY[1]} pants="#2B3558" hair="#2A1A12" head={[-0.12 * look, 1.05 * look, 0]} armL={[-0.2 - 2.2 * look, 0.12 + 0.2 * look]} armR={[-0.2, 0.12]} />
                </group>
                <group position={[X2 + 1.06, bounce(f, HK.pad + 3, 0.22), 0.3]} rotation={[0, -0.25, 0]} scale={0.58}>
                  <BlockBuddy3D shirt={TOY[2]} pants="#5B3A7A" hair="#7A3B1C" skin="#F2B98A" head={[-0.12 * look, -1.05 * look, 0]} armL={[-0.2, 0.12]} armR={[-0.2 - 2.2 * look, 0.12 + 0.2 * look]} />
                </group>
                <group position={[X2, bounce(f, HK.seg, 0.2), 1]} scale={0.42}>
                  <BlockBuddy3D shirt={TOY[0]} pants="#1F6F8B" cap="#8B5CF6" head={[0, 0.3 * Math.sin(f / 9), 0]} armL={[-1.15, -0.22]} armR={[-1.15, -0.22]} hold={<Pad press={[PAN + 6, PAN + 16, PAN + 27, PAN + 40, PAN + 55, PAN + 70, PAN + 85]} />} />
                </group>
                {!m ? (
                  <>
                    <Text3D text="?" at={HK.pad - 2} material={gold} size={0.46} depth={0.12} bevel={0.016} position={[X2 - 1.06, 1.56, 0.3]} rotation={[0, 0.3 * Math.sin(f / 7), 0]} />
                    <Text3D text="?" at={HK.pad + 2} material={gold} size={0.46} depth={0.12} bevel={0.016} position={[X2 + 1.06, 1.52, 0.3]} rotation={[0, 0.3 * Math.sin(f / 7 + 1), 0]} />
                  </>
                ) : null}
              </>
            ) : null}
          </>
        )}
      </Reflect3D>
      {left ? <Floaters /> : null}
      {right ? <Floaters x={X2} /> : null}
      {left ? <Glow3D color={PINK} size={5.4} position={[-0.2, 1.4, -1.6]} opacity={0.5 + 0.35 * (k1 + k2)} /> : null}
      {right ? <Glow3D color={bad ? RED : YES} size={4.6} position={[X2, 1.45, -1.4]} opacity={0.5} /> : null}
      {right ? <pointLight position={[X2, 1.7, 1.6]} color={bad ? RED : YES} intensity={bad ? 5 : 2.4} distance={4.5} /> : null}
    </World3D>
  );
};
const Hook: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(HIT1, 12, 14);
  const b = useShake(HIT2, 15, 18);
  const c = useShake(FLIP + 3, 9, 14);
  const h1 = projectCam([0.62, 0.3, 1.2], hookCam(HIT1));
  const h2 = projectCam([0.62, 0.3, 1.2], hookCam(HIT2));
  const lg = projectCam([-0.3, 1.3, -0.4], hookCam(HIT2));
  const sh = projectCam([X2, 1.45, -0.4], hookCam(FLIP + 3));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x + c.x}px ${a.y + b.y + c.y}px` }}>
      <Open>
        <AbsoluteFill style={{ background: NIGHT }}>
          <UhdPhoto dir={IMG} name="ciudad" dur={dur} zoom={[1.08, 1.3]} par={[-28, 30]} pan={[f >= PAN ? -40 : 0, 0]} dim={0.08} tint={PINK} />
          {vignette(0.66)}
          <SpeedLines cx={540} cy={760} opacity={f < HIT1 ? 0.45 : lerp(f, HIT1, HIT1 + 5, 0.45, 0)} />
          <HookWorld />
          {capShade(0.6)}
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, transparent 42%, #ff1408 138%)", opacity: f >= FLIP + 3 ? 0.36 : 0, mixBlendMode: "screen" }} />
        </AbsoluteFill>
      </Open>
      <Shockwave at={HIT1} x={h1.x} y={h1.y} color={PINK_L} max={760} width={26} />
      <Sparks at={HIT1} x={h1.x} y={h1.y} seed="m1" n={44} speed={32} colors={["#fff", GOLD_L, PINK]} />
      <WhiteFlash at={HIT1} peak={0.42} dur={6} />
      <Shockwave at={HIT2} x={h2.x} y={h2.y} color={GOLD_L} max={980} width={32} />
      <Sparks at={HIT2} x={h2.x} y={h2.y} seed="m2" n={56} speed={38} colors={["#fff", GOLD_L, PINK_L]} />
      <PixelBurst at={HIT2} x={lg.x} y={lg.y} seed="px" n={34} size={24} colors={["#fff", PINK, BLUE, "#FFC93C"]} />
      <WhiteFlash at={HIT2} peak={0.52} dur={7} />
      <Shockwave at={FLIP + 3} x={sh.x} y={sh.y} color={RED_L} max={760} width={26} />
      <Sparks at={FLIP + 3} x={sh.x} y={sh.y} seed="fl" n={40} speed={30} colors={["#fff", RED_L, RED]} />
      <WhiteFlash at={FLIP + 3} peak={0.3} dur={6} />
      <HookBadge label="ÚLTIMA HORA" date="23 DIC 2026" />
      <Note top={184} />
      <Title text="EE. UU. DEMANDA" at={-6} size={146} top={222} out={PAN} tone="white" shine={4} />
      <Title text="A ROBLOX" at={HK.rob - 2} size={196} top={356} out={PAN} tone="pink" shine={HIT2 + 5} />
      <Pill at={HIT1 + 5} size={40} style={{ position: "absolute", left: 0, right: 0, top: 1200, ...(f >= PAN ? { opacity: 0 } : {}) }}>
        <Gavel2D size={44} /> FTC · UTAH · PENSILVANIA
      </Pill>
      <Title text="LA ACUSA DE ENGAÑAR" at={HK.acu - 1} size={112} top={226} tone="white" shine={HK.eng + 4} />
      <Title text="A LOS PADRES" at={HK.pad - 3} size={164} top={336} tone="red" shine={HK.pad + 8} />
      <Pill at={HK.seg - 5} size={42} border={RED_L} glow={RED} style={{ position: "absolute", left: 0, right: 0, top: 1200 }}>
        SOBRE LA SEGURIDAD INFANTIL
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — cronómetro de neón con las piezas del vídeo en órbita
// =====================================================================
const LM = { menos: W("lema", "menos"), min: W("lema", "minuto"), dur: len("lema", "chats") };
const RS = PORTAL.r; // 1 unidad = radio del aro
const LCAM_D = 1920 / (2 * RS * Math.tan((17 * PI) / 180));
const LCAM: Cam = { cam: [0, 0, LCAM_D], look: [0, 0, 0], fov: 34 };
const LYC = (960 - PORTAL.y) / RS;
const LemaWorld: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [-4, LM.dur - 4], [0, 1], { ...clamp, easing: Easing.bezier(0.4, 0, 0.5, 1) });
  const pale = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#EBD3DF", roughness: 0.5, clearcoat: 0.2, envMapIntensity: 0.5 }), []);
  const pink = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#FF3E92", roughness: 0.28, clearcoat: 1, emissive: "#B8125C", emissiveIntensity: 0.6 }), []);
  const items: React.ReactNode[] = [
    <group key="g" scale={0.27} position={[-0.22, 0.1, 0]} rotation={[0, Math.sin(f / 9) * 0.4, -0.5 + 0.35 * Math.sin(f / 3.4)]}>
      <Gavel3D />
    </group>,
    <group key="c" scale={0.33} rotation={[0, Math.sin(f / 8) * 0.5, 0.06]}>
      <Chat3D color="#FF4B5C" dots="#ffffff" glow={0.2} />
    </group>,
    <group key="s" scale={0.24} rotation={[0, f / 7, 0]}>
      <Shield3D />
    </group>,
    <group key="b" scale={0.29} position={[0, -0.28, 0]} rotation={[0, Math.sin(f / 9) * 0.5, 0]}>
      <BlockBuddy3D shirt={TOY[1]} cap="#FFC93C" armL={[-2.6, 0.2]} armR={[-2.6 + 0.4 * Math.sin(f / 2.5), 0.2]} />
    </group>,
    <group key="l" scale={0.38} rotation={[0, Math.sin(f / 7) * 0.7, -0.05]}>
      <BrandLogo3D slug="roblox" size={1.05} depth={0.26} color={LOGO_W} metal={0.12} rough={0.3} />
    </group>,
  ];
  const pulse = 1 + 0.06 * Math.exp(-Math.max(0, f - LM.menos) / 5) * (f >= LM.menos ? 1 : 0);
  return (
    <World3D {...LCAM} warm="#FFD6E8" cool={COOL} env={0.65} sunK={1.2} bloom={0.8}>
      <group position={[0, LYC, 0]} scale={pulse}>
        <RingTimer3D p={p} r={1} color={PINK} light={PINK_L} />
        <Text3D text="<1" at={-2} stagger={2} mode="flip" material={pink} size={0.7} depth={0.18} bevel={0.024} position={[0, 0.17, 0.05]} rotation={[0, Math.sin(f / 15) * 0.22, 0]} />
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
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 60% at 50% ${PORTAL.y}px, #7a1047 0%, #2c0a26 52%, #0b0410 100%)` }}>
      <SpeedLines cx={PORTAL.x} cy={PORTAL.y} opacity={0.75} />
      <Embers n={30} seed="lm" size={0.9} speed={2.4} palette={EMB} />
      <LemaWorld />
      <Shockwave at={LM.menos} x={PORTAL.x} y={PORTAL.y} color={PINK_L} max={760} width={26} />
      <PixelBurst at={LM.menos} x={540} y={1150} seed="lm2" n={30} size={22} colors={["#fff", PINK_L, PINK, "#FFC93C"]} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1004, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1.1, color: "#fff", textShadow: `0 5px 0 ${C.ink}`, scale: String(popSpring(f, 30, 1)) }}>TE LO CUENTO EN</div>
        <Slam at={LM.menos - 3} from={2.2} dur={6}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 116, lineHeight: 1.16, color: "#2a0618", background: `linear-gradient(180deg, ${PINK_XL}, ${PINK_L} 55%, ${PINK})`, padding: "0 34px 6px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${PINK}`, whiteSpace: "nowrap" }}>MENOS DE 1 MINUTO</div>
        </Slam>
      </div>
      <WhiteFlash at={dur - 1} peak={0.25} dur={5} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. LOS CHATS — el muro del filtro para a los chats blancos; los rojos lo saltan, y después saltan también el candado
// =====================================================================
const CH = { hay: W("chats", "hay"), cha: W("chats", "chats"), sal: W("chats", "saltan"), fil: W("chats", "filtros"), con: W("chats", "control"), par: W("chats", "parental"), dur: len("chats", "respuesta") };
const CARD = 84; // la ficha gta-fx dura 2,8 s
const chCam = (f: number): Cam =>
  orbit(keys(f, [0, CH.sal, CH.dur], [-0.16, 0.02, 0.16], SINE), keys(f, [0, CH.sal, CARD - 6, CARD + 8, CH.dur], [12, 11.4, 11.2, 9.9, 9.4]), 2.1, keys(f, [CARD - 6, CARD + 8], [802, 1140]));
const STOPS = [25, 37, 49]; // choques de los chats blancos
const JUMPS: { at: number; T: number; to: V3; hi: number }[] = [
  { at: CH.sal, T: 14, to: [0.94, 0.4, -1.1], hi: 1.5 },
  { at: CH.fil, T: 14, to: [1.14, 0.4, -0.1], hi: 1.5 },
  { at: CH.con + 3, T: 15, to: [1.0, 0.4, 0.95], hi: 2 },
];
const WALL_R = -0.8; // el muro se ve de lado: a la izquierda chocan los chats, a la derecha caen los que lo saltan
const ChWorld: React.FC = () => {
  const f = useCurrentFrame();
  const build = lerp(f, 2, 24, 0, 1, Easing.linear);
  const ink = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#26061A", roughness: 0.5, clearcoat: 0.5, envMapIntensity: 0.3 }), []);
  const pale = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#D9C6D0", roughness: 0.6, envMapIntensity: 0.4 }), []);
  const lock = lerp(f, CH.con - 7, CH.con, 0, 1, Easing.in(Easing.quad));
  const hit = STOPS.reduce((k, t) => k + (f >= t ? Math.exp(-(f - t) / 3) : 0), 0);
  return (
    <World3D {...chCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.45} sun={[-2, 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.15} size={18} color="#08040c">
        {() => (
          <>
            <group position={[0.05 + 0.03 * hit, 0, 0]} rotation={[0, WALL_R, -0.015 * hit]}>
              <BrickWall3D w={2.1} h={1.25} d={0.42} cols={4} rows={5} build={build} colors={["#F0247C", "#FF4C9A", "#D91C6A"]} />
              {f >= 17 ? (
                <mesh position={[0, 0.62, 0.225]} material={ink} scale={[popSpring(f, 30, 17), 1, 1]}>
                  <boxGeometry args={[1.84, 0.78, 0.04]} />
                </mesh>
              ) : null}
              <Text3D text="FILTRO" at={19} stagger={1} material={pale} size={0.6} depth={0.025} bevel={0.006} position={[0, 0.62, 0.262]} />
              {f >= CH.con - 7 ? (
                <group position={[0, 1.6 + (1 - lock) * 2.4 + bounce(f, CH.con, 0.1, 5, 2.4), 0.02]} rotation={[0, 0.12 * Math.sin(f / 8), 0]} scale={0.2}>
                  <Padlock3D at={-60} color="#F7B733" accent={GOLD} />
                </group>
              ) : null}
            </group>
            {STOPS.map((t, i) => {
              if (f < t - 15 || f > t + 17) return null;
              const y = 0.5 + 0.16 * i;
              const inn = lerp(f, t - 15, t, -3.4, -0.62, Easing.in(Easing.quad));
              const g = Math.max(0, f - t);
              const x = f < t ? inn : -0.62 - 0.075 * g;
              const yy = f < t ? y + 0.05 * Math.sin(f / 2) : Math.max(0.26, y + 0.05 * g - 0.0125 * g * g);
              const sq = f < t ? 1 : 1 - 0.34 * Math.exp(-g / 2.5);
              return (
                <group key={t} position={[x, yy, 0.3 + 0.12 * i]} rotation={[0, 0.15, f < t ? 0 : 0.09 * g]} scale={[0.42 * sq, 0.42, 0.42].map((v) => v * lerp(f, t + 10, t + 17, 1, 0.001)) as V3}>
                  <Chat3D color={f < t ? "#F4F6FB" : "#B9B4C6"} dots={f < t ? BLUE : "#6d6780"} />
                </group>
              );
            })}
            {JUMPS.map((j, i) => {
              const t0 = j.at - 15;
              if (f < t0) return null;
              const from: V3 = [-1.05, 0.4, 0.35 + 0.1 * i];
              const g = f - j.at;
              const p = Math.max(0, Math.min(1, g / j.T));
              let pos: V3;
              if (g < 0) pos = [lerp(f, t0, j.at - 3, -3.6, from[0], Easing.out(Easing.quad)), from[1] + 0.22 * Math.abs(Math.sin((f - t0) / 2.6)) * (g < -3 ? 1 : 0), from[2]];
              else pos = [from[0] + (j.to[0] - from[0]) * p, from[1] + 4 * j.hi * p * (1 - p) * 0.92 + (j.to[1] - from[1]) * p, from[2] + (j.to[2] - from[2]) * p];
              if (g >= j.T) pos = [j.to[0], j.to[1] + bounce(f, j.at + j.T, 0.26, 10, 3) + 0.03 * Math.sin(f / 5 + i), j.to[2]];
              const crouch = g >= -3 && g < 0 ? 0.72 : g >= j.T && g < j.T + 3 ? 0.8 : 1;
              return (
                <group key={i} position={pos} rotation={[0, 0.1 * Math.sin(f / 6 + i), g >= 0 && g < j.T ? -0.5 + p : 0]} scale={[0.46 / Math.sqrt(crouch), 0.46 * crouch, 0.46]}>
                  <Chat3D color="#FF3B4E" dots="#ffffff" glow={0.35} />
                </group>
              );
            })}
          </>
        )}
      </Reflect3D>
      <Glow3D color={PINK} size={5} position={[0, 0.9, -1.6]} opacity={0.45} />
      {f >= CH.sal + 8 ? <pointLight position={[1.2, 1.4, 1.8]} color={RED} intensity={4.5} distance={4} /> : null}
    </World3D>
  );
};
const Chats: React.FC<SceneProps> = ({ dur }) => {
  const sh = useShake(CH.con, 7, 10);
  const over = (j: (typeof JUMPS)[number]) => projectCam([0.05, 1.5 + (j.hi > 1.8 ? 0.6 : 0), 0.3], chCam(j.at + 7));
  const land = (j: (typeof JUMPS)[number]) => projectCam([j.to[0], 0.2, j.to[2]], chCam(j.at + j.T));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="cuarto" dur={dur} zoom={[1.08, 1.26]} par={[-26, 28]} dim={0.05} blur={2} tint={PINK} />
      {vignette(0.7)}
      <ChWorld />
      {capShade(0.62)}
      {STOPS.map((t, i) => {
        const p = projectCam([-0.3, 0.55 + 0.16 * i, 0.4], chCam(t));
        return <PixelBurst key={t} at={t} x={p.x} y={p.y} seed={`st${i}`} n={12} size={14} speed={16} dur={14} colors={["#fff", "#CFEBFF", BLUE]} />;
      })}
      {JUMPS.map((j, i) => (
        <React.Fragment key={i}>
          <Sparks at={j.at + 7} x={over(j).x} y={over(j).y} seed={`ov${i}`} n={18} speed={18} dur={14} colors={["#fff", RED_L, RED]} />
          <Shockwave at={j.at + j.T} x={land(j).x} y={land(j).y} color={RED_L} max={320} width={16} />
        </React.Fragment>
      ))}
      <Bar active={1} />
      <Note />
      <Title text="SEGÚN LA DEMANDA" at={2} size={126} top={222} out={CH.cha - 3} tone="white" shine={14} />
      <Title text="CHATS QUE SE SALTAN" at={CH.cha - 1} size={110} top={214} tone="white" shine={CH.sal + 2} />
      <Title text="LOS FILTROS" at={CH.fil - 3} size={150} top={318} out={CH.con - 4} tone="red" shine={CH.fil + 6} />
      <Title text="EL CONTROL PARENTAL" at={CH.con - 1} size={114} top={324} tone="red" shine={CH.par + 4} />
      <GtaFx name="vj23-sello" from={1} durationInFrames={CARD - 3} style={{ translate: "36px -112px", scale: "0.8", transformOrigin: "504px 1372px" }} />
      <Pill at={CARD + 1} size={42} border={RED_L} glow={RED} style={{ position: "absolute", left: 0, right: 0, top: 1200 }}>
        <Gavel2D size={44} color={RED_L} /> SEGÚN LA DEMANDA
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LA RESPUESTA — el logo aparta la demanda; después, un arco de ladrillos comprueba la edad antes de dejar chatear
// =====================================================================
const RE = { rob: W("respuesta", "roblox"), rec: W("respuesta", "rechaza"), dic: W("respuesta", "dice"), ya: W("respuesta", "ya"), ver: W("respuesta", "verifica"), eda: W("respuesta", "edad"), cha: W("respuesta", "chatear"), dur: len("respuesta", "util") };
const RP = RE.dic - 6;
const OKAY = RE.eda + 3;
const reCam = (f: number): Cam =>
  orbit(keys(f, [0, RP, RP + 12, RE.dur], [0.2, -0.08, -0.2, 0.13], SINE), keys(f, [0, RE.rec + 3, RP, RP + 12, RE.dur], [11.4, 10.3, 10.6, 11.2, 9.9]), 2, 1176, keys(f, [RP, RP + 12], [0, X2], SWEEP));
const ReWorld: React.FC = () => {
  const f = useCurrentFrame();
  const come = lerp(f, 1, 15, 0, 1, Easing.out(Easing.cubic));
  const push = f >= RE.rec - 3 ? (f < RE.rec + 1 ? lerp(f, RE.rec - 3, RE.rec + 1, 0, 1, Easing.in(Easing.quad)) : Math.exp(-(f - RE.rec - 1) / 5)) : 0;
  const back = f < RE.rec - 3 ? lerp(f, RE.rec - 9, RE.rec - 3, 0, 1) : Math.max(0, 1 - (f - RE.rec + 3) / 3);
  const fly = lerp(f, RE.rec + 1, RE.rec + 15, 0, 1, Easing.out(Easing.quad));
  const walk = lerp(f, RP + 2, RE.ya, 0, 1, Easing.inOut(Easing.quad));
  const go = lerp(f, OKAY + 3, RE.cha + 3, 0, 1, Easing.inOut(Easing.quad));
  const moving = (f > RP + 2 && f < RE.ya) || (f > OKAY + 3 && f < RE.cha + 3);
  const leg = moving ? 0.6 * Math.sin(f / 1.9) : 0;
  const scan = lerp(f, RE.ver - 3, OKAY - 1, 0, 1, Easing.inOut(Easing.quad));
  const ok = lerp(f, OKAY, OKAY + 4, 0, 1);
  return (
    <World3D {...reCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.45} sun={[2.5, 6, 6]} bloom={0.75}>
      <Reflect3D y={0} strength={0.15} size={26} color="#08040c">
        {() => (
          <>
            {f < RP + 11 ? (
              <>
                <group position={[-0.55, 0, 0]}>
                  <Pedestal3D h={0.36} r={0.72} color={PINK} body={BODY} />
                </group>
                <group position={[-0.55 - 0.16 * back + 0.52 * push, 1.24 + 0.03 * Math.sin(f / 9), 0]} rotation={[0, 0.2 + 0.2 * Math.sin(f / 18), 0.14 * back - 0.3 * push]}>
                  <BrandLogo3D slug="roblox" size={1.42} depth={0.38} color={LOGO_W} metal={0.12} rough={0.3} />
                </group>
                <group position={[3.2 - 2.24 * come + 2.6 * fly, 0.46 + 2.1 * fly - 0.6 * fly * fly, 0.32 + 0.9 * fly]} rotation={[0.3 * fly, -0.3 - 1.4 * fly, 0.08 - 1.9 * fly]} scale={0.5}>
                  <Doc3D title={["DEMANDA"]} accent="#D61F6B" size={0.36} lines={5} mark={0} />
                </group>
              </>
            ) : null}
            {f >= RP ? (
              <group position={[X2, 0, 0]}>
                <group scale={0.63}>
                  <AgeGate3D scan={scan} ok={ok} color="#39B6FF" />
                </group>
                <group position={[0, moving ? 0.05 * Math.abs(Math.sin(f / 1.9)) : bounce(f, OKAY, 0.14, 8, 2.6), -3 + 3.1 * walk + 0.95 * go]} scale={0.62}>
                  <BlockBuddy3D shirt={TOY[2]} pants="#2B3558" cap="#FF2E88" legs={leg} armL={[-leg, 0.08]} armR={ok > 0.5 ? [-2.7 + 0.35 * Math.sin(f / 2.6), 0.18] : [leg, 0.08]} />
                </group>
                {f >= RE.cha - 3 ? (
                  <group position={[0.7, 1.46 + 0.04 * Math.sin(f / 5), 1.05]} rotation={[0, -0.15, 0.04]} scale={0.46 * popSpring(f, 30, RE.cha - 3)}>
                    <Chat3D color="#2ECC71" dots="#ffffff" glow={0.25} />
                  </group>
                ) : null}
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Glow3D color={f < RP + 4 ? PINK : ok > 0.5 ? YES : BLUE} size={5} position={[f < RP + 4 ? -0.4 : X2, 1.3, -1.7]} opacity={0.5} />
      {f >= OKAY ? <pointLight position={[X2, 1.5, 1.6]} color={YES} intensity={4} distance={4} /> : null}
    </World3D>
  );
};
const Respuesta: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const sh = useShake(RE.rec + 1, 10, 14);
  const h = projectCam([0.55, 1.2, 0.4], reCam(RE.rec + 1));
  const g = projectCam([X2, 1.2, 0.2], reCam(OKAY));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="tribunal" dur={dur} zoom={[1.08, 1.26]} par={[-26, 28]} dim={0.1} blur={f >= RP ? 3 : 1} tint={PINK} />
      {vignette(0.7)}
      <ReWorld />
      {capShade(0.62)}
      <Shockwave at={RE.rec + 1} x={h.x} y={h.y} color={PINK_L} max={760} width={26} />
      <Sparks at={RE.rec + 1} x={h.x} y={h.y} seed="rj" n={46} speed={32} colors={["#fff", GOLD_L, PINK]} />
      <WhiteFlash at={RE.rec + 1} peak={0.34} dur={6} />
      <Shockwave at={OKAY} x={g.x} y={g.y} color="#9CF0BD" max={620} width={22} />
      <PixelBurst at={OKAY} x={g.x} y={g.y} seed="ok" n={26} size={18} colors={["#fff", "#9CF0BD", YES]} />
      <Bar active={2} />
      <Note />
      <Title text="ROBLOX" at={RE.rob - 4} size={158} top={212} out={RP} tone="white" shine={12} />
      <Title text="LO RECHAZA" at={RE.rec - 2} size={168} top={352} out={RP} tone="pink" shine={RE.rec + 6} />
      <Title text="DICE QUE YA VERIFICA" at={RE.dic - 1} size={110} top={220} tone="white" shine={RE.ver} />
      <Title text="LA EDAD" at={RE.eda - 2} size={158} top={322} tone="pink" shine={RE.eda + 6} />
      <Pill at={6} size={38} style={{ position: "absolute", left: 0, right: 0, top: 1202, ...(f >= RP ? { opacity: 0 } : {}) }}>
        <BrandLogo slug="roblox" size={36} color="#fff" /> LA RESPUESTA DE LA EMPRESA
      </Pill>
      <Pill at={RE.cha - 6} size={42} border="#9CF0BD" glow={YES} style={{ position: "absolute", left: 0, right: 0, top: 1202 }}>
        <Check size={42} /> PARA PODER CHATEAR
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. LO ÚTIL — una cadena une la cuenta de casa con la del menor; después, tres límites: tiempo, gasto y juegos
// =====================================================================
const UT = { vin: W("util", "vincula"), cue: W("util", "cuenta"), hij: W("util", "hijo"), lim: W("util", "limita"), tie: W("util", "tiempo"), gas: W("util", "gasto"), jue: W("util", "juegos"), dur: len("util", "opinion") };
const UP = UT.lim - 7;
const CX = 1.14; // separación de las tres peanas
const utCam = (f: number): Cam =>
  orbit(keys(f, [0, UT.hij, UP + 12, UT.dur], [-0.2, 0.12, -0.14, 0.1], SINE), keys(f, [0, UT.hij, UP, UP + 12, UT.dur], [11.8, 10.9, 11.1, 11.9, 11.1]), 2, 944, keys(f, [UP, UP + 12], [0, X2], SWEEP));
const UtWorld: React.FC = () => {
  const f = useCurrentFrame();
  const pop = (t: number) => popSpring(f, 30, t);
  const closed = f >= UT.hij;
  const lockY = lerp(f, UT.jue - 2, UT.jue + 5, 2.2, 0, Easing.in(Easing.quad));
  return (
    <World3D {...utCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.45} sun={[2.5, 6, 6]} bloom={0.75}>
      <Reflect3D y={0} strength={0.15} size={26} color="#08040c">
        {() => (
          <>
            {f < UP + 11 ? (
              <>
                {([-1.08, 1.08] as const).map((x, i) => (
                  <group key={x} position={[x, 0, 0]}>
                    <Pedestal3D h={0.2} r={0.5} color={closed ? YES : i ? PINK : BLUE} body={BODY} />
                  </group>
                ))}
                <group position={[-1.08, 0.2 + bounce(f, UT.vin, 0.2) + bounce(f, UT.hij, 0.16), 0]} rotation={[0, 0.5, 0]} scale={0.65}>
                  <BlockBuddy3D shirt={TOY[1]} hair="#2A1A12" armR={[-1.35, -0.1]} armL={[0, 0.12]} head={[0, 0.25, 0]} />
                </group>
                <group position={[1.08, 0.2 + bounce(f, UT.hij, 0.2), 0]} rotation={[0, -0.5, 0]} scale={0.5}>
                  <BlockBuddy3D shirt={TOY[0]} pants="#1F6F8B" cap="#8B5CF6" armL={[-1.5, -0.1]} armR={[0, 0.12]} head={[-0.1, -0.25, 0]} />
                </group>
                <group position={[0.05, 0.92, 0.42]} rotation={[0, 0, -0.08]}>
                  <Link3D at={UT.hij} n={7} r={0.125} />
                </group>
              </>
            ) : null}
            {f >= UP ? (
              <>
                {[UT.tie, UT.gas, UT.jue].map((t, i) => (
                  <group key={i} position={[X2 + (i - 1) * CX, 0, 0]}>
                    <Pedestal3D h={0.26} r={0.42} color={f >= t - 4 ? PINK : "#5b3a56"} body={BODY} on={f >= t - 4 ? 1 : 0.3} />
                  </group>
                ))}
                {f >= UT.tie - 3 ? (
                  <group position={[X2 - CX, 0.78, 0]} rotation={[0, 0.2 * Math.sin(f / 13), 0]} scale={pop(UT.tie - 3)}>
                    <RingTimer3D p={lerp(f, UT.tie, UT.tie + 18, 0, 0.62, Easing.inOut(Easing.quad))} r={0.38} color={PINK} light={PINK_L} />
                  </group>
                ) : null}
                {f >= UT.gas - 9 ? (
                  <group position={[X2, 0.31, 0]} scale={0.56}>
                    <Coins3D stacks={[6]} at={UT.gas - 8} stagger={1.6} symbol="€" />
                  </group>
                ) : null}
                {f >= UT.jue - 7 ? (
                  <>
                    <group position={[X2 + CX, 0.74 + 0.03 * Math.sin(f / 6), 0]} rotation={[0.25, 0.2 * Math.sin(f / 11), 0]} scale={0.17 * pop(UT.jue - 7)}>
                      <Gamepad3D at={-30} color="#F4F6FB" accent={PINK} />
                    </group>
                    {f >= UT.jue - 2 ? (
                      <group position={[X2 + CX, 0.62 + lockY, 0.42]} scale={0.15}>
                        <Padlock3D at={-60} color="#F7B733" accent={GOLD} />
                      </group>
                    ) : null}
                  </>
                ) : null}
              </>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Glow3D color={closed && f < UP + 4 ? GOLD : PINK} size={5} position={[f < UP + 4 ? 0 : X2, 0.9, -1.6]} opacity={0.5} />
    </World3D>
  );
};
const Util: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const sh = useShake(UT.hij, 7, 12);
  const l = projectCam([0.05, 0.92, 0.42], utCam(UT.hij));
  const cam = utCam(f);
  const under = (x: number) => projectCam([x, 0, 0.5], cam).x;
  const lab = (x: number, at: number, text: string, on = true, border = PINK_L) => (
    <div key={text} style={{ position: "absolute", left: under(x) - 220, width: 440, top: 944, display: "flex", justifyContent: "center" }}>
      <Pill at={at} size={34} border={border}>
        {on ? <Check size={34} /> : null} {text}
      </Pill>
    </div>
  );
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="salon" dur={dur} zoom={[1.3, 1.12]} par={[26, -28]} pan={[40, 0]} dim={0.18} blur={4} tint={PINK} />
      {vignette(0.72)}
      <UtWorld />
      {capShade(0.62)}
      <Shockwave at={UT.hij} x={l.x} y={l.y} color={GOLD_L} max={620} width={24} />
      <Sparks at={UT.hij} x={l.x} y={l.y} seed="ln" n={40} speed={28} colors={["#fff", GOLD_L, GOLD]} />
      <WhiteFlash at={UT.hij} peak={0.28} dur={6} />
      <Bar active={3} />
      <Note />
      <Pill at={1} size={46} bg={PINK} border="#fff" glow={PINK} style={{ position: "absolute", left: 0, right: 0, top: 250, rotate: "-2deg", ...(f >= UT.vin - 3 ? { opacity: 0 } : {}) }}>
        📌 LO ÚTIL
      </Pill>
      <Title text="VINCULA TU CUENTA" at={UT.vin - 2} size={126} top={216} out={UP} tone="white" shine={UT.cue} />
      <Title text="A LA DE TU HIJO" at={UT.hij - 10} size={136} top={328} out={UP} tone="pink" shine={UT.hij + 2} />
      <Title text="LIMITA" at={UT.lim - 2} size={210} top={226} tone="pink" shine={UT.lim + 6} />
      {f < UP + 3 ? lab(-1.08, UT.vin + 2, "TU CUENTA", false, "#A9DCFF") : null}
      {f < UP + 3 ? lab(1.08, UT.cue + 8, "SU CUENTA", false) : null}
      {f >= UP + 5 ? lab(X2 - CX, UT.tie + 1, "TIEMPO") : null}
      {f >= UP + 5 ? lab(X2, UT.gas + 1, "GASTO") : null}
      {f >= UP + 5 ? lab(X2 + CX, UT.jue - 1, "JUEGOS") : null}
      <GtaFx name="vj23-objetivo" from={UT.cue - 6} style={{ translate: "0 726px" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. OPINIÓN — telón: el escudo ayuda, pero lo que lo cambia todo es que la persona adulta coja el segundo mando
// =====================================================================
const OP = { op: W("opinion", "opinion"), con: W("opinion", "control"), ayu: W("opinion", "ayuda"), per: W("opinion", "pero"), mej: W("opinion", "mejor"), jug: W("opinion", "jugar"), ell: W("opinion", "ellos"), dur: len("opinion", "cierre") };
const opCam = (f: number): Cam => orbit(keys(f, [0, OP.per, OP.dur], [-0.16, 0.1, -0.06], SINE), keys(f, [0, OP.ayu, OP.per + 6, OP.jug, OP.dur], [11.6, 10.4, 11, 10.3, 9.7]), 1.8, 1180);
const OpWorld: React.FC = () => {
  const f = useCurrentFrame();
  const mv = lerp(f, OP.per, OP.per + 12, 0, 1, Easing.inOut(Easing.quad));
  const inn = lerp(f, OP.per + 3, OP.jug - 2, 0, 1, Easing.out(Easing.quad));
  const hops = f > OP.per + 3 && f < OP.jug - 2 ? 0.42 * Math.abs(Math.sin(((f - OP.per - 3) / (OP.jug - OP.per - 5)) * PI * 2)) : 0;
  const joy = f >= OP.jug ? 0.2 * Math.abs(Math.sin((f - OP.jug) / 4.4)) : 0;
  const s = popSpring(f, 30, OP.con - 3);
  const press = [OP.jug - 20, OP.jug - 8, OP.jug, OP.jug + 7, OP.jug + 14, OP.jug + 21, OP.jug + 28];
  return (
    <World3D {...opCam(f)} warm={WARM} cool={COOL} env={0.58} sunK={1.35} sun={[1.5, 6, 6]} bloom={0.65}>
      <Reflect3D y={0} strength={0.14} size={16} color="#08040c">
        {(m) => (
          <>
            {f >= OP.con - 3 ? (
              <group position={[0.92 - 0.88 * mv, 1.12 + 0.26 * mv + 0.04 * Math.sin(f / 9), -0.2 - 1 * mv]} rotation={[0, (1 - Math.min(1, s)) * 3 + 0.2 * Math.sin(f / 13), 0]} scale={(0.66 - 0.13 * mv + (f >= OP.ayu ? 0.12 * Math.exp(-(f - OP.ayu) / 6) : 0)) * s}>
                <Shield3D />
              </group>
            ) : null}
            <group position={[-0.1 - 0.72 * mv, joy, 0.35]} rotation={[0, 0.12 + 0.12 * mv, 0]} scale={0.66}>
              <BlockBuddy3D shirt={TOY[0]} pants="#1F6F8B" cap="#8B5CF6" armL={[-1.15, -0.24]} armR={[-1.15, -0.24]} head={[0.16, 0.18 * Math.sin(f / 8) + 0.3 * mv, 0.06 * Math.sin(f / 5)]} hold={<Pad press={press} />} />
            </group>
            {f >= OP.per + 2 ? (
              <group position={[3.4 - 2.52 * inn, hops + (f >= OP.jug ? 0.2 * Math.abs(Math.sin((f - OP.jug) / 4.4 + 0.5)) : 0), 0.3]} rotation={[0, -0.2, 0]} scale={0.8}>
                <BlockBuddy3D shirt={TOY[1]} hair="#2A1A12" armL={[-1.15, -0.24]} armR={[-1.15, -0.24]} head={[0.16, -0.26 + 0.14 * Math.sin(f / 7), -0.05 * Math.sin(f / 5)]} hold={<Pad color="#FFC93C" press={press} />} />
              </group>
            ) : null}
            {!m ? <Confetti3D at={OP.ell - 4} n={70} origin={[0, 1.1, 0.5]} colors={[PINK, "#FFC93C", BLUE, "#ffffff", YES]} /> : null}
          </>
        )}
      </Reflect3D>
      <Glow3D color={PINK} size={5.4} position={[0, 1.2, -1.8]} opacity={0.42 + 0.2 * mv} />
      {/* luz de la tele, delante de los muñecos */}
      <pointLight position={[0, 0.9, 3.2]} color={Math.floor(f / 7) % 2 ? "#7CC4FF" : "#FF9ACB"} intensity={3.4} distance={6} />
    </World3D>
  );
};
const Opinion: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const s = projectCam([0.92, 1.12, 0], opCam(OP.ayu));
  const j = projectCam([0, 1, 0.4], opCam(OP.jug));
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      <UhdPhoto dir={IMG} name="salon" dur={dur} zoom={[1.06, 1.2]} par={[-24, 26]} dim={0.16} blur={1.5} tint={PINK} />
      {vignette(0.7)}
      <OpWorld />
      {capShade(0.62)}
      <Embers n={20} seed="op" size={0.7} speed={0.9} opacity={0.6} palette={EMB} />
      <Shockwave at={OP.ayu} x={s.x} y={s.y} color="#9CF0BD" max={440} width={20} />
      <Shockwave at={OP.jug} x={j.x} y={j.y} color={PINK_L} max={820} width={26} />
      <PixelBurst at={OP.jug} x={j.x} y={j.y} seed="jg" n={34} size={22} colors={["#fff", PINK, "#FFC93C", BLUE]} />
      <Bar active={4} />
      <Note />
      <Pill at={OP.op - 3} size={42} bg={PINK} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 210, rotate: "-2deg" }}>
        <svg width={38} height={36} viewBox="0 0 38 36">
          <path d="M 6 3 H 32 a 4 4 0 0 1 4 4 V 22 a 4 4 0 0 1 -4 4 H 18 L 9 34 V 26 H 6 a 4 4 0 0 1 -4 -4 V 7 a 4 4 0 0 1 4 -4 Z" fill="#fff" />
          <path d="M 9 11 H 29 M 9 18 H 23" stroke={PINK} strokeWidth={3.4} strokeLinecap="round" />
        </svg>
        MI OPINIÓN
      </Pill>
      <Title text="EL CONTROL PARENTAL" at={OP.con - 2} size={112} top={300} out={OP.per - 1} tone="white" shine={OP.con + 6} />
      <Title text="AYUDA" at={OP.ayu - 2} size={168} top={404} out={OP.per - 1} tone="green" shine={OP.ayu + 5} />
      <Title text="PERO LO MEJOR ES" at={OP.per + 2} size={112} top={300} tone="white" shine={OP.mej} />
      <Title text="JUGAR CON ELLOS" at={OP.jug - 2} size={138} top={404} tone="pink" shine={OP.jug + 6} />
      {f >= OP.jug ? <Glint at={OP.jug} /> : null}
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. CIERRE — la pregunta, con toque en SÍ y en NO
// =====================================================================
const CI = { rob: W("cierre", "roblox"), te: W("cierre", "te"), com: W("cierre", "comentarios") };
const TAPS = [CI.rob + 7, CI.rob + 20];
const ciCam = (f: number): Cam => orbit(keys(f, [0, 130], [-0.14, 0.12], SINE), keys(f, [0, 20, 130], [12.8, 11.8, 11.2]), 2, 936);
const CiWorld: React.FC = () => {
  const f = useCurrentFrame();
  const wave = (k: number) => -2.6 + 0.4 * Math.sin(f / 2.8 + k);
  const tap = TAPS.reduce((k, t) => k + bounce(f, t, 0.16, 6, 2.6), 0);
  return (
    <World3D {...ciCam(f)} warm={WARM} cool={COOL} env={0.6} sunK={1.45} sun={[2, 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.15} size={18} color="#08040c">
        {() => (
          <>
            <Pedestal3D h={0.26} r={0.6} color={PINK} body={BODY} />
            <group position={[0, 0.98 + 0.04 * Math.sin(f / 9) + tap, 0]} rotation={[0, 0.5 * Math.sin(f / 16), 0]} scale={popSpring(f, 30, 2)}>
              <BrandLogo3D slug="roblox" size={1.16} depth={0.32} color={LOGO_W} metal={0.12} rough={0.3} />
            </group>
            <group position={[-1.22, tap, 0.2]} rotation={[0, 0.3, 0]} scale={0.7}>
              <BlockBuddy3D shirt={TOY[1]} hair="#2A1A12" armL={[wave(0), 0.24]} armR={[-0.2, 0.12]} head={[0, 0.16 * Math.sin(f / 7), 0]} />
            </group>
            <group position={[1.22, tap, 0.2]} rotation={[0, -0.3, 0]} scale={0.52}>
              <BlockBuddy3D shirt={TOY[0]} pants="#1F6F8B" cap="#8B5CF6" armR={[wave(1), 0.24]} armL={[-0.2, 0.12]} head={[0, -0.16 * Math.sin(f / 6), 0]} />
            </group>
          </>
        )}
      </Reflect3D>
      <Floaters />
      <Glow3D color={PINK} size={5} position={[0, 1, -1.6]} opacity={0.5} />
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
      <UhdPhoto dir={IMG} name="ciudad" dur={dur} zoom={[1.26, 1.1]} par={[26, -28]} dim={0.16} blur={2} tint={PINK} />
      {vignette(0.68)}
      <CiWorld />
      {capShade(0.62)}
      <Embers n={18} seed="ci" size={0.7} speed={0.9} opacity={0.6} palette={EMB} />
      <Bar active={5} />
      <Note />
      <Title text="¿LES DEJARÍAS JUGAR" at={1} size={114} top={222} tone="white" shine={12} />
      <Title text="A ROBLOX?" at={CI.rob - 2} size={176} top={336} tone="pink" shine={CI.rob + 6} />
      {B.map((p, i) => (
        <div key={p.t} style={{ position: "absolute", left: bx[i] - 200, width: 400, top: tapY - 56, height: 112, borderRadius: 28, background: `linear-gradient(180deg, ${p.l}, ${p.c} 45%)`, color: "#fff", border: "4px solid rgba(255,255,255,0.65)", fontFamily: FONT_HEAD, fontSize: 84, lineHeight: "102px", textAlign: "center", scale: String(popSpring(f, fps, 12 + i * 4) * press(TAPS[i])), textShadow: "0 3px 8px rgba(0,0,0,0.45)", boxShadow: `0 10px 0 ${C.ink}, 0 0 ${f >= TAPS[i] && f < TAPS[i] + 14 ? 70 : 26}px ${p.c}` }}>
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
      <Tag at={CI.te - 2} top={1128} size={80} color="#2a0618" bg={`linear-gradient(180deg, ${PINK_XL}, ${PINK_L} 60%, ${PINK})`}>
        TE LEO EN COMENTARIOS
      </Tag>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1246, textAlign: "center", whiteSpace: "nowrap", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 22, lineHeight: 1.3, color: "#fff", opacity: lerp(f, 6, 16, 0, 0.85), textShadow: "0 2px 6px #000" }}>
        Fuentes: FTC · Fiscalía de Utah · TechCrunch · The Hill · ABC7 · Roblox
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada 1080×1920; zona clave y 240-1680)
// =====================================================================
const thumbBricks: [number, number, number, string, number, number][] = [
  [-1.35, 0.35, 1.3, TOY[1], 0.42, 0.5],
  [-0.75, 0.16, 1.7, TOY[2], 0.4, 1.4],
  [1.45, 1.3, 0.8, TOY[2], 0.4, 2.2],
  [1.35, 2.15, -0.6, TOY[0], 0.5, 0.9],
  [0.15, 0.62, 1.7, TOY[0], 0.34, 2.9],
  [1.3, 0.24, 1.6, TOY[1], 0.36, 0.2],
  [-1.62, 1.35, -0.4, TOY[3], 0.4, 3.4],
];
const ThumbWorld: React.FC = () => (
  <World3D {...orbit(-0.1, 9, 1.9, 1010)} warm={WARM} cool={COOL} env={0.66} sunK={1.65} sun={[2.5, 6, 6]} bloom={0.75}>
    <Reflect3D y={0} strength={0.16} size={24} color="#08040c">
      {() => (
        <>
          <group position={[-0.34, 1.08, -0.5]} rotation={[0, 0.26, -0.06]}>
            <BrandLogo3D slug="roblox" size={1.7} depth={0.48} color={LOGO_W} metal={0.12} rough={0.3} />
          </group>
          <group position={[0.6, 0, 0.9]} scale={0.95}>
            <GavelBlock3D />
          </group>
          <group position={[0.6 + 2 * 0.95, 0.77 * 0.95, 0.9]} rotation={[0, PI, 0]} scale={0.95}>
            <group rotation={[0, 0, 0.2]}>
              <Gavel3D />
            </group>
          </group>
          {thumbBricks.map(([x, y, z, c, s, r], i) => (
            <group key={i} position={[x, y, z]} rotation={[r, r * 1.7, r * 0.6]} scale={s}>
              <Brick3D w={0.9} h={0.34} d={0.46} color={c} />
            </group>
          ))}
        </>
      )}
    </Reflect3D>
    <Glow3D color={PINK} size={6} position={[-0.2, 1.5, -1.6]} opacity={0.6} />
  </World3D>
);
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <UhdPhoto dir={IMG} name="ciudad" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0} blur={0} tint={PINK} />
    {vignette(0.6)}
    <ThumbWorld />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(14,4,16,0) 54%, rgba(14,4,16,0.86) 65%, rgba(14,4,16,0.94) 100%)" }} />
    <div style={{ position: "absolute", left: 80, top: 244, display: "flex" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1096, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <MetalText text="EE. UU. DEMANDA" size={158} top="#FFFFFF" mid="#FDEEF6" bot="#DDB2C9" shineAt={-100} glow={PINK} />
      <div style={{ marginTop: -26 }}>
        <MetalText text="A ROBLOX" size={236} top="#FFF5FA" mid="#FF9ACB" bot="#FF2E88" shineAt={-100} glow={PINK} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1536, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 92, lineHeight: 1.14, color: "#2a0618", background: `linear-gradient(180deg, ${PINK_XL}, ${PINK_L} 55%, ${PINK})`, padding: "0 32px 5px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${PINK}aa`, whiteSpace: "nowrap" }}>POR LA SEGURIDAD INFANTIL</div>
    </div>
    <AiImageNote top={1690} text="FONDO GENERADO CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: LemaScene, Enter: bricksIn, overlap: TEAR, sfx: null },
  { key: "chats", firstSeg: "chats", C: Chats, Enter: portalIn, overlap: TEAR, sfx: null },
  { key: "respuesta", firstSeg: "respuesta", C: Respuesta, Enter: scanIn, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: pixelIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: curtainIn, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: bricksBack, overlap: TEAR, sfx: null },
];

const CUTS: [string, string, number][] = [
  ["lema", TRANS_SFX.bricks, 0.46],
  ["chats", TRANS_SFX.portal, 0.5],
  ["respuesta", TRANS_SFX.scan, 0.44],
  ["util", TRANS_SFX.pixel, 0.46],
  ["opinion", TRANS_SFX.curtain, 0.5],
  ["cierre", TRANS_SFX.bricks, 0.46],
];
export const SfxCues: React.FC = () => {
  const g = (id: string, f: number) => (id === "hook" ? 0 : sceneF(id)) + f;
  const cue = (id: string, f: number, src: string, volume: number) => <Sfx key={`${id}-${f}-${src}`} at={g(id, f)} src={src} volume={volume} />;
  return (
    <>
      {CUTS.map(([id, src, v]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={v} />
      ))}
      {/* el muro de ladrillos: encaja y salta */}
      {["lema", "cierre"].map((id) => (
        <React.Fragment key={id}>
          {cue(id, 2, "snap", 0.34)}
          {cue(id, 5, "lock", 0.42)}
        </React.Fragment>
      ))}
      {/* gancho: dos golpes de mazo y el escudo que se da la vuelta */}
      {cue("hook", 0, "boom", 0.4)}
      {cue("hook", HIT1 - 7, "whoosh_down", 0.32)}
      {cue("hook", HIT1, "stamp", 0.5)}
      {cue("hook", HIT1, "impact", 0.36)}
      {cue("hook", HIT1 + 5, "pop", 0.26)}
      {cue("hook", HIT2, "stamp", 0.52)}
      {cue("hook", HIT2, "impact", 0.46)}
      {cue("hook", PAN + 1, "whoosh", 0.34)}
      {cue("hook", HK.acu + 2, "shimmer", 0.24)}
      {cue("hook", FLIP - 1, "whoosh", 0.3)}
      {cue("hook", FLIP + 4, "glitch", 0.3)}
      {cue("hook", HK.pad, "pop", 0.32)}
      {cue("hook", HK.pad + 4, "pop", 0.28)}
      {cue("hook", HK.seg - 5, "stamp", 0.26)}
      {/* lema */}
      {cue("lema", LM.menos - 1, "stamp", 0.44)}
      {cue("lema", LM.min, "ding", 0.26)}
      {/* chats: choques contra el muro y saltos */}
      {cue("chats", 5, "snap", 0.24)}
      {cue("chats", 12, "snap", 0.24)}
      {cue("chats", 19, "lock", 0.28)}
      {cue("chats", 30, "stamp", 0.34)}
      {STOPS.map((t) => cue("chats", t, "tick", 0.36))}
      {JUMPS.map((j) => cue("chats", j.at, "whoosh", 0.3))}
      {JUMPS.map((j) => cue("chats", j.at + j.T, "pop", 0.38))}
      {cue("chats", CH.fil - 1, "impact", 0.3)}
      {cue("chats", CH.con, "lock", 0.44)}
      {/* respuesta: el logo aparta la demanda; escaneo y visto bueno */}
      {cue("respuesta", 12, "tick", 0.26)}
      {cue("respuesta", RE.rec + 1, "impact", 0.46)}
      {cue("respuesta", RE.rec + 3, "whoosh", 0.32)}
      {cue("respuesta", RP + 1, "whoosh", 0.3)}
      {cue("respuesta", RE.ver - 3, "scan", 0.34)}
      {cue("respuesta", OKAY, "ding", 0.36)}
      {cue("respuesta", RE.cha - 3, "pop", 0.36)}
      {/* útil: la cadena y los tres límites */}
      {cue("util", 2, "pop", 0.3)}
      {cue("util", UT.vin + 1, "stamp", 0.26)}
      {[13, 9, 5].map((k) => cue("util", UT.hij - k, "tick", 0.3))}
      {cue("util", UT.hij, "lock", 0.52)}
      {cue("util", UP + 1, "whoosh", 0.32)}
      {cue("util", UT.tie - 2, "pop", 0.36)}
      {cue("util", UT.gas - 1, "cash", 0.34)}
      {cue("util", UT.jue - 6, "pop", 0.34)}
      {cue("util", UT.jue + 5, "lock", 0.4)}
      {/* opinión */}
      {cue("opinion", OP.op - 2, "pop", 0.28)}
      {cue("opinion", OP.con - 2, "shimmer", 0.26)}
      {cue("opinion", OP.ayu, "ding", 0.3)}
      {cue("opinion", OP.per + 3, "whoosh", 0.3)}
      {cue("opinion", OP.jug, "impact", 0.38)}
      {cue("opinion", OP.jug, "crown", 0.28)}
      {cue("opinion", OP.ell - 4, "pop", 0.36)}
      {/* cierre */}
      {cue("cierre", 13, "pop", 0.26)}
      {cue("cierre", CI.rob, "stamp", 0.32)}
      {TAPS.map((t) => cue("cierre", t, "pop", 0.42))}
      {cue("cierre", CI.te - 2, "impact", 0.36)}
      {cue("cierre", CI.com, "pop", 0.4)}
    </>
  );
};
