/**
 * ESCENAS — La IA de Elon Musk copió en secreto a Claude, según The New York Times (31 dic 2026).
 * Estructura «retención» (README → Guion): 0-4 s noticia con el titular entero desde el fotograma 0 · 4-12 s «Lo útil» · contexto con la pregunta
 * SÍ/NO en pantalla a mitad (MidPoll) y la respuesta de Musk · «Mi opinión» · pregunta final. «Te lo cuento en menos de 1 minuto» va escrito, no dicho.
 * Mundo propio: una clase donde el robot de Grok le copia el examen al de Claude. Kit 3D nuevo: clase3d.tsx (robots de marca, pupitre, examen, fotocopiadora,
 * microscopio, palanca) y dos cortes nuevos en transitions.tsx: «copy» (barra de luz de fotocopiadora) y «page» (hoja de examen que cae).
 * No se representa a ninguna persona real: son robots con el logo de cada IA. Fotos UHD generadas con IA en local (./img.sh). Música a medida: tts/score.py.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { CAST, Human3D, Post3D, Settings3D } from "./burro3d";
import { Bot3D, Copier3D, Copy3D, Desk3D, Exam3D, Lens3D, Lever3D, leverTip, Pencil3D, Scope3D } from "./clase3d";
import { useShake } from "./components";
import { EuPose, idlePose } from "./europa3d";
import { News3D } from "./faces3d";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, msToF, popSpring, seg, wordF } from "./lib";
import { Flip3D } from "./loop3d";
import { Glow3D, V3 } from "./models3d";
import { FixedLine, GtaFx, HookBadge, MidPoll, NewsBar, SceneDef, SceneProps } from "./news";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { Cam, projectCam, Reflect3D, World3D } from "./print3d";
import { BrandLogo3D, Pointer3D } from "./props3d";
import { Mobile3D } from "./trade3d";
import { makeEnter, TRANS_SFX } from "./transitions";

const IMG = "2026-12-31-ia"; // ./img.sh stories/2026-12-31-ia (aula, taquillas, copisteria, laboratorio)
const PI = Math.PI;

// ---------- colores ----------
const BLUE = "#1F7BFF";
const BLUE_L = "#8FC4FF";
const BLUE_XL = "#E1F0FF";
const CORAL = "#E8703F"; // Claude
const CORAL_L = "#FFC2A3";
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
const EMC: [string, string, string] = ["#FFF6F0", CORAL_L, CORAL]; // chispas coral

// ---------- tiempos (fotogramas dentro de cada escena) ----------
const st = (id: string) => (id === "hook" ? 0 : seg(id).startMs - 160);
const W = (id: string, q: string, n = 0) => wordF(id, q, st(id), n);
const len = (a: string, b: string) => msToF(st(b)) - msToF(st(a));

const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={6} label="NOTICIA IA" date="31 DIC" />;

// ---------- transiciones ----------
const Open = makeEnter("copy", 1, BLUE, BLUE_L, -14);
const pageIn = makeEnter("page", 1, "#E0506A", "#FFFFFF");
const copyIn = makeEnter("copy", 1, BLUE, "#CFE6FF");
const pageBack = makeEnter("page", -1, "#E0506A", "#FFFFFF");
const copyBack = makeEnter("copy", -1, BLUE, "#CFE6FF");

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
type Tone = "blue" | "gold" | "red" | "white" | "green" | "coral";
const TONES: Record<Tone, [string, string, string, string]> = {
  blue: ["#F2F9FF", BLUE_L, "#1F7BFF", BLUE],
  gold: ["#FFFBEA", GOLD_L, "#E08A1E", GOLD],
  red: ["#FFF1EF", "#FF9C93", "#F0302B", RED],
  white: ["#FFFFFF", "#EAF3FF", "#A9BEDF", "rgba(31,123,255,0.7)"],
  green: ["#F4FFF8", "#9CF0BD", "#1FB765", YES],
  coral: ["#FFF8F3", "#FFC9AE", "#EE7440", CORAL],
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

// ---------- poses ----------
const sadPose = (t: number): EuPose => ({ hands: [[-0.36, 0.62, 0.12], [0.36, 0.62 + 0.01 * Math.sin(t / 8), 0.12]], squat: 0.14, lean: 0.1 });
const gaspPose = (t: number): EuPose => ({ hands: [[-0.34, 1.5 + 0.02 * Math.sin(t / 2), 0.36], [0.34, 1.5 + 0.02 * Math.sin(t / 2 + 1), 0.36]], squat: 0.08, elbows: [1, -0.5, -0.1] });
const joyPose = (t: number, k = 1): EuPose => ({ hands: [[-0.6, 1.82 + 0.05 * Math.sin(t / 3), 0.1], [0.6, 1.82 + 0.05 * Math.sin(t / 3 + 0.8), 0.1]], squat: 0.04, hop: 0.12 * k * Math.abs(Math.sin(t / 4.2)), elbows: [1, -0.3, -0.2] });
const mix = (a: EuPose, b: EuPose, k0: number): EuPose => {
  const k = Math.max(0, Math.min(1, k0));
  const l = (p: V3, q: V3): V3 => [lerpN(p[0], q[0], k), lerpN(p[1], q[1], k), lerpN(p[2], q[2], k)];
  return { hands: [l(a.hands[0], b.hands[0]), l(a.hands[1], b.hands[1])], squat: lerpN(a.squat ?? 0, b.squat ?? 0, k), lean: lerpN(a.lean ?? 0, b.lean ?? 0, k), hop: lerpN(a.hop ?? 0, b.hop ?? 0, k), elbows: k < 0.5 ? a.elbows : b.elbows };
};
/** Pose de escribir sobre el pupitre: las manos apoyadas y la derecha moviéndose. */
const writePose = (t: number, k = 1): EuPose => ({ hands: [[-0.3, 0.98, 0.46], [0.24 + 0.05 * k * Math.sin(t * 0.9), 1.0 + 0.02 * k * Math.sin(t * 1.7), 0.48]], squat: 0.02, lean: 0.1, elbows: [0.9, -0.7, -0.3] });
/** Pose de chitón: una mano en la boca. */
const shhPose = (t: number): EuPose => ({ hands: [[-0.3, 0.98, 0.44], [0.06, 1.36 + 0.01 * Math.sin(t / 3), 0.46]], squat: 0.05, lean: 0.04, elbows: [1, -0.6, -0.1] });
const phonePose = (t: number): EuPose => ({ hands: [[-0.15, 1.08 + 0.01 * Math.sin(t / 5), 0.46], [0.15, 1.08 + 0.02 * Math.sin(t / 2.3), 0.46]], squat: 0.03, elbows: [1, -0.7, -0.2] });
/** Letrero del nombre bajo un robot (2D, encima del mundo). */
const NameTag: React.FC<{ x: number; y: number; at: number; text: string; bg: string; color?: string; size?: number }> = ({ x, y, at, text, bg, color = "#fff", size = 44 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x - 260, width: 520, top: y, display: "flex", justifyContent: "center", scale: String(popSpring(f, fps, at)) }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: size, lineHeight: 1.18, color, background: bg, padding: "0 22px 3px", borderRadius: 12, whiteSpace: "nowrap", boxShadow: `0 7px 0 ${C.ink}, 0 0 26px rgba(0,0,0,0.5)` }}>{text}</div>
    </div>
  );
};

