/**
 * HISTORIA: «El Congreso de Estados Unidos aprueba frenar los chips de IA para China, y Nvidia cae casi un 5 %» (IA · 23 dic 2026).
 * - La Cámara de Representantes aprobó el lunes 21 dic, por 331 votos a 0, la Export Controls Modernization Act; el Senado la
 *   había aprobado por unanimidad el domingo 20. Reúne tres propuestas: AI OVERWATCH Act, MATCH Act y Chip Security Act.
 * - Limita la venta a China de los chips de IA más avanzados (los Blackwell de Nvidia quedan en la categoría «restringidos») y
 *   exige verificar la ubicación de los chips exportados para frenar el contrabando.
 * - Nvidia cerró el martes 22 dic con una caída del 4,6 %; ese día, además, S&P le bajó la nota de crédito de AA a AA-
 *   (dos motivos: no decir que la ley fue la única causa).
 * - Falta la firma de Trump. El 22 dic respondió «We'll see» («ya veremos»). La Constitución le da 10 días, sin contar domingos,
 *   desde que recibe la ley: por eso «todavía no es ley».
 * - Opinión del canal, dicha como opinión: frenar el contrabando tiene sentido, pero China acelerará sus propios chips.
 * Fuentes: CNBC, ABC News, NBC News, The Hill, Nextgov, Quartz, Nasdaq/Motley Fool, US News (Reuters).
 *
 * Estilo: «la aduana de los chips», en verde Nvidia. Barrera que frena un chip con el logo real de Nvidia («scan»), logo que
 * cae con la flecha de bolsa («bars» a la baja), cronómetro («portal»), hemiciclo con 331 votos, candado y globo que rastrea
 * («tape»), documento y pluma que no firma («scan»), aro de 10 días («scan») y telón para la opinión («curtain»).
 * Kit 3D nuevo: gov3d.tsx. Fotos UHD generadas con IA en local (./img.sh). Música a medida: tts/score.py.
 * Logo real: node src/tools/logos.mjs nvidia
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { CommentBubble } from "./art";
import { useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, TEAR, WhiteFlash } from "./fx";
import { Arrow3D, Doc3D, GlobePins3D, Hemi3D, Pen3D, Road3D, Star3D } from "./gov3d";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, msToF, popSpring, seg, wordF } from "./lib";
import { Chip3D, Glow3D, Padlock3D, V3 } from "./models3d";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { Cam, projectCam, Reflect3D, Text3D, World3D } from "./print3d";
import { Barrier3D, BrandLogo3D, mix3, Pedestal3D, RingTimer3D } from "./props3d";
import { makeEnter, PORTAL, TargetMark, TRANS_SFX } from "./transitions";

const IMG = "2026-12-23-ia"; // ./img.sh stories/2026-12-23-ia (puerto, hemiciclo, chip, despacho)
const PI = Math.PI;

// ---------- colores ----------
const GREEN = "#76B900"; // verde Nvidia
const GREEN_L = "#A6F23A";
const GREEN_XL = "#ECFFC8";
const RED = "#FF3B30";
const RED_L = "#FFB0A8";
const YES = "#2ECC71";
const NO = "#FF4D4D";
const GOLD = "#F7B733";
const GOLD_L = "#FFE08A";
const NIGHT = "#040A06";
const LOGO_G = "#4E9600"; // logo sobre el chip: las luces cálidas lo aclaran hasta el verde de la marca (#76B900)
const LID = "#161D15"; // tapa de los chips de Nvidia: casi negra, para que resalte el logo verde
const EMB: [string, string, string] = ["#F7FFE8", "#C4F56B", "#76B900"];

// ---------- tiempos (fotogramas dentro de cada escena) ----------
const st = (id: string) => (id === "hook" ? 0 : seg(id).startMs - 160);
const W = (id: string, q: string, n = 0) => wordF(id, q, st(id), n);
const len = (a: string, b: string) => msToF(st(b)) - msToF(st(a));

const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={6} label="NOTICIA IA" date="23 DIC" />;

// ---------- transiciones: control («scan», «tape»), bolsa («bars») y telón ----------
const Open = makeEnter("scan", 1, GREEN, GREEN_L, -3);
const barsDown = makeEnter("bars", -1, RED, RED_L);
const portalIn = makeEnter("portal", 1, GREEN, GREEN_L);
const tapeIn = makeEnter("tape", 1, RED, RED_L);
const scanIn = makeEnter("scan", 1, GREEN, GREEN_L);
const scanBack = makeEnter("scan", -1, GOLD, GOLD_L);
const curtainIn = makeEnter("curtain", 1, "#1F4A12", GREEN_L);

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

// ---------- piezas 2D ----------
const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(5,16,8,0.9)",
  border = GREEN_L,
  size = 38,
  glow = GREEN,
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
type Tone = "green" | "gold" | "red" | "white";
const TONES: Record<Tone, [string, string, string, string]> = {
  green: ["#FBFFF2", "#C6F56E", "#6FB300", GREEN],
  gold: ["#FFFBEA", GOLD_L, "#E08A1E", GOLD],
  red: ["#FFF1EF", "#FF9C93", "#F0302B", RED],
  white: ["#FFFFFF", "#F1FAE4", "#BFD6A4", "rgba(118,185,0,0.75)"],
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
const star = (cx: number, cy: number, r: number, rot = 0) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -PI / 2 + rot + (i * PI) / 5;
    const q = i % 2 ? r * 0.4 : r;
    return `${(cx + Math.cos(a) * q).toFixed(2)},${(cy + Math.sin(a) * q).toFixed(2)}`;
  }).join(" ");
const FlagCN: React.FC<{ h: number }> = ({ h }) => (
  <svg width={h * 1.5} height={h} viewBox="0 0 30 20" style={{ flex: "none", borderRadius: 4 }}>
    <rect width={30} height={20} fill="#DE2910" />
    <polygon points={star(5, 5, 3)} fill="#FFDE00" />
    {[
      [10, 2],
      [12, 4],
      [12, 7],
      [10, 9],
    ].map(([x, y], i) => (
      <polygon key={i} points={star(x, y, 1, i * 0.4)} fill="#FFDE00" />
    ))}
  </svg>
);
const FlagUS: React.FC<{ h: number }> = ({ h }) => (
  <svg width={h * 1.6} height={h} viewBox="0 0 32 20" style={{ flex: "none", borderRadius: 4 }}>
    <rect width={32} height={20} fill="#fff" />
    {Array.from({ length: 7 }, (_, i) => (
      <rect key={i} y={(i * 2 * 20) / 13} width={32} height={20 / 13} fill="#B22234" />
    ))}
    <rect width={13} height={(20 * 7) / 13} fill="#3C3B6E" />
    {Array.from({ length: 12 }, (_, i) => (
      <circle key={i} cx={1.9 + (i % 4) * 3.05} cy={1.9 + Math.floor(i / 4) * 3.5} r={0.72} fill="#fff" />
    ))}
  </svg>
);
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <svg width={150} height={170} viewBox="0 0 150 170" style={{ position: "absolute", left: x - 52, top: y - 12, opacity, scale: String(down ? 0.86 : 1), transformOrigin: "52px 12px", filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.6))" }}>
    <path d="M 40 20 a 13 13 0 0 1 26 0 V 74 l 6 -1 a 12 12 0 0 1 14 9 l 5 0 a 12 12 0 0 1 13 9 l 4 0 a 12 12 0 0 1 12 13 l -2 26 a 34 34 0 0 1 -34 32 H 68 a 34 34 0 0 1 -28 -15 L 14 108 a 12 12 0 0 1 18 -16 l 8 8 Z" fill="#fff" stroke="#0c1a0d" strokeWidth={7} strokeLinejoin="round" />
  </svg>
);
/** `top` 160: por encima de las tildes del titular (en el gancho, 184: ahí la fecha ocupa ese sitio). */
const Note: React.FC<{ top?: number }> = ({ top = 160 }) => <AiImageNote top={top} align="right" text="FONDO GENERADO CON IA" />;
const vignette = (k = 0.7) => <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(3,10,5,${k}) 0%, rgba(3,10,5,0) 26%, rgba(3,10,5,0) 60%, rgba(3,10,5,${k * 1.1}) 78%, rgba(3,10,5,${k * 1.15}) 100%)` }} />;
/** Sombra desde los subtítulos (y 1290) hasta abajo: se pone encima del mundo 3D para apagar los reflejos del suelo. */
const capShade = (k = 0.5) => <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(2,8,4,0) 62.5%, rgba(2,8,4,${k}) 68%, rgba(2,8,4,${k}) 78%, rgba(2,8,4,${k * 1.2}) 100%)` }} />;
/** Cinta de texto con fondo (dato corto). */
const Tag: React.FC<{ at: number; top: number; children: React.ReactNode; bg?: string; color?: string; size?: number; rot?: number }> = ({ at, top, children, bg = `linear-gradient(180deg, ${GOLD_L}, ${GOLD})`, color = "#10182b", size = 60, rot = -2 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>
    <Slam at={at} from={2.2} dur={5} rotate={-6}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT_HEAD, fontSize: size, lineHeight: 1.16, color, background: bg, padding: "0 30px 4px", borderRadius: 14, rotate: `${rot}deg`, boxShadow: `0 10px 0 ${C.ink}, 0 0 46px rgba(0,0,0,0.5)`, whiteSpace: "nowrap" }}>{children}</div>
    </Slam>
  </div>
);

