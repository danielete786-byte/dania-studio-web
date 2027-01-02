/**
 * ESCENAS — Al menos 18 bancos europeos cortan servicios online por miedo a ataques con IA (2 ene 2027).
 * Estructura «retención» (README → Guion): 0-4 s noticia con el titular entero desde el fotograma 0 · «Lo útil» (España no está en la lista; el BCE aconseja algo de
 * efectivo) · Italia y la causa con la pregunta SÍ/NO en pantalla (MidPoll) · «Mi opinión» · pregunta final. «Te lo cuento en menos de 1 minuto» va escrito, no dicho.
 * Mundo propio: la app del banco con una persiana metálica. Kit 3D nuevo: banco3d.tsx (mapa de Europa en relieve, persiana, app, banco, hucha, billetes, datáfono, cartel y
 * público) y un corte nuevo en transitions.tsx: «roller» (persiana que baja de golpe), con «stars» (Europa), «glitch» (IA) y «vault» (cámara acorazada).
 * Atribuciones en pantalla: «Según CSE», «Dice el proveedor», «Al menos 18, en seis países». Fotos UHD generadas con IA en local (./img.sh). Música a medida: tts/score.py.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Agent3D } from "./agents3d";
import { CommentBubble } from "./art";
import { Bank3D, BankApp3D, Bill3D, Crowd3D, Euro3D, EuroMap3D, Hang3D, Piggy3D, PINS, Pos3D } from "./banco3d";
import { Check3D } from "./blocks3d";
import { useShake } from "./components";
import { Flag3D, StarRing3D } from "./europa3d";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, TEAR, WhiteFlash } from "./fx";
import { GlassCase3D } from "./heist3d";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, msToF, popSpring, seg, wordF } from "./lib";
import { Glow3D, V3 } from "./models3d";
import { FixedLine, GtaFx, HookBadge, MidPoll, NewsBar, SceneDef, SceneProps } from "./news";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { Cam, projectCam, Reflect3D, World3D } from "./print3d";
import { Confetti3D } from "./props3d";
import { makeEnter, TRANS_SFX } from "./transitions";
import { Card3D, Plate3D, SafeLock3D } from "./vault3d";
import { Warn3D } from "./trade3d";

const IMG = "2027-01-02-ia"; // ./img.sh stories/2027-01-02-ia (banco, sala, cajero, camara)
const PI = Math.PI;

// ---------- colores ----------
const BLUE = "#1F7BFF";
const BLUE_L = "#8FC4FF";
const BLUE_XL = "#E1F0FF";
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

// ---------- tiempos (fotogramas dentro de cada escena) ----------
const st = (id: string) => (id === "hook" ? 0 : seg(id).startMs - 160);
const W = (id: string, q: string, n = 0) => wordF(id, q, st(id), n);
const len = (a: string, b: string) => msToF(st(b)) - msToF(st(a));

const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={6} label="NOTICIA IA" date="2 ENE" />;

// ---------- transiciones ----------
const Open = makeEnter("roller", 1, "#F5B81C", BLUE_L, -11);
const starsIn = makeEnter("stars", 1, "#1B4DC9", GOLD_L);
const rollIn = makeEnter("roller", 1, "#F5B81C", BLUE_L);
const glitchIn = makeEnter("glitch", 1, RED, BLUE_L);
const vaultIn = makeEnter("vault", 1, "#2653C7", GOLD_L);
const rollUp = makeEnter("roller", -1, "#F5B81C", BLUE_L);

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

// =====================================================================
// 1. GANCHO — 18 bancos encendidos; cae la persiana de la app y se apagan; la IA llama a la puerta
// =====================================================================
const HK = { ban: W("hook", "bancos"), cor: W("hook", "cortan"), ser: W("hook", "servicios"), onl: W("hook", "online"), mie: W("hook", "miedo"), ata: W("hook", "ataques"), ia: W("hook", "ia"), end: len("hook", "util") };
const SHUT = HK.cor + 5; // la persiana toca el suelo
const HITS = [HK.ata + 2, HK.ata + 10, HK.ia + 3]; // golpes de los agentes
const hookCam = (f: number): Cam => orbit(keys(f, [0, SHUT, HK.ata, HK.end + 8], [-0.13, 0.03, 0.05, -0.1], SINE), keys(f, [0, 10, SHUT - 3, SHUT + 4, HK.ata, HK.end + 8], [12.5, 11.7, 11.6, 11.15, 11.4, 11.0]), 1.75, 1204);
const BANKS = [-1, 1].flatMap((d) => [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => ({ d, r, c, k: (d < 0 ? 0 : 1) + c * 2 + r * 6 }))));
/** Los 18 bancos en gradas a los dos lados: `on(k)` da la luz del banco k (0-17, de dentro afuera y de abajo arriba). */
const Banks18: React.FC<{ on: (k: number) => number; hop?: (k: number) => number; light?: string }> = ({ on, hop = () => 0, light }) => {
  const slab = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#20335F", roughness: 0.4, metalness: 0.35, clearcoat: 0.7 }), []);
  const led = useMemo(() => new THREE.MeshBasicMaterial({ color: "#4D9BFF", toneMapped: false }), []);
  return (
    <>
      {[-1, 1].flatMap((d) =>
        [1, 2].map((r) => (
          <group key={`${d}${r}`} position={[d * 1.2, r * 0.66, -0.15 - r * 0.34]}>
            <mesh material={slab} position={[0, -0.035, 0]}>
              <boxGeometry args={[1.26, 0.07, 0.36]} />
            </mesh>
            <mesh material={led} position={[0, -0.035, 0.183]}>
              <boxGeometry args={[1.24, 0.018, 0.006]} />
            </mesh>
          </group>
        )),
      )}
      {BANKS.map(({ d, r, c, k }) => (
        <group key={k} position={[d * (0.79 + c * 0.41), r * 0.66 + 0.1 * hop(k), -0.15 - r * 0.34]} rotation={[0, -d * 0.16, 0]} scale={0.345}>
          <Bank3D on={on(k)} light={light} />
        </group>
      ))}
    </>
  );
};
const bounceShut = (f: number, at: number, d = 5) => (f < at ? lerp(f, at - d, at, 0, 1, Easing.in(Easing.quad)) : 1 - 0.06 * kick(f, at, 4) * Math.abs(Math.sin((f - at) * 0.9)));
/** Agente de IA malo: entra desde un lado, embiste la persiana en cada golpe y rebota. */
const Raider: React.FC<{ d: number; from: number; hits: number[]; x?: number; y?: number; z?: number; s?: number; reach?: number; seed?: number; out?: number }> = ({ d, from, hits, x = 1.28, y = 0.72, z = 1.05, s = 0.5, reach = 0.72, seed = 0, out = 1e6 }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const inn = lerp(f, from, from + 9, 0, 1, Easing.out(Easing.back(1.5)));
  let hit = 0;
  hits.forEach((h) => {
    hit = Math.max(hit, f < h ? lerp(f, h - 4, h, 0, 1, Easing.in(Easing.quad)) : 1 - lerp(f, h, h + 7, 0, 1, Easing.out(Easing.quad)));
  });
  const o = lerp(f, out, out + 12, 0, 1, Easing.in(Easing.quad));
  return (
    <group position={[d * (lerpN(3.3, x, inn) - reach * hit + 3.2 * o), y + 0.05 * Math.sin(f / 5 + seed * 2) + 0.16 * hit + 1.3 * o, z]} rotation={[0.3 * hit, -d * 0.55, d * (0.1 + 0.3 * hit - 2.6 * o)]}>
      <Agent3D t={f} seed={seed} color="#FF3A2A" shell="#5A1822" mood={o > 0 ? "wide" : "on"} arms={[1.1 + 1.1 * hit, 1.1 + 1.1 * hit]} look={[0, 0.1]} scale={s} />
    </group>
  );
};
const PH = 0.93; // escala del móvil del gancho
const HookWorld: React.FC = () => {
  const f = useCurrentFrame();
  const p = f < SHUT - 5 ? 0.05 : Math.max(0.05, bounceShut(f, SHUT));
  const hitK = Math.max(...HITS.map((h) => kick(f, h, 4)));
  const swing = 0.42 * kick(f, SHUT + 2, 16) * Math.sin((f - SHUT) / 3) + 0.2 * hitK * Math.sin(f / 2);
  const count = lerp(f, -3, HK.ban + 6, 0, 21, Easing.linear); // se cuentan uno a uno
  return (
    <World3D {...hookCam(f)} warm={WARM} cool={COOL} env={0.68} sunK={1.55} sun={[2.5, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={13} color={FLOOR}>
        {() => (
          <>
            <Banks18 on={(k) => 1 - lerp(f, SHUT + k * 0.9, SHUT + 4 + k * 0.9, 0, 1)} hop={(k) => Math.sin(PI * Math.max(0, Math.min(1, (count - k) / 2.4)))} />
            <group position={[0, 1.13 * PH + 0.01, 0.1]} rotation={[0, 0.07 * Math.sin(f / 16), 0.05 * hitK * Math.sin(f * 1.3)]} scale={PH}>
              <BankApp3D on={1 - 0.75 * lerp(f, SHUT - 2, SHUT + 2, 0, 1)} p={p}>
                <group scale={0.64 * popSpring(f, 30, SHUT + 1)}>
                  <Hang3D a="CERRADO" b="SERVICIO ONLINE" swing={swing} />
                </group>
              </BankApp3D>
            </group>
          </>
        )}
      </Reflect3D>
      <Raider d={-1} from={HK.mie - 4} hits={[HITS[0], HITS[2]]} seed={1} />
      <Raider d={1} from={HK.mie + 1} hits={[HITS[1], HITS[2] + 5]} seed={2} y={0.9} />
      <Ripple at={SHUT} z={0.4} r={2.8} color={BLUE_L} />
      <Glow3D color={f < SHUT ? GOLD : RED} size={5.6} position={[0, 1.3, -2.2]} opacity={0.5} />
      <Glow3D color={RED} size={3} position={[-1.6, 0.8, 0.2]} opacity={0.4 * lerp(f, HK.mie, HK.mie + 8, 0, 1)} />
      <Glow3D color={RED} size={3} position={[1.6, 0.9, 0.2]} opacity={0.4 * lerp(f, HK.mie, HK.mie + 8, 0, 1)} />
    </World3D>
  );
};
const Hook: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(SHUT, 12, 13);
  const b = useShake(HITS[0], 7, 8);
  const c = useShake(HITS[2], 9, 9);
  const k = projectCam([0, 0.05, 0.3], hookCam(SHUT));
  const h = HITS.map((t, i) => projectCam([[-0.5, 0.5, -0.5][i], 0.85, 0.8], hookCam(t)));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x + c.x}px ${a.y + b.y + c.y}px` }}>
      <Open>
        <AbsoluteFill style={{ background: NIGHT }}>
          <UhdPhoto dir={IMG} name="banco" dur={dur} zoom={[1.24, 1.08]} base={[0, 0]} par={[-22, 24]} dim={0.08} tint={f < SHUT ? BLUE : RED} />
          {vignette(0.74)}
          <HookWorld />
          {capShade(0.6)}
          <Embers n={20} seed="hk" size={0.7} speed={1.1} opacity={0.6} palette={EMB} />
        </AbsoluteFill>
      </Open>
      {f >= SHUT - 5 && f < SHUT + 5 ? <SpeedLines cx={k.x} cy={k.y - 300} opacity={0.5} /> : null}
      <Shockwave at={SHUT} x={k.x} y={k.y} color={BLUE_L} max={900} width={28} />
      <Sparks at={SHUT} x={k.x} y={k.y} seed="sh" n={54} speed={32} colors={["#fff", "#FFE2A6", GOLD]} />
      <WhiteFlash at={SHUT} peak={0.2} dur={6} />
      {h.map((q, i) => (
        <React.Fragment key={i}>
          <Shockwave at={HITS[i]} x={q.x} y={q.y} color={RED_L} max={380} width={18} />
          <Sparks at={HITS[i]} x={q.x} y={q.y} seed={`ht${i}`} n={30} speed={25} colors={["#fff", RED_L, RED]} />
        </React.Fragment>
      ))}
      <HookBadge label="ÚLTIMA HORA" date="2 ENE 2027" />
      <Note top={106} />
      <Title text="18 BANCOS EUROPEOS" at={-16} size={113} top={200} tone="white" shine={3} />
      <Title text="CORTAN SERVICIOS ONLINE" at={-16} size={92} top={316} tone="red" shine={SHUT} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 436, display: "flex", justifyContent: "center", scale: String(1 + 0.06 * kick(f, HK.mie, 7) + 0.1 * kick(f, HITS[2], 7)) }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 62, lineHeight: 1.18, color: "#fff", background: `linear-gradient(180deg, #4C93FF, ${BLUE} 55%, #0647BE)`, padding: "1px 26px 6px", borderRadius: 14, rotate: "-1.5deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 46px ${BLUE}99`, whiteSpace: "nowrap" }}>
          POR MIEDO A ATAQUES CON IA
        </div>
      </div>
      {f >= SHUT + 9 ? (
        <Pill at={SHUT + 9} size={31} style={{ position: "absolute", left: 0, right: 0, top: 544 }}>
          Al menos 18, en seis países · últimas dos semanas
        </Pill>
      ) : null}
      <FixedLine />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LO ÚTIL — seis países en rojo y España en verde; el BCE aconseja algo de efectivo: billetes a la hucha
// =====================================================================
const UT = { util: W("util", "util"), esp: W("util", "espana"), no: W("util", "no"), lis: W("util", "lista"), pero: W("util", "pero"), bce: W("util", "bce"), aco: W("util", "aconseja"), gua: W("util", "guardar"), efe: W("util", "efectivo"), end: len("util", "italia") };
const MAPX = 0.06;
const MAPY = 1.1;
const MAPS = 0.74;
const GO = UT.bce - 5; // se va el mapa y entra el BCE
const RS = UT.no + 6; // matiz: en España atacaron Redsys (pagos con tarjeta)
const SIX = ["NL", "DE", "BE", "FR", "IT", "MT"] as const;
const RED6 = SIX.map((_, i) => 3 + i * 3.2);
const DROPS = [0, 1, 2, 3, 4].map((i) => UT.gua - 2 + i * 5); // salen los billetes
const utCam = (f: number): Cam => orbit(keys(f, [0, UT.esp, GO, UT.end + 8], [0.24, -0.02, 0.08, -0.14], SINE), keys(f, [0, 12, UT.esp, UT.lis, GO, GO + 8, UT.end + 8], [13.0, 12.0, 11.6, 11.2, 11.9, 11.6, 11.1]), 1.95, 1204);
const UtWorld: React.FC = () => {
  const f = useCurrentFrame();
  const away = lerp(f, GO, GO + 9, 0, 1, Easing.in(Easing.cubic));
  const bce = popSpring(f, 30, GO + 4);
  const ok = lerp(f, UT.esp - 2, UT.esp + 4, 0, 1);
  const lit = Object.fromEntries(SIX.map((c, i) => [c, lerp(f, RED6[i], RED6[i] + 4, 0, 1)])) as Record<(typeof SIX)[number], number>;
  const es: V3 = [PINS.ES[0], PINS.ES[1], 0.3];
  const gulp = Math.max(...DROPS.map((d) => kick(f, d + 12, 4)));
  const joy = lerp(f, DROPS[0] + 10, DROPS[0] + 16, 0, 1);
  return (
    <World3D {...utCam(f)} warm={WARM} cool={COOL} env={0.7} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.68}>
      <Reflect3D y={0} strength={0.24} size={13} color={FLOOR}>
        {() => (
          <>
            {away < 1 ? (
              <group position={[MAPX - 4 * away, MAPY + 0.5 * away, -0.3 * away]} rotation={[-0.16, 0.05 * Math.sin(f / 15) - 0.9 * away, 0]} scale={MAPS * (1 + 0.035 * kick(f, UT.esp, 6))}>
                <EuroMap3D lit={lit} ok={ok} t={f} />
                {ok > 0 ? (
                  <group position={[es[0], es[1] + 0.02, es[2] + 0.1]} scale={0.3 * popSpring(f, 30, UT.esp + 1) * (1 + 0.2 * kick(f, UT.lis, 6))}>
                    <Check3D color="#FFFFFF" />
                  </group>
                ) : null}
                {f >= UT.no - 2 ? (
                  <group position={[es[0] - 0.5, es[1] - 0.5, es[2]]} scale={0.58 * popSpring(f, 30, UT.no - 2)}>
                    <Flag3D kind="es" w={1.1} pole={2.0} left seed={2} />
                  </group>
                ) : null}
                {f >= RS ? (
                  <group position={[es[0] + 0.78, es[1] - 0.6, es[2] + 0.4]} rotation={[-0.08, -0.2 + 0.12 * Math.sin(f / 9), 0.07 + 0.16 * kick(f, RS + 5, 9) * Math.sin(f / 1.6)]} scale={0.47 * popSpring(f, 30, RS)}>
                    <Card3D />
                    <group position={[0.7, 0.42, 0.3]} scale={0.62 * popSpring(f, 30, RS + 5) * (1 + 0.14 * Math.max(0, Math.sin((f - RS) / 3)))}>
                      <Warn3D />
                    </group>
                  </group>
                ) : null}
              </group>
            ) : null}
            {bce > 0.01 ? (
              <>
                <group position={[0, 1.1, -0.75]} scale={bce}>
                  <StarRing3D r={0.9} size={0.14} spin={f / 90} glow={0.9} beat={kick(f, UT.bce + 1, 7)} />
                  <group position={[0, 0.3, 0]} rotation={[0, 0.5 * Math.sin(f / 13), 0]}>
                    <Euro3D r={0.37} depth={0.17} glow={0.25 + 0.6 * kick(f, UT.bce + 1, 8)} />
                  </group>
                </group>
                <group position={[0, 0, 0.55]} rotation={[0, 0.12 * Math.sin(f / 14), 0]} scale={[0.68 * bce * (1 + 0.07 * gulp), 0.68 * bce * (1 - 0.1 * gulp), 0.68 * bce]}>
                  <Piggy3D t={f} joy={joy} look={[0.5 * Math.sin(f / 8) * (1 - joy), 0.9 * (1 - joy) + 0.4]} />
                </group>
              </>
            ) : null}
          </>
        )}
      </Reflect3D>
      {DROPS.map((d, i) => {
        const q = lerp(f, d, d + 13, 0, 1, Easing.linear);
        if (f < d || q >= 1) return null;
        const s = i % 2 ? 1 : -1;
        const a = Math.min(1, q / 0.62);
        const e = 1 - (1 - a) ** 2;
        const fall = Math.max(0, (q - 0.62) / 0.38);
        return (
          <group key={i} position={[s * lerpN(2.5, 0, e), lerpN(1.0 + 0.2 * (i % 3), 1.3, e) + 0.3 * Math.sin(PI * a) * (1 - a) - 0.7 * fall * fall, lerpN(1.2, 0.55, e)]} rotation={[0.4 * (1 - e), 5 * (1 - e) * s, 0.5 * s * (1 - e)]} scale={0.34}>
            <Bill3D kind={(i % 3) as 0 | 1 | 2} bend={0.1 * (1 - e) + 0.02} />
          </group>
        );
      })}
      <Ripple at={UT.esp} z={0.2} r={2.4} color={YES_L} />
      <Ripple at={GO + 5} z={0.3} r={2.6} color={GOLD_L} />
      <Confetti3D at={DROPS[0] + 12} n={30} origin={[0, 1.2, 0.6]} colors={["#FFD66B", "#FFE9A8", "#FFFFFF"]} seed="co" power={0.6} />
      <Glow3D color={f < GO ? BLUE : GOLD} size={5.8} position={[0, 1.3, -2]} opacity={0.5} />
    </World3D>
  );
};
const Util: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const pt = (c: keyof typeof PINS, t: number) => projectCam([MAPX + PINS[c][0] * MAPS, MAPY + PINS[c][1] * MAPS, 0.3], utCam(t));
  const e = pt("ES", UT.esp);
  const s = projectCam([0, 1.1, 0.6], utCam(DROPS[0] + 12));
  const a = useShake(UT.esp, 6, 8);
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="sala" dur={dur} zoom={[1.06, 1.24]} base={[0, 0]} par={[-26, 26]} dim={0.1} tint={BLUE} />
      {vignette(0.72)}
      <UtWorld />
      {capShade(0.62)}
      <Embers n={22} seed="ut" size={0.8} speed={1.2} opacity={0.6} palette={EMB} />
      {SIX.map((c, i) => {
        const q = pt(c, RED6[i]);
        return <Shockwave key={c} at={Math.round(RED6[i])} x={q.x} y={q.y} color={RED_L} max={170} width={10} />;
      })}
      <Shockwave at={UT.esp} x={e.x} y={e.y} color={YES_L} max={460} width={20} />
      <Sparks at={UT.esp} x={e.x} y={e.y} seed="es" n={36} speed={24} colors={["#fff", YES_L, YES]} />
      <Shockwave at={DROPS[0] + 12} x={s.x} y={s.y} color={GOLD_L} max={420} width={18} />
      <Bar active={2} />
      <Note />
      <Pill at={-4} size={44} bg={BLUE} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 184, rotate: "-2deg" }}>
        📌 LO ÚTIL
      </Pill>
      <Title text="ESPAÑA NO ESTÁ" at={-2} size={130} top={266} out={GO - 2} tone="white" shine={UT.esp + 2} />
      <Title text="EN LA LISTA" at={UT.no - 3} size={150} top={392} out={GO - 2} tone="green" shine={UT.lis + 2} />
      <Title text="EL BCE ACONSEJA" at={UT.bce - 3} size={120} top={268} tone="white" shine={UT.aco + 3} />
      <Title text="ALGO DE EFECTIVO" at={UT.gua - 3} size={128} top={386} tone="gold" shine={UT.efe + 3} />
      {f >= RS && f < UT.gua - 4 ? (
        <Pill at={RS} size={36} border="#FFB43A" glow="#FF8A1F" style={{ position: "absolute", left: 0, right: 0, top: 546, opacity: lerp(f, UT.gua - 9, UT.gua - 4, 1, 0) }}>
          ⚠️ Pero atacaron Redsys: 500.000 tarjetas
        </Pill>
      ) : null}
      {f >= UT.gua + 9 ? (
        <Pill at={UT.gua + 9} size={32} border={GOLD_L} glow={GOLD} style={{ position: "absolute", left: 0, right: 0, top: 546 }}>
          Una cantidad limitada en casa, para emergencias
        </Pill>
      ) : null}
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. ITALIA — cinco millones de clientes sin app; las tarjetas sí funcionan
// =====================================================================
const IT = { ita: W("italia", "italia"), cin: W("italia", "cinco"), cli: W("italia", "clientes"), sig: W("italia", "siguen"), sin: W("italia", "sin"), app: W("italia", "app"), lun: W("italia", "lunes"), las: W("italia", "las"), tar: W("italia", "tarjetas"), si: W("italia", "si", 2), fun: W("italia", "funcionan"), end: len("italia", "otra") };
const OFFC = IT.sin - 1; // se apaga el público
const SWAP = IT.las - 5; // se va el móvil y entra el datáfono
const PAY = IT.si + 2; // pago aprobado
const FX1 = 5; // contador de clientes (efecto GTA)
const itCam = (f: number): Cam => orbit(keys(f, [0, OFFC, SWAP, IT.end + 8], [-0.2, 0.0, 0.06, -0.12], SINE), keys(f, [0, 12, OFFC, SWAP, PAY, PAY + 6, IT.end + 8], [13.2, 12.2, 11.9, 12.1, 12.0, 11.6, 11.4]), 2.0, 1112);
const ItWorld: React.FC = () => {
  const f = useCurrentFrame();
  const swap = lerp(f, SWAP, SWAP + 9, 0, 1, Easing.in(Easing.cubic));
  const pos = lerp(f, SWAP + 4, SWAP + 14, 0, 1, Easing.out(Easing.back(1.3)));
  const ok = f >= PAY ? 1 : 0;
  const near = lerp(f, IT.tar - 5, PAY, 0, 1);
  const away2 = lerp(f, PAY + 3, PAY + 12, 0, 1); // tras pagar, la tarjeta se aparta
  const swing = 0.3 * kick(f, 6, 20) * Math.sin(f / 4) + 0.16 * kick(f, IT.lun, 10) * Math.sin(f / 2.4);
  return (
    <World3D {...itCam(f)} warm={WARM} cool={COOL} env={0.7} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={13} color={FLOOR}>
        {() => (
          <>
            <group position={[0.72, 0, -0.1]} rotation={[0, -0.1, 0]} scale={0.93}>
              <Crowd3D
                mood={(i, row, col) => {
                  const a = lerp(f, 6 + i * 0.42, 9 + i * 0.42, 0, 1); // van saliendo con el contador
                  const o = lerp(f, OFFC + col * 1.1 + row * 0.8, OFFC + col * 1.1 + row * 0.8 + 4, 0, 1);
                  const g = lerp(f, PAY + col * 0.9 + row * 0.7, PAY + col * 0.9 + row * 0.7 + 4, 0, 1);
                  const c = new THREE.Color("#1C2C52").lerp(new THREE.Color("#3E9BFF"), a).lerp(new THREE.Color("#B8242E"), o).lerp(new THREE.Color("#22B566"), g);
                  return [`#${c.getHexString()}`, Math.sin(PI * a) + Math.sin(PI * g) * 1.4 + (g >= 1 ? 0.5 * Math.abs(Math.sin(f / 4 + col)) : 0)];
                }}
              />
            </group>
            {swap < 1 ? (
              <group position={[-1.14 - 2.6 * swap, 1.13 * 0.71, 0.45]} rotation={[0, 0.24 + 0.04 * Math.sin(f / 14), 0.3 * swap]} scale={0.71}>
                <BankApp3D on={0.2} p={f < 9 ? bounceShut(f, 9, 7) : 1}>
                  <group scale={0.66}>
                    <Hang3D a="CERRADO" b="HASTA EL LUNES 4" c="A LAS 7:00" swing={swing} />
                  </group>
                </BankApp3D>
              </group>
            ) : null}
            {swap < 1 ? (
              <group position={[1.84 + 3 * swap, 0, -1.45]}>
                <Flag3D kind="it" w={0.58} pole={2.1} left seed={1} />
              </group>
            ) : null}
            {pos > 0 ? (
              <group position={[lerpN(-3.6, -1.08, pos), 0, 0.5]} rotation={[-0.1, 0.26, 0]} scale={0.87 * (1 + 0.05 * kick(f, PAY, 5))}>
                <Pos3D ok={ok} />
              </group>
            ) : null}
          </>
        )}
      </Reflect3D>
      {near > 0 ? (
        <group position={[lerpN(1.6, -0.5, near) + 0.16 * away2, lerpN(0.7, 1.5, near) + 0.02 * Math.sin(f / 6) + 0.05 * away2, lerpN(2.2, 1.1, near)]} rotation={[-0.12, 0.3 - 0.5 * near, -0.1 - 0.14 * near]} scale={0.58}>
          <Card3D />
        </group>
      ) : null}
      {ok
        ? [0, 7, 14].map((d) => {
            const q = lerp(f, PAY + d, PAY + d + 20, 0, 1);
            return q > 0 && q < 1 ? (
              <mesh key={d} position={[-0.86, 1.3, 1.02]} rotation={[0, 0.2, 0]} scale={0.2 + q * 0.9}>
                <ringGeometry args={[0.9, 1, 64]} />
                <meshBasicMaterial color={YES_L} transparent opacity={0.8 * (1 - q)} depthWrite={false} toneMapped={false} />
              </mesh>
            ) : null;
          })
        : null}
      <Ripple at={9} x={-1.1} z={0.5} r={1.9} color={BLUE_L} />
      <Ripple at={PAY} x={-0.9} z={0.6} r={3.2} color={YES_L} />
      <Glow3D color={f < OFFC ? BLUE : ok ? YES : RED} size={6} position={[0.3, 1.2, -2.4]} opacity={0.5} />
    </World3D>
  );
};
const Italia: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(9, 7, 8);
  const b = useShake(PAY, 9, 10);
  const c = projectCam([-0.86, 1.3, 1.02], itCam(PAY));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <UhdPhoto dir={IMG} name="cajero" dur={dur} zoom={[1.24, 1.08]} base={[0, 0]} par={[24, -22]} dim={0.1} tint={f < PAY ? RED : BLUE} />
      {vignette(0.76)}
      <ItWorld />
      {capShade(0.62)}
      <Embers n={20} seed="it" size={0.8} speed={1.2} opacity={0.6} palette={EMB} />
      <Shockwave at={PAY} x={c.x} y={c.y} color={YES_L} max={760} width={24} />
      <Sparks at={PAY} x={c.x} y={c.y} seed="py" n={48} speed={30} colors={["#fff", YES_L, GOLD_L]} />
      <Bar active={3} />
      <Note />
      <GtaFx name="ia02-contador" from={FX1} durationInFrames={Math.max(40, SWAP + 2 - FX1)} style={{ translate: "62px -372px", scale: "1.08", transformOrigin: "80px 590px" }} />
      <Title text="LAS TARJETAS" at={IT.las - 1} size={138} top={222} tone="white" shine={IT.tar + 6} />
      <Title text="SÍ FUNCIONAN" at={IT.si - 2} size={154} top={366} tone="green" shine={IT.fun + 3} />
      {f >= IT.fun + 3 ? (
        <Pill at={IT.fun + 3} size={34} border={YES_L} glow={YES} style={{ position: "absolute", left: 0, right: 0, top: 552 }}>
          Y se puede sacar dinero del cajero
        </Pill>
      ) : null}
      {f < SWAP ? (
        <div style={{ position: "absolute", right: 84, top: 1124, fontFamily: FONT_BODY, fontWeight: 800, fontSize: 27, color: BLUE_XL, textShadow: "0 2px 8px #000", opacity: lerp(f, 12, 20, 0, 1) }}>Cada figura: 100.000 clientes</div>
      ) : null}
      <MidPoll at={IT.las + 2} question="¿TE FÍAS DE LA APP DE TU BANCO?" size={46} color={BLUE} light={BLUE_L} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LA CAUSA — el proveedor culpa a agentes de IA; la caja aguanta: niega robos
