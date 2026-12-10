/**
 * HISTORIA: «Esta noche se entregan The Game Awards, y 6 juegos pelean por el premio al mejor del año»
 * (Videojuegos · 10 dic 2026).
 * - The Game Awards 2026 es el jueves 10 de diciembre en el Peacock Theater de Los Ángeles: previo a las 16:30 PT y gala a
 *   las 17:00 PT = 1:30 y 2:00 de la madrugada del viernes 11 en España peninsular (Gfinity, Dot Esports, Wccftech,
 *   Nintendo Life, LevelUp). Gratis en los canales oficiales: YouTube, Twitch, TikTok, Steam, X… (Gfinity, LevelUp).
 * - Nominados a Juego del Año (anunciados el 17 nov.): 007 First Light, Control Resonant, Grand Theft Auto VI, Phantom
 *   Blade Zero, Resident Evil Requiem y The Legend of Zelda: Ocarina of Time (Gematsu, Hollywood Life, Dexerto).
 * - Detalle útil: a qué hora es en España y dónde verla gratis.
 * - Opinión del canal, dicha como opinión: «GTA 6 lo tiene casi hecho, pero Resident Evil Requiem es el que puede dar la
 *   campanada».
 *
 * Estilo v2 tematizado (gala de premios) y «publicación útil» (README): apertura y cortes «iris» rosas (diafragma de
 * cámara, gala y estrenos); fotos UHD generadas con IA en local (./img.sh: escenario con el trofeo y salón de noche, más
 * gala, neón y orbe del vídeo del 6 dic; parallax 2.5D); 3D (models3d.tsx): trofeo dorado en el gancho, la lista y la
 * miniatura, logo de Rockstar Games en la opinión y logos de YouTube, Twitch y TikTok en «lo útil»; lista de nominados que
 * entran y se marcan al nombrarlos, reloj de las 2:00, luna del viernes, campana que suena en «la campanada» y dos efectos
 * gta-fx en español (sello «CONFIRMADO · The Game Awards · nominados oficiales» y misión «Lo útil · Gala en España →
 * Viernes a las 2:00»).
 * Logos reales: node src/tools/logos.mjs rockstargames youtube=logos:youtube-icon twitch=logos:twitch tiktok=logos:tiktok-icon
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Hero3D, Logo3D, Stage3D, Trophy3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, makeEnter, PixelBurst, TRANS_SFX } from "./transitions";

const IMG = "2026-12-10-videojuegos"; // escenario (trofeo bajo los focos) y noche (salón con la tele encendida): ./img.sh de hoy
const IMG_GALA = "2026-12-06-videojuegos-2"; // gala, neón y orbe: fotos de ./img.sh del vídeo de The Game Awards del 6 dic

const DATE = "10 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="VIDEOJUEGOS" date={DATE} />;
const PINK = "#FF2E88";
const PINK_L = "#FF8FC2";
const PINK_XL = "#FFD1E6";
const GOLD = "#FFC94A";
const GOLD_L = "#FFE7A3";
const VIOLET = "#9B5CFF";
const PINKS: [string, string, string] = ["#FFFFFF", PINK_L, PINK];
const GOLDS: [string, string, string] = ["#FFFFFF", GOLD_L, GOLD];

// transiciones del tema: diafragma («iris») rosa, el de la gala y los estrenos
const Open = makeEnter("iris", 1, PINK, PINK_L, -3);
const irisIn = makeEnter("iris", 1, PINK, PINK_L);
const irisOut = makeEnter("iris", -1, PINK, PINK_L);

const GAMES = [
  { q: "gta", t: "GTA 6" },
  { q: "resident", t: "RESIDENT EVIL REQUIEM" },
  { q: "zelda", t: "ZELDA: OCARINA OF TIME" },
  { q: "007", t: "007 FIRST LIGHT" },
  { q: "control", t: "CONTROL RESONANT" },
  { q: "phantom", t: "PHANTOM BLADE ZERO" },
];

const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(22,4,18,0.88)",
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

// ---------- iconos ----------
const CheckIcon: React.FC<{ size: number; color?: string; draw?: number }> = ({ size, color = C.ink, draw = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none", overflow: "visible" }}>
    <path d="M 8 21 L 17 30 L 33 11" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
  </svg>
);

/** Casilla: vacía y, con `draw`, marcada. */
const TickBox: React.FC<{ size: number; draw: number; color?: string }> = ({ size, draw, color = PINK }) => (
  <div style={{ width: size, height: size, flex: "none", borderRadius: size * 0.18, background: draw > 0 ? color : "rgba(255,255,255,0.1)", border: `4px solid ${draw > 0 ? "#fff" : "rgba(255,255,255,0.6)"}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: draw > 0 ? `0 0 26px ${color}` : "none" }}>
    <CheckIcon size={size * 0.78} color="#fff" draw={draw} />
  </div>
);

const PinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <circle cx={20} cy={14} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} />
    <circle cx={16.5} cy={10.5} r={3} fill="#fff" opacity={0.8} />
    <path d="M 20 24 L 20 38" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

const ClockIcon: React.FC<{ size: number; ang?: number }> = ({ size, ang = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <circle cx={20} cy={20} r={16} fill="#fff" stroke={C.ink} strokeWidth={3} />
    <path d="M 20 9 V 20" stroke={C.ink} strokeWidth={3.4} strokeLinecap="round" transform={`rotate(${ang} 20 20)`} />
    <path d="M 20 20 L 27 24" stroke={PINK} strokeWidth={3.4} strokeLinecap="round" />
    <circle cx={20} cy={20} r={2.6} fill={C.ink} />
  </svg>
);

const MoonIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ flex: "none" }}>
    <path d="M 64 10 A 42 42 0 1 0 90 66 A 34 34 0 1 1 64 10 Z" fill={GOLD} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={74} cy={24} r={4} fill="#fff" />
    <circle cx={86} cy={42} r={3} fill="#fff" />
  </svg>
);

const CrownIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 0.8} viewBox="0 0 50 40" style={{ flex: "none" }}>
    <path d="M 4 34 L 8 10 L 18 22 L 25 6 L 32 22 L 42 10 L 46 34 Z" fill={GOLD} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
    <circle cx={25} cy={6} r={3.5} fill="#fff" stroke={C.ink} strokeWidth={2} />
  </svg>
);

/** Campana dorada: se balancea y suena (ondas) a partir de `at` — «dar la campanada». */
const Bell: React.FC<{ size: number; at: number }> = ({ size, at }) => {
  const frame = useCurrentFrame();
  const t = Math.max(0, frame - at);
  const swing = frame >= at ? Math.sin(t / 2.2) * 24 * Math.exp(-t / 40) : 0;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      {[0, 1, 2].map((k) => {
        const p = ((t + k * 7) % 21) / 21;
        return frame >= at ? (
          <div key={k} style={{ position: "absolute", left: size / 2 - size * (0.4 + p * 0.5), top: size / 2 - size * (0.4 + p * 0.5), width: size * (0.8 + p), height: size * (0.8 + p), borderRadius: "50%", border: `6px solid ${GOLD_L}`, opacity: (1 - p) * 0.8 }} />
        ) : null;
      })}
      <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: "absolute", inset: 0, rotate: `${swing}deg`, transformOrigin: "50% 8%", overflow: "visible" }}>
        <circle cx={50} cy={8} r={6} fill={GOLD} stroke={C.ink} strokeWidth={4} />
        <path d="M 50 12 C 28 12 24 36 22 58 C 20 72 12 76 10 82 L 90 82 C 88 76 80 72 78 58 C 76 36 72 12 50 12 Z" fill={GOLD} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 34 30 C 32 40 31 50 30 60" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.7} fill="none" />
        <circle cx={50} cy={90} r={8} fill={GOLD_L} stroke={C.ink} strokeWidth={4} />
      </svg>
    </div>
  );
};

/** Fila de la lista: casilla + nombre del juego; aparece al nombrarlo y se marca. */
const GameRow: React.FC<{ at: number; t: string; y: number; hi?: boolean; size?: number; x?: number; w?: number; pick?: boolean }> = ({ at, t, y, hi = false, size = 64, x = 80, w = 920, pick }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = frame >= at ? popSpring(frame, fps, at) : 0;
  // `pick` (cierre): casilla vacía salvo la del favorito que va cambiando; sin `pick`, se marca al nombrarlo
  const draw = pick === undefined ? interpolate(frame, [at + 3, at + 9], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) }) : pick ? 1 : 0;
  const flash = interpolate(frame, [at, at + 4, at + 14], [0, 1, 0], clamp);
  const slide = interpolate(frame, [at, at + 8], [-60, 0], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: size + 46, opacity: s > 0 ? 1 : 0, scale: String(0.7 + 0.3 * s), translate: `${slide}px 0`, transformOrigin: "0 50%" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 24, background: hi ? "rgba(255,46,136,0.28)" : "rgba(22,4,18,0.84)", border: `3px solid ${flash > 0.05 || hi ? PINK_L : "rgba(255,143,194,0.45)"}`, boxShadow: `0 8px 0 ${C.ink}, 0 0 ${18 + 40 * flash}px ${PINK}${hi ? "" : "88"}` }} />
      <div style={{ position: "absolute", left: 22, top: 0, bottom: 0, right: 22, display: "flex", alignItems: "center", gap: 24 }}>
        <TickBox size={size + 8} draw={draw} />
        <div style={{ fontFamily: FONT_HEAD, fontSize: size, lineHeight: 1.1, color: "#fff", whiteSpace: "nowrap", textShadow: `0 4px 0 ${C.ink}` }}>{t}</div>
      </div>
    </div>
  );
};

// =====================================================================
// 1. GANCHO — se abre con el diafragma rosa: «ESTA NOCHE» cae, «SE ENTREGAN», el trofeo dorado en 3D, «THE GAME AWARDS
//    2026», «6 JUEGOS» y «PREMIO AL MEJOR JUEGO DEL AÑO»
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fNoc = Math.max(0, w("noche") - 2);
  const fEnt = w("entregan") - 2;
  const fTga = w("the") - 2;
  const f6 = w("6") - 2;
  const fJue = w("juegos") - 2;
  const fPel = w("pelean") - 2;
  const fMej = w("mejor") - 2;
  const shA = useShake(fEnt, 9, 14);
  const shB = useShake(f6, 10, 16);
  const z = punch(frame, fps, fEnt, 0.04) * punch(frame, fps, f6, 0.05);
  return (
    <AbsoluteFill style={{ background: "#12030e" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          {/* foto algo desenfocada (profundidad de campo): el trofeo 3D manda sobre el de la foto */}
          <AbsoluteFill style={{ filter: "blur(3px)", scale: "1.03" }}>
            <UhdPhoto dir={IMG} name="escenario" dur={dur} zoom={[1.08, 1.22]} par={[-30, 28]} dim={0.5} tint={PINK} />
          </AbsoluteFill>
          <Embers n={30} seed="tgn" size={0.8} opacity={0.6} speed={0.9} palette={GOLDS} />
          <Glint at={f6 + 2} color={PINK_XL} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* «ESTA NOCHE» cae desde el primer fotograma */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 226, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <MetalText text="ESTA NOCHE" size={140} top="#FFFFFF" mid={PINK_XL} bot={PINK_L} shineAt={fNoc + 4} glow={PINK} />
          </Slam>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 394, display: "flex", justifyContent: "center", opacity: frame >= fEnt ? 1 : 0 }}>
          <Slam at={fEnt} from={2.6} dur={5} rotate={-8}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 92, lineHeight: 1.1, color: "#fff", background: PINK, padding: "0 34px 6px", borderRadius: 20, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px ${PINK}` }}>SE ENTREGAN</div>
          </Slam>
        </div>
        {/* trofeo dorado en 3D */}
        <Stage3D top={540} height={420} fov={28} camera={[0, 0.25, 10]} fade={0} accent={GOLD} light={GOLD_L}>
          <Hero3D at={fTga} spin={0.03} float={0.06} turn={-2.4} scale={1.15} flips={[f6, fMej]}>
            <Trophy3D at={fTga} accent={GOLD} />
          </Hero3D>
        </Stage3D>
        <Shockwave at={fTga + 2} x={540} y={750} color={GOLD_L} max={360} width={16} />
        {/* «THE GAME AWARDS 2026» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 962 }}>
          <Pill at={fTga} size={44} border={GOLD_L} glow={GOLD}>
            THE GAME AWARDS 2026
          </Pill>
        </div>
        {/* «6 JUEGOS» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1052, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
          <div style={{ position: "relative", opacity: frame >= f6 ? 1 : 0 }}>
            <Starburst at={f6} r={170} color={PINK_L} />
            <Slam at={f6} from={3} dur={5} rotate={10}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 124, lineHeight: 1, color: "#fff", background: PINK, padding: "0 30px 6px", borderRadius: 22, rotate: "4deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px ${PINK}` }}>6</div>
            </Slam>
          </div>
          <div style={{ opacity: frame >= fJue ? 1 : 0 }}>
            <Slam at={fJue} from={2.2} dur={5} rotate={-4}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 92, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 30px 4px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px rgba(255,210,63,0.6)`, whiteSpace: "nowrap" }}>
                {frame >= fPel ? "JUEGOS EN LUCHA" : "JUEGOS"}
              </div>
            </Slam>
          </div>
        </div>
        {/* «PREMIO AL MEJOR JUEGO DEL AÑO» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1198 }}>
          <Pill at={fMej} size={36} bg={PINK} border="#ffffff" glow={PINK}>
            PREMIO AL MEJOR JUEGO DEL AÑO
          </Pill>
        </div>
        <Shockwave at={fEnt} x={540} y={450} color={PINK_L} max={460} />
        <Sparks at={fEnt} x={540} y={450} n={26} seed="tgs" speed={24} colors={["#FFFFFF", PINK_L, GOLD_L]} />
        <Sparks at={f6} x={360} y={1110} n={30} seed="tg6" speed={26} colors={["#FFFFFF", PINK_L, PINK, GOLD_L]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="10 DIC 2026" />
      </div>
      <WhiteFlash at={f6} peak={0.3} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro rosa sobre el escenario desenfocado)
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
        <UhdPhoto dir={IMG} name="escenario" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={PINK} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#1a0614" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#4a1238" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={PINK} strokeWidth="34" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${PINK})` }} />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          {[5, 4, 3, 2, 1].map((k) => (
            <line key={k} x1="280" y1="280" x2="280" y2="112" stroke={PINK_L} strokeWidth="10" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
          ))}
          <line x1="280" y1="280" x2="280" y2="110" stroke={C.yellow} strokeWidth="10" strokeLinecap="round" transform={`rotate(${ang} 280 280)`} />
          <circle cx="280" cy="280" r="18" fill={C.yellow} />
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
      <CircleMark at={fMenos + 2} w={530} h={248} color={GOLD_L} width={10} style={{ left: 528, top: 1036 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. LOS NOMINADOS — sello gta-fx «CONFIRMADO · The Game Awards · nominados oficiales»; la lista con los seis juegos, que
//    entran y se marcan al nombrarlos, y el trofeo girando
// =====================================================================
const ROW_Y = 340;
const ROW_STEP = 116;

const Nominados: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("nominados", q, startMs);
  const ats = GAMES.map((g, i) => (i === 0 ? Math.max(2, w(g.q) - 2) : w(g.q) - 2));
  const fLast = ats[GAMES.length - 1];
  const stampFrom = 2;
  const stampLen = 76;
  const sh = useShake(fLast + 4, 9, 14);
  const trophyAt = stampFrom + stampLen - 4; // el trofeo entra cuando se va el sello y gira al nombrar al último
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, ats[0], 0.02) * punch(frame, fps, fLast + 4, 0.03)) }}>
      <UhdPhoto dir={IMG_GALA} name="gala" dur={dur} zoom={[1.15, 1.25]} par={[24, -22]} dim={0.62} tint={VIOLET} />
      <Embers n={18} seed="tgf" size={0.6} opacity={0.5} speed={0.6} palette={PINKS} />
      <AiImageNote top={192} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 60, lineHeight: 1.15, color: C.ink, background: GOLD_L, padding: "0 30px 4px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px ${GOLD}88` }}>NOMINADOS A JUEGO DEL AÑO</div>
      </div>
      {GAMES.map((g, i) => (
        <GameRow key={g.t} at={ats[i]} t={g.t} y={ROW_Y + i * ROW_STEP} size={g.t.length > 16 ? 54 : 60} />
      ))}
      {/* sello gta-fx traducido: «CONFIRMADO · Fuente: The Game Awards · nominados oficiales · 17 nov. 2026» */}
      <GtaFx name="vg10-sello" from={stampFrom} durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))} style={{ scale: "0.7", transformOrigin: "66px 1413px", translate: "0 -100px" }} />
      {/* el trofeo, cuando ya están los seis */}
      <Stage3D top={1036} height={250} width={420} left={330} fov={28} camera={[0, 0.25, 10]} fade={0} accent={GOLD} light={GOLD_L}>
        <Hero3D at={trophyAt} spin={0.05} float={0.05} turn={-2.4} scale={1.25} flips={[fLast + 4]}>
          <Trophy3D at={trophyAt} accent={GOLD} />
        </Hero3D>
      </Stage3D>
      {ats.map((a, i) => (
        <PixelBurst key={i} at={a + 3} x={160} y={ROW_Y + i * ROW_STEP + 52} seed={`tgp${i}`} n={14} colors={["#FFFFFF", PINK_L, PINK, GOLD_L]} />
      ))}
      <Shockwave at={trophyAt + 2} x={540} y={1160} color={GOLD_L} max={300} width={16} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — misión gta-fx «Lo útil · Gala en España → Viernes a las 2:00»; España, 2:00 de la madrugada, viernes; gratis
