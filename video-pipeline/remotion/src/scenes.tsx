/**
 * ESCENAS — «Europa ya entrena su propia IA: se llama EUROPA y será gratis» (30 dic 2026, 2.º vídeo).
 * Estilo: «gimnasio de campeones», azul y dorado de la bandera europea. Kit 3D nuevo: europa3d.tsx (robot atleta articulado, barra con discos,
 * corro de 12 estrellas que se vuelven 12 ceros, banderas que ondean, Júpiter, fichas de idiomas, enchufes, ventana emergente) y dos cortes nuevos en
 * transitions.tsx: «stars» (las doce estrellas se abren) y «plate» (un disco de pesas rueda por la pantalla).
 * Fotos UHD generadas con IA en local (./img.sh). Música a medida: tts/score.py.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { CommentBubble } from "./art";
import { useShake } from "./components";
import { barY, barZ, Barbell3D, EuPose, Europa3D, Flag3D, idlePose, Jupiter3D, LangDisc3D, LANGS, liftPose, Plug3D, Popup3D, runPose, StarMesh, StarRing3D, Treadmill3D } from "./europa3d";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, msToF, popSpring, seg, wordF } from "./lib";
import { Brain3D, Pillar3D, Tower3D } from "./limit3d";
import { Rope3D } from "./loop3d";
import { Glow3D, V3 } from "./models3d";
import { GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { Cam, projectCam, Reflect3D, Text3D, World3D } from "./print3d";
import { BrandLogo3D, PriceTag3D, RingTimer3D } from "./props3d";
import { Warn3D } from "./trade3d";
import { makeEnter, PORTAL, TRANS_SFX } from "./transitions";

const IMG = "2026-12-30-ia-2"; // ./img.sh stories/2026-12-30-ia-2 (gimnasio, superordenador, jupiter, estadio)
const PI = Math.PI;

// ---------- colores ----------
const BLUE = "#1F5FF0";
const BLUE_L = "#8FC4FF";
const BLUE_XL = "#E1F0FF";
const RED = "#E5261F";
const RED_L = "#FFB0A8";
const GOLD = "#F7B733";
const GOLD_L = "#FFE08A";
const YES = "#2ECC71";
const YES_L = "#9CF0BD";
const NIGHT = "#030818";
const FLOOR = "#040A1C";
const WARM = "#FFE2B4";
const COOL = "#7FA6FF";
const BODY = "#3C4A6B"; // peanas
const EMB: [string, string, string] = ["#FFF6D8", "#FFE08A", "#F7B733"]; // chispas doradas

// ---------- tiempos (fotogramas dentro de cada escena) ----------
const st = (id: string) => (id === "hook" ? 0 : seg(id).startMs - 160);
const W = (id: string, q: string, n = 0) => wordF(id, q, st(id), n);
const len = (a: string, b: string) => msToF(st(b)) - msToF(st(a));

const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={7} label="NOTICIA IA" date="30 DIC" />;

// ---------- transiciones ----------
const Open = makeEnter("stars", 1, "#1C4FCB", "#FFC933", -5);
const scanIn = makeEnter("scan", 1, BLUE, BLUE_L);
const plateIn = makeEnter("plate", 1, "#1C4FCB", "#FFC933");
const starsIn = makeEnter("stars", 1, "#1C4FCB", "#FFC933");
const levelIn = makeEnter("level", 1, BLUE, BLUE_L);
const starsBack = makeEnter("stars", -1, "#1C4FCB", "#FFC933");
const plateBack = makeEnter("plate", -1, "#1C4FCB", "#FFC933");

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

// ---------- piezas de esta historia ----------
/** Chispas de la cinta y del suelo: rayas que pasan hacia atrás para dar velocidad. */
const LaneMarks: React.FC<{ run: number; lanes: number[]; from?: number; to?: number; color?: string }> = ({ run, lanes, from = 3, to = -15, color = "#C8D8F5" }) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5, toneMapped: false, depthWrite: false }), [color]);
  const L = from - to;
  return (
    <>
      {lanes.flatMap((x) =>
        Array.from({ length: 12 }, (_, i) => {
          const z = from - ((((i * L) / 12 + run) % L) + L) % L;
          return (
            <mesh key={`${x}${i}`} position={[x, 0.012, z]} rotation={[-PI / 2, 0, 0]} material={m}>
              <planeGeometry args={[0.055, 0.8]} />
            </mesh>
          );
        }),
      )}
    </>
  );
};
/** Estela de estrellas doradas detrás del corredor. */
const StarTrail: React.FC<{ x: number; y: number; z: number; k: number; n?: number }> = ({ x, y, z, k, n = 14 }) => {
  const f = useCurrentFrame();
  if (k <= 0) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const q = ((f * 0.055 + i / n) % 1 + 1) % 1;
        return (
          <group key={i} position={[x + 0.5 * (random(`tx${i}`) - 0.5) * (1 + q), y + 0.75 * (random(`ty${i}`) - 0.5), z - 0.35 - q * 3.6]} rotation={[0, f / 6 + i, f / 9 + i]}>
            <StarMesh r={0.12 * (1 - q) * k * (0.6 + 0.6 * random(`ts${i}`))} />
          </group>
        );
      })}
    </>
  );
};
const mixPose = (a: EuPose, b: EuPose, k: number): EuPose => {
  const l = (p: V3, q: V3): V3 => [lerpN(p[0], q[0], k), lerpN(p[1], q[1], k), lerpN(p[2], q[2], k)];
  const fa = a.feet ?? [[-0.17, 0.08, 0], [0.17, 0.08, 0]];
  const fb = b.feet ?? [[-0.17, 0.08, 0], [0.17, 0.08, 0]];
  return { hands: [l(a.hands[0], b.hands[0]), l(a.hands[1], b.hands[1])], feet: [l(fa[0], fb[0]), l(fa[1], fb[1])], squat: lerpN(a.squat ?? 0, b.squat ?? 0, k), lean: lerpN(a.lean ?? 0, b.lean ?? 0, k), hop: lerpN(a.hop ?? 0, b.hop ?? 0, k), elbows: k < 0.5 ? a.elbows : b.elbows };
};
const cheer = (t: number, k = 1): EuPose => ({ hands: [[-0.62, 1.95 + 0.06 * Math.sin(t / 3), 0.12], [0.62, 1.95 + 0.06 * Math.sin(t / 3 + 0.8), 0.12]], squat: 0.05, hop: 0.12 * k * Math.abs(Math.sin(t / 4.2)), elbows: [1, -0.3, -0.2] });