// =====================================================================
const OT = { su: W("otra", "su"), pro: W("otra", "proveedor"), cul: W("otra", "culpa"), age: W("otra", "agentes"), ia: W("otra", "ia"), nie: W("otra", "niega"), rob: W("otra", "robos"), end: len("otra", "opinion") };
const BAM = [OT.cul + 2, OT.age + 1, OT.ia]; // embestidas
const NOPE = OT.nie + 1; // salen despedidos
const FX2 = OT.nie - 6; // ficha con el sello «Sin robos» (efecto GTA): golpea 17 fotogramas después
const otCam = (f: number): Cam => orbit(keys(f, [0, OT.age, NOPE, OT.end + 10], [0.2, 0.02, -0.04, -0.16], SINE), keys(f, [0, 12, OT.age, NOPE, NOPE + 5, OT.end + 10], [13.2, 12.1, 11.8, 12.0, 11.5, 11.3]), 1.95, 1112);
const OtWorld: React.FC = () => {
  const f = useCurrentFrame();
  const hit = Math.max(...BAM.map((h) => kick(f, h, 4)));
  const safe = lerp(f, NOPE, NOPE + 5, 0, 1);
  return (
    <World3D {...otCam(f)} warm={WARM} cool={COOL} env={0.7} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.68}>
      <Reflect3D y={0} strength={0.24} size={13} color={FLOOR}>
        {() => (
          <group position={[0.03 * hit * Math.sin(f * 2), 0, 0]} rotation={[0, 0.1 * Math.sin(f / 15), 0.03 * hit * Math.sin(f * 1.7)]} scale={0.78}>
            <SafeLock3D dial={f / 14 + 0.5 * hit} eye={0.6 + 0.6 * safe + 0.3 * hit} eyeColor={safe > 0.5 ? "#2EF08A" : hit > 0.4 ? "#FF5A3C" : "#5FB0FF"} />
          </group>
        )}
      </Reflect3D>
      <Raider d={-1} from={3} hits={[BAM[0], BAM[2]]} seed={3} x={1.42} y={0.5} s={0.62} reach={0.55} out={NOPE} />
      <Raider d={1} from={7} hits={[BAM[1]]} seed={4} x={1.44} y={0.58} s={0.62} reach={0.55} out={NOPE + 1} />
      <Raider d={1} from={12} hits={[BAM[2] + 3]} seed={5} x={1.06} y={1.5} z={0} s={0.42} reach={0.4} out={NOPE + 2} />
      <Raider d={-1} from={14} hits={[BAM[1] + 3]} seed={6} x={1.08} y={1.46} z={0} s={0.42} reach={0.4} out={NOPE + 2} />
      {safe > 0 ? (
        <group position={[0, 0.95, 1.1]} scale={1.02 * (1 + 0.1 * kick(f, NOPE, 5))}>
          <Plate3D on={safe * (1 - 0.55 * lerp(f, NOPE + 8, NOPE + 20, 0, 1))} hit={kick(f, NOPE, 7)} color="#1FD873" light="#C9FFE0" />
        </group>
      ) : null}
      <Ripple at={NOPE} z={0.6} r={3} color={YES_L} />
      <Glow3D color={safe > 0.5 ? YES : RED} size={6} position={[0, 1.2, -2.2]} opacity={0.5} />
    </World3D>
  );
};
const Otra: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(BAM[0], 6, 7);
  const b = useShake(BAM[1], 7, 7);
  const c = useShake(NOPE, 10, 11);
  const d = useShake(FX2 + 17, 7, 8);
  const h = BAM.map((t, i) => projectCam([[-0.72, 0.72, -0.72][i], 0.85, 0.9], otCam(t)));
  const n = projectCam([0, 0.95, 1.1], otCam(NOPE));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x + c.x + d.x}px ${a.y + b.y + c.y + d.y}px` }}>
      <UhdPhoto dir={IMG} name="camara" dur={dur} zoom={[1.08, 1.24]} base={[0, 0]} par={[-24, 24]} dim={0.1} tint={f < NOPE ? RED : BLUE} />
      {vignette(0.74)}
      <OtWorld />
      {capShade(0.62)}
      <Embers n={20} seed="ot" size={0.8} speed={1.2} opacity={0.6} palette={EMB} />
      {h.map((q, i) => (
        <React.Fragment key={i}>
          <Shockwave at={BAM[i]} x={q.x} y={q.y} color={RED_L} max={400} width={18} />
          <Sparks at={BAM[i]} x={q.x} y={q.y} seed={`bm${i}`} n={30} speed={26} colors={["#fff", RED_L, RED]} />
        </React.Fragment>
      ))}
      <Shockwave at={NOPE} x={n.x} y={n.y} color={YES_L} max={900} width={28} />
      <Sparks at={NOPE} x={n.x} y={n.y} seed="np" n={54} speed={34} colors={["#fff", YES_L, YES]} />
      <WhiteFlash at={NOPE} peak={0.16} dur={5} />
      <Bar active={4} />
      <Note />
      <Pill at={-4} size={34} style={{ position: "absolute", left: 0, right: 0, top: 188, opacity: f < FX2 ? 1 : 0 }}>
        CSE · informática de más de 200 bancos
      </Pill>
      <Title text="SU PROVEEDOR CULPA" at={OT.pro - 3} size={112} top={264} out={FX2 - 1} tone="white" shine={OT.cul + 3} />
      <Title text="A AGENTES DE IA" at={OT.age - 3} size={142} top={374} out={FX2 - 1} tone="red" shine={OT.ia + 3} />
      <GtaFx name="ia02-sello" from={FX2} durationInFrames={Math.max(40, OT.end + 14 - FX2)} style={{ translate: "0px -676px", scale: "0.92" }} />
      <MidPoll at={-40} question="¿TE FÍAS DE LA APP DE TU BANCO?" size={46} color={BLUE} light={BLUE_L} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. OPINIÓN — cerrar asusta (la hucha tiembla), pero la campana protege tu dinero
// =====================================================================
const OP = { op: W("opinion", "opinion"), cer: W("opinion", "cerrar"), asu: W("opinion", "asusta"), pero: W("opinion", "pero"), mej: W("opinion", "mejor"), per: W("opinion", "perder"), din: W("opinion", "dinero"), end: len("opinion", "cierre") };
const CLANK = OP.cer + 3; // bajan las persianas de los lados
const BELL = OP.mej + 2; // cae la campana de cristal
const BUMP = OP.per + 3; // los agentes rebotan en el cristal
const opCam = (f: number): Cam => orbit(keys(f, [0, CLANK, BELL, OP.end + 10], [-0.2, -0.03, 0.05, 0.16], SINE), keys(f, [0, 12, CLANK, CLANK + 6, BELL, BELL + 5, OP.end + 10], [13.4, 12.4, 12.2, 11.8, 12.1, 11.6, 11.3]), 1.9, 1204);
const OpWorld: React.FC = () => {
  const f = useCurrentFrame();
  const fear = lerp(f, CLANK - 2, CLANK + 3, 0.15, 1) * (1 - lerp(f, BELL + 1, BELL + 9, 0, 1));
  const joy = lerp(f, BELL + 4, BELL + 12, 0, 1);
  const lift = f < BELL ? 7 * (1 - lerp(f, BELL - 9, BELL, 0, 1, Easing.in(Easing.quad))) : 0.08 * kick(f, BELL, 4) * Math.abs(Math.sin((f - BELL) * 0.9));
  return (
    <World3D {...opCam(f)} warm={WARM} cool={COOL} env={0.7} sunK={1.6} sun={[2.5, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={13} color={FLOOR}>
        {() => (
          <>
            {[-1, 1].map((d, i) => (
              <group key={d} position={[d * 1.42, 1.13 * 0.68, -0.55]} rotation={[0, -d * 0.3, 0]} scale={0.68}>
                <BankApp3D on={1 - 0.7 * lerp(f, CLANK + i * 4 - 2, CLANK + i * 4 + 2, 0, 1)} p={f < CLANK + i * 4 - 5 ? 0.05 : Math.max(0.05, bounceShut(f, CLANK + i * 4))} />
              </group>
            ))}
            <group position={[0, 0.03 * kick(f, CLANK, 4), 0.2]} scale={1.08}>
              <GlassCase3D h={0.3} lift={lift} glass={f < BELL - 9 ? 0 : 1} label="TU DINERO" color={joy > 0.5 ? YES : BLUE} on={0.4 + 0.6 * joy + 0.6 * kick(f, BELL, 7)}>
                <group position={[0, 0.07 * joy * Math.abs(Math.sin(f / 4)), 0]} rotation={[0, 0.08 * Math.sin(f / 13), 0]} scale={0.84}>
                  <Piggy3D t={f} fear={fear} joy={joy} look={[f < CLANK ? 0 : 0.7 * Math.sign(Math.sin(f / 5)) * fear, 0.1]} />
                </group>
              </GlassCase3D>
            </group>
          </>
        )}
      </Reflect3D>
      <Raider d={-1} from={OP.pero - 3} hits={[BUMP]} seed={7} x={1.5} y={1.1} z={0.9} s={0.5} reach={0.5} out={BUMP + 6} />
      <Raider d={1} from={OP.pero} hits={[BUMP + 3]} seed={8} x={1.5} y={1.0} z={0.9} s={0.5} reach={0.5} out={BUMP + 9} />
      <Ripple at={CLANK} x={-1.4} r={1.8} color={RED_L} />
      <Ripple at={BELL} z={0.3} r={2.8} color={YES_L} />
      <Confetti3D at={BUMP + 8} n={34} origin={[0, 1.3, 0.9]} colors={["#FFD66B", "#9CF0BD", "#FFFFFF"]} seed="op" power={0.5} />
      <Glow3D color={joy > 0.4 ? YES : f >= CLANK ? RED : BLUE} size={5.8} position={[0, 1.3, -2]} opacity={0.5} />
    </World3D>
  );
};
const Opinion: React.FC<SceneProps> = ({ dur }) => {
  const a = useShake(CLANK, 8, 9);
  const b = useShake(BELL, 10, 11);
  const z = projectCam([0, 0.6, 1.0], opCam(BELL));
  const k = [-1, 1].map((d) => projectCam([d * 0.86, 1.2, 0.9], opCam(BUMP)));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <UhdPhoto dir={IMG} name="camara" dur={dur} zoom={[1.3, 1.12]} base={[0, 0]} par={[24, -20]} dim={0.14} blur={1} tint={BLUE} />
      {vignette(0.74)}
      <OpWorld />
      {capShade(0.6)}
      <Embers n={22} seed="op" size={0.8} speed={1.3} opacity={0.6} palette={EMB} />
      <Shockwave at={BELL} x={z.x} y={z.y} color={YES_L} max={820} width={26} />
      <Sparks at={BELL} x={z.x} y={z.y} seed="be" n={48} speed={30} colors={["#fff", YES_L, GOLD_L]} />
      {k.map((q, i) => (
        <React.Fragment key={i}>
          <Shockwave at={BUMP + i * 3} x={q.x} y={q.y} color={RED_L} max={320} width={16} />
          <Sparks at={BUMP + i * 3} x={q.x} y={q.y} seed={`bp${i}`} n={26} speed={24} colors={["#fff", RED_L, RED]} />
        </React.Fragment>
      ))}
      <Bar active={5} />
      <Note />
      <Pill at={OP.op - 4} size={42} bg={BLUE} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 190, rotate: "-2deg" }}>
        <svg width={38} height={36} viewBox="0 0 38 36">
          <path d="M 6 3 H 32 a 4 4 0 0 1 4 4 V 22 a 4 4 0 0 1 -4 4 H 18 L 9 34 V 26 H 6 a 4 4 0 0 1 -4 -4 V 7 a 4 4 0 0 1 4 -4 Z" fill="#fff" />
          <path d="M 9 11 H 29 M 9 18 H 23" stroke={BLUE} strokeWidth={3.4} strokeLinecap="round" />
        </svg>
        MI OPINIÓN
      </Pill>
      <Title text="CERRAR ASUSTA" at={OP.cer - 4} size={138} top={278} out={OP.mej - 3} tone="red" shine={OP.asu + 4} />
      <Title text="PERO ES MEJOR" at={OP.mej - 2} size={112} top={276} tone="white" shine={OP.mej + 7} />
      <Title text="QUE PERDER TU DINERO" at={OP.per - 3} size={107} top={388} tone="green" shine={OP.din + 4} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿te fías de la app de tu banco? Con el SÍ sube la persiana; con el NO baja de golpe
// =====================================================================
const CI = { fia: W("cierre", "fias"), app: W("cierre", "app"), ban: W("cierre", "banco"), te: W("cierre", "te", 1), com: W("cierre", "comentarios") };
const TAPS = [CI.ban + 1, CI.ban + 16];
const UP = CI.te + 6; // al final vuelve a subir
const ciCam = (f: number): Cam => orbit(keys(f, [0, 110], [-0.15, 0.13], SINE), keys(f, [0, 16, 110], [13.6, 12.5, 11.9]), 1.75, 956);
const CiWorld: React.FC = () => {
  const f = useCurrentFrame();
  const up1 = lerp(f, TAPS[0], TAPS[0] + 8, 0, 1, Easing.out(Easing.quad));
  const up2 = lerp(f, UP, UP + 12, 0, 1, Easing.inOut(Easing.quad));
  const no = TAPS[1] + 5;
  const p = f < TAPS[1] ? 1 - 0.95 * up1 : Math.max(0.05, bounceShut(f, no)) * (1 - 0.95 * up2);
  const shut = lerp(f, no - 2, no + 2, 0, 1) * (1 - up2);
  const yes = Math.max(up1 * (1 - lerp(f, TAPS[1], no, 0, 1)), up2);
  return (
    <World3D {...ciCam(f)} warm={WARM} cool={COOL} env={0.7} sunK={1.6} sun={[2, 6, 6]} bloom={0.66}>
      <Reflect3D y={0} strength={0.24} size={12} color={FLOOR}>
        {() => (
          <>
            <group position={[0, 1.13 * 0.73, 0.1]} rotation={[0, 0.1 * Math.sin(f / 15), 0]} scale={0.73}>
              <BankApp3D on={0.25 + 0.75 * yes} p={p} />
            </group>
            <group position={[1.18, 0, 0.35]} rotation={[0, -0.3, 0]} scale={0.66}>
              <group position={[0, 0.08 * yes * Math.abs(Math.sin(f / 4)), 0]}>
                <Piggy3D t={f} joy={yes} fear={shut} look={[-0.6, 0.3]} />
              </group>
            </group>
            {[[-1.02, -0.5, 0.52], [-1.5, 0.1, 0.62]].map(([x, z, s], i) => (
              <group key={i} position={[x, 0, z]} rotation={[0, 0.3, 0]} scale={s * (1 + 0.05 * kick(f, TAPS[0] + i * 3, 6))}>
                <Bank3D on={0.15 + 0.85 * yes} />
              </group>
            ))}
          </>
        )}
      </Reflect3D>
      <Confetti3D at={TAPS[0] + 6} n={40} origin={[0, 1.1, 0.5]} colors={["#FFD66B", "#38B6FF", "#FFFFFF", "#9CF0BD"]} seed="ci" power={0.5} />
      <Ripple at={TAPS[0] + 4} r={2.3} color={YES_L} />
      <Ripple at={no} r={2.3} color={RED_L} />
      <Glow3D color={yes > 0.5 ? YES : shut > 0.4 ? RED : BLUE} size={5.4} position={[0, 1, -1.9]} opacity={0.45} />
    </World3D>
  );
};
const Cierre: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bx = [294, 786];
  const tapY = 1036;
  const a = useShake(TAPS[1] + 5, 8, 9);
  const tx = interpolate(f, [TAPS[0] - 9, TAPS[0] - 2, TAPS[0] + 3, TAPS[1] - 3], [bx[0] - 150, bx[0], bx[0], bx[1]], { ...clamp, easing: EASE_MOVE });
  const ty = tapY + 4 + interpolate(f, [TAPS[0] - 9, TAPS[0] - 2], [170, 0], clamp);
  const press = (at: number) => 1 - 0.1 * Math.sin(interpolate(f, [at, at + 7], [0, PI], clamp));
  const B = [
    { t: "SÍ", c: "#1D9C55", l: YES_L },
    { t: "NO", c: "#D9361E", l: "#FF9C7C" },
  ];
  const c = projectCam([0, 0.1, 0.4], ciCam(TAPS[1] + 5));
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG} name="banco" dur={dur} zoom={[1.24, 1.08]} par={[24, -24]} dim={0.12} tint={BLUE} />
      {vignette(0.72)}
      <CiWorld />
      {capShade(0.62)}
      <Embers n={22} seed="ci" size={0.7} speed={0.9} opacity={0.6} palette={EMB} />
      <Shockwave at={TAPS[1] + 5} x={c.x} y={c.y} color={RED_L} max={520} width={20} />
      <Sparks at={TAPS[1] + 5} x={c.x} y={c.y} seed="ci1" n={34} speed={25} colors={["#fff", RED_L, RED]} />
      <Bar active={6} />
      <Note />
      <Title text="¿TE FÍAS DE LA APP" at={-1} size={116} top={196} tone="white" shine={CI.fia + 6} />
      <Title text="DE TU BANCO?" at={CI.app - 2} size={152} top={308} tone="gold" shine={CI.ban + 4} />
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
      {f >= TAPS[0] + 4 ? <Glint at={TAPS[0] + 8} /> : null}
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
        Fuentes: The Record · Security Affairs · ANSA · Sky TG24 · Banco Central Europeo
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada 1080×1920; zona clave y 240-1680)
// =====================================================================
const ThumbWorld: React.FC = () => (
  <World3D {...orbit(-0.05, 10.6, 1.8, 1092, 0)} warm={WARM} cool={COOL} env={0.76} sunK={1.75} sun={[2.5, 6, 6]} bloom={0.66}>
    <Reflect3D y={0} strength={0.26} size={12} color={FLOOR}>
      {() => (
        <>
          <Banks18 on={() => 0.05} />
          <group position={[0, 1.13 * 1.06, 0.3]} rotation={[0, 0.06, 0]} scale={1.06}>
            <BankApp3D on={0.6} p={0.8}>
              <group position={[0, -0.12, 0]} scale={0.72}>
                <Hang3D a="CERRADO" b="SERVICIO ONLINE" swing={0.05} />
              </group>
            </BankApp3D>
          </group>
        </>
      )}
    </Reflect3D>
    {[-1, 1].map((d) => (
      <group key={d} position={[d * 1.1, d < 0 ? 0.62 : 0.78, 1.3]} rotation={[0.1, -d * 0.5, d * 0.16]}>
        <Agent3D t={d < 0 ? 20 : 34} seed={d + 1} color="#FF3A2A" shell="#5A1822" arms={[1.9, 1.9]} look={[0, 0.08]} scale={0.66} />
      </group>
    ))}
    <Glow3D color={RED} size={5.6} position={[-1.1, 1.3, -2]} opacity={0.65} />
    <Glow3D color={BLUE} size={5.6} position={[1.1, 1.4, -2]} opacity={0.6} />
  </World3D>
);
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <UhdPhoto dir={IMG} name="banco" dur={1} zoom={[1.1, 1.1]} par={[0, 0]} dim={0} tint={BLUE} />
    {vignette(0.5)}
    <ThumbWorld />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,8,24,0) 54%, rgba(3,8,24,0.9) 64%, rgba(3,8,24,0.985) 100%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1126, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <MetalText text="18 BANCOS" size={226} top="#FFFFFF" mid="#EAF3FF" bot="#A9BEDF" shineAt={-100} glow="rgba(31,95,240,0.8)" />
      <div style={{ marginTop: 10 }}>
        <MetalText text="SE DESCONECTAN" size={142} top="#FFF1EF" mid="#FF9C93" bot="#F0302B" shineAt={-100} glow={RED} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1560, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1.14, color: "#fff", background: `linear-gradient(180deg, #4C93FF, ${BLUE} 55%, #0647BE)`, padding: "0 32px 5px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${BLUE}88`, whiteSpace: "nowrap" }}>POR MIEDO A ATAQUES CON IA</div>
    </div>
    <AiImageNote top={1712} text="FONDO GENERADO CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "util", firstSeg: "util", C: Util, Enter: starsIn, overlap: TEAR, sfx: null },
  { key: "italia", firstSeg: "italia", C: Italia, Enter: rollIn, overlap: TEAR, sfx: null },
  { key: "otra", firstSeg: "otra", C: Otra, Enter: glitchIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: vaultIn, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: rollUp, overlap: TEAR, sfx: null },
];

