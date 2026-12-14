/**
 * HISTORIA: «Halo: Campaign Evolved recibe mañana Firefight gratis» (videojuegos · 14 dic 2026).
 * - Xbox Wire (14 dic. 2026): la actualización de invierno «Firefight» llega a Halo: Campaign Evolved el 15 de diciembre a
 *   las 10:00 PT (19:00 hora peninsular), gratis para todos los que tienen el juego, en Xbox Series X|S, Xbox en PC, Game
 *   Pass, Steam y PS5: equipos de hasta cuatro jugadores contra oleadas del Covenant, el Flood y los Sacristán, con nueve
 *   modos y diez mapas. La fecha se anunció el 12 dic. en el Halo Fest (tráiler oficial; cuenta de Halo en X, Gematsu,
 *   GameRant y Final Weapon, 12 dic. 2026).
 * - Detalle útil: 15 de diciembre a las 19:00 hora peninsular, en PlayStation 5, Xbox Series y PC.
 * - Opinión del canal, dicha como opinión: «es justo lo que le faltaba para rejugarlo» + consejo «junta ya a tu escuadra».
 *
 * Estilo v2 tematizado (ciencia ficción, mundo-anillo): cortes «warp» (transitions.tsx: salto) en el rosa del canal con luz
 * de escudo cian; fotos UHD generadas con IA en local (./img.sh: arena futurista en un mundo-anillo, naves alienígenas que
 * bajan sobre un cañón de noche y armería de ciencia ficción; parallax 2.5D, photo.tsx); modelos 3D (models3d.tsx): logo
 * real de Xbox en 3D (gancho, cierre y miniatura), el anillo (Planet3D) en los datos y el mando 3D en el cierre y la
 * miniatura; ondas de oleadas, escuadra de cuatro hexágonos, contadores «10 MAPAS» y «9 MODOS», calendario «15 DIC» con
 * reloj «19:00», plataformas con sus logos reales, anillo de «volver a jugar» al que le falta una pieza, tarjeta «MI
 * OPINIÓN», toque en SÍ y en NO y dos efectos gta-fx en español (sello «CONFIRMADO · Fuente: Xbox · Xbox Wire · 14 dic.
 * 2026 · Firefight llega gratis el 15 de diciembre» y misión «Nueva misión · 15 dic. · 19:00 → Sobrevive a las oleadas»).
 * Logos reales: node src/tools/logos.mjs xbox playstation steam (Halo no está en ningún paquete: se escribe su nombre).
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Gamepad3D, Glow3D, Hero3D, Logo3D, Planet3D, Stage3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, makeEnter, PixelBurst, TargetMark, TRANS_SFX } from "./transitions";

const IMG = "2026-12-14-videojuegos"; // fotos de ./img.sh stories/2026-12-14-videojuegos (prompts en script.json → "imagenes")

const DATE = "14 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="VIDEOJUEGOS" date={DATE} />;
const PINK = "#FF2E88"; // acento del canal en videojuegos
const PINK_L = "#FF8FC2";
const SHIELD = "#2FC8FF"; // escudo de energía
const SHIELD_L = "#B8F1FF";
const PLASMA = "#A64DFF"; // plasma alienígena (las oleadas)
const PLASMA_L = "#D9B3FF";
const XBOX = "#2BC02B"; // verde de Xbox (un poco más claro que #107C10 para que se lea en 3D)
const GOLD = "#FFC94A";
const YES = "#2ECC71";
const NO = "#FF4D4D";
const NO_L = "#FF9C9C";
const PINKS: [string, string, string] = ["#FFFFFF", PINK_L, PINK];
const CYANS: [string, string, string] = ["#FFFFFF", SHIELD_L, SHIELD];
const VIOLETS: [string, string, string] = ["#FFFFFF", PLASMA_L, PLASMA];
const PINK_GRAD = `linear-gradient(90deg, ${PINK} 0%, #B0125C 100%)`;

// transiciones del tema: «warp» (salto de ciencia ficción) en rosa con luz de escudo
const Open = makeEnter("warp", 1, PINK, SHIELD, -3);
const warpIn = makeEnter("warp", 1, PINK, SHIELD);
const warpOut = makeEnter("warp", -1, PINK, SHIELD);

const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(6,8,24,0.88)",
  border = PINK_L,
  size = 40,
  glow = PINK,
  color = "#fff",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", justifyContent: "center", opacity: frame >= at ? 1 : 0, scale: String(popSpring(frame, fps, at)), ...style }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_BODY, fontWeight: 900, fontSize: size, color, background: bg, border: `3px solid ${border}`, padding: "10px 28px", borderRadius: 999, boxShadow: `0 0 34px ${glow}88`, whiteSpace: "nowrap" }}>
        {children}
      </div>
    </div>
  );
};

// ---------- piezas del tema ----------
const hexPts = (s: number) =>
  Array.from({ length: 6 }, (_, k) => {
    const a = ((-90 + 60 * k) * Math.PI) / 180;
    return `${(s / 2 + (s / 2 - 4) * Math.cos(a)).toFixed(1)},${(s / 2 + (s / 2 - 4) * Math.sin(a)).toFixed(1)}`;
  }).join(" ");

/** Hexágono de la escuadra (jugador 1-4). */
const SquadHex: React.FC<{ size: number; n: number; on: boolean; color?: string }> = ({ size, n, on, color = SHIELD }) => (
  <div style={{ position: "relative", width: size, height: size, flex: "none" }}>
    <svg width={size} height={size} style={{ position: "absolute", inset: 0, overflow: "visible", filter: on ? `drop-shadow(0 0 14px ${color})` : undefined }}>
      <polygon points={hexPts(size)} fill={on ? color : "rgba(6,10,28,0.85)"} stroke={on ? "#fff" : `${color}aa`} strokeWidth={6} strokeDasharray={on ? undefined : "14 10"} />
    </svg>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: size * 0.46, color: on ? C.ink : `${color}cc` }}>{n}</div>
  </div>
);

