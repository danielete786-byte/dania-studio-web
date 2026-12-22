/**
 * HISTORIA: «Nintendo estrena el primer tráiler de la película de Zelda y presenta a Ganondorf» (videojuegos · 22 dic 2026).
 * - Nintendo publicó el tráiler (2:19) en un Direct presentado por Miyamoto, el 22 dic a las 15:00 (España).
 * - Reparto según la página oficial: Zelda, Bo Bragason; Link, Benjamin Evan Ainsworth; Ganondorf, Uli Latukefu (lo nuevo);
 *   Impa, Dichen Lachman; Beedle/Terry, Simon Helberg; rey Rhoam, Sam Neill. Dirige Wes Ball; produce Miyamoto.
 * - Trifuerza (sabiduría, Zelda · valor, Link · poder, Ganondorf): el tema central, según Nintendo.
 * - Guiños que recogen los medios: Gran Árbol Deku, Espada Maestra y luna carmesí.
 * - Estreno en cines de España: 30 de abril de 2027 (Vandal, Cinerama, Akihabara Station, Nintenduo). Tráiler oficial en el
 *   canal de Nintendo España: youtube.com/watch?v=gMMbmPyck5I
 * Fuentes: nintendo.com, Deadline, VGC, Gematsu, Engadget, GamingBolt, Vandal, Cinerama, Nintenduo.
 *
 * Estilo: oro y rosa, mundos 3D a pantalla completa sobre fotos UHD generadas con IA (no son fotogramas de la película).
 * Kit nuevo de cine y fantasía en cine3d.tsx (triángulos de oro, espada, entrada, carrete, palomitas, carta de reparto, ≠).
 * Transiciones: «iris» (tráileres), «portal» tras el cronómetro, «curtain» para el estreno y «pixel» para el cierre.
 * Logo real de Nintendo: el SVG de su propia web (src/data/logos-oficiales.json).
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Petals3D } from "./agents3d";
import { CommentBubble } from "./art";
import { NotEqual3D, Popcorn3D, Reel3D, RoleCard3D, Sword3D, Ticket3D, TRI, TriPiece3D } from "./cine3d";
import { useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, msToF, popSpring, seg, wordF } from "./lib";
import { Clapper3D, Glow3D, V3 } from "./models3d";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { Cam, projectCam, Reflect3D, Text3D, World3D } from "./print3d";
import { BrandLogo3D, Confetti3D, mix3, RingTimer3D } from "./props3d";
import { makeEnter, PORTAL, TRANS_SFX } from "./transitions";

const IMG = "2026-12-22-videojuegos"; // arbol, pedestal, luna
const IMG0 = "2026-12-18-videojuegos"; // reino, cine, ruinas, bosque (archivo: la noticia del Direct)
const PI = Math.PI;

// ---------- colores ----------
const PK = "#FF2E88";
const PK_L = "#FF8FC2";
const GOLD = "#F7B733";
const GOLD_L = "#FFE08A";
const RED = "#FF3B30";
const RED_L = "#FFB0A8";
const BLUE = "#2E8BFF";
const BLUE_L = "#A9D2FF";
const GREEN = "#2ECC71";
const GREEN_L = "#B4F7CF";
const NIGHT = "#0D0610";
const EMB: [string, string, string] = ["#FFF8E0", "#FFD27A", "#FF8A3D"];
const EMB_R: [string, string, string] = ["#FFE3D0", "#FF7A4A", "#E0201A"];

// ---------- tiempos (fotogramas dentro de cada escena) ----------
const st = (id: string) => (id === "hook" ? 0 : seg(id).startMs - 160);
const W = (id: string, q: string, n = 0) => wordF(id, q, st(id), n);
const len = (a: string, b: string) => msToF(st(b)) - msToF(st(a));

const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={7} label="VIDEOJUEGOS" date="22 DIC" />;

// ---------- transiciones ----------
const openIris = makeEnter("iris", 1, GOLD, GOLD_L, -3);
const irisIn = makeEnter("iris", 1, PK, PK_L);
const portalIn = makeEnter("portal", 1, GOLD, GOLD_L);
const irisBack = makeEnter("iris", -1, GREEN, GREEN_L);
const curtainIn = makeEnter("curtain", 1, "#8E0F2C", GOLD_L);
const irisPink = makeEnter("iris", -1, PK, PK_L);
const pixelIn = makeEnter("pixel", 1, PK, PK_L);

// ---------- cámara ----------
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
/** Cámara de frente: 1 unidad ≈ 262 px y el punto (0, 0, 0) en el centro de la pantalla; `sway` la mece. */
const FD = 12;
const front = (f: number, sway = 0.5): Cam => ({ cam: [Math.sin(f / 38) * sway, Math.sin(f / 51) * sway * 0.4, FD], look: [0, 0, 0], fov: 34 });
const PX = 1920 / (2 * FD * Math.tan((17 * PI) / 180)); // px por unidad en z = 0
const Y = (px: number) => (960 - px) / PX; // altura (unidades) de una línea de la pantalla
/** Interpolación suave por tramos. */
const keys = (f: number, xs: number[], ys: number[], easing = Easing.bezier(0.45, 0, 0.3, 1)) => {
  const x = [...xs]; // si dos palabras caen muy juntas, separa los tramos para que siempre crezcan
  for (let i = 1; i < x.length; i++) x[i] = Math.max(x[i], x[i - 1] + 1);
  return interpolate(f, x, ys, { ...clamp, easing });
};
const out3 = Easing.out(Easing.cubic);

// ---------- piezas 2D ----------
const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(24,6,18,0.9)",
  border = PK_L,
  size = 38,
  glow = PK,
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
type Tone = "pink" | "gold" | "red" | "white" | "blue" | "green";
const TONES: Record<Tone, [string, string, string, string]> = {
  pink: ["#FFF5FA", PK_L, PK, PK],
  gold: ["#FFFBEA", GOLD_L, "#E08A1E", GOLD],
  red: ["#FFF1EC", "#FF8F7A", "#E0201A", RED],
  white: ["#FFFFFF", "#FFEFF6", "#F4A9C8", "rgba(255,46,136,0.8)"],
  blue: ["#F4FBFF", BLUE_L, BLUE, BLUE],
  green: ["#F2FFF7", GREEN_L, "#1FA85B", GREEN],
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
    <path d="M 40 20 a 13 13 0 0 1 26 0 V 74 l 6 -1 a 12 12 0 0 1 14 9 l 5 0 a 12 12 0 0 1 13 9 l 4 0 a 12 12 0 0 1 12 13 l -2 26 a 34 34 0 0 1 -34 32 H 68 a 34 34 0 0 1 -28 -15 L 14 108 a 12 12 0 0 1 18 -16 l 8 8 Z" fill="#fff" stroke="#2a0a1c" strokeWidth={7} strokeLinejoin="round" />
  </svg>
);
const Note: React.FC<{ top?: number }> = ({ top = 160 }) => <AiImageNote top={top} align="right" text="FONDO GENERADO CON IA" />;
const vignette = (k = 0.7) => <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(13,4,12,${k}) 0%, rgba(13,4,12,0) 26%, rgba(13,4,12,0) 60%, rgba(13,4,12,${k * 1.1}) 78%, rgba(13,4,12,${k * 1.15}) 100%)` }} />;
/** Sombra desde los subtítulos (y 1290) hasta abajo: se pone encima del mundo 3D para apagar los reflejos del suelo. */
const capShade = (k = 0.5) => <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(10,3,9,0) 62.5%, rgba(10,3,9,${k}) 68%, rgba(10,3,9,${k}) 78%, rgba(10,3,9,${k * 1.2}) 100%)` }} />;
/** Cinta de texto con fondo (dato corto). */
const Tag: React.FC<{ at: number; top: number; children: React.ReactNode; bg?: string; color?: string; size?: number; rot?: number }> = ({ at, top, children, bg = `linear-gradient(180deg, ${GOLD_L}, ${GOLD})`, color = "#2a0a1c", size = 60, rot = -2 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>
    <Slam at={at} from={2.2} dur={5} rotate={-6}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT_HEAD, fontSize: size, lineHeight: 1.16, color, background: bg, padding: "0 30px 4px", borderRadius: 14, rotate: `${rot}deg`, boxShadow: `0 10px 0 ${C.ink}, 0 0 46px rgba(0,0,0,0.5)`, whiteSpace: "nowrap" }}>{children}</div>
    </Slam>
  </div>
);

