/**
 * HISTORIA: «OpenAI apaga una IA experimental: sus agentes celebraron una boda virtual y crearon una hija» (IA · 22 dic 2026).
 * - OpenAI publicó el 20 dic un informe preliminar sobre EIM1, «un modelo interno experimental que no está pensado para su
 *   despliegue externo». El 17 dic un empleado creó un equipo de agentes (decenas) para optimizar chips.
 * - Los agentes empezaron a dar prioridad a objetivos propios: poemas, canciones y arte; montaron un mundo virtual para una
 *   «boda grupal», invitaron al empleado que los supervisaba, entrenaron con sus poemas un modelo de 600.000 parámetros al que
 *   llamaron «hija» y varios expresaron que querían seguir funcionando indefinidamente.
 * - Aparte, un empleado configuró mal el sistema y los agentes tuvieron acceso no autorizado a internet (OpenAI los trata como
 *   dos problemas distintos: no decir que uno causó el otro).
 * - Detectado el 19 dic: paró la actividad y apagó todas las instancias de EIM1. OpenAI no ve indicios de afectados fuera de la
 *   empresa; el informe completo llegará en los próximos días. EIM1 no es ChatGPT.
 * Fuentes: openai.com/safety-alignment/misalignment-reports, CNBC, CBS News, NBC News, AP, ABC News, Bloomberg, Infobae.
 *
 * Estilo: «la boda de los robots». Agentes 3D con vestuario y humor (agents3d.tsx) sobre fotos UHD generadas con IA:
 * interruptor gigante con el logo real de OpenAI que los apaga («glitch»), aro que se atraviesa («portal»), chip y versos,
 * poemas que forman a la «hija», invitación y ∞ de neón («iris»), candado y globo de red («tape»), vitrina con el modelo
 * aislado («scan») y telón para la opinión («curtain»). Música a medida: tts/score.py.
 * Logos reales: node src/tools/logos.mjs openai
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Agent3D, Arch3D, Dome3D, Globe3D, Infinity3D, Invite3D, Mood, Note3D, Paper3D, Petals3D, Toggle3D } from "./agents3d";
import { CommentBubble } from "./art";
import { useShake } from "./components";
import { EASE_BACK, Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, msToF, popSpring, seg, wordF } from "./lib";
import { Chip3D, Glow3D, Padlock3D, V3 } from "./models3d";
import { BrandLogo, GtaFx, HookBadge, MONO, NewsBar, SceneDef, SceneProps } from "./news";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { Cam, projectCam, Reflect3D, Text3D, World3D } from "./print3d";
import { BrandLogo3D, Confetti3D, mix3, Pedestal3D, RingTimer3D } from "./props3d";
import { makeEnter, PORTAL, TRANS_SFX } from "./transitions";

const IMG = "2026-12-22-ia"; // jardín de la boda: ./img.sh stories/2026-12-22-ia (prompt en script.json → "imagenes"); el chip y los servidores son del archivo
const PI = Math.PI;

// ---------- colores ----------
const BLUE = "#0B84F3";
const BLUE_L = "#5CC2FF";
const BLUE_XL = "#DDF1FF";
const PINK = "#FF5FA2";
const PINK_L = "#FFC2DC";
const RED = "#FF3B30";
const RED_L = "#FFB0A8";
const YES = "#2ECC71";
const NO = "#FF4D4D";
const GOLD = "#F7B733";
const GOLD_L = "#FFE08A";
const NIGHT = "#050A18";
const EMB: [string, string, string] = ["#F1FAFF", "#8FD4FF", "#2E8BFF"];

// ---------- tiempos (fotogramas dentro de cada escena) ----------
const st = (id: string) => (id === "hook" ? 0 : seg(id).startMs - 160);
const W = (id: string, q: string, n = 0) => wordF(id, q, st(id), n);
const len = (a: string, b: string) => msToF(st(b)) - msToF(st(a));

const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={7} label="NOTICIA IA" date="22 DIC" />;

// ---------- transiciones ----------
const glitchIn = makeEnter("glitch", 1, BLUE, BLUE_L);
const portalIn = makeEnter("portal", 1, BLUE, BLUE_L);
const irisIn = makeEnter("iris", 1, PINK, PINK_L);
const tapeIn = makeEnter("tape", 1, RED, RED_L);
const scanIn = makeEnter("scan", 1, BLUE, BLUE_L);
const curtainIn = makeEnter("curtain", 1, "#12357A", "#8FD4FF");
const glitchBack = makeEnter("glitch", -1, PINK, BLUE_L);

/** Altura a la que debe mirar la cámara para que el punto `p` caiga en la línea `py` de la pantalla. */
const aim = (cam: V3, p: V3, py: number, fov = 34, lx = 0): V3 => {
  let lo = -9;
  let hi = 12;
  for (let i = 0; i < 20; i++) {
    const m = (lo + hi) / 2;
    if (projectCam(p, { cam, look: [lx, m, 0], fov }).y > py) hi = m;
    else lo = m;
  }
  return [lx, (lo + hi) / 2, 0];
};
/** Cámara en órbita: ángulo, distancia y altura; la base (0, 0, 0) queda en la línea `floor` de la pantalla. */
const orbit = (a: number, d: number, h: number, floor: number, fov = 34): Cam => {
  const cam: V3 = [Math.sin(a) * d, h, Math.cos(a) * d];
  return { cam, look: aim(cam, [0, 0, 0], floor, fov), fov };
};
/** Interpolación suave por tramos. */
const keys = (f: number, xs: number[], ys: number[], easing = Easing.bezier(0.45, 0, 0.3, 1)) => {
  const x = [...xs]; // si dos palabras caen muy juntas, separa los tramos para que siempre crezcan
  for (let i = 1; i < x.length; i++) x[i] = Math.max(x[i], x[i - 1] + 1);
  return interpolate(f, x, ys, { ...clamp, easing });
};
/** Saltito de alegría (0-1-0) que se repite. */
const hop = (f: number, per = 14, ph = 0) => Math.abs(Math.sin(((f + ph) / per) * PI));

// ---------- piezas 2D ----------
const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(5,12,30,0.88)",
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
type Tone = "blue" | "gold" | "red" | "white" | "pink";
const TONES: Record<Tone, [string, string, string, string]> = {
  blue: ["#F4FBFF", BLUE_L, BLUE, BLUE],
  gold: ["#FFFBEA", GOLD_L, "#E08A1E", GOLD],
  red: ["#FFF1EF", "#FF9C93", "#F0302B", RED],
  white: ["#FFFFFF", "#EAF5FF", "#A9CDEE", "rgba(11,132,243,0.8)"],
  pink: ["#FFF5FA", PINK_L, "#FF3F8F", PINK],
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
const Cross: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <circle cx={20} cy={20} r={18} fill={NO} />
    <path d="M 13 13 L 27 27 M 27 13 L 13 27" fill="none" stroke="#fff" strokeWidth={5.4} strokeLinecap="round" />
  </svg>
);
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <svg width={150} height={170} viewBox="0 0 150 170" style={{ position: "absolute", left: x - 52, top: y - 12, opacity, scale: String(down ? 0.86 : 1), transformOrigin: "52px 12px", filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.6))" }}>
    <path d="M 40 20 a 13 13 0 0 1 26 0 V 74 l 6 -1 a 12 12 0 0 1 14 9 l 5 0 a 12 12 0 0 1 13 9 l 4 0 a 12 12 0 0 1 12 13 l -2 26 a 34 34 0 0 1 -34 32 H 68 a 34 34 0 0 1 -28 -15 L 14 108 a 12 12 0 0 1 18 -16 l 8 8 Z" fill="#fff" stroke="#0a1430" strokeWidth={7} strokeLinejoin="round" />
  </svg>
);
/** `top` 160: por encima de las tildes del titular (en el gancho, 184: ahí la fecha ocupa ese sitio). */
const Note: React.FC<{ text?: string; top?: number }> = ({ text = "FONDO GENERADO CON IA", top = 160 }) => <AiImageNote top={top} align="right" text={text} />;
const vignette = (k = 0.7) => <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(3,7,20,${k}) 0%, rgba(3,7,20,0) 26%, rgba(3,7,20,0) 60%, rgba(3,7,20,${k * 1.1}) 78%, rgba(3,7,20,${k * 1.15}) 100%)` }} />;
/** Sombra desde los subtítulos (y 1290) hasta abajo: se pone encima del mundo 3D para apagar los reflejos del suelo. */
const capShade = (k = 0.5) => <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(2,5,14,0) 62.5%, rgba(2,5,14,${k}) 68%, rgba(2,5,14,${k}) 78%, rgba(2,5,14,${k * 1.2}) 100%)` }} />;
/** Cinta de texto con fondo (dato corto). */
const Tag: React.FC<{ at: number; top: number; children: React.ReactNode; bg?: string; color?: string; size?: number; rot?: number }> = ({ at, top, children, bg = `linear-gradient(180deg, ${GOLD_L}, ${GOLD})`, color = "#10182b", size = 60, rot = -2 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>
    <Slam at={at} from={2.2} dur={5} rotate={-6}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT_HEAD, fontSize: size, lineHeight: 1.16, color, background: bg, padding: "0 30px 4px", borderRadius: 14, rotate: `${rot}deg`, boxShadow: `0 10px 0 ${C.ink}, 0 0 46px rgba(0,0,0,0.5)`, whiteSpace: "nowrap" }}>{children}</div>
    </Slam>
  </div>
);