// =====================================================================
// 1. GANCHO — los chips vienen por el carril del puerto y la barrera los frena; la cámara pasa a Nvidia, que cae en bolsa
// =====================================================================
const HK = { apr: W("hook", "aprueba"), fre: W("hook", "frenar"), chips: W("hook", "chips"), chi: W("hook", "china"), nv: W("hook", "nvidia"), cae: W("hook", "cae"), pct: W("hook", "casi"), end: len("hook", "lema") };
const STOP = HK.fre + 1; // fotograma en que la barrera toca y el primer chip se clava
const X2 = 7; // segunda parada de la cámara: Nvidia
const PAN = HK.nv - 8;
const hookCam = (f: number): Cam => {
  const a = keys(f, [-10, STOP, HK.chi, PAN, HK.nv + 8, HK.end + 10], [-0.2, 0.02, 0.14, 0.1, -0.14, 0.1], Easing.inOut(Easing.sin));
  const d = keys(f, [0, STOP + 3, PAN, HK.nv + 6, HK.end], [11.2, 9.7, 10.1, 10.6, 9.8]);
  return orbit(a, d, 2.2, 1190, keys(f, [PAN, HK.nv + 4], [0, X2], Easing.bezier(0.6, 0, 0.2, 1)));
};
const chipZ = (f: number, i: number) => {
  const stop = -0.1 - i * 2.5;
  const t0 = STOP + i * 3;
  if (f < t0) return stop - (t0 - f) * 0.115;
  const g = f - t0;
  return stop - 0.3 * Math.exp(-g / 4) * Math.sin(g / 2.2);
};
const HookWorld: React.FC = () => {
  const f = useCurrentFrame();
  const down = f < STOP ? lerp(f, STOP - 7, STOP, 0, 1, Easing.in(Easing.quad)) : 1 - 0.1 * Math.exp(-(f - STOP) / 5) * Math.abs(Math.sin((f - STOP) / 2.6));
  const alarm = f >= STOP - 8 && f % 12 < 6;
  const drop = lerp(f, HK.cae - 2, HK.cae + 5, 0, 1, Easing.in(Easing.quad));
  const bounce = f >= HK.cae + 5 ? 0.16 * Math.exp(-(f - HK.cae - 5) / 6) * Math.abs(Math.sin((f - HK.cae - 5) / 3)) : 0;
  const left = f < HK.nv + 6;
  const right = f >= PAN;
  return (
    <World3D {...hookCam(f)} warm="#FFC27A" cool={GREEN_L} env={0.6} sunK={1.5} sun={[2.5, 6, 6]} bloom={0.75}>
      <Reflect3D y={0} strength={0.16} size={26} color="#030805">
        {(m) => (
          <>
            {left ? (
              <>
                {[0, 1, 2].map((i) => (
                  <group key={i} position={[0, 1.36 + 0.04 * Math.sin(f / 8 + i), chipZ(f, i)]} rotation={[1.12 + (f >= STOP + i * 3 ? 0.18 * Math.exp(-(f - STOP - i * 3) / 5) : 0), 0.05 * Math.sin(f / 13 + i), 0]} scale={0.4}>
                    <Chip3D at={-20} accent={GREEN_L} logo="nvidia" logoColor={LOGO_G} logoSize={1.8} lidColor={LID} />
                  </group>
                ))}
                <group position={[-1.26, 0, 1.15]} scale={0.8}>
                  <Barrier3D down={down} len={4.1} blink={alarm} />
                </group>
              </>
            ) : null}
            {right ? (
              <>
                <group position={[X2 - 0.52, 1.98 - 1.14 * drop + bounce + 0.04 * Math.sin(f / 9) * (1 - drop), 0.3]} rotation={[0, 0.2 * Math.sin(f / 14), -0.16 * drop]}>
                  <BrandLogo3D slug="nvidia" size={1.7} depth={0.3} color={GREEN} glow={0.18} />
                </group>
                {f >= HK.cae - 2 && !m ? (
                  <group position={[X2 + 0.92, interpolate(f, [HK.cae - 2, HK.cae + 6], [3.4, 0.98], { ...clamp, easing: Easing.in(Easing.quad) }) + 0.06 * Math.sin(f / 5), 0.1]} rotation={[0, 0.25 * Math.sin(f / 10), 0]} scale={0.76}>
                    <Arrow3D color={RED} />
                  </group>
                ) : null}
              </>
            ) : null}
          </>
        )}
      </Reflect3D>
      {left ? <Road3D color={GREEN} to={0.95} /> : null}
      {right ? <Glow3D color={f >= HK.cae ? RED : GREEN} size={5} position={[X2, 1.3, -1]} opacity={0.5} /> : null}
      {f >= STOP && left ? <pointLight position={[0, 1.4, 2.4]} color={RED} intensity={alarm ? 9 : 3} distance={5} /> : null}
    </World3D>
  );
};
const Hook: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(STOP, 12, 20);
  const b = useShake(HK.cae + 5, 10, 16);
  const hit = projectCam([0.1, 0.85, 1.3], hookCam(STOP));
  const nv = projectCam([X2 - 0.3, 0.4, 0.3], hookCam(HK.cae + 5));
  const red = f >= HK.cae + 3;
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <Open>
        <AbsoluteFill style={{ background: NIGHT }}>
          <UhdPhoto dir={IMG} name="puerto" dur={dur} zoom={[1.08, 1.28]} par={[-26, 28]} pan={[0, f >= PAN ? -36 : 0]} dim={0.1} tint={GREEN} />
          {vignette(0.7)}
          <SpeedLines cx={540} cy={720} opacity={f < STOP ? 0.5 : lerp(f, STOP, STOP + 5, 0.5, 0)} />
          <HookWorld />
          {capShade(0.6)}
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, transparent 42%, #ff1408 138%)", opacity: red ? 0.42 : f >= STOP && f < PAN ? 0.2 + 0.12 * Math.sin(f / 2.4) : 0, mixBlendMode: "screen" }} />
        </AbsoluteFill>
      </Open>
      <Shockwave at={STOP} x={hit.x} y={hit.y} color={GOLD_L} max={860} width={30} />
      <Sparks at={STOP} x={hit.x} y={hit.y} seed="bar" n={56} speed={36} colors={["#fff", GOLD_L, "#FF8A1F"]} />
      <WhiteFlash at={STOP} peak={0.5} dur={7} />
      <Shockwave at={HK.cae + 5} x={nv.x} y={nv.y} color={RED} max={760} width={28} />
      <Sparks at={HK.cae + 5} x={nv.x} y={nv.y} seed="nv" n={44} speed={32} colors={["#fff", RED_L, RED]} />
      <WhiteFlash at={HK.cae + 5} peak={0.36} dur={7} />
      <HookBadge label="ÚLTIMA HORA" date="23 DIC 2026" />
      <Note top={184} />
      <Title text="EL CONGRESO" at={-6} size={150} top={222} out={PAN} tone="white" shine={4} />
      <Title text="APRUEBA FRENAR" at={HK.apr - 2} size={126} top={386} out={PAN} tone="red" shine={STOP + 4} />
      <Pill at={3} size={34} style={{ position: "absolute", left: 0, right: 0, top: 400, ...(f >= HK.apr - 3 ? { opacity: 0 } : {}) }}>
        <FlagUS h={30} /> ESTADOS UNIDOS
      </Pill>
      <Pill at={HK.chips - 2} size={40} border={RED} glow={RED} style={{ position: "absolute", left: 0, right: 0, top: 1196, ...(f >= PAN ? { opacity: 0 } : {}) }}>
        LOS CHIPS DE IA PARA <FlagCN h={34} /> CHINA
      </Pill>
      <Title text="NVIDIA CAE" at={HK.nv - 1} size={150} top={222} tone="white" shine={HK.nv + 8} />
      <Title text="−4,6 %" at={HK.pct - 2} size={230} top={366} tone="red" shine={HK.pct + 6} />
      <Pill at={HK.pct + 6} size={32} border={RED_L} glow={RED} style={{ position: "absolute", left: 0, right: 0, top: 1200 }}>
        EN BOLSA · CIERRE DEL 22 DE DICIEMBRE
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — cronómetro de neón; alrededor orbitan las piezas de las que va el vídeo
// =====================================================================
const LM = { menos: W("lema", "menos"), min: W("lema", "minuto"), dur: len("lema", "voto") };
const RS = PORTAL.r; // 1 unidad = radio del aro
const LCAM_D = 1920 / (2 * RS * Math.tan((17 * PI) / 180));
const LCAM: Cam = { cam: [0, 0, LCAM_D], look: [0, 0, 0], fov: 34 };
const LYC = (960 - PORTAL.y) / RS;
const LemaWorld: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [-4, LM.dur - 4], [0, 1], { ...clamp, easing: Easing.bezier(0.4, 0, 0.5, 1) });
  const pale = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#D3E3C0", roughness: 0.5, clearcoat: 0.2, envMapIntensity: 0.5 }), []);
  const green = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#86CC0A", roughness: 0.28, clearcoat: 1, emissive: "#4E8A00", emissiveIntensity: 0.6 }), []);
  const items: React.ReactNode[] = [
    <group key="c" scale={0.125} rotation={[1.05, 0, Math.sin(f / 9) * 0.3]}>
      <Chip3D at={-20} accent={GREEN_L} logo="nvidia" logoColor={LOGO_G} logoSize={1.8} lidColor={LID} />
    </group>,
    <group key="d" scale={0.2} position={[0, -0.27, 0]} rotation={[0.05, Math.sin(f / 8) * 0.5, 0.08]}>
      <Doc3D title={["LEY"]} size={0.4} lines={4} />
    </group>,
    <group key="k" scale={0.15} position={[0, -0.04, 0]} rotation={[0.1, Math.sin(f / 9) * 0.5, 0]}>
      <Padlock3D at={-60} color="#F7B733" accent={GOLD} />
    </group>,
    <group key="g" scale={0.3}>
      <GlobePins3D t={f * 2} pins={PINS0} color={GREEN_L} />
    </group>,
    <group key="a" scale={0.26} rotation={[0, Math.sin(f / 7) * 0.6, 0]}>
      <Arrow3D color={RED} />
    </group>,
  ];
  const pulse = 1 + 0.06 * Math.exp(-Math.max(0, f - LM.menos) / 5) * (f >= LM.menos ? 1 : 0);
  return (
    <World3D {...LCAM} warm="#FFE3A8" cool={GREEN_L} env={0.65} sunK={1.2} bloom={0.8}>
      <group position={[0, LYC, 0]} scale={pulse}>
        <RingTimer3D p={p} r={1} color={GREEN} light={GREEN_L} />
        <Text3D text="<1" at={-2} stagger={2} mode="flip" material={green} size={0.7} depth={0.18} bevel={0.024} position={[0, 0.17, 0.05]} rotation={[0, Math.sin(f / 15) * 0.22, 0]} />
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
const PINS0 = [{ lat: 0.3, lon: 0.2, at: -20 }];
const LemaScene: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 60% at 50% ${PORTAL.y}px, #2f5a08 0%, #11260a 52%, #040a05 100%)` }}>
      <SpeedLines cx={PORTAL.x} cy={PORTAL.y} opacity={0.75} />
      <Embers n={30} seed="lm" size={0.9} speed={2.4} palette={EMB} />
      <LemaWorld />
      <Shockwave at={LM.menos} x={PORTAL.x} y={PORTAL.y} color={GREEN_L} max={760} width={26} />
      <Sparks at={LM.menos} x={540} y={1150} seed="lm2" n={30} speed={26} colors={["#fff", GREEN_L, GREEN]} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1004, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1.1, color: "#fff", textShadow: `0 5px 0 ${C.ink}`, scale: String(popSpring(f, 30, 1)) }}>TE LO CUENTO EN</div>
        <Slam at={LM.menos - 3} from={2.2} dur={6}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 116, lineHeight: 1.16, color: "#0d1c02", background: `linear-gradient(180deg, ${GREEN_XL}, ${GREEN_L} 55%, ${GREEN})`, padding: "0 34px 6px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${GREEN}`, whiteSpace: "nowrap" }}>MENOS DE 1 MINUTO</div>
        </Slam>
      </div>
      <WhiteFlash at={dur - 1} peak={0.25} dur={5} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. LA VOTACIÓN — un hemiciclo de 331 luces que se encienden una a una; en contra, 0
