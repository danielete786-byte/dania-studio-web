/**
 * HISTORIA: «Anthropic lanza Claude Opus 5.6, y ya lidera el ranking de inteligencia» (IA · 21 dic 2026). VÍDEO ESPECIAL.
 * - El 21 de diciembre Anthropic lanzó Claude Opus 5.6 (y Sonnet 5.6) al mismo precio que Opus 5.5: 4 $ / 20 $ por millón de
 *   tokens de entrada / salida. Lidera el Artificial Analysis Intelligence Index v5.1 con 65 puntos; detrás, Claude Fable 5.2
 *   (62), GPT-6.3 Astra (61) y Gemini 4 Neon (59).
 * - Claude 3D Builds (beta en Pro, Max y Ultra): describes un objeto, crea el modelo 3D y lo exportas para fabricarlo o
 *   imprimirlo. La vitrina LED de pared es uno de los ejemplos oficiales.
 * - Prueba de Anthropic: puzle con el ratón, mismo tiempo y sin la imagen guía: 5 de 5; Opus 5.5, 0 de 5.
 * - La polémica: un clasificador pasa a Opus 5.5 el trabajo de preentrenamiento de modelos (Anthropic calcula «menos del
 *   0,1 % de las sesiones»); Clément Delangue, CEO de Hugging Face, lo llamó «una muy mala decisión».
 * - Lo útil: promoción navideña del 21 dic al 3 ene. (16:00 hora del Pacífico): el uso cuenta la mitad en Pro, Max, Ultra,
 *   Team y Enterprise por asiento, sin activar nada, con cuentas creadas antes del 21 dic.; además, un reinicio de límites
 *   gratis en Ajustes > Uso hasta el 25 dic. a las 8:59 (hora peninsular).
 * - Para ser justos: Gemini 4 Neon le gana en AutomationBench 1.5 (71 % a 63 %).
 * Fuentes: anthropic.com/claude-opus-5-6-and-sonnet-5-6, support.claude.com (promoción navideña 2026), Artificial Analysis,
 * The Decoder, Quartz, The New Stack, VentureBeat y MacRumors.
 *
 * Estilo: «todo se imprime en 3D». Mundos 3D a pantalla completa con cámara en movimiento (print3d.tsx + props3d.tsx) sobre
 * fotos UHD generadas con IA: logo de Claude impreso capa a capa, letras que caen sobre la cama de impresión, corona; aro de
 * filamento que se atraviesa («portal»); torres impresas a la vez hasta su puntuación (eje desde cero); vitrina LED que se
 * imprime, se enciende y se despieza; puzle con foto que se monta y se cae; barrera y desvío («tape»); regalo con «×2»
 * (nieve y confeti); escenario con telón («curtain») y la corona que no se decide. Música a medida: tts/score.py.
 * Logos reales: node src/tools/logos.mjs claude anthropic openai gemini huggingface
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { CommentBubble } from "./art";
import { useShake } from "./components";
import { EASE_BACK, Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, msToF, popSpring, seg, wordF } from "./lib";
import { Glow3D, V3 } from "./models3d";
import { BrandLogo, GtaFx, HookBadge, MONO, NewsBar, SceneDef, SceneProps } from "./news";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { Bed3D, Cam, pla, printable, Printer3D, PrintSparks, projectCam, Reflect3D, Text3D, textGeo, usePrint, World3D } from "./print3d";
import { Barrier3D, BrandLogo3D, Confetti3D, Crown3D, DetourSign3D, Gift3D, Jigsaw3D, jigsawPlan, LedCase3D, mix3, Pedestal3D, Piece3D, Pointer3D, PriceTag3D, RingTimer3D, Snow3D } from "./props3d";
import { makeEnter, PORTAL, TRANS_SFX } from "./transitions";

const IMG = "2026-12-21-opus-5-6"; // fotos de ./img.sh stories/2026-12-21-opus-5-6 (prompts en script.json → "imagenes")
const PI = Math.PI;

// ---------- colores ----------
const CLAY = "#D97757"; // arcilla de Claude
const CLAY_L = "#FFC7A8";
const CLAY_XL = "#FFEBDD";
const CREAM = "#FFF3E6";
const HOT = "#FF7A2E";
const TEAL = "#3FC7D9";
const GEM = "#4E8BFF"; // Gemini
const OAI = "#E9E4DB"; // OpenAI (logo de una tinta)
const YES = "#2ECC71";
const NO = "#FF4D4D";
const GOLD = "#F7B733";
const GOLD_L = "#FFE08A";
const EMB: [string, string, string] = ["#FFF4E4", "#FFB37A", "#D9572E"];

// ---------- tiempos (fotogramas dentro de cada escena) ----------
const st = (id: string) => (id === "hook" ? 0 : seg(id).startMs - 160);
const W = (id: string, q: string, n = 0) => wordF(id, q, st(id), n);
const len = (a: string, b: string) => msToF(st(b)) - msToF(st(a));

const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={6} label="NOTICIA IA" date="21 DIC" />;

// ---------- transiciones ----------
const printUp = makeEnter("print", 1, HOT, CLAY_L);
const printDown = makeEnter("print", -1, HOT, CLAY_L);
const portalIn = makeEnter("portal", 1, CLAY, CLAY_L);
const tapeIn = makeEnter("tape", 1, "#FF8A1F", "#FFE3B8");
const curtainIn = makeEnter("curtain", 1, "#8E2F1B", "#F2B45A");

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
const keys = (f: number, xs: number[], ys: number[], easing = Easing.bezier(0.45, 0, 0.3, 1)) => interpolate(f, xs, ys, { ...clamp, easing });

// ---------- piezas 2D ----------
const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(20,10,6,0.86)",
  border = CLAY_L,
  size = 38,
  glow = CLAY,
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
/** Titular metálico centrado que cae en `at` y (si se pide) sale en `out`. */
const Title: React.FC<{ text: string; at: number; size: number; top: number; out?: number; tone?: "clay" | "gold" | "red" | "white"; shine?: number }> = ({ text, at, size, top, out = 1e6, tone = "white", shine }) => {
  const frame = useCurrentFrame();
  if (frame >= out + 5) return null;
  const c = { clay: ["#FFF6EE", CLAY_L, CLAY], gold: ["#FFFBEA", GOLD_L, "#E08A1E"], red: ["#FFF1EC", "#FF9C86", "#F0412B"], white: ["#FFFFFF", "#FFF3EA", "#EBC4AE"] }[tone];
  const g = { clay: CLAY, gold: GOLD, red: "#FF3B2B", white: "rgba(217,119,87,0.75)" }[tone];
  const o = lerp(frame, out, out + 5, 0, 1, Easing.in(Easing.quad));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", translate: `0 ${-60 * o}px`, opacity: 1 - o }}>
      <Slam at={at} from={1.9} dur={6}>
        <MetalText text={text} size={size} top={c[0]} mid={c[1]} bot={c[2]} shineAt={shine ?? at + 8} glow={g} />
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
    <path d="M 40 20 a 13 13 0 0 1 26 0 V 74 l 6 -1 a 12 12 0 0 1 14 9 l 5 0 a 12 12 0 0 1 13 9 l 4 0 a 12 12 0 0 1 12 13 l -2 26 a 34 34 0 0 1 -34 32 H 68 a 34 34 0 0 1 -28 -15 L 14 108 a 12 12 0 0 1 18 -16 l 8 8 Z" fill="#fff" stroke="#1b120d" strokeWidth={7} strokeLinejoin="round" />
  </svg>
);
/** `top` 160: por encima de las tildes del titular (en el gancho, 184: ahí la fecha ocupa ese sitio). */
const Note: React.FC<{ text?: string; top?: number }> = ({ text = "FONDO GENERADO CON IA", top = 160 }) => <AiImageNote top={top} align="right" text={text} />;
const vignette = (k = 0.7) => <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(12,5,3,${k}) 0%, rgba(12,5,3,0) 26%, rgba(12,5,3,0) 60%, rgba(12,5,3,${k * 1.1}) 78%, rgba(12,5,3,${k * 1.15}) 100%)` }} />;

/** Banda oscura y difusa detrás de los subtítulos (y 1290-1470): se pone encima del mundo 3D para apagar los reflejos. */
const capShade = (k = 0.5) => <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(8,3,2,0) 62.5%, rgba(8,3,2,${k}) 68%, rgba(8,3,2,${k}) 77%, rgba(8,3,2,0) 87%)` }} />;