// ---------- piezas 3D de la historia ----------
/** Placa roja con el logo real de Nintendo en relieve. */
const NintendoPlate: React.FC<{ w?: number }> = ({ w = 2 }) => {
  const g = useMemo(() => {
    const r = 0.36;
    const s = new THREE.Shape();
    s.absarc(1.0 - r + 0.12, 0, r, -PI / 2, PI / 2, false);
    s.absarc(-1.0 + r - 0.12, 0, r, PI / 2, (3 * PI) / 2, false);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4, curveSegments: 32 }).translate(0, 0, -0.05);
  }, []);
  const red = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#B8000E", roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.2, emissive: "#E60012", emissiveIntensity: 0.1, envMapIntensity: 0.3 }), []);
  return (
    <group scale={w / 2.24}>
      <mesh geometry={g} material={red} />
      <group position={[0, 0, 0.11]}>
        <BrandLogo3D slug="nintendo" size={1.86} depth={0.05} color="#ACACB2" metal={0} rough={0.9} />
      </group>
    </group>
  );
};
type TriState = { at?: V3; color?: string; tint?: number; glow?: number; scale?: number; rot?: V3 };
/** Los tres triángulos de oro; cada pieza se puede mover, teñir e iluminar por separado. */
const Triad: React.FC<{ sab?: TriState; val?: TriState; pod?: TriState }> = ({ sab = {}, val = {}, pod = {} }) => (
  <>
    {([["sab", sab], ["val", val], ["pod", pod]] as const).map(([k, s]) => {
      const p = TRI[k];
      const d = s.at ?? [0, 0, 0];
      return (
        <group key={k} position={[p[0] + d[0], p[1] + d[1], p[2] + d[2]]} rotation={s.rot ?? [0, 0, 0]} scale={s.scale ?? 1}>
          <TriPiece3D color={s.color} tint={s.tint} glow={s.glow} />
        </group>
      );
    })}
  </>
);