// =====================================================================
// 1. GANCHO — el robot EUROPA levanta la barra y, al bloquearla arriba, se enciende el corro de doce estrellas
// =====================================================================
const HK = { eu: W("hook", "europa"), ent: W("hook", "entrena"), pro: W("hook", "propia"), ia: W("hook", "ia"), lla: W("hook", "llama"), eu2: W("hook", "europa", 1), gra: W("hook", "gratis"), end: len("hook", "lema") };
const LOCK = HK.ia - 1; // barra arriba
const NAME = HK.lla - 4; // cambia el titular
const FREE = HK.gra - 2; // cae la etiqueta de 0 €
const lift = (f: number) => keys(f, [-6, HK.ent - 11, HK.ent + 1, HK.pro - 5, LOCK], [0, 0.03, 0.5, 0.5, 1]);
const hookCam = (f: number): Cam => orbit(keys(f, [-6, HK.ent, LOCK, HK.end + 8], [-0.3, -0.16, 0.05, 0.22], SINE), keys(f, [-6, HK.ent, LOCK, LOCK + 8, HK.end + 8], [10.8, 11.6, 13.9, 13.4, 12.9]), 1.75, 1204);
const HookWorld: React.FC = () => {
  const f = useCurrentFrame();
  const k = lift(f);
  const up = lerp(f, LOCK - 1, LOCK + 3, 0, 1);
  const shake = (1 - up) * (f > HK.ent - 11 ? 0.012 : 0) * Math.sin(f * 2.1);
  const y = barY(k) + shake;
  const beat = kick(f, LOCK + 1, 6) + kick(f, HK.eu2, 7) + 0.7 * kick(f, HK.gra, 7);
  const tag = popSpring(f, 30, FREE);
  return (
    <World3D {...hookCam(f)} warm={WARM} cool={COOL} env={0.66} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.7}>
      <group position={[0, 1.36, -0.95]} scale={1 + 0.05 * beat}>
        <StarRing3D r={1.66} size={0.2} p={lerp(f, LOCK - 1, LOCK + 13, 0, 12, Easing.linear)} spin={f / 150} beat={beat} glow={1 + 0.8 * beat} />
      </group>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {() => (
          <>
            {[-1, 1].map((s) => {
              const q = popSpring(f, 30, (f < NAME - 2 ? 1e5 : NAME) + (s > 0 ? 3 : 0));
              return q > 0.01 ? (
                <group key={s} position={[s * 1.12, 0, -1.5]} scale={[q, q, q]}>
                  <Flag3D kind="eu" w={1.05} pole={2.7} left={s < 0} seed={s} />
                </group>
              ) : null;
            })}
            <Europa3D t={f} pose={liftPose(k)} mood={up > 0.5 ? "happy" : f > HK.ent - 12 ? "effort" : "on"} look={[0.12 * Math.sin(f / 13), k < 0.4 ? 0.12 : -0.04]} />
            <group position={[0, y, barZ(k)]} rotation={[0, 0, 0.02 * Math.sin(f / 3) * (1 - up)]}>
              <Barbell3D roll={f / 30} />
              {f >= FREE ? (
                <group position={[-0.4, -0.86, 0.34]} rotation={[0, 0.08, 0.14 * Math.exp(-(f - FREE) / 16) * Math.sin((f - FREE) / 2.6)]} scale={0.36 * tag}>
                  <PriceTag3D title="0 €" sub="GRATIS" w={1.9} h={1.3} color="#F7B733" />
                </group>
              ) : null}
            </group>
          </>
        )}
      </Reflect3D>
      <Ripple at={LOCK} r={2.7} color={GOLD_L} />
      <Ripple at={HK.ent} r={1.9} />
      <Glow3D color={up > 0.5 ? GOLD : BLUE} size={6.4} position={[0, 1.4, -2.6]} opacity={0.4 + 0.3 * up} />
    </World3D>
  );
};
const Hook: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(HK.ent, 8, 8);
  const b = useShake(LOCK, 14, 16);
  const c = projectCam([0, 2.1, 0.1], hookCam(LOCK));
  const g = projectCam([-0.4, 1.35, 0.4], hookCam(FREE));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <Open>
        <AbsoluteFill style={{ background: NIGHT }}>
          <UhdPhoto dir={IMG} name="gimnasio" dur={dur} zoom={[1.3, 1.12]} base={[0, 0]} par={[-22, 24]} dim={0.06} tint={BLUE} />
          {vignette(0.72)}
          <SpeedLines cx={540} cy={820} opacity={f < 14 ? 0.3 : lerp(f, 14, 24, 0.3, 0)} />
          <HookWorld />
          {capShade(0.6)}
          <Embers n={26} seed="hk" size={0.8} speed={1.2} opacity={0.7} palette={EMB} />
        </AbsoluteFill>
      </Open>
      <Shockwave at={LOCK} x={c.x} y={c.y} color={GOLD_L} max={980} width={30} />
      <Sparks at={LOCK} x={c.x} y={c.y} seed="lk" n={64} speed={36} colors={["#fff", GOLD_L, GOLD, BLUE_L]} />
      <WhiteFlash at={LOCK} peak={0.36} dur={7} />
      <Shockwave at={FREE + 3} x={g.x} y={g.y} color={GOLD_L} max={420} width={18} />
      <Sparks at={FREE + 3} x={g.x} y={g.y} seed="fr" n={34} speed={24} colors={["#fff", GOLD_L, GOLD]} />
      <HookBadge label="ÚLTIMA HORA" date="30 DIC 2026" />
      <Note top={106} />
      <Title text="EUROPA YA ENTRENA" at={-6} size={126} top={208} out={NAME - 1} tone="white" shine={6} />
      <Title text="SU PROPIA IA" at={HK.pro - 5} size={168} top={340} out={NAME - 1} tone="gold" shine={HK.ia + 5} />
      <Title text="SE LLAMA EUROPA" at={NAME} size={136} top={208} tone="white" shine={HK.eu2 + 5} />
      <Title text="Y SERÁ GRATIS" at={HK.gra - 6} size={156} top={350} tone="gold" shine={HK.gra + 5} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — cronómetro de neón con las piezas de la historia en órbita