// =====================================================================
// 1. GANCHO — la boquilla imprime el logo real de Claude; en «Opus» la pieza está lista, salta y caen las letras «OPUS 5.6»
//    sobre la cama; en «lidera» cae la corona: n.º 1 con 65 puntos
// =====================================================================
const HK = { opus: W("hook", "opus"), num: W("hook", "56"), lead: W("hook", "lidera"), intel: W("hook", "inteligencia"), end: len("hook", "lema") };
const LS = 1.66; // lado del logo
const LY = LS / 2 + 0.03;
const TX = 0.6; // altura de las letras
const FLOOR = 1180;
const SC = 0.78; // al saltar, el logo encoge un poco para dejar sitio a la corona
const LUP = 0.57; // altura del salto
const hookH = (f: number) => interpolate(f, [0, HK.opus - 1], [0.84, LS + 0.08], { ...clamp, easing: Easing.bezier(0.3, 0, 0.62, 1) });
const hookTip = (f: number): V3 => {
  const h = hookH(f);
  const r = Math.sqrt(Math.max(0.012, (LS / 2) ** 2 - (h - LY) ** 2));
  return [Math.sin(f * 1.35) * r, h, 0.1 * Math.sin(f * 2.3)];
};
const hookCam = (f: number): Cam => {
  const a = keys(f, [-10, HK.opus, HK.opus + 26, HK.lead, HK.end + 10], [-0.72, -0.34, -0.1, 0.06, 0.24], Easing.linear);
  const d = keys(f, [0, HK.opus - 2, HK.opus + 15], [5.7, 6.5, 10]) - 0.35 * lerp(f, HK.lead - 4, HK.lead + 5, 0, 1, EASE_MOVE);
  const h = keys(f, [0, HK.opus, HK.opus + 18, HK.end], [1.75, 1.5, 1.5, 1.15]);
  return orbit(a, d, h, FLOOR);
};
const HookWorld: React.FC = () => {
  const f = useCurrentFrame();
  const done = f >= HK.opus - 1;
  const h = done ? 99 : hookH(f);
  const on = interpolate(f, [HK.opus - 1, HK.opus + 5], [1, 0], clamp);
  const u = usePrint(h, on, { layers: 34 });
  const um = usePrint(h, on, { layers: 34, mirror: true });
  const jump = lerp(f, HK.opus, HK.opus + 14, 0, 1, EASE_BACK);
  const spin = 2 * PI * lerp(f, HK.opus, HK.opus + 26, 0, 1, Easing.out(Easing.cubic));
  const nod = Math.sin(interpolate(f, [HK.lead + 2, HK.lead + 12], [0, PI], clamp)) * -0.09;
  const ly = LY + jump * LUP + (done ? 0.025 * Math.sin((f - HK.opus) / 13) : 0) + nod;
  const cream = useMemo(() => new THREE.MeshPhysicalMaterial({ color: CREAM, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.15, envMapIntensity: 0.8 }), []);
  const clay = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#F0733F", roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, emissive: "#C2410C", emissiveIntensity: 0.32 }), []);
  const t1 = textGeo("OPUS", { size: TX, depth: 0.24, bevel: 0.028 });
  const t2 = textGeo("5.6", { size: TX, depth: 0.24, bevel: 0.028 });
  const gap = TX * 0.3;
  const x1 = -(t2.w + gap) / 2;
  const x2 = (t1.w + gap) / 2;
  const lift = 5 * lerp(f, HK.opus, HK.opus + 13, 0, 1, Easing.in(Easing.quad));
  const tip = hookTip(Math.min(f, HK.opus - 1));
  const cr = lerp(f, HK.lead - 7, HK.lead + 1, 0, 1, Easing.in(Easing.quad));
  const bounce = Math.abs(Math.sin(interpolate(f, [HK.lead + 1, HK.lead + 10], [0, PI], clamp))) * 0.12;
  const sweep = interpolate(f, [HK.num + 10, HK.num + 32], [-3.4, 3.4], clamp);
  const cam = hookCam(f);
  const k = 1 - (1 - SC) * Math.min(1, jump);
  const tz = 0.5; // las letras van delante; se corrige su x para que la órbita no las saque de cuadro
  const tx = (tz * cam.cam[0] * 0.85) / cam.cam[2];
  return (
    <World3D {...cam} warm="#FF8A4A" env={0.55} sunK={0.9} sun={[2.5, 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.3} size={15}>
        {(m) => (
          <>
            <group position={[0, ly, -0.1]} rotation={[0, done ? spin + 0.12 * Math.sin((f - HK.opus) / 20) : 0, 0]} scale={k}>
              <BrandLogo3D slug="claude" size={LS} depth={0.4} u={m ? um : u} holo="#8FE6FF" t={f} rough={0.34} metal={0.1} glow={0.12} />
            </group>
            {f < HK.opus + 14 ? <Printer3D h={hookH(f)} x={tip[0]} z={tip[2]} on={on} lift={lift} span={0.9} /> : null}
            {done ? (
              <>
                <Text3D text="OPUS" material={cream} at={HK.opus} stagger={2} size={TX} depth={0.24} bevel={0.028} position={[x1 + tx, TX / 2 + 0.02, tz]} />
                <Text3D text="5.6" material={clay} at={HK.num - 2} stagger={3} size={TX} depth={0.24} bevel={0.028} position={[x2 + tx, TX / 2 + 0.02, tz]} />
              </>
            ) : null}
            {f >= HK.lead - 7 ? (
              <group position={[0, ly + (LS / 2) * SC - 0.07 + (1 - cr) * 3.4 + bounce, -0.1]} rotation={[0.16, f / 26, -0.07 + 0.03 * Math.sin(f / 9)]} scale={0.54}>
                <Crown3D glow={0.8} gems={[CLAY, TEAL]} />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Bed3D w={4.2} d={3} glow={0.7} />
      <PrintSparks from={-14} to={HK.opus - 2} tip={hookTip} rate={3} />
      {done ? <Glow3D color={HOT} size={3.6} position={[0, ly, -0.8]} opacity={0.42 + 0.3 * Math.exp(-(f - HK.opus) / 7)} /> : null}
      <pointLight position={[sweep, 0.9, 2.6]} color="#fff4e6" intensity={f > HK.num + 10 && f < HK.num + 32 ? 9 : 0} distance={4} />
      {f >= HK.lead ? <pointLight position={[0, ly + 1.7, 1.2]} color={GOLD_L} intensity={5} distance={4} /> : null}
    </World3D>
  );
};
const Hook: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(HK.opus, 9, 16);
  const b = useShake(HK.lead + 1, 11, 20);
  const cam = hookCam(f);
  const at = (p: V3) => projectCam(p, cam);
  const lo = at([0, LY + LUP, 0]);
  const pct = Math.round(100 * Math.min(1, hookH(f) / (LS + 0.08)));
  const l1 = projectCam([-0.7, 0.1, 0.6], hookCam(HK.opus + 8));
  const l2 = projectCam([0.95, 0.1, 0.6], hookCam(HK.num + 6));
  const cr = projectCam([0, LY + LUP + (LS / 2) * SC, 0], hookCam(HK.lead));
  return (
    <AbsoluteFill style={{ translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <UhdPhoto dir={IMG} name="taller" dur={dur} zoom={[1.3, 1.08]} par={[-30, 24]} dim={0.34} blur={3} tint={HOT} />
      {vignette(0.62)}
      {f >= HK.lead ? <SpeedLines cx={540} cy={620} opacity={lerp(f, HK.lead, HK.lead + 6, 0, 0.7)} /> : null}
      <HookWorld />
      {capShade(0.45)}
      <Embers n={34} seed="hk" size={0.8} speed={1.7} palette={EMB} />
      <Shockwave at={HK.opus} x={lo.x} y={lo.y} color={CLAY_L} max={820} />
      <Sparks at={HK.opus + 6} x={l1.x} y={l1.y} seed="l1" n={26} speed={20} colors={["#fff", CLAY_L, HOT]} />
      <Sparks at={HK.num + 4} x={l2.x} y={l2.y} seed="l2" n={30} speed={24} colors={["#fff", CLAY_L, HOT]} />
      <Shockwave at={HK.lead + 1} x={cr.x} y={cr.y} color={GOLD} max={700} width={30} />
      <Sparks at={HK.lead + 1} x={cr.x} y={cr.y} seed="cr" n={46} speed={34} colors={[GOLD_L, "#fff", GOLD]} />
      <WhiteFlash at={HK.opus} peak={0.5} dur={8} />
      <WhiteFlash at={HK.lead + 1} peak={0.3} dur={6} />
      <HookBadge label="ÚLTIMA HORA" date="21 DIC 2026" />
      <Note top={184} />
      <Title text="ANTHROPIC LANZA" at={-6} size={128} top={222} out={HK.lead - 4} shine={4} />
      {f < HK.opus + 2 ? (
        <div style={{ position: "absolute", left: 130, right: 130, top: 384, fontFamily: MONO, fontWeight: 700, fontSize: 34, color: CLAY_XL, opacity: interpolate(f, [HK.opus - 3, HK.opus + 2], [1, 0], clamp), textShadow: "0 2px 8px #000" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>IMPRIMIENDO CLAUDE OPUS 5.6</span>
            <span>{pct} %</span>
          </div>
          <div style={{ marginTop: 8, height: 12, borderRadius: 6, background: "rgba(255,235,220,0.2)", overflow: "hidden" }}>
            <div style={{ width: `${pct}%`, height: "100%", background: `linear-gradient(90deg, ${CLAY}, ${CLAY_L})`, boxShadow: `0 0 20px ${HOT}` }} />
          </div>
        </div>
      ) : null}
      {f < HK.lead ? (
        <Pill at={HK.num + 18} size={36} style={{ position: "absolute", left: 0, right: 0, top: 372, opacity: f >= HK.num + 18 ? interpolate(f, [HK.lead - 5, HK.lead - 1], [1, 0], clamp) : 0 }}>
          <BrandLogo slug="claude" size={40} /> SU NUEVO MODELO DE IA
        </Pill>
      ) : null}
      <Title text="N.º 1 EN INTELIGENCIA" at={HK.lead} size={112} top={226} tone="gold" shine={HK.lead + 12} />
      <Pill at={HK.intel - 6} size={35} border={GOLD_L} glow={GOLD} style={{ position: "absolute", left: 0, right: 0, top: 1214 }}>
        <span style={{ color: GOLD_L }}>65 PUNTOS</span> · ARTIFICIAL ANALYSIS
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — cronómetro de filamento al rojo; alrededor orbitan las piezas de las que va el vídeo
// =====================================================================
const LM = { menos: W("lema", "menos"), min: W("lema", "minuto"), dur: len("lema", "ranking") };
const RS = PORTAL.r; // 1 unidad = radio del aro
const LCAM_D = 1920 / (2 * RS * Math.tan((17 * PI) / 180));
const LCAM: Cam = { cam: [0, 0, LCAM_D], look: [0, 0, 0], fov: 34 };
const LYC = (960 - PORTAL.y) / RS;
const LemaWorld: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [-4, LM.dur - 4], [0, 1], { ...clamp, easing: Easing.bezier(0.4, 0, 0.5, 1) });
  const full = usePrint(99, 0);
  const cream = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#D9B9A2", roughness: 0.5, clearcoat: 0.2, envMapIntensity: 0.4 }), []);
  const clay = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#F0733F", roughness: 0.28, clearcoat: 1, emissive: "#C2410C", emissiveIntensity: 0.4 }), []);
  const items: React.ReactNode[] = [
    <group key="c" scale={0.42} position={[0, -0.16, 0]} rotation={[0.3, f / 16, 0]}>
      <Crown3D glow={0.6} />
    </group>,
    <group key="v" scale={0.2} position={[0, -0.29, 0]} rotation={[0, Math.sin(f / 9) * 0.6, 0]}>
      <LedCase3D u={full} led={1} glass={0} holo="" />
    </group>,
    <group key="p" scale={0.42} rotation={[0.2, f / 14, 0.3]}>
      <Piece3D color={TEAL} />
    </group>,
    <group key="d" scale={0.24} rotation={[0, Math.sin(f / 8 + 1) * 0.5, 0]}>
      <DetourSign3D />
    </group>,
    <group key="g" scale={0.27} position={[0, -0.2, 0]} rotation={[0.15, f / 18, 0]}>
      <Gift3D open={0} />
    </group>,
  ];
  const pulse = 1 + 0.06 * Math.exp(-Math.max(0, f - LM.menos) / 5) * (f >= LM.menos ? 1 : 0);
  return (
    <World3D {...LCAM} warm="#FF8A4A" env={0.65} sunK={1.1} bloom={0.8}>
      <group position={[0, LYC, 0]} scale={pulse}>
        <RingTimer3D p={p} r={1} color="#FF7440" light={CLAY_L} />
        <Text3D text="<1" at={-2} stagger={2} mode="flip" material={clay} size={0.7} depth={0.18} bevel={0.024} position={[0, 0.17, 0.05]} rotation={[0, Math.sin(f / 15) * 0.22, 0]} />
        <Text3D text="MIN" at={2} stagger={1} mode="rise" material={cream} size={0.27} depth={0.06} bevel={0.01} position={[0, -0.38, 0.05]} rotation={[0, Math.sin(f / 15) * 0.14, 0]} />
        {items.map((it, i) => {
          const a = f / 21 + (i / items.length) * PI * 2 + 0.5;
          const s = popSpring(f, 30, 1 + i * 2);
          const z = Math.sin(a) * 1.7;
          return (
            <group key={i} position={[Math.cos(a) * 1.6, -0.08 - Math.sin(a) * 0.86, z]} scale={s * 0.92}>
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
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 60% at 50% ${PORTAL.y}px, #4a2012 0%, #1d0d08 52%, #080403 100%)` }}>
      <SpeedLines cx={PORTAL.x} cy={PORTAL.y} opacity={0.75} />
      <Embers n={30} seed="lm" size={0.9} speed={2.4} palette={EMB} />
      <LemaWorld />
      <Shockwave at={LM.menos} x={PORTAL.x} y={PORTAL.y} color={CLAY_L} max={760} width={26} />
      <Sparks at={LM.menos} x={540} y={1150} seed="lm2" n={30} speed={26} colors={["#fff", CLAY_L, HOT]} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1004, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1.1, color: "#fff", textShadow: `0 5px 0 ${C.ink}`, scale: String(popSpring(f, 30, 1)) }}>TE LO CUENTO EN</div>
        <Slam at={LM.menos - 3} from={2.2} dur={6}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 116, lineHeight: 1.16, color: "#1d0d08", background: `linear-gradient(180deg, ${CLAY_XL}, ${CLAY_L} 55%, #F08A5C)`, padding: "0 34px 6px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${CLAY}`, whiteSpace: "nowrap" }}>MENOS DE 1 MINUTO</div>
        </Slam>
      </div>
      <WhiteFlash at={dur - 1} peak={0.25} dur={5} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. RANKING — cuatro torres que se imprimen a la vez desde cero; cada una se detiene en su puntuación real
// =====================================================================
const RK = { gpt: W("ranking", "gpt"), gem: W("ranking", "gemini"), sin: W("ranking", "sin"), precio: W("ranking", "precio"), dur: len("ranking", "demo") };
const K_H = 1.8 / 65; // unidades por punto (el eje empieza en 0)
type Tower = { slug: string; name: string; score: number; body: string; ink: string; col?: string; x: number };
const TW: Tower[] = [
  { slug: "gemini", name: "GEMINI 4 NEON", score: 59, body: "#2B4C9C", ink: "#E8F0FF", x: -1.14 },
  { slug: "openai", name: "GPT-6.3 ASTRA", score: 61, body: "#35332F", ink: "#F6F1E8", col: OAI, x: -0.38 },
  { slug: "claude", name: "CLAUDE FABLE 5.2", score: 62, body: "#8A4631", ink: "#FFEFE4", x: 0.38 },
  { slug: "claude", name: "CLAUDE OPUS 5.6", score: 65, body: "#DB5526", ink: "#FFFFFF", x: 1.14 },
];
const R_IN = 3;
const rankS = (f: number) => interpolate(f, [R_IN, 24, 34, 47], [0, 58, 61.6, 65], { ...clamp, easing: Easing.bezier(0.3, 0.1, 0.5, 1) }); // puntos impresos
const R_END = 47;
const stopF = (score: number) => {
  for (let f = 0; f <= R_END; f++) if (rankS(f) >= score - 0.02) return f;
  return R_END;
};
const rankCam = (f: number): Cam => {
  const d = keys(f, [0, 30, R_END + 4, RK.dur], [7.6, 8.8, 9.5, 9.2]);
  const a = keys(f, [0, RK.dur + 10], [0.42, -0.1], Easing.bezier(0.3, 0, 0.5, 1));
  return orbit(a, d, keys(f, [0, 40, RK.dur], [0.5, 1.9, 2.1]), 1226);
};
const TowerMesh: React.FC<{ t: Tower; u: ReturnType<typeof usePrint> }> = ({ t, u }) => {
  const h = t.score * K_H;
  const geo = useMemo(() => new THREE.BoxGeometry(0.6, h, 0.52).translate(0, h / 2, 0), [h]);
  const body = useMemo(() => printable(pla(t.body, { roughness: 0.38, envMapIntensity: 0.75 }), u), [t.body, u]);
  const ink = useMemo(() => printable(pla(t.ink, { roughness: 0.4, envMapIntensity: 0.6, emissive: t.ink, emissiveIntensity: 0.12 }), u), [t.ink, u]);
  const w1 = textGeo(t.name, { size: 0.2, depth: 0.05, bevel: 0.008 }).w;
  const k = Math.min(1, 1.1 / w1);
  return (
    <group position={[t.x, 0, 0]}>
      <mesh geometry={geo} material={body} />
      <Text3D text={t.name} material={ink} mode="none" size={0.2} depth={0.05} bevel={0.008} position={[0, 0.07 + 1.12 / 2, 0.27]} rotation={[0, 0, PI / 2]} scale={k} />
    </group>
  );
};
const RankWorld: React.FC = () => {
  const f = useCurrentFrame();
  const s = rankS(f);
  const h = f >= R_END ? 99 : s * K_H;
  const hot = interpolate(f, [R_END, R_END + 7], [1, 0], clamp);
  const u = usePrint(h, hot, { layers: 30 });
  const um = usePrint(h, hot, { layers: 30, mirror: true });
  const cam = rankCam(f);
  const num = useMemo(() => TW.map((t) => new THREE.MeshPhysicalMaterial({ color: t.score === 65 ? "#FFFFFF" : t.ink, roughness: 0.3, clearcoat: 1, emissive: t.ink, emissiveIntensity: 0.2, envMapIntensity: 0.6 })), []);
  const drop = lerp(f, RK.sin - 4, RK.sin + 6, 0, 1, EASE_BACK);
  const swing = f > RK.sin ? 0.2 * Math.cos((f - RK.sin) / 4.6) * Math.exp(-(f - RK.sin) / 15) : 0.1;
  const nx = Math.sin(f * 1.5) * 1.35;
  return (
    <World3D {...cam} warm="#FFA46A" cool="#8FC4FF" env={0.62} sunK={1.15} sun={[-4, 5, 7]} bloom={0.5}>
      <Reflect3D y={0} strength={0.35} size={13} color="#1a0f0b">
        {(m) => (
          <>
            {TW.map((t) => (
              <TowerMesh key={t.name} t={t} u={m ? um : u} />
            ))}
            {TW.map((t, i) => {
              const sf = stopF(t.score);
              const y = Math.min(s, t.score) * K_H;
              const hit = f >= sf ? Math.sin(interpolate(f, [sf, sf + 8], [0, PI], clamp)) * 0.12 : 0;
              const said = t.slug === "openai" ? RK.gpt : t.slug === "gemini" ? RK.gem : -99;
              const pop = f >= said ? 1 + 0.42 * Math.sin(interpolate(f, [said, said + 13], [0, PI], clamp)) : 1;
              const win = t.score === 65 ? 1 + 0.16 * lerp(f, R_END, R_END + 8, 0, 1, EASE_BACK) : 1;
              return (
                <group key={i}>
                  <group position={[t.x, y + 0.34 + hit + 0.015 * Math.sin(f / 9 + i), 0.02]} rotation={[0, 0.35 * Math.sin(f / 13 + i * 1.4) + (f >= sf ? 2 * PI * lerp(f, sf, sf + 16, 0, 1, Easing.out(Easing.cubic)) : 0), 0]} scale={popSpring(f, 30, i) * pop * win}>
                    <BrandLogo3D slug={t.slug} size={0.44} depth={0.11} color={t.col} rough={0.32} metal={0.12} glow={0.14} />
                  </group>
                  {f >= sf ? <Text3D text={String(t.score)} at={sf} stagger={1} mode="flip" material={num[i]} size={0.29} depth={0.07} bevel={0.012} position={[t.x, t.score * K_H - 0.2, 0.29]} scale={pop} /> : null}
                </group>
              );
            })}
            {f < R_END + 12 ? <Printer3D h={s * K_H} x={nx} span={1.5} half={2.7} on={hot} lift={0.02 + 4 * lerp(f, R_END, R_END + 11, 0, 1, Easing.in(Easing.quad))} /> : null}
          </>
        )}
      </Reflect3D>
      <PrintSparks from={R_IN} to={R_END - 1} tip={(g) => [Math.sin(g * 1.5) * 1.35, rankS(g) * K_H, 0.25]} rate={3} seed="rk" />
      {f >= R_END ? <Glow3D color={GOLD} size={2.3} position={[1.14, 65 * K_H + 0.36, -0.4]} opacity={0.75} /> : null}
      {f >= RK.sin - 4 ? (
        <group position={[-0.08, 0.66 + (1 - drop) * 3.2 + 1.96, 1.1]} scale={0.8} rotation={[0, 0.04, 0]}>
          <PriceTag3D title="MISMO PRECIO" sub="4 $ / 20 $ · MILLÓN DE TOKENS" swing={swing} />
        </group>
      ) : null}
    </World3D>
  );
};
const Ranking: React.FC<SceneProps> = ({ dur }) => {
  const cam = rankCam(R_END);
  const top = projectCam([1.14, 65 * K_H + 0.36, 0], cam);
  const sh = useShake(R_END, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="cumbre" dur={dur} zoom={[1.28, 1.08]} par={[-34, 30]} pan={[0, 30]} dim={0.14} tint={CLAY} />
      {vignette(0.6)}
      <RankWorld />
      {capShade(0.5)}
      <Shockwave at={R_END} x={top.x} y={top.y} color={GOLD} max={620} width={28} />
      <Sparks at={R_END} x={top.x} y={top.y} seed="rk1" n={44} speed={32} colors={[GOLD_L, "#fff", HOT]} />
      <Bar active={1} />
      <Note />
      <Title text="ÍNDICE DE INTELIGENCIA" at={3} size={104} top={222} tone="white" />
      <Pill at={8} size={30} style={{ position: "absolute", left: 0, right: 0, top: 346 }}>
        ARTIFICIAL ANALYSIS · 21 DIC
      </Pill>
      <Pill at={RK.precio - 6} size={31} bg="rgba(20,10,6,0.9)" border="#FFE59A" glow={GOLD} style={{ position: "absolute", left: 0, right: 0, top: 1176 }}>
        IGUAL QUE OPUS 5.5 <span style={{ opacity: 0.75, fontWeight: 800 }}>(entrada / salida)</span>
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. DEMO — Claude 3D Builds: del texto a la vitrina LED impresa, encendida y despiezada
// =====================================================================
const DM = { obj: W("demo", "objetos"), d3: W("demo", "3d"), listos: W("demo", "listos"), imp: W("demo", "imprimir"), dur: len("demo", "puzle") };
const CASE_S = 0.84;
const demoCam = (f: number): Cam => {
  const e = keys(f, [DM.listos - 2, DM.listos + 9, DM.imp - 2, DM.imp + 7], [0, 1, 1, 0]);
  const d = keys(f, [0, 34], [8.0, 10.6]) + e * 1.9;
  const a = keys(f, [0, DM.listos, DM.listos + 14, DM.dur], [-0.5, 0.2, 0.52, 0.12], Easing.inOut(Easing.sin));
  return orbit(a, d, 1.9 + e * 0.5, 1206);
};
const demoEx = (f: number) => keys(f, [DM.listos - 1, DM.listos + 10, DM.imp - 1, DM.imp + 7], [0, 1, 1, 0], Easing.bezier(0.5, 0, 0.2, 1));
const D0 = 7;
const D1 = DM.d3 + 8;
const DemoWorld: React.FC = () => {
  const f = useCurrentFrame();
  const h = f >= D1 ? 99 : interpolate(f, [D0, D1], [0.02, 2.95 * CASE_S], clamp);
  const hot = interpolate(f, [D1, D1 + 5], [1, 0], clamp);
  const u = usePrint(h, hot, { layers: 26 });
  const e = demoEx(f);
  const flick = f < D1 ? 0 : f < D1 + 4 ? (f % 2 ? 1 : 0.2) : 1;
  return (
    <World3D {...demoCam(f)} warm="#FF9A5C" env={0.7} sunK={1.5 - 0.55 * flick} sun={[3, 6, 7]} bloom={0.85 - 0.35 * flick}>
      <group scale={CASE_S}>
        <LedCase3D u={u} t={f} explode={e} led={flick} glass={f > D1 ? 0.999 * (1 - e) + 0.001 : 0} />
      </group>
      {f < D1 + 10 ? <Printer3D h={Math.min(2.95 * CASE_S, h)} x={Math.sin(f * 1.4) * 0.86} span={0.95} half={2.6} on={f < D0 - 2 ? 0.4 : hot} lift={4 * lerp(f, D1, D1 + 9, 0, 1, Easing.in(Easing.quad))} /> : null}
      <PrintSparks from={D0} to={D1 - 1} tip={(g) => [Math.sin(g * 1.4) * 0.86, interpolate(g, [D0, D1], [0.02, 2.95 * CASE_S], clamp), 0.2]} rate={3} seed="dm" />
    </World3D>
  );
};
const PROMPT = "Hazme una vitrina LED para la pared";
const Demo: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const n = Math.floor(interpolate(f, [1, D0 + 8], [6, PROMPT.length], clamp));
  const e = demoEx(f);
  const cam = demoCam(f);
  const P = (p: V3) => projectCam([p[0] * CASE_S, p[1] * CASE_S, p[2] * CASE_S], cam);
  const tags = [
    { t: "LUZ LED", p: P([0.7, 2.85 + 0.62, 0.35]), x: 850, y: 505 },
    { t: "ESTANTES", p: P([-0.75, 1.9 + 0.3, 0.6]), x: 190, y: 640 },
    { t: "MARCO", p: P([1.05 + 0.42, 0.9, 0.2]), x: 915, y: 1010 },
  ];
  return (
    <AbsoluteFill>
      <UhdPhoto dir={IMG} name="mesa" dur={dur} zoom={[1.18, 1.05]} par={[-24, 24]} dim={0.3} tint={HOT} />
      {vignette(0.55)}
      <DemoWorld />
      {e > 0.02 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: e }}>
          {tags.map((t) => (
            <g key={t.t}>
              <path d={`M ${t.p.x} ${t.p.y} L ${t.x} ${t.y}`} stroke={CLAY_XL} strokeWidth={4} strokeDasharray={600} strokeDashoffset={600 * (1 - e)} />
              <circle cx={t.p.x} cy={t.p.y} r={9} fill={HOT} stroke="#fff" strokeWidth={4} />
            </g>
          ))}
        </svg>
      ) : null}
      {tags.map((t) => (
        <div key={t.t} style={{ position: "absolute", left: t.x - 130, width: 260, top: t.y - 28, display: "flex", justifyContent: "center", opacity: e, scale: String(0.6 + 0.4 * e) }}>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#2a120a", background: CLAY_XL, borderRadius: 12, padding: "6px 18px", boxShadow: "0 8px 20px rgba(0,0,0,0.5)" }}>{t.t}</div>
        </div>
      ))}
      <Bar active={2} />
      <Note />
      <Title text="CLAUDE 3D BUILDS" at={2} size={106} top={218} tone="white" />
      <div style={{ position: "absolute", left: 90, right: 90, top: 352, display: "flex", justifyContent: "center", scale: String(popSpring(f, 30, 1)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, background: "rgba(255,247,240,0.96)", borderRadius: 30, padding: "16px 28px 16px 20px", boxShadow: `0 0 40px ${CLAY}88, 0 12px 30px rgba(0,0,0,0.55)` }}>
          <BrandLogo slug="claude" size={46} />
          <div style={{ fontFamily: FONT_BODY, fontWeight: 800, fontSize: 37, color: "#2a120a", whiteSpace: "nowrap", minWidth: 740 }}>
            {PROMPT.slice(0, n)}
            <span style={{ opacity: Math.floor(f / 5) % 2 ? 0 : 1, color: CLAY }}>▌</span>
          </div>
        </div>
      </div>
      {f >= DM.imp - 3 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1062, display: "flex", justifyContent: "center" }}>
          <Slam at={DM.imp - 3} from={2} dur={5} rotate={-6}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: FONT_HEAD, fontSize: 84, lineHeight: 1.16, color: "#fff", background: `linear-gradient(180deg, #2FD37A, #178A4A)`, padding: "0 34px 4px 24px", borderRadius: 18, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${YES}88` }}>
              <Check size={64} color="#0f6a37" /> EXPORTA E IMPRIME
            </div>
          </Slam>
        </div>
      ) : null}
      <Pill at={DM.obj} size={31} style={{ position: "absolute", left: 0, right: 0, top: 1186 }}>
        BETA · PLANES PRO, MAX Y ULTRA
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. PUZLE — el puntero coloca las 20 piezas; cinco aciertos de cinco; con el modelo anterior se cae
// =====================================================================
const PZ = { mon: W("puzle", "monto"), five: W("puzle", "5de5"), ant: W("puzle", "el", 1), nin: W("puzle", "ninguna"), dur: len("puzle", "polemica") };
const JC = { cols: 5, rows: 4, w: 2.95, seed: "op56" };
const landF = (i: number) => PZ.mon + 1 + i * ((PZ.five - PZ.mon - 5) / 19);
const puzCam = (f: number): Cam => {
  const a = keys(f, [0, PZ.five, PZ.ant, PZ.dur], [0.42, -0.1, -0.2, 0.05], Easing.inOut(Easing.sin));
  const d = keys(f, [0, PZ.five, PZ.ant, PZ.nin + 12], [9.6, 11.3, 11.1, 11.9]);
  const cam: V3 = [Math.sin(a) * d, -0.5, Math.cos(a) * d];
  return { cam, look: aim(cam, [0, 0, 0], 714), fov: 34 };
};
const PuzWorld: React.FC = () => {
  const f = useCurrentFrame();
  const plan = useMemo(() => jigsawPlan(JC.cols, JC.rows, JC.w, JC.seed), []);
  const hop = [0, 4, 8, 12, 16].reduce((s, k) => s + Math.sin(interpolate(f, [PZ.five + k, PZ.five + k + 4], [0, PI], clamp)) * 0.05, 0);
  // recorrido del puntero: suaviza la ruta entre los sitios donde cae cada pieza
  const at = (g: number): V3 => {
    const n = plan.order.length;
    const k = interpolate(g, [landF(0), landF(n - 1)], [0, n - 1], clamp);
    let x = 0;
    let y = 0;
    let w = 0;
    for (let i = 0; i < n; i++) {
      const q = Math.exp(-((i - k) ** 2) / 0.9);
      x += plan.order[i].px * q;
      y += plan.order[i].py * q;
      w += q;
    }
    return [x / w, y / w, 0.55];
  };
  const leave = lerp(f, PZ.five, PZ.five + 10, 0, 1, EASE_MOVE);
  const ptr = mix3(at(f), [1.75, -1.55, 0.7], leave);
  const board = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#1a110d", roughness: 0.6, clearcoat: 0.5, envMapIntensity: 0.5 }), []);
  const rim = useMemo(() => new THREE.MeshPhysicalMaterial({ color: CLAY, roughness: 0.3, clearcoat: 1, envMapIntensity: 0.8 }), []);
  const H = (JC.w / JC.cols) * JC.rows;
  const gray = lerp(f, PZ.ant, PZ.ant + 9, 0, 1, Easing.linear);
  return (
    <World3D {...puzCam(f)} warm="#FFB07A" cool="#9FB2C4" env={0.7} sunK={1.6} sun={[2, 4, 8]} bloom={0.3}>
      <group position={[0, hop, 0]}>
        <mesh material={rim} position={[0, 0, -0.13]}>
          <boxGeometry args={[JC.w + 0.26, H + 0.26, 0.1]} />
        </mesh>
        <mesh material={board} position={[0, 0, -0.07]}>
          <boxGeometry args={[JC.w + 0.1, H + 0.1, 0.1]} />
        </mesh>
        <Jigsaw3D src={`img/${IMG}/globos.jpg`} cols={JC.cols} rows={JC.rows} w={JC.w} seed={JC.seed} land={landF} fly={10} fall={(i) => (random(`fl${i}`) < 0.62 ? PZ.ant - 1 : PZ.nin - 3)} gray={gray} crop={{ y0: 0.1, y1: 0.557 }} />
      </group>
      {f < PZ.five + 11 ? (
        <group position={ptr} scale={interpolate(f, [PZ.five + 3, PZ.five + 11], [1, 0.01], clamp)}>
          <Pointer3D size={0.62} press={f < PZ.five ? 0.5 + 0.5 * Math.sin(f * 1.8) : 0} />
        </group>
      ) : null}
    </World3D>
  );
};
const Puzle: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const old = f >= PZ.ant;
  const sh = useShake(PZ.nin, 10, 16);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="globos" dur={dur} zoom={[1.5, 1.35]} par={[0, 0]} dim={0.52} blur={26} tint={CLAY} />
      <AbsoluteFill style={{ background: "#0a0605", opacity: 0.55 * lerp(f, PZ.ant, PZ.ant + 9, 0, 1) }} />
      {vignette(0.6)}
      <PuzWorld />
      {[0, 1, 2, 3, 4].map((i) => (
        <Sparks key={i} at={PZ.five + i * 4} x={540 - 268 + i * 116 - 90} y={1132} seed={`t${i}`} n={12} speed={13} dur={14} colors={["#9BF0BC", "#fff"]} />
      ))}
      <Bar active={3} />
      <Note text="IMAGEN GENERADA CON IA" />
      <Title text="PUZLE CON EL RATÓN" at={3} size={106} top={220} out={PZ.ant - 4} tone="white" />
      <Title text="EL ANTERIOR: OPUS 5.5" at={PZ.ant} size={100} top={222} tone="red" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1078, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
        {[0, 1, 2, 3, 4].map((i) => {
          const at = PZ.five + i * 4;
          const bad = f >= PZ.nin + i;
          const on = f >= at && !old;
          const s = bad ? popSpring(f, 30, PZ.nin + i) : f >= at ? popSpring(f, 30, at) : 1;
          return (
            <div key={i} style={{ width: 96, height: 96, borderRadius: 48, border: `5px solid ${bad ? NO : on ? YES : "rgba(255,235,221,0.5)"}`, background: "rgba(18,9,6,0.75)", display: "flex", alignItems: "center", justifyContent: "center", scale: String(0.4 + 0.6 * s), boxShadow: bad ? `0 0 26px ${NO}aa` : on ? `0 0 30px ${YES}aa` : "none", fontFamily: FONT_HEAD, fontSize: 46, color: "rgba(255,235,221,0.6)" }}>
              {bad ? <Cross size={92} /> : on ? <Check size={92} /> : i + 1}
            </div>
          );
        })}
        <div style={{ width: 250, height: 110, position: "relative", marginLeft: 8 }}>
          {!old && f >= PZ.five ? (
            <Slam at={PZ.five} from={2} dur={5}>
              <MetalText text="5 DE 5" size={104} top="#fff" mid="#C9FFE0" bot="#3FD98A" shineAt={PZ.five + 16} glow={YES} />
            </Slam>
          ) : null}
          {f >= PZ.nin ? (
            <Slam at={PZ.nin} from={2.4} dur={5}>
              <MetalText text="0 DE 5" size={104} top="#fff" mid="#FFB3A6" bot="#F0412B" shineAt={PZ.nin + 12} glow={NO} />
            </Slam>
          ) : null}
        </div>
      </div>
      <Pill at={8} size={29} style={{ position: "absolute", left: 0, right: 0, top: 1206 }}>
        PRUEBA DE ANTHROPIC · MISMO TIEMPO · SIN IMAGEN GUÍA
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. POLÉMICA — quieres entrenar otra IA: baja la barrera y te desvían a Opus 5.5
// =====================================================================
const PO = { pol: W("polemica", "polemica"), si: W("polemica", "si"), inv: W("polemica", "investigas"), ent: W("polemica", "entrenar"), ia: W("polemica", "ia"), te: W("polemica", "te"), mod: W("polemica", "modelo"), ant: W("polemica", "anterior"), dur: len("polemica", "util") };
const poCam = (f: number): Cam => {
  const a = keys(f, [0, PO.te, PO.dur], [-0.32, 0.02, 0.16], Easing.inOut(Easing.sin));
  const d = keys(f, [0, PO.te - 6, PO.te + 10, PO.dur], [11.8, 13.8, 13.6, 13.1]);
  return orbit(a, d, 1.6, 846);
};
/** Tarjeta de mensaje que avanza por la carretera. */
const Ask3D: React.FC<{ blocked: number }> = ({ blocked }) => {
  const geo = useMemo(() => {
    const w = 2.35;
    const h = 0.62;
    const r = 0.16;
    const b = new THREE.Shape();
    b.moveTo(-w / 2 + r, 0);
    b.lineTo(-0.78, 0);
    b.lineTo(-0.7, -0.17);
    b.lineTo(-0.48, 0);
    b.lineTo(w / 2 - r, 0);
    b.quadraticCurveTo(w / 2, 0, w / 2, r);
    b.lineTo(w / 2, h - r);
    b.quadraticCurveTo(w / 2, h, w / 2 - r, h);
    b.lineTo(-w / 2 + r, h);
    b.quadraticCurveTo(-w / 2, h, -w / 2, h - r);
    b.lineTo(-w / 2, r);
    b.quadraticCurveTo(-w / 2, 0, -w / 2 + r, 0);
    return new THREE.ExtrudeGeometry(b, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 3 });
  }, []);
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#FFF4EA", roughness: 0.35, clearcoat: 1, envMapIntensity: 0.7 }), []);
  const ink = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#2a120a", roughness: 0.55, envMapIntensity: 0.25 }), []);
  mat.color.set("#FFF4EA").lerp(new THREE.Color("#FFC2B0"), blocked);
  return (
    <group>
      <mesh geometry={geo} material={mat} />
      <Text3D text="QUIERO ENTRENAR" material={ink} mode="none" size={0.165} depth={0.03} bevel={0.006} position={[0, 0.43, 0.145]} />
      <Text3D text="OTRA IA" material={ink} mode="none" size={0.165} depth={0.03} bevel={0.006} position={[0, 0.18, 0.145]} />
    </group>
  );
};
const PoWorld: React.FC = () => {
  const f = useCurrentFrame();
  const down = lerp(f, PO.te - 5, PO.te + 3, 0, 1, Easing.in(Easing.quad)) - 0.05 * Math.sin(interpolate(f, [PO.te + 3, PO.te + 11], [0, PI], clamp));
  const blink = f >= PO.te - 8 ? f % 8 < 4 : f % 16 < 5;
  const go = lerp(f, PO.si, PO.te - 2, 0, 1, Easing.bezier(0.3, 0, 0.35, 1));
  const off = lerp(f, PO.mod - 4, PO.ant + 12, 0, 1, Easing.bezier(0.5, 0, 0.7, 1));
  const brake = Math.sin(interpolate(f, [PO.te - 2, PO.te + 6], [0, PI], clamp)) * 0.12;
  const pos: V3 = [-0.35 + off * 4.4, 0.34 + 0.02 * Math.sin(f / 4), 6.2 - go * 4.6 - off * 0.4];
  const flip = lerp(f, PO.te + 5, PO.mod + 2, 0, 1, EASE_BACK);
  return (
    <World3D {...poCam(f)} warm="#FF8A3D" cool="#5FA8C9" env={0.6} sunK={1.15} rim={0.9} bloom={0.8}>
      <group position={[-1.85, 0, 0]}>
        <Barrier3D down={down} blink={blink} len={4.2} />
      </group>
      {f >= PO.te + 5 ? (
        <group position={[0.55, 1.565, -0.4]} rotation={[0, (1 - flip) * -PI * 0.75 - 0.1, 0]} scale={0.77 * Math.min(1, 0.3 + flip)}>
          <DetourSign3D title="DESVÍO" sub="OPUS 5.5" w={2.35} h={1.42} />
        </group>
      ) : null}
      {f >= PO.si - 2 && off < 0.999 ? (
        <group position={pos} rotation={[-brake, off * 0.5, -off * 0.08]}>
          <Ask3D blocked={lerp(f, PO.te, PO.te + 5, 0, 1)} />
          <Glow3D color="#FFD9A8" size={1.6} position={[0, 0.1, -0.5]} opacity={0.35} />
        </group>
      ) : null}
    </World3D>
  );
};
const InfoCard: React.FC<{ at: number; logo: string; logoColor?: string; children: React.ReactNode; foot: string; style: React.CSSProperties; border?: string }> = ({ at, logo, logoColor, children, foot, style, border = CLAY_L }) => {
  const f = useCurrentFrame();
  const p = popSpring(f, 30, at);
  return (
    <div style={{ position: "absolute", opacity: f >= at ? 1 : 0, translate: `0 ${(1 - p) * 80}px`, scale: String(0.8 + 0.2 * p), background: "linear-gradient(180deg, rgba(38,20,13,0.95), rgba(18,9,6,0.95))", border: `3px solid ${border}`, borderRadius: 24, padding: "16px 20px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 8, boxShadow: "0 16px 40px rgba(0,0,0,0.6)", ...style }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <BrandLogo slug={logo} size={36} color={logoColor} />
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 22, lineHeight: 1.1, letterSpacing: "-0.01em", whiteSpace: "nowrap", color: "rgba(255,235,221,0.9)" }}>{foot}</div>
      </div>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 37, lineHeight: 1.12, color: "#fff" }}>{children}</div>
    </div>
  );
};
const Polemica: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const sh = useShake(PO.te + 3, 9, 14);
  const alarm = f >= PO.te - 4 ? 0.12 + 0.12 * Math.sin(f / 2.6) : 0;
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="carretera" dur={dur} zoom={[1.06, 1.24]} par={[-30, 34]} dim={0.24} tint="#FF8A1F" />
      {vignette(0.6)}
      <PoWorld />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, transparent 40%, #ff2a10 130%)", opacity: alarm, mixBlendMode: "screen" }} />
      <Bar active={4} />
      <Note />
      <Title text="LA POLÉMICA" at={Math.max(4, PO.pol - 2)} size={124} top={212} tone="red" />
      <GtaFx name="op56-sello" from={PO.inv} style={{ scale: "0.64", transformOrigin: "66px 1413px", translate: "10px -142px" }} />
      <InfoCard at={PO.ent + 10} logo="claude" foot={"Anthropic calcula"} style={{ left: 652, width: 352, top: 884, height: 170 }}>
        <span style={{ fontSize: 35, whiteSpace: "nowrap" }}>
          menos del 0,1&nbsp;%
          <br />
          de las sesiones
        </span>
      </InfoCard>
      <InfoCard at={PO.ia + 6} logo="huggingface" foot={"CEO de Hugging Face"} border="#FFD21E" style={{ left: 652, width: 352, top: 1072, height: 170 }}>
        <span style={{ fontSize: 35, whiteSpace: "nowrap" }}>
          «Una muy
          <br />
          mala decisión»
        </span>
      </InfoCard>
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. LO ÚTIL — regalo de Navidad: hasta el 3 de enero, el doble de uso
// =====================================================================
const UT = { util: W("util", "util"), hasta: W("util", "hasta"), ene: W("util", "3deenero"), planes: W("util", "planes"), pago: W("util", "pago"), rin: W("util", "rinden"), dob: W("util", "doble"), dur: len("util", "opinion") };
const U_OPEN = UT.planes - 6;
const utCam = (f: number): Cam => {
  const a = keys(f, [0, UT.dur], [0.5, -0.12], Easing.inOut(Easing.sin));
  const d = keys(f, [0, U_OPEN, UT.dob], [9.2, 10.8, 11.4]);
  return orbit(a, d, keys(f, [0, UT.dur], [3.1, 2.6]), 1068);
};
const UtWorld: React.FC = () => {
  const f = useCurrentFrame();
  const open = lerp(f, U_OPEN, U_OPEN + 13, 0, 1, Easing.linear);
  const nud = [UT.hasta, UT.ene, U_OPEN - 8].reduce((s, k) => s + (f >= k && f < k + 9 ? Math.sin((f - k) * 2.2) * 0.05 * (1 - (f - k) / 9) : 0), 0);
  const gold = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#FFC23D", metalness: 0.95, roughness: 0.2, clearcoat: 0.7, emissive: "#C76A00", emissiveIntensity: 0.35 }), []);
  const up = lerp(f, UT.pago - 2, UT.pago + 12, 0, 1, EASE_BACK);
  const hit = 1 + 0.2 * Math.sin(interpolate(f, [UT.dob, UT.dob + 9], [0, PI], clamp));
  return (
    <World3D {...utCam(f)} warm="#FFA85C" cool="#7FB4FF" env={0.75} sunK={1.5} bloom={0.85}>
      <Reflect3D y={0} strength={0.3} size={12} color="#120a06">
        {() => (
          <group rotation={[nud * 0.5, 0.35, nud]} position={[0, Math.abs(nud) * 1.4, 0]}>
            <Gift3D open={open} color="#C8512F" ribbon="#FFE2B8" />
          </group>
        )}
      </Reflect3D>
      {f >= UT.pago - 2 ? (
        <group position={[0, 0.9 + 1.12 * up, 0.35]} scale={(0.25 + 0.75 * up) * hit}>
          <Text3D text="×2" size={1.0} depth={0.34} bevel={0.045} material={gold} mode="none" rotation={[0, 2 * PI * (1 - lerp(f, UT.pago - 2, UT.pago + 18, 0, 1, Easing.out(Easing.cubic))) + 0.22 * Math.sin(f / 10), 0]} />
          <Glow3D color={GOLD} size={3.4} position={[0, 0, -0.6]} opacity={0.6 * up} />
        </group>
      ) : null}
      <Confetti3D at={U_OPEN + 6} n={70} colors={[CLAY, "#FFD48A", "#FFF3E2", TEAL, "#E5533D"]} />
      <Snow3D n={80} />
    </World3D>
  );
};
const PLANS = ["PRO", "MAX", "ULTRA", "TEAM"];
const Util: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const x2 = projectCam([0, 2.02, 0.35], utCam(UT.dob));
  return (
    <AbsoluteFill>
      <UhdPhoto dir={IMG} name="navidad" dur={dur} zoom={[1.22, 1.06]} par={[-28, 26]} dim={0.24} tint={GOLD} />
      {vignette(0.6)}
      <UtWorld />
      {capShade(0.45)}
      <Shockwave at={UT.dob} x={x2.x} y={x2.y} color={GOLD_L} max={620} width={28} />
      <Sparks at={UT.dob} x={x2.x} y={x2.y} seed="x2" n={44} speed={32} colors={[GOLD_L, "#fff", GOLD]} />
      <Bar active={5} />
      <Note />
      <GtaFx name="op56-objetivo" from={2} style={{ translate: "0 -158px" }} />
      <Title text="RINDEN EL DOBLE" at={UT.rin - 2} size={124} top={214} tone="gold" shine={UT.dob} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1090, display: "flex", justifyContent: "center", gap: 16 }}>
        {PLANS.map((p, i) => {
          const at = UT.planes + i * 4;
          return (
            <div key={p} style={{ opacity: f >= at ? 1 : 0, scale: String(popSpring(f, 30, at)), fontFamily: FONT_HEAD, fontSize: 50, lineHeight: 1.2, color: "#2a1206", background: `linear-gradient(180deg, ${GOLD_L}, ${GOLD})`, borderRadius: 14, padding: "0 22px 3px", boxShadow: `0 6px 0 ${C.ink}, 0 0 26px ${GOLD}88` }}>
              {p}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 30, right: 30, top: 1176, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, opacity: lerp(f, UT.ene, UT.ene + 8, 0, 1) }}>
        {["Automático · cuentas creadas antes del 21 dic. a las 19:00", "Extra: 1 reinicio de límites en Ajustes > Uso, hasta el 24 dic."].map((t, i) => (
          <div key={t} style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 28, lineHeight: 1.2, color: "#fff", background: "rgba(20,10,6,0.86)", borderRadius: 10, padding: "3px 16px", whiteSpace: "nowrap", translate: `0 ${(1 - lerp(f, UT.ene + i * 4, UT.ene + 8 + i * 4, 0, 1)) * 30}px` }}>
            <span style={{ color: GOLD_L }}>{i ? "＋" : "✓"}</span> {t}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 8 + 9. OPINIÓN Y CIERRE — telón, tres peanas y una corona que no se decide; después, la pregunta
// =====================================================================
const OF = msToF(st("cierre")) - msToF(st("opinion")); // fotograma en que empieza el cierre dentro de esta escena
const OP = { op: W("opinion", "opinion"), n1: W("opinion", "n1"), cambia: W("opinion", "cambia"), mes: W("opinion", "mes"), elige: W("opinion", "elige"), sirva: W("opinion", "sirva") };
const CI = { cla: OF + W("cierre", "claude"), gpt: OF + W("cierre", "chatgpt"), gem: OF + W("cierre", "gemini"), te: OF + W("cierre", "te"), com: OF + W("cierre", "comentarios") };
const PX = 1.26; // separación de las peanas
const PED = [
  { slug: "claude", name: "CLAUDE", c: CLAY, x: -PX, at: CI.cla },
  { slug: "openai", name: "CHATGPT", c: "#D9D4CC", col: "#D9D4CC", x: 0, at: CI.gpt },
  { slug: "gemini", name: "GEMINI", c: GEM, x: PX, at: CI.gem },
];
const PH = 1.5; // altura de las columnas: así el reflejo de los logos cae por debajo de los subtítulos
const CROWN_Y = PH + 1.15;
/** Saltos de la corona: [fotograma en que aterriza, peana]. */
const HOPS: [number, number][] = [
  [4, 1],
  [OP.n1 + 2, 2],
  [OP.cambia + 2, 0],
  [OP.mes - 2, 2], // de lado a lado: si se para en el centro, tapa «CASI CADA MES»
  [OP.elige - 3, 0],
];
const crownAt = (f: number): { p: V3; land: number } => {
  const n = HOPS.length;
  if (f >= OP.elige) {
    // no se queda con nadie: sigue paseando por encima de los tres
    const g = f - OP.elige;
    const k = lerp(g, 0, 10, 0, 1, EASE_MOVE);
    return { p: [-PX * Math.cos(g / 13), CROWN_Y + (0.12 + 0.12 * Math.abs(Math.sin((g / 13) * 1.5))) * k, 0.05 * k], land: -99 };
  }
  let i = 0;
  while (i < n - 1 && f >= HOPS[i + 1][0]) i++;
  const [f0, a] = HOPS[i];
  if (i === n - 1) return { p: [PED[a].x, CROWN_Y, 0], land: f0 };
  const [f1, b] = HOPS[i + 1];
  const D = Math.min(11, f1 - f0);
  const k = interpolate(f, [f1 - D, f1], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return { p: [PED[a].x + (PED[b].x - PED[a].x) * k, CROWN_Y + Math.sin(k * PI) * 0.36, 0], land: f0 };
};
const stCam = (f: number): Cam => {
  const a = keys(f, [0, OP.elige, OF + 30, OF + 140], [-0.3, 0.12, 0, 0.06], Easing.inOut(Easing.sin));
  const d = keys(f, [0, 30, OF - 6, OF + 14], [14, 12.6, 12.2, 12.6]);
  const fl = keys(f, [OF - 6, OF + 12], [1280, 1236]);
  return orbit(a, d, 2.3, fl);
};
const StageWorld: React.FC = () => {
  const f = useCurrentFrame();
  const c = crownAt(f);
  return (
    <World3D {...stCam(f)} warm="#FF9A5C" cool="#6FA8FF" env={0.62} sunK={1.3} sun={[0, 8, 5]} bloom={0.65}>
      <Reflect3D y={0} strength={0.32} size={15} color="#0d0604">
        {() => (
          <>
            {PED.map((p, i) => {
              const hold = f < OP.elige && Math.abs(c.p[0] - p.x) < 0.2 && c.p[1] < CROWN_Y + 0.12;
              const landK = hold ? Math.sin(interpolate(f, [c.land, c.land + 6], [0, PI], clamp)) * -0.05 : 0;
              const said = f >= p.at ? Math.sin(interpolate(f, [p.at, p.at + 14], [0, PI], clamp)) : 0;
              const lit = f >= CI.cla ? (f >= p.at ? 1 : 0.35) : hold ? 1 : 0.4;
              return (
                <group key={p.slug} position={[p.x, 0, 0]}>
                  <Pedestal3D h={PH} r={0.5} color={p.c} body="#A08C7C" on={lit} />
                  <group position={[0, PH + 0.58 + landK + said * 0.4 + 0.015 * Math.sin(f / 10 + i), 0]} rotation={[0, 0.32 * Math.sin(f / 17 + i * 1.7) + (f >= p.at ? 2 * PI * lerp(f, p.at, p.at + 18, 0, 1, Easing.out(Easing.cubic)) : 0), 0]} scale={1 + said * 0.14}>
                    <BrandLogo3D slug={p.slug} size={0.94} depth={0.2} color={p.col} rough={0.34} metal={0.12} glow={0.1} />
                  </group>
                </group>
              );
            })}
            <group position={c.p} rotation={[0.12, f / 18, 0.05 * Math.sin(f / 7)]} scale={0.52 * popSpring(f, 30, 2)}>
              <Crown3D glow={0.8} gems={[CLAY, GEM, "#ffffff"]} />
            </group>
          </>
        )}
      </Reflect3D>
      <Glow3D color={GOLD} size={2.1} position={[c.p[0], c.p[1] + 0.2, -0.5]} opacity={0.5} />
      {[-PX, 0, PX].map((x, i) => (
        <mesh key={x} position={[x * 1.04, PH + 1.98, -0.6]} renderOrder={6}>
          <cylinderGeometry args={[0.16, 0.86, 5.4, 40, 1, true]} />
          <shaderMaterial
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            uniforms={{ uC: { value: new THREE.Color("#FFD9A8") }, uA: { value: 0.13 + 0.04 * Math.sin(f / 12 + i) } }}
            vertexShader="varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }"
            fragmentShader="varying vec2 vU; uniform vec3 uC; uniform float uA; void main(){ float k = smoothstep(0.0,0.35,vU.y) * (1.0 - 0.4*vU.y); gl_FragColor = vec4(uC*k*uA, k*uA); }"
          />
        </mesh>
      ))}
    </World3D>
  );
};
const Opinion: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cam = stCam(OF + 40);
  const bx = PED.map((p) => projectCam([p.x, 0, 0], cam).x);
  const tapY = 1046;
  // el toque pasa por los tres botones sin elegir ninguno
  const taps = [CI.cla + 10, CI.gpt + 12, CI.gem + 7];
  const tx = interpolate(f, [taps[0] - 14, taps[0] - 3, taps[0] + 4, taps[1] - 3, taps[1] + 4, taps[2] - 3], [bx[0] - 150, bx[0], bx[0], bx[1], bx[1], bx[2]], { ...clamp, easing: EASE_MOVE });
  const ty = tapY + 4 + interpolate(f, [taps[0] - 14, taps[0] - 3], [170, 0], clamp);
  const press = (at: number) => 1 - 0.1 * Math.sin(interpolate(f, [at, at + 7], [0, PI], clamp));
  const ci = f >= OF - 2;
  return (
    <AbsoluteFill>
      <UhdPhoto dir={IMG} name="escenario" dur={dur} zoom={[1.04, 1.2]} par={[-24, 26]} dim={0.24} tint={CLAY} />
      {vignette(0.6)}
      <StageWorld />
      {capShade(0.55)}
      <Embers n={22} seed="op" size={0.7} speed={0.9} opacity={0.7} palette={EMB} />
      <Bar active={6} />
      <Note />
      {!ci ? (
        <>
          <Pill at={OP.op - 2} size={40} bg={CLAY} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 214, rotate: "-2deg" }}>
            <svg width={38} height={36} viewBox="0 0 38 36">
              <path d="M 6 3 H 32 a 4 4 0 0 1 4 4 V 22 a 4 4 0 0 1 -4 4 H 18 L 9 34 V 26 H 6 a 4 4 0 0 1 -4 -4 V 7 a 4 4 0 0 1 4 -4 Z" fill="#fff" />
              <path d="M 9 11 H 29 M 9 18 H 23" stroke={CLAY} strokeWidth={3.4} strokeLinecap="round" />
            </svg>
            MI OPINIÓN
          </Pill>
          <Title text="EL N.º 1 CAMBIA" at={OP.n1 - 2} size={106} top={288} out={OP.elige - 4} tone="gold" />
          <Title text="CASI CADA MES" at={OP.mes - 14} size={80} top={398} out={OP.elige - 4} tone="white" />
          <div style={{ position: "absolute", left: 0, right: 0, top: 306, display: "flex", justifyContent: "center", gap: 34, opacity: f >= OP.elige ? 1 : 0 }}>
            <Slam at={OP.elige} from={1.9} dur={6}>
              <MetalText text="ELIGE LA QUE" size={106} top="#FFFFFF" mid="#FFF3EA" bot="#EBC4AE" shineAt={OP.elige + 6} glow="rgba(217,119,87,0.75)" />
            </Slam>
            <Slam at={OP.sirva - 5} from={2.2} dur={6}>
              <MetalText text="TE SIRVA" size={106} top="#FFF6EE" mid={CLAY_L} bot={CLAY} shineAt={OP.sirva + 4} glow={CLAY} />
            </Slam>
          </div>
          <InfoCard at={OP.mes - 4} logo="gemini" foot="Para ser justos · AutomationBench 1.5" border={GEM} style={{ left: 120, right: 120, top: 1108, height: 126 }}>
            <span style={{ fontSize: 35 }}>Gemini 4 Neon le gana: 71 % a 63 %</span>
          </InfoCard>
        </>
      ) : (
        <>
          <Title text="¿CUÁL ELIGES TÚ?" at={OF - 1} size={128} top={232} tone="white" />
          {PED.map((p, i) => (
            <div key={p.slug} style={{ position: "absolute", left: bx[i] - 142, width: 284, top: tapY - 46, height: 92, borderRadius: 24, background: p.slug === "openai" ? "#EFEAE2" : p.c, color: p.slug === "openai" ? "#1b1512" : "#fff", border: "4px solid rgba(255,255,255,0.5)", fontFamily: FONT_HEAD, fontSize: 56, lineHeight: "84px", textAlign: "center", scale: String(popSpring(f, fps, OF + 2 + i * 3) * press(taps[i])), boxShadow: `0 8px 0 ${C.ink}, 0 0 ${f >= taps[i] && f < taps[i] + 14 ? 60 : 22}px ${p.c}` }}>
              {p.name}
            </div>
          ))}
          {taps.map((t, i) => (
            <React.Fragment key={t}>
              <Shockwave at={t} x={bx[i]} y={tapY} color={PED[i].c} max={230} width={16} />
              <Sparks at={t} x={bx[i]} y={tapY} seed={`tp${i}`} n={18} speed={18} dur={16} colors={["#fff", PED[i].c]} />
            </React.Fragment>
          ))}
          {f >= taps[0] - 14 && f < taps[2] + 18 ? <Tap x={tx} y={ty} down={taps.some((t) => f >= t - 2 && f < t + 4)} opacity={interpolate(f, [taps[2] + 8, taps[2] + 18], [1, 0], clamp)} /> : null}
          {[0, 1, 2, 3].map((k) => {
            const t0 = CI.com + k * 6;
            const p = lerp(f, t0, t0 + 46, 0, 1, Easing.bezier(0.2, 0.6, 0.4, 1));
            if (f < t0) return null;
            const x = [130, 930, 250, 820][k];
            return (
              <div key={k} style={{ position: "absolute", left: x - 45, top: 1080 - p * 480, opacity: 1 - p, rotate: `${Math.sin(f / 6 + k) * 10}deg`, scale: "0.8" }}>
                <CommentBubble w={110} color={CLAY} />
              </div>
            );
          })}
          <div style={{ position: "absolute", left: 0, right: 0, top: 1126, display: "flex", justifyContent: "center" }}>
            <Slam at={CI.te - 2} from={2.4} dur={5} rotate={-8}>
              <div style={{ position: "relative" }}>
                <div style={{ fontFamily: FONT_HEAD, fontSize: 82, lineHeight: 1.15, color: "#fff", background: `linear-gradient(180deg, #F0875F, ${CLAY})`, padding: "0 32px 4px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${CLAY}`, whiteSpace: "nowrap" }}>TE LEO EN COMENTARIOS</div>
              </div>
            </Slam>
          </div>
          <div style={{ position: "absolute", left: 40, right: 40, top: 1240, textAlign: "center", whiteSpace: "nowrap", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 20, lineHeight: 1.3, color: "#fff", opacity: lerp(f, OF + 6, OF + 16, 0, 0.85), textShadow: "0 2px 6px #000" }}>
            Fuentes: Anthropic · Artificial Analysis · The Decoder · Quartz · VentureBeat · MacRumors
          </div>
        </>
      )}
      {f >= OP.elige && f < OF + 4 ? <Glint at={OP.elige} /> : null}
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada 1080×1920; zona clave y 240-1680)
// =====================================================================
const ThumbWorld: React.FC = () => {
  const h = 1.52;
  const u = usePrint(h, 1, { layers: 26 });
  const um = usePrint(h, 1, { layers: 26, mirror: true });
  const cam = orbit(-0.3, 7.5, 1.5, 1130);
  return (
    <World3D {...cam} warm="#FF8A4A" env={0.6} sunK={1.1} sun={[2.5, 6, 6]} bloom={0.85}>
      <Reflect3D y={0} strength={0.34} size={15}>
        {(m) => (
          <>
            <group position={[0, 1.13, 0]}>
              <BrandLogo3D slug="claude" size={2.2} depth={0.5} u={m ? um : u} holo="#8FE6FF" t={8} rough={0.34} metal={0.1} glow={0.14} />
            </group>
            <Printer3D h={h} x={0.52} on={1} span={1.15} />
          </>
        )}
      </Reflect3D>
      <Bed3D w={4.2} d={3} glow={0.8} />
    </World3D>
  );
};
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#0c0504" }}>
    <UhdPhoto dir={IMG} name="taller" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.3} blur={2} tint={HOT} />
    {vignette(0.6)}
    <ThumbWorld />
    <div style={{ position: "absolute", left: 80, top: 250, display: "flex" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1130, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <MetalText text="CLAUDE" size={170} top="#FFFFFF" mid="#FFF3EA" bot={CLAY_L} shineAt={-100} glow={CLAY} />
      <div style={{ marginTop: -26 }}>
        <MetalText text="OPUS 5.6" size={262} top="#FFF6EE" mid={CLAY_L} bot={CLAY} shineAt={-100} glow={HOT} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1556, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 80, lineHeight: 1.14, color: "#1d0d08", background: `linear-gradient(180deg, ${GOLD_L}, ${GOLD})`, padding: "0 36px 5px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${GOLD}aa`, whiteSpace: "nowrap" }}>N.º 1 EN INTELIGENCIA</div>
    </div>
    <AiImageNote top={1676} text="FONDO GENERADO CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: LemaScene, Enter: printUp, overlap: TEAR, sfx: null },
  { key: "ranking", firstSeg: "ranking", C: Ranking, Enter: portalIn, overlap: TEAR, sfx: null },
  { key: "demo", firstSeg: "demo", C: Demo, Enter: printUp, overlap: TEAR, sfx: null },
  { key: "puzle", firstSeg: "puzle", C: Puzle, Enter: printDown, overlap: TEAR, sfx: null },
  { key: "polemica", firstSeg: "polemica", C: Polemica, Enter: tapeIn, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: printUp, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: curtainIn, overlap: TEAR, sfx: null }, // incluye el cierre
];

const CUTS: [string, string, number][] = [
  ["lema", TRANS_SFX.print, 0.5],
  ["ranking", TRANS_SFX.portal, 0.5],
  ["demo", TRANS_SFX.print, 0.5],
  ["puzle", TRANS_SFX.print, 0.36],
  ["polemica", TRANS_SFX.tape, 0.5],
  ["util", TRANS_SFX.print, 0.5],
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
      {/* gancho: la impresora trabaja, la pieza está lista, caen las letras y la corona */}
      {cue("hook", 0, "boom", 0.4)}
      {cue("hook", 0, "printing", 0.42)}
      {cue("hook", HK.opus - 1, "impact", 0.46)}
      {cue("hook", HK.opus - 1, "shimmer", 0.3)}
      {[0, 2, 4, 6].map((k) => cue("hook", HK.opus + 6 + k, "snap", 0.34))}
      {[0, 3, 6].map((k) => cue("hook", HK.num + 4 + k, "snap", 0.42))}
      {cue("hook", HK.num + 10, "stamp", 0.4)}
      {cue("hook", HK.num + 18, "pop", 0.28)}
      {cue("hook", HK.lead - 8, "whoosh_down", 0.34)}
      {cue("hook", HK.lead + 1, "crown", 0.5)}
      {cue("hook", HK.lead + 1, "impact", 0.36)}
      {cue("hook", HK.intel - 6, "pop", 0.28)}
      {/* lema */}
      {cue("lema", LM.menos - 1, "stamp", 0.44)}
      {cue("lema", LM.min, "ding", 0.26)}
      {/* ranking: las torres suben y se paran una a una */}
      {cue("ranking", 2, "riser", 0.26)}
      {TW.slice(0, 3).map((t) => cue("ranking", stopF(t.score), "tick", 0.55))}
      {cue("ranking", RK.gpt, "pop", 0.3)}
      {cue("ranking", R_END, "impact", 0.42)}
      {cue("ranking", R_END, "crown", 0.36)}
      {cue("ranking", RK.gem, "pop", 0.3)}
      {cue("ranking", RK.sin - 4, "whoosh", 0.3)}
      {cue("ranking", RK.sin + 5, "cash", 0.42)}
      {/* demo */}
      {cue("demo", 1, "tick", 0.4)}
      {cue("demo", D0, "printing", 0.34)}
      {cue("demo", D1, "magic", 0.36)}
      {cue("demo", DM.listos - 1, "whoosh", 0.36)}
      {[2, 5, 8].map((k) => cue("demo", DM.listos + k, "snap", 0.3))}
      {cue("demo", DM.imp + 1, "lock", 0.44)}
      {cue("demo", DM.imp - 1, "stamp", 0.36)}
      {/* puzle: cada pieza encaja; cinco aciertos; derrumbe */}
      {Array.from({ length: 10 }, (_, i) => cue("puzle", Math.round(landF(i * 2)), "snap", 0.3 + 0.012 * i))}
      {[0, 1, 2, 3, 4].map((i) => cue("puzle", PZ.five + i * 4, "ding", 0.2 + i * 0.03))}
      {cue("puzle", PZ.five, "impact", 0.28)}
      {cue("puzle", PZ.ant - 1, "whoosh_down", 0.36)}
      {cue("puzle", PZ.nin - 3, "collapse", 0.5)}
      {cue("puzle", PZ.nin, "impact", 0.36)}
      {/* polémica */}
      {cue("polemica", Math.max(4, PO.pol - 2) + 5, "boom", 0.4)}
      {cue("polemica", PO.si, "whoosh", 0.28)}
      {cue("polemica", PO.inv + 14, "stamp", 0.42)}
      {cue("polemica", PO.ent + 10, "pop", 0.26)}
      {cue("polemica", PO.ia + 6, "pop", 0.26)}
      {cue("polemica", PO.te - 4, "barrier", 0.34)}
      {cue("polemica", PO.te + 6, "whoosh", 0.32)}
      {cue("polemica", PO.mod + 1, "lock", 0.4)}
      {/* lo útil */}
      {cue("util", 6, "pop", 0.3)}
      {cue("util", UT.hasta, "tick", 0.3)}
      {cue("util", UT.ene, "tick", 0.3)}
      {cue("util", U_OPEN, "magic", 0.5)}
      {PLANS.map((_, i) => cue("util", UT.planes + i * 4, "pop", 0.24))}
      {cue("util", UT.pago - 2, "whoosh", 0.3)}
      {cue("util", UT.dob, "crown", 0.42)}
      {cue("util", UT.dob, "impact", 0.36)}
      {/* opinión y cierre */}
      {cue("opinion", 6, "impact", 0.26)}
      {HOPS.slice(1).map(([f]) => cue("opinion", f, "crown", 0.24))}
      {cue("opinion", OP.elige, "stamp", 0.36)}
      {cue("opinion", OP.sirva - 5, "stamp", 0.3)}
      {cue("opinion", OF - 1, "whoosh", 0.32)}
      {[CI.cla + 10, CI.gpt + 12, CI.gem + 7].map((f) => cue("opinion", f, "pop", 0.42))}
      {cue("opinion", CI.te - 2, "impact", 0.36)}
      {cue("opinion", CI.com, "pop", 0.4)}
    </>
  );
};