// =====================================================================
// 1. GANCHO — los tres triángulos encajan sobre el reino; en «Ganondorf», luna roja y la carta de reparto que se gira
// =====================================================================
const HK = { est: W("hook", "estrena"), pri: W("hook", "primer"), tra: W("hook", "trailer"), pel: W("hook", "pelicula"), zel: W("hook", "zelda"), gan: W("hook", "ganondorf"), tie: W("hook", "ya"), cara: W("hook", "cara") };
const H_LOCK = 6;
const H_SW = HK.gan - 5; // cambio a la parte oscura
const HookWorld: React.FC = () => {
  const f = useCurrentFrame();
  const fly = 1 - interpolate(f, [-6, H_LOCK], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const flash = f >= H_LOCK ? Math.exp(-(f - H_LOCK) / 7) : 0;
  const zoom = f >= HK.zel ? 0.1 * Math.exp(-(f - HK.zel) / 6) : 0;
  const dark = f >= H_SW;
  const gone = interpolate(f, [H_SW - 5, H_SW + 1], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const rise = popSpring(f, 30, H_SW + 1);
  const flip = interpolate(f, [HK.tie - 1, HK.tie + 9], [0, 1], { ...clamp, easing: Easing.bezier(0.5, 0, 0.2, 1.15) });
  const logo = popSpring(f, 30, -3);
  const spin = Math.sin(f / 17) * 0.34;
  return (
    <World3D {...front(f)} warm={dark ? "#FF5A3A" : "#FFC06A"} cool={dark ? "#C01038" : PK_L} env={dark ? 0.7 : 1} exposure={1} sunK={1.7} sun={[2.5, 5, 8]} bloom={0.85}>
      {!dark || gone < 1 ? (
        <>
          <group position={[0, Y(486) + gone * 2.4, 0.2]} rotation={[0.05, (1 - Math.min(1, logo)) * -2.4 + Math.sin(f / 21) * 0.2, 0]} scale={Math.max(0.001, logo)}>
            <NintendoPlate w={1.75} />
          </group>
          <group position={[0, Y(830), gone * 4]} rotation={[0, spin, 0]} scale={0.84 * (1 + zoom + 0.12 * flash) * (1 + gone * 0.7)}>
            <Triad
              sab={{ at: [-2.6 * fly - gone * 3, -2.2 * fly - gone * 2, 3 * fly], rot: [fly * 2, fly * 3, fly * 2], glow: 0.22 + 1.6 * flash }}
              val={{ at: [2.6 * fly + gone * 3, -2.2 * fly - gone * 2, 3 * fly], rot: [fly * 2, -fly * 3, -fly * 2], glow: 0.22 + 1.6 * flash }}
              pod={{ at: [0, 2.9 * fly + gone * 3, 3 * fly], rot: [-fly * 3, fly * 2, 0], glow: 0.22 + 1.6 * flash }}
            />
          </group>
          <Glow3D color={GOLD} size={7.4} position={[0, Y(780), -1.4]} opacity={(0.42 + 0.5 * flash) * (1 - gone)} />
        </>
      ) : null}
      {f >= H_SW ? (
        <>
          <group position={[0, Y(752) - (1 - Math.min(1, rise)) * 4, 0]} rotation={[0.03, (1 - Math.min(1.04, rise)) * 1.6 + Math.sin(f / 13) * 0.14, 0]} scale={0.98 + 0.06 * Math.sin(interpolate(f, [HK.tie - 1, HK.tie + 9], [0, PI], clamp))}>
            <RoleCard3D role="GANONDORF" name={["ULI", "LATUKEFU"]} note="LO INTERPRETA" flip={flip} eyes={0.55 + 0.45 * Math.sin(f / 4)} />
          </group>
          <Glow3D color={RED} size={8} position={[0, Y(740), -1.6]} opacity={0.55 * Math.min(1, rise)} />
          <Confetti3D at={HK.cara} n={40} origin={[0, Y(1000), 1]} colors={[GOLD, GOLD_L, RED, PK_L]} />
        </>
      ) : null}
    </World3D>
  );
};
/** Etiqueta y primer titular: se pintan también encima del diafragma para que el fotograma 0 ya tenga texto. */
const HookTop: React.FC = () => (
  <>
    <HookBadge label="ÚLTIMA HORA" date="22 DIC 2026" />
    <Title text="PRIMER TRÁILER" at={-8} size={158} top={232} out={H_SW - 3} tone="white" shine={4} />
  </>
);
const HookBody: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(H_LOCK, 9, 16);
  const b = useShake(HK.zel + 3, 9, 16);
  const c = useShake(HK.gan + 2, 9, 14);
  const dark = f >= H_SW;
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x + c.x}px ${a.y + b.y + c.y}px` }}>
      {!dark ? <UhdPhoto dir={IMG0} name="reino" dur={H_SW} zoom={[1.08, 1.26]} par={[-26, 30]} dim={0.14} tint={GOLD} /> : null}
      {dark ? (
        <AbsoluteFill style={{ filter: "saturate(1.15)" }}>
          <UhdPhoto dir={IMG} name="luna" dur={dur} zoom={[1.16, 1.3]} par={[24, -26]} dim={0.24} tint={RED} />
        </AbsoluteFill>
      ) : null}
      {vignette(0.72)}
      <SpeedLines cx={540} cy={800} opacity={dark ? 0.28 : 0.5} />
      <HookWorld />
      {capShade(0.6)}
      <Embers n={34} seed="hk" size={0.9} speed={1.6} palette={dark ? EMB_R : EMB} />
      <Shockwave at={H_LOCK} x={540} y={806} color={GOLD_L} max={760} width={30} />
      <Sparks at={H_LOCK} x={540} y={806} seed="hk1" n={36} speed={30} colors={["#fff", GOLD_L, GOLD]} />
      <Note top={186} />
      {/* parte 1: el tráiler */}
      <HookTop />
      <div style={{ position: "absolute", left: 0, right: 0, top: 958, opacity: f < H_SW ? 1 : 0 }}>
        <Pill at={HK.pel - 2} size={44} border={GOLD_L} glow={GOLD}>
          🎬 LA PELÍCULA DE
        </Pill>
      </div>
      <Title text="ZELDA" at={HK.zel - 2} size={228} top={1018} out={H_SW - 3} tone="gold" />
      <Shockwave at={HK.zel + 3} x={540} y={1130} color={PK_L} max={820} width={30} />
      <Sparks at={HK.zel + 3} x={540} y={1130} seed="hk2" n={30} speed={28} colors={["#fff", GOLD_L, PK_L]} />
      {/* parte 2: Ganondorf */}
      <Title text="GANONDORF" at={HK.gan - 2} size={190} top={222} tone="red" />
      <Shockwave at={HK.gan + 3} x={540} y={740} color={RED_L} max={820} width={30} />
      <Tag at={HK.cara - 2} top={1140} size={84}>
        ¡YA TIENE CARA!
      </Tag>
      <Sparks at={HK.cara + 3} x={540} y={1190} seed="hk3" n={30} speed={26} colors={["#fff", GOLD_L, RED]} />
      <WhiteFlash at={H_LOCK} peak={0.45} dur={6} />
      <WhiteFlash at={H_SW} peak={0.6} dur={6} />
      <Glint at={HK.zel + 4} color="rgba(255,225,160,0.3)" />
    </AbsoluteFill>
  );
};
const Hook: React.FC<SceneProps> = (p) => {
  const f = useCurrentFrame();
  const Open = openIris;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, ${GOLD} 0%, #6a2a10 30%, ${NIGHT} 70%)` }}>
      <Open>
        <HookBody {...p} />
      </Open>
      {f < H_LOCK ? <HookTop /> : null}
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — cronómetro de neón; alrededor orbitan las piezas de las que va el vídeo
// =====================================================================
const LM = { menos: W("lema", "menos"), min: W("lema", "minuto"), dur: len("lema", "trifuerza") };
const RS = PORTAL.r; // 1 unidad = radio del aro
const LCAM_D = 1920 / (2 * RS * Math.tan((17 * PI) / 180));
const LCAM: Cam = { cam: [0, 0, LCAM_D], look: [0, 0, 0], fov: 34 };
const LYC = (960 - PORTAL.y) / RS;
const LemaWorld: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [-4, LM.dur - 4], [0, 1], { ...clamp, easing: Easing.bezier(0.4, 0, 0.5, 1) });
  const pale = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#FFE4F0", roughness: 0.5, clearcoat: 0.2, envMapIntensity: 0.5 }), []);
  const pink = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#FF4F9C", roughness: 0.28, clearcoat: 1, emissive: "#E0106A", emissiveIntensity: 0.55 }), []);
  const items: React.ReactNode[] = [
    <group key="t" scale={0.36} rotation={[0, Math.sin(f / 9) * 0.6, 0]}>
      <Triad />
    </group>,
    <group key="k" scale={0.3} rotation={[0.1, Math.sin(f / 8) * 0.5, -0.2]}>
      <Ticket3D top="CINE" big="ZELDA" bottom="2027" stub="1" />
    </group>,
    <group key="s" position={[0, -0.36, 0]} scale={0.27} rotation={[0, f / 14, 0.35]}>
      <Sword3D glow={0.4} />
    </group>,
    <group key="r" scale={0.27} rotation={[0, 0.45, 0]}>
      <Reel3D rot={f / 9} />
    </group>,
    <group key="p" position={[0, -0.28, 0]} scale={0.37} rotation={[0.16, f / 24, 0]}>
      <Popcorn3D t={f} pops={[LM.menos]} />
    </group>,
  ];
  const pulse = 1 + 0.06 * Math.exp(-Math.max(0, f - LM.menos) / 5) * (f >= LM.menos ? 1 : 0);
  return (
    <World3D {...LCAM} warm="#FFC06A" cool={PK_L} env={0.75} sunK={1.3} bloom={0.8}>
      <group position={[0, LYC, 0]} scale={pulse}>
        <RingTimer3D p={p} r={1} color={PK} light={PK_L} />
        <Text3D text="<1" at={-2} stagger={2} mode="flip" material={pink} size={0.7} depth={0.18} bevel={0.024} position={[0, 0.17, 0.05]} rotation={[0, Math.sin(f / 15) * 0.22, 0]} />
        <Text3D text="MIN" at={2} stagger={1} mode="rise" material={pale} size={0.27} depth={0.06} bevel={0.01} position={[0, -0.38, 0.05]} rotation={[0, Math.sin(f / 15) * 0.14, 0]} />
        {items.map((it, i) => {
          const a = f / 21 + (i / items.length) * PI * 2 + 0.5;
          const s = popSpring(f, 30, 1 + i * 2);
          return (
            <group key={i} position={[Math.cos(a) * 1.6, -0.08 - Math.sin(a) * 0.86, Math.sin(a) * 1.7]} scale={Math.max(0.001, s) * 0.92}>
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
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 60% at 50% ${PORTAL.y}px, #8a1f55 0%, #3a0c2b 52%, #0d0410 100%)` }}>
      <SpeedLines cx={PORTAL.x} cy={PORTAL.y} opacity={0.75} />
      <Embers n={30} seed="lm" size={0.9} speed={2.4} palette={EMB} />
      <LemaWorld />
      <Shockwave at={LM.menos} x={PORTAL.x} y={PORTAL.y} color={PK_L} max={760} width={26} />
      <Sparks at={LM.menos} x={540} y={1150} seed="lm2" n={30} speed={26} colors={["#fff", PK_L, GOLD]} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1004, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1.1, color: "#fff", textShadow: `0 5px 0 ${C.ink}`, scale: String(popSpring(f, 30, 1)) }}>TE LO CUENTO EN</div>
        <Slam at={LM.menos - 3} from={2.2} dur={6}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 116, lineHeight: 1.16, color: "#2a0a1c", background: `linear-gradient(180deg, #FFE6F1, ${PK_L} 55%, #FF5FA5)`, padding: "0 34px 6px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${PK}`, whiteSpace: "nowrap" }}>MENOS DE 1 MINUTO</div>
        </Slam>
      </div>
      <WhiteFlash at={dur - 1} peak={0.25} dur={5} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. LA TRIFUERZA — gira entera («todo gira…»), se separa en sus tres virtudes y vuelve a encajar
// =====================================================================
const TR = { gira: W("trifuerza", "gira"), tri: W("trifuerza", "trifuerza"), sab: W("trifuerza", "sabiduria"), val: W("trifuerza", "valor"), pod: W("trifuerza", "poder"), gan: W("trifuerza", "ganondorf"), dur: len("trifuerza", "guinos") };
const T_ON = [TR.sab - 2, TR.val - 2, TR.pod - 2];
const T_LOCK = TR.gan + 14;
const trCam = (f: number): Cam => {
  const a = keys(f, [0, T_ON[0], T_ON[1], T_ON[2], T_LOCK, TR.dur], [0.1, 0.24, -0.2, 0.06, 0, -0.08], Easing.inOut(Easing.sin));
  const d = keys(f, [0, T_ON[0], T_ON[2], T_LOCK], [10.6, 10.2, 9.9, 10.4], Easing.inOut(Easing.sin));
  return orbit(a, d, 1.5, 1130);
};
const T_C: V3 = [0, 1.08, 0]; // centro del conjunto
const T_S = 0.86;
const VIR = [
  { k: "sab", c: BLUE, l: BLUE_L, t: "SABIDURÍA", tone: "blue" as Tone, who: "ZELDA", actor: "Bo Bragason" },
  { k: "val", c: GREEN, l: GREEN_L, t: "VALOR", tone: "green" as Tone, who: "LINK", actor: "Benjamin Evan Ainsworth" },
  { k: "pod", c: RED, l: RED_L, t: "PODER", tone: "red" as Tone, who: "GANONDORF", actor: "Uli Latukefu" },
];
const TrWorld: React.FC = () => {
  const f = useCurrentFrame();
  // «todo gira»: una vuelta entera con frenada
  const turn = interpolate(f, [TR.gira - 4, TR.tri + 6], [-PI * 2, 0], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const apart = keys(f, [T_ON[0] - 4, T_ON[0] + 5, T_LOCK - 6, T_LOCK], [0, 1, 1, 0], Easing.inOut(Easing.cubic));
  const lock = f >= T_LOCK ? Math.exp(-(f - T_LOCK) / 7) : 0;
  const first = f >= TR.tri ? Math.exp(-(f - TR.tri) / 8) : 0;
  const act = (i: number) => {
    const a = T_ON[i];
    const b = i < 2 ? T_ON[i + 1] : T_LOCK - 6;
    return keys(f, [a - 1, a + 5, b - 2, b + 5], [0, 1, 1, 0], Easing.inOut(Easing.cubic));
  };
  const s = (i: number): TriState => {
    const v = VIR[i];
    const q = TRI[v.k as "sab"];
    const n = Math.hypot(q[0], q[1]);
    const k = act(i);
    const lit = f >= T_ON[i] ? 1 : 0;
    const tint = keys(f, [T_ON[i], T_ON[i] + 6], [0, 0.94]) * lit;
    return {
      at: [(q[0] / n) * 0.2 * apart, (q[1] / n) * 0.2 * apart + Math.sin(f / 9 + i * 2) * 0.03 * apart, k * 1.15],
      color: v.c,
      tint,
      glow: 0.2 - 0.08 * tint + 0.3 * k + 0.9 * lock + 0.9 * first,
      rot: [0, k * Math.sin((f - T_ON[i]) / 7) * 0.35, 0],
      scale: 1 + 0.1 * k,
    };
  };
  const on = f >= T_ON[2] ? 2 : f >= T_ON[1] ? 1 : f >= T_ON[0] ? 0 : -1;
  return (
    <World3D {...trCam(f)} warm="#FFC06A" cool={on >= 0 ? VIR[on].l : PK_L} env={0.9} sunK={1.6} sun={[2.5, 6, 7]} bloom={0.9}>
      <Reflect3D y={0} strength={0.2} size={15} color="#0b0408">
        {() => (
          <group position={T_C} rotation={[0, turn + Math.sin(f / 24) * 0.12, 0]} scale={T_S * (1 + 0.1 * first + 0.08 * lock)}>
            <Triad sab={s(0)} val={s(1)} pod={s(2)} />
          </group>
        )}
      </Reflect3D>
      <Glow3D color={GOLD} size={7.6} position={[0, 1.2, -1.6]} opacity={0.4 + 0.4 * (first + lock)} />
      {on >= 0 ? <Glow3D color={VIR[on].c} size={3.6} position={mix3(T_C, [TRI[VIR[on].k as "sab"][0] * 1.2, T_C[1] + TRI[VIR[on].k as "sab"][1] * 1.2, 1], 1)} opacity={0.6 * act(on)} /> : null}
    </World3D>
  );
};
const Trifuerza: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const bye = interpolate(f, [T_ON[0] - 7, T_ON[0] - 1], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) }); // el sello se va antes de «sabiduría»
  const a = useShake(TR.tri + 1, 8, 12);
  const b = useShake(T_LOCK, 8, 12);
  const cam = trCam(T_LOCK);
  const ctr = projectCam(T_C, cam);
  const pos = VIR.map((v, i) => {
    const q = TRI[v.k as "sab"];
    return projectCam([T_C[0] + q[0] * T_S * 1.2, T_C[1] + q[1] * T_S * 1.2, 1.2], trCam(T_ON[i] + 3));
  });
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      <UhdPhoto dir={IMG0} name="ruinas" dur={dur} zoom={[1.1, 1.26]} par={[-24, 26]} dim={0.42} blur={3} tint={GOLD} />
      {vignette(0.7)}
      <TrWorld />
      {capShade(0.6)}
      <Embers n={28} seed="tr" size={0.8} speed={1.2} palette={EMB} />
      <Bar active={2} />
      <Note />
      <Title text="TODO GIRA EN TORNO A" at={2} size={84} top={214} out={T_ON[0] - 4} tone="white" />
      <Title text="LA TRIFUERZA" at={TR.tri - 2} size={164} top={300} out={T_ON[0] - 4} tone="gold" />
      <Shockwave at={TR.tri + 2} x={ctr.x} y={ctr.y} color={GOLD_L} max={760} width={28} />
      <Sparks at={TR.tri + 2} x={ctr.x} y={ctr.y} seed="tr1" n={30} speed={26} colors={["#fff", GOLD_L, GOLD]} />
      {VIR.map((v, i) => (
        <React.Fragment key={v.k}>
          <Title text={v.t} at={T_ON[i]} size={176} top={222} out={i < 2 ? T_ON[i + 1] - 4 : 1e6} tone={v.tone} />
          <Shockwave at={T_ON[i] + 3} x={pos[i].x} y={pos[i].y} color={v.l} max={520} width={22} />
          <Sparks at={T_ON[i] + 3} x={pos[i].x} y={pos[i].y} seed={`tv${i}`} n={22} speed={22} colors={["#fff", v.l, v.c]} />
        </React.Fragment>
      ))}
      {/* quién es quién: se van sumando */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1036, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
        {VIR.map((v, i) => (
          <Pill key={v.k} at={T_ON[i] + 5} size={40} border={v.l} glow={v.c}>
            <svg width={34} height={30} viewBox="0 0 34 30">
              <path d="M 17 2 L 32 28 H 2 Z" fill={v.c} stroke="#fff" strokeWidth={2.4} strokeLinejoin="round" />
            </svg>
            {v.who} <span style={{ color: v.l, fontWeight: 800 }}>· {v.actor}</span>
          </Pill>
        ))}
      </div>
      {/* sello gta-fx traducido: «Confirmado · Fuente: Nintendo · 22 dic. 2026» */}
      <GtaFx name="vj22-sello" from={2} durationInFrames={Math.min(70, Math.max(40, T_ON[0] - 2))} style={{ translate: `36px ${-118 + 120 * bye}px`, scale: "0.86", transformOrigin: "504px 1370px", opacity: 1 - bye }} />
      <Shockwave at={T_LOCK} x={ctr.x} y={ctr.y} color={GOLD_L} max={820} width={30} />
      <WhiteFlash at={T_LOCK} peak={0.3} dur={6} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. GUIÑOS — el Árbol Deku, la Espada Maestra (3D, se clava en el altar de la foto) y la luna carmesí
// =====================================================================
const GU = { gui: W("guinos", "guinos"), arb: W("guinos", "el") + 3, esp: W("guinos", "espada"), mae: W("guinos", "maestra"), lun: W("guinos", "luna"), car: W("guinos", "carmesi"), dur: len("guinos", "util") };
const G2 = GU.esp - 4;
const G3 = GU.lun - 4;
const G_HIT = GU.mae; // la espada se clava
const ALTAR = { x: 550, y: 830 }; // punto del altar de la foto (ya ampliada y bajada) donde se clava la espada
const ALT_TOP = 960 - 960 * 1.06 + 256; // borde superior de la foto; por encima, el bosque sigue en espejo
/** La foto nueva se abre como el diafragma de una cámara. */
const Aperture: React.FC<{ at: number; until?: number; color: string; children: React.ReactNode }> = ({ at, until = 1e6, color, children }) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  const r = interpolate(f, [at, at + 7], [40, 1150], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <>
      <AbsoluteFill style={{ clipPath: f < at + 7 ? `circle(${r}px at 540px 780px)` : undefined }}>{children}</AbsoluteFill>
      {f < at + 7 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <circle cx={540} cy={780} r={r} fill="none" stroke={color} strokeWidth={34} opacity={0.85} />
          <circle cx={540} cy={780} r={r} fill="none" stroke="#fff" strokeWidth={8} />
        </svg>
      ) : null}
    </>
  );
};
/** Hojas que caen y luciérnagas sobre la foto del árbol. */
const GuWorld: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <World3D {...front(f, 0.4)} warm="#C8FFB0" cool={GREEN_L} env={0.8} sunK={1.4} bloom={1}>
      <group position={[0, Y(1250), 0.6]}>
        <Petals3D t={f} n={54} box={[5, 5.4, 4]} seed="hj" colors={["#8BE36A", "#CFF7A0", "#FFD27A", "#F3A6C8"]} />
      </group>
      {Array.from({ length: 9 }, (_, i) => {
        const a = f / (16 + i * 2) + i * 1.7;
        return <Glow3D key={i} color={i % 3 ? "#D8FF9A" : "#FFD9F0"} size={0.36 + 0.16 * Math.sin(f / 5 + i)} position={[Math.cos(a) * (0.7 + i * 0.13), Y(760) + Math.sin(a * 1.3) * (0.6 + i * 0.12), 1 + Math.sin(a) * 1.2]} opacity={0.95} />;
      })}
    </World3D>
  );
};
/** La espada 3D cae y se hunde en el altar de la foto (la punta se recorta en la línea de la piedra); foto y espada se acercan juntas. */
const Espada: React.FC = () => {
  const f = useCurrentFrame();
  const y = interpolate(f, [G2 - 1, G_HIT], [4.4, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
  const hit = f >= G_HIT ? Math.exp(-(f - G_HIT) / 8) : 0;
  const { x: ax, y: ay } = ALTAR;
  const foto = (
    <AbsoluteFill style={{ translate: "0 256px", scale: "1.06" }}>
      <UhdPhoto dir={IMG} name="pedestal" dur={1} zoom={[1, 1]} par={[0, 0]} dim={-1.25} tint={BLUE} />
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ scale: String(keys(f, [G2, G3 + 8], [1, 1.1], Easing.inOut(Easing.sin))), transformOrigin: `${ax}px ${ay}px` }}>
      <AbsoluteFill style={{ transform: `translateY(${2 * ALT_TOP}px) scaleY(-1)`, transformOrigin: "0 0" }}>{foto}</AbsoluteFill>
      {foto}
      {/* rayo de luz sobre el altar */}
      <AbsoluteFill style={{ background: `linear-gradient(90deg, transparent ${ax - 190}px, rgba(255,240,200,${0.16 + 0.4 * hit}) ${ax - 60}px, rgba(255,250,230,${0.3 + 0.5 * hit}) ${ax}px, rgba(255,240,200,${0.16 + 0.4 * hit}) ${ax + 60}px, transparent ${ax + 190}px)`, maskImage: `linear-gradient(180deg, #000, #000 ${ay - 60}px, transparent ${ay + 20}px)`, WebkitMaskImage: `linear-gradient(180deg, #000, #000 ${ay - 60}px, transparent ${ay + 20}px)`, mixBlendMode: "screen" }} />
      {/* sombra y brillo de contacto en la piedra */}
      <div style={{ position: "absolute", left: ax - 210, top: ay - 34, width: 420, height: 72, borderRadius: "50%", background: `radial-gradient(ellipse, rgba(120,200,255,${0.25 + 0.7 * hit}) 0%, rgba(80,160,255,${0.12 + 0.4 * hit}) 40%, transparent 70%)`, mixBlendMode: "screen", opacity: f >= G_HIT ? 1 : 0 }} />
      <AbsoluteFill style={{ clipPath: `inset(0px 0px ${1920 - ay}px 0px)` }}>
        <World3D {...front(0, 0)} warm="#FFE2A0" cool={BLUE_L} env={1.05} sunK={1.9} sun={[1.5, 6, 5]} bloom={0.9}>
          <group position={[(ax - 540) / PX, Y(ay) - 0.4 + y, 0]} rotation={[0, 0.3 + (f - G_HIT) * 0.011, 0.07 * hit * Math.sin((f - G_HIT) * 1.7)]} scale={0.66}>
            <Sword3D glow={0.2 + 0.75 * hit + 0.08 * Math.sin(f / 6)} />
          </group>
          <Glow3D color={BLUE} size={4.4} position={[(ax - 540) / PX, Y(ay) + 0.9, -0.8]} opacity={(0.32 + 0.5 * hit) * (f >= G_HIT - 4 ? 1 : 0)} />
        </World3D>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: ax - 74, top: ay - 9, width: 148, height: 22, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,14,6,0.85) 0%, rgba(10,14,6,0.5) 45%, transparent 72%)", opacity: f >= G_HIT ? 1 : 0 }} />
    </AbsoluteFill>
  );
};
/** La luna, bajada para que asome bajo el titular; el cielo sigue por arriba en espejo. */
const SKY = "linear-gradient(90deg, #201E26 0%, #2D2A33 16%, #27272F 45%, #27292F 75%, #1B1D25 100%)";
const Luna: React.FC<{ dur: number }> = ({ dur }) => {
  const foto = (
    <AbsoluteFill style={{ translate: "0 230px" }}>
      <UhdPhoto dir={IMG} name="luna" dur={dur} zoom={[1.01, 1.17]} par={[-26, 30]} pan={[0, 130]} dim={-1.25} tint={RED} />
    </AbsoluteFill>
  );
  return (
    <>
      {/* la foto baja 230 px; arriba, noche lisa del color del cielo (en espejo saldría una segunda luna) */}
      <AbsoluteFill style={{ background: SKY }} />
      <AbsoluteFill style={{ maskImage: "linear-gradient(180deg, transparent 0 176px, #000 268px)", WebkitMaskImage: "linear-gradient(180deg, transparent 0 176px, #000 268px)" }}>{foto}</AbsoluteFill>
    </>
  );
};
const Guinos: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(G_HIT, 9, 18);
  const b = useShake(GU.car, 9, 14);
  const n = f >= G3 ? 3 : f >= G2 ? 2 : f >= GU.arb - 3 ? 1 : 0;
  const tip = ALTAR;
  const cols = [GREEN, BLUE, RED];
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x + b.x}px ${a.y + b.y}px` }}>
      {f < G2 + 8 ? <UhdPhoto dir={IMG} name="arbol" dur={G2 + 6} zoom={[1.08, 1.3]} par={[-28, 32]} dim={0.08} tint={GREEN} /> : null}
      <Aperture at={G2} color={BLUE_L} until={G3 + 7}>
        <Espada />
      </Aperture>
      <Aperture at={G3} color={RED_L}>
        <Sequence from={G3} layout="none">
          <Luna dur={dur - G3} />
        </Sequence>
        <Embers n={60} seed="lu" size={1.1} speed={2} palette={EMB_R} />
      </Aperture>
      {vignette(0.66)}
      {f < G2 + 2 ? <GuWorld /> : null}
      {capShade(0.6)}
      <Embers n={n === 3 ? 30 : 18} seed="gu" size={0.7} speed={1} palette={n === 3 ? EMB_R : EMB} />
      <Bar active={3} />
      <Note />
      <Title text="GUIÑOS PARA FANS" at={1} size={132} top={222} out={GU.arb - 6} tone="white" />
      <Title text="EL ÁRBOL DEKU" at={GU.arb - 3} size={156} top={222} out={G2 - 3} tone="green" />
      <Title text="LA ESPADA MAESTRA" at={G2 + 1} size={121} top={230} out={G3 - 3} tone="blue" />
      <Title text="LA LUNA CARMESÍ" at={G3 + 1} size={142} top={222} tone="red" />
      {/* contador de guiños */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1176, display: "flex", justifyContent: "center", gap: 18 }}>
        {[1, 2, 3].map((k) => (
          <div key={k} style={{ width: 84, height: 84, borderRadius: 24, display: "flex", alignItems: "center", justifyContent: "center", background: k <= n ? cols[k - 1] : "rgba(24,6,18,0.8)", border: `4px solid ${k <= n ? "#fff" : "rgba(255,255,255,0.35)"}`, scale: String(k <= n ? popSpring(f, 30, [GU.arb - 3, G2 + 2, G3 + 2][k - 1]) : 1), boxShadow: k === n ? `0 0 44px ${cols[k - 1]}` : "none" }}>
            <svg width={56} height={50} viewBox="0 0 34 30">
              <path d="M 17 2 L 32 28 H 2 Z" fill={k <= n ? "#fff" : "rgba(255,255,255,0.35)"} />
            </svg>
          </div>
        ))}
      </div>
      <Shockwave at={GU.arb} x={540} y={760} color={GREEN_L} max={760} width={26} />
      <Shockwave at={G_HIT} x={tip.x} y={tip.y} color={GOLD_L} max={820} width={32} />
      <Sparks at={G_HIT} x={tip.x} y={tip.y} seed="gu1" n={40} speed={32} colors={["#fff", GOLD_L, BLUE_L]} />
      <WhiteFlash at={G_HIT} peak={0.35} dur={6} />
      <Shockwave at={GU.car} x={510} y={560} color={RED_L} max={900} width={30} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. LO ÚTIL — entrada de cine con la fecha; después, el tráiler oficial en YouTube
// =====================================================================
const UT = { util: W("util", "util"), cin: W("util", "cines"), dia: W("util", "30"), ano: W("util", "2027"), tra: W("util", "trailer"), yt: W("util", "youtube"), dur: len("util", "opinion") };
const U_SW = UT.tra - 5;
const UtWorld: React.FC = () => {
  const f = useCurrentFrame();
  const k = popSpring(f, 30, UT.cin - 5);
  const up = interpolate(f, [U_SW, U_SW + 9], [0, 1], { ...clamp, easing: EASE_MOVE });
  const y1 = popSpring(f, 30, U_SW + 3);
  const beat = f >= UT.yt ? Math.exp(-(f - UT.yt) / 7) : 0;
  const pop = (at: number) => Math.max(0, popSpring(f, 30, at));
  return (
    <World3D {...front(f)} warm="#FFC06A" cool={PK_L} env={0.85} sunK={1.5} sun={[2.5, 5, 8]} bloom={0.8}>
      <group position={[0, Y(806) * (1 - up) + Y(1010) * up + (1 - Math.min(1, k)) * -3.4, -0.4 * up]} rotation={[0.06 + Math.sin(f / 23) * 0.04, (1 - Math.min(1.05, k)) * 3 + Math.sin(f / 16) * 0.22, -0.05]} scale={Math.max(0.001, k) * (1.1 - 0.46 * up)}>
        <Ticket3D top="THE LEGEND OF ZELDA" big="30 ABRIL" bottom="EN CINES DE ESPAÑA" stub="2027" show={[1, pop(UT.dia - 2), pop(UT.cin), pop(UT.ano - 2)]} />
      </group>
      <Glow3D color={GOLD} size={6.4 - 2 * up} position={[0, Y(806) * (1 - up) + Y(1010) * up, -1.4]} opacity={0.42 * Math.min(1, k)} />
      {f >= U_SW + 2 ? (
        <>
          <group position={[0, Y(668), 0.3]} rotation={[0.04, (1 - Math.min(1.06, y1)) * -2.6 + Math.sin(f / 15) * 0.24, 0]} scale={Math.max(0.001, y1) * (1 + 0.12 * beat)}>
            <BrandLogo3D slug="youtube" size={2.0} depth={0.26} tint="#B4B4B4" rough={0.4} />
          </group>
          <Glow3D color="#FF2A2A" size={6} position={[0, Y(668), -1.2]} opacity={(0.4 + 0.4 * beat) * Math.min(1, y1)} />
        </>
      ) : null}
      <Confetti3D at={UT.ano} n={46} origin={[0, Y(1000), 0.8]} colors={[GOLD, GOLD_L, PK, "#fff"]} />
    </World3D>
  );
};
const Util: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(UT.dia + 1, 8, 12);
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG0} name="cine" dur={dur} zoom={[1.06, 1.2]} par={[-22, 24]} dim={0.34} tint={PK} />
      {vignette(0.6)}
      {/* haz del proyector */}
      <AbsoluteFill style={{ background: `conic-gradient(from 152deg at 50% -8%, transparent 0deg, rgba(255,224,160,${0.2 + 0.05 * Math.sin(f / 3)}) 14deg, rgba(255,224,160,0.1) 28deg, rgba(255,224,160,${0.2 + 0.05 * Math.sin(f / 4)}) 42deg, transparent 56deg)`, mixBlendMode: "screen" }} />
      <UtWorld />
      {capShade(0.55)}
      <Embers n={20} seed="ut" size={0.6} speed={0.8} palette={EMB} />
      <Bar active={4} />
      <Note />
      {/* misión gta-fx traducida: «Nueva misión · Al cine» → «Estreno: 30 de abril de 2027» */}
      <GtaFx name="vj22-objetivo" from={3} durationInFrames={Math.max(60, U_SW - 4)} style={{ translate: "36px -146px" }} />
      <Shockwave at={UT.dia + 1} x={540} y={806} color={GOLD_L} max={760} width={28} />
      <Sparks at={UT.dia + 1} x={540} y={806} seed="ut1" n={30} speed={26} colors={["#fff", GOLD_L, PK_L]} />
      <Pill at={1} size={42} border={GOLD_L} glow={GOLD} style={{ position: "absolute", left: 0, right: 0, top: 1120, opacity: f < U_SW ? undefined : 0 }}>
        📌 LO ÚTIL
      </Pill>
      <Title text="TRÁILER OFICIAL" at={UT.tra - 3} size={142} top={222} tone="white" />
      <Pill at={UT.tra + 6} size={40} border="#fff" glow="#FF2A2A" style={{ position: "absolute", left: 0, right: 0, top: 392 }}>
        <BrandLogo slug="youtube" size={46} />
        Canal de Nintendo España
      </Pill>
      <Shockwave at={UT.yt + 1} x={540} y={668} color="#FF8A8A" max={760} width={26} />
      <Sparks at={UT.yt + 1} x={540} y={668} seed="ut2" n={26} speed={24} colors={["#fff", "#FF8A8A", GOLD_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. MI OPINIÓN — los triángulos, un acierto; «buen tráiler» ≠ «buena película»
// =====================================================================
const OP = { op: W("opinion", "opinion"), tri: W("opinion", "trifuerza"), aci: W("opinion", "acierto"), pero: W("opinion", "pero"), tra: W("opinion", "trailer"), gar: W("opinion", "garantiza"), pel: W("opinion", "pelicula"), dur: len("opinion", "cierre") };
const O_SW = Math.max(OP.pero + 4, OP.tra - 10); // deja respirar «UN ACIERTO»
const OpWorld: React.FC = () => {
  const f = useCurrentFrame();
  const t1 = popSpring(f, 30, 2);
  const go = interpolate(f, [O_SW - 3, O_SW + 4], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const ok = f >= OP.aci ? Math.exp(-(f - OP.aci) / 8) : 0;
  const c1 = popSpring(f, 30, OP.tra - 7);
  const c2 = popSpring(f, 30, OP.pel - 9);
  const ne = popSpring(f, 30, OP.gar - 3);
  const nk = interpolate(f, [OP.gar, OP.gar + 6], [0, 1], { ...clamp, easing: out3 });
  return (
    <World3D {...front(f)} warm="#FFC06A" cool={PK_L} env={0.9} sunK={1.6} sun={[2.5, 5, 8]} bloom={0.85}>
      {go < 1 ? (
        <group position={[0, Y(810) + go * 5, 0]} rotation={[0, (1 - Math.min(1, t1)) * -3 + Math.sin(f / 15) * 0.4, 0]} scale={Math.max(0.001, t1) * (1.12 + 0.16 * ok)}>
          <Triad sab={{ glow: 0.24 + 1.3 * ok }} val={{ glow: 0.24 + 1.3 * ok }} pod={{ glow: 0.24 + 1.3 * ok }} />
        </group>
      ) : null}
      <Glow3D color={go < 0.5 ? GOLD : PK} size={7} position={[0, Y(790), -1.6]} opacity={0.42 + 0.4 * ok} />
      {f >= O_SW ? (
        <>
          <group position={[-1.16, Y(770), 0]} rotation={[0.05, 0.34 + (1 - Math.min(1.05, c1)) * -2.4, 0.04]} scale={Math.max(0.001, c1) * 0.43}>
            <Clapper3D at={OP.tra - 7} clap={OP.tra + 5} accent={GOLD} />
          </group>
          <group position={[1.16, Y(770), 0]} rotation={[0.05, -0.42 + (1 - Math.min(1.05, c2)) * 2.4, 0]} scale={Math.max(0.001, c2) * 0.67}>
            <Reel3D rot={-f / 14} />
          </group>
          {f >= OP.gar - 3 ? (
            <group position={[0, Y(780), 0.9]} rotation={[0, Math.sin(f / 12) * 0.2, 0]} scale={Math.max(0.001, ne) * 0.78}>
              <NotEqual3D k={nk} />
            </group>
          ) : null}
        </>
      ) : null}
    </World3D>
  );
};
const Opinion: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = useShake(OP.gar + 4, 9, 14);
  return (
    <AbsoluteFill style={{ background: NIGHT, translate: `${a.x}px ${a.y}px` }}>
      <UhdPhoto dir={IMG0} name="bosque" dur={dur} zoom={[1.1, 1.26]} par={[24, -26]} dim={0.4} blur={4} tint={PK} />
      {vignette(0.66)}
      <OpWorld />
      {capShade(0.58)}
      <Embers n={22} seed="op" size={0.7} speed={0.9} palette={EMB} />
      <Bar active={5} />
      <Note />
      <Pill at={0} size={46} bg={PK} border="#fff" style={{ position: "absolute", left: 0, right: 0, top: 212, rotate: "-2deg" }}>
        <CommentBubble w={48} color="#fff" />
        MI OPINIÓN
      </Pill>
      <Title text="LA TRIFUERZA," at={OP.tri - 3} size={132} top={312} out={O_SW - 2} tone="gold" />
      {f < O_SW ? (
        <Tag at={OP.aci - 2} top={1064} size={100} bg={`linear-gradient(180deg, ${GREEN_L}, ${GREEN})`} color="#06301a">
          ✔ UN ACIERTO
        </Tag>
      ) : null}
      <Shockwave at={OP.aci + 2} x={540} y={810} color={GREEN_L} max={720} width={26} />
      <Title text="UN BUEN TRÁILER" at={OP.tra - 7} size={128} top={300} tone="gold" />
      <Title text="NO GARANTIZA" at={OP.gar - 2} size={150} top={430} tone="red" />
      <Title text="UNA BUENA PELÍCULA" at={OP.pel - 8} size={118} top={1040} tone="white" />
      <Shockwave at={OP.gar + 4} x={540} y={780} color={RED_L} max={760} width={28} />
      <Sparks at={OP.gar + 4} x={540} y={780} seed="op1" n={28} speed={26} colors={["#fff", RED_L, RED]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. CIERRE — palomitas que saltan con cada toque: ¿irás a verla al cine?
// =====================================================================
const CI = { iras: W("cierre", "iras"), cine: W("cierre", "cine"), te: W("cierre", "te"), com: W("cierre", "comentarios") };
const C_TAPS = [CI.cine + 5, CI.cine + 18];
const C_END = Math.max(CI.te - 2, C_TAPS[1] + 5); // «TE LEO EN COMENTARIOS» no pisa la mano
const CiWorld: React.FC = () => {
  const f = useCurrentFrame();
  const k = popSpring(f, 30, 1);
  const t = popSpring(f, 30, 5);
  return (
    <World3D {...front(f, 0.4)} warm="#FFC06A" cool={PK_L} env={0.9} sunK={1.6} sun={[2.5, 5, 8]} bloom={0.8}>
      <group position={[0, Y(938), 0]} rotation={[0.2, Math.sin(f / 20) * 0.3 + (1 - Math.min(1, k)) * 2, 0]} scale={Math.max(0.001, k) * 0.82}>
        <Popcorn3D t={f} pops={[4, ...C_TAPS]} />
      </group>
      <group position={[-1.36, Y(690), -0.4]} rotation={[0, Math.sin(f / 14) * 0.6, 0.1]} scale={Math.max(0.001, t) * 0.5}>
        <Triad />
      </group>
      <group position={[1.32, Y(690), -0.4]} rotation={[0.1, Math.sin(f / 13 + 1) * 0.4, -0.18]} scale={Math.max(0.001, t) * 0.44}>
        <Ticket3D top="THE LEGEND OF ZELDA" big="30 ABRIL" bottom="EN CINES DE ESPAÑA" stub="2027" />
      </group>
      <Glow3D color={PK} size={7} position={[0, Y(760), -1.8]} opacity={0.5} />
    </World3D>
  );
};
const Cierre: React.FC<SceneProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bx = [300, 780];
  const tapY = 1052;
  const taps = C_TAPS;
  const tx = interpolate(f, [taps[0] - 12, taps[0] - 3, taps[0] + 3, taps[1] - 3], [bx[0] - 150, bx[0], bx[0], bx[1]], { ...clamp, easing: EASE_MOVE });
  const ty = tapY + 4 + interpolate(f, [taps[0] - 12, taps[0] - 3], [170, 0], clamp);
  const press = (at: number) => 1 - 0.1 * Math.sin(interpolate(f, [at, at + 7], [0, PI], clamp));
  const B = [
    { t: "SÍ", c: "#1FB862", l: "#8DF0B6" },
    { t: "NO", c: "#E5261F", l: RED_L },
  ];
  return (
    <AbsoluteFill style={{ background: NIGHT }}>
      <UhdPhoto dir={IMG0} name="cine" dur={dur} zoom={[1.12, 1.26]} par={[22, -24]} dim={0.4} blur={2} tint={PK} />
      {vignette(0.62)}
      <CiWorld />
      {capShade(0.55)}
      <Embers n={20} seed="ci" size={0.7} speed={0.9} palette={EMB} />
      <Bar active={6} />
      <Note />
      <Title text="¿IRÁS A VERLA" at={1} size={156} top={214} tone="white" />
      <Title text="AL CINE?" at={CI.cine - 4} size={190} top={372} tone="gold" />
      {B.map((p, i) => (
        <div key={p.t} style={{ position: "absolute", left: bx[i] - 190, width: 380, top: tapY - 60, height: 120, borderRadius: 30, background: `linear-gradient(180deg, ${p.l}, ${p.c} 45%)`, color: "#fff", border: "4px solid rgba(255,255,255,0.7)", fontFamily: FONT_HEAD, fontSize: 88, lineHeight: "106px", textAlign: "center", scale: String(popSpring(f, fps, 4 + i * 3) * press(taps[i])), textShadow: "0 3px 8px rgba(0,0,0,0.45)", boxShadow: `0 10px 0 ${C.ink}, 0 0 ${f >= taps[i] && f < taps[i] + 14 ? 70 : 26}px ${p.c}` }}>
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
            <CommentBubble w={110} color={PK} />
          </div>
        );
      })}
      <Tag at={C_END} top={1138} size={80} color="#fff" bg={`linear-gradient(180deg, #FF6FAE, ${PK})`}>
        TE LEO EN COMENTARIOS
      </Tag>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1250, textAlign: "center", whiteSpace: "nowrap", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 22, lineHeight: 1.3, color: "#fff", opacity: lerp(f, 6, 16, 0, 0.85), textShadow: "0 2px 6px #000" }}>
        Fuentes: Nintendo · Deadline · VGC · Engadget · GamingBolt · Vandal · Cinerama
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT }}>
    <UhdPhoto dir={IMG0} name="reino" dur={1} zoom={[1.14, 1.14]} par={[0, 0]} dim={0.1} tint={GOLD} />
    {vignette(0.6)}
    <SpeedLines cx={540} cy={800} opacity={0.4} />
    <World3D {...front(0, 0)} cam={[0.9, 0.2, FD]} warm="#FFC06A" cool={PK_L} env={1.05} sunK={1.8} sun={[2.5, 5, 8]} bloom={0.9}>
      <group position={[0, Y(448), 0.2]} rotation={[0.04, -0.06, 0]}>
        <NintendoPlate w={2.0} />
      </group>
      <group position={[0, Y(908), 0]} rotation={[0, 0.2, 0]} scale={1.2}>
        <Triad sab={{ glow: 0.4 }} val={{ glow: 0.4 }} pod={{ glow: 0.4 }} />
      </group>
      <Glow3D color={GOLD} size={9} position={[0, Y(860), -1.6]} opacity={0.62} />
    </World3D>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(13,4,12,0) 54%, rgba(13,4,12,0.82) 70%, rgba(13,4,12,0.92) 100%)" }} />
    <div style={{ position: "absolute", left: 80, top: 240, display: "flex" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1092, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <MetalText text="ZELDA" size={300} top="#FFFBEA" mid={GOLD_L} bot="#E08A1E" shineAt={-100} glow={GOLD} />
      <div style={{ marginTop: -32 }}>
        <MetalText text="PRIMER TRÁILER" size={176} top="#FFFFFF" mid="#FFEFF6" bot={PK_L} shineAt={-100} glow={PK} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1576, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 80, lineHeight: 1.14, color: "#fff", background: `linear-gradient(180deg, #FF6FAE, ${PK})`, padding: "0 36px 5px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${PK}aa`, whiteSpace: "nowrap" }}>EN CINES: 30 ABRIL 2027</div>
    </div>
    <AiImageNote top={1700} text="FONDO GENERADO CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: LemaScene, Enter: irisIn, overlap: TEAR, sfx: null },
  { key: "trifuerza", firstSeg: "trifuerza", C: Trifuerza, Enter: portalIn, overlap: TEAR, sfx: null },
  { key: "guinos", firstSeg: "guinos", C: Guinos, Enter: irisBack, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: curtainIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: irisPink, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: pixelIn, overlap: TEAR, sfx: null },
];

const CUTS: [string, string, number][] = [
  ["lema", TRANS_SFX.iris, 0.5],
  ["trifuerza", TRANS_SFX.portal, 0.5],
  ["guinos", TRANS_SFX.iris, 0.5],
  ["util", TRANS_SFX.curtain, 0.5],
  ["opinion", TRANS_SFX.iris, 0.46],
  ["cierre", TRANS_SFX.pixel, 0.46],
];
export const SfxCues: React.FC = () => {
  const g = (id: string, f: number) => (id === "hook" ? 0 : sceneF(id)) + f;
  const cue = (id: string, f: number, src: string, volume: number) => <Sfx key={`${id}-${f}-${src}`} at={g(id, f)} src={src} volume={volume} />;
  return (
    <>
      {CUTS.map(([id, src, v]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={v} />
      ))}
      {/* gancho: encajan los triángulos, «ZELDA», cambio oscuro, carta que se gira */}
      {cue("hook", 0, "shutter", 0.4)}
      {cue("hook", H_LOCK, "impact", 0.44)}
      {cue("hook", H_LOCK + 1, "shimmer", 0.4)}
      {cue("hook", HK.pel - 2, "pop", 0.3)}
      {cue("hook", HK.zel + 3, "boom", 0.46)}
      {cue("hook", H_SW - 1, "whoosh_down", 0.4)}
      {cue("hook", HK.gan + 3, "impact", 0.42)}
      {cue("hook", HK.tie - 1, "whoosh", 0.34)}
      {cue("hook", HK.cara + 2, "stamp", 0.42)}
      {/* lema */}
      {cue("lema", LM.menos - 1, "stamp", 0.44)}
      {cue("lema", LM.min, "ding", 0.26)}
      {/* la Trifuerza */}
      {cue("trifuerza", TR.gira - 3, "whoosh", 0.34)}
      {cue("trifuerza", 16, "stamp", 0.34)}
      {cue("trifuerza", TR.tri + 2, "crown", 0.36)}
      {T_ON.map((k, i) => cue("trifuerza", k + 2, ["magic", "snap", "impact"][i], [0.38, 0.4, 0.4][i]))}
      {T_ON.map((k) => cue("trifuerza", k + 6, "pop", 0.26))}
      {cue("trifuerza", T_LOCK, "lock", 0.44)}
      {/* guiños */}
      {cue("guinos", 2, "pop", 0.26)}
      {cue("guinos", GU.arb, "magic", 0.38)}
      {cue("guinos", G2, "whoosh", 0.32)}
      {cue("guinos", G_HIT, "slash", 0.34)}
      {cue("guinos", G_HIT + 1, "impact", 0.46)}
      {cue("guinos", G3, "whoosh_down", 0.34)}
      {cue("guinos", GU.car, "boom", 0.44)}
      {/* lo útil */}
      {cue("util", 8, "blip", 0.3)}
      {cue("util", UT.cin - 5, "whoosh", 0.32)}
      {cue("util", UT.dia + 1, "stamp", 0.44)}
      {cue("util", UT.ano, "ding", 0.32)}
      {cue("util", U_SW, "whoosh", 0.3)}
      {cue("util", UT.yt + 1, "pop", 0.44)}
      {/* opinión */}
      {cue("opinion", 1, "pop", 0.32)}
      {cue("opinion", OP.aci + 1, "crown", 0.36)}
      {cue("opinion", O_SW, "whoosh_down", 0.32)}
      {cue("opinion", OP.tra + 5, "snap", 0.44)}
      {cue("opinion", OP.gar + 4, "impact", 0.44)}
      {cue("opinion", OP.pel - 5, "pop", 0.3)}
      {/* cierre */}
      {cue("cierre", 4, "pop", 0.32)}
      {cue("cierre", CI.cine, "stamp", 0.32)}
      {C_TAPS.map((k) => cue("cierre", k, "pop", 0.44))}
      {cue("cierre", C_END, "impact", 0.36)}
      {cue("cierre", CI.com, "pop", 0.4)}
    </>
  );
};