const CUTS: [string, string, number][] = [
  ["util", TRANS_SFX.stars, 0.5],
  ["italia", TRANS_SFX.roller, 0.5],
  ["otra", TRANS_SFX.glitch, 0.46],
  ["opinion", TRANS_SFX.vault, 0.5],
  ["cierre", TRANS_SFX.roller, 0.5],
];
export const SfxCues: React.FC = () => {
  const g = (id: string, f: number) => (id === "hook" ? 0 : sceneF(id)) + f;
  const cue = (id: string, f: number, src: string, volume: number) => <Sfx key={`${id}-${f}-${src}`} at={g(id, f)} src={src} volume={volume} />;
  return (
    <>
      {CUTS.map(([id, src, v]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={v} />
      ))}
      {/* cortes: la persiana golpea el suelo; la cámara acorazada cierra */}
      {["italia", "cierre"].map((id) => cue(id, 5, "impact", 0.4))}
      {cue("opinion", 7, "whoosh", 0.32)}
      {cue("util", 2, "whoosh", 0.3)}
      {/* gancho: bancos contados, persiana, cartel y golpes de los agentes */}
      {cue("hook", 0, "boom", 0.34)}
      {[2, 6, 10, 14].map((t) => cue("hook", t, "tick", 0.3))}
      {cue("hook", SHUT - 6, "barrier", 0.42)}
      {cue("hook", SHUT, "impact", 0.52)}
      {cue("hook", SHUT, "lock", 0.4)}
      {cue("hook", SHUT + 6, "collapse", 0.26)}
      {cue("hook", HK.mie - 3, "whoosh", 0.3)}
      {cue("hook", HK.mie + 2, "glitch", 0.3)}
      {HITS.map((t, i) => cue("hook", t, i < 2 ? "impact" : "stamp", 0.36))}
      {/* útil: países que se encienden, España, BCE y billetes */}
      {RED6.map((t) => cue("util", Math.round(t), "blip", 0.26))}
      {cue("util", UT.esp, "ding", 0.42)}
      {cue("util", UT.no - 2, "flutter", 0.3)}
      {cue("util", RS, "pop", 0.34)}
      {cue("util", RS + 5, "stamp", 0.34)}
      {cue("util", GO + 1, "whoosh", 0.34)}
      {cue("util", GO + 6, "crown", 0.32)}
      {DROPS.map((t) => cue("util", t, "print", 0.2))}
      {DROPS.map((t) => cue("util", t + 12, "pop", 0.3))}
      {cue("util", UT.efe, "cash", 0.34)}
      {/* italia: contador, apagón, tarjeta y pago */}
      {[0, 4, 8, 12, 16, 20].map((t) => cue("italia", FX1 + 5 + t, "tick", 0.26))}
      {cue("italia", FX1 + 32, "stamp", 0.3)}
      {cue("italia", OFFC, "whoosh_down", 0.34)}
      {cue("italia", IT.lun, "snap", 0.3)}
      {cue("italia", SWAP, "whoosh", 0.34)}
      {cue("italia", IT.tar - 3, "slash", 0.22)}
      {cue("italia", PAY, "chirp", 0.4)}
      {cue("italia", PAY + 3, "ding", 0.4)}
      {cue("italia", IT.las + 2, "blip", 0.24)}
      {/* la causa: embestidas, escudo y sello */}
      {cue("otra", 5, "roar", 0.16)}
      {BAM.map((t) => cue("otra", t, "impact", 0.36))}
      {cue("otra", NOPE, "magic", 0.34)}
      {cue("otra", NOPE, "boom", 0.34)}
      {cue("otra", FX2 + 17, "stamp", 0.46)}
      {/* opinión: persianas, campana y rebotes */}
      {cue("opinion", OP.op - 3, "pop", 0.28)}
      {cue("opinion", CLANK - 5, "barrier", 0.32)}
      {cue("opinion", CLANK, "impact", 0.36)}
      {cue("opinion", CLANK + 4, "impact", 0.28)}
      {cue("opinion", BELL - 7, "whoosh_down", 0.3)}
      {cue("opinion", BELL, "shimmer", 0.42)}
      {cue("opinion", BELL, "lock", 0.34)}
      {cue("opinion", BUMP, "pop", 0.36)}
      {cue("opinion", BUMP + 3, "pop", 0.3)}
      {cue("opinion", BUMP + 8, "ding", 0.34)}
      {/* cierre */}
      {cue("cierre", CI.app - 2, "stamp", 0.26)}
      {TAPS.map((t) => cue("cierre", t, "pop", 0.42))}
      {cue("cierre", TAPS[0] + 2, "whoosh", 0.3)}
      {cue("cierre", TAPS[0] + 6, "ding", 0.36)}
      {cue("cierre", TAPS[1] + 5, "impact", 0.44)}
      {cue("cierre", CI.te - 2, "impact", 0.28)}
      {cue("cierre", CI.com, "pop", 0.4)}
    </>
  );
};