/** Ondas de las oleadas: anillos de plasma que se abren desde un punto. */
const WaveRings: React.FC<{ at: number; x: number; y: number; n?: number; every?: number; max?: number; color?: string }> = ({ at, x, y, n = 3, every = 9, max = 520, color = PLASMA_L }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: n }, (_, i) => {
        const t = frame - (at + i * every);
        if (t < 0 || t > 30) return null;
        const p = Easing.out(Easing.cubic)(t / 30);
        const r = 40 + p * max;
        return <div key={i} style={{ position: "absolute", left: x - r, top: y - r * 0.42, width: r * 2, height: r * 0.84, borderRadius: "50%", border: `${10 * (1 - p) + 3}px solid ${color}`, opacity: 1 - p, boxShadow: `0 0 30px ${PLASMA}` }} />;
      })}
    </AbsoluteFill>
  );
};

const PinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={14} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} />
    <circle cx={16.5} cy={10.5} r={3} fill="#fff" opacity={0.8} />
    <path d="M 20 24 L 20 38" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

const MonitorIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <rect x={3} y={5} width={34} height={22} rx={3} fill="none" stroke={color} strokeWidth={4} />
    <path d="M 14 35 L 26 35 M 20 27 L 20 35" stroke={color} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

const CalendarIcon: React.FC<{ size: number; top: string; big: string; color: string }> = ({ size, top, big, color }) => (
  <div style={{ width: size, height: size * 1.05, flex: "none", borderRadius: size * 0.12, background: "#fff", border: `5px solid ${C.ink}`, boxShadow: `0 8px 0 ${C.ink}`, overflow: "hidden", display: "flex", flexDirection: "column" }}>
    <div style={{ height: size * 0.3, background: color, borderBottom: `4px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: size * 0.16, color: "#fff", letterSpacing: "0.08em" }}>{top}</div>
    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: size * 0.5, color: C.ink }}>{big}</div>
  </div>
);

// cursor de toque (círculo blanco)
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <div style={{ position: "absolute", left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: 38, background: "rgba(255,255,255,0.28)", border: "6px solid #fff", boxShadow: `0 0 0 4px ${C.ink}`, scale: String(down ? 0.8 : 1), opacity }} />
);

const card = (c: string): React.CSSProperties => ({
  background: "linear-gradient(180deg, rgba(10,14,36,0.94), rgba(5,6,20,0.94))",
  border: `4px solid ${c}`,
  boxShadow: `0 10px 0 ${C.ink}, 0 0 40px ${c}55`,
});

// =====================================================================
// 1. GANCHO — se abre con el salto «warp»: «HALO» metálico cae sobre la arena del mundo-anillo, el logo real de Xbox en
//    3D da una vuelta en «Firefight», que cae con onda, destello y píxeles; «GRATIS», las ondas de las oleadas y la
//    escuadra de cuatro hexágonos
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const fHal = Math.max(0, w("halo") - 2);
  const fMan = w("manana") - 2;
  const fFir = w("firefight") - 2;
  const fGra = w("gratis") - 2;
  const fCoo = w("cooperativo") - 2;
  const fOle = w("oleadas") - 2;
  const f4 = w("4") - 2;
  const fJug = w("jugadores") - 2;
  const shA = useShake(fFir + 2, 10, 14);
  const shB = useShake(fOle + 2, 6, 10);
  const z = punch(frame, fps, fFir + 2, 0.05);
  return (
    <AbsoluteFill style={{ background: "#03040d" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="arena" dur={dur} zoom={[1.08, 1.22]} par={[-30, 26]} dim={0.5} tint={SHIELD} />
          <Embers n={28} seed="hah" size={0.7} opacity={0.5} speed={1} palette={frame >= fOle ? VIOLETS : CYANS} />
          <Glint at={fFir + 2} color="rgba(255,143,194,0.3)" />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* «HALO» cae desde el primer fotograma (no hay logo de Halo en ningún paquete: se escribe) */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 196, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Slam at={-5} from={1.8} dur={8}>
            <MetalText text="HALO" size={200} top="#FFFFFF" mid={SHIELD_L} bot={SHIELD} shineAt={fHal + 6} glow={SHIELD} />
          </Slam>
          <div style={{ marginTop: 4, fontFamily: FONT_HEAD, fontSize: 58, letterSpacing: "0.14em", color: "#fff", textShadow: `0 5px 0 ${C.ink}, 0 0 30px ${SHIELD}`, opacity: lerp(frame, 4, 10, 0, 1), translate: `0 ${lerp(frame, 4, 12, 24, 0, EASE_MOVE)}px` }}>
            CAMPAIGN EVOLVED
          </div>
        </div>
        {/* logo real de Xbox en 3D: da una vuelta en «Firefight» */}
        <Stage3D top={470} height={360} fov={28} camera={[0, 0, 10]} fade={0} accent={XBOX} light={SHIELD_L}>
          <Hero3D at={-4} spin={0} sway={0.4} float={0.06} turn={-1.6} flips={[fFir + 2]}>
            <Logo3D slug="xbox" size={3.3} depth={0.32} material="plastic" color={XBOX} />
          </Hero3D>
          <Glow3D color={XBOX} size={6} position={[0, 0, -1]} opacity={0.45} />
        </Stage3D>
        {/* «MAÑANA» */}
        <div style={{ position: "absolute", left: 70, top: 560, opacity: frame >= fMan ? 1 : 0, scale: String(popSpring(frame, fps, fMan)) }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 50, lineHeight: 1.12, color: C.ink, background: "#fff", padding: "12px 18px 2px", borderRadius: 12, rotate: "-7deg", border: `5px solid ${C.ink}`, whiteSpace: "nowrap" }}>MAÑANA</div>
        </div>
        {/* ondas de las oleadas detrás del título */}
        <WaveRings at={fOle} x={540} y={930} />
        {/* «FIREFIGHT» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 846, display: "flex", justifyContent: "center", opacity: frame >= fFir ? 1 : 0 }}>
          <Slam at={fFir} from={2.6} dur={5} rotate={-4}>
            <MetalText text="FIREFIGHT" size={150} top="#FFFFFF" mid={PINK_L} bot={PINK} shineAt={fFir + 6} glow={PINK} />
          </Slam>
        </div>
        <Shockwave at={fFir + 2} x={540} y={930} color={PINK_L} max={440} />
        <WhiteFlash at={fFir + 2} peak={0.22} />
        <PixelBurst at={fFir + 2} x={540} y={920} seed="hap" n={30} colors={["#FFFFFF", PINK_L, PINK, SHIELD_L]} />
        {/* «GRATIS» */}
        <div style={{ position: "absolute", right: 64, top: 780, opacity: frame >= fGra ? 1 : 0 }}>
          <Slam at={fGra} from={2.4} dur={5} rotate={10}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 62, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, #E9FFD9, ${YES})`, padding: "0 22px 4px", borderRadius: 14, rotate: "8deg", border: `5px solid ${C.ink}`, boxShadow: `0 8px 0 ${C.ink}, 0 0 40px ${YES}99`, whiteSpace: "nowrap" }}>GRATIS</div>
          </Slam>
        </div>
        <Sparks at={fGra + 2} x={900} y={820} n={18} seed="hag" speed={18} colors={["#FFFFFF", "#CFF7DC", GOLD]} />
        {/* la escuadra: hasta 4 jugadores */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1030, display: "flex", justifyContent: "center", gap: 26 }}>
          {[0, 1, 2, 3].map((i) => {
            const at = f4 + i * 3;
            return (
              <div key={i} style={{ opacity: frame >= fCoo ? 1 : 0, scale: String(popSpring(frame, fps, fCoo + i * 2)) }}>
                <SquadHex size={112} n={i + 1} on={frame >= at} />
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1166, display: "flex", justifyContent: "center" }}>
          <Pill at={fCoo} size={38} border={SHIELD_L} glow={SHIELD}>
            <span>COOPERATIVO</span>
            <span style={{ opacity: frame >= fOle ? 1 : 0.3, color: PLASMA_L }}>· OLEADAS</span>
            <span style={{ opacity: frame >= fJug - 4 ? 1 : 0.3 }}>· HASTA 4</span>
          </Pill>
        </div>
        <Sparks at={f4 + 10} x={540} y={1080} n={20} seed="ha4" speed={20} colors={["#FFFFFF", SHIELD_L, PINK_L]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, fMan - 8, fMan, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="14 DIC 2026" />
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro de escudo sobre las naves desenfocadas)
// =====================================================================
const Lema: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fMenos = wordF("lema", "menos", startMs);
  const sh = useShake(fMenos - 2, 9, 16);
  const sweep = lerp(frame, 0, dur, 0, 1, EASE_MOVE);
  const ang = lerp(frame, 0, dur, 0, 560, Easing.bezier(0.2, 0.75, 0.3, 1));
  const R = 230;
  const L = 2 * Math.PI * R;
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fMenos - 2, 0.05)) }}>
      <AbsoluteFill style={{ filter: "blur(5px)", scale: "1.08" }}>
        <UhdPhoto dir={IMG} name="oleada" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={PLASMA} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#05061a" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#141a3a" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={PINK} strokeWidth="34" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${PINK})` }} />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          {[5, 4, 3, 2, 1].map((k) => (
            <line key={k} x1="280" y1="280" x2="280" y2="112" stroke={SHIELD_L} strokeWidth="10" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
          ))}
          <line x1="280" y1="280" x2="280" y2="110" stroke={SHIELD} strokeWidth="10" strokeLinecap="round" transform={`rotate(${ang} 280 280)`} />
          <circle cx="280" cy="280" r="18" fill={SHIELD} />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <MaskLine delay={0} size={104} shadow={C.ink}>
          Te lo cuento en
        </MaskLine>
        <Slam at={fMenos - 2} from={2.3} dur={5} rotate={6}>
          <div style={{ marginTop: 12, fontFamily: FONT_HEAD, fontSize: 118, color: "#fff", background: PINK, padding: "0 30px 10px", rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 60px ${PINK}` }}>MENOS DE 1 MINUTO</div>
        </Slam>
      </div>
      <CircleMark at={fMenos + 2} w={530} h={248} color={SHIELD} width={10} style={{ left: 528, top: 1036 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. LOS DATOS — sello gta-fx «CONFIRMADO · Fuente: Xbox · Xbox Wire · 14 dic. 2026»; el anillo en 3D; «GRATIS · SI YA
//    TIENES EL JUEGO» y los contadores «10 MAPAS» y «9 MODOS»
// =====================================================================
const Datos: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("datos", q, startMs, n);
  const fGra = Math.max(0, w("gratis") - 2);
  const fQui = w("quien") - 2;
  const fJue = w("juego") - 2;
  const f10 = w("10") - 2;
  const fMap = w("mapas") - 2;
  const f9 = w("9") - 2;
  const fMod = w("modos") - 2;
  const stampFrom = 2;
  const stampLen = Math.min(76, Math.max(50, f10 - 6 - stampFrom));
  const sh = useShake(fMod + 2, 7, 10);
  const n10 = Math.round(interpolate(frame, [f10, f10 + 14], [0, 10], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const n9 = Math.round(interpolate(frame, [f9, f9 + 12], [0, 9], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const tiles = [
    { n: n10, t: "MAPAS", at: f10, lab: fMap, c: SHIELD, cl: SHIELD_L, x: 70 },
    { n: n9, t: "MODOS", at: f9, lab: fMod, c: PINK, cl: PINK_L, x: 560 },
  ];
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fMod + 2, 0.03)) }}>
      <UhdPhoto dir={IMG} name="oleada" dur={dur} zoom={[1.05, 1.2]} par={[24, -22]} dim={0.58} tint={PLASMA} />
      <Embers n={16} seed="hdp" size={0.55} opacity={0.45} speed={0.5} palette={VIOLETS} />
      <AiImageNote top={192} />
      <Bar active={1} />
      {/* «GRATIS · SI YA TIENES EL JUEGO» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", justifyContent: "center" }}>
        <Pill at={fGra} size={40} border={YES} glow={YES}>
          <span style={{ fontFamily: FONT_HEAD, fontWeight: 400, fontSize: 52, lineHeight: 1, color: "#9BE7A9" }}>GRATIS</span>
          <span style={{ opacity: frame >= fQui ? 1 : 0.3 }}>· SI YA TIENES</span>
          <span style={{ opacity: frame >= fJue ? 1 : 0.3 }}>EL JUEGO</span>
        </Pill>
      </div>
      {/* el anillo en 3D */}
      <Stage3D top={330} height={440} fov={30} camera={[0, 1.2, 10]} fade={0} accent={SHIELD} light={SHIELD_L}>
        <Hero3D at={-2} spin={0.01} sway={0.2} float={0.05} turn={-0.8} rotation={[0.35, 0, -0.18]} scale={0.95}>
          <Planet3D at={-2} color="#3F6BFF" ring={SHIELD_L} />
        </Hero3D>
        <Glow3D color={SHIELD} size={7} position={[0, 0, -1.5]} opacity={0.45} />
      </Stage3D>
      {/* sello gta-fx traducido: «CONFIRMADO · Fuente: Xbox · Xbox Wire · 14 dic. 2026» */}
      <GtaFx name="vj14-sello" from={stampFrom} durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))} style={{ scale: "0.7", transformOrigin: "66px 1413px", translate: "0 -118px" }} />
      {/* contadores: 10 mapas y 9 modos */}
      {tiles.map((t) => (
        <div key={t.t} style={{ position: "absolute", left: t.x, top: 850, width: 450, height: 250, borderRadius: 30, ...card(t.cl), opacity: frame >= t.at - 2 ? 1 : 0, scale: String(popSpring(frame, fps, t.at - 2)), display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 170, lineHeight: 1, color: "#fff", textShadow: `0 8px 0 ${C.ink}, 0 0 40px ${t.c}` }}>{t.n}</div>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 70, lineHeight: 1, color: t.cl, opacity: frame >= t.lab ? 1 : 0.25 }}>{t.t}</div>
        </div>
      ))}
      <TargetMark at={f10 + 12} size={300} color={SHIELD} light={SHIELD_L} style={{ left: 145, top: 825 }} />
      <TargetMark at={f9 + 12} size={300} color={PINK} light={PINK_L} style={{ left: 635, top: 825 }} />
      <Sparks at={fMod + 2} x={785} y={970} n={18} seed="hdm" speed={18} colors={["#FFFFFF", PINK_L, GOLD]} />
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(3,4,13,0) 66%, rgba(3,4,13,0.65) 76%, rgba(3,4,13,0.85) 100%)" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — misión gta-fx «Nueva misión · 15 dic. · 19:00 → Sobrevive a las oleadas»; calendario «15 DIC», reloj
//    «19:00 · HORA PENINSULAR» y las plataformas con sus logos reales
// =====================================================================
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("util", q, startMs, n);
  const fUti = Math.max(0, w("util") - 2);
  const f15 = w("15") - 2;
  const fDic = w("diciembre") - 2;
  const f19 = w("19") - 2;
  const fPen = w("peninsular") - 2;
  const fPla = w("playstation") - 2;
  const fXbo = w("xbox") - 2;
  const fPc = w("pc") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const sh = useShake(f19 + 2, 8, 12);
  const blink = Math.floor(frame / 15) % 2 === 0;
  const plats = [
    { t: "PS5", at: fPla, logo: <BrandLogo slug="playstation" size={74} color="#fff" /> },
    { t: "XBOX SERIES", at: fXbo, logo: <BrandLogo slug="xbox" size={70} color="#fff" /> },
    { t: "PC", at: fPc, logo: <MonitorIcon size={74} /> },
  ];
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, f19 + 2, 0.03)) }}>
      <UhdPhoto dir={IMG} name="armeria" dur={dur} zoom={[1.12, 1.26]} par={[-24, 24]} dim={0.58} tint={SHIELD} />
      <Embers n={14} seed="hu" size={0.55} opacity={0.45} speed={0.5} palette={CYANS} />
      <AiImageNote top={192} />
      <Bar active={2} />
      {/* etiqueta «LO ÚTIL» (consejo de TikTok: detalles útiles) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* misión gta-fx traducida: «Nueva misión · 15 dic. · 19:00» → «Sobrevive a las oleadas» */}
      <GtaFx name="vj14-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* fecha y hora de España */}
      <div style={{ position: "absolute", left: 90, right: 90, top: 700, display: "flex", alignItems: "center", gap: 34 }}>
        <div style={{ opacity: frame >= f15 - 2 ? 1 : 0, scale: String(popSpring(frame, fps, f15 - 2)) }}>
          <CalendarIcon size={170} top={frame >= fDic ? "DIC" : "···"} big="15" color={PINK} />
        </div>
        <div style={{ position: "relative", flex: 1, height: 186, borderRadius: 26, ...card(SHIELD_L), opacity: frame >= f19 - 2 ? 1 : 0, scale: String(popSpring(frame, fps, f19 - 2)), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 120, lineHeight: 1, color: "#fff", textShadow: `0 0 30px ${SHIELD}` }}>
            19<span style={{ opacity: blink ? 1 : 0.25 }}>:</span>00
          </div>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, letterSpacing: "0.08em", color: SHIELD_L, opacity: frame >= fPen ? 1 : 0.2 }}>HORA PENINSULAR</div>
        </div>
      </div>
      <TargetMark at={f19 + 6} size={260} color={SHIELD} light={SHIELD_L} style={{ left: 530, top: 663 }} />
      {/* plataformas (logos reales) */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 960, display: "flex", gap: 24, justifyContent: "center" }}>
        {plats.map((p) => (
          <div key={p.t} style={{ width: 300, height: 170, borderRadius: 24, ...card(PINK_L), opacity: frame >= p.at ? 1 : 0, scale: String(popSpring(frame, fps, p.at)), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
            {p.logo}
            <div style={{ fontFamily: FONT_HEAD, fontSize: p.t.length > 6 ? 40 : 48, lineHeight: 1, color: "#fff", whiteSpace: "nowrap" }}>{p.t}</div>
          </div>
        ))}
      </div>
      <PixelBurst at={fPc + 2} x={850} y={1040} seed="hupc" n={22} colors={["#FFFFFF", PINK_L, SHIELD_L]} />
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(3,4,13,0) 66%, rgba(3,4,13,0.65) 76%, rgba(3,4,13,0.85) 100%)" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — «es justo lo que le faltaba para rejugarlo» (al anillo de «volver a jugar» le falta una pieza, encaja
//    y gira) y el consejo «junta ya a tu escuadra» (cuatro hexágonos que se llenan)
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("opinion", q, startMs, n);
  const fJus = Math.max(0, w("justo") - 2);
  const fFal = w("faltaba") - 2;
  const fRej = w("rejugarlo") - 2;
  const fJun = w("junta") - 2;
  const fEsc = w("escuadra") - 2;
  const sh = useShake(fFal + 4, 8, 12);
  const shE = useShake(fEsc + 2, 8, 12);
  // la pieza que falta entra en «faltaba» y el anillo gira en «rejugarlo»
  const piece = interpolate(frame, [fFal, fFal + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const spinA = interpolate(frame, [fRej, fRej + 26], [0, 360], { ...clamp, easing: EASE_MOVE });
  const R = 120;
  const arc = (a0: number, a1: number) => {
    const p = (a: number) => [150 + R * Math.cos(((a - 90) * Math.PI) / 180), 150 + R * Math.sin(((a - 90) * Math.PI) / 180)];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a1);
    return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shE.x}px ${sh.y + shE.y}px`, scale: String(punch(frame, fps, fFal + 4, 0.03) * punch(frame, fps, fEsc + 2, 0.03)) }}>
      <AbsoluteFill style={{ filter: "blur(3px)", scale: "1.05" }}>
        <UhdPhoto dir={IMG} name="arena" dur={dur} zoom={[1.15, 1.28]} par={[0, 0]} dim={0.62} tint={SHIELD} />
      </AbsoluteFill>
      <Embers n={14} seed="ho" size={0.5} opacity={0.4} speed={0.5} palette={PINKS} />
      <AiImageNote top={192} />
      <Bar active={3} />
      {/* tarjeta «MI OPINIÓN» (consejo de TikTok: da tu opinión sincera) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_HEAD, fontSize: 62, color: "#fff", background: PINK, padding: "0 32px 4px 14px", borderRadius: 16, rotate: "2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 44px ${PINK}` }}>
          <div style={{ width: 70, height: 70, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CommentBubble w={64} />
          </div>
          MI OPINIÓN
        </div>
      </div>
      {/* anillo de «volver a jugar» al que le falta una pieza */}
      <div style={{ position: "absolute", left: 90, top: 390, width: 300, height: 300, opacity: frame >= 2 ? 1 : 0, scale: String(popSpring(frame, fps, 2)) }}>
        <svg width={300} height={300} style={{ overflow: "visible", rotate: `${spinA}deg` }}>
          <circle cx={150} cy={150} r={R + 34} fill="rgba(5,6,20,0.8)" stroke={`${SHIELD}66`} strokeWidth={4} />
          <path d={arc(70, 350)} fill="none" stroke={SHIELD} strokeWidth={34} strokeLinecap="butt" style={{ filter: `drop-shadow(0 0 12px ${SHIELD})` }} />
          <path d="M 150 6 L 186 30 L 150 54 Z" fill={SHIELD_L} transform="rotate(-20 150 150)" />
          {/* la pieza que falta (de 0° a 70°) */}
          <g opacity={piece} transform={`translate(${(1 - piece) * 90} ${(1 - piece) * -90})`}>
            <path d={arc(2, 68)} fill="none" stroke={PINK} strokeWidth={34} strokeLinecap="butt" style={{ filter: `drop-shadow(0 0 14px ${PINK})` }} />
          </g>
          {frame < fFal ? <path d={arc(2, 68)} fill="none" stroke={`${PINK_L}aa`} strokeWidth={30} strokeDasharray="10 9" /> : null}
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: 64, color: "#fff", textShadow: `0 4px 0 ${C.ink}` }}>
          {frame >= fFal + 6 ? "✓" : "?"}
        </div>
      </div>
      <Shockwave at={fFal + 6} x={240} y={540} color={PINK_L} max={300} width={16} />
      <div style={{ position: "absolute", left: 440, top: 430, width: 560, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 66, lineHeight: 1.04, color: "#fff", textShadow: `0 6px 0 ${C.ink}`, opacity: frame >= fJus - 2 ? 1 : 0, scale: String(popSpring(frame, fps, fJus - 2)), transformOrigin: "0 50%" }}>
          LO QUE LE <span style={{ color: frame >= fFal ? PINK_L : "#fff" }}>FALTABA</span>
        </div>
        <div style={{ alignSelf: "flex-start", fontFamily: FONT_HEAD, fontSize: 70, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, #FFFFFF, ${SHIELD_L})`, padding: "0 24px 4px", borderRadius: 14, border: `5px solid ${C.ink}`, rotate: "-3deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px ${SHIELD}88`, opacity: frame >= fRej ? 1 : 0, scale: String(popSpring(frame, fps, fRej)), whiteSpace: "nowrap" }}>
          ↻ PARA REJUGARLO
        </div>
      </div>
      {/* el consejo */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 800, display: "flex", justifyContent: "center" }}>
        <Pill at={fJun - 4} size={36} border={GOLD} glow={GOLD}>
          💡 CONSEJO
        </Pill>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 896, display: "flex", justifyContent: "center", opacity: frame >= fJun ? 1 : 0 }}>
        <Slam at={fJun} from={2.4} dur={5} rotate={5}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 80, lineHeight: 1.12, color: "#fff", background: PINK_GRAD, padding: "0 30px 4px", borderRadius: 16, rotate: "-2deg", border: `6px solid ${C.ink}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${PINK}aa`, whiteSpace: "nowrap" }}>
            JUNTA YA A TU ESCUADRA
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 540, top: 1110, width: 0, height: 0 }}>
        <Starburst at={fEsc + 2} r={300} color={SHIELD} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1050, display: "flex", justifyContent: "center", gap: 26 }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ opacity: frame >= fJun + 4 ? 1 : 0, scale: String(popSpring(frame, fps, fJun + 4 + i * 2)) }}>
            <SquadHex size={112} n={i + 1} on={frame >= fEsc + i * 3} color={i === 0 ? PINK : SHIELD} />
          </div>
        ))}
      </div>
      <Sparks at={fEsc + 12} x={540} y={1100} n={22} seed="hoy" speed={22} colors={["#FFFFFF", SHIELD_L, PINK_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿Lo vas a jugar mañana con amigos? logo de Xbox y mando en 3D + toque en SÍ y en NO
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fMan = w("manana") - 2;
  const fAmi = w("amigos") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const tapA = fAmi + 2; // toca el SÍ
  const tapB = tapA + 10; // y el NO (antes de que entre «TE LEO EN COMENTARIOS»): no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fAmi - 6, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fAmi - 6, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  const line2 = Math.max(2, fMan - 2);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="arena" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.56} tint={SHIELD} />
      <Embers n={18} seed="hz" size={0.55} opacity={0.45} speed={0.7} palette={PINKS} />
      <AiImageNote top={192} />
      <Bar active={4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center" }}>
        <MaskLine delay={0} size={88} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22 }}>
          ¿Lo vas a jugar
        </MaskLine>
        <MaskLine delay={line2} size={88} color={PINK_L} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22, opacity: frame > line2 ? 1 : 0 }}>
          mañana con amigos?
        </MaskLine>
      </div>
      {/* logo de Xbox y el mando en 3D */}
      <Stage3D top={460} height={430} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={SHIELD_L}>
        <Hero3D at={-6} spin={0} sway={0.4} float={0.06} turn={-1.4} position={[-2.1, 0, 0]}>
          <Logo3D slug="xbox" size={2.8} depth={0.3} material="plastic" color={XBOX} />
        </Hero3D>
        <Hero3D at={-2} spin={0} sway={0.45} float={0.06} turn={-1.6} position={[2.0, -0.1, 0]} scale={0.95}>
          <Gamepad3D at={-2} accent={PINK} press={[fAmi + 2, fTe + 2]} />
        </Hero3D>
        <Glow3D color={PINK} size={6} position={[0, 0, -1]} opacity={0.45} />
      </Stage3D>
      <div style={{ position: "absolute", left: 70, right: 70, top: 915, display: "flex", gap: 30, justifyContent: "center" }}>
        {[
          { t: "SÍ", c: YES, at: tapA },
          { t: "NO", c: NO, at: tapB },
        ].map((b, i) => (
          <div
            key={b.t}
            style={{
              position: "relative",
              width: 380,
              height: 160,
              borderRadius: 30,
              background: b.c,
              border: "4px solid #ffffff55",
              color: "#fff",
              fontFamily: FONT_HEAD,
              fontSize: 96,
              lineHeight: "160px",
              textAlign: "center",
              scale: String(popSpring(frame, fps, 6 + i * 4) * press(b.at)),
              boxShadow: `0 10px 0 ${C.ink}, 0 0 ${frame >= b.at && frame < b.at + 12 ? 70 : 36}px ${b.c}`,
            }}
          >
            {b.t}
          </div>
        ))}
      </div>
      <Shockwave at={tapA} x={300} y={995} color="#9BE7A9" max={260} width={18} />
      <Shockwave at={tapB} x={780} y={995} color={NO_L} max={260} width={18} />
      {frame >= fAmi - 6 && frame < tapB + 16 ? <Tap x={tx} y={ty} down={(frame >= tapA - 2 && frame < tapA + 4) || (frame >= tapB - 2 && frame < tapB + 4)} opacity={interpolate(frame, [tapB + 8, tapB + 16], [1, 0], clamp)} /> : null}
      {[0, 1, 2].map((k) => {
        const t0 = fCom + k * 5;
        const p = lerp(frame, t0, t0 + 40, 0, 1, Easing.bezier(0.2, 0.6, 0.4, 1));
        if (frame < t0) return null;
        const x = [160, 900, 240][k];
        return (
          <div key={k} style={{ position: "absolute", left: x - 40, top: 1100 - p * 380, opacity: 1 - p, rotate: `${Math.sin(frame / 6 + k) * 10}deg`, scale: "0.7" }}>
            <CommentBubble w={110} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1112, display: "flex", justifyContent: "center" }}>
        <Slam at={fTe} from={2.4} dur={5} rotate={-8}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 76, lineHeight: 1.15, color: "#fff", background: PINK, padding: "0 30px 4px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${PINK}` }}>
            TE LEO EN COMENTARIOS
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 930, top: 1100, scale: String(frame >= fCom - 2 ? popSpring(frame, fps, fCom - 2) : 0), rotate: `${Math.sin(frame / 5) * 5}deg` }}>
        <CommentBubble w={130} />
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 1226, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 19, lineHeight: 1.3, color: "#fff", opacity: lerp(frame, 10, 20, 0, 0.8) }}>
        Fuentes: Xbox Wire (14 dic. 2026); Halo en X, Gematsu y GameRant (12 dic. 2026)
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#03040d" }}>
    <UhdPhoto dir={IMG} name="arena" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.42} tint={SHIELD} />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 260px 60px rgba(255,46,136,0.35)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 240, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 14 }}>
        <MetalText text="HALO" size={210} top="#FFFFFF" mid={SHIELD_L} bot={SHIELD} shineAt={-100} glow={SHIELD} />
      </div>
      <div style={{ marginTop: -6, fontFamily: FONT_HEAD, fontSize: 58, letterSpacing: "0.14em", color: "#fff", textShadow: `0 5px 0 ${C.ink}, 0 0 30px ${SHIELD}` }}>CAMPAIGN EVOLVED</div>
    </div>
    <Stage3D left={40} top={660} width={1000} height={420} fov={30} camera={[0, 0.3, 10]} fade={0} accent={PINK} light={SHIELD_L}>
      <Hero3D at={-60} spin={0} float={0} position={[-2.2, 0.1, 0.3]} rotation={[0.05, 0.38, 0]}>
        <Logo3D slug="xbox" size={3.1} depth={0.32} material="plastic" color={XBOX} />
      </Hero3D>
      <Hero3D at={-60} spin={0} float={0} position={[2.2, -0.1, 0]} rotation={[0.35, -0.45, 0.1]} scale={1.05}>
        <Gamepad3D at={-60} accent={PINK} />
      </Hero3D>
      <Glow3D color={PINK} size={6} position={[0, 0, -1]} opacity={0.5} />
    </Stage3D>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1110, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 104, lineHeight: 1.1, color: "#fff", background: PINK_GRAD, padding: "0 38px 6px", borderRadius: 24, rotate: "-3deg", boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${PINK}aa`, whiteSpace: "nowrap" }}>
        FIREFIGHT GRATIS
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 62, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, #FFFFFF, ${SHIELD_L})`, padding: "0 34px 4px", borderRadius: 16, rotate: "2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${SHIELD}aa`, whiteSpace: "nowrap" }}>
        15 DIC · 19:00 · HASTA 4 JUGADORES
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", opacity: 0.8 }}>VIDEOJUEGOS · EN MENOS DE 1 MINUTO</div>
    <AiImageNote top={1662} text="IMAGEN DE FONDO GENERADA CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, Enter: warpOut, overlap: TEAR, sfx: null },
  { key: "datos", firstSeg: "datos", C: Datos, Enter: warpIn, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: warpOut, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: warpIn, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: warpOut, overlap: TEAR, sfx: null },
];