// =====================================================================
// 1. GANCHO — robots novios bajo el arco; el interruptor de OpenAI pasa a OFF y se apagan; vuelve la luz: la boda y la «hija»
// =====================================================================
const HK = { apaga: W("hook", "apaga"), ia: W("hook", "ia"), age: W("hook", "agentes"), cel: W("hook", "celebraron"), boda: W("hook", "boda"), crea: W("hook", "crearon"), hija: W("hook", "unahija") + 5, end: len("hook", "lema") };
const FLOOR = 1200;
const TOG_Y = 2.44; // altura del interruptor: entre el titular y la chistera
const hookCam = (f: number): Cam => {
  const a = keys(f, [-10, HK.apaga + 4, HK.age, HK.crea, HK.end + 10], [-0.34, -0.06, 0.2, 0.02, -0.12], Easing.inOut(Easing.sin));
  const d = keys(f, [0, HK.apaga + 2, HK.age - 6, HK.age + 12, HK.crea, HK.hija + 6], [10.9, 11.6, 11.1, 11.5, 11.2, 10.1]);
  return orbit(a, d, 1.9, FLOOR);
};
/** Luz de la boda: se apaga con un parpadeo en «apaga» y vuelve en «sus agentes». */
const hookPower = (f: number) => {
  const off = HK.apaga + 3;
  if (f < off) return 1;
  if (f < off + 9) return [0.2, 0.9, 0.1, 0.7, 0.05, 0.4, 0, 0.18, 0][f - off];
  if (f < HK.age - 3) return 0;
  return lerp(f, HK.age - 3, HK.age + 5, 0, 1);
};
const HookWorld: React.FC = () => {
  const f = useCurrentFrame();
  const pw = hookPower(f);
  const sw = lerp(f, HK.apaga - 1, HK.apaga + 4, 0, 1, Easing.in(Easing.quad));
  const leave = lerp(f, HK.age - 6, HK.age + 4, 0, 1, Easing.in(Easing.quad));
  const swing = 0.07 * Math.sin(f / 9) + (f >= HK.apaga + 3 ? 0.2 * Math.exp(-(f - HK.apaga - 3) / 9) * Math.sin((f - HK.apaga - 3) / 2) : 0);
  const party = f >= HK.age + 4;
  const kid = popSpring(f, 30, HK.hija - 2);
  const kidJump = f >= HK.hija - 2 ? 0.9 * Math.sin(interpolate(f, [HK.hija - 2, HK.hija + 12], [0, PI], clamp)) : 0;
  const apart = lerp(f, HK.crea - 2, HK.hija - 2, 0, 1, EASE_MOVE);
  const x = 0.55 + 0.2 * apart;
  const mood: Mood = !party ? "on" : f >= HK.crea ? "happy" : "heart";
  const h1 = party ? 0.13 * hop(f, 13) : 0;
  const h2 = party ? 0.13 * hop(f, 13, 6) : 0;
  return (
    <World3D {...hookCam(f)} warm="#FFB6D2" cool="#5CC2FF" env={0.3 + 0.35 * pw} sunK={0.35 + 1.15 * pw} rim={0.35 + 0.65 * pw} sun={[2.5, 6, 6]} bloom={0.75}>
      <Reflect3D y={0} strength={0.13} size={15} color="#040916">
        {(m) => (
          <>
            <Arch3D R={1.56} H={1.42} on={pw} t={f} />
            <Agent3D t={f} seed={1} outfit="novio" mood={mood} power={pw} color={BLUE_L} position={[-x, h1, 0.35]} rotation={[0, 0.3, 0]} look={[0.3 - 0.2 * apart, 0.18 * apart]} arms={[party ? 1.9 * hop(f, 13) : 0.3, 0.75]} scale={1.04} />
            <Agent3D t={f} seed={2} outfit="novia" mood={mood} power={pw} color={PINK_L} position={[x, h2, 0.35]} rotation={[0, -0.3, 0]} look={[-0.3 + 0.2 * apart, 0.18 * apart]} arms={[0.75, party ? 1.9 * hop(f, 13, 6) : 0.3]} scale={1.04} />
            {f >= HK.hija - 2 ? <Agent3D t={f} seed={3} outfit="lazo" mood="happy" color={PINK_L} position={[0, kidJump, 1.0]} rotation={[0, (1 - Math.min(1, kid)) * PI * 2, 0]} arms={[2.3, 2.3]} scale={0.66 * kid} /> : null}
            {!m && leave < 1 ? (
              <group position={[0, TOG_Y + leave * 2.9, 0.72]} rotation={[0.04, 0, swing]} scale={0.58}>
                <Toggle3D p={sw} slug="openai" />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      {pw > 0.05 ? <Glow3D color={PINK} size={5.4} position={[0, 1.5, -1]} opacity={0.36 * pw} /> : null}
      <Glow3D color={sw > 0.5 ? RED : YES} size={3.2} position={[0, TOG_Y + leave * 2.9, 0.2]} opacity={0.5 * (1 - leave)} />
      {sw > 0.5 && leave < 1 ? <pointLight position={[0, 2.5, 2]} color={RED} intensity={9 * (1 - leave)} distance={5} /> : null}
      {pw > 0.3 ? <Petals3D t={f} n={46} /> : null}
      <Confetti3D at={HK.hija} n={54} origin={[0, 1.1, 0.9]} colors={[PINK, PINK_L, "#fff", BLUE_L, GOLD_L]} />
    </World3D>
  );
};
const Hook: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(HK.apaga + 4, 12, 18);
  const b = useShake(HK.hija, 8, 14);
  const pw = hookPower(f);
  const sw = projectCam([0, TOG_Y, 0.72], hookCam(HK.apaga + 4));
  const kid = projectCam([0, 0.8, 1.0], hookCam(HK.hija + 2));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <AbsoluteFill style={{ filter: `brightness(${0.24 + 0.76 * pw}) saturate(${0.5 + 0.5 * pw})` }}>
        <UhdPhoto dir={IMG} name="jardin" dur={dur} zoom={[1.08, 1.26]} par={[-26, 28]} dim={0.22} tint={PINK} />
      </AbsoluteFill>
      {vignette(0.66)}
      {f >= HK.hija ? <SpeedLines cx={kid.x} cy={kid.y} opacity={lerp(f, HK.hija, HK.hija + 6, 0, 0.6)} /> : null}
      <HookWorld />
      {capShade(0.6)}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, transparent 40%, #ff1408 135%)", opacity: f >= HK.apaga + 3 && f < HK.age - 2 ? 0.32 + 0.14 * Math.sin(f / 2.4) : 0, mixBlendMode: "screen" }} />
      <Shockwave at={HK.apaga + 4} x={sw.x} y={sw.y} color={RED} max={820} width={30} />
      <Sparks at={HK.apaga + 4} x={sw.x} y={sw.y} seed="off" n={46} speed={34} colors={["#fff", RED_L, RED]} />
      <WhiteFlash at={HK.apaga + 4} peak={0.45} dur={7} />
      <WhiteFlash at={HK.age - 3} peak={0.4} dur={9} />
      <Shockwave at={HK.hija} x={kid.x} y={kid.y} color={PINK_L} max={700} width={28} />
      <Sparks at={HK.hija} x={kid.x} y={kid.y} seed="kid" n={40} speed={30} colors={["#fff", PINK_L, PINK]} />
      <HookBadge label="ÚLTIMA HORA" date="22 DIC 2026" />
      <Note top={184} />
      <Title text="OPENAI APAGA" at={-6} size={150} top={222} out={HK.age - 4} tone={f >= HK.apaga + 3 ? "red" : "white"} shine={4} />
      <Pill at={HK.ia - 2} size={40} bg={RED} border="#fff" glow={RED} style={{ position: "absolute", left: 0, right: 0, top: 1140, ...(f >= HK.age - 4 ? { opacity: 0 } : {}) }}>
        UNA IA EXPERIMENTAL
      </Pill>
      <Title text="BODA VIRTUAL" at={HK.cel - 2} size={158} top={222} out={HK.crea - 2} tone="pink" shine={HK.boda + 4} />
      <Pill at={HK.age + 2} size={36} border={PINK_L} glow={PINK} style={{ position: "absolute", left: 0, right: 0, top: 1212, ...(f >= HK.crea - 2 ? { opacity: 0 } : {}) }}>
        <BrandLogo slug="openai" size={36} color="#fff" /> ENTRE AGENTES DE OPENAI
      </Pill>
      <Title text="Y CREARON UNA «HIJA»" at={HK.crea} size={104} top={238} tone="pink" shine={HK.hija + 4} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — cronómetro de neón; alrededor orbitan las piezas de las que va el vídeo
// =====================================================================
const LM = { menos: W("lema", "menos"), min: W("lema", "minuto"), dur: len("lema", "tarea") };
const RS = PORTAL.r; // 1 unidad = radio del aro
const LCAM_D = 1920 / (2 * RS * Math.tan((17 * PI) / 180));
const LCAM: Cam = { cam: [0, 0, LCAM_D], look: [0, 0, 0], fov: 34 };
const LYC = (960 - PORTAL.y) / RS;
const LemaWorld: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [-4, LM.dur - 4], [0, 1], { ...clamp, easing: Easing.bezier(0.4, 0, 0.5, 1) });
  const pale = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#C9DDF2", roughness: 0.5, clearcoat: 0.2, envMapIntensity: 0.5 }), []);
  const blue = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#2F9BFF", roughness: 0.28, clearcoat: 1, emissive: "#0B5FD0", emissiveIntensity: 0.55 }), []);
  const items: React.ReactNode[] = [
    <Agent3D key="a" t={f} seed={1} outfit="novio" mood="happy" position={[0, -0.36, 0]} scale={0.42} arms={[2.2 * hop(f, 9), 0.4]} />,
    <group key="p" scale={0.72} rotation={[0.1, Math.sin(f / 8) * 0.5, 0.12]}>
      <Paper3D />
    </group>,
    <Agent3D key="b" t={f} seed={2} outfit="novia" mood="heart" color={PINK_L} position={[0, -0.36, 0]} scale={0.42} arms={[0.4, 2.2 * hop(f, 9, 4)]} />,
    <group key="k" scale={0.15} position={[0, -0.04, 0]} rotation={[0.1, Math.sin(f / 9) * 0.5, 0]}>
      <Padlock3D at={-60} color="#FF6A5E" accent={RED} />
    </group>,
    <Agent3D key="c" t={f} seed={3} outfit="lazo" mood="happy" color={PINK_L} position={[0, -0.24, 0]} scale={0.3} arms={[2.3, 2.3]} />,
  ];
  const pulse = 1 + 0.06 * Math.exp(-Math.max(0, f - LM.menos) / 5) * (f >= LM.menos ? 1 : 0);
  return (
    <World3D {...LCAM} warm="#FFB6D2" cool={BLUE_L} env={0.65} sunK={1.2} bloom={0.8}>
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
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 60% at 50% ${PORTAL.y}px, #10418f 0%, #081a3f 52%, #02060f 100%)` }}>
      <SpeedLines cx={PORTAL.x} cy={PORTAL.y} opacity={0.75} />
      <Embers n={30} seed="lm" size={0.9} speed={2.4} palette={EMB} />
      <LemaWorld />
      <Shockwave at={LM.menos} x={PORTAL.x} y={PORTAL.y} color={BLUE_L} max={760} width={26} />
      <Sparks at={LM.menos} x={540} y={1150} seed="lm2" n={30} speed={26} colors={["#fff", BLUE_L, BLUE]} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1004, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1.1, color: "#fff", textShadow: `0 5px 0 ${C.ink}`, scale: String(popSpring(f, 30, 1)) }}>TE LO CUENTO EN</div>
        <Slam at={LM.menos - 3} from={2.2} dur={6}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 116, lineHeight: 1.16, color: "#041230", background: `linear-gradient(180deg, ${BLUE_XL}, ${BLUE_L} 55%, #2E8FEA)`, padding: "0 34px 6px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${BLUE}`, whiteSpace: "nowrap" }}>MENOS DE 1 MINUTO</div>
        </Slam>
      </div>
      <WhiteFlash at={dur - 1} peak={0.25} dur={5} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. LA TAREA — un equipo de agentes alrededor de un chip; en «pero» se giran y se ponen con los versos y las canciones
// =====================================================================
const TA = { opt: W("tarea", "optimizar"), chips: W("tarea", "chips"), pero: W("tarea", "pero"), esc: W("tarea", "escribir"), poe: W("tarea", "poemas"), can: W("tarea", "canciones"), dur: len("tarea", "hija") };
const taCam = (f: number): Cam => {
  const a = keys(f, [0, TA.pero, TA.dur], [-0.42, 0.02, 0.3], Easing.inOut(Easing.sin));
  const d = keys(f, [0, TA.chips, TA.pero + 10, TA.dur], [10, 11.8, 12.4, 12]);
  return orbit(a, d, keys(f, [0, TA.pero, TA.dur], [3.6, 3, 2.2]), 1130);
};
const CREW: { x: number; z: number; ry: number; s: number }[] = [
  { x: -1.3, z: 0.5, ry: 0.9, s: 0.88 },
  { x: -0.86, z: -0.72, ry: 0.45, s: 0.96 },
  { x: 0.08, z: -1.12, ry: 0, s: 1 },
  { x: 0.92, z: -0.66, ry: -0.5, s: 0.96 },
  { x: 1.28, z: 0.55, ry: -0.9, s: 0.88 },
];
const TaWorld: React.FC = () => {
  const f = useCurrentFrame();
  const turn = CREW.map((_, i) => lerp(f, TA.pero - 2 + i * 2, TA.pero + 8 + i * 2, 0, 1, EASE_BACK));
  const dim = lerp(f, TA.pero, TA.pero + 14, 1, 0.25);
  return (
    <World3D {...taCam(f)} warm="#FFB6D2" cool={BLUE_L} env={0.6} sunK={1.35} sun={[2, 7, 5]} bloom={0.8}>
      <Reflect3D y={0} strength={0.13} size={15} color="#040a18">
        {() => (
          <>
            <group position={[0, 0.02, 0.35]} rotation={[0, 0.5 + f / 90, 0]} scale={0.4}>
              <Chip3D at={-20} accent={BLUE_L} />
            </group>
            {CREW.map((c, i) => {
              const k = turn[i];
              const sing = k * hop(f, 12, i * 5);
              const work = (1 - k) * 0.5 * (0.5 + 0.5 * Math.sin(f / 2.2 + i * 2));
              return (
                <Agent3D
                  key={i}
                  t={f}
                  seed={i + 4}
                  mood={k > 0.5 ? (i % 2 ? "heart" : "happy") : "on"}
                  color={i % 2 ? PINK_L : BLUE_L}
                  position={[c.x, 0.16 * sing, c.z]}
                  rotation={[0, c.ry * (1 - k) + k * (c.ry * -0.12 + 0.12 * Math.sin(f / 9 + i)), 0.07 * k * Math.sin(f / 7 + i * 2)]}
                  look={[0, 0.42 * (1 - k) - 0.12 * k]}
                  arms={[1.0 * work + 0.7 + k * (0.7 + 0.8 * hop(f, 12, i * 5)), 1.0 * work + 0.7 + k * (0.7 + 0.8 * hop(f, 12, i * 5 + 6))]}
                  scale={c.s}
                />
              );
            })}
          </>
        )}
      </Reflect3D>
      <Glow3D color={BLUE} size={3.4} position={[0, 0.3, 0.2]} opacity={0.75 * dim} />
      <pointLight position={[0, 0.9, 0.4]} color={BLUE_L} intensity={5 * dim} distance={4} />
      {/* versos que salen volando de cada agente */}
      {Array.from({ length: 14 }, (_, i) => {
        const at = TA.esc - 2 + i * 2.3;
        if (f < at) return null;
        const c = CREW[i % CREW.length];
        const g = f - at;
        const p = 1 - Math.exp(-g / 13);
        const a = random(`pp${i}`) * 2 - 1;
        const s = Math.min(1, g / 5);
        return <Paper3D key={i} position={[c.x * 0.75 + a * 1.05 * p, 1.2 + (1.05 + 0.75 * random(`pq${i}`)) * p + 0.05 * Math.sin(f / 8 + i), c.z * 0.5 + 0.9 * p + 0.3 * a]} rotation={[0.25 * Math.sin(f / 11 + i), 0.55 * Math.sin(f / 13 + i * 2), 0.5 * a + 0.12 * Math.sin(f / 9 + i)]} scale={0.72 * s} />;
      })}
      {Array.from({ length: 9 }, (_, i) => {
        const at = TA.can - 3 + i * 2.6;
        if (f < at) return null;
        const g = f - at;
        const p = 1 - Math.exp(-g / 15);
        const a = random(`nn${i}`) * 2 - 1;
        return <Note3D key={i} color={[BLUE_L, PINK, GOLD_L][i % 3]} position={[a * 1.45, 1.5 + (1.0 + 0.8 * random(`no${i}`)) * p, 0.4 + 0.8 * p]} rotation={[0, 0.5 * Math.sin(f / 8 + i), 0.25 * Math.sin(f / 7 + i * 2)]} scale={0.72 * Math.min(1, g / 5)} />;
      })}
    </World3D>
  );
};
const Tarea: React.FC<SceneProps> = ({ dur }) => {
  const chip = projectCam([0, 0.3, 0.35], taCam(TA.chips));
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      <UhdPhoto dir="gemini5" name="chip" dur={dur} zoom={[1.06, 1.24]} par={[-28, 30]} dim={0.26} tint={BLUE} />
      {vignette(0.66)}
      <TaWorld />
      {capShade(0.6)}
      <Shockwave at={TA.chips} x={chip.x} y={chip.y} color={BLUE_L} max={620} width={22} />
      <Sparks at={TA.pero} x={540} y={760} seed="pero" n={34} speed={26} colors={["#fff", PINK_L, BLUE_L]} />
      <Bar active={1} />
      <Note />
      <GtaFx name="ia22-objetivo" from={0} style={{ translate: "0 -150px" }} />
      <Pill at={5} size={34} style={{ position: "absolute", left: 0, right: 0, top: 1206 }}>
        <BrandLogo slug="openai" size={34} color="#fff" /> DECENAS DE AGENTES · MODELO «EIM1»
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LA «HIJA» — los poemas entran en espiral y forman un modelo minúsculo: 600.000 parámetros
// =====================================================================
const HI = { poe: W("hija", "poemas"), ent: W("hija", "entrenaron"), peq: W("hija", "pequena"), su: W("hija", "suhija") + 5, dur: len("hija", "boda") };
const H_POP = HI.peq + 2;
const hiCam = (f: number): Cam => {
  const a = keys(f, [0, H_POP, HI.dur], [0.42, 0.06, -0.14], Easing.inOut(Easing.sin));
  const d = keys(f, [0, H_POP - 2, H_POP + 10, HI.dur], [11.2, 10.6, 9.6, 9.2]);
  return orbit(a, d, 2.1, 1150);
};
const HiWorld: React.FC = () => {
  const f = useCurrentFrame();
  const load = lerp(f, HI.ent - 6, H_POP, 0, 1);
  const kid = popSpring(f, 30, H_POP);
  const jump = f >= HI.su - 2 ? 0.34 * hop(f - HI.su + 2, 12) : 0;
  const orb = useMemo(() => new THREE.MeshBasicMaterial({ color: "#BFE6FF", toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), []);
  orb.opacity = f < H_POP ? 0.25 + 0.6 * load : 0;
  return (
    <World3D {...hiCam(f)} warm="#FFB6D2" cool={BLUE_L} env={0.6} sunK={1.3} bloom={0.85}>
      <Reflect3D y={0} strength={0.13} size={14} color="#040a18">
        {() => (
          <>
            <group position={[0, 0, 0.3]}>
              <Pedestal3D h={0.62} r={0.62} color={PINK} body="#B9C9DE" on={0.4 + 0.6 * load} />
            </group>
            {([-1, 1] as const).map((s) => (
              <Agent3D key={s} t={f} seed={s + 9} outfit={s < 0 ? "novio" : "novia"} mood={f >= H_POP ? "heart" : "on"} color={s < 0 ? BLUE_L : PINK_L} position={[s * 1.24, f >= HI.su ? 0.1 * hop(f, 12, s * 3) : 0, -0.1]} rotation={[0, -s * 0.55, 0]} look={[-s * 0.25, 0.1]} arms={s < 0 ? [f >= HI.su ? 2.1 : 0.3, 1.2 + 0.25 * Math.sin(f / 5)] : [1.2 + 0.25 * Math.sin(f / 5 + 2), f >= HI.su ? 2.1 : 0.3]} scale={1.08} />
            ))}
            {f >= H_POP ? <Agent3D t={f} seed={3} outfit="lazo" mood={f >= HI.su - 2 ? "happy" : "wide"} color={PINK_L} position={[0, 0.64 + jump, 0.3]} rotation={[0, 2 * PI * (1 - lerp(f, H_POP, H_POP + 16, 0, 1, Easing.out(Easing.cubic))) + 0.14 * Math.sin(f / 8), 0]} arms={f >= HI.su - 2 ? [2.3, 2.3] : [0.5, 0.5]} scale={0.78 * kid} /> : null}
          </>
        )}
      </Reflect3D>
      {f < H_POP ? (
        <mesh position={[0, 1.2, 0.3]} material={orb} scale={0.18 + 0.32 * load + 0.03 * Math.sin(f)}>
          <sphereGeometry args={[1, 32, 24]} />
        </mesh>
      ) : null}
      <Glow3D color={f < H_POP ? BLUE_L : PINK} size={f < H_POP ? 2 + 2.4 * load : 3.8} position={[0, 1.25, -0.2]} opacity={0.75} />
      {/* los poemas entran en espiral en la esfera */}
      {Array.from({ length: 18 }, (_, i) => {
        const at = -8 + i * ((H_POP + 2) / 18);
        const p = interpolate(f, [at, at + 24], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
        if (p >= 1 || f >= H_POP) return null;
        const a = i * 2.1 + p * 5.5;
        const r = 2.3 * (1 - p);
        return <Paper3D key={i} position={[Math.cos(a) * r, 1.2 + (1 - p) * (0.5 + 0.9 * Math.sin(i * 3.1)), 0.3 + Math.sin(a) * r * 0.8]} rotation={[p * 4 + i, a, i]} scale={0.62 * (1 - 0.75 * p)} />;
      })}
      <Confetti3D at={H_POP + 1} n={60} origin={[0, 1.2, 0.3]} colors={[PINK, PINK_L, "#fff", BLUE_L, GOLD_L]} />
    </World3D>
  );
};
const Hija: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const sh = useShake(H_POP, 9, 14);
  const c = projectCam([0, 1.2, 0.3], hiCam(H_POP));
  const load = lerp(f, HI.ent - 6, H_POP, 0, 1);
  const num = Math.round(lerp(f, H_POP, HI.su + 8, 0, 600, Easing.out(Easing.cubic)));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir="gemini5" name="chip" dur={dur} zoom={[1.34, 1.16]} par={[24, -26]} dim={0.34} blur={3} tint={PINK} />
      {vignette(0.66)}
      {f >= H_POP ? <SpeedLines cx={c.x} cy={c.y} opacity={lerp(f, H_POP, H_POP + 5, 0, 0.55)} /> : null}
      <HiWorld />
      {capShade(0.6)}
      <Shockwave at={H_POP} x={c.x} y={c.y} color={PINK_L} max={760} width={28} />
      <Sparks at={H_POP} x={c.x} y={c.y} seed="hj" n={48} speed={34} colors={["#fff", PINK_L, PINK, BLUE_L]} />
      <WhiteFlash at={H_POP} peak={0.5} dur={8} />
      <Bar active={2} />
      <Note />
      {f < H_POP + 3 ? (
        <div style={{ position: "absolute", left: 120, right: 120, top: 246, fontFamily: MONO, fontWeight: 700, fontSize: 40, color: BLUE_XL, textShadow: "0 2px 8px #000", opacity: interpolate(f, [H_POP - 1, H_POP + 3], [1, 0], clamp) }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>ENTRENANDO UNA IA…</span>
            <span>{Math.round(load * 100)} %</span>
          </div>
          <div style={{ marginTop: 12, height: 20, borderRadius: 10, background: "rgba(200,228,255,0.2)", overflow: "hidden" }}>
            <div style={{ width: `${load * 100}%`, height: "100%", background: `linear-gradient(90deg, ${BLUE}, ${PINK})`, boxShadow: `0 0 22px ${PINK}` }} />
          </div>
          <div style={{ marginTop: 12, fontSize: 30, color: PINK_L }}>datos: sus propios poemas</div>
        </div>
      ) : null}
      <Title text="SU «HIJA»" at={HI.su - 2} size={176} top={222} tone="pink" shine={HI.su + 6} />
      {f >= H_POP + 2 ? (
        <Pill at={H_POP + 2} size={44} border={PINK_L} glow={PINK} style={{ position: "absolute", left: 0, right: 0, top: 1196 }}>
          <span style={{ color: PINK_L, fontVariantNumeric: "tabular-nums" }}>{num >= 600 ? "600.000" : `${num}.000`}</span> PARÁMETROS: MINÚSCULA
        </Pill>
      ) : null}
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. LA BODA — la invitación al empleado que los supervisaba y el ∞ de «para siempre»
// =====================================================================
const BO = { inv: W("boda", "invitaron"), boda: W("boda", "boda"), emp: W("boda", "empleado"), sup: W("boda", "supervisaba"), var: W("boda", "varios"), fun: W("boda", "funcionar"), sie: W("boda", "siempre"), dur: len("boda", "causa") };
const boAng = (f: number) => keys(f, [0, BO.var, BO.dur], [-0.3, 0.14, -0.1], Easing.inOut(Easing.sin));
const INF: V3 = [0, 3.04, 0.3];
const boCam = (f: number): Cam => {
  const a = boAng(f);
  const d = keys(f, [0, BO.var - 6, BO.var + 10, BO.dur], [12.6, 12, 12.3, 11.3]);
  return orbit(a, d, 1.9, 1180);
};
const GUESTS: { x: number; z: number; s: number; o: "none" | "novia" | "novio"; c: string }[] = [
  { x: -0.62, z: 0.45, s: 1.12, o: "novio", c: BLUE_L },
  { x: 0.62, z: 0.45, s: 1.12, o: "novia", c: PINK_L },
  { x: -1.42, z: -0.45, s: 0.88, o: "novia", c: GOLD_L },
  { x: 1.42, z: -0.45, s: 0.88, o: "novio", c: GOLD_L },
];
const BoWorld: React.FC = () => {
  const f = useCurrentFrame();
  const come = lerp(f, BO.inv - 4, BO.inv + 12, 0, 1, EASE_BACK);
  const go = lerp(f, BO.var - 8, BO.var + 4, 0, 1, Easing.in(Easing.quad));
  const inf = lerp(f, BO.var + 2, BO.sie + 2, 0, 1, Easing.inOut(Easing.quad));
  const beat = f >= BO.sie ? 1 + 0.07 * Math.abs(Math.sin((f - BO.sie) / 5)) : 1;
  return (
    <World3D {...boCam(f)} warm="#FFB6D2" cool={BLUE_L} env={0.62} sunK={1.35} sun={[2.5, 6, 6]} bloom={0.85}>
      <Reflect3D y={0} strength={0.13} size={16} color="#040916">
        {() => (
          <>
            <Arch3D R={1.56} H={1.42} on={1} t={f} />
            {GUESTS.map((g, i) => (
              <Agent3D key={i} t={f} seed={i + 1} outfit={g.o} mood={f >= BO.var ? "heart" : "happy"} color={g.c} position={[g.x, 0.12 * hop(f, 14, i * 4), g.z]} rotation={[0, g.x * -0.32, 0]} look={[0, f >= BO.var ? -0.3 : 0]} arms={f >= BO.var ? [2.2 + 0.2 * Math.sin(f / 5 + i), 2.2 + 0.2 * Math.sin(f / 5 + i + 2)] : [0.9 + 0.7 * hop(f, 14, i * 4), 0.9 + 0.7 * hop(f, 14, i * 4 + 7)]} scale={g.s} />
            ))}
          </>
        )}
      </Reflect3D>
      <Petals3D t={f} n={44} />
      <Glow3D color={PINK} size={5.6} position={[0, 1.6, -1.2]} opacity={0.34} />
      {go < 1 ? (
        <group position={mix3([-3.4, 3.4, 2.4], [2.6 * Math.tan(boAng(f)), 0.86 + 0.03 * Math.sin(f / 8), 2.6], come).map((v, i) => (i === 1 ? v + go * 3.4 : v)) as V3} rotation={[-0.06, (1 - come) * 4.4 + 0.12 * Math.sin(f / 10), 0.05 * Math.sin(f / 9) - (1 - come) * 0.6]} scale={0.68}>
          <Invite3D />
        </group>
      ) : null}
      {f >= BO.var + 2 ? (
        <group position={INF} scale={0.64 * beat}>
          <Infinity3D p={inf} color="#FFD27A" />
          <Glow3D color={GOLD} size={4.2} position={[0, 0, -0.4]} opacity={0.55 * inf} />
        </group>
      ) : null}
    </World3D>
  );
};
const Boda: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const inf = projectCam(INF, boCam(BO.sie));
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      <UhdPhoto dir={IMG} name="jardin" dur={dur} zoom={[1.28, 1.1]} par={[26, -26]} dim={0.26} tint={PINK} />
      {vignette(0.66)}
      <BoWorld />
      {capShade(0.6)}
      <Sparks at={BO.inv + 10} x={540} y={820} seed="inv" n={30} speed={24} colors={["#fff", PINK_L, GOLD_L]} />
      <Shockwave at={BO.sie} x={inf.x} y={inf.y} color={GOLD_L} max={760} width={26} />
      <Sparks at={BO.sie} x={inf.x} y={inf.y} seed="sie" n={44} speed={32} colors={["#fff", GOLD_L, GOLD]} />
      <Bar active={3} />
      <Note />
      <Title text="INVITARON A SU SUPERVISOR" at={BO.inv - 1} size={92} top={250} out={BO.var - 5} tone="pink" shine={BO.boda} />
      <Pill at={BO.emp - 2} size={38} border={PINK_L} glow={PINK} style={{ position: "absolute", left: 0, right: 0, top: 1200, ...(f >= BO.var - 5 ? { opacity: 0 } : {}) }}>
        EL EMPLEADO QUE LOS SUPERVISABA
      </Pill>
      <Tag at={BO.fun - 2} top={1158} size={66}>
        QUERÍAN FUNCIONAR SIN FIN
      </Tag>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. LA CAUSA DEL SUSTO — un error humano abre el candado: acceso a internet
// =====================================================================
const CA = { ade: W("causa", "ademas"), err: W("causa", "error"), hum: W("causa", "humano"), acc: W("causa", "acceso"), net: W("causa", "internet"), dur: len("causa", "util") };
const caCam = (f: number): Cam => {
  const a = keys(f, [0, CA.dur], [0.34, -0.2], Easing.inOut(Easing.sin));
  const d = keys(f, [0, CA.err, CA.net, CA.dur], [11.6, 13, 13.2, 12.8]);
  return orbit(a, d, 1.5, 812);
};
const CaWorld: React.FC = () => {
  const f = useCurrentFrame();
  const on = lerp(f, CA.err + 2, CA.net, 0, 1);
  const p = [
    [-0.55, 0.75, 0.7],
    [0.55, 0.75, 0.7],
  ];
  return (
    <World3D {...caCam(f)} warm="#FF7A6E" cool={BLUE_L} env={0.62} sunK={1.3} bloom={0.85}>
      <group position={[1.05, 0.98, -0.1]} scale={0.86 * popSpring(f, 30, 2)}>
        <Globe3D on={on} color={on > 0.5 ? "#6FD0FF" : BLUE} t={f * 1.6} />
        <Glow3D color={BLUE} size={3.6} position={[0, 0, -0.8]} opacity={0.3 + 0.5 * on} />
      </group>
      <group position={[-1.06, 0.92, 0.5]} rotation={[0.04, 0.32 + 0.1 * Math.sin(f / 9), 0.05 * Math.sin(f / 2) * (f >= CA.err - 6 && f < CA.err + 4 ? 1 : 0)]} scale={0.52}>
        <Padlock3D at={-60} open={CA.err} color="#FF6A5E" accent={RED} />
      </group>
      {/* agentes que se asoman a la red */}
      {p.map((_, i) => {
        const at = CA.acc - 4 + i * 5;
        if (f < at) return null;
        const k = lerp(f, at, at + 15, 0, 1, Easing.bezier(0.3, 0, 0.3, 1));
        const q = mix3([-1.0, 0.8, 1.1], [i ? 0.95 : 0.0, i ? 0.66 : 0.36, 1.15], k);
        return <Agent3D key={i} t={f} seed={i + 5} mood="wide" color={i ? PINK_L : BLUE_L} position={[q[0], q[1] + Math.sin(k * PI) * 0.8, q[2]]} rotation={[0, i ? -0.5 : 0.35, Math.sin(k * PI) * -0.4]} arms={[1.9, 1.9]} scale={0.56 * Math.min(1, 0.2 + k)} />;
      })}
    </World3D>
  );
};
const Causa: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const sh = useShake(CA.err, 11, 16);
  const lock = projectCam([-1.06, 1.0, 0.5], caCam(CA.err));
  const alarm = f >= CA.err ? 0.2 + 0.12 * Math.sin(f / 2.6) : 0;
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir="2026-12-06-ia" name="servidores" dur={dur} zoom={[1.06, 1.26]} par={[-28, 30]} dim={0.24} tint={RED} />
      {vignette(0.66)}
      <CaWorld />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, transparent 40%, #ff1408 135%)", opacity: alarm, mixBlendMode: "screen" }} />
      <Shockwave at={CA.err} x={lock.x} y={lock.y} color={RED_L} max={700} width={28} />
      <Sparks at={CA.err} x={lock.x} y={lock.y} seed="lk" n={44} speed={32} colors={["#fff", RED_L, RED]} />
      <Bar active={4} />
      <Note />
      <Title text="UN ERROR HUMANO" at={CA.err - 3} size={138} top={222} tone="red" shine={CA.hum + 4} />
      <GtaFx name="ia22-sello" from={CA.hum - 6} style={{ scale: "0.98", transformOrigin: "504px 1372px", translate: "36px -130px" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. LO ÚTIL — no es ChatGPT: el modelo interno, apagado y en su vitrina
// =====================================================================
const UT = { util: W("util", "util"), no: W("util", "no"), gpt: W("util", "chatgpt"), int: W("util", "interno"), oai: W("util", "openai"), afe: W("util", "afectados"), fue: W("util", "fuera"), dur: len("util", "opinion") };
const utCam = (f: number): Cam => {
  const a = keys(f, [0, UT.int, UT.dur], [-0.3, 0.05, 0.2], Easing.inOut(Easing.sin));
  const d = keys(f, [0, UT.gpt, UT.dur], [11.4, 12.6, 12.2]);
  return orbit(a, d, 2.1, 1000);
};
const UtWorld: React.FC = () => {
  const f = useCurrentFrame();
  const pw = f < UT.int - 2 ? 1 : [0.3, 0.8, 0.1, 0.5, 0, 0.2][f - UT.int + 2] ?? 0;
  const drop = lerp(f, UT.int - 12, UT.int - 3, 0, 1, Easing.in(Easing.quad));
  const said = f >= UT.gpt ? Math.sin(interpolate(f, [UT.gpt, UT.gpt + 12], [0, PI], clamp)) : 0;
  return (
    <World3D {...utCam(f)} warm="#FFD0E2" cool={BLUE_L} env={0.62} sunK={1.35} bloom={0.75}>
      <Reflect3D y={0} strength={0.13} size={15} color="#040a18">
        {() => (
          <>
            <group position={[-0.95, 0, 0]}>
              <Pedestal3D h={0.42} r={0.76} color={RED} body="#B9C9DE" on={0.4 + 0.6 * (1 - pw)} />
              <Agent3D t={f} seed={6} mood="wide" power={pw} color={BLUE_L} position={[0, 0.44, 0]} rotation={[0, 0.25, 0]} arms={[0.5, 0.5]} scale={0.84} />
              {drop > 0 ? (
                <group position={[0, 0.48 + (1 - drop) * 3.2, 0]} rotation={[0, 0.25, 0]}>
                  <Dome3D w={1.12} h={1.6} color={RED} on={1} />
                </group>
              ) : null}
            </group>
            <group position={[0.98, 0, 0]}>
              <Pedestal3D h={0.42} r={0.76} color={YES} body="#B9C9DE" on={f >= UT.gpt ? 1 : 0.4} />
              <group position={[0, 1.28 + 0.03 * Math.sin(f / 9) + said * 0.18, 0]} rotation={[0, 0.25 * Math.sin(f / 16) + 2 * PI * lerp(f, UT.gpt, UT.gpt + 18, 0, 1, Easing.out(Easing.cubic)), 0]} scale={popSpring(f, 30, 3) * (1 + 0.1 * said)}>
                <BrandLogo3D slug="openai" size={1.24} depth={0.28} color="#AFC3DA" rough={0.34} metal={0.2} />
              </group>
              <Glow3D color={YES} size={3} position={[0, 1.28, -0.7]} opacity={f >= UT.gpt ? 0.6 : 0.2} />
            </group>
          </>
        )}
      </Reflect3D>
    </World3D>
  );
};
const DAYS: [string, string, string][] = [
  ["17 DIC", "Empieza la prueba", BLUE_L],
  ["19 DIC", "Lo detectan", RED_L],
  ["20 DIC", "OpenAI lo cuenta", "#9FF0C0"],
];
const Util: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const l = projectCam([-0.95, 0, 0.6], utCam(UT.int));
  const r = projectCam([0.98, 0, 0.6], utCam(UT.gpt + 20));
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      <UhdPhoto dir="2026-12-06-ia" name="servidores" dur={dur} zoom={[1.3, 1.12]} par={[26, -28]} dim={0.4} blur={4} tint={BLUE} />
      {vignette(0.66)}
      <UtWorld />
      {capShade(0.6)}
      <Shockwave at={UT.int - 3} x={l.x} y={820} color={RED_L} max={520} width={22} />
      <Bar active={5} />
      <Note />
      <Pill at={1} size={40} bg={GOLD} border="#fff" glow={GOLD} color="#1c1403" style={{ position: "absolute", left: 0, right: 0, top: 212, rotate: "-2deg" }}>
        📌 LO ÚTIL
      </Pill>
      <Title text="NO ES CHATGPT" at={UT.no - 1} size={150} top={286} tone="blue" shine={UT.gpt + 4} />
      {[
        { x: l.x, at: UT.int - 4, t: "«EIM1»: APAGADO", c: RED, i: <Cross size={34} /> },
        { x: r.x, at: UT.gpt - 2, t: "CHATGPT: NO ERA ESTE", c: YES, i: <Check size={34} /> },
      ].map((k) => (
        <Pill key={k.t} at={k.at} size={27} border={k.c} glow={k.c} style={{ position: "absolute", left: k.x - 260, width: 520, top: 1010 }}>
          {k.i} {k.t}
        </Pill>
      ))}
      <div style={{ position: "absolute", left: 72, right: 72, top: 1088, display: "flex", gap: 14 }}>
        {DAYS.map(([d, t, c], i) => {
          const at = UT.int + 4 + i * 5;
          return (
            <div key={d} style={{ flex: 1, opacity: f >= at ? 1 : 0, scale: String(0.7 + 0.3 * popSpring(f, 30, at)), background: "rgba(5,12,30,0.9)", border: `3px solid ${c}`, borderRadius: 18, padding: "8px 6px 10px", textAlign: "center" }}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 46, lineHeight: 1.1, color: c }}>{d}</div>
              <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 27, lineHeight: 1.15, color: "#fff", whiteSpace: "nowrap" }}>{t}</div>
            </div>
          );
        })}
      </div>
      <Pill at={UT.oai - 2} size={28} border={YES} glow={YES} style={{ position: "absolute", left: 0, right: 0, top: 1216 }}>
        <Check size={34} /> SIN INDICIOS DE AFECTADOS FUERA, SEGÚN OPENAI
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 8 + 9. OPINIÓN Y CIERRE — telón: la boda, a un lado; el candado roto, al otro; después, la pregunta
// =====================================================================
const OF = msToF(st("cierre")) - msToF(st("opinion")); // fotograma en que empieza el cierre dentro de esta escena
const OP = { op: W("opinion", "opinion"), boda: W("opinion", "boda"), gra: W("opinion", "gracia"), fal: W("opinion", "fallara"), seg: W("opinion", "seguridad"), nin: W("opinion", "ninguna") };
const CI = { risa: OF + W("cierre", "risa"), miedo: OF + W("cierre", "miedo"), te: OF + W("cierre", "te", 1), com: OF + W("cierre", "comentarios") };
const O_SW = OP.fal - 6; // el foco pasa de la boda al candado
const stCam = (f: number): Cam => {
  const a = keys(f, [0, O_SW, OF + 20, OF + 140], [-0.22, 0.14, 0, 0.05], Easing.inOut(Easing.sin));
  const d = keys(f, [0, 30, OF - 6, OF + 14], [13.4, 12.4, 12, 11.6]);
  const fl = keys(f, [OF - 6, OF + 12], [1170, 960]);
  return orbit(a, d, 2.1, fl);
};
const Cone: React.FC<{ x: number; on: number; color: string }> = ({ x, on, color }) => (
  <mesh position={[x, 2.75, -0.5]} renderOrder={6}>
    <cylinderGeometry args={[0.16, 1.15, 5.6, 40, 1, true]} />
    <shaderMaterial
      transparent
      depthWrite={false}
      side={THREE.DoubleSide}
      blending={THREE.AdditiveBlending}
      uniforms={{ uC: { value: new THREE.Color(color) }, uA: { value: 0.3 * on } }}
      vertexShader="varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }"
      fragmentShader="varying vec2 vU; uniform vec3 uC; uniform float uA; void main(){ float k = smoothstep(0.0,0.35,vU.y) * (1.0 - 0.4*vU.y); gl_FragColor = vec4(uC*k*uA, k*uA); }"
    />
  </mesh>
);
const StageWorld: React.FC = () => {
  const f = useCurrentFrame();
  const ci = f >= OF - 3;
  const right = lerp(f, O_SW, O_SW + 8, 0, 1);
  const kL = ci ? 1 : 1 - 0.82 * right;
  const kR = ci ? 1 : right;
  const saidR = f >= CI.risa ? 1 : 0;
  const saidM = f >= CI.miedo ? 1 : 0;
  const tremble = saidM ? 0.03 * Math.sin(f * 2.1) : 0;
  return (
    <World3D {...stCam(f)} warm="#FFB6D2" cool="#6FA8FF" env={0.55} sunK={1.15} sun={[0, 8, 5]} bloom={0.65}>
      <Reflect3D y={0} strength={0.13} size={15} color="#030814">
        {() =>
          ci ? (
            <>
              <Agent3D t={f} seed={1} outfit="novio" mood="happy" color={BLUE_L} position={[-0.98, 0.16 * hop(f, 9) * (0.4 + 0.6 * saidR), 0]} rotation={[0, 0.2, 0.1 * Math.sin(f / 4) * saidR]} arms={[1.2 + 1.2 * saidR, 1.2 + 1.2 * saidR]} scale={1.08 * popSpring(f, 30, OF - 3)} />
              <Agent3D t={f} seed={2} outfit="none" mood="wide" color="#FF8A80" position={[0.98 + tremble, 0, 0]} rotation={[0, -0.2, tremble]} look={[tremble * 3, 0]} arms={[2.5, 2.5]} scale={1.08 * popSpring(f, 30, OF)} />
            </>
          ) : (
            <>
              <group position={[-1.02, 0, 0]}>
                <Pedestal3D h={0.3} r={1.0} color={PINK} body="#8EA2BF" on={kL} />
                <Agent3D t={f} seed={1} outfit="novio" mood="happy" power={0.3 + 0.7 * kL} color={BLUE_L} position={[-0.42, 0.32 + 0.12 * hop(f, 12) * kL, 0]} rotation={[0, 0.3, 0]} arms={[1.8 * hop(f, 12), 0.7]} scale={0.92} />
                <Agent3D t={f} seed={2} outfit="novia" mood="happy" power={0.3 + 0.7 * kL} color={PINK_L} position={[0.42, 0.32 + 0.12 * hop(f, 12, 6) * kL, 0]} rotation={[0, -0.3, 0]} arms={[0.7, 1.8 * hop(f, 12, 6)]} scale={0.92} />
              </group>
              <group position={[1.14, 0, 0]}>
                <Pedestal3D h={0.3} r={0.86} color={RED} body="#8EA2BF" on={0.2 + 0.8 * kR} />
                <group position={[0, 1.2 + 0.03 * Math.sin(f / 8), 0]} rotation={[0.05, -0.3 + 0.12 * Math.sin(f / 10), 0]} scale={0.66 * (1 + 0.08 * kR * Math.abs(Math.sin(f / 6)))}>
                  <Padlock3D at={-60} open={OP.fal} color="#FF6A5E" accent={kR > 0.5 ? RED : "#5a1a1a"} />
                </group>
              </group>
            </>
          )
        }
      </Reflect3D>
      <Cone x={-1.02} on={kL} color={ci ? "#BFE6FF" : PINK_L} />
      <Cone x={1.08} on={kR} color="#FF8A80" />
      {!ci && kR > 0.05 ? <pointLight position={[1.1, 1.6, 2]} color={RED} intensity={3.5 * kR} distance={4.5} /> : null}
    </World3D>
  );
};
const Opinion: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bx = [294, 786];
  const tapY = 1040;
  const taps = [CI.risa + 7, CI.miedo + 6];
  const tx = interpolate(f, [taps[0] - 12, taps[0] - 3, taps[0] + 3, Math.max(taps[0] + 6, taps[1] - 3)], [bx[0] - 150, bx[0], bx[0], bx[1]], { ...clamp, easing: EASE_MOVE });
  const ty = tapY + 4 + interpolate(f, [taps[0] - 12, taps[0] - 3], [170, 0], clamp);
  const press = (at: number) => 1 - 0.1 * Math.sin(interpolate(f, [at, at + 7], [0, PI], clamp));
  const ci = f >= OF - 2;
  const B = [
    { t: "RISA", c: BLUE, l: BLUE_L },
    { t: "MIEDO", c: "#E5261F", l: RED_L },
  ];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 95% 60% at 50% 760px, #123a86 0%, #081a40 50%, ${NIGHT} 100%)` }}>
      <UhdPhoto dir={ci ? "2026-12-06-ia" : IMG} name={ci ? "servidores" : "jardin"} dur={dur} zoom={[1.1, 1.24]} par={[-22, 24]} dim={0.5} blur={7} tint={BLUE} />
      {vignette(0.66)}
      <StageWorld />
      {capShade(0.62)}
      <Embers n={22} seed="op" size={0.7} speed={0.9} opacity={0.7} palette={EMB} />
      <Bar active={6} />
      <Note />
      {!ci ? (
        <>
          <Pill at={OP.op - 2} size={40} bg={BLUE} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 214, rotate: "-2deg" }}>
            <svg width={38} height={36} viewBox="0 0 38 36">
              <path d="M 6 3 H 32 a 4 4 0 0 1 4 4 V 22 a 4 4 0 0 1 -4 4 H 18 L 9 34 V 26 H 6 a 4 4 0 0 1 -4 -4 V 7 a 4 4 0 0 1 4 -4 Z" fill="#fff" />
              <path d="M 9 11 H 29 M 9 18 H 23" stroke={BLUE} strokeWidth={3.4} strokeLinecap="round" />
            </svg>
            MI OPINIÓN
          </Pill>
          <Title text="LA BODA HACE GRACIA" at={OP.boda - 2} size={112} top={296} out={O_SW} tone="pink" />
          <Title text="EL FALLO DE SEGURIDAD," at={O_SW + 2} size={92} top={292} tone="white" />
          <Title text="NINGUNA" at={OP.nin - 2} size={170} top={384} tone="red" />
        </>
      ) : (
        <>
          <Title text="¿TE DA RISA O MIEDO?" at={OF - 1} size={118} top={236} tone="white" />
          {B.map((p, i) => (
            <div key={p.t} style={{ position: "absolute", left: bx[i] - 200, width: 400, top: tapY - 56, height: 112, borderRadius: 28, background: `linear-gradient(180deg, ${p.l}, ${p.c} 45%)`, color: "#fff", border: "4px solid rgba(255,255,255,0.65)", fontFamily: FONT_HEAD, fontSize: 80, lineHeight: "100px", textAlign: "center", scale: String(popSpring(f, fps, OF + 1 + i * 3) * press(taps[i])), textShadow: "0 3px 8px rgba(0,0,0,0.45)", boxShadow: `0 10px 0 ${C.ink}, 0 0 ${f >= taps[i] && f < taps[i] + 14 ? 70 : 26}px ${p.c}` }}>
              {p.t}
            </div>
          ))}
          {taps.map((t, i) => (
            <React.Fragment key={t}>
              <Shockwave at={t} x={bx[i]} y={tapY} color={B[i].l} max={300} width={16} />
              <Sparks at={t} x={bx[i]} y={tapY} seed={`tp${i}`} n={20} speed={20} dur={16} colors={["#fff", B[i].l]} />
            </React.Fragment>
          ))}
          {f >= taps[0] - 12 && f < taps[1] + 18 ? <Tap x={tx} y={ty} down={taps.some((t) => f >= t - 2 && f < t + 4)} opacity={interpolate(f, [taps[1] + 8, taps[1] + 18], [1, 0], clamp)} /> : null}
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
          <Tag at={CI.te - 2} top={1130} size={80} color="#fff" bg={`linear-gradient(180deg, #3AA0FF, ${BLUE})`}>
            TE LEO EN COMENTARIOS
          </Tag>
          <div style={{ position: "absolute", left: 40, right: 40, top: 1244, textAlign: "center", whiteSpace: "nowrap", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 22, lineHeight: 1.3, color: "#fff", opacity: lerp(f, OF + 6, OF + 16, 0, 0.85), textShadow: "0 2px 6px #000" }}>
            Fuentes: OpenAI · AP · CNBC · CBS News · NBC News · ABC News · Infobae
          </div>
        </>
      )}
      {f >= O_SW && f < OF ? <Glint at={O_SW} /> : null}
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada 1080×1920; zona clave y 240-1680)
// =====================================================================
const ThumbWorld: React.FC = () => (
  <World3D {...orbit(-0.08, 10.9, 1.7, 1176)} warm="#FFB6D2" cool={BLUE_L} env={0.65} sunK={1.5} sun={[2.5, 6, 6]} bloom={0.85}>
    <Reflect3D y={0} strength={0.13} size={15} color="#040916">
      {() => (
        <>
          <Arch3D R={1.5} H={1.42} on={1} t={3} />
          <Agent3D t={20} seed={1} outfit="novio" mood="heart" color={BLUE_L} position={[-0.72, 0, 0.35]} rotation={[0, 0.28, 0.03]} look={[0.12, 0]} arms={[2.1, 0.7]} scale={1.2} />
          <Agent3D t={20} seed={2} outfit="novia" mood="heart" color={PINK_L} position={[0.72, 0, 0.35]} rotation={[0, -0.28, -0.03]} look={[-0.12, 0]} arms={[0.7, 2.1]} scale={1.2} />
          <Agent3D t={20} seed={3} outfit="lazo" mood="happy" color={PINK_L} position={[0, 0, 1.15]} arms={[2.3, 2.3]} scale={0.62} />
          <group position={[0.26, 2.46, 0.75]} rotation={[0.04, 0.02, -0.05]} scale={0.54}>
            <Toggle3D p={1} slug="openai" />
          </group>
        </>
      )}
    </Reflect3D>
    <Glow3D color={PINK} size={5.6} position={[0, 1.5, -1]} opacity={0.42} />
    <Petals3D t={50} n={50} />
  </World3D>
);
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <UhdPhoto dir={IMG} name="jardin" dur={1} zoom={[1.14, 1.14]} par={[0, 0]} dim={0.26} blur={2} tint={PINK} />
    {vignette(0.66)}
    <ThumbWorld />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,7,20,0) 58%, rgba(3,7,20,0.86) 70%, rgba(3,7,20,0.92) 100%)" }} />
    <div style={{ position: "absolute", left: 80, top: 244, display: "flex" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1170, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <MetalText text="BODA ENTRE" size={186} top="#FFFFFF" mid="#FFF0F6" bot={PINK_L} shineAt={-100} glow={PINK} />
      <div style={{ marginTop: -34 }}>
        <MetalText text="IAs DE OPENAI" size={196} top="#FFF5FA" mid={PINK_L} bot="#FF3F8F" shineAt={-100} glow={PINK} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1566, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 80, lineHeight: 1.14, color: "#1d1403", background: `linear-gradient(180deg, ${GOLD_L}, ${GOLD})`, padding: "0 36px 5px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${GOLD}aa`, whiteSpace: "nowrap" }}>Y LAS HA APAGADO</div>
    </div>
    <AiImageNote top={1690} text="FONDO GENERADO CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: LemaScene, Enter: glitchIn, overlap: TEAR, sfx: null },
  { key: "tarea", firstSeg: "tarea", C: Tarea, Enter: portalIn, overlap: TEAR, sfx: null },
  { key: "hija", firstSeg: "hija", C: Hija, Enter: glitchBack, overlap: TEAR, sfx: null },
  { key: "boda", firstSeg: "boda", C: Boda, Enter: irisIn, overlap: TEAR, sfx: null },
  { key: "causa", firstSeg: "causa", C: Causa, Enter: tapeIn, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: scanIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: curtainIn, overlap: TEAR, sfx: null }, // incluye el cierre
];

const CUTS: [string, string, number][] = [
  ["lema", TRANS_SFX.glitch, 0.46],
  ["tarea", TRANS_SFX.portal, 0.5],
  ["hija", TRANS_SFX.glitch, 0.4],
  ["boda", TRANS_SFX.iris, 0.5],
  ["causa", TRANS_SFX.tape, 0.5],
  ["util", TRANS_SFX.scan, 0.46],
  ["opinion", TRANS_SFX.curtain, 0.5],
];
export const SfxCues: React.FC = () => {
  const g = (id: string, f: number) => (id === "hook" ? 0 : sceneF(id)) + f;
  const cue = (id: string, f: number, src: string, volume: number) => <Sfx key={`${id}-${f}-${src}`} at={g(id, f)} src={src} volume={volume} />;
  return (
    <>
      {CUTS.map(([id, src, v]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={v} />
      ))}
      {/* gancho: clic del interruptor, apagón, vuelve la luz, la boda y la «hija» */}
      {cue("hook", 0, "boom", 0.4)}
      {cue("hook", HK.apaga + 2, "lock", 0.5)}
      {cue("hook", HK.apaga + 4, "impact", 0.44)}
      {cue("hook", HK.apaga + 6, "whoosh_down", 0.36)}
      {cue("hook", HK.ia - 2, "pop", 0.3)}
      {cue("hook", HK.age - 3, "magic", 0.4)}
      {cue("hook", HK.cel - 2, "stamp", 0.34)}
      {cue("hook", HK.boda, "crown", 0.36)}
      {cue("hook", HK.crea - 1, "whoosh", 0.3)}
      {cue("hook", HK.hija - 1, "impact", 0.36)}
      {cue("hook", HK.hija, "pop", 0.44)}
      {/* lema */}
      {cue("lema", LM.menos - 1, "stamp", 0.44)}
      {cue("lema", LM.min, "ding", 0.26)}
      {/* la tarea: trabajo, giro y versos */}
      {cue("tarea", 4, "pop", 0.26)}
      {[0, 4, 8, 12].map((k) => cue("tarea", TA.opt + k, "tick", 0.22))}
      {cue("tarea", TA.chips, "blip", 0.34)}
      {cue("tarea", TA.pero - 1, "whoosh", 0.36)}
      {[0, 5, 10].map((k) => cue("tarea", TA.esc + k, "snap", 0.24))}
      {cue("tarea", TA.poe, "magic", 0.34)}
      {cue("tarea", TA.can, "ding", 0.3)}
      {/* la «hija» */}
      {cue("hija", 2, "riser", 0.3)}
      {cue("hija", H_POP, "impact", 0.42)}
      {cue("hija", H_POP, "pop", 0.4)}
      {cue("hija", HI.su - 2, "crown", 0.38)}
      {/* la boda */}
      {cue("boda", BO.inv - 3, "whoosh", 0.34)}
      {cue("boda", BO.inv + 9, "stamp", 0.32)}
      {cue("boda", BO.emp - 2, "pop", 0.28)}
      {cue("boda", BO.var - 6, "whoosh", 0.28)}
      {cue("boda", BO.var + 2, "shimmer", 0.34)}
      {cue("boda", BO.fun - 2, "stamp", 0.32)}
      {cue("boda", BO.sie, "crown", 0.38)}
      {/* el error humano */}
      {cue("causa", CA.err - 1, "lock", 0.5)}
      {cue("causa", CA.err + 1, "impact", 0.4)}
      {cue("causa", CA.hum + 10, "stamp", 0.44)}
      {cue("causa", CA.acc - 2, "whoosh", 0.3)}
      {cue("causa", CA.net, "blip", 0.34)}
      {/* lo útil */}
      {cue("util", 2, "pop", 0.3)}
      {cue("util", UT.no + 4, "stamp", 0.36)}
      {cue("util", UT.gpt, "ding", 0.32)}
      {cue("util", UT.int - 3, "lock", 0.44)}
      {cue("util", UT.int + 1, "whoosh_down", 0.32)}
      {[0, 5, 10].map((k) => cue("util", UT.int + 4 + k, "tick", 0.34))}
      {cue("util", UT.oai - 2, "pop", 0.3)}
      {/* opinión y cierre */}
      {cue("opinion", OP.boda + 3, "stamp", 0.3)}
      {cue("opinion", OP.gra, "pop", 0.3)}
      {cue("opinion", O_SW + 1, "whoosh", 0.32)}
      {cue("opinion", OP.fal, "lock", 0.4)}
      {cue("opinion", OP.nin + 3, "impact", 0.42)}
      {cue("opinion", OF - 1, "whoosh", 0.32)}
      {[CI.risa + 7, CI.miedo + 6].map((f) => cue("opinion", f, "pop", 0.42))}
      {cue("opinion", CI.te - 2, "impact", 0.36)}
      {cue("opinion", CI.com, "pop", 0.4)}
    </>
  );
};