//    en YouTube, Twitch y TikTok (logos reales en 3D)
// =====================================================================
const StepCard: React.FC<{ at: number; x: number; icon: React.ReactNode; t: string; sub: string; hi?: boolean }> = ({ at, x, icon, t, sub, hi = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = frame >= at ? popSpring(frame, fps, at) : 0;
  return (
    <div style={{ position: "absolute", left: x, top: 744, width: 290, height: 220, borderRadius: 26, background: hi ? PINK : "rgba(22,4,18,0.88)", border: `3px solid ${hi ? "#fff" : PINK_L}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 ${hi ? 50 : 26}px ${PINK}${hi ? "" : "88"}`, opacity: s > 0 ? 1 : 0, scale: String(s), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
      {icon}
      <div style={{ fontFamily: FONT_HEAD, fontSize: 52, lineHeight: 1.05, color: "#fff", textAlign: "center", textShadow: `0 4px 0 ${C.ink}`, whiteSpace: "nowrap" }}>{t}</div>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 800, fontSize: 24, color: hi ? "#fff" : PINK_XL, whiteSpace: "nowrap" }}>{sub}</div>
    </div>
  );
};

const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("util", q, startMs);
  const fUti = Math.max(0, w("util") - 2);
  const fEsp = w("espana") - 2;
  const f2 = w("las2") - 2;
  const fVie = w("viernes") - 2;
  const fGra = w("gratis") - 2;
  const fYt = w("youtube") - 2;
  const fTw = w("twitch") - 2;
  const fTt = w("tiktok") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const sh = useShake(f2 + 2, 10, 16);
  const hand = interpolate(frame, [f2, f2 + 14], [0, 420], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, f2 + 2, 0.04)) }}>
      <UhdPhoto dir={IMG} name="noche" dur={dur} zoom={[1.05, 1.18]} par={[-24, 24]} dim={0.5} tint={PINK} />
      {/* sombra abajo para que los subtítulos no se pierdan sobre las palomitas */}
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(10,2,8,0) 62%, rgba(10,2,8,0.72) 72%, rgba(10,2,8,0.85) 100%)" }} />
      <Embers n={14} seed="tgu" size={0.55} opacity={0.45} speed={0.5} palette={PINKS} />
      <AiImageNote top={192} />
      <Bar active={2} />
      {/* etiqueta «LO ÚTIL» (consejo de TikTok: detalles útiles) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* misión gta-fx traducida: «Lo útil · Gala en España» → «Viernes a las 2:00» */}
      <GtaFx name="vg10-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* en la tele, cuando se va la misión: «THE GAME AWARDS 2026 · 2:00» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, opacity: interpolate(frame, [fxFrom + fxLen - 6, fxFrom + fxLen + 2], [0, 1], clamp), scale: String(interpolate(frame, [fxFrom + fxLen - 6, fxFrom + fxLen + 4], [0.9, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) })) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", letterSpacing: "0.08em" }}>
          <div style={{ width: 22, height: 22, borderRadius: "50%", background: C.red, boxShadow: `0 0 18px ${C.red}`, opacity: 0.55 + 0.45 * Math.sin(frame / 3) }} />
          THE GAME AWARDS 2026
        </div>
        <MetalText text="2:00" size={170} top="#FFFFFF" mid={PINK_XL} bot={PINK_L} shineAt={fxFrom + fxLen + 4} glow={PINK} />
      </div>
      {/* España · 2:00 de la madrugada · viernes 11 */}
      <StepCard at={fEsp} x={80} icon={<PinIcon size={84} />} t="ESPAÑA" sub="hora peninsular" />
      <StepCard at={f2} x={395} icon={<ClockIcon size={88} ang={hand} />} t="A LAS 2:00" sub="de la madrugada" hi />
      <StepCard at={fVie} x={710} icon={<MoonIcon size={84} />} t="VIERNES 11" sub="previo a la 1:30" />
      <CircleMark at={f2 + 6} w={330} h={260} color={GOLD_L} width={9} style={{ left: 375, top: 724 }} />
      {/* gratis en YouTube, Twitch y TikTok: logos reales en 3D */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 996, display: "flex", justifyContent: "center", opacity: frame >= fGra ? 1 : 0, scale: String(popSpring(frame, fps, fGra)) }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 62, color: C.ink, background: GOLD_L, padding: "0 26px 4px", borderRadius: 14, rotate: "-3deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px ${GOLD}` }}>GRATIS EN</div>
      </div>
      <Stage3D top={1080} height={180} width={300} left={60} fov={26} camera={[0, 0, 10]} fade={0} accent="#FF0000" light="#FFB3B3">
        <Hero3D at={fYt} spin={0} sway={0.5} float={0.05} turn={-1.2} flips={[fYt + 2]}>
          <Logo3D slug="youtube" size={4.0} />
        </Hero3D>
      </Stage3D>
      <Stage3D top={1080} height={180} width={300} left={390} fov={26} camera={[0, 0, 10]} fade={0} accent="#9146FF" light="#D6C2FF">
        <Hero3D at={fTw} spin={0} sway={0.5} float={0.05} turn={-1.2} flips={[fTw + 2]}>
          <Logo3D slug="twitch" size={3.5} />
        </Hero3D>
      </Stage3D>
      <Stage3D top={1080} height={180} width={300} left={720} fov={26} camera={[0, 0, 10]} fade={0} accent="#25F4EE" light="#FE2C55">
        <Hero3D at={fTt} spin={0} sway={0.5} float={0.05} turn={-1.2} flips={[fTt + 2]}>
          <Logo3D slug="tiktok" size={3.5} />
        </Hero3D>
      </Stage3D>
      <Shockwave at={f2 + 2} x={540} y={854} color={PINK_L} max={320} />
      <Sparks at={f2 + 2} x={540} y={854} n={24} seed="tg2" speed={22} colors={["#FFFFFF", PINK_L, GOLD_L]} />
      <Shockwave at={fVie + 2} x={855} y={854} color={GOLD_L} max={260} width={16} />
      <Sparks at={fGra} x={540} y={1030} n={20} seed="tgg" speed={20} colors={["#FFFFFF", GOLD_L, PINK_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — GTA 6 lo tiene casi hecho (logo de Rockstar en 3D y corona), pero Resident Evil Requiem puede dar la
//    campanada (la campana dorada suena)
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("opinion", q, startMs);
  const fGta = Math.max(0, w("gta") - 2);
  const fCas = w("casi") - 2;
  const fPer = w("pero") - 2;
  const fRes = w("resident") - 2;
  const fCam = w("campanada") - 2;
  const sh = useShake(fPer, 10, 16);
  const shC = useShake(fCam, 10, 16);
  const fade = interpolate(frame, [fPer - 4, fPer + 3], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shC.x}px ${sh.y + shC.y}px`, scale: String(punch(frame, fps, fPer, 0.05) * punch(frame, fps, fCam, 0.04)) }}>
      <UhdPhoto dir={IMG_GALA} name="neon" dur={dur} zoom={[1.08, 1.2]} par={[24, -22]} dim={0.5} tint={VIOLET} />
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
      {/* GTA 6, casi hecho: logo real de Rockstar Games en 3D + corona */}
      <div style={{ position: "absolute", inset: 0, opacity: fade }}>
        <Stage3D top={350} height={340} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={PINK_XL}>
          <Hero3D at={fGta} spin={0} sway={0.5} float={0.05} turn={-1.6} flips={[fCas]}>
            <Logo3D slug="rockstargames" size={3.7} />
          </Hero3D>
        </Stage3D>
        <div style={{ position: "absolute", left: 0, right: 0, top: 700, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, opacity: frame >= fCas ? 1 : 0 }}>
          <Slam at={fCas} from={2.4} dur={5} rotate={-6}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT_HEAD, fontSize: 80, lineHeight: 1.1, color: C.ink, background: GOLD_L, padding: "0 30px 4px 18px", borderRadius: 16, rotate: "-3deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 60px ${GOLD}` }}>
              <CrownIcon size={84} />
              GTA 6: CASI HECHO
            </div>
          </Slam>
        </div>
      </div>
      {/* «PERO…» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center", opacity: frame >= fPer ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fPer} r={240} color={PINK_L} />
          <Slam at={fPer} from={2.6} dur={6} rotate={-5}>
            <MetalText text="PERO…" size={150} top="#FFFFFF" mid={PINK_XL} bot={PINK_L} shineAt={fPer + 8} glow={PINK} />
          </Slam>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 580, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <MaskLine delay={fRes} size={96} color={PINK_L} shadow={C.ink}>
          RESIDENT EVIL
        </MaskLine>
        <MaskLine delay={fRes + 4} size={96} shadow={C.ink}>
          REQUIEM
        </MaskLine>
      </div>
      {/* la campana suena: «puede dar la campanada» */}
      <div style={{ position: "absolute", left: 540 - 110, top: 820, scale: String(frame >= fRes + 6 ? popSpring(frame, fps, fRes + 6) : 0), filter: `drop-shadow(0 0 24px ${GOLD})` }}>
        <Bell size={220} at={fCam} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1100 }}>
        <Pill at={fCam} size={46} bg={PINK} border="#ffffff" glow={PINK}>
          PUEDE DAR LA CAMPANADA
        </Pill>
      </div>
      <Shockwave at={fPer} x={540} y={450} color={PINK_L} max={460} />
      <Sparks at={fPer} x={540} y={450} n={30} seed="tgo" speed={26} colors={["#FFFFFF", PINK_L, GOLD_L]} />
      <Sparks at={fCas} x={540} y={760} n={22} seed="tgc" speed={22} colors={["#FFFFFF", GOLD_L, GOLD]} />
      <Shockwave at={fCam} x={540} y={930} color={GOLD_L} max={420} width={18} />
      <Sparks at={fCam} x={540} y={930} n={28} seed="tgb" speed={24} colors={["#FFFFFF", GOLD_L, GOLD, PINK_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿Cuál crees que gana? la lista de los seis con la casilla activa que va cambiando; «TE LEO EN COMENTARIOS»
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fGan = w("gana") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const sh = useShake(fTe, 8, 12);
  const cyc = Math.max(0, Math.floor((frame - 4) / 5)) % GAMES.length; // la casilla «activa» va cambiando: ¿cuál gana?
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG_GALA} name="orbe" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.55} tint={PINK} />
      <Embers n={16} seed="tgz" size={0.55} opacity={0.45} speed={0.5} palette={PINKS} />
      <AiImageNote top={192} />
      <Bar active={4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center" }}>
        <MaskLine delay={0} size={96} shadow={C.ink}>
          ¿Cuál crees
        </MaskLine>
        <MaskLine delay={Math.max(1, fGan - 4)} size={96} color={PINK_L} shadow={C.ink}>
          que gana?
        </MaskLine>
      </div>
      {GAMES.map((g, i) => (
        <GameRow key={g.t} at={2 + i * 2} t={g.t} y={486 + i * 92} size={42} x={150} w={780} hi={frame < fTe && cyc === i} pick={frame < fTe && cyc === i} />
      ))}
      {/* burbujas de comentario que suben (detrás del rótulo) */}
      {[0, 1, 2].map((k) => {
        const t0 = fCom + k * 5;
        const p = lerp(frame, t0, t0 + 40, 0, 1, Easing.bezier(0.2, 0.6, 0.4, 1));
        if (frame < t0) return null;
        const x = [160, 900, 240][k];
        return (
          <div key={k} style={{ position: "absolute", left: x - 40, top: 1080 - p * 380, opacity: 1 - p, rotate: `${Math.sin(frame / 6 + k) * 10}deg`, scale: "0.7" }}>
            <CommentBubble w={110} />
          </div>
        );
      })}
      {/* toque final: lluvia de casillas marcadas, cada uno con su favorito (detrás del rótulo) */}
      {Array.from({ length: 14 }, (_, k) => {
        const t0 = fTe - 4 + Math.floor(random(`tgv${k}`) * 10);
        if (frame < t0) return null;
        const p = interpolate(frame, [t0, t0 + 30], [0, 1], { ...clamp, easing: Easing.bezier(0.2, 0.6, 0.4, 1) });
        const x = 90 + random(`tgx${k}`) * 860;
        return (
          <div key={k} style={{ position: "absolute", left: x - 26, top: 1240 - p * 260, opacity: 1 - p, scale: String(0.5 + random(`tgs${k}`) * 0.4), rotate: `${(random(`tgr${k}`) - 0.5) * 30}deg` }}>
            <TickBox size={52} draw={1} color={k % 3 === 0 ? VIOLET : PINK} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1072, display: "flex", justifyContent: "center" }}>
        <Slam at={fTe} from={2.4} dur={5} rotate={-8}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1.15, color: "#fff", background: PINK, padding: "0 30px 4px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${PINK}` }}>
            TE LEO EN COMENTARIOS
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 930, top: 1050, scale: String(frame >= fCom - 2 ? popSpring(frame, fps, fCom - 2) : 0), rotate: `${Math.sin(frame / 5) * 5}deg` }}>
        <CommentBubble w={120} />
      </div>
      <Shockwave at={fTe} x={540} y={1120} color={PINK_L} max={360} width={18} />
      <div style={{ position: "absolute", left: 50, right: 50, top: 1200, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 19, lineHeight: 1.3, color: "#fff", opacity: lerp(frame, 10, 20, 0, 0.8) }}>
        Fuentes: The Game Awards (nominados, 17 nov. 2026), Gematsu, Hollywood Life, Gfinity y Dot Esports · Gala: 17:00 PT = 2:00 en la península
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#12030e" }}>
    <UhdPhoto dir={IMG} name="escenario" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.42} tint={PINK} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 26 }}>
        <MetalText text="ESTA NOCHE" size={200} top="#FFFFFF" mid={PINK_XL} bot={PINK_L} shineAt={-100} glow={PINK} />
      </div>
    </div>
    <Stage3D top={640} height={600} fov={28} camera={[0, 0.25, 10]} fade={0} accent={GOLD} light={GOLD_L}>
      <Hero3D at={-60} spin={0} float={0} rotation={[0.05, 0.5, 0]} scale={1.3}>
        <Trophy3D at={-60} accent={GOLD} />
      </Hero3D>
    </Stage3D>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1270, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: FONT_HEAD, fontSize: 100, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 40px 4px 24px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)`, whiteSpace: "nowrap" }}>
        <CrownIcon size={96} />
        ¿QUIÉN GANA?
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 64, lineHeight: 1.1, color: "#fff", background: PINK, padding: "0 30px 4px", borderRadius: 14, rotate: "2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 50px ${PINK}` }}>EN ESPAÑA, A LAS 2:00</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", opacity: 0.85 }}>
      THE GAME AWARDS 2026 · 6 NOMINADOS AL GOTY
    </div>
    <AiImageNote top={1662} text="IMAGEN DE FONDO GENERADA CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, Enter: irisIn, overlap: TEAR, sfx: null },
  { key: "nominados", firstSeg: "nominados", C: Nominados, Enter: irisOut, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: irisIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: irisOut, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: irisIn, overlap: TEAR, sfx: null },
];