// =====================================================================
const LM = { menos: W("lema", "menos"), min: W("lema", "minuto"), dur: len("lema", "quien") };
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
    <group key="r" scale={0.38} position={[0, -0.42, 0]} rotation={[0, 0.5 + Math.sin(f / 9) * 0.3, 0]}>
      <Europa3D t={f} pose={runPose(f * 0.62)} mood="happy" />
    </group>,
    <group key="s" scale={0.34} rotation={[0, f / 9, 0.1]}>
      <StarMesh r={0.95} />
    </group>,
    <group key="b" scale={0.36} rotation={[0.1, 0.7 + Math.sin(f / 8) * 0.4, 0.16]}>
      <Barbell3D roll={f / 8} />
    </group>,
    <group key="j" scale={0.36}>
      <Jupiter3D spin={f / 20} />
    </group>,
    <group key="l" scale={1.35} rotation={[0, Math.sin(f / 9 + 2) * 0.5, 0]}>
      <LangDisc3D code="ES" gold={1} />
    </group>,
  ];
  const pulse = 1 + 0.06 * kick(f, LM.menos, 5);
  return (
    <World3D {...LCAM} warm="#FFF1D6" cool={COOL} env={0.65} sunK={1.2} bloom={0.75}>
      <group position={[0, LYC, 0]} scale={pulse}>
        <RingTimer3D p={p} r={1} color={GOLD} light={GOLD_L} />
        <Text3D text="<1" at={-2} stagger={2} mode="flip" material={blue} size={0.7} depth={0.18} bevel={0.024} position={[0, 0.17, 0.05]} rotation={[0, Math.sin(f / 15) * 0.22, 0]} />
        <Text3D text="MIN" at={2} stagger={1} mode="rise" material={pale} size={0.27} depth={0.06} bevel={0.01} position={[0, -0.38, 0.05]} rotation={[0, Math.sin(f / 15) * 0.14, 0]} />
        {items.map((it, i) => {
          const a = f / 21 + (i / items.length) * PI * 2 + 0.5;
          const s = popSpring(f, 30, 1 + i * 2);
          return (
            <group key={i} position={[Math.cos(a) * 1.6, -0.04 - Math.sin(a) * 0.82, Math.sin(a) * 1.7]} scale={s * 0.92}>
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
      <Shockwave at={LM.menos} x={PORTAL.x} y={PORTAL.y} color={GOLD_L} max={760} width={26} />
      <Sparks at={LM.menos} x={540} y={1150} seed="lm2" n={34} speed={26} colors={["#fff", BLUE_L, GOLD_L]} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1004, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1.1, color: "#fff", textShadow: `0 5px 0 ${C.ink}`, scale: String(popSpring(f, 30, 1)) }}>TE LO CUENTO EN</div>
        <Slam at={LM.menos - 3} from={2.2} dur={6}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 116, lineHeight: 1.16, color: "#04173A", background: `linear-gradient(180deg, #FFF6D8, ${GOLD_L} 55%, ${GOLD})`, padding: "0 34px 6px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${GOLD}88`, whiteSpace: "nowrap" }}>MENOS DE 1 MINUTO</div>
        </Slam>
      </div>
      <WhiteFlash at={dur - 1} peak={0.25} dur={5} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. QUIÉN — las letras de Domyn con las banderas; después, el robot corre en la cinta entre superordenadores bajo Júpiter
// =====================================================================
const QU = { lid: W("quien", "lidera"), ita: W("quien", "italiana"), dom: W("quien", "domyn"), ele: W("quien", "elegida"), com: W("quien", "comision"), ent: W("quien", "entrena"), sup: W("quien", "superordenadores"), jup: W("quien", "jupiter"), ale: W("quien", "alemania"), end: len("quien", "tamano") };
const PAN = QU.ent - 5;
const BX = 9; // sala de superordenadores
const FX1 = PAN + 5; // tarjeta de lugar
const quCam = (f: number): Cam => {
  const m = lerp(f, PAN, PAN + 11, 0, 1, SWEEP);
  const a = keys(f, [0, QU.ele, PAN, PAN + 11, QU.end + 8], [-0.2, 0.06, 0.1, -0.16, 0.16], SINE);
  const d = keys(f, [0, 14, QU.ele, QU.ele + 6, PAN, PAN + 6, PAN + 14, QU.jup, QU.end + 8], [13.2, 12, 12.2, 11.6, 11.7, 13.6, 12.6, 12.4, 11.8]);
  const c = orbit(a, d, 1.6 + 0.2 * Math.sin(PI * m), 1190, BX * m);
  return { ...c, roll: 0.05 * Math.sin(PI * m) };
};
const QuWorld: React.FC = () => {
  const f = useCurrentFrame();
  const pale = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#C9D6EE", roughness: 0.3, clearcoat: 1, envMapIntensity: 0.8 }), []);
  const run = Math.max(0, f - PAN) * 0.62;
  const jup = popSpring(f, 30, QU.jup - 3);
  const won = lerp(f, QU.ele - 2, QU.ele + 5, 0, 1);
  const showA = f < PAN + 12;
  const showB = f > PAN - 2;
  return (
    <World3D {...quCam(f)} warm={WARM} cool={COOL} env={0.66} sunK={1.55} sun={[2.5, 6, 6]} bloom={0.68}>
      {showA ? (
        <group position={[0, 1.46, -1.25]}>
          <StarRing3D r={1.32} size={0.18} p={lerp(f, QU.ele - 3, QU.com + 4, 0, 12, Easing.linear)} spin={f / 120} beat={kick(f, QU.com + 5, 7)} />
        </group>
      ) : null}
      <Reflect3D y={0} strength={0.24} size={14} color={FLOOR}>
        {() => (
          <>
            {showA ? (
              <>
                {([["it", -1.42, QU.ita - 4], ["eu", 1.42, QU.com - 5]] as const).map(([k, x, at]) => {
                  const q = popSpring(f, 30, at);
                  return q > 0.01 ? (
                    <group key={k} position={[x, 0, -0.9]} scale={q}>
                      <Flag3D kind={k} w={1.0} pole={2.5} left={x > 0} seed={x} />
                    </group>
                  ) : null;
                })}
                <mesh position={[0, 0.11, 0.55]}>
                  <boxGeometry args={[2.75, 0.22, 0.6]} />
                  <meshPhysicalMaterial color="#1B3C9C" roughness={0.34} clearcoat={0.9} />
                </mesh>
                <mesh position={[0, 0.225, 0.86]}>
                  <boxGeometry args={[2.7, 0.03, 0.02]} />
                  <meshBasicMaterial color={GOLD} toneMapped={false} />
                </mesh>
                <Text3D text="DOMYN" at={QU.dom - 7} stagger={1.4} mode="drop" material={pale} size={0.66} depth={0.24} bevel={0.03} track={0.06} position={[0, 0.57, 0.55]} />
                <group position={[0, 0.3, -0.42]} scale={0.86}>
                  <Europa3D t={f} pose={mixPose(idlePose(f), cheer(f), won)} mood={won > 0.5 ? "happy" : "on"} look={[0.22 * Math.sin(f / 10), 0.04]} />
                </group>
              </>
            ) : null}
            {showB ? (
              <group position={[BX, 0, 0]}>
                {[-1.78, -1.0, 1.0, 1.78].map((x, i) => (
                  <group key={x} position={[x, 0, -1.15 - 0.2 * Math.abs(i - 1.5)]} rotation={[0, -x * 0.12, 0]} scale={[1.05, 1.32, 1.05]}>
                    <Tower3D on={0} color={i % 2 ? "#FFC24A" : "#4FA0FF"} seed={`t${i}`} />
                  </group>
                ))}
                <Treadmill3D run={run * 0.16} on={0.6 + 0.4 * Math.abs(Math.sin(f / 5))} label="" />
                <group position={[0, 0.2, 0.1]} scale={0.88}>
                  <Europa3D t={f} pose={runPose(run)} mood="effort" look={[0.06 * Math.sin(f / 6), 0]} />
                </group>
                {QU.ale - 5 < f ? (
                  <group position={[1.62, 0, 0.75]} scale={0.72 * popSpring(f, 30, QU.ale - 4)}>
                    <Flag3D kind="de" w={1.05} pole={2.35} left seed={3} />
                  </group>
                ) : null}
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      {showB && jup > 0.01 ? (
        <group position={[BX - 0.02, 2.72 + 0.03 * Math.sin(f / 9), -1.9]} scale={0.86 * jup}>
          <Jupiter3D spin={f / 46 + 2.6} />
        </group>
      ) : null}
      <Ripple at={QU.ele} r={2.5} color={GOLD_L} />
      <Ripple at={QU.jup} x={BX} r={2.4} color="#FFC58A" />
      <Glow3D color={BLUE} size={6} position={[0, 1.3, -2.4]} opacity={0.45} />
      <Glow3D color="#FF9A4A" size={5} position={[BX, 2.6, -3]} opacity={0.4 * Math.min(1, jup)} />
    </World3D>
  );
};
const Quien: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(QU.dom, 9, 10);
  const b = useShake(QU.jup, 9, 10);
  const m = lerp(f, PAN, PAN + 11, 0, 1, SWEEP);
  const d = projectCam([0, 0.6, 0.6], quCam(QU.dom));
  const e = projectCam([0, 1.5, -1.2], quCam(QU.ele));
  const j = projectCam([BX, 2.72, -1.9], quCam(QU.jup));
  const jt = projectCam([BX + 0.02, 2.72, -1.9], quCam(f));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <AbsoluteFill style={{ translate: `${-1080 * m}px 0` }}>
        <UhdPhoto dir={IMG} name="estadio" dur={dur} zoom={[1.22, 1.1]} base={[0, 0]} par={[-24, 24]} dim={0.1} tint={BLUE} />
      </AbsoluteFill>
      {m > 0 ? (
        <AbsoluteFill style={{ translate: `${1080 * (1 - m)}px 0` }}>
          <UhdPhoto dir={IMG} name="superordenador" dur={dur} zoom={[1.1, 1.26]} base={[0, 0]} par={[22, -22]} dim={0.08} tint={BLUE} />
        </AbsoluteFill>
      ) : null}
      {vignette(0.7)}
      <QuWorld />
      {capShade(0.6)}
      <Embers n={22} seed="qu" size={0.7} speed={1.1} opacity={0.6} palette={EMB} />
      <Shockwave at={QU.dom} x={d.x} y={d.y} color={BLUE_L} max={620} width={22} />
      <Sparks at={QU.dom} x={d.x} y={d.y} seed="do" n={36} speed={27} colors={["#fff", BLUE_L, GOLD_L]} />
      <Shockwave at={QU.ele} x={e.x} y={e.y} color={GOLD_L} max={880} width={26} />
      <Sparks at={QU.ele} x={e.x} y={e.y} seed="el" n={50} speed={32} colors={["#fff", GOLD_L, GOLD]} />
      <Shockwave at={QU.jup} x={j.x} y={j.y} color="#FFC58A" max={760} width={24} />
      <Sparks at={QU.jup} x={j.x} y={j.y} seed="ju" n={40} speed={28} colors={["#fff", "#FFC58A", GOLD_L]} />
      <Bar active={2} />
      <Note />
      <Title text="LA LIDERA DOMYN" at={1} size={136} top={208} out={QU.ele - 5} tone="white" shine={QU.dom + 4} />
      {f < QU.ele - 4 ? (
        <Tag at={QU.ita - 2} top={376} size={62}>
          EMPRESA ITALIANA
        </Tag>
      ) : null}
      <Title text="ELEGIDA POR LA" at={QU.ele - 4} size={118} top={208} out={PAN + 1} tone="white" shine={QU.ele + 5} />
      <Title text="COMISIÓN EUROPEA" at={QU.com - 5} size={126} top={336} out={PAN + 1} tone="gold" shine={QU.com + 6} />
      <GtaFx name="ia30b-lugar" from={FX1} />
      {f >= QU.jup + 3 ? (
        <NameTag x={jt.x} y={jt.y + 46} at={QU.jup + 3} size={38} bg="rgba(96,44,8,0.94)">
          JUPITER
        </NameTag>
      ) : null}
      {f >= dur - 1 ? <WhiteFlash at={dur - 1} peak={0.2} dur={4} /> : null}
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. TAMAÑO — las 12 estrellas de la bandera se vuelven los 12 ceros de un billón; en el centro, el cerebro y sus conexiones
// =====================================================================
const TA = { cer: W("tamano", "cerca"), bil: W("tamano", "billon"), par: W("tamano", "parametros"), con: W("tamano", "conexiones"), ceb: W("tamano", "cerebro"), end: len("tamano", "objetivo") };
const Z0 = 5; // primer cero
const Z1 = TA.bil + 5; // último cero
const zeros = (f: number) => lerp(f, Z0, Z1, 0, 12, Easing.linear);
const RY = 1.56; // centro del corro
const RR = 1.3;
const taCam = (f: number): Cam => orbit(keys(f, [0, Z1, TA.end + 8], [-0.24, 0.02, 0.24], SINE), keys(f, [0, Z1, Z1 + 7, TA.con, TA.ceb, TA.end + 8], [13.9, 13.5, 12.9, 12.9, 12.6, 12.5]), 1.7, 1196);
const LINKS = Array.from({ length: 12 }, (_, i) => {
  const a = PI / 2 - (i / 12) * PI * 2;
  const p0 = new THREE.Vector3(Math.cos(a) * RR * 0.86, Math.sin(a) * RR * 0.86, 0);
  const p2 = new THREE.Vector3(Math.cos(a) * 0.56, Math.sin(a) * 0.45, 0.12);
  const p1 = p0.clone().lerp(p2, 0.5).add(new THREE.Vector3(-Math.sin(a) * 0.16, Math.cos(a) * 0.16, 0.24));
  return new THREE.QuadraticBezierCurve3(p0, p1, p2);
});
const Links: React.FC<{ on: number; beat: number }> = ({ on, beat }) => {
  const f = useCurrentFrame();
  const geos = useMemo(() => LINKS.map((c) => new THREE.TubeGeometry(c, 24, 0.016, 8)), []);
  const m = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, depthWrite: false }), []);
  const g = useMemo(() => new THREE.MeshBasicMaterial({ color: GOLD_L, toneMapped: false }), []);
  m.color.set(BLUE_L).multiplyScalar(0.7 + 0.5 * beat);
  m.opacity = 0.85 * Math.min(1, on * 1.6);
  if (on <= 0) return null;
  return (
    <>
      {geos.map((geo, i) => (
        <React.Fragment key={i}>
          <mesh geometry={geo} material={m} />
          {[0, 0.5].map((o) => {
            const q = (((f - TA.con) * 0.06 + i * 0.29 + o) % 1 + 1) % 1;
            const p = LINKS[i].getPoint(q);
            return (
              <mesh key={o} position={p} material={g} scale={0.05 * on * (0.7 + 0.5 * Math.sin(PI * q))}>
                <sphereGeometry args={[1, 14, 10]} />
              </mesh>
            );
          })}
        </React.Fragment>
      ))}
    </>
  );
};
const TaWorld: React.FC = () => {
  const f = useCurrentFrame();
  const z = zeros(f);
  const on = lerp(f, TA.con - 5, TA.con + 7, 0, 1);
  const beat = kick(f, Z1, 7) + kick(f, TA.con, 7) + kick(f, TA.ceb, 8);
  return (
    <World3D {...taCam(f)} warm={WARM} cool={COOL} env={0.66} sunK={1.5} sun={[2.5, 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.2} size={12} color={FLOOR}>
        {() => (
          <>
            <group position={[0, RY, 0]}>
              <StarRing3D r={RR} size={0.185} p={12} zero={z} beat={beat} glow={1 + 0.6 * beat} />
              <Links on={on} beat={beat} />
              <group position={[0, 0.02 + 0.03 * Math.sin(f / 9), 0]} rotation={[0.06, 0.5 * Math.sin(f / 17), 0]} scale={popSpring(f, 30, 1) * (0.68 + 0.07 * kick(f, TA.con, 7) + 0.12 * kick(f, TA.ceb, 8))}>
                <Brain3D glow={0.5 + 1.1 * on + 0.8 * beat} color="#5FA8FF" />
              </group>
            </group>
          </>
        )}
      </Reflect3D>
      <Ripple at={Z1} r={2.8} color={GOLD_L} />
      <Glow3D color={BLUE} size={5.4} position={[0, RY, -1.6]} opacity={0.5 + 0.25 * on} />
    </World3D>
  );
};
const bigNum = (n: number) => {
  const d = "1" + "0".repeat(n);
  return d.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};
const Tamano: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(Z1, 11, 12);
  const n = Math.min(12, Math.floor(zeros(f) + 0.35));
  const c = projectCam([0, RY, 0], taCam(Z1));
  const b = projectCam([0, RY, 0.3], taCam(TA.con));
  const hit = kick(f, Z1, 5);
  const tick = 1 + 0.05 * Math.max(0, 1 - ((zeros(f) + 0.35) % 1) * 2) * (f < Z1 ? 1 : 0);
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="jupiter" dur={dur} zoom={[1.08, 1.22]} base={[0, 0]} par={[-24, 24]} dim={0.1} tint={BLUE} />
      {vignette(0.7)}
      <TaWorld />
      {capShade(0.6)}
      <Embers n={26} seed="ta" size={0.8} speed={0.9} opacity={0.7} palette={EMB} />
      <Shockwave at={Z1} x={c.x} y={c.y} color={GOLD_L} max={960} width={28} />
      <Sparks at={Z1} x={c.x} y={c.y} seed="bi" n={56} speed={34} colors={["#fff", GOLD_L, GOLD]} />
      <Shockwave at={TA.con} x={b.x} y={b.y} color={BLUE_L} max={760} width={22} />
      <Shockwave at={TA.ceb} x={b.x} y={b.y} color={BLUE_L} max={620} width={20} />
      <Sparks at={TA.ceb} x={b.x} y={b.y} seed="ce" n={40} speed={28} colors={["#fff", BLUE_L]} />
      <Bar active={3} />
      <Note />
      {/* el número crece cero a cero, a la vez que las estrellas */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 208, display: "flex", justifyContent: "center", scale: String(tick + 0.08 * hit) }}>
        <MetalText text={bigNum(n)} size={128} top="#FFFBEA" mid={GOLD_L} bot="#E08A1E" shineAt={Z1 + 4} glow={GOLD} />
      </div>
      <Title text="CASI UN BILLÓN DE PARÁMETROS" at={TA.bil - 4} size={81} top={346} out={TA.con - 5} tone="white" shine={TA.par + 3} />
      <Title text="LAS CONEXIONES DE SU CEREBRO" at={TA.con - 4} size={76} top={349} tone="blue" shine={TA.ceb + 3} />
      <Pill at={Z1 + 3} size={36} border={GOLD_L} glow={GOLD} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        12 CEROS, COMO LAS 12 ESTRELLAS
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. OBJETIVO — el robot se desenchufa de Estados Unidos y de China y se enciende con su propio corro de estrellas
// =====================================================================
const OB = { obj: W("objetivo", "objetivo"), no: W("objetivo", "no"), dep: W("objetivo", "depender"), us: W("objetivo", "estados"), cn: W("objetivo", "china"), end: len("objetivo", "util") };
const OFF_US = OB.us + 1;
const OFF_CN = OB.cn - 3;
const obCam = (f: number): Cam => orbit(keys(f, [0, OFF_US, OFF_CN, OB.end + 10], [0.2, -0.06, 0.08, 0], SINE), keys(f, [0, 16, OFF_US, OFF_US + 6, OFF_CN, OFF_CN + 6, OB.end + 10], [13.4, 12.4, 12.3, 11.9, 12, 11.4, 11.2]), 1.7, 1190);
const ObWorld: React.FC = () => {
  const f = useCurrentFrame();
  const own = lerp(f, OFF_CN + 1, OFF_CN + 9, 0, 1);
  const beat = kick(f, OFF_CN + 3, 8);
  const tug = lerp(f, OB.no - 4, OB.dep, 0, 1);
  const sides = [
    { s: -1 as const, at: OFF_US, kind: "us" as const, c: "#2C3E86" },
    { s: 1 as const, at: OFF_CN, kind: "cn" as const, c: "#B3211D" },
  ];
  const lean = 0.05 * Math.sin(f / 4) * tug * (1 - own);
  const pw = 1 - 0.5 * kick(f, OFF_US, 4) - 0.75 * kick(f, OFF_CN, 4);
  const grab = (s: number, at: number): V3 => {
    const q = lerp(f, at - 9, at - 2, 0, 1);
    const go = lerp(f, at, at + 6, 0, 1, Easing.out(Easing.quad));
    const base: V3 = [s * 0.5, 0.76, 0.18];
    const plug: V3 = [s * 0.56, 1.02, 0.24];
    const far: V3 = [s * 0.86, 1.42, 0.36];
    const mid: V3 = [lerpN(base[0], plug[0], q), lerpN(base[1], plug[1], q), lerpN(base[2], plug[2], q)];
    return [lerpN(mid[0], far[0], go), lerpN(mid[1], far[1], go), lerpN(mid[2], far[2], go)];
  };
  const pull: EuPose = { hands: [grab(-1, OFF_US), grab(1, OFF_CN)], squat: 0.1, elbows: [0.9, -0.4, -0.4] };
  return (
    <World3D {...obCam(f)} warm={WARM} cool={COOL} env={0.66} sunK={1.55} sun={[2.5, 6, 6]} bloom={0.68}>
      <group position={[0, 1.42, -0.9]} scale={1 + 0.05 * beat}>
        <StarRing3D r={1.3} size={0.19} p={12 * own} spin={f / 120} beat={beat} glow={1 + 0.8 * beat} />
      </group>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {() => (
          <>
            <mesh position={[0, 0.06, 0]}>
              <cylinderGeometry args={[0.86, 0.98, 0.12, 56]} />
              <meshPhysicalMaterial color={BODY} roughness={0.4} clearcoat={0.8} />
            </mesh>
            <mesh position={[0, 0.125, 0]} rotation={[-PI / 2, 0, 0]}>
              <ringGeometry args={[0.76, 0.82, 64]} />
              <meshBasicMaterial color={own > 0.5 ? GOLD : BLUE_L} toneMapped={false} />
            </mesh>
            <group position={[0, 0.12, 0]} rotation={[0, lean, 0]}>
              <Europa3D t={f} pose={mixPose(pull, cheer(f), own)} power={Math.max(0.3, pw)} mood={own > 0.5 ? "happy" : f > OFF_US && f < OFF_US + 14 ? "happy" : tug > 0.3 ? "effort" : "on"} look={[f < OFF_US + 8 ? -0.3 * tug : 0.3 * (1 - own), 0]} />
            </group>
            {sides.map(({ s, at, kind, c }) => {
              const go = lerp(f, at, at + 11, 0, 1, Easing.out(Easing.quad));
              const fall = go * go;
              const px = s * lerpN(0.62, 1.16, go);
              const py = lerpN(1.0, 0.2, fall) + 0.55 * Math.sin(PI * go);
              const pz = lerpN(0.1, 0.8, go);
              const dead = lerp(f, at, at + 5, 0, 1);
              return (
                <group key={kind}>
                  <group position={[s * 1.62, 0, -0.35]}>
                    <Pillar3D h={0.82} r={0.36} color={dead > 0.5 ? "#39435C" : c} body="#2E3E6E" on={1 - 0.8 * dead} />
                    <group position={[0, 0.82, 0]}>
                      <Flag3D kind={kind} w={0.98} pole={1.5} left={s > 0} seed={s * 2} />
                    </group>
                  </group>
                  <Rope3D a={[s * 1.5, 0.52, 0.05]} b={[px + s * 0.3 * Math.cos(go * 2.6), py, pz]} sag={lerpN(0.2, 0.34, go) * (1 - 0.5 * fall)} r={0.036} color={c} vib={0.05 * kick(f, at, 6) * Math.sin(f * 1.8)} />
                  <group position={[px, py, pz]} rotation={[0, s > 0 ? PI : 0, s * go * 2.4]} scale={1.05}>
                    <Plug3D color={c} live={1 - dead} />
                  </group>
                </group>
              );
            })}
          </>
        )}
      </Reflect3D>
      <Ripple at={OFF_US} r={2.2} />
      <Ripple at={OFF_CN + 2} r={2.8} color={GOLD_L} />
      <Glow3D color={own > 0.4 ? GOLD : BLUE} size={6} position={[0, 1.4, -2.4]} opacity={0.42 + 0.3 * own} />
    </World3D>
  );
};
const Objetivo: React.FC<SceneProps> = ({ dur }) => {
  const a = useShake(OFF_US, 8, 10);
  const b = useShake(OFF_CN, 11, 14);
  const l = projectCam([-0.5, 1.12, 0.2], obCam(OFF_US));
  const r = projectCam([0.5, 1.12, 0.2], obCam(OFF_CN));
  const c = projectCam([0, 1.45, -0.8], obCam(OFF_CN + 4));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <UhdPhoto dir={IMG} name="superordenador" dur={dur} zoom={[1.26, 1.12]} base={[0, 0]} par={[24, -24]} dim={0.14} blur={1} tint={BLUE} />
      {vignette(0.72)}
      <ObWorld />
      {capShade(0.6)}
      <Embers n={24} seed="ob" size={0.8} speed={1} opacity={0.65} palette={EMB} />
      <Shockwave at={OFF_US} x={l.x} y={l.y} color={BLUE_L} max={620} width={22} />
      <Sparks at={OFF_US} x={l.x} y={l.y} seed="us" n={44} speed={30} colors={["#fff", BLUE_L, GOLD_L]} />
      <Shockwave at={OFF_CN} x={r.x} y={r.y} color={RED_L} max={620} width={22} />
      <Sparks at={OFF_CN} x={r.x} y={r.y} seed="cn" n={44} speed={30} colors={["#fff", RED_L, GOLD_L]} />
      <Shockwave at={OFF_CN + 4} x={c.x} y={c.y} color={GOLD_L} max={960} width={28} />
      <WhiteFlash at={OFF_CN + 3} peak={0.28} dur={7} />
      <Bar active={4} />
      <Note />
      <GtaFx name="ia30b-objetivo" from={3} style={{ translate: "0 8px" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. LO ÚTIL — 24 fichas de idiomas alrededor del robot (la de español se adelanta), el año de salida y la descarga falsa
// =====================================================================
const UT = { uti: W("util", "util"), hab: W("util", "hablara"), n24: W("util", "24"), idi: W("util", "idiomas"), tam: W("util", "tambien"), esp: W("util", "espanol"), sal: W("util", "saldra"), y27: W("util", "2027"), si: W("util", "si"), ofr: W("util", "ofrecen"), dec: W("util", "descargarla"), des: W("util", "desconfia"), end: len("util", "opinion") };
const N0 = UT.n24 - 8;
const N1 = UT.idi + 9;
const ESP = UT.esp - 4; // la ficha ES pasa delante
const YEAR = UT.sal; // se van los idiomas
const POPUP = UT.si; // aparece la descarga
const BAD = UT.des - 2; // se descubre que es falsa
const utCam = (f: number): Cam => orbit(keys(f, [0, ESP, YEAR, POPUP, BAD, UT.end + 8], [-0.16, 0.08, -0.04, 0.06, -0.06, 0.04], SINE), keys(f, [0, 16, ESP, ESP + 8, YEAR, YEAR + 8, POPUP, POPUP + 8, BAD, BAD + 5, UT.end + 8], [13.8, 12.7, 12.5, 12, 12.1, 11.9, 11.8, 12.2, 12, 11.4, 11.3]), 1.65, 1196);
const UtWorld: React.FC = () => {
  const f = useCurrentFrame();
  const gone = lerp(f, YEAR - 3, YEAR + 7, 0, 1, Easing.in(Easing.quad));
  const front = lerp(f, ESP, ESP + 9, 0, 1, Easing.inOut(Easing.cubic));
  const bad = lerp(f, BAD, BAD + 4, 0, 1);
  const side = lerp(f, POPUP - 4, POPUP + 8, 0, 1, SWEEP);
  const popIn = lerp(f, POPUP, POPUP + 10, 0, 1, Easing.out(Easing.back(1.3)));
  const yOut = lerp(f, POPUP - 3, POPUP + 6, 0, 1, Easing.in(Easing.quad));
  const gold = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#F0B01C", metalness: 0.3, roughness: 0.27, clearcoat: 1, emissive: "#8A4E00", emissiveIntensity: 0.55 }), []);
  const n = lerp(f, N0, N1, 0, 24, Easing.linear);
  const yr = lerp(f, YEAR + 1, YEAR + 9, 0, 1);
  const wave: EuPose = { hands: [[-0.5, 0.76, 0.16], [0.66, 1.52 + 0.05 * Math.sin(f / 2.4), 0.22 + 0.02 * Math.sin(f / 2.4)]], squat: 0.05, elbows: [0.8, -0.5, -0.6] };
  const stop: EuPose = { hands: [[-0.46, 0.8, 0.12], [0.62, 1.12, 0.5]], squat: 0.12, lean: -0.05, elbows: [0.6, -0.6, -0.6] };
  const pose = f < YEAR ? mixPose(idlePose(f), wave, lerp(f, 4, 12, 0, 1)) : f < POPUP ? mixPose(wave, cheer(f), yr) : mixPose(cheer(f, 0), stop, side);
  return (
    <World3D {...utCam(f)} warm={WARM} cool={COOL} env={0.66} sunK={1.5} sun={[2.5, 6, 6]} bloom={0.68}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {() => (
          <>
            <group position={[-1.02 * side, 0, -0.35 + 0.4 * side]} rotation={[0, 0.34 * side, 0]} scale={0.94}>
              <Europa3D t={f} pose={pose} mood={f >= BAD - 4 ? "wide" : f >= POPUP ? "on" : f > ESP || f < 16 ? "happy" : "on"} look={[0.34 * side + 0.12 * (1 - side) * Math.sin(f / 11), 0]} />
            </group>
            {gone < 1
              ? LANGS.map((code, i) => {
                  const q = Math.max(0, Math.min(1, n - i));
                  if (q <= 0) return null;
                  const up = i % 2;
                  const a = PI / 2 - (Math.floor(i / 2) / 12) * PI * 2 + (up ? -1 : 1) * (f / 70) + (up ? 0.26 : 0);
                  const es = i === 0;
                  const k = es ? front : 0;
                  const p: V3 = [Math.cos(a) * 1.55, (up ? 2.2 : 0.6) + 0.03 * Math.sin(f / 8 + i), Math.sin(a) * 1.15 - 0.1];
                  const pop = 1 + 0.5 * Math.sin(PI * q) * (1 - q);
                  return (
                    <group key={code} position={[lerpN(p[0], 0, k) * (1 + gone * 0.6), lerpN(p[1], 1.02, k) + gone * (es ? 0.4 : 1.6), lerpN(p[2], 1.75, k)]} rotation={[0, (1 - k) * 0.26 * Math.cos(a) + (es ? 2 * PI * front : 0), 0]} scale={Math.max(0.001, q * pop * lerpN(1, 2.05, k) * (1 - gone))}>
                      <LangDisc3D code={code} gold={k} />
                    </group>
                  );
                })
              : null}
            {f >= YEAR + 1 && yOut < 1 ? (
              <group position={[0, 0.55 - 1.7 * yOut, 1.0]}>
                <Text3D text="2027" at={YEAR + 2} stagger={2} mode="drop" material={gold} size={0.98} depth={0.34} bevel={0.04} track={0.05} />
              </group>
            ) : null}
            {f >= POPUP ? (
              <group position={[0.74 + 2.6 * (1 - popIn), 1.18 + 0.03 * Math.sin(f / 7), 0.5]} rotation={[0, -0.26 + 0.05 * Math.sin(f / 10), 0.03 * bad * Math.sin(f * 1.7) * Math.exp(-(f - BAD) / 9)]} scale={0.72}>
                <Popup3D bad={bad} press={0.6 * kick(f, UT.dec, 6)} />
              </group>
            ) : null}
            {f >= BAD ? (
              <group position={[0.8, 1.98 + 0.7 * (1 - lerp(f, BAD, BAD + 5, 0, 1)), 0.95]} rotation={[0, -0.2 + 0.2 * Math.sin(f / 7), 0]} scale={0.74 * popSpring(f, 30, BAD)}>
                <Warn3D />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={UT.esp} r={2.4} color={GOLD_L} />
      <Ripple at={UT.y27 + 1} z={0.8} r={2.6} color={GOLD_L} />
      <Ripple at={BAD + 2} x={0.6} z={0.5} r={2.4} color={RED_L} />
      <Glow3D color={bad > 0.4 ? RED : BLUE} size={6} position={[0, 1.3, -2.3]} opacity={0.45 + 0.15 * bad} />
    </World3D>
  );
};
const Util: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(UT.y27, 9, 10);
  const b = useShake(BAD + 1, 12, 14);
  const e = projectCam([0, 1.02, 1.75], utCam(UT.esp + 4));
  const y = projectCam([0, 0.6, 1.1], utCam(UT.y27));
  const w = projectCam([0.76, 1.3, 0.8], utCam(BAD + 2));
  const red = lerp(f, BAD, BAD + 3, 0, 1);
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <UhdPhoto dir={IMG} name="gimnasio" dur={dur} zoom={[1.12, 1.28]} base={[0, 0]} par={[-24, 24]} dim={0.16} blur={1} tint={red > 0.5 ? RED : BLUE} />
      {vignette(0.72)}
      <UtWorld />
      {capShade(0.62)}
      <Embers n={22} seed="ut" size={0.8} speed={1} opacity={0.6} palette={EMB} />
      <Shockwave at={UT.esp + 3} x={e.x} y={e.y} color={GOLD_L} max={760} width={24} />
      <Sparks at={UT.esp + 3} x={e.x} y={e.y} seed="es" n={46} speed={30} colors={["#fff", GOLD_L, RED_L]} />
      <Shockwave at={UT.y27 + 1} x={y.x} y={y.y} color={GOLD_L} max={860} width={26} />
      <Sparks at={UT.y27 + 1} x={y.x} y={y.y} seed="yr" n={50} speed={32} colors={["#fff", GOLD_L, GOLD]} />
      <Shockwave at={BAD + 1} x={w.x} y={w.y} color={RED_L} max={860} width={28} />
      <Sparks at={BAD + 1} x={w.x} y={w.y} seed="bd" n={46} speed={30} colors={["#fff", RED_L, RED]} />
      <WhiteFlash at={BAD + 1} peak={0.22} dur={6} />
      {red > 0 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 45%, rgba(229,38,31,0) 42%, rgba(229,38,31,0.4) 100%)", opacity: red * (0.6 + 0.4 * Math.sin(f / 2.2)) }} /> : null}
      <Bar active={5} />
      <Note />
      <Pill at={2} size={46} bg={BLUE} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 198, rotate: "-2deg" }}>
        📌 LO ÚTIL
      </Pill>
      <Title text="HABLARÁ" at={UT.hab - 3} size={124} top={276} out={ESP - 1} tone="white" shine={UT.hab + 8} />
      <Title text="24 IDIOMAS" at={UT.n24 - 4} size={158} top={402} out={ESP - 1} tone="gold" shine={UT.idi + 6} />
      <Title text="Y TAMBIÉN" at={ESP} size={116} top={276} out={YEAR - 2} tone="white" shine={ESP + 9} />
      <Title text="EN ESPAÑOL" at={ESP + 3} size={158} top={396} out={YEAR - 2} tone="gold" shine={UT.esp + 9} />
      <Title text="SALDRÁ EN 2027" at={YEAR - 1} size={136} top={284} out={POPUP - 2} tone="white" shine={UT.y27 + 5} />
      {f < POPUP - 1 ? (
        <Tag at={UT.y27 + 6} top={446} size={56}>
          EN LA SEGUNDA MITAD
        </Tag>
      ) : null}
      <Title text="¿TE LA OFRECEN HOY?" at={POPUP - 1} size={106} top={284} tone={red > 0.5 ? "white" : "white"} shine={UT.ofr + 6} />
      <Title text="DESCONFÍA" at={BAD} size={168} top={398} tone="red" shine={BAD + 9} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. OPINIÓN — la carrera: Estados Unidos y China van delante; EUROPA sale tarde, pero alcanza la cabeza
// =====================================================================
const OP = { op: W("opinion", "opinion"), lle: W("opinion", "llega"), tar: W("opinion", "tarde"), pero: W("opinion", "pero"), nec: W("opinion", "necesitamos"), end: len("opinion", "cierre") };
const SPRINT = OP.pero - 3;
const LEAD = OP.nec + 2;
const euZ = (f: number) => keys(f, [0, SPRINT, LEAD, OP.end + 10], [-11, -8.6, 0.95, 1.25], Easing.bezier(0.5, 0, 0.25, 1));
const opCam = (f: number): Cam => orbit(keys(f, [0, SPRINT, LEAD, OP.end + 10], [-0.14, 0.05, -0.04, 0.1], SINE), keys(f, [0, SPRINT, LEAD - 4, LEAD + 5, OP.end + 10], [12.8, 12.2, 12.8, 11.8, 11.4]), 1.95, 1166);
const OpWorld: React.FC = () => {
  const f = useCurrentFrame();
  const z = euZ(f);
  const go = lerp(f, SPRINT, SPRINT + 5, 0, 1);
  const beat = kick(f, LEAD, 8);
  return (
    <World3D {...opCam(f)} warm={WARM} cool={COOL} env={0.66} sunK={1.55} sun={[2.5, 6, 6]} bloom={0.68}>
      <LaneMarks run={f * 0.24} lanes={[-1.86, -0.62, 0.62, 1.86]} />
      <Reflect3D y={0} strength={0.16} size={14} color="#0A2A6E">
        {() => (
          <>
            <group position={[-1.24, 0, 0.1 - 0.5 * lerp(f, LEAD - 6, LEAD + 12, 0, 1)]} rotation={[0, 0.06, 0]} scale={0.84}>
              <Europa3D t={f} pose={runPose(f * 0.6)} shell="#9EACC6" band="#2A3C86" eye="#8FC4FF" trim="#A3242F" bib="US" star={false} seed={3} mood={go > 0.5 && f > LEAD - 6 ? "wide" : "on"} look={[f > LEAD - 8 ? 0.45 : 0, 0]} />
            </group>
            <group position={[1.24, 0, 0.2 - 0.5 * lerp(f, LEAD - 6, LEAD + 12, 0, 1)]} rotation={[0, -0.06, 0]} scale={0.84}>
              <Europa3D t={f} pose={runPose(f * 0.6 + 1.7)} shell="#A81D1A" band="#E8AC1E" eye="#FFD03A" trim="#C9A23A" bib="CN" star={false} seed={5} mood={go > 0.5 && f > LEAD - 6 ? "wide" : "on"} look={[f > LEAD - 8 ? -0.45 : 0, 0]} />
            </group>
            <group position={[0, 0, z]} scale={0.96}>
              <Europa3D t={f} pose={runPose(f * (0.52 + 0.24 * go), 0.8 + 0.3 * go)} mood={f >= LEAD ? "happy" : "effort"} />
            </group>
          </>
        )}
      </Reflect3D>
      <StarTrail x={0} y={0.95} z={z} k={go} n={18} />
      <group position={[0, 1.35, z - 0.9]} scale={1 + 0.06 * beat}>
        <StarRing3D r={1.02} size={0.15} p={lerp(f, LEAD - 1, LEAD + 8, 0, 12, Easing.linear)} spin={f / 60} beat={beat} glow={1 + 0.7 * beat} />
      </group>
      <Ripple at={LEAD} z={0.9} r={2.8} color={GOLD_L} />
    </World3D>
  );
};
const Opinion: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(LEAD, 10, 11);
  const c = opCam(f);
  const l = projectCam([-1.24, 0, 0.45], c);
  const r = projectCam([1.24, 0, 0.55], c);
  const e = projectCam([0, 2.05, euZ(f)], c);
  const h = projectCam([0, 1.1, 1], opCam(LEAD));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="estadio" dur={dur} zoom={[1.06, 1.24]} base={[0, 0]} par={[-18, 18]} dim={0.06} tint={BLUE} />
      {vignette(0.66)}
      <SpeedLines cx={540} cy={760} opacity={0.18 + 0.5 * lerp(f, SPRINT, SPRINT + 5, 0, 1) * (1 - lerp(f, LEAD, LEAD + 8, 0, 1))} />
      <OpWorld />
      {capShade(0.6)}
      <Embers n={26} seed="op" size={0.8} speed={2} opacity={0.65} palette={EMB} />
      <Shockwave at={LEAD} x={h.x} y={h.y} color={GOLD_L} max={900} width={28} />
      <Sparks at={LEAD} x={h.x} y={h.y} seed="ld" n={56} speed={34} colors={["#fff", GOLD_L, GOLD, BLUE_L]} />
      <Bar active={6} />
      <Note />
      <Pill at={OP.op - 4} size={42} bg={BLUE} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 198, rotate: "-2deg" }}>
        <svg width={38} height={36} viewBox="0 0 38 36">
          <path d="M 6 3 H 32 a 4 4 0 0 1 4 4 V 22 a 4 4 0 0 1 -4 4 H 18 L 9 34 V 26 H 6 a 4 4 0 0 1 -4 -4 V 7 a 4 4 0 0 1 4 -4 Z" fill="#fff" />
          <path d="M 9 11 H 29 M 9 18 H 23" stroke={BLUE} strokeWidth={3.4} strokeLinecap="round" />
        </svg>
        MI OPINIÓN
      </Pill>
      <Title text="LLEGA TARDE," at={OP.lle - 4} size={150} top={270} tone="white" shine={OP.tar + 3} />
      <Title text="PERO LA NECESITAMOS" at={OP.pero - 2} size={104} top={428} tone="gold" shine={OP.nec + 5} />
      <NameTag x={l.x} y={1196} at={5} size={34} bg="rgba(38,56,118,0.95)">
        EE. UU.
      </NameTag>
      <NameTag x={r.x} y={1196} at={8} size={34} bg="rgba(130,24,22,0.95)">
        CHINA
      </NameTag>
      {f < SPRINT + 7 ? (
        <NameTag x={e.x} y={e.y - 66} at={11} out={SPRINT + 1} size={34} bg="rgba(20,62,176,0.95)">
          EUROPA
        </NameTag>
      ) : null}
      {f >= dur - 1 ? <WhiteFlash at={dur - 1} peak={0.2} dur={4} /> : null}
    </AbsoluteFill>
  );
};

// =====================================================================
// 8. CIERRE — la pregunta: con el SÍ salta el robot; con el NO, se adelanta el logo de ChatGPT
// =====================================================================
const CI = { usa: W("cierre", "usarias"), vez: W("cierre", "vez"), gpt: W("cierre", "chatgpt"), te: W("cierre", "te"), com: W("cierre", "comentarios") };
const TAPS = [CI.gpt + 3, CI.gpt + 17];
const ciCam = (f: number): Cam => orbit(keys(f, [0, 126], [-0.14, 0.14], SINE), keys(f, [0, 20, 126], [13.6, 12.6, 11.9]), 1.6, 956);
const CiWorld: React.FC = () => {
  const f = useCurrentFrame();
  const yes = lerp(f, TAPS[0], TAPS[0] + 6, 0, 1, Easing.out(Easing.back(1.5))) - lerp(f, TAPS[1] - 3, TAPS[1] + 3, 0, 1);
  const no = lerp(f, TAPS[1], TAPS[1] + 8, 0, 1, Easing.out(Easing.back(1.4)));
  const both = lerp(f, CI.com - 4, CI.com + 8, 0, 1);
  const y = Math.max(0, Math.min(1, yes + both));
  const pale = "#C9D6EE";
  return (
    <World3D {...ciCam(f)} warm={WARM} cool={COOL} env={0.64} sunK={1.5} sun={[2, 6, 6]} bloom={0.68}>
      <group position={[-0.86, 1.0, -0.7]}>
        <StarRing3D r={0.78} size={0.105} p={12} spin={f / 70} beat={kick(f, TAPS[0] + 1, 8)} glow={0.8 + 0.9 * y} />
      </group>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {() => (
          <>
            <group position={[-0.86, 0, 0.25 * y]}>
              <mesh position={[0, 0.06, 0]}>
                <cylinderGeometry args={[0.6, 0.7, 0.12, 48]} />
                <meshPhysicalMaterial color={yes > 0.4 ? "#1A9A50" : BODY} roughness={0.4} clearcoat={0.8} />
              </mesh>
              <group position={[0, 0.12, 0]} rotation={[0, 0.16, 0]} scale={0.71}>
                <Europa3D t={f} pose={mixPose(idlePose(f), cheer(f, 0.9), y)} mood={y > 0.3 ? "happy" : no > 0.4 ? "wide" : "on"} look={[no > 0.4 && both < 0.5 ? 0.4 : 0.1 * Math.sin(f / 8), 0]} />
              </group>
            </group>
            <group position={[0.92, 0, 0.45 * no * (1 - 0.6 * both)]}>
              <mesh position={[0, 0.06, 0]}>
                <cylinderGeometry args={[0.6, 0.7, 0.12, 48]} />
                <meshPhysicalMaterial color={no > 0.4 && both < 0.5 ? "#D9661E" : BODY} roughness={0.4} clearcoat={0.8} />
              </mesh>
              <group position={[0, 0.92 + 0.03 * Math.sin(f / 8 + 1) + 0.18 * Math.max(0, kick(f, TAPS[1] + 2, 6)), 0]} rotation={[0, -0.2 + 0.3 * Math.sin(f / 12), 0]} scale={0.94 + 0.12 * no}>
                <BrandLogo3D slug="openai" size={1.16} depth={0.24} color={pale} glow={0.1} />
              </group>
            </group>
          </>
        )}
      </Reflect3D>
      <Ripple at={TAPS[0] + 3} x={-0.86} r={1.9} color={YES_L} />
      <Ripple at={TAPS[1] + 3} x={0.92} r={1.9} color={GOLD_L} />
      <Glow3D color={yes > 0.4 ? YES : BLUE} size={5.4} position={[0, 1, -1.9]} opacity={0.5} />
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
    { t: "SÍ", c: "#1D9C55", l: YES_L },
    { t: "NO", c: "#D9551E", l: GOLD_L },
  ];
  const c = projectCam([-0.86, 1.1, 0.2], ciCam(TAPS[0] + 4));
  const d = projectCam([0.92, 0.95, 0.4], ciCam(TAPS[1] + 4));
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      <UhdPhoto dir={IMG} name="superordenador" dur={dur} zoom={[1.1, 1.26]} par={[24, -24]} dim={0.16} blur={1.2} tint={BLUE} />
      {vignette(0.74)}
      <CiWorld />
      {capShade(0.62)}
      <Embers n={22} seed="ci" size={0.7} speed={0.9} opacity={0.6} palette={EMB} />
      <Shockwave at={TAPS[0] + 3} x={c.x} y={c.y} color={YES_L} max={560} width={20} />
      <Sparks at={TAPS[0] + 3} x={c.x} y={c.y} seed="ci1" n={34} speed={25} colors={["#fff", YES_L, GOLD_L]} />
      <Shockwave at={TAPS[1] + 3} x={d.x} y={d.y} color={GOLD_L} max={560} width={20} />
      <Sparks at={TAPS[1] + 3} x={d.x} y={d.y} seed="ci2" n={34} speed={25} colors={["#fff", GOLD_L, BLUE_L]} />
      <Bar active={7} />
      <Note />
      <Title text="¿LA USARÍAS EN VEZ" at={1} size={112} top={212} tone="white" shine={CI.vez + 4} />
      <Title text="DE CHATGPT?" at={CI.gpt - 5} size={156} top={330} tone="gold" shine={CI.gpt + 7} />
      {B.map((p, i) => (
        <div key={p.t} style={{ position: "absolute", left: bx[i] - 200, width: 400, top: tapY - 56, height: 112, borderRadius: 28, background: `linear-gradient(180deg, ${p.l}, ${p.c} 45%)`, color: "#fff", border: "4px solid rgba(255,255,255,0.65)", fontFamily: FONT_HEAD, fontSize: 84, lineHeight: "102px", textAlign: "center", textShadow: "0 5px 0 rgba(0,0,0,0.35)", boxShadow: `0 10px 0 ${C.ink}, 0 0 40px ${p.c}aa`, scale: String(popSpring(f, fps, 6 + i * 4) * press(TAPS[i])) }}>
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
        Fuentes: Domyn · Comisión Europea · Financial Times
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada 1080×1920; zona clave y 240-1680)
// =====================================================================
const ThumbWorld: React.FC = () => (
  <World3D {...orbit(-0.16, 11.5, 1.7, 1092, 0)} warm={WARM} cool={COOL} env={0.72} sunK={1.75} sun={[2.5, 6, 6]} bloom={0.72}>
    <group position={[0, 1.42, -0.95]}>
      <StarRing3D r={1.42} size={0.2} p={12} spin={0} glow={1.5} />
    </group>
    <Reflect3D y={0} strength={0.26} size={12} color={FLOOR}>
      {() => (
        <>
          <Europa3D t={10} pose={liftPose(1)} mood="happy" look={[0.1, -0.02]} />
          <group position={[0, barY(1), barZ(1)]} rotation={[0, 0, -0.03]}>
            <Barbell3D />
          </group>
        </>
      )}
    </Reflect3D>
    <Glow3D color={GOLD} size={5.6} position={[0, 1.5, -2.2]} opacity={0.7} />
    <Glow3D color={BLUE} size={5} position={[-0.8, 0.8, -1.9]} opacity={0.5} />
  </World3D>
);
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <UhdPhoto dir={IMG} name="gimnasio" dur={1} zoom={[1.1, 1.1]} par={[0, 0]} dim={0} tint={BLUE} />
    {vignette(0.55)}
    <ThumbWorld />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,8,24,0) 54%, rgba(3,8,24,0.88) 65%, rgba(3,8,24,0.95) 100%)" }} />
    <div style={{ position: "absolute", left: 80, top: 244, display: "flex" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1120, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <MetalText text="EUROPA ENTRENA" size={146} top="#FFFFFF" mid="#EAF3FF" bot="#A9BEDF" shineAt={-100} glow="rgba(31,95,240,0.8)" />
      <div style={{ marginTop: 4 }}>
        <MetalText text="SU PROPIA IA" size={184} top="#FFFBEA" mid={GOLD_L} bot="#E08A1E" shineAt={-100} glow={GOLD} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1536, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1.14, color: "#fff", background: `linear-gradient(180deg, #4C8BFF, ${BLUE} 55%, #123FB0)`, padding: "0 32px 5px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${BLUE}88`, whiteSpace: "nowrap" }}>SERÁ GRATIS Y ABIERTA</div>
    </div>
    <AiImageNote top={1700} text="FONDO GENERADO CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: LemaScene, Enter: scanIn, overlap: TEAR, sfx: null },
  { key: "quien", firstSeg: "quien", C: Quien, Enter: plateIn, overlap: TEAR, sfx: null },
  { key: "tamano", firstSeg: "tamano", C: Tamano, Enter: starsIn, overlap: TEAR, sfx: null },
  { key: "objetivo", firstSeg: "objetivo", C: Objetivo, Enter: plateBack, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: starsBack, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: levelIn, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: plateIn, overlap: TEAR, sfx: null },
];

const CUTS: [string, string, number][] = [
  ["lema", TRANS_SFX.scan, 0.46],
  ["quien", TRANS_SFX.plate, 0.46],
  ["tamano", TRANS_SFX.stars, 0.46],
  ["objetivo", TRANS_SFX.plate, 0.46],
  ["util", TRANS_SFX.stars, 0.46],
  ["opinion", TRANS_SFX.level, 0.46],
  ["cierre", TRANS_SFX.plate, 0.46],
];
export const SfxCues: React.FC = () => {
  const g = (id: string, f: number) => (id === "hook" ? 0 : sceneF(id)) + f;
  const cue = (id: string, f: number, src: string, volume: number) => <Sfx key={`${id}-${f}-${src}`} at={g(id, f)} src={src} volume={volume} />;
  return (
    <>
      {CUTS.map(([id, src, v]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={v} />
      ))}
      {/* cortes nuevos: el disco pesa y las estrellas se abren */}
      {["quien", "objetivo", "cierre"].map((id) => cue(id, 4, "impact", 0.36))}
      {["tamano", "util"].map((id) => cue(id, 3, "whoosh", 0.32))}
      {/* gancho: levanta la barra, la bloquea arriba, banderas y etiqueta de 0 € */}
      {cue("hook", 0, "shimmer", 0.42)}
      {cue("hook", 2, "boom", 0.34)}
      {cue("hook", HK.ent - 9, "riser", 0.26)}
      {cue("hook", HK.ent, "lock", 0.4)}
      {cue("hook", LOCK, "impact", 0.46)}
      {cue("hook", LOCK, "boom", 0.4)}
      {cue("hook", LOCK + 3, "shimmer", 0.36)}
      {cue("hook", NAME, "flutter", 0.34)}
      {cue("hook", HK.eu2, "magic", 0.3)}
      {cue("hook", FREE, "cash", 0.4)}
      {/* lema */}
      {cue("lema", LM.menos - 1, "stamp", 0.44)}
      {cue("lema", LM.min, "ding", 0.26)}
      {/* quién */}
      {cue("quien", QU.ita - 4, "flutter", 0.34)}
      {cue("quien", QU.dom - 2, "stamp", 0.42)}
      {cue("quien", QU.dom + 2, "impact", 0.32)}
      {cue("quien", QU.ele, "crown", 0.36)}
      {cue("quien", QU.com - 5, "flutter", 0.32)}
      {cue("quien", PAN + 1, "whoosh", 0.38)}
      {cue("quien", PAN + 10, "scan", 0.26)}
      {cue("quien", QU.sup, "bars", 0.26)}
      {cue("quien", QU.jup - 2, "whoosh", 0.32)}
      {cue("quien", QU.jup, "boom", 0.38)}
      {cue("quien", QU.ale - 4, "flutter", 0.32)}
      {/* tamaño: un clic por cada tres ceros y golpe final */}
      {[0, 3, 6, 9].map((n) => cue("tamano", Math.round(Z0 + ((Z1 - Z0) * n) / 12) + 1, "tick", 0.4))}
      {cue("tamano", Z0 + 2, "riser", 0.24)}
      {cue("tamano", Z1, "impact", 0.44)}
      {cue("tamano", Z1 + 1, "shimmer", 0.34)}
      {cue("tamano", TA.con, "scan", 0.32)}
      {cue("tamano", TA.ceb, "magic", 0.36)}
      {/* objetivo: dos desenchufes y encendido propio */}
      {cue("objetivo", OB.obj, "blip", 0.32)}
      {cue("objetivo", OB.dep, "riser", 0.2)}
      {cue("objetivo", OFF_US, "snap", 0.46)}
      {cue("objetivo", OFF_US + 1, "glitch", 0.28)}
      {cue("objetivo", OFF_CN, "snap", 0.46)}
      {cue("objetivo", OFF_CN + 1, "glitch", 0.26)}
      {cue("objetivo", OFF_CN + 4, "impact", 0.42)}
      {cue("objetivo", OFF_CN + 5, "shimmer", 0.38)}
      {/* útil */}
      {cue("util", UT.uti - 1, "pop", 0.3)}
      {[0, 1, 2, 3, 4, 5].map((i) => cue("util", Math.round(N0 + ((N1 - N0) * i) / 6), "pop", 0.26))}
      {cue("util", ESP + 1, "whoosh", 0.3)}
      {cue("util", UT.esp + 3, "ding", 0.42)}
      {cue("util", YEAR, "whoosh", 0.3)}
      {cue("util", UT.y27 + 1, "impact", 0.42)}
      {cue("util", UT.y27 + 6, "stamp", 0.32)}
      {cue("util", POPUP + 1, "blip", 0.36)}
      {cue("util", UT.dec, "tick", 0.36)}
      {cue("util", BAD, "glitch", 0.36)}
      {cue("util", BAD + 1, "impact", 0.44)}
      {/* opinión */}
      {cue("opinion", OP.op - 3, "pop", 0.28)}
      {cue("opinion", OP.lle, "stamp", 0.3)}
      {cue("opinion", SPRINT, "riser", 0.24)}
      {cue("opinion", SPRINT + 3, "whoosh", 0.38)}
      {cue("opinion", LEAD, "impact", 0.42)}
      {cue("opinion", LEAD + 1, "shimmer", 0.36)}
      {/* cierre */}
      {cue("cierre", 10, "pop", 0.26)}
      {TAPS.map((t) => cue("cierre", t, "pop", 0.42))}
      {cue("cierre", TAPS[0] + 3, "ding", 0.34)}
      {cue("cierre", TAPS[1] + 3, "impact", 0.34)}
      {cue("cierre", CI.te - 2, "impact", 0.32)}
      {cue("cierre", CI.com, "pop", 0.4)}
    </>
  );
};
