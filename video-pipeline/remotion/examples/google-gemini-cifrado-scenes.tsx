/**
 * HISTORIA: «Google frena a Gemini para que no ayude a romper el cifrado» (IA · 28 dic 2026).
 * - Google DeepMind (27 dic): «Dedicated cryptanalysis safeguards for Gemini». Los modelos más nuevos (ahora Carbon y Neon) se negarán a
 *   ayudar a romper la criptografía que se usa de verdad; siguen permitidos enseñar, demostrar y revisar la seguridad.
 * - Protege «desde las comunicaciones privadas hasta los sistemas financieros»: de ahí «tus chats y tu banco».
 * - OpenAI y Anthropic (comunicado conjunto, 5 dic): modelos sin publicar hallaron debilidades en PARTE de esa criptografía; sin amenaza
 *   inmediata para el público. No dicen qué algoritmo: no se afirma nada más.
 * - Lo útil: Meta empezó el 21 dic a llevar a WhatsApp un cifrado híbrido poscuántico, primero en chats de dos personas (móvil y web).
 *   No da número de versión: «ten la app al día» es solo un consejo.
 * - Opinión: más de 200 criptógrafos piden en una carta abierta (11 dic) acceso a esas IA para poder reparar los fallos (Science).
 * Fuentes: Google DeepMind, TechCrunch, 9to5Google, Anthropic, OpenAI, Meta Engineering y Science.
 *
 * Estilo: «la cámara acorazada», azul y oro. Kit 3D nuevo: vault3d.tsx (candado con disco de letras que se agrieta y se abre, aro de letras
 * cifradas, llave, ganzúa que se parte, tarjeta de banco, escudo de luz) y dos cortes nuevos en transitions.tsx: «vault» (puerta de cámara
 * acorazada) y «cipher» (la escena se vuelve letras al azar y se descifra en la nueva).
 * Logos reales en 3D. Fotos UHD generadas con IA en local (./img.sh). Música a medida: tts/score.py.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Globe3D } from "./agents3d";
import { CommentBubble } from "./art";
import { Chat3D, Check3D, Shield3D } from "./blocks3d";
import { useShake } from "./components";
import { Button3D, Friend3D, Siren3D } from "./faces3d";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, msToF, popSpring, seg, wordF } from "./lib";
import { Magnifier3D, Phone3D } from "./limit3d";
import { Glow3D, V3 } from "./models3d";
import { GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { Cam, projectCam, Reflect3D, Text3D, World3D } from "./print3d";
import { Barrier3D, BrandLogo3D, Pedestal3D, RingTimer3D } from "./props3d";
import { makeEnter, PORTAL, TRANS_SFX } from "./transitions";
import { Card3D, CipherRing3D, Key3D, Pick3D, Plate3D, SafeLock3D } from "./vault3d";

const IMG = "2026-12-28-ia"; // ./img.sh stories/2026-12-28-ia (boveda, fibra, taller, terraza)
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

const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={6} label="NOTICIA IA" date="28 DIC" />;

// ---------- transiciones ----------
const Open = makeEnter("vault", 1, BLUE, BLUE_L, -4);
const cipherIn = makeEnter("cipher", 1, BLUE, BLUE_L);
const portalIn = makeEnter("portal", 1, BLUE, BLUE_L);
const glitchIn = makeEnter("glitch", -1, "#E5261F", RED_L);
const irisIn = makeEnter("iris", 1, "#1FB765", "#9CF0BD");
const cipherIn2 = makeEnter("cipher", -1, "#17A854", "#9CF0BD");
const tapeIn = makeEnter("tape", 1, BLUE, "#BFE0FF");
const vaultIn = makeEnter("vault", -1, BLUE, BLUE_L);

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
const NameTag: React.FC<{ x: number; y: number; at: number; out?: number; children: React.ReactNode; size?: number; bg?: string }> = ({ x, y, at, out = 1e6, children, size = 32, bg = "rgba(4,14,38,0.92)" }) => {
  const f = useCurrentFrame();
  if (f < at || f > out + 5) return null;
  return (
    <div style={{ position: "absolute", left: x - 220, width: 440, top: y, display: "flex", justifyContent: "center", opacity: 1 - lerp(f, out, out + 5, 0, 1), scale: String(popSpring(f, 30, at)) }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: size, lineHeight: 1.15, color: "#fff", background: bg, border: "3px solid rgba(255,255,255,0.6)", borderRadius: 999, padding: "4px 20px", whiteSpace: "nowrap", boxShadow: "0 8px 20px rgba(0,0,0,0.5)" }}>{children}</div>
    </div>
  );
};

/** Logo de Gemini con su ganzúa. */
const Star: React.FC<{ size?: number; snap?: number; pick?: number }> = ({ size = 0.8, snap = 0, pick = 1 }) => (
  <group>
    <BrandLogo3D slug="gemini" size={size} depth={0.22} />
    {pick > 0 ? (
      <group position={[size * 0.62, -0.16, 0.2]} rotation={[0, 0, 0.12]} scale={0.66 * pick}>
        <Pick3D snap={snap} />
      </group>
    ) : null}
  </group>
);