// =====================================================================
// 1. GANCHO — en clase, el robot de Grok estira el cuello y las respuestas del examen de Claude vuelan al suyo; cae el periódico
// =====================================================================
const HK = { ia: W("hook", "ia"), elon: W("hook", "elon"), cop: W("hook", "copio"), sec: W("hook", "secreto"), cla: W("hook", "claude"), lo: W("hook", "lo"), nyt: W("hook", "new"), end: len("hook", "util") };
const HX = 0.96; // separación de los pupitres
const HSC = 0.95;
const FULL = HK.cla + 3; // los dos exámenes, iguales
const PAPER = HK.nyt - 3; // se planta el periódico
const LAUNCH = [0, 1, 2, 3, 4].map((i) => Math.round(lerpN(HK.elon - 7, FULL - 12, i / 4)));
const STRIPS = LAUNCH.flatMap((t, i) => [0, 3, 6].map((d, k) => ({ t: t + d, i, k }))); // tres tiras por respuesta
const hookCam = (f: number): Cam => orbit(keys(f, [-8, HK.cop, FULL, HK.end + 8], [0.2, 0.02, -0.06, 0.12], SINE), keys(f, [-8, HK.cop, HK.cop + 7, FULL, FULL + 6, HK.end + 8], [12.4, 11.7, 11.3, 11.6, 11.2, 11.9]), 2.25, 1210);
const claudeRow = (i: number): V3 => [-HX * HSC + 0.03, 0.66 + (0.27 - i * 0.142) * 0.86, 1.0];
const grokRow = (i: number): V3 => [HX * HSC + 0.03, 0.66 + (0.27 - i * 0.142) * 0.86, 1.0];
const HookWorld: React.FC = () => {
  const f = useCurrentFrame();
  const peek = lerp(f, 2, 10, 0.35, 1) - 0.75 * (lerp(f, HK.sec - 3, HK.sec + 2, 0, 1) - lerp(f, HK.cla - 3, HK.cla + 2, 0, 1));
  const shh = lerp(f, HK.sec - 3, HK.sec + 3, 0, 1) * (1 - lerp(f, HK.cla - 2, HK.cla + 5, 0, 1));
  const see = lerp(f, FULL, FULL + 5, 0, 1); // Claude se da cuenta
  const landed = LAUNCH.reduce((n, t) => n + lerp(f, t + 7, t + 9, 0, 1), 1);
  const mine = lerp(f, -10, FULL - 10, 0.34, 1, Easing.linear);
  const drop = lerp(f, PAPER - 9, PAPER, 0, 1, Easing.linear);
  const t = f - PAPER;
  const lg = kick(f, HK.cla + 1, 8);
  const gg = kick(f, HK.elon + 1, 8);
  return (
    <World3D {...hookCam(f)} warm={WARM} cool={COOL} env={0.68} sunK={1.65} sun={[2.5, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {() => (
          <>
            {/* Claude, escribiendo */}
            <group position={[-HX, 0, -0.12]} rotation={[0, 0.1, 0]} scale={HSC}>
              <Bot3D t={f + 12} brand="claude" pose={mix(writePose(f), gaspPose(f), see)} mood={see > 0.4 ? "wide" : "on"} look={[0.62 * see, 0.24 * (1 - see)]} glow={0.35 + 0.8 * lg} />
            </group>
            {/* Grok, copiando */}
            <group position={[HX - 0.1 * peek, 0, -0.12]} rotation={[0, -0.1, 0.17 * peek]} scale={HSC}>
              <Bot3D t={f} seed={3} brand="grok" pose={mix(writePose(f * 1.3), shhPose(f), shh)} mood={shh > 0.4 ? "wide" : see > 0.5 ? "happy" : "on"} look={[-0.92 * peek + 0.12 * shh, 0.1 * peek]} glow={0.35 + 0.9 * gg} />
            </group>
            {[-1, 1].map((s) => (
              <React.Fragment key={s}>
                <group position={[s * HX, 0, 0.42]} scale={HSC}>
                  <Desk3D />
                </group>
                <group position={[s * HX * HSC, 0.66 + 0.01 * Math.sin(f / 9 + s), 0.96]} rotation={[-0.1, -s * 0.05, s * 0.02]} scale={0.86 * (1 + 0.05 * kick(f, FULL, 6))}>
                  <Exam3D slug={s < 0 ? "claude" : "grok"} ink={CORAL} p={s < 0 ? mine : landed / 6} />
                </group>
              </React.Fragment>
            ))}
            {/* periódico */}
            {f >= PAPER - 9 ? (
              <group position={[0, 1.0 + 3.6 * (1 - drop * drop) + (t >= 0 ? 0.02 * Math.sin(f / 8) : 0), 1.75]} rotation={[-0.06, (1 - drop) * 5.2 + 0.06 * Math.sin(f / 12), t >= 0 ? -0.05 + 0.13 * Math.exp(-t / 7) * Math.sin(t / 1.8) : 0.3]} scale={0.7}>
                <News3D title="THE NEW YORK TIMES">
                  <group position={[-0.25, 0, 0.02]}>
                    <BrandLogo3D slug="grok" size={0.4} depth={0.03} color="#FFFFFF" metal={0.05} rough={0.5} glow={0.3} />
                  </group>
                  <group position={[0.27, 0, 0.02]}>
                    <BrandLogo3D slug="claude" size={0.4} depth={0.03} metal={0.05} rough={0.5} glow={0.3} />
                  </group>
                </News3D>
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      {/* respuestas que vuelan de un examen al otro */}
      {STRIPS.map(({ t: t0, i, k: lane }) => {
        const q = lerp(f, t0, t0 + 11, 0, 1, Easing.bezier(0.45, 0, 0.4, 1));
        if (f < t0 || q >= 1) return null;
        const a = claudeRow(i + 1);
        const b = grokRow(i + 1);
        const arc = Math.sin(PI * q);
        const up = 0.34 + 0.34 * lane;
        return (
          <group key={`${i}-${lane}`} position={[lerpN(a[0], b[0], q), lerpN(a[1], b[1], q) + up * arc, 1.05 + 0.5 * arc]} rotation={[0, 0, up * 1.3 * Math.cos(PI * q)]}>
            {[0, 1, 2].map((k) => (
              <mesh key={k} position={[-0.17 * k, -0.02 * k, -0.02 * k]} scale={[0.5 - 0.1 * k, 0.062, 0.02]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshBasicMaterial color={k ? CORAL : "#FFE3D2"} transparent opacity={k === 2 ? 0.45 : 0.95} toneMapped={false} />
              </mesh>
            ))}
          </group>
        );
      })}
      <Ripple at={FULL} x={HX} z={0.6} r={2.2} color={RED_L} />
      <Ripple at={PAPER} z={1.6} r={2.6} />
      <Glow3D color={CORAL} size={4.6} position={[-1.2, 1.3, -1.9]} opacity={0.5} />
      <Glow3D color={BLUE} size={4.8} position={[1.2, 1.4, -1.9]} opacity={0.5} />
    </World3D>
  );
};
const Hook: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(FULL, 10, 12);
  const b = useShake(PAPER, 9, 10);
  const g = projectCam([HX, 0.75, 1], hookCam(FULL));
  const p = projectCam([0, 0.9, 1.75], hookCam(PAPER));
  const h = projectCam([HX - 0.2, 2.25, 0], hookCam(HK.sec));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <Open>
        <AbsoluteFill style={{ background: NIGHT }}>
          <UhdPhoto dir={IMG} name="aula" dur={dur} zoom={[1.24, 1.08]} base={[0, 0]} par={[-22, 24]} dim={0.06} tint={BLUE} />
          {vignette(0.74)}
          <HookWorld />
          {capShade(0.6)}
          <Embers n={20} seed="hk" size={0.7} speed={1.1} opacity={0.6} palette={EMC} />
        </AbsoluteFill>
      </Open>
      <Shockwave at={FULL} x={g.x} y={g.y} color={RED_L} max={720} width={24} />
      <Sparks at={FULL} x={g.x} y={g.y} seed="fl" n={46} speed={30} colors={["#fff", CORAL_L, CORAL]} />
      <WhiteFlash at={FULL} peak={0.2} dur={6} />
      <Shockwave at={PAPER} x={p.x} y={p.y} color={BLUE_L} max={820} width={26} />
      <Sparks at={PAPER} x={p.x} y={p.y} seed="ny" n={40} speed={28} colors={["#fff", BLUE_L, BLUE]} />
      {f >= HK.sec - 2 && f < HK.cla + 3 ? <NameTag x={h.x + 10} y={586} at={HK.sec - 2} text="¡CHSSS…!" bg="#101624" size={58} /> : null}
      <HookBadge label="ÚLTIMA HORA" date="31 DIC 2026" />
      <Note top={106} />
      <Title text="LA IA DE ELON MUSK" at={-16} size={124} top={192} tone="white" shine={3} />
      <Title text="COPIÓ A CLAUDE" at={-16} size={156} top={310} tone="coral" shine={HK.cop + 3} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 488, display: "flex", justifyContent: "center", scale: String(1 + 0.07 * kick(f, HK.sec, 7) + 0.09 * kick(f, PAPER, 7)) }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 48, lineHeight: 1.18, color: "#fff", background: `linear-gradient(180deg, #4C93FF, ${BLUE} 55%, #0647BE)`, padding: "1px 28px 6px", borderRadius: 14, rotate: "-1.5deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 46px ${BLUE}99`, whiteSpace: "nowrap" }}>
          EN SECRETO, SEGÚN THE NEW YORK TIMES
        </div>
      </div>
      <FixedLine />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LO ÚTIL — tus publicaciones en X acaban en los apuntes de Grok; con el ajuste se cierra el grifo
// =====================================================================
const UT = { pub: W("util", "publicas"), x: W("util", "x"), grok: W("util", "grok"), tam: W("util", "tambien"), apr: W("util", "aprender"), ti: W("util", "ti"), lo: W("util", "lo"), apa: W("util", "apaga"), aju: W("util", "ajustes"), pri: W("util", "privacidad"), seg: W("util", "seguridad"), utl: W("util", "util"), end: len("util", "copias") };
const PHONE = UT.lo + 2; // entra el móvil con los ajustes
const STEPS = [UT.apa + 2, UT.aju + 7, UT.pri + 8];
const utCam = (f: number): Cam => orbit(keys(f, [0, UT.ti, PHONE, UT.end + 8], [-0.22, 0.05, 0.04, -0.12], SINE), keys(f, [0, 12, UT.ti, PHONE, PHONE + 10, UT.end + 8], [13.0, 12.0, 11.7, 12.2, 11.9, 11.5]), 2.0, 1206);
const NP = 11;
const T0 = UT.pub; // las publicaciones empiezan a salir
const UtWorld: React.FC = () => {
  const f = useCurrentFrame();
  const away = lerp(f, PHONE - 2, PHONE + 12, 0, 1);
  const rise = lerp(f, PHONE, PHONE + 11, 0, 1, Easing.out(Easing.back(1.25)));
  const step = STEPS.reduce((n, t) => n + lerp(f, t, t + 5, 0, 1, Easing.linear), 0);
  const row = Math.min(2, STEPS.filter((t) => f >= t - 8).length - 1);
  const rowY = keys(f, [STEPS[0], STEPS[1] - 7, STEPS[1] - 1, STEPS[2] - 7, STEPS[2] - 1], [0, 0, 1, 1, 2]);
  const notes = lerp(f, UT.grok - 4, UT.ti + 8, 0.02, 1, Easing.linear);
  const off = lerp(f, STEPS[2], STEPS[2] + 8, 0, 1);
  const xi = popSpring(f, 30, UT.x - 3) * (1 - lerp(f, UT.lo - 4, UT.lo + 4, 0, 1, Easing.in(Easing.quad)));
  return (
    <World3D {...utCam(f)} warm={WARM} cool={COOL} env={0.68} sunK={1.55} sun={[2.5, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={13} color={FLOOR}>
        {() => (
          <>
            <group position={[-1.18 - 0.3 * away, 0, 0.5 - 0.5 * away]} rotation={[0, 0.42, 0]} scale={0.84}>
              <Human3D t={f} seed={2} who={CAST[0]} pose={mix(phonePose(f), joyPose(f, 0.5), off)} mood={f < UT.ti - 2 ? "ok" : off > 0.5 ? "happy" : f < PHONE + 6 ? "shock" : "ok"} look={[f < UT.grok ? 0.05 : 0.34, f < UT.grok ? 0.24 : -0.04]} />
              {off < 0.3 ? (
                <group position={[0, 1.18, 0.56]} rotation={[-0.5, 0, 0]} scale={0.23}>
                  <Mobile3D />
                </group>
              ) : null}
            </group>
            <group position={[0.98 + 0.5 * away, 0, -0.1 - 0.5 * away]} rotation={[0, -0.16, 0]} scale={HSC}>
              <Bot3D t={f} seed={5} brand="grok" pose={mix(writePose(f * 1.5, 1 - off), sadPose(f), off)} mood={off > 0.5 ? "off" : f < UT.ti ? "on" : "happy"} look={[-0.42 * (1 - off), 0.12 * (1 - off)]} glow={0.35 + 0.8 * kick(f, UT.grok + 1, 8)} />
            </group>
            <group position={[0.98 + 0.5 * away, 0, 0.44 - 0.5 * away]} scale={HSC}>
              <Desk3D />
            </group>
            <group position={[0.94 + 0.54 * away, 0.66, 0.98 - 0.5 * away]} rotation={[-0.1, -0.06, 0.02]} scale={0.86}>
              <Exam3D title="APUNTES" slug="grok" ink={BLUE} p={notes} />
            </group>
            {xi > 0.01 ? (
              <group position={[-0.1, 1.98 + 0.03 * Math.sin(f / 8), -0.5]} rotation={[0, 0.5 * Math.sin(f / 13), 0]} scale={xi}>
                <BrandLogo3D slug="x" size={0.72} depth={0.16} color="#F4F7FD" metal={0.4} rough={0.22} glow={0.2} />
              </group>
            ) : null}
            {f > PHONE - 1 ? (
              <group position={[lerpN(-3.6, -0.05, rise), 1.02 + 0.02 * Math.sin(f / 9), 1.5]} rotation={[-0.03, 0.08 - 0.06 * Math.sin(f / 16) - 2.6 * (1 - rise), -0.25 * (1 - rise)]} scale={0.64}>
                <Settings3D
                  step={step}
                  title="AJUSTES"
                  head={["#0B0E16", "#1B2436"]}
                  slug="x"
                  accent="#0A4FD0"
                  rows={[
                    { a: "CONFIGURACIÓN", b: "Y PRIVACIDAD" },
                    { a: "PRIVACIDAD", b: "Y SEGURIDAD" },
                    { a: "USO COMPARTIDO", b: "DE DATOS > GROK" },
                  ]}
                />
                {row >= 0 ? (
                  <group position={[0.62, 0.52 - rowY * 0.66, 0.55]}>
                    <Pointer3D size={0.42} press={STEPS.reduce((n, t) => n + kick(f, t, 4), 0)} />
                  </group>
                ) : null}
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      {/* tus publicaciones, de tu móvil a los apuntes de Grok */}
      {Array.from({ length: NP }, (_, i) => {
        const t0 = T0 + i * 5;
        const q = lerp(f, t0, t0 + 26, 0, 1, Easing.bezier(0.4, 0, 0.6, 1));
        if (f < t0 || q >= 1 || f > PHONE + 10) return null;
        const arc = Math.sin(PI * q);
        const lane = ((i % 3) - 1) * 0.34;
        return (
          <group key={i} position={[lerpN(-0.95, 0.94, q), lerpN(1.05, 0.72, q) + (0.62 + lane) * arc, lerpN(0.95, 1.05, q) + 0.5 * arc]} rotation={[0.1 * Math.sin(f / 7 + i), 0.5 * Math.sin(f / 9 + i), 0.5 * (0.5 - q) + 0.2 * Math.sin(i * 2.1)]} scale={0.46 * Math.min(1, q * 5) * Math.min(1, (1 - q) * 4) * (1 - away)}>
            <Post3D kind={i} />
          </group>
        );
      })}
      <Ripple at={UT.x} x={-0.1} r={1.8} />
      <Ripple at={STEPS[2]} z={1} r={2.8} color={YES_L} />
      <Glow3D color={off > 0.5 ? YES : BLUE} size={5.6} position={[0.2, 1.4, -2]} opacity={0.5} />
    </World3D>
  );
};
const Util: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(STEPS[2], 9, 11);
  const x = projectCam([-0.1, 1.98, -0.5], utCam(UT.x));
  const c = projectCam([0, 0.55, 1.6], utCam(STEPS[2]));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="taquillas" dur={dur} zoom={[1.06, 1.26]} base={[0, 0]} par={[-26, 26]} dim={0.08} tint={BLUE} />
      {vignette(0.72)}
      <UtWorld />
      {capShade(0.62)}
      <Embers n={22} seed="ut" size={0.8} speed={1.2} opacity={0.6} palette={EMB} />
      <Shockwave at={UT.x} x={x.x} y={x.y} color={BLUE_L} max={420} width={18} />
      <Shockwave at={STEPS[2]} x={c.x} y={c.y} color={YES_L} max={880} width={28} />
      <Sparks at={STEPS[2]} x={c.x} y={c.y} seed="ng" n={56} speed={34} colors={["#fff", YES_L, YES, BLUE_L]} />
      <Bar active={2} />
      <Note />
      <Title text="¿PUBLICAS EN X?" at={-1} size={136} top={202} out={UT.lo - 3} tone="white" shine={UT.x + 3} />
      <Title text="GROK APRENDE DE TI" at={UT.grok - 3} size={118} top={336} out={UT.lo - 3} tone="gold" shine={UT.ti + 2} />
      <Pill at={UT.lo - 2} size={46} bg={BLUE} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 192, rotate: "-2deg" }}>
        📌 LO ÚTIL
      </Pill>
      <Title text="SE APAGA EN AJUSTES" at={UT.lo + 9} size={116} top={284} tone="white" shine={UT.aju + 4} />
      {f >= STEPS[1] - 2 ? (
        <Tag at={STEPS[1] - 2} top={418} size={52} bg={`linear-gradient(180deg, #D9FFE8, ${YES_L} 60%, ${YES})`} color="#06301A">
          DESMARCA LA CASILLA DE GROK
        </Tag>
      ) : null}
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. MÁS DE UN AÑO — la fotocopiadora de Grok no para y el contador de meses corre; entra Claude y aprieta el STOP
// =====================================================================
const CO = { hab: W("copias", "habria"), dur: W("copias", "durado"), mas: W("copias", "mas"), ano: W("copias", "ano"), has: W("copias", "hasta"), ant: W("copias", "anthropic"), se: W("copias", "se"), que: W("copias", "quejo"), end: len("copias", "musk") };
const STOP = CO.ant - 5; // Claude aprieta el botón
const MONTHS = ["1", "2", "4", "6", "8", "10", "11", "+12"];
const coCam = (f: number): Cam => orbit(keys(f, [0, CO.ano, STOP, CO.end + 8], [-0.2, 0.0, 0.06, 0.18], SINE), keys(f, [0, 12, CO.ano, STOP, STOP + 5, CO.end + 8], [13.2, 12.2, 11.9, 12.1, 11.5, 11.3]), 2.3, 1112);
const CPX = -0.12; // sitio de la fotocopiadora
const NC = 16;
const CopyWorld: React.FC = () => {
  const f = useCurrentFrame();
  const run = 1 - lerp(f, STOP, STOP + 3, 0, 1);
  const fs = Math.min(f, STOP);
  const scan = 0.5 - 0.5 * Math.cos((fs / 5.2) * PI);
  const v = lerp(f, 1, CO.ano - 1, 0, MONTHS.length - 1, Easing.linear);
  const come = lerp(f, CO.has - 5, STOP - 3, 0, 1, Easing.out(Easing.cubic));
  const press = lerp(f, STOP - 5, STOP, 0, 1);
  const caught = lerp(f, STOP, STOP + 5, 0, 1);
  const shiver = run * 0.012 * Math.sin(f * 2.3);
  return (
    <World3D {...coCam(f)} warm={WARM} cool={COOL} env={0.68} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {() => (
          <>
            <group position={[CPX + shiver, 0, 0.1]} rotation={[0, 0.1, 0]} scale={0.9}>
              <Copier3D scan={scan} led={caught > 0.5 ? "#FF3B30" : YES} press={press * (1 - lerp(f, STOP + 4, STOP + 9, 0, 1))} slug="grok" lid={1.12 - 0.25 * caught}>
                <group scale={0.78}>
                  <Copy3D slug="claude" color={CORAL} />
                </group>
              </Copier3D>
            </group>
            <group position={[-1.38, 0, 0.32]} rotation={[0, 0.5 - 0.42 * caught, 0]} scale={0.86}>
              <Bot3D
                t={f}
                seed={4}
                brand="grok"
                pose={mix({ hands: [[0.02, 1.02 + 0.05 * Math.sin(fs / 1.7), 0.52], [0.56, 1.24 + 0.07 * Math.sin(fs / 1.7 + 1.4), 0.4]], squat: 0.05, lean: 0.06, elbows: [1, -0.6, -0.2] }, gaspPose(f), caught)}
                mood={caught > 0.4 ? "wide" : "happy"}
                look={[0.3 + 0.22 * caught, 0.1 - 0.06 * caught]}
                glow={0.35}
              />
            </group>
            {f >= CO.has - 6 ? (
              <group position={[lerpN(3.3, 1.34, come), 0, 0.42]} rotation={[0, -0.62 + 0.1 * caught, 0]} scale={0.86}>
                <Bot3D t={f} seed={7} brand="claude" pose={mix(idlePose(f * 2), { hands: [[-0.66, 1.16, 0.44], [0.46, 0.78, 0.12]], squat: 0.03, lean: 0.1, elbows: [0.6, -0.7, -0.2] }, press)} mood={caught > 0.5 ? "effort" : "wide"} look={[-0.36, 0.08]} glow={0.35 + 0.7 * kick(f, STOP, 9)} />
              </group>
            ) : null}
            <group position={[0.5, 2.24 + 0.02 * Math.sin(f / 9), -0.75]} rotation={[0.04, -0.1 + 0.05 * Math.sin(f / 14), 0]} scale={0.54 * (1 + 0.14 * kick(f, CO.ano - 1, 7)) * Math.max(0.001, 1 - lerp(f, CO.se - 8, CO.se - 2, 0, 1, Easing.in(Easing.back(1.6))))}>
              <group position={[0, -0.98, 0]}>
                <Flip3D vals={MONTHS} v={v} unit="MESES" color="#1F5FD6" hot="#8FC4FF" lit={0.5 + 0.5 * Math.sin(f / 2)} />
              </group>
            </group>
          </>
        )}
      </Reflect3D>
      {/* copias que salen volando de la máquina */}
      {Array.from({ length: NC }, (_, i) => {
        const t0 = -14 + i * 4;
        if (f < t0 || t0 > STOP - 3) return null;
        const q = lerp(f, t0, t0 + 34, 0, 1, Easing.linear);
        if (q >= 1) return null;
        const s = i % 2 ? 1 : -1;
        const a = i * 1.7;
        const x = CPX + 0.2 + (1.5 + 0.5 * Math.sin(a)) * q * (s > 0 ? 1 : -1.15);
        const y = 1.18 + (2.3 + 0.35 * Math.cos(a)) * q - 3.1 * q * q;
        return (
          <group key={i} position={[x, Math.max(0.05, y), 0.55 + 1.15 * q + 0.2 * Math.sin(a)]} rotation={[-0.4 + 1.5 * q * s, 0.9 * Math.sin(f / 6 + a), s * (0.3 + 2.1 * q)]} scale={0.7 * Math.min(1, q * 7) * Math.min(1, (1 - q) * 5)}>
            <Copy3D slug="claude" color={CORAL} />
          </group>
        );
      })}
      <Ripple at={STOP} x={0.5} z={0.4} r={2.8} color={RED_L} />
      <Glow3D color={caught > 0.5 ? RED : BLUE} size={5.6} position={[0, 1.4, -2]} opacity={0.5} />
    </World3D>
  );
};
const Copias: React.FC<SceneProps> = ({ dur }) => {
  const a = useShake(STOP, 11, 12);
  const s = projectCam([0.52, 1.1, 0.6], coCam(STOP));
  const k = projectCam([0.5, 2.24, -0.75], coCam(CO.ano));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="copisteria" dur={dur} zoom={[1.08, 1.26]} base={[0, 0]} par={[24, -24]} dim={0.1} tint={BLUE} />
      {vignette(0.72)}
      <CopyWorld />
      {capShade(0.62)}
      <Embers n={20} seed="co" size={0.7} speed={1.3} opacity={0.55} palette={EMB} />
      <Sparks at={CO.ano - 1} x={k.x} y={k.y} seed="an" n={34} speed={24} colors={["#fff", GOLD_L, BLUE_L]} />
      <Shockwave at={STOP} x={s.x} y={s.y} color={RED_L} max={900} width={28} />
      <Sparks at={STOP} x={s.x} y={s.y} seed="sp" n={56} speed={34} colors={["#fff", RED_L, RED, GOLD_L]} />
      <WhiteFlash at={STOP} peak={0.2} dur={6} />
      <Bar active={3} />
      <Note />
      <Title text="MÁS DE UN AÑO" at={-1} size={146} top={202} out={CO.has - 3} tone="gold" shine={CO.ano + 2} />
      <Title text="HASTA QUE ANTHROPIC" at={CO.has - 2} size={108} top={204} tone="white" shine={STOP + 6} />
      <Title text="SE QUEJÓ" at={CO.se - 2} size={130} top={318} tone="red" shine={CO.que + 5} />
      <GtaFx name="ia31-pillados" from={STOP - 3} durationInFrames={60} style={{ translate: "0px -14px" }} />
      <MidPoll at={CO.dur + 6} question="¿ES TRAMPA?" color={BLUE} light={BLUE_L} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. MUSK RESPONDE — el microscopio busca el puntito de Claude entre los datos; después, el robot de Grok baja la palanca del acceso
// =====================================================================
const MU = { mus: W("musk", "musk"), res: W("musk", "responde"), can: W("musk", "cantidad"), mic: W("musk", "microscopica"), y: W("musk", "y"), fue: W("musk", "fue", 1), qui: W("musk", "quien"), cor: W("musk", "corto"), acc: W("musk", "acceso"), end: len("musk", "opinion") };
const TURN = MU.y - 1; // del microscopio a la palanca
const PULL = MU.cor + 5; // la palanca llega abajo
const COUNT = MU.res + 2; // entra el contador de tokens
const LVX = -0.62;
const LVZ = 0.35;
const muCam = (f: number): Cam => orbit(keys(f, [0, MU.mic, TURN, TURN + 8, PULL, MU.end + 8], [0.2, 0.06, 0.02, -0.12, 0.02, 0.14], SINE), keys(f, [0, 12, MU.mic, TURN, TURN + 8, PULL, PULL + 6, MU.end + 8], [13.0, 12.1, 11.6, 11.9, 12.5, 12.1, 11.5, 11.3]), 2.0, 1112);
const MuskWorld: React.FC = () => {
  const f = useCurrentFrame();
  const away = lerp(f, TURN - 3, TURN + 6, 0, 1, Easing.in(Easing.quad));
  const inn = lerp(f, TURN - 1, TURN + 9, 0, 1, Easing.out(Easing.back(1.1)));
  const lens = lerp(f, MU.can - 3, MU.can + 7, 0, 1, Easing.out(Easing.back(1.3)));
  const zoom = lerp(f, MU.mic, MU.mic + 9, 0, 1, Easing.out(Easing.back(1.5)));
  const on = 1 - lerp(f, PULL - 6, PULL, 0, 1, Easing.in(Easing.quad));
  const tip = leverTip(on);
  const LS = 1.02;
  const gx = LVX + tip[0] * LS;
  const gy = 1.02 + tip[1] * LS;
  const gz = LVZ + tip[2] * LS;
  const BX = 0.62;
  const BSC = 0.92;
  const grab = lerp(f, MU.fue - 4, PULL - 7, 0, 1);
  // la mano derecha del robot (su x negativa, girado hacia la palanca) sigue el mango
  const hand: V3 = [(gx + 0.16 - BX) / BSC, gy / BSC, (gz + 0.1 - 0.3) / BSC];
  return (
    <World3D {...muCam(f)} warm={WARM} cool={COOL} env={0.68} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.68}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {() => (
          <>
            {f < TURN + 7 ? (
              <group position={[0.98 + 3.6 * away, 0, -0.2]} rotation={[0, -0.75 + 0.12 * Math.sin(f / 15), 0]} scale={0.98}>
                <Scope3D on={1} beat={0.5 + 0.5 * Math.sin(f / 3)} />
              </group>
            ) : null}
            {f >= TURN - 2 ? (
              <>
                <group position={[LVX - 3.4 * (1 - inn), 1.02, LVZ]} rotation={[0, 0.16 * (1 - inn), 0]} scale={LS}>
                  <Lever3D on={on} label="ACCESO" sub="A CLAUDE" />
                </group>
                <group position={[BX + 3.2 * (1 - inn), 0, 0.3]} rotation={[0, 0, 0]} scale={BSC}>
                  <Bot3D
                    t={f}
                    seed={8}
                    brand="grok"
                    pose={mix(idlePose(f), { hands: [hand, [0.56, 0.8, 0.14]], squat: 0.05 + 0.22 * (1 - on), lean: 0.06, elbows: [0.7, -0.6, -0.2] }, grab)}
                    mood={on < 0.5 ? "happy" : grab > 0.3 ? "effort" : "on"}
                    look={[-0.4 * grab * on - 0.05, on < 0.5 ? 0 : -0.04]}
                    glow={0.35 + 0.8 * kick(f, PULL, 10)}
                  />
                </group>
              </>
            ) : null}
          </>
        )}
      </Reflect3D>
      {lens > 0.01 && f < TURN + 7 ? (
        <group position={[0.86 + 3.6 * away, 1.5 + 0.02 * Math.sin(f / 7), 1.0]} rotation={[0, -0.12, 0.04 * Math.sin(f / 11)]} scale={0.98 * lens * (1 + 0.06 * kick(f, MU.mic + 5, 7))}>
          <Lens3D zoom={zoom} beat={kick(f, MU.can + 8, 9)} slug="claude" />
        </group>
      ) : null}
      <Ripple at={PULL} x={-0.4} z={0.6} r={2.8} color={RED_L} />
      <Glow3D color={f >= PULL ? RED : BLUE} size={5.4} position={[f < TURN ? 0.8 : 0, 1.4, -2]} opacity={0.5} />
    </World3D>
  );
};
const Musk: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(PULL, 11, 12);
  const l = projectCam([0.86, 1.5, 1.0], muCam(MU.mic + 5));
  const tp = leverTip(0);
  const g = projectCam([LVX, 1.02 + tp[1], LVZ + tp[2]], muCam(PULL));
  const shade = lerp(f, COUNT - 4, COUNT + 6, 0, 1) * (1 - lerp(f, TURN - 4, TURN + 5, 0, 1));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="laboratorio" dur={dur} zoom={[1.26, 1.08]} base={[0, 0]} par={[-22, 22]} dim={0.1} tint={BLUE} />
      {vignette(0.72)}
      <AbsoluteFill style={{ opacity: shade, background: "linear-gradient(90deg, rgba(3,8,24,0.86) 0%, rgba(3,8,24,0.74) 38%, rgba(3,8,24,0) 62%)", maskImage: "linear-gradient(180deg, transparent 395px, #000 500px, #000 960px, transparent 1120px)", WebkitMaskImage: "linear-gradient(180deg, transparent 395px, #000 500px, #000 960px, transparent 1120px)" }} />
      <MuskWorld />
      {capShade(0.62)}
      <Embers n={20} seed="mu" size={0.7} speed={1} opacity={0.55} palette={EMB} />
      <Shockwave at={MU.mic + 4} x={l.x} y={l.y} color={CORAL_L} max={620} width={20} />
      <Sparks at={MU.mic + 4} x={l.x} y={l.y} seed="mi" n={34} speed={24} colors={["#fff", CORAL_L, CORAL]} />
      <SpeedLines cx={g.x} cy={g.y} opacity={0.5 * lerp(f, PULL - 6, PULL, 0, 1) * (1 - lerp(f, PULL + 2, PULL + 10, 0, 1))} />
      <Shockwave at={PULL} x={g.x} y={g.y} color={RED_L} max={900} width={28} />
      <Sparks at={PULL} x={g.x} y={g.y} seed="pl" n={70} speed={38} colors={["#fff", GOLD_L, GOLD, RED_L]} />
      <WhiteFlash at={PULL} peak={0.24} dur={7} />
      <Bar active={4} />
      <Note />
      <Title text="MUSK RESPONDE:" at={-1} size={96} top={196} out={TURN - 1} tone="white" shine={MU.res + 3} />
      <Title text="CANTIDAD MICROSCÓPICA" at={MU.can - 4} size={102} top={300} out={TURN - 1} tone="gold" shine={MU.mic + 5} />
      <GtaFx name="ia31-tokens" from={COUNT} durationInFrames={Math.min(91, TURN + 4 - COUNT)} style={{ translate: "0px -80px" }} />
      <Title text="Y DICE QUE EL ACCESO" at={TURN + 1} size={104} top={204} tone="white" shine={MU.qui + 2} />
      <Title text="LO CORTÓ ÉL" at={MU.cor - 3} size={150} top={312} tone="red" shine={PULL + 5} />
      <MidPoll at={-40} question="¿ES TRAMPA?" color={BLUE} light={BLUE_L} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. OPINIÓN — el examen copiado: el 10 se tacha y se queda en un 0
// =====================================================================
const OP = { op: W("opinion", "opinion"), cop: W("opinion", "copiar"), esc: W("opinion", "escondidas"), riv: W("opinion", "rival"), no: W("opinion", "no"), com: W("opinion", "competir"), end: len("opinion", "cierre") };
const STRIKE = OP.riv - 3; // el lápiz tacha el 10
const ZERO = OP.no + 2; // cae el 0
const EX: V3 = [0.62, 1.3, 0.35];
const ES = 1.54;
const opCam = (f: number): Cam => orbit(keys(f, [0, OP.riv, ZERO, OP.end + 10], [-0.22, 0.0, 0.06, 0.2], SINE), keys(f, [0, 12, OP.riv, ZERO, ZERO + 6, OP.end + 10], [13.0, 12.1, 12.0, 12.2, 11.5, 11.2]), 1.9, 1204);
const OpWorld: React.FC = () => {
  const f = useCurrentFrame();
  const strike = lerp(f, STRIKE, STRIKE + 7, 0, 1, Easing.inOut(Easing.quad));
  const zero = f >= ZERO;
  const pen = lerp(f, STRIKE - 9, STRIKE, 0, 1) * (1 - lerp(f, STRIKE + 8, STRIKE + 15, 0, 1));
  const sad = lerp(f, ZERO, ZERO + 6, 0, 1);
  const gp = zero ? 1.9 - 0.75 * lerp(f, ZERO, ZERO + 5, 0, 1, Easing.out(Easing.quad)) : lerp(f, 2, 9, 0, 1, Easing.out(Easing.back(1.8)));
  const peek = lerp(f, OP.esc - 6, OP.esc + 4, 0, 1) * (1 - lerp(f, OP.riv - 4, OP.riv + 4, 0, 1));
  return (
    <World3D {...opCam(f)} warm={WARM} cool={COOL} env={0.68} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={13} color={FLOOR}>
        {() => (
          <>
            <group position={EX} rotation={[-0.04, -0.12 + 0.04 * Math.sin(f / 13), -0.05 + 0.05 * kick(f, ZERO, 8) * Math.sin(f * 1.1)]} scale={ES * (1 + 0.05 * kick(f, ZERO, 7))}>
              <Exam3D slug="grok" ink={CORAL} p={1} grade={zero ? "0" : "10"} good={!zero} gp={gp} strike={zero ? 0 : strike} />
            </group>
            {pen > 0.01 ? (
              <group position={[EX[0] + ES * lerpN(-0.03, 0.51, strike) + 1.7 * (1 - pen), EX[1] + ES * lerpN(-0.547, -0.253, strike) + 0.35 * (1 - pen), EX[2] + 0.24]} rotation={[0.4, 0.1, -0.62]} scale={1.15}>
                <Pencil3D />
              </group>
            ) : null}
            <group position={[-1.08, 0, 0.45]} rotation={[0, 0.34, 0]} scale={0.9}>
              <Bot3D t={f} seed={9} brand="grok" pose={mix(mix(idlePose(f), shhPose(f), peek), sadPose(f), sad)} mood={sad > 0.4 ? "off" : peek > 0.4 ? "wide" : "happy"} look={[0.36 - 0.1 * peek, sad > 0.4 ? 0.3 : -0.05]} glow={0.35} />
            </group>
          </>
        )}
      </Reflect3D>
      <Ripple at={ZERO} x={0.6} z={0.5} r={2.8} color={RED_L} />
      <Glow3D color={zero ? RED : BLUE} size={5.8} position={[0.5, 1.5, -1.9]} opacity={0.5} />
    </World3D>
  );
};
const Opinion: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(ZERO, 11, 12);
  const z = projectCam([EX[0] + 0.36, EX[1] - 0.62, EX[2]], opCam(ZERO));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="aula" dur={dur} zoom={[1.3, 1.12]} base={[0, 0]} par={[24, -20]} dim={0.14} blur={1} tint={f < ZERO ? BLUE : RED} />
      {vignette(0.72)}
      <OpWorld />
      {capShade(0.6)}
      <Embers n={22} seed="op" size={0.8} speed={1.3} opacity={0.6} palette={EMB} />
      <Shockwave at={ZERO} x={z.x} y={z.y} color={RED_L} max={860} width={28} />
      <Sparks at={ZERO} x={z.x} y={z.y} seed="ze" n={60} speed={36} colors={["#fff", RED_L, RED]} />
      <WhiteFlash at={ZERO} peak={0.2} dur={6} />
      <Bar active={5} />
      <Note />
      <Pill at={OP.op - 4} size={42} bg={BLUE} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 198, rotate: "-2deg" }}>
        <svg width={38} height={36} viewBox="0 0 38 36">
          <path d="M 6 3 H 32 a 4 4 0 0 1 4 4 V 22 a 4 4 0 0 1 -4 4 H 18 L 9 34 V 26 H 6 a 4 4 0 0 1 -4 -4 V 7 a 4 4 0 0 1 4 -4 Z" fill="#fff" />
          <path d="M 9 11 H 29 M 9 18 H 23" stroke={BLUE} strokeWidth={3.4} strokeLinecap="round" />
        </svg>
        MI OPINIÓN
      </Pill>
      <Title text="COPIAR A ESCONDIDAS" at={OP.cop - 3} size={110} top={286} tone="white" shine={OP.esc + 4} />
      <Title text="NO ES COMPETIR" at={OP.no - 3} size={140} top={398} tone="red" shine={ZERO + 4} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿es trampa? Con el SÍ, un 0 en el examen; con el NO, un 10
// =====================================================================
const CI = { par: W("cierre", "para"), tra: W("cierre", "trampa"), te: W("cierre", "te"), com: W("cierre", "comentarios") };
const TAPS = [CI.tra + 4, CI.tra + 17];
const ciCam = (f: number): Cam => orbit(keys(f, [0, 110], [-0.14, 0.14], SINE), keys(f, [0, 16, 110], [13.6, 12.4, 11.7]), 1.75, 956);
const CiWorld: React.FC = () => {
  const f = useCurrentFrame();
  const both = lerp(f, CI.com - 4, CI.com + 6, 0, 1);
  const y = lerp(f, TAPS[0], TAPS[0] + 5, 0, 1) - lerp(f, TAPS[1] - 3, TAPS[1] + 3, 0, 1);
  const n = lerp(f, TAPS[1], TAPS[1] + 6, 0, 1) * (1 - both);
  const last = f >= TAPS[1] ? TAPS[1] : TAPS[0];
  const grade = f < TAPS[0] ? "?" : f < TAPS[1] ? "0" : f < CI.com - 1 ? "10" : "?";
  const turn = lerp(f, TAPS[1] - 4, TAPS[1] + 3, 0, 1, EASE_MOVE);
  const pop = 1 + 0.45 * kick(f, last, 5) + 0.3 * kick(f, CI.com - 1, 5);
  const foot = (c: string, k: boolean) => (
    <mesh position={[0, 0.07, 0]}>
      <cylinderGeometry args={[0.56, 0.66, 0.14, 48]} />
      <meshPhysicalMaterial color={k ? c : "#26304A"} roughness={0.4} clearcoat={0.8} />
    </mesh>
  );
  return (
    <World3D {...ciCam(f)} warm={WARM} cool={COOL} env={0.66} sunK={1.55} sun={[2, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {() => (
          <>
            <group position={[-1.2, 0, 0.1 + 0.25 * y]}>
              {foot("#1A9A50", y > 0.4)}
              <group position={[0, 0.14, 0]} rotation={[0, 0.3, 0]} scale={0.72}>
                <Bot3D t={f} seed={2} brand="claude" pose={mix(idlePose(f), joyPose(f, 1), y)} mood={y > 0.3 ? "happy" : n > 0.3 ? "wide" : "on"} look={[0.24, 0]} />
              </group>
            </group>
            <group position={[1.2, 0, 0.1 + 0.25 * n]}>
              {foot("#D9361E", n > 0.4)}
              <group position={[0, 0.14, 0]} rotation={[0, -0.3, 0]} scale={0.72}>
                <Bot3D t={f + 9} seed={6} brand="grok" pose={mix(mix(idlePose(f), sadPose(f), y), joyPose(f, 1), n)} mood={y > 0.3 ? "off" : n > 0.3 ? "happy" : "on"} look={[-0.24, 0.2 * Math.max(0, y)]} />
              </group>
            </group>
            <group position={[0, 1.02 + 0.02 * Math.sin(f / 9), 0.55]} rotation={[-0.04, PI * 2 * turn + 0.05 * Math.sin(f / 12), 0.03 * Math.sin(f / 15)]} scale={1.18}>
              <Exam3D slug="grok" ink={CORAL} p={1} grade={grade} good={grade === "10"} gp={pop * 1.12} />
            </group>
          </>
        )}
      </Reflect3D>
      <Ripple at={TAPS[0] + 2} x={-1.2} r={1.9} color={YES_L} />
      <Ripple at={TAPS[1] + 2} x={1.2} r={1.9} color={RED_L} />
      <Glow3D color={y > 0.4 ? YES : n > 0.4 ? RED : BLUE} size={5.4} position={[0, 1, -1.9]} opacity={0.45} />
    </World3D>
  );
};
const Cierre: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bx = [294, 786];
  const tapY = 1036;
  const tx = interpolate(f, [TAPS[0] - 9, TAPS[0] - 2, TAPS[0] + 3, TAPS[1] - 3], [bx[0] - 150, bx[0], bx[0], bx[1]], { ...clamp, easing: EASE_MOVE });
  const ty = tapY + 4 + interpolate(f, [TAPS[0] - 9, TAPS[0] - 2], [170, 0], clamp);
  const press = (at: number) => 1 - 0.1 * Math.sin(interpolate(f, [at, at + 7], [0, PI], clamp));
  const B = [
    { t: "SÍ", c: "#1D9C55", l: YES_L },
    { t: "NO", c: "#D9361E", l: "#FF9C7C" },
  ];
  const c = projectCam([0.28, 0.62, 0.6], ciCam(TAPS[0] + 4));
  const d = projectCam([0.28, 0.62, 0.6], ciCam(TAPS[1] + 4));
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      <UhdPhoto dir={IMG} name="taquillas" dur={dur} zoom={[1.24, 1.08]} par={[24, -24]} dim={0.12} tint={BLUE} />
      {vignette(0.72)}
      <CiWorld />
      {capShade(0.62)}
      <Embers n={22} seed="ci" size={0.7} speed={0.9} opacity={0.6} palette={EMB} />
      <Shockwave at={TAPS[0] + 2} x={c.x} y={c.y} color={RED_L} max={520} width={20} />
      <Sparks at={TAPS[0] + 2} x={c.x} y={c.y} seed="ci1" n={34} speed={25} colors={["#fff", RED_L, RED]} />
      <Shockwave at={TAPS[1] + 2} x={d.x} y={d.y} color={YES_L} max={520} width={20} />
      <Sparks at={TAPS[1] + 2} x={d.x} y={d.y} seed="ci2" n={34} speed={25} colors={["#fff", YES_L, YES]} />
      <Bar active={6} />
      <Note />
      <Title text="¿ES TRAMPA?" at={-1} size={186} top={216} tone="gold" shine={CI.tra + 4} />
      {B.map((p, i) => (
        <div key={p.t} style={{ position: "absolute", left: bx[i] - 200, width: 400, top: tapY - 56, height: 112, borderRadius: 28, background: `linear-gradient(180deg, ${p.l}, ${p.c} 45%)`, color: "#fff", border: "4px solid rgba(255,255,255,0.65)", fontFamily: FONT_HEAD, fontSize: 84, lineHeight: "102px", textAlign: "center", textShadow: "0 5px 0 rgba(0,0,0,0.35)", boxShadow: `0 10px 0 ${C.ink}, 0 0 40px ${p.c}aa`, scale: String(popSpring(f, fps, 2 + i * 3) * press(TAPS[i])) }}>
          {p.t}
        </div>
      ))}
      {TAPS.map((t, i) => (
        <React.Fragment key={t}>
          <Shockwave at={t} x={bx[i]} y={tapY} color={B[i].l} max={300} width={16} />
          <Sparks at={t} x={bx[i]} y={tapY} seed={`tp${i}`} n={20} speed={20} dur={16} colors={["#fff", B[i].l]} />
        </React.Fragment>
      ))}
      {f >= TAPS[0] - 9 && f < TAPS[1] + 18 ? <Tap x={tx} y={ty} down={TAPS.some((t) => f >= t - 2 && f < t + 4)} opacity={interpolate(f, [TAPS[1] + 8, TAPS[1] + 18], [1, 0], clamp)} /> : null}
      {f >= TAPS[1] + 4 ? <Glint at={TAPS[1] + 8} /> : null}
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const t0 = CI.com - 4 + k * 6;
        const p = lerp(f, t0, t0 + 46, 0, 1, Easing.bezier(0.2, 0.6, 0.4, 1));
        if (f < t0) return null;
        const x = [120, 960, 540, 850, 210, 640][k];
        return (
          <div key={k} style={{ position: "absolute", left: x - 80, top: 1040 - p * 560, opacity: Math.min(1, (1 - p) * 2.4), rotate: `${Math.sin(f / 6 + k) * 10}deg`, scale: String(0.55 + 0.45 * Math.min(1, p * 5)) }}>
            <CommentBubble w={160} color={BLUE} />
          </div>
        );
      })}
      <Tag at={CI.te - 2} top={1128} size={80}>
        TE LEO EN COMENTARIOS
      </Tag>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1246, textAlign: "center", whiteSpace: "nowrap", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 22, lineHeight: 1.3, color: "#fff", opacity: lerp(f, 6, 16, 0, 0.85), textShadow: "0 2px 6px #000" }}>
        Fuentes: The New York Times · Reuters · Forbes · Infobae · elDiario.es
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada 1080×1920; zona clave y 240-1680)
// =====================================================================
const ThumbWorld: React.FC = () => (
  <World3D {...orbit(-0.1, 10.4, 2.2, 1090, 0.02)} warm={WARM} cool={COOL} env={0.74} sunK={1.8} sun={[2.5, 6, 6]} bloom={0.66}>
    <Reflect3D y={0} strength={0.26} size={12} color={FLOOR}>
      {() => (
        <>
          <group position={[-0.92, 0, -0.1]} rotation={[0, 0.16, 0]} scale={0.98}>
            <Bot3D t={20} brand="claude" pose={writePose(3)} mood="wide" look={[0.5, 0.05]} glow={0.7} />
          </group>
          <group position={[0.78, 0, -0.1]} rotation={[0, -0.12, 0.16]} scale={1.02}>
            <Bot3D t={20} brand="grok" pose={shhPose(4)} mood="wide" look={[-0.55, 0.12]} glow={0.8} />
          </group>
          <group position={[-0.92, 0, 0.46]} scale={0.96}>
            <Desk3D />
          </group>
          <group position={[0.92, 0, 0.46]} scale={0.96}>
            <Desk3D />
          </group>
          <group position={[-0.86, 0.68, 1.02]} rotation={[-0.08, 0.06, -0.03]} scale={0.96}>
            <Exam3D slug="claude" ink={CORAL} p={1} />
          </group>
          <group position={[0.9, 0.68, 1.02]} rotation={[-0.08, -0.06, 0.03]} scale={0.96}>
            <Exam3D slug="grok" ink={CORAL} p={1} />
          </group>
        </>
      )}
    </Reflect3D>
    <group position={[-1.27, 2.42, -0.2]} rotation={[0, 0.25, 0.1]}>
      <BrandLogo3D slug="claude" size={0.62} depth={0.16} metal={0.12} rough={0.3} glow={0.4} />
    </group>
    <group position={[1.27, 2.42, -0.2]} rotation={[0, -0.25, -0.06]}>
      <BrandLogo3D slug="grok" size={0.62} depth={0.16} color="#FFFFFF" metal={0.2} rough={0.25} glow={0.35} />
    </group>
    <Glow3D color={CORAL} size={5} position={[-1.2, 1.4, -2]} opacity={0.6} />
    <Glow3D color={BLUE} size={5.4} position={[1.2, 1.5, -2]} opacity={0.7} />
  </World3D>
);
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <UhdPhoto dir={IMG} name="aula" dur={1} zoom={[1.1, 1.1]} par={[0, 0]} dim={0} tint={BLUE} />
    {vignette(0.5)}
    <ThumbWorld />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,8,24,0) 54%, rgba(3,8,24,0.9) 64%, rgba(3,8,24,0.985) 100%)" }} />
    <svg width={262} height={150} viewBox="-12 -12 262 150" style={{ position: "absolute", left: 416, top: 880, filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.7))" }}>
      <path d="M 0 40 H 142 V 6 L 232 63 L 142 120 V 86 H 0 Z" fill={CORAL} stroke="#fff" strokeWidth={11} strokeLinejoin="round" />
    </svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1130, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <MetalText text="LA IA DE MUSK" size={158} top="#FFFFFF" mid="#EAF3FF" bot="#A9BEDF" shineAt={-100} glow="rgba(31,95,240,0.8)" />
      <div style={{ marginTop: 16 }}>
        <MetalText text="COPIÓ A CLAUDE" size={156} top="#FFF8F3" mid="#FFC9AE" bot="#EE7440" shineAt={-100} glow={CORAL} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1512, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1.14, color: "#fff", background: `linear-gradient(180deg, #4C93FF, ${BLUE} 55%, #0647BE)`, padding: "0 32px 5px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${BLUE}88`, whiteSpace: "nowrap" }}>EN SECRETO, SEGÚN EL NYT</div>
    </div>
    <AiImageNote top={1700} text="FONDO GENERADO CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "util", firstSeg: "util", C: Util, Enter: pageIn, overlap: TEAR, sfx: null },
  { key: "copias", firstSeg: "copias", C: Copias, Enter: copyIn, overlap: TEAR, sfx: null },
  { key: "musk", firstSeg: "musk", C: Musk, Enter: pageBack, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: copyBack, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: pageIn, overlap: TEAR, sfx: null },
];

const CUTS: [string, string, number][] = [
  ["util", TRANS_SFX.page, 0.5],
  ["copias", TRANS_SFX.copy, 0.46],
  ["musk", TRANS_SFX.page, 0.5],
  ["opinion", TRANS_SFX.copy, 0.46],
  ["cierre", TRANS_SFX.page, 0.5],
];
export const SfxCues: React.FC = () => {
  const g = (id: string, f: number) => (id === "hook" ? 0 : sceneF(id)) + f;
  const cue = (id: string, f: number, src: string, volume: number) => <Sfx key={`${id}-${f}-${src}`} at={g(id, f)} src={src} volume={volume} />;
  return (
    <>
      {CUTS.map(([id, src, v]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={v} />
      ))}
      {/* cortes: la hoja corta el aire y la fotocopiadora termina con un golpe de luz */}
      {["util", "musk", "cierre"].map((id) => cue(id, 5, "whoosh", 0.32))}
      {["copias", "opinion"].map((id) => cue(id, 9, "shimmer", 0.22))}
      {/* gancho: las respuestas vuelan una a una, examen igual, chitón y periódico */}
      {cue("hook", 0, "scan", 0.4)}
      {cue("hook", 0, "boom", 0.32)}
      {LAUNCH.map((t) => cue("hook", t, "flutter", 0.2))}
      {LAUNCH.slice(1).map((t) => cue("hook", t + 8, "tick", 0.3))}
      {cue("hook", HK.sec - 2, "pop", 0.34)}
      {cue("hook", FULL, "impact", 0.46)}
      {cue("hook", FULL, "stamp", 0.4)}
      {cue("hook", PAPER - 8, "whoosh_down", 0.3)}
      {cue("hook", PAPER, "impact", 0.42)}
      {/* útil: el logo de X, publicaciones, el móvil y tres casillas */}
      {cue("util", UT.x - 2, "pop", 0.36)}
      {[UT.grok - 2, UT.tam + 6, UT.ti].map((t) => cue("util", t, "flutter", 0.24))}
      {cue("util", UT.lo - 1, "pop", 0.34)}
      {cue("util", PHONE + 1, "whoosh", 0.34)}
      {STEPS.map((t) => cue("util", t, "pop", 0.38))}
      {cue("util", STEPS[2] + 3, "ding", 0.38)}
      {cue("util", STEPS[2], "impact", 0.32)}
      {/* copias: contador de meses, riser y STOP */}
      {[2, 8, 14, 20, 26].filter((t) => t < CO.ano - 3).map((t) => cue("copias", t, "tick", 0.3))}
      {cue("copias", 3, "printing", 0.3)}
      {cue("copias", CO.ano - 1, "ding", 0.36)}
      {cue("copias", CO.has - 4, "whoosh", 0.28)}
      {cue("copias", STOP, "impact", 0.48)}
      {cue("copias", STOP, "stamp", 0.42)}
      {cue("copias", STOP + 3, "collapse", 0.2)}
      {/* musk: contador, lupa y palanca */}
      {cue("musk", COUNT, "bars", 0.26)}
      {cue("musk", MU.can - 2, "whoosh", 0.26)}
      {cue("musk", MU.mic + 4, "shimmer", 0.36)}
      {cue("musk", TURN, "whoosh", 0.34)}
      {cue("musk", PULL - 8, "riser", 0.2)}
      {cue("musk", PULL, "impact", 0.5)}
      {cue("musk", PULL + 1, "glitch", 0.3)}
      {/* opinión: tachón y cero */}
      {cue("opinion", OP.op - 3, "pop", 0.28)}
      {cue("opinion", STRIKE + 1, "slash", 0.3)}
      {cue("opinion", ZERO, "stamp", 0.48)}
      {cue("opinion", ZERO, "impact", 0.4)}
      {/* cierre */}
      {cue("cierre", CI.tra, "stamp", 0.3)}
      {TAPS.map((t) => cue("cierre", t, "pop", 0.42))}
      {cue("cierre", TAPS[0] + 3, "whoosh_down", 0.3)}
      {cue("cierre", TAPS[1] + 3, "ding", 0.36)}
      {cue("cierre", CI.te - 2, "impact", 0.32)}
      {cue("cierre", CI.com, "pop", 0.4)}
    </>
  );
};