const CUT_SFX: Record<string, string> = { lema: TRANS_SFX.iris, nominados: TRANS_SFX.iris, util: TRANS_SFX.iris, opinion: TRANS_SFX.iris, cierre: TRANS_SFX.iris };

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  return (
    <>
      {/* gancho: diafragma + golpe, «se entregan», el trofeo, «6 juegos» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.iris} volume={0.42} />
      <Sfx at={at("hook", "entregan") - 2} src="stamp" volume={0.42} />
      <Sfx at={at("hook", "the") - 2} src="riser" volume={0.2} />
      <Sfx at={at("hook", "6") - 2} src="impact" volume={0.42} />
      <Sfx at={at("hook", "juegos") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("hook", "mejor") - 2} src="pop" volume={0.3} />
      {/* corte en cada cambio de escena: diafragma */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("nominados") + 14} src="stamp" volume={0.4} />
      {GAMES.map((g) => (
        <Sfx key={g.q} at={at("nominados", g.q) + 1} src="blip" volume={0.3} />
      ))}
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "espana") - 2} src="pop" volume={0.3} />
      <Sfx at={at("util", "las2") - 2} src="impact" volume={0.4} />
      <Sfx at={at("util", "viernes") - 2} src="stamp" volume={0.36} />
      <Sfx at={at("util", "gratis") - 2} src="cash" volume={0.26} />
      <Sfx at={at("util", "youtube") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "twitch") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "tiktok") - 2} src="pop" volume={0.28} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "casi") - 2} src="stamp" volume={0.36} />
      <Sfx at={at("opinion", "pero") - 2} src="impact" volume={0.42} />
      <Sfx at={at("opinion", "resident") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("opinion", "campanada") - 2} src="ding" volume={0.4} />
      <Sfx at={at("cierre", "gana") - 2} src="blip" volume={0.3} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