// =====================================================================
// 1. GANCHO — Gemini va con una ganzúa a por el candado, cae el escudo de Google y la ganzúa se parte; detrás, tus chats y tu banco
// =====================================================================
const HK = { fre: W("hook", "frena"), gem: W("hook", "gemini"), ayu: W("hook", "ayude"), rom: W("hook", "romper"), cif: W("hook", "cifrado"), cha: W("hook", "chats"), ban: W("hook", "banco"), end: len("hook", "lema") };
const STOP = HK.fre + 3; // cae el escudo de Google
const SWAP = HK.ayu - 4; // cambia el titular
const SNAP = HK.rom + 5; // segundo intento: se parte la ganzúa
const LOCK_H: V3 = [0.4, 0, 0];
const CHAT_H: V3 = [1.2, 1.58, 0.4];
const CARD_H: V3 = [1.12, 0.46, 0.85];
const hookCam = (f: number): Cam => orbit(keys(f, [-6, STOP, SNAP, HK.end + 8], [-0.3, -0.06, 0.06, 0.2], SINE), keys(f, [-4, STOP - 5, STOP + 3, SNAP + 4, HK.end + 8], [10.4, 11.8, 11.2, 11, 10.7]), 1.8, 1106);
const HookWorld: React.FC = () => {
  const f = useCurrentFrame();
  const drop = lerp(f, STOP - 7, STOP, 0, 1, Easing.in(Easing.quad));
  const hit = f >= STOP ? (f < SNAP ? (f - STOP) / 16 : (f - SNAP) / 16) : 0;
  const x = keys(f, [-6, STOP - 1, STOP + 5, SNAP - 9, SNAP, SNAP + 8], [-2.6, -0.94, -1.24, -1.3, -0.92, -1.2], Easing.bezier(0.5, 0, 0.4, 1));
  const snap = lerp(f, SNAP, SNAP + 15, 0, 1);
  const k = kick(f, SNAP, 7);
  const ring = lerp(f, HK.cif - 6, HK.cif + 4, 0, 1, Easing.out(Easing.back(1.4)));
  const dim = lerp(f, SNAP + 6, SNAP + 16, 0, 1);
  return (
    <World3D {...hookCam(f)} warm={WARM} cool={COOL} env={0.62} sunK={1.5} sun={[2.5, 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {(m) => (
          <>
            <group position={LOCK_H} rotation={[0, -0.12 + 0.05 * Math.sin(f / 13), 0]} scale={0.74 * (1 + 0.03 * k)}>
              <SafeLock3D dial={-f / 24} eye={0.7 + 0.3 * Math.sin(f / 6)} />
            </group>
            {!m && ring > 0 ? (
              <group position={[LOCK_H[0], 0.6, LOCK_H[2]]} scale={ring}>
                <CipherRing3D text="CIFRADO · CIFRADO · " r={1.02} size={0.19} spin={-f / 26} p={lerp(f, HK.cif, HK.cif + 10, 0, 1)} />
              </group>
            ) : null}
            <group position={[x, 1.02 + 0.05 * Math.sin(f / 8), 0.42]} rotation={[0.1 * dim, 0.2 * Math.sin(f / 11), -0.1 * lerp(f, STOP, STOP + 4, 0, 1) - 0.16 * dim]} scale={1 - 0.12 * dim}>
              <Star size={0.78} snap={snap} pick={snap < 1 ? 1 : 0} />
            </group>
            {drop > 0 ? (
              <group position={[-0.4, 1.02 + 2.6 * (1 - drop) + bounce(f, STOP, 0.12, 5, 2), 0.36]} rotation={[0, -0.62, 0]} scale={0.86}>
                {!m ? <Plate3D on={1} hit={hit} /> : null}
                <group position={[0, 0, 0.14]}>
                  <BrandLogo3D slug="google" size={0.74} depth={0.16} />
                </group>
              </group>
            ) : null}
            {f >= HK.cha - 5 ? (
              <group position={[CHAT_H[0], CHAT_H[1] + 0.04 * Math.sin(f / 7), CHAT_H[2]]} rotation={[0, -0.24 + 0.16 * Math.sin(f / 10), 0]} scale={0.46 * popSpring(f, 30, HK.cha - 5)}>
                <Chat3D color="#A9BEE2" dots={BLUE} />
              </group>
            ) : null}
            {f >= HK.ban - 5 ? (
              <group position={[CARD_H[0], CARD_H[1] + 0.03 * Math.sin(f / 8 + 1), CARD_H[2]]} rotation={[-0.06, -0.26 + 0.14 * Math.sin(f / 11), 0.06]} scale={0.54 * popSpring(f, 30, HK.ban - 5)}>
                <Card3D />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={STOP} x={-0.4} z={0.4} r={2.4} />
      <Ripple at={SNAP} x={-0.2} z={0.4} r={2.8} color={GOLD_L} />
      <Glow3D color={BLUE} size={5.6} position={[0.3, 1.1, -1.7]} opacity={0.5 + 0.3 * k} />
    </World3D>
  );
};
const Hook: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(STOP, 12, 12);
  const b = useShake(SNAP, 10, 11);
  const cam = hookCam(f);
  const h = projectCam([-0.6, 1.02, 0.5], hookCam(STOP));
  const s = projectCam([-0.45, 1, 0.6], hookCam(SNAP));
  const c1 = projectCam([CHAT_H[0], CHAT_H[1] - 0.42, CHAT_H[2]], cam);
  const c2 = projectCam([CARD_H[0], CARD_H[1] - 0.32, CARD_H[2]], cam);
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <Open>
        <AbsoluteFill style={{ background: NIGHT }}>
          <UhdPhoto dir={IMG} name="boveda" dur={dur} zoom={[1.28, 1.12]} base={[0, 0]} par={[-24, 26]} dim={0.1} tint={BLUE} />
          {vignette(0.74)}
          <SpeedLines cx={540} cy={820} opacity={f < STOP ? 0.3 : lerp(f, STOP, STOP + 6, 0.3, 0)} />
          <HookWorld />
          {capShade(0.6)}
        </AbsoluteFill>
      </Open>
      <Shockwave at={STOP} x={h.x} y={h.y} color={BLUE_L} max={900} width={28} />
      <Sparks at={STOP} x={h.x} y={h.y} seed="st" n={50} speed={34} colors={["#fff", BLUE_L, BLUE, GOLD_L]} />
      <WhiteFlash at={STOP} peak={0.34} dur={6} />
      <Shockwave at={SNAP} x={s.x} y={s.y} color={GOLD_L} max={760} width={24} />
      <Sparks at={SNAP} x={s.x} y={s.y} seed="sn" n={44} speed={30} colors={["#fff", GOLD_L, GOLD]} />
      <HookBadge label="ÚLTIMA HORA" date="28 DIC 2026" />
      <Note top={164} />
      <Title text="GOOGLE FRENA" at={-6} size={164} top={208} out={SWAP - 1} tone="white" shine={STOP + 4} />
      <Title text="A GEMINI" at={HK.gem - 4} size={176} top={388} out={SWAP - 1} tone="blue" shine={HK.gem + 6} />
      <Title text="NO AYUDARÁ A ROMPER" at={SWAP + 1} size={112} top={222} tone="white" shine={SNAP + 4} />
      <Title text="EL CIFRADO" at={HK.cif - 4} size={172} top={350} tone="gold" shine={HK.cif + 7} />
      {[c1, c2].map((p, i) => (
        <NameTag key={i} x={p.x} y={p.y} at={[HK.cha, HK.ban][i] - 1} size={34}>
          {["TUS CHATS", "TU BANCO"][i]}
        </NameTag>
      ))}
      {[
        [HK.cha - 2, projectCam(CHAT_H, hookCam(HK.cha))],
        [HK.ban - 2, projectCam(CARD_H, hookCam(HK.ban))],
      ].map(([t, p], i) => {
        const q = p as { x: number; y: number };
        return <Sparks key={i} at={t as number} x={q.x} y={q.y} seed={`cb${i}`} n={18} speed={18} dur={14} colors={["#fff", BLUE_L]} />;
      })}
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — cronómetro de neón con las piezas del vídeo en órbita
// =====================================================================
const LM = { menos: W("lema", "menos"), min: W("lema", "minuto"), dur: len("lema", "candado") };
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
    <group key="l" scale={0.36} position={[0, -0.42, 0]} rotation={[0, Math.sin(f / 9) * 0.5, 0]}>
      <SafeLock3D dial={-f / 14} />
    </group>,
    <group key="c" scale={0.46} rotation={[0, Math.sin(f / 8) * 0.5, 0]}>
      <Chat3D color="#A9BEE2" dots={BLUE} />
    </group>,
    <group key="k" scale={0.46} rotation={[0.2, f / 9, 0.5]}>
      <Key3D />
    </group>,
    <group key="b" scale={0.5} rotation={[0.1, Math.sin(f / 10) * 0.6, 0.08]}>
      <Card3D />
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
// 3. EL CANDADO DE INTERNET — se cierra y tus mensajes se vuelven letras sin sentido; llegan los nuevos Gemini y rompen sus ganzúas
// =====================================================================
const CA = { can: W("candado", "candado"), int: W("candado", "internet"), mod: W("candado", "modelos"), nue: W("candado", "nuevos"), neg: W("candado", "negaran"), forz: W("candado", "forzarlo"), dur: len("candado", "fallo") };
const SHUT = CA.can + 3; // se cierra el candado
const PART = CA.mod - 6; // entran los modelos
const NOPE = CA.neg + 3; // se parten las ganzúas
const caCam = (f: number): Cam => orbit(keys(f, [0, SHUT, PART, CA.dur], [0.26, 0, 0.06, -0.2], SINE), keys(f, [0, SHUT - 4, SHUT + 4, PART, PART + 12, CA.dur], [12, 11.2, 10.6, 10.8, 11.8, 11.3]), 1.8, 1110);
const CaWorld: React.FC = () => {
  const f = useCurrentFrame();
  const open = 1 - lerp(f, SHUT - 4, SHUT, 0, 1, Easing.in(Easing.quad));
  const k = kick(f, SHUT, 7) + kick(f, NOPE, 7);
  const inn = lerp(f, -4, 7, 0, 1, Easing.out(Easing.back(1.2)));
  const up = lerp(f, PART, PART + 10, 0, 1, SWEEP);
  const snap = lerp(f, NOPE, NOPE + 15, 0, 1);
  return (
    <World3D {...caCam(f)} warm={WARM} cool={COOL} env={0.62} sunK={1.5} sun={[2, 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {(m) => (
          <>
            {!m ? (
              <group position={[0, 1.28, -1.7]} scale={1.18 * inn * (1 - 0.12 * up)}>
                <Globe3D on={lerp(f, CA.int - 4, CA.int + 6, 0.35, 0.9)} color="#3E8BFF" t={f * 2.4} />
              </group>
            ) : null}
            <group position={[0, 1.5 * (1 - inn), 0]} rotation={[0, 0.1 * Math.sin(f / 13), 0]} scale={0.76 * (1 + 0.04 * k) * (1 - 0.1 * up)}>
              <SafeLock3D open={open} dial={f < SHUT ? -f / 10 : -SHUT / 10 - (f - SHUT) / 40} eye={0.5 + 0.5 * lerp(f, SHUT, SHUT + 6, 0, 1)} />
            </group>
            {!m ? (
              <group position={[0, 0.64, 0]} scale={inn * (1 - 0.06 * up)}>
                <CipherRing3D text="TUS MENSAJES PRIVADOS · " r={1.18} size={0.22} spin={-f / 24} p={1 - lerp(f, SHUT, SHUT + 11, 0, 1)} />
              </group>
            ) : null}
            {f >= PART
              ? [-1, 1].map((s) => {
                  const q = lerp(f, PART + (s > 0 ? 3 : 0), PART + 10 + (s > 0 ? 3 : 0), 0, 1, Easing.out(Easing.back(1.2)));
                  const no = f > NOPE ? 0.5 * Math.sin((f - NOPE) / 2.3) * Math.exp(-(f - NOPE) / 26) : 0; // «no» con la cabeza
                  const lunge = lerp(f, NOPE - 6, NOPE, 0, 0.2, Easing.in(Easing.quad)) - lerp(f, NOPE, NOPE + 5, 0, 0.26);
                  return (
                    <group key={s} position={[s * (1.24 + 1.4 * (1 - q) - lunge), 1.22 + 0.05 * Math.sin(f / 8 + s), 0.5]} rotation={[0, no, 0]} scale={0.98 * q}>
                      <BrandLogo3D slug="gemini" size={0.74} depth={0.2} />
                      {snap < 1 ? (
                        <group position={[-s * 0.46, -0.18, 0.2]} rotation={[0, s > 0 ? PI : 0, 0.1]} scale={0.5}>
                          <Pick3D snap={snap} />
                        </group>
                      ) : null}
                    </group>
                  );
                })
              : null}
            {!m && f >= NOPE - 4 ? (
              <group position={[0, 0.94, 0.82]} scale={0.94}>
                <Plate3D on={lerp(f, NOPE - 4, NOPE + 3, 0, 1)} hit={Math.max(0, (f - NOPE) / 18)} />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={SHUT} r={3} color={GOLD_L} />
      <Ripple at={NOPE} r={3} />
      <Glow3D color={BLUE} size={5.8} position={[0, 1.2, -2.6]} opacity={0.5 + 0.25 * k} />
    </World3D>
  );
};
const Candado: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(SHUT, 11, 12);
  const c = projectCam([0, 1.1, 0.3], caCam(SHUT));
  const cam = caCam(f);
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="fibra" dur={dur} zoom={[1.1, 1.3]} base={[0, 0]} par={[-26, 26]} dim={0.14} blur={1} tint={BLUE} />
      {vignette(0.76)}
      <CaWorld />
      {capShade(0.62)}
      <Embers n={20} seed="ca" size={0.7} speed={1.1} opacity={0.6} palette={EMB} />
      <Shockwave at={SHUT} x={c.x} y={c.y} color={GOLD_L} max={860} width={26} />
      <Sparks at={SHUT} x={c.x} y={c.y} seed="sh" n={46} speed={32} colors={["#fff", GOLD_L, BLUE_L]} />
      <WhiteFlash at={SHUT} peak={0.3} dur={6} />
      {[-1, 1].map((s) => {
        const p = projectCam([s * 0.72, 1.1, 0.7], caCam(NOPE));
        return (
          <React.Fragment key={s}>
            <Shockwave at={NOPE} x={p.x} y={p.y} color={BLUE_L} max={420} width={18} />
            <Sparks at={NOPE} x={p.x} y={p.y} seed={`np${s}`} n={26} speed={24} colors={["#fff", BLUE_L, GOLD_L]} />
          </React.Fragment>
        );
      })}
      <Bar active={1} />
      <Note />
      <Title text="EL CANDADO" at={CA.can - 5} size={168} top={208} out={PART - 1} tone="gold" shine={SHUT + 5} />
      <Title text="DE INTERNET" at={CA.int - 4} size={160} top={392} out={PART - 1} tone="white" shine={CA.int + 6} />
      <Title text="LOS NUEVOS GEMINI" at={PART + 1} size={124} top={212} tone="white" shine={CA.nue + 5} />
      <Title text="SE NEGARÁN" at={CA.neg - 4} size={164} top={362} tone="blue" shine={NOPE + 5} />
      {[-1, 1].map((s) => {
        const p = projectCam([s * 1.24, 1.98, 0.5], cam);
        return (
          <NameTag key={s} x={p.x} y={p.y} at={PART + 9 + (s > 0 ? 3 : 0)} size={36}>
            {s < 0 ? "CARBON" : "NEON"}
          </NameTag>
        );
      })}
      <Pill at={SHUT + 5} size={40} style={{ position: "absolute", left: 0, right: 0, top: 1204, ...(f >= PART - 2 ? { opacity: 0 } : {}) }}>
        HACE ILEGIBLE LO QUE ENVÍAS
      </Pill>
      <GtaFx name="ia28-sello" from={FX1} durationInFrames={64} style={{ translate: "0 -46px", scale: "0.78" }} />
    </AbsoluteFill>
  );
};
/** Sello «CONFIRMADO» sobre la fuente oficial. */
const FX1 = NOPE - 17; // el sello cae justo en «negarán»

// =====================================================================
// 4. EL AVISO DE OPENAI Y ANTHROPIC — la lupa recorre el candado y aparecen grietas
// =====================================================================
const FA = { sum: W("fallo", "suma"), ope: W("fallo", "openai"), ant: W("fallo", "anthropic"), hal: W("fallo", "hallaron"), pun: W("fallo", "puntos"), deb: W("fallo", "debiles"), par: W("fallo", "parte"), dur: len("fallo", "calma") };
const FIND = FA.pun + 2; // la lupa encuentra la grieta
const FTURN = FA.hal - 6;
const faCam = (f: number): Cam => orbit(keys(f, [0, FTURN, FIND, FA.dur], [-0.24, 0, 0.1, 0.24], SINE), keys(f, [0, FTURN, FIND - 3, FIND + 4, FA.dur], [12.2, 12, 11.5, 11, 10.8]), 1.8, 1116);
const FaWorld: React.FC = () => {
  const f = useCurrentFrame();
  const crack = lerp(f, FIND, FIND + 22, 0, 0.86, Easing.out(Easing.quad));
  const k = kick(f, FIND, 8);
  const mg = lerp(f, FTURN, FTURN + 9, 0, 1, Easing.out(Easing.cubic));
  const mx = keys(f, [FTURN, FTURN + 12, FIND - 2, FIND + 26, FA.dur], [-1.5, -0.42, 0.42, 0.42, -0.36]);
  const my = keys(f, [FTURN, FTURN + 12, FIND - 2, FIND + 26, FA.dur], [1.5, 0.98, 1.06, 1.06, 0.56]);
  return (
    <World3D {...faCam(f)} warm={WARM} cool={COOL} env={0.62} sunK={1.5} sun={[2, 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {(m) => (
          <>
            <group position={[0.02 * k * Math.sin(f * 2.1), 0, -0.1]} rotation={[0, 0.07 * Math.sin(f / 13), 0]} scale={0.8 * (1 + 0.03 * k)}>
              <SafeLock3D crack={crack} dial={-f / 30} eye={0.6} eyeColor={f >= FIND ? "#FF7A5C" : "#5FB0FF"} />
            </group>
            {[
              { s: "openai", t: FA.ope, x: -1.24, c: "#B9C7E2", z: 0.56 },
              { s: "anthropic", t: FA.ant, x: 1.24, c: "#E7D9C6", z: 0.56 },
            ].map((b) => {
              const q = lerp(f, b.t - 6, b.t + 1, 0, 1, Easing.in(Easing.quad));
              if (f < b.t - 6) return null;
              const up = lerp(f, b.t - 10, b.t - 2, 0, 1, Easing.out(Easing.cubic));
              return (
                <group key={b.s} position={[b.x, 0, 0.35]}>
                  <group position={[0, -0.9 * (1 - up), 0]}>
                    <Pedestal3D h={0.62} r={0.33} color={BLUE} body={BODY} on={0.4 + 0.6 * q} />
                  </group>
                  <group position={[0, 1.02 + 2.4 * (1 - q) + bounce(f, b.t + 1, 0.16, 6, 2.2), 0.05]} rotation={[0, 0.24 * Math.sin(f / 12 + b.x), 0]}>
                    <BrandLogo3D slug={b.s} size={b.z} depth={0.18} color={b.c} />
                  </group>
                </group>
              );
            })}
            {!m && mg > 0 ? (
              <group position={[mx, my, 1.02]} rotation={[0, 0, 0.62]} scale={0.7 * mg}>
                <Magnifier3D />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={FA.ope + 1} x={-1.3} z={0.4} r={1.3} />
      <Ripple at={FA.ant + 1} x={1.3} z={0.4} r={1.3} />
      <Ripple at={FIND} r={3} color={RED_L} />
      <Glow3D color={f >= FIND ? RED : BLUE} size={5.6} position={[0, 1.2, -1.8]} opacity={0.46 + 0.35 * k} />
    </World3D>
  );
};
const Fallo: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(FIND, 13, 14);
  const c = projectCam([0.46, 1.06, 0.6], faCam(FIND));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="taller" dur={dur} zoom={[1.12, 1.28]} base={[0, 0]} par={[24, -24]} dim={0.14} blur={4} tint={f >= FIND ? RED : BLUE} />
      {vignette(0.76)}
      {/* la misma sombra detrás de los dos logos, para que se lean igual de bien */}
      <AbsoluteFill style={{ background: [200, 884].map((x) => `radial-gradient(ellipse 250px 330px at ${x}px 850px, rgba(3,8,24,0.86) 0%, rgba(3,8,24,0.7) 45%, transparent 100%)`).join(",") }} />
      <FaWorld />
      {capShade(0.62)}
      {[
        { t: FA.ope + 1, x: -1.24 },
        { t: FA.ant + 1, x: 1.24 },
      ].map((b) => {
        const p = projectCam([b.x, 0.72, 0.5], faCam(b.t));
        return (
          <React.Fragment key={b.x}>
            <Shockwave at={b.t} x={p.x} y={p.y} color={BLUE_L} max={380} width={16} />
            <Sparks at={b.t} x={p.x} y={p.y} seed={`lo${b.x}`} n={24} speed={22} dur={16} colors={["#fff", BLUE_L]} />
          </React.Fragment>
        );
      })}
      <Shockwave at={FIND} x={c.x} y={c.y} color={RED_L} max={920} width={28} />
      <Sparks at={FIND} x={c.x} y={c.y} seed="fi" n={54} speed={34} colors={["#fff", RED_L, RED, GOLD_L]} />
      <WhiteFlash at={FIND} peak={0.34} dur={6} />
      <Bar active={2} />
      <Note />
      <Title text="SE SUMA A" at={FA.sum - 4} size={156} top={210} out={FTURN - 1} tone="white" shine={FA.sum + 8} />
      <Title text="OPENAI Y ANTHROPIC" at={FA.ope - 3} size={118} top={384} out={FTURN - 1} tone="blue" shine={FA.ant + 3} />
      <Title text="CON IA HALLARON" at={FTURN + 1} size={134} top={212} tone="white" shine={FA.hal + 8} />
      <Title text="PUNTOS DÉBILES" at={FA.pun - 2} size={144} top={366} tone="red" shine={FA.deb + 4} />
      <Pill at={FA.par - 4} size={36} border={RED_L} glow={RED} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        SOLO EN PARTE DEL CIFRADO · 5 DIC
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. SIN PELIGRO INMEDIATO — las sirenas se apagan y cae el escudo verde
// =====================================================================
const CL = { pel: W("calma", "peligro"), inm: W("calma", "inmediato"), dur: len("calma", "util") };
const EASEF = CL.pel + 2;
const clCam = (f: number): Cam => orbit(keys(f, [0, CL.dur], [-0.2, 0.18], SINE), keys(f, [0, EASEF - 3, EASEF + 4, CL.dur], [11.8, 11.2, 10.7, 10.5]), 1.8, 1116);
const ClWorld: React.FC = () => {
  const f = useCurrentFrame();
  const q = lerp(f, EASEF - 7, EASEF, 0, 1, Easing.in(Easing.quad));
  const k = kick(f, EASEF, 8);
  const alarm = 1 - lerp(f, EASEF, EASEF + 7, 0, 1);
  return (
    <World3D {...clCam(f)} warm={WARM} cool={COOL} env={0.62} sunK={1.5} sun={[2, 6, 6]} bloom={0.7}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {(m) => (
          <>
            <group position={[0, 0, -0.3]} rotation={[0, 0.05 * Math.sin(f / 12), 0]} scale={0.77}>
              <SafeLock3D crack={0.86} hot={alarm > 0.5 ? "#FF3B28" : "#7A4A3E"} dial={-f / 40} eye={0.7} eyeColor={alarm > 0.5 ? "#FF7A5C" : "#7BF0A8"} />
            </group>
            {!m
              ? [-1, 1].map((s) => (
                  <group key={s} position={[s * 1.2, 0, 0.4]} scale={1.1}>
                    <Siren3D on={alarm} phase={s} />
                  </group>
                ))
              : null}
            {q > 0 ? (
              <group position={[0, 0.72 + 2.8 * (1 - q) + bounce(f, EASEF, 0.14, 6, 2.2), 0.95]} rotation={[0, 0.2 * Math.sin((f - EASEF) / 13), 0]} scale={0.56 * (1 + 0.08 * k)}>
                <Shield3D color="#189A50" back="#0E6A36" rim="#A9B8D0" />
                <group position={[0, 0.06, 0.2]} scale={0.82}>
                  <Check3D color="#E8FFF1" />
                </group>
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={EASEF} z={0.7} r={3} color="#9CF0BD" />
      <Glow3D color={f >= EASEF ? YES : RED} size={5.6} position={[0, 1.2, -1.9]} opacity={0.46 + 0.3 * k} />
    </World3D>
  );
};
const Calma: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(EASEF, 9, 10);
  const c = projectCam([0, 0.72, 1], clCam(EASEF));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="fibra" dur={dur} zoom={[1.42, 1.28]} base={[0, 0]} par={[24, -24]} dim={0.2} blur={2} tint={f >= EASEF ? "#1C9A58" : RED} />
      {vignette(0.76)}
      <ClWorld />
      {capShade(0.62)}
      <Shockwave at={EASEF} x={c.x} y={c.y} color="#9CF0BD" max={880} width={26} />
      <Sparks at={EASEF} x={c.x} y={c.y} seed="cl" n={44} speed={30} colors={["#fff", "#9CF0BD", YES]} />
      <WhiteFlash at={EASEF} peak={0.28} dur={6} />
      <Bar active={3} />
      <Note />
      <Title text="SIN PELIGRO" at={CL.pel - 7} size={162} top={210} tone="white" shine={EASEF + 4} />
      <Title text="INMEDIATO" at={CL.inm - 5} size={172} top={390} tone="green" shine={CL.inm + 6} />
      <Pill at={EASEF + 3} size={38} border="#9CF0BD" glow={YES} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        LO DICEN OPENAI Y ANTHROPIC
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. LO ÚTIL — WhatsApp suma una segunda capa al candado; después, el botón de actualizar
// =====================================================================
const UT = { uti: W("util", "util"), wha: W("util", "whatsapp"), est: W("util", "estrena"), cif: W("util", "cifrado"), mas: W("util", "mas"), fue: W("util", "fuerte"), ten: W("util", "ten"), apl: W("util", "aplicacion"), dia: W("util", "dia"), dur: len("util", "opinion") };
const LAND = UT.wha + 2;
const LAYER = UT.fue + 1; // entra la segunda capa
const PHONE = UT.ten - 6;
const PUSH = UT.apl + 1;
const DONE_AT = UT.dia + 2;
const utCam = (f: number): Cam => orbit(keys(f, [0, LAYER, PHONE, UT.dur], [-0.22, 0, 0.06, 0.2], SINE), keys(f, [0, LAYER - 5, LAYER + 3, PHONE, UT.dur], [11.8, 11.2, 10.7, 11, 10.6]), 1.8, 1116);
const UtWorld: React.FC = () => {
  const f = useCurrentFrame();
  const q = lerp(f, LAND - 7, LAND, 0, 1, Easing.in(Easing.quad));
  const swap = lerp(f, PHONE - 2, PHONE + 8, 0, 1, SWEEP);
  const k = kick(f, LAYER, 7) + kick(f, DONE_AT, 7);
  const lay = lerp(f, LAYER - 6, LAYER + 3, 0, 1, Easing.out(Easing.back(1.5)));
  const r1 = lerp(f, UT.cif - 6, UT.cif + 4, 0, 1, Easing.out(Easing.back(1.3)));
  const press = f >= PUSH ? 1 - lerp(f, PUSH + 3, PUSH + 7, 0, 1) : 0;
  const prog = lerp(f, PUSH + 3, DONE_AT - 1, 0, 1);
  const btn = popSpring(f, 30, PHONE + 5);
  return (
    <World3D {...utCam(f)} warm={WARM} cool={COOL} env={0.66} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.64}>
      <Reflect3D y={0} strength={0.22} size={12} color={FLOOR}>
        {(m) => (
          <>
            {/* candado con sus capas */}
            <group position={[0.74, 0, 0]} rotation={[0, -0.12 + 0.06 * Math.sin(f / 13), 0]} scale={0.7 * popSpring(f, 30, -3) * (1 + 0.05 * k)}>
              <SafeLock3D dial={-f / 26} eye={0.9} eyeColor="#7BF0A8" />
            </group>
            {!m ? (
              <>
                <group position={[0.74, 0.52, 0]} scale={r1}>
                  <CipherRing3D text="CIFRADO DE SIEMPRE · " r={0.86} size={0.17} spin={-f / 26} p={lerp(f, UT.cif, UT.cif + 10, 0, 1)} lit="#9CC8FF" />
                </group>
                <group position={[0.74, 1.08 + 1.2 * (1 - lay), 0]} scale={lay}>
                  <CipherRing3D text="CAPA NUEVA · CAPA NUEVA · " r={0.9} size={0.19} spin={f / 24} p={lerp(f, LAYER, LAYER + 10, 0, 1)} color="#4FBF7D" lit="#7BF0A8" seed="l2" tilt={0.2} />
                </group>
              </>
            ) : null}
            {/* logo de WhatsApp: cae y luego se va hacia atrás */}
            {swap < 1 ? (
              <group position={[-0.9 - 1.6 * swap, 0, 0.3]}>
                <Pedestal3D h={0.5} r={0.46} color="#25D366" body={BODY} on={0.4 + 0.6 * q} />
                {q > 0 ? (
                  <group position={[0, 1.18 + 2.4 * (1 - q) + bounce(f, LAND, 0.18, 6, 2.2), 0.05]} rotation={[0, 0.3 * Math.sin(f / 12), 0]}>
                    <BrandLogo3D slug="whatsapp" size={1.02} depth={0.24} tint="#9DAEA3" metal={0.1} rough={0.4} />
                  </group>
                ) : null}
              </group>
            ) : null}
            {/* móvil y botón */}
            {swap > 0 ? (
              <group position={[-0.74 - 1.9 * (1 - swap), 0.9 + 0.03 * Math.sin(f / 8), 0.45]} rotation={[-0.03, 0.24 + 0.08 * Math.sin(f / 12), 0]} scale={0.74}>
                <Phone3D slug="whatsapp" title="WHATSAPP" color="#1FA855" lines={2} />
                <group position={[0, -0.5, 0.26]} scale={0.62 * btn}>
                  <Button3D text={f >= DONE_AT ? "AL DÍA" : "ACTUALIZAR"} color="#12924A" press={press} p={f >= DONE_AT ? 0 : prog} />
                </group>
                {f >= DONE_AT - 2 ? (
                  <group position={[0.6, 0.5, 0.34]} scale={0.46 * popSpring(f, 30, DONE_AT - 2)}>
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
          </>
        )}
      </Reflect3D>
      <Ripple at={LAND} x={-0.9} z={0.3} r={1.8} color="#9CF0BD" />
      <Ripple at={LAYER} x={0.74} r={2.4} color="#9CF0BD" />
      <Ripple at={DONE_AT} x={-0.7} z={0.4} r={2.4} color="#9CF0BD" />
      <Glow3D color={f >= LAYER ? YES : BLUE} size={5.4} position={[0.3, 1.2, -1.8]} opacity={0.42 + 0.3 * k} />
    </World3D>
  );
};
const Util: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(LAYER, 9, 11);
  const l = projectCam([-0.9, 0.6, 0.6], utCam(LAND));
  const c = projectCam([0.74, 1.05, 0.4], utCam(LAYER));
  const p = projectCam([-0.72, 0.52, 0.7], utCam(PUSH));
  const d = projectCam([-0.3, 1.26, 0.7], utCam(DONE_AT));
  const tap = lerp(f, PUSH - 10, PUSH - 2, 1, 0, EASE_MOVE);
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <AbsoluteFill style={{ filter: "brightness(1.42) saturate(1.15)" }}>
        <UhdPhoto dir={IMG} name="terraza" dur={dur} zoom={[1.1, 1.24]} base={[0, 0]} par={[-24, 24]} dim={0.05} blur={1} tint={f >= LAYER ? "#1C7A48" : BLUE} />
      </AbsoluteFill>
      {vignette(0.72)}
      <UtWorld />
      {capShade(0.62)}
      <Shockwave at={LAND} x={l.x} y={l.y} color="#9CF0BD" max={620} width={22} />
      <Sparks at={LAND} x={l.x} y={l.y} seed="wa" n={36} speed={28} colors={["#fff", "#9CF0BD", "#25D366"]} />
      <Shockwave at={LAYER} x={c.x} y={c.y} color="#9CF0BD" max={820} width={26} />
      <Sparks at={LAYER} x={c.x} y={c.y} seed="ly" n={46} speed={30} colors={["#fff", "#9CF0BD", BLUE_L]} />
      <WhiteFlash at={LAYER} peak={0.26} dur={6} />
      <Shockwave at={PUSH} x={p.x} y={p.y} color="#9CF0BD" max={320} width={16} />
      <Sparks at={DONE_AT} x={d.x} y={d.y} seed="dn" n={34} speed={26} colors={["#fff", "#9CF0BD", YES]} />
      <Bar active={4} />
      <Note />
      <Pill at={2} size={46} bg={BLUE} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 206, rotate: "-2deg" }}>
        📌 LO ÚTIL
      </Pill>
      <Title text="WHATSAPP ESTRENA" at={UT.wha - 5} size={126} top={288} out={PHONE - 3} tone="white" shine={UT.est + 4} />
      <Title text="CIFRADO MÁS FUERTE" at={UT.cif - 3} size={116} top={432} out={PHONE - 3} tone="green" shine={LAYER + 4} />
      <GtaFx name="ia28-objetivo" from={PHONE - 1} durationInFrames={81} style={{ translate: "0 -78px" }} />
      {f >= PUSH - 12 && f < PUSH + 12 ? <Tap x={p.x + 150 * tap} y={p.y + 190 * tap} down={f >= PUSH - 1 && f < PUSH + 4} opacity={interpolate(f, [PUSH - 12, PUSH - 8, PUSH + 6, PUSH + 12], [0, 1, 1, 0], clamp)} /> : null}
      <Pill at={LAYER + 2} size={34} border="#9CF0BD" glow={YES} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        EMPIEZA POR LOS CHATS DE DOS · 21 DIC
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. OPINIÓN — la barrera frena a Gemini; quien repara fallos necesita la llave
// =====================================================================
const OP = { op: W("opinion", "opinion"), bue: W("opinion", "buen"), fre: W("opinion", "freno"), bus: W("opinion", "busca"), arr: W("opinion", "arreglarlos"), tam: W("opinion", "tambien"), nec: W("opinion", "necesita"), lla: W("opinion", "llave"), dur: len("opinion", "cierre") };
const BAR = OP.fre + 3; // baja la barrera
const TURN = OP.bus - 6; // entra quien repara
const GIVE = OP.lla + 2; // llega la llave
const opCam = (f: number): Cam => orbit(keys(f, [0, BAR, TURN, OP.dur], [-0.22, 0.02, 0.06, 0.22], SINE), keys(f, [0, BAR - 4, BAR + 4, TURN + 10, GIVE + 4, OP.dur], [12, 11.4, 11, 11.8, 11.1, 10.8]), 1.8, 1130);
const OpWorld: React.FC = () => {
  const f = useCurrentFrame();
  const down = lerp(f, BAR - 6, BAR, 0, 1, Easing.in(Easing.quad)) - 0.07 * bounce(f, BAR, 1, 5, 2);
  const out = lerp(f, TURN - 2, TURN + 9, 0, 1, SWEEP);
  const sx = keys(f, [-4, BAR - 1, BAR + 6], [-2.2, 0.1, -0.12], Easing.bezier(0.4, 0, 0.4, 1));
  const inn = lerp(f, TURN, TURN + 11, 0, 1, Easing.out(Easing.back(1.2)));
  const key = lerp(f, GIVE - 14, GIVE, 0, 1, Easing.inOut(Easing.quad));
  const k = kick(f, GIVE, 8);
  const sweep = Math.sin((f - TURN) / 11);
  return (
    <World3D {...opCam(f)} warm={WARM} cool={COOL} env={0.64} sunK={1.55} sun={[2, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {(m) => (
          <>
            {out < 1 ? (
              <group position={[-3.6 * out, 0, 0]}>
                <group position={[-1.5, 0, 0.7]}>
                  <Barrier3D down={down} len={3.3} blink={f >= BAR && f % 12 < 6} />
                </group>
                <group position={[sx, 1.02 + 0.05 * Math.sin(f / 8), -0.1]} rotation={[0, 0.24 * Math.sin(f / 11), -0.08 * lerp(f, BAR, BAR + 4, 0, 1)]}>
                  <BrandLogo3D slug="gemini" size={1.2} depth={0.26} />
                </group>
              </group>
            ) : null}
            {inn > 0 ? (
              <>
                <group position={[-0.78 - 2.4 * (1 - inn), 0, -0.1]} rotation={[0, 0.16, 0]} scale={0.7}>
                  <SafeLock3D crack={0.86 * (1 - lerp(f, GIVE, GIVE + 14, 0, 1))} dial={-f / 26} eye={0.8} eyeColor={f >= GIVE ? "#7BF0A8" : "#FF7A5C"} open={0} />
                </group>
                <group position={[0.92 + 2.2 * (1 - inn), 0, 0.1]} rotation={[0, -0.3, 0]} scale={0.92}>
                  <Friend3D headset={false} shirt="#5F7DB4" hair="#3A2417" skin="#C58A60" talk={0.25} wave={0} />
                </group>
                {!m ? (
                  <group position={[0.02 + 0.16 * sweep - 1.4 * (1 - inn), 0.98 + 0.06 * Math.cos((f - TURN) / 9), 1.05]} rotation={[0, 0, -0.5]} scale={0.62 * inn * (1 - 0.35 * key)}>
                    <Magnifier3D />
                  </group>
                ) : null}
                {f >= GIVE - 14 ? (
                  <group position={[0.5 - 0.42 * key, 2.6 - 2.02 * key + 0.03 * Math.sin(f / 7), 1.3]} rotation={[0.1, 0.35 * Math.sin(f / 9), 0.16 * Math.sin(f / 11) + PI * (key < 1 ? 0 : 0)]} scale={0.74 * (0.4 + 0.6 * key) * (1 + 0.14 * k)}>
                    <Key3D />
                  </group>
                ) : null}
              </>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Ripple at={BAR} z={0.7} r={2.8} color={GOLD_L} />
      <Ripple at={GIVE} z={0.9} r={2.8} color={GOLD_L} />
      <Glow3D color={f >= GIVE - 4 ? GOLD : BLUE} size={5.6} position={[0, 1.2, -1.9]} opacity={0.42 + 0.3 * k} />
    </World3D>
  );
};
const Opinion: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(BAR, 11, 11);
  const c = projectCam([0, 1, 0.8], opCam(BAR));
  const g = projectCam([0.1, 0.58, 1.35], opCam(GIVE));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="taller" dur={dur} zoom={[1.34, 1.2]} base={[0, 0]} par={[26, -26]} dim={0.18} blur={2} tint={f >= GIVE - 4 ? "#C98A1E" : BLUE} />
      {vignette(0.76)}
      <OpWorld />
      {capShade(0.62)}
      <Embers n={18} seed="op" size={0.7} speed={0.9} opacity={0.55} palette={EMB} />
      <Shockwave at={BAR} x={c.x} y={c.y} color={GOLD_L} max={760} width={26} />
      <Sparks at={BAR} x={c.x} y={c.y} seed="br" n={42} speed={30} colors={["#fff", GOLD_L, BLUE_L]} />
      <WhiteFlash at={BAR} peak={0.26} dur={6} />
      <Shockwave at={GIVE} x={g.x} y={g.y} color={GOLD_L} max={820} width={26} />
      <Sparks at={GIVE} x={g.x} y={g.y} seed="gv" n={48} speed={30} colors={["#fff", GOLD_L, GOLD]} />
      <Bar active={5} />
      <Note />
      <Pill at={OP.op - 3} size={42} bg={BLUE} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 206, rotate: "-2deg" }}>
        <svg width={38} height={36} viewBox="0 0 38 36">
          <path d="M 6 3 H 32 a 4 4 0 0 1 4 4 V 22 a 4 4 0 0 1 -4 4 H 18 L 9 34 V 26 H 6 a 4 4 0 0 1 -4 -4 V 7 a 4 4 0 0 1 4 -4 Z" fill="#fff" />
          <path d="M 9 11 H 29 M 9 18 H 23" stroke={BLUE} strokeWidth={3.4} strokeLinecap="round" />
        </svg>
        MI OPINIÓN
      </Pill>
      <Title text="BUEN FRENO" at={OP.bue - 3} size={170} top={304} out={TURN - 1} tone="green" shine={BAR + 4} />
      <Title text="QUIEN LO ARREGLA" at={TURN + 2} size={126} top={292} tone="white" shine={OP.arr + 6} />
      <Title text="NECESITA LA LLAVE" at={OP.nec - 3} size={122} top={434} tone="gold" shine={GIVE + 4} />
      <Pill at={OP.arr + 4} size={34} border={GOLD_L} glow={GOLD} style={{ position: "absolute", left: 0, right: 0, top: 1204 }}>
        MÁS DE 200 CRIPTÓGRAFOS PIDEN ACCESO
      </Pill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 8. CIERRE — la pregunta: con el SÍ, el candado se abre y se lee el chat; con el NO, vuelve a cerrarse
// =====================================================================
const CI = { cre: W("cierre", "crees"), ley: W("cierre", "leyendo"), cha: W("cierre", "chats"), te: W("cierre", "te"), com: W("cierre", "comentarios") };
const TAPS = [CI.cha + 1, CI.cha + 16];
const ciCam = (f: number): Cam => orbit(keys(f, [0, 110], [-0.18, 0.16], SINE), keys(f, [0, 20, 110], [13, 12.3, 11.7]), 1.7, 960);
const CiWorld: React.FC = () => {
  const f = useCurrentFrame();
  const openK = lerp(f, TAPS[0] + 1, TAPS[0] + 6, 0, 1, Easing.out(Easing.back(1.6))) - lerp(f, TAPS[1], TAPS[1] + 4, 0, 1, Easing.in(Easing.quad));
  const bad = f >= TAPS[0] + 1 && f < TAPS[1];
  const safe = f >= TAPS[1];
  const k = kick(f, TAPS[0] + 2, 6) + kick(f, TAPS[1] + 3, 6);
  const read = lerp(f, TAPS[0] + 1, TAPS[0] + 9, 0, 1) - lerp(f, TAPS[1], TAPS[1] + 7, 0, 1);
  const col = bad ? "#FF8A7A" : safe ? "#6BE79C" : "#7DB8FF";
  return (
    <World3D {...ciCam(f)} warm={WARM} cool={COOL} env={0.62} sunK={1.5} sun={[2, 6, 6]} bloom={0.68}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {(m) => (
          <>
            <group position={[0, 0, 0]} rotation={[0, 0.16 * Math.sin(f / 13), 0.03 * k * Math.sin(f * 1.7)]} scale={0.55 * popSpring(f, 30, -4)}>
              <SafeLock3D open={openK} dial={-f / 24} eye={0.9} eyeColor={bad ? "#FF5A48" : safe ? "#7BF0A8" : "#5FB0FF"} />
            </group>
            {!m ? (
              <group position={[0, 0.62, 0]} scale={popSpring(f, 30, 2)}>
                <CipherRing3D text="¿QUEDAMOS A LAS OCHO? · " r={1.2} size={0.21} spin={-f / 22 - 0.6} p={Math.max(0, read)} color={col} lit="#FFB3A6" tilt={0.26} />
              </group>
            ) : null}
            {[-1, 1].map((s) => (
              <group key={s} position={[s * 1.3, 1.22 + 0.05 * Math.sin(f / 7 + s), -0.3]} rotation={[0, -s * 0.3 + 0.12 * Math.sin(f / 9), 0]} scale={[0.5 * s * popSpring(f, 30, 4 + (s > 0 ? 3 : 0)), 0.5 * popSpring(f, 30, 4 + (s > 0 ? 3 : 0)), 0.5]}>
                <Chat3D color={bad ? "#D9A39B" : safe ? "#93CFAB" : "#A9BEE2"} dots={bad ? RED : safe ? "#17A854" : BLUE} />
              </group>
            ))}
            {safe ? (
              <group position={[0.62, 0.26, 0.85]} rotation={[0, 0.16 * Math.sin(f / 9), 0]} scale={0.3 * popSpring(f, 30, TAPS[1] + 3)}>
                <Shield3D color="#189A50" back="#0E6A36" rim="#A9B8D0" />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      <Glow3D color={bad ? RED : safe ? YES : BLUE} size={5} position={[0, 1, -1.6]} opacity={0.5 + 0.35 * k} />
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
  const bad = f >= TAPS[0] + 1 && f < TAPS[1];
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      <UhdPhoto dir={IMG} name="boveda" dur={dur} zoom={[1.24, 1.1]} par={[24, -24]} dim={0.12} blur={1} tint={bad ? RED : BLUE} />
      {vignette(0.72)}
      <CiWorld />
      {capShade(0.62)}
      <Embers n={18} seed="ci" size={0.7} speed={0.9} opacity={0.6} palette={EMB} />
      <Bar active={6} />
      <Note />
      <Title text="¿LA IA LEERÁ" at={1} size={152} top={212} tone="white" shine={CI.cre + 6} />
      <Title text="TUS CHATS?" at={CI.ley - 2} size={168} top={382} tone="blue" shine={CI.cha + 4} />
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
        Fuentes: Google DeepMind · TechCrunch · Anthropic · OpenAI · Meta · Science
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada 1080×1920; zona clave y 240-1680)
// =====================================================================
const ThumbWorld: React.FC = () => (
  <World3D {...orbit(-0.06, 9.7, 1.8, 1070, 0)} warm={WARM} cool={COOL} env={0.68} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.72}>
    <Reflect3D y={0} strength={0.26} size={12} color={FLOOR}>
      {(m) => (
        <>
          <group position={[0.42, 0, -0.1]} rotation={[0, -0.12, 0]} scale={0.88}>
            <SafeLock3D eye={1} dial={0.2} />
          </group>
          <group position={[-1.04, 1.24, 0.35]} rotation={[0, 0.1, -0.1]}>
            <Star size={0.94} snap={0.32} />
          </group>
          <group position={[-0.3, 1.02, 0.5]} rotation={[0, -0.6, 0]} scale={0.9}>
            {!m ? <Plate3D on={1} hit={0.34} /> : null}
            <group position={[0, 0, 0.14]}>
              <BrandLogo3D slug="google" size={0.8} depth={0.16} />
            </group>
          </group>
          <group position={[1.12, 1.78, 0.3]} rotation={[0, -0.24, 0]} scale={0.5}>
            <Chat3D color="#A9BEE2" dots={BLUE} />
          </group>
          <group position={[0.94, 0.5, 0.95]} rotation={[-0.06, -0.24, 0.07]} scale={0.56}>
            <Card3D />
          </group>
        </>
      )}
    </Reflect3D>
    <Glow3D color={BLUE} size={5.8} position={[0.2, 1.4, -1.6]} opacity={0.62} />
    <Glow3D color={GOLD} size={3.6} position={[0.5, 0.9, -1.4]} opacity={0.4} />
  </World3D>
);
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <UhdPhoto dir={IMG} name="boveda" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0} tint={BLUE} />
    {vignette(0.6)}
    <ThumbWorld />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,8,24,0) 54%, rgba(3,8,24,0.88) 65%, rgba(3,8,24,0.95) 100%)" }} />
    <div style={{ position: "absolute", left: 80, top: 244, display: "flex" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1106, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <MetalText text="GOOGLE FRENA" size={176} top="#FFFFFF" mid="#EAF3FF" bot="#A9BEDF" shineAt={-100} glow="rgba(31,123,255,0.7)" />
      <div style={{ marginTop: 4 }}>
        <MetalText text="A GEMINI" size={196} top="#F2F9FF" mid={BLUE_L} bot="#1F7BFF" shineAt={-100} glow={BLUE} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1580, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 66, lineHeight: 1.14, color: "#3A2203", background: `linear-gradient(180deg, #FFF6DC, ${GOLD_L} 55%, ${GOLD})`, padding: "0 30px 5px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${GOLD}88`, whiteSpace: "nowrap" }}>PROHIBIDO ROMPER EL CIFRADO</div>
    </div>
    <AiImageNote top={1700} text="FONDO GENERADO CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: LemaScene, Enter: cipherIn, overlap: TEAR, sfx: null },
  { key: "candado", firstSeg: "candado", C: Candado, Enter: portalIn, overlap: TEAR, sfx: null },
  { key: "fallo", firstSeg: "fallo", C: Fallo, Enter: glitchIn, overlap: TEAR, sfx: null },
  { key: "calma", firstSeg: "calma", C: Calma, Enter: irisIn, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: cipherIn2, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: tapeIn, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: vaultIn, overlap: TEAR, sfx: null },
];

const CUTS: [string, string, number][] = [
  ["lema", TRANS_SFX.cipher, 0.5],
  ["candado", TRANS_SFX.portal, 0.5],
  ["fallo", TRANS_SFX.glitch, 0.46],
  ["calma", TRANS_SFX.iris, 0.46],
  ["util", TRANS_SFX.cipher, 0.5],
  ["opinion", TRANS_SFX.tape, 0.46],
  ["cierre", TRANS_SFX.vault, 0.5],
];
export const SfxCues: React.FC = () => {
  const g = (id: string, f: number) => (id === "hook" ? 0 : sceneF(id)) + f;
  const cue = (id: string, f: number, src: string, volume: number) => <Sfx key={`${id}-${f}-${src}`} at={g(id, f)} src={src} volume={volume} />;
  return (
    <>
      {CUTS.map(([id, src, v]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={v} />
      ))}
      {/* cortes nuevos: las letras al descifrarse y la puerta de la cámara al abrirse */}
      {["lema", "util"].map((id) => [2, 5].map((k) => cue(id, k, "blip", 0.26)))}
      {cue("cierre", 2, "impact", 0.3)}
      {cue("cierre", 7, "whoosh", 0.3)}
      {/* gancho: se abre la cámara, cae el escudo y se parte la ganzúa */}
      {cue("hook", 0, "lock", 0.44)}
      {cue("hook", 2, "boom", 0.36)}
      {cue("hook", STOP - 8, "whoosh_down", 0.28)}
      {cue("hook", STOP, "impact", 0.48)}
      {cue("hook", STOP + 1, "ding", 0.24)}
      {cue("hook", SWAP - 1, "whoosh", 0.28)}
      {cue("hook", SNAP, "snap", 0.46)}
      {cue("hook", SNAP + 1, "impact", 0.32)}
      {cue("hook", HK.cif - 2, "scan", 0.3)}
      {cue("hook", HK.cha - 2, "pop", 0.42)}
      {cue("hook", HK.ban - 2, "cash", 0.36)}
      {/* lema */}
      {cue("lema", LM.menos - 1, "stamp", 0.44)}
      {cue("lema", LM.min, "ding", 0.26)}
      {/* el candado de internet */}
      {cue("candado", SHUT, "lock", 0.5)}
      {cue("candado", SHUT, "impact", 0.36)}
      {cue("candado", SHUT + 3, "scan", 0.28)}
      {cue("candado", CA.int, "shimmer", 0.28)}
      {cue("candado", PART + 2, "whoosh", 0.32)}
      {cue("candado", PART + 9, "pop", 0.32)}
      {cue("candado", PART + 12, "pop", 0.3)}
      {cue("candado", NOPE, "snap", 0.46)}
      {cue("candado", NOPE, "impact", 0.34)}
      {cue("candado", NOPE, "stamp", 0.4)}
      {/* puntos débiles */}
      {cue("fallo", FA.ope + 1, "impact", 0.36)}
      {cue("fallo", FA.ant + 1, "impact", 0.36)}
      {cue("fallo", FTURN, "whoosh", 0.3)}
      {cue("fallo", FIND - 12, "riser", 0.22)}
      {cue("fallo", FIND, "collapse", 0.4)}
      {cue("fallo", FIND, "impact", 0.4)}
      {cue("fallo", FIND + 8, "tick", 0.36)}
      {cue("fallo", FIND + 15, "tick", 0.32)}
      {/* sin peligro inmediato */}
      {cue("calma", 2, "barrier", 0.26)}
      {cue("calma", EASEF, "impact", 0.4)}
      {cue("calma", EASEF + 1, "ding", 0.44)}
      {/* útil */}
      {cue("util", 3, "pop", 0.3)}
      {cue("util", LAND, "impact", 0.4)}
      {cue("util", LAND + 1, "pop", 0.32)}
      {cue("util", UT.cif, "scan", 0.26)}
      {cue("util", LAYER, "lock", 0.46)}
      {cue("util", LAYER + 1, "shimmer", 0.3)}
      {cue("util", PHONE, "whoosh", 0.3)}
      {cue("util", PUSH, "pop", 0.46)}
      {cue("util", DONE_AT, "ding", 0.46)}
      {/* opinión */}
      {cue("opinion", OP.op - 2, "pop", 0.28)}
      {cue("opinion", BAR - 6, "barrier", 0.34)}
      {cue("opinion", BAR, "impact", 0.42)}
      {cue("opinion", TURN, "whoosh", 0.32)}
      {cue("opinion", GIVE - 12, "shimmer", 0.3)}
      {cue("opinion", GIVE, "ding", 0.42)}
      {cue("opinion", GIVE, "lock", 0.4)}
      {/* cierre */}
      {cue("cierre", 11, "pop", 0.26)}
      {TAPS.map((t) => cue("cierre", t, "pop", 0.42))}
      {cue("cierre", TAPS[0] + 2, "glitch", 0.34)}
      {cue("cierre", TAPS[1] + 3, "lock", 0.44)}
      {cue("cierre", TAPS[1] + 5, "ding", 0.36)}
      {cue("cierre", CI.te - 2, "impact", 0.34)}
      {cue("cierre", CI.com, "pop", 0.4)}
    </>
  );
};