// =====================================================================
const VO = { n: W("voto", "331"), fav: W("voto", "favor"), nin: W("voto", "ninguno"), con: W("voto", "contra"), dur: len("voto", "ley") };
const voCam = (f: number): Cam => orbit(keys(f, [0, VO.dur], [-0.26, 0.2], Easing.inOut(Easing.sin)), keys(f, [0, VO.fav, VO.dur], [11.4, 10, 9.5]), keys(f, [0, VO.dur], [5.4, 4.4]), 880);
const VoWorld: React.FC<{ yes: number }> = ({ yes }) => {
  const f = useCurrentFrame();
  const pop = f >= VO.fav + 1 ? Math.exp(-(f - VO.fav - 1) / 7) : 0;
  return (
    <World3D {...voCam(f)} warm="#FFC27A" cool={GREEN_L} env={0.5} sunK={1} bloom={0.7}>
      <Reflect3D y={0} strength={0.14} size={9} color="#050a05">
        {() => (
          <group position={[0, 0, 0.5]} scale={0.95}>
            <Hemi3D n={331} yes={yes} color="#86D61A" pop={pop} />
          </group>
        )}
      </Reflect3D>
      <Glow3D color={GREEN} size={4.6} position={[0, 0.5, -0.6]} opacity={0.2 + (0.35 * yes) / 331 + 0.3 * pop} />
    </World3D>
  );
};
const Voto: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const sh = useShake(VO.nin + 3, 9, 14);
  const yes = Math.round(lerp(f, 0, VO.fav + 1, 0, 331, Easing.bezier(0.35, 0, 0.35, 1)));
  const c = projectCam([0, 0.4, 0], voCam(VO.fav + 1));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="hemiciclo" dur={dur} zoom={[1.08, 1.22]} par={[-24, 26]} dim={0.2} blur={1} tint={GREEN} />
      {vignette(0.72)}
      <VoWorld yes={yes} />
      {capShade(0.62)}
      <Shockwave at={VO.fav + 1} x={c.x} y={c.y} color={GREEN_L} max={760} width={26} />
      <Sparks at={VO.fav + 1} x={c.x} y={c.y} seed="vo" n={46} speed={32} colors={["#fff", GREEN_L, GREEN]} />
      <Shockwave at={VO.nin + 3} x={800} y={370} color={RED_L} max={420} width={20} />
      <Bar active={1} />
      <Note />
      <div style={{ position: "absolute", left: 60, width: 560, top: 214, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <MetalText text={String(yes)} size={270} top="#FBFFF2" mid="#C6F56E" bot="#6FB300" shineAt={VO.fav + 4} glow={GREEN} />
        <div style={{ marginTop: -26 }}>
          <Pill at={VO.fav - 2} size={42}>
            <Check size={42} /> A FAVOR
          </Pill>
        </div>
      </div>
      <div style={{ position: "absolute", left: 600, width: 420, top: 214, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Slam at={VO.nin - 2} from={2.4} dur={6}>
          <MetalText text="0" size={270} top="#FFF1EF" mid="#FF9C93" bot="#F0302B" shineAt={VO.con + 4} glow={RED} />
        </Slam>
        <div style={{ marginTop: -26 }}>
          <Pill at={VO.con - 2} size={42} border={RED_L} glow={RED}>
            <Cross size={42} /> EN CONTRA
          </Pill>
        </div>
      </div>
      <GtaFx name="ia23-sello" from={VO.fav - 30} style={{ translate: "36px -112px", scale: "0.92", transformOrigin: "504px 1372px" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LA LEY — candado al chip más potente; la cámara pasa al globo que comprueba dónde acaba cada chip
// =====================================================================
const LE = { fre: W("ley", "frena"), chi: W("ley", "chips"), pot: W("ley", "potentes"), obl: W("ley", "obliga"), com: W("ley", "comprobar"), don: W("ley", "donde"), aca: W("ley", "acaban"), dur: len("ley", "trump") };
const LX = 7;
const LP = LE.obl - 4;
const LOCK = LE.pot + 2;
const leCam = (f: number): Cam => {
  const a = keys(f, [0, LP, LP + 14, LE.dur], [-0.32, 0.14, -0.16, 0.12], Easing.inOut(Easing.sin));
  const d = keys(f, [0, LOCK, LP, LP + 14, LE.dur], [10.8, 9.7, 10, 10.8, 10]);
  return orbit(a, d, 2, 1180, keys(f, [LP, LP + 12], [0, LX], Easing.bezier(0.6, 0, 0.2, 1)));
};
const PINS = [
  { lat: 0.42, lon: -0.55, at: LE.com },
  { lat: -0.12, lon: 0.25, at: LE.com + 5 },
  { lat: 0.62, lon: 0.5, at: LE.com + 10 },
  { lat: -0.5, lon: -0.35, at: LE.don + 2 },
  { lat: 0.12, lon: -1.0, at: LE.don + 6, color: "#FF5A4D" },
];
const LeWorld: React.FC = () => {
  const f = useCurrentFrame();
  const fall = lerp(f, LE.pot - 6, LOCK, 0, 1, Easing.in(Easing.quad));
  const dim = lerp(f, LOCK, LOCK + 8, 1, 0.35);
  const a = f / 9;
  return (
    <World3D {...leCam(f)} warm="#FFC27A" cool={GREEN_L} env={0.6} sunK={1.4} sun={[2.5, 6, 6]} bloom={0.75}>
      <Reflect3D y={0} strength={0.14} size={24} color="#030805">
        {() => (
          <>
            {f < LP + 12 ? (
              <>
                <Pedestal3D h={0.36} r={0.96} color={f >= LOCK ? RED : GREEN} body="#7f8c78" />
                <group position={[0, 1.55 + (f >= LOCK ? -0.12 * Math.exp(-(f - LOCK) / 4) : 0.04 * Math.sin(f / 8)), 0]} rotation={[1.2, 0, 0.12 * Math.sin(f / 16)]} scale={0.43}>
                  <Chip3D at={2} accent={f >= LOCK ? RED : GREEN_L} logo="nvidia" logoColor={LOGO_G} logoSize={1.8} lidColor={LID} />
                </group>
                <group position={[0.62, 0.86 + (1 - fall) * 3.4, 1.12]} rotation={[0, -0.2, 0.05 * Math.sin(f / 7)]} scale={0.36}>
                  <Padlock3D at={-60} color="#F7B733" accent={f >= LOCK ? RED : GOLD} />
                </group>
              </>
            ) : null}
            {f >= LP ? (
              <group position={[LX, 0, 0]}>
                <Pedestal3D h={0.24} r={0.7} color={GREEN} body="#7f8c78" />
                <group position={[0, 1.42, 0]} scale={popSpring(f, 30, LP)}>
                  <GlobePins3D t={(f - LE.com) * 0.8} pins={PINS} color={GREEN_L} on={0.6} />
                </group>
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      {f >= LP ? (
        <group position={[LX + Math.cos(a) * 1.32, 1.45 + 0.4 * Math.sin(a * 0.7), Math.sin(a) * 1.4]} rotation={[1.1, 0, Math.sin(f / 7) * 0.2]} scale={0.12}>
          <Chip3D at={-20} accent={GREEN_L} logo="nvidia" logoColor={LOGO_G} logoSize={1.8} lidColor={LID} />
        </group>
      ) : null}
      <Glow3D color={f >= LOCK && f < LP ? RED : GREEN} size={5} position={[f < LP + 4 ? 0 : LX, 1.4, -1.2]} opacity={0.42 * (f < LP ? dim + 0.2 : 1)} />
    </World3D>
  );
};
const Ley: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const sh = useShake(LOCK, 10, 16);
  const l = projectCam([0.6, 0.9, 1.1], leCam(LOCK));
  const g = projectCam([LX, 1.42, 0.6], leCam(LE.aca));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="chip" dur={dur} zoom={[1.08, 1.26]} par={[-26, 28]} dim={0.22} blur={f >= LP ? 4 : 1} tint={GREEN} />
      {vignette(0.68)}
      <LeWorld />
      {capShade(0.6)}
      <Shockwave at={LOCK} x={l.x} y={l.y} color={RED_L} max={760} width={26} />
      <Sparks at={LOCK} x={l.x} y={l.y} seed="lk" n={46} speed={32} colors={["#fff", GOLD_L, RED]} />
      <WhiteFlash at={LOCK} peak={0.36} dur={7} />
      <Bar active={2} />
      <Note />
      <Title text="FRENA LOS MÁS" at={LE.fre - 2} size={120} top={218} out={LP} tone="white" />
      <Title text="POTENTES" at={LE.pot - 3} size={170} top={338} out={LP} tone="red" shine={LOCK + 4} />
      <Pill at={LE.chi - 2} size={38} border={RED_L} glow={RED} style={{ position: "absolute", left: 0, right: 0, top: 1200, ...(f >= LP + 2 ? { opacity: 0 } : {}) }}>
        <BrandLogo slug="nvidia" size={38} /> BLACKWELL: «RESTRINGIDOS»
      </Pill>
      <Title text="Y COMPROBAR" at={LE.com - 2} size={120} top={218} tone="white" />
      <Title text="DÓNDE ACABAN" at={LE.don - 2} size={142} top={340} tone="green" shine={LE.aca + 4} />
      <TargetMark at={LE.aca - 2} size={560} color={GREEN} light={GREEN_L} style={{ left: g.x - 280, top: g.y - 280 }} />
      <Pill at={LE.com + 3} size={42} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        📍 VERIFICACIÓN DE UBICACIÓN
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. LA FIRMA — el documento y la pluma, que se acerca a la línea y se aparta: «ya veremos»
// =====================================================================
const TR = { fal: W("trump", "falta"), fir: W("trump", "firma"), tru: W("trump", "trump"), mom: W("trump", "momento"), ya: W("trump", "ya"), ver: W("trump", "veremos"), dur: len("trump", "util") };
const trCam = (f: number): Cam => orbit(keys(f, [0, TR.tru, TR.dur], [0.34, 0.06, -0.16], Easing.inOut(Easing.sin)), keys(f, [0, TR.fir, TR.ya, TR.dur], [11.4, 9.8, 10.2, 9.6]), 1.9, 1176);
const TrWorld: React.FC = () => {
  const f = useCurrentFrame();
  const go = keys(f, [TR.fal, TR.fir + 1], [0, 1]);
  const away = lerp(f, TR.ya - 4, TR.ya + 8, 0, 1, Easing.bezier(0.3, 0, 0.2, 1));
  const shake = go * (1 - away) * 0.03;
  const near: V3 = [0.24 + shake * Math.sin(f * 1.1), 0.5 + Math.abs(shake * 1.5 * Math.sin(f * 0.8)), 0.32];
  const tip = mix3(mix3([1.5, 3.2, 1.4], near, go), [0.72, 0.98, 0.8], away);
  return (
    <World3D {...trCam(f)} warm="#FFC27A" cool="#8FB8FF" env={0.6} sunK={1.35} sun={[2.5, 6, 6]} bloom={0.6}>
      <Reflect3D y={0} strength={0.14} size={14} color="#060806">
        {() => (
          <>
            <group position={[-0.12, 0.05, 0]} rotation={[-0.1, 0.1, 0]} scale={0.79}>
              <Doc3D title={["EXPORT CONTROLS", "MODERNIZATION ACT"]} mark={f >= TR.ya ? popSpring(f, 30, TR.ya + 1) : 0} sign={1} />
            </group>
            <group position={tip} rotation={[0.42 - 0.2 * away, 0, -0.62 + 0.34 * away + shake * 2 * Math.sin(f * 1.1)]} scale={0.84}>
              <Pen3D accent={GREEN} />
            </group>
          </>
        )}
      </Reflect3D>
      <Glow3D color={GOLD} size={5} position={[0, 1.6, -1.2]} opacity={0.34} />
    </World3D>
  );
};
const Trump: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const s = projectCam([0.1, 0.42, 0.2], trCam(TR.fir));
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      <UhdPhoto dir={IMG} name="despacho" dur={dur} zoom={[1.08, 1.22]} par={[-24, 26]} dim={0.2} blur={1.5} tint={GOLD} />
      {vignette(0.7)}
      <TrWorld />
      {capShade(0.6)}
      <Shockwave at={TR.fir + 2} x={s.x} y={s.y} color={GOLD_L} max={420} width={18} />
      <Bar active={3} />
      <Note />
      <Title text="FALTA LA FIRMA" at={TR.fal - 2} size={136} top={222} out={TR.ya - 3} tone="gold" shine={TR.fir + 2} />
      <Pill at={TR.tru - 2} size={42} border={GOLD_L} glow={GOLD} style={{ position: "absolute", left: 0, right: 0, top: 380, ...(f >= TR.ya - 3 ? { opacity: 0 } : {}) }}>
        DE DONALD TRUMP
      </Pill>
      <Title text="«YA VEREMOS»" at={TR.ya - 1} size={150} top={226} tone="gold" shine={TR.ver + 4} />
      <Pill at={TR.ya + 3} size={36} border={GOLD_L} glow={GOLD} style={{ position: "absolute", left: 0, right: 0, top: 398 }}>
        «WE'LL SEE» · TRUMP, 22 DE DICIEMBRE
      </Pill>
      <Pill at={TR.mom - 2} size={34} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        YA APROBADA POR EL SENADO Y LA CÁMARA
      </Pill>
      {f >= TR.ya ? <Glint at={TR.ya} /> : null}
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. LO ÚTIL — todavía no es ley: aro de 10 días y calendario en el que los domingos no cuentan
// =====================================================================
const UT = { tod: W("util", "todavia"), no: W("util", "no"), ley: W("util", "ley"), tie: W("util", "tiene"), diez: W("util", "10"), sin: W("util", "sin"), dom: W("util", "domingos"), dec: W("util", "decidir"), dur: len("util", "opinion") };
const utCam = (f: number): Cam => orbit(keys(f, [0, UT.tie, UT.dur], [-0.3, 0.12, -0.14], Easing.inOut(Easing.sin)), keys(f, [0, UT.tie - 2, UT.diez + 6, UT.dur], [10.8, 10.2, 10.6, 10]), 1.9, 1010);
const UtWorld: React.FC = () => {
  const f = useCurrentFrame();
  const go = lerp(f, UT.tie - 5, UT.tie + 3, 0, 1, Easing.in(Easing.quad));
  const p = lerp(f, UT.tie, UT.dom + 4, 0, 1, Easing.bezier(0.4, 0, 0.4, 1));
  const gold = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#E9A21F", roughness: 0.26, clearcoat: 1, emissive: "#8a5200", emissiveIntensity: 0.5 }), []);
  const pale = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#CFC6AE", roughness: 0.6, envMapIntensity: 0.5 }), []);
  return (
    <World3D {...utCam(f)} warm="#FFC27A" cool={GREEN_L} env={0.6} sunK={1.35} sun={[2.5, 6, 6]} bloom={0.7}>
      {go < 1 ? (
        <Reflect3D y={0} strength={0.14} size={14} color="#050a05">
          {() => (
            <group position={[-2.6 * go, 0.04, -1.5 * go]} rotation={[-0.1, 0.16 - 1.2 * go, 0]} scale={0.7 * (1 - 0.5 * go)}>
              <Doc3D title={["EXPORT CONTROLS", "MODERNIZATION ACT"]} mark={0} />
            </group>
          )}
        </Reflect3D>
      ) : null}
      {f >= UT.tie - 1 ? (
        <group position={[0, 0.88, 0.3]} rotation={[0, 0.16 * Math.sin(f / 14), 0]} scale={0.84 * popSpring(f, 30, UT.tie - 1)}>
          <RingTimer3D p={p} r={1} color={GOLD} light={GOLD_L} />
          <Text3D text="10" at={UT.diez - 5} stagger={2} mode="flip" material={gold} size={0.78} depth={0.2} bevel={0.026} position={[0, 0.14, 0.05]} />
          <Text3D text="DÍAS" at={UT.diez + 1} stagger={1} mode="rise" material={pale} size={0.26} depth={0.07} bevel={0.01} position={[0, -0.44, 0.05]} />
        </group>
      ) : null}
      <Glow3D color={GOLD} size={4.6} position={[0, 1, -1]} opacity={0.34} />
    </World3D>
  );
};
const DAYS = ["1", "2", "3", "4", "DOM", "5", "6", "7", "8", "9", "10"];
const Util: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sh = useShake(UT.no + 3, 8, 12);
  const c = projectCam([0, 0.88, 0.3], utCam(UT.diez));
  const step = Math.max(1.6, (UT.dom - UT.diez) / DAYS.length);
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="despacho" dur={dur} zoom={[1.32, 1.16]} par={[24, -26]} dim={0.36} blur={4} tint={GREEN} />
      {vignette(0.7)}
      {f >= UT.diez ? <SpeedLines cx={c.x} cy={c.y} opacity={lerp(f, UT.diez, UT.diez + 5, 0, 0.45)} /> : null}
      <UtWorld />
      {capShade(0.62)}
      <Shockwave at={UT.diez + 1} x={c.x} y={c.y} color={GOLD_L} max={620} width={24} />
      <Sparks at={UT.diez + 1} x={c.x} y={c.y} seed="ut" n={36} speed={28} colors={["#fff", GOLD_L, GOLD]} />
      <Bar active={4} />
      <Note />
      <Pill at={1} size={40} bg={GOLD} border="#fff" glow={GOLD} color="#1c1403" style={{ position: "absolute", left: 0, right: 0, top: 212, rotate: "-2deg", ...(f >= UT.tie - 3 ? { opacity: 0 } : {}) }}>
        📌 LO ÚTIL
      </Pill>
      <Title text="TODAVÍA NO ES LEY" at={UT.tod - 2} size={130} top={288} out={UT.tie - 4} tone="green" shine={UT.ley + 4} />
      <GtaFx name="ia23-objetivo" from={UT.tie - 2} style={{ translate: "0 -82px" }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 1046, display: "flex", gap: 8, justifyContent: "center" }}>
        {DAYS.map((d, i) => {
          const at = Math.round(UT.diez + i * step);
          const sun = d === "DOM";
          const crossed = sun && f >= UT.dom - 2;
          return (
            <div key={d} style={{ position: "relative", width: sun ? 96 : 78, height: 92, borderRadius: 16, opacity: f >= at ? 1 : 0.0, scale: String(0.6 + 0.4 * popSpring(f, fps, at)), background: sun ? "rgba(70,12,10,0.92)" : "linear-gradient(180deg, #FFFBEA, #F2D58C)", border: `3px solid ${sun ? RED : "#fff"}`, color: sun ? RED_L : "#231703", fontFamily: FONT_HEAD, fontSize: sun ? 40 : 56, lineHeight: "84px", textAlign: "center", boxShadow: "0 8px 0 rgba(0,0,0,0.45)" }}>
              {d}
              {crossed ? (
                <svg width={96} height={92} viewBox="0 0 96 92" style={{ position: "absolute", left: -3, top: -3 }}>
                  <path d="M 12 80 L 84 12" stroke={RED} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - lerp(f, UT.dom - 2, UT.dom + 5, 0, 1)} />
                </svg>
              ) : null}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1166, display: "flex", gap: 22, justifyContent: "center", alignItems: "center" }}>
        <Pill at={UT.dec - 4} size={42} border={YES} glow={YES}>
          <Check size={42} /> FIRMAR
        </Pill>
        <Pill at={UT.dec} size={42} border={NO} glow={NO}>
          <Cross size={42} /> VETAR
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 7 + 8. OPINIÓN Y CIERRE — telón: el contrabando frenado, a un lado; los chips chinos que despegan, al otro; después, la pregunta
// =====================================================================
const OF = msToF(st("cierre")) - msToF(st("opinion")); // fotograma en que empieza el cierre dentro de esta escena
const OP = { op: W("opinion", "opinion"), fre: W("opinion", "frenar"), con: W("opinion", "contrabando"), sen: W("opinion", "sentido"), per: W("opinion", "pero"), chi: W("opinion", "china"), ace: W("opinion", "acelerara"), pro: W("opinion", "propios") };
const CI = { fir: OF + W("cierre", "firmara"), te: OF + W("cierre", "te"), com: OF + W("cierre", "comentarios") };
const O_SW = OP.per - 3; // el foco pasa del contrabando a los chips chinos
const stCam = (f: number): Cam => orbit(keys(f, [0, O_SW, OF + 20, OF + 140], [-0.2, 0.14, 0, 0.05], Easing.inOut(Easing.sin)), keys(f, [0, 30, OF - 6, OF + 14], [13.2, 12.2, 12, 11.2]), 2.1, keys(f, [OF - 6, OF + 12], [1150, 930]));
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
  const kL = ci ? 1 : 1 - 0.8 * right;
  const kR = ci ? 1 : right;
  const lift = lerp(f, OP.ace - 2, OP.ace + 26, 0, 1, Easing.bezier(0.5, 0, 0.6, 1));
  const down = lerp(f, OP.con - 6, OP.con, 0, 1, Easing.in(Easing.quad));
  const wob = 0.05 * Math.sin(f / 6);
  return (
    <World3D {...stCam(f)} warm="#FFC27A" cool={GREEN_L} env={0.55} sunK={1.2} sun={[0, 8, 5]} bloom={0.65}>
      <Reflect3D y={0} strength={0.13} size={15} color="#040a05">
        {() =>
          ci ? (
            <group scale={popSpring(f, 30, OF - 8)}>
              <group position={[-0.1, 0.02, 0]} rotation={[-0.08, 0.12 * Math.sin(f / 18), 0]} scale={0.72}>
                <Doc3D title={["EXPORT CONTROLS", "MODERNIZATION ACT"]} mark={f >= CI.fir - 2 ? 1 + 0.1 * Math.sin(f / 5) : 0} />
              </group>
              <group position={[0.62 + wob, 0.86 + 0.08 * Math.sin(f / 8), 0.6]} rotation={[0.25, 0, -0.6 + wob]} scale={0.7}>
                <Pen3D accent={GREEN} />
              </group>
            </group>
          ) : (
            <>
              <group position={[-1.04, 0, 0]}>
                <Pedestal3D h={0.3} r={0.98} color={GREEN} body="#7f8c78" on={kL} />
                <group position={[0.1, 1.16, -0.1]} rotation={[1.15, 0, 0.06 * Math.sin(f / 9)]} scale={0.32}>
                  <Chip3D at={-20} accent={GREEN_L} logo="nvidia" logoColor={LOGO_G} logoSize={1.8} lidColor={LID} />
                </group>
                <group position={[-0.82, 0.3, 0.62]} scale={0.5}>
                  <Barrier3D down={down} len={3.6} blink={f % 12 < 6 && kL > 0.5} />
                </group>
              </group>
              <group position={[1.1, 0, 0]}>
                <Pedestal3D h={0.3} r={0.86} color={RED} body="#7f8c78" on={0.2 + 0.8 * kR} />
                {[0, 1, 2].map((i) => (
                  <group key={i} position={[(i - 1) * 0.46 - 0.06, 0.84 + lift * (0.3 + i * 0.26) + 0.04 * Math.sin(f / 6 + i), 0.12 * i]} rotation={[1.24, 0, 0.1 * Math.sin(f / 9 + i * 2)]} scale={0.15 + 0.014 * i}>
                    <Chip3D at={-20} accent="#FF5A4D" lidColor="#D3200F">
                      <Star3D r={0.95} />
                    </Chip3D>
                  </group>
                ))}
                {lift > 0.02 ? (
                  <group position={[0, 0.6 + lift * 0.5, -0.55]} scale={[0.6, 0.3 + 0.72 * lift, 0.6]}>
                    <Arrow3D color="#FF3B30" down={false} />
                  </group>
                ) : null}
              </group>
            </>
          )
        }
      </Reflect3D>
      <Cone x={ci ? -0.9 : -1.04} on={kL} color={GREEN_XL} />
      <Cone x={ci ? 0.9 : 1.08} on={kR} color={ci ? GOLD_L : "#FF8A80"} />
      {!ci && kR > 0.05 ? <pointLight position={[1.1, 1.6, 2]} color={RED} intensity={4 * kR} distance={4.5} /> : null}
    </World3D>
  );
};
const Opinion: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bx = [294, 786];
  const tapY = 1036;
  const taps = [CI.fir + 9, CI.fir + 22];
  const tx = interpolate(f, [taps[0] - 12, taps[0] - 3, taps[0] + 3, taps[1] - 3], [bx[0] - 150, bx[0], bx[0], bx[1]], { ...clamp, easing: EASE_MOVE });
  const ty = tapY + 4 + interpolate(f, [taps[0] - 12, taps[0] - 3], [170, 0], clamp);
  const press = (at: number) => 1 - 0.1 * Math.sin(interpolate(f, [at, at + 7], [0, PI], clamp));
  const ci = f >= OF - 3; // a la vez que el mundo 3D
  const B = [
    { t: "SÍ", c: "#17A854", l: "#7BF0A8" },
    { t: "NO", c: "#E5261F", l: RED_L },
  ];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 95% 60% at 50% 760px, #2c5210 0%, #10240c 50%, ${NIGHT} 100%)` }}>
      <UhdPhoto dir={IMG} name={ci ? "hemiciclo" : "puerto"} dur={dur} zoom={[1.1, 1.24]} par={[-22, 24]} dim={0.36} blur={5} tint={GREEN} />
      {vignette(0.68)}
      <StageWorld />
      {capShade(0.62)}
      <Embers n={22} seed="op" size={0.7} speed={0.9} opacity={0.7} palette={EMB} />
      <Bar active={5} />
      <Note />
      {!ci ? (
        <>
          <Pill at={OP.op - 2} size={40} bg={GREEN} border="#fff" color="#0b1802" style={{ position: "absolute", left: 0, right: 0, top: 214, rotate: "-2deg" }}>
            <svg width={38} height={36} viewBox="0 0 38 36">
              <path d="M 6 3 H 32 a 4 4 0 0 1 4 4 V 22 a 4 4 0 0 1 -4 4 H 18 L 9 34 V 26 H 6 a 4 4 0 0 1 -4 -4 V 7 a 4 4 0 0 1 4 -4 Z" fill="#0b1802" />
              <path d="M 9 11 H 29 M 9 18 H 23" stroke={GREEN_L} strokeWidth={3.4} strokeLinecap="round" />
            </svg>
            MI OPINIÓN
          </Pill>
          <Title text="FRENAR EL CONTRABANDO" at={OP.fre - 2} size={98} top={300} out={O_SW} tone="white" />
          <Title text="TIENE SENTIDO" at={OP.sen - 5} size={132} top={402} out={O_SW} tone="green" />
          <Title text="PERO CHINA ACELERARÁ" at={OP.chi - 2} size={102} top={300} tone="white" />
          <Title text="SUS PROPIOS CHIPS" at={OP.pro - 2} size={122} top={404} tone="red" />
        </>
      ) : (
        <>
          <Title text="¿LA FIRMARÁ TRUMP?" at={OF - 1} size={116} top={236} tone="white" />
          {B.map((p, i) => (
            <div key={p.t} style={{ position: "absolute", left: bx[i] - 200, width: 400, top: tapY - 56, height: 112, borderRadius: 28, background: `linear-gradient(180deg, ${p.l}, ${p.c} 45%)`, color: "#fff", border: "4px solid rgba(255,255,255,0.65)", fontFamily: FONT_HEAD, fontSize: 84, lineHeight: "102px", textAlign: "center", scale: String(popSpring(f, fps, OF + 1 + i * 3) * press(taps[i])), textShadow: "0 3px 8px rgba(0,0,0,0.45)", boxShadow: `0 10px 0 ${C.ink}, 0 0 ${f >= taps[i] && f < taps[i] + 14 ? 70 : 26}px ${p.c}` }}>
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
                <CommentBubble w={110} color={GREEN} />
              </div>
            );
          })}
          <Tag at={CI.te - 2} top={1128} size={80} color="#0b1802" bg={`linear-gradient(180deg, ${GREEN_L}, ${GREEN})`}>
            TE LEO EN COMENTARIOS
          </Tag>
          <div style={{ position: "absolute", left: 40, right: 40, top: 1246, textAlign: "center", whiteSpace: "nowrap", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 22, lineHeight: 1.3, color: "#fff", opacity: lerp(f, OF + 6, OF + 16, 0, 0.85), textShadow: "0 2px 6px #000" }}>
            Fuentes: CNBC · ABC News · NBC News · The Hill · Quartz · Nasdaq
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
  <World3D {...orbit(-0.12, 8.9, 1.9, 1120)} warm="#FFC27A" cool={GREEN_L} env={0.65} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.75}>
    <Reflect3D y={0} strength={0.16} size={24} color="#030805">
      {() => (
        <>
          <group position={[0.02, 1.5, 0]} rotation={[1.3, 0.06, 0]} scale={0.5}>
            <Chip3D at={-40} accent={GREEN_L} logo="nvidia" logoColor={LOGO_G} logoSize={1.8} lidColor={LID} />
          </group>
          <group position={[-1.18, 0, 1.15]} scale={0.8}>
            <Barrier3D down={1} len={4.1} blink />
          </group>
        </>
      )}
    </Reflect3D>
    <Road3D color={GREEN} to={0.95} />
    <Glow3D color={GREEN} size={5.6} position={[0, 1.6, -1]} opacity={0.5} />
  </World3D>
);
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <UhdPhoto dir={IMG} name="puerto" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0} blur={0} tint={GREEN} />
    {vignette(0.66)}
    <ThumbWorld />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,10,5,0) 56%, rgba(3,10,5,0.86) 67%, rgba(3,10,5,0.94) 100%)" }} />
    <div style={{ position: "absolute", left: 80, top: 244, display: "flex" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1130, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <MetalText text="FRENO A LOS CHIPS" size={140} top="#FFFFFF" mid="#F1FAE4" bot="#BFD6A4" shineAt={-100} glow={GREEN} />
      <div style={{ marginTop: -22, display: "flex", alignItems: "center", gap: 30 }}>
        <MetalText text="PARA CHINA" size={176} top="#FFF1EF" mid="#FF9C93" bot="#F0302B" shineAt={-100} glow={RED} />
        <FlagCN h={112} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1524, display: "flex", justifyContent: "center", gap: 26, alignItems: "center" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 92, lineHeight: 1.14, color: "#0d1c02", background: `linear-gradient(180deg, ${GREEN_XL}, ${GREEN_L} 55%, ${GREEN})`, padding: "0 30px 5px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${GREEN}aa`, whiteSpace: "nowrap" }}>331 VOTOS A 0</div>
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_HEAD, fontSize: 92, lineHeight: 1.14, color: "#fff", background: `linear-gradient(180deg, #FF6A5E, #E0241C)`, padding: "0 28px 5px", borderRadius: 16, rotate: "2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${RED}aa`, whiteSpace: "nowrap" }}>
        <BrandLogo slug="nvidia" size={70} color="#fff" /> −4,6 %
      </div>
    </div>
    <AiImageNote top={1690} text="FONDO GENERADO CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: LemaScene, Enter: barsDown, overlap: TEAR, sfx: null },
  { key: "voto", firstSeg: "voto", C: Voto, Enter: portalIn, overlap: TEAR, sfx: null },
  { key: "ley", firstSeg: "ley", C: Ley, Enter: tapeIn, overlap: TEAR, sfx: null },
  { key: "trump", firstSeg: "trump", C: Trump, Enter: scanBack, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: scanIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: curtainIn, overlap: TEAR, sfx: null }, // incluye el cierre
];

const CUTS: [string, string, number][] = [
  ["lema", TRANS_SFX.bars, 0.48],
  ["voto", TRANS_SFX.portal, 0.5],
  ["ley", TRANS_SFX.tape, 0.5],
  ["trump", TRANS_SFX.scan, 0.44],
  ["util", TRANS_SFX.scan, 0.44],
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
      {/* gancho: los chips llegan, la barrera cae, la cámara pasa a Nvidia y se desploma */}
      {cue("hook", 0, "boom", 0.4)}
      {cue("hook", HK.apr - 2, "stamp", 0.32)}
      {cue("hook", STOP - 7, "whoosh_down", 0.34)}
      {cue("hook", STOP, "barrier", 0.5)}
      {cue("hook", STOP, "impact", 0.44)}
      {cue("hook", HK.chips - 2, "pop", 0.3)}
      {cue("hook", PAN + 1, "whoosh", 0.34)}
      {cue("hook", HK.cae - 2, "whoosh_down", 0.36)}
      {cue("hook", HK.cae + 5, "impact", 0.42)}
      {cue("hook", HK.pct - 2, "stamp", 0.36)}
      {/* lema */}
      {cue("lema", LM.menos - 1, "stamp", 0.44)}
      {cue("lema", LM.min, "ding", 0.26)}
      {/* votación: tictac del recuento, cierre y el cero */}
      {Array.from({ length: 7 }, (_, k) => cue("voto", 3 + Math.round((k * (VO.fav - 4)) / 7), "tick", 0.24))}
      {cue("voto", VO.fav + 1, "crown", 0.36)}
      {cue("voto", VO.fav + 1, "impact", 0.32)}
      {cue("voto", VO.nin + 3, "stamp", 0.4)}
      {cue("voto", VO.fav - 27, "whoosh", 0.22)}
      {cue("voto", VO.con - 2, "pop", 0.28)}
      {/* la ley: candado y rastreo */}
      {cue("ley", LE.fre + 2, "stamp", 0.28)}
      {cue("ley", LOCK, "lock", 0.52)}
      {cue("ley", LOCK, "impact", 0.4)}
      {cue("ley", LP + 1, "whoosh", 0.32)}
      {PINS.map((p) => cue("ley", p.at, "blip", 0.26))}
      {cue("ley", LE.aca - 2, "ding", 0.3)}
      {/* la firma */}
      {cue("trump", TR.fal + 2, "stamp", 0.28)}
      {cue("trump", TR.fir + 1, "snap", 0.3)}
      {cue("trump", TR.mom - 2, "pop", 0.24)}
      {cue("trump", TR.ya - 3, "whoosh", 0.34)}
      {cue("trump", TR.ya + 4, "stamp", 0.36)}
      {/* lo útil: 10 días */}
      {cue("util", 2, "pop", 0.3)}
      {cue("util", UT.no + 3, "stamp", 0.36)}
      {cue("util", UT.tie - 2, "whoosh", 0.3)}
      {cue("util", UT.diez + 1, "impact", 0.34)}
      {DAYS.map((_, i) => cue("util", Math.round(UT.diez + 1 + i * Math.max(1.6, (UT.dom - UT.diez) / DAYS.length)) + (i === 0 ? 1 : 0), "tick", 0.24))}
      {cue("util", UT.dom - 1, "snap", 0.34)}
      {cue("util", UT.dec - 4, "ding", 0.28)}
      {cue("util", UT.dec, "pop", 0.3)}
      {/* opinión y cierre */}
      {cue("opinion", OP.fre + 3, "stamp", 0.28)}
      {cue("opinion", OP.con, "barrier", 0.36)}
      {cue("opinion", O_SW + 1, "whoosh", 0.32)}
      {cue("opinion", OP.ace, "riser", 0.26)}
      {cue("opinion", OP.pro + 3, "impact", 0.38)}
      {cue("opinion", OF - 1, "whoosh", 0.32)}
      {[CI.fir + 9, CI.fir + 22].map((f) => cue("opinion", f, "pop", 0.42))}
      {cue("opinion", CI.te - 2, "impact", 0.36)}
      {cue("opinion", CI.com, "pop", 0.4)}
    </>
  );
};