const CUT_SFX: Record<string, string> = {
  lema: TRANS_SFX.warp,
  datos: TRANS_SFX.warp,
  util: TRANS_SFX.warp,
  opinion: TRANS_SFX.warp,
  cierre: TRANS_SFX.warp,
};

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const cTap = at("cierre", "amigos"); // = tapA de la escena (fAmi + 2)
  return (
    <>
      {/* gancho: salto «warp» + golpe, «FIREFIGHT», «GRATIS», las oleadas y la escuadra */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.warp} volume={0.42} />
      <Sfx at={at("hook", "manana") - 2} src="pop" volume={0.26} />
      <Sfx at={at("hook", "firefight") - 6} src="riser" volume={0.2} />
      <Sfx at={at("hook", "firefight")} src="impact" volume={0.42} />
      <Sfx at={at("hook", "gratis") - 2} src="stamp" volume={0.36} />
      <Sfx at={at("hook", "oleadas")} src="whoosh" volume={0.28} />
      <Sfx at={at("hook", "4")} src="blip" volume={0.28} />
      <Sfx at={at("hook", "4") + 9} src="blip" volume={0.26} />
      {/* corte «warp» en cada cambio de escena */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("datos") + 14} src="stamp" volume={0.4} />
      <Sfx at={at("datos", "gratis") - 2} src="pop" volume={0.28} />
      <Sfx at={at("datos", "10") - 2} src="tick" volume={0.3} />
      <Sfx at={at("datos", "10") + 10} src="ding" volume={0.24} />
      <Sfx at={at("datos", "9") - 2} src="tick" volume={0.3} />
      <Sfx at={at("datos", "modos")} src="impact" volume={0.3} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "15") - 2} src="blip" volume={0.28} />
      <Sfx at={at("util", "19") - 2} src="stamp" volume={0.38} />
      <Sfx at={at("util", "playstation") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "xbox") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "pc") - 2} src="blip" volume={0.3} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "faltaba")} src="impact" volume={0.32} />
      <Sfx at={at("opinion", "rejugarlo") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("opinion", "junta") - 2} src="stamp" volume={0.36} />
      <Sfx at={at("opinion", "escuadra")} src="shimmer" volume={0.3} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 10} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
