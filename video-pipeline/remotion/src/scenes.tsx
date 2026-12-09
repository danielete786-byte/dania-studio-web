/**
 * HISTORIA: «Últimas horas para votar el premio del público de The Game Awards, y solo quedan cinco juegos»
 * (Videojuegos · 9 dic 2026).
 * - The Game Awards anunció el 8 de diciembre (cuenta oficial en X) los cinco finalistas de la última ronda del premio del
 *   público («Players' Voice»): Grand Theft Auto VI, Pragmata, Resident Evil Requiem, The Legend of Zelda: Ocarina of Time y
 *   Wuthering Waves. En esta ronda se vota a un solo juego, en la web oficial, hasta el miércoles 9 a las 18:00 PT
 *   (21:00 ET) = 03:00 del jueves 10 en España peninsular (LevelUp, Nintendo Life, Keengamer, Beebom, Pixel Twelve).
 * - La gala es el jueves 10 en Los Ángeles: en España, la madrugada del viernes 11; gratis en YouTube y Twitch, entre
 *   otros canales oficiales (Gfinity, Dot Esports, Wccftech; ya verificado para el vídeo del 6 dic).
 * - Detalle útil: dónde y cómo votar (web oficial, un solo juego), hasta qué hora y cuándo y dónde ver la gala.
 * - Opinión del canal, dicha como opinión: «GTA 6 parte como favorito, pero este premio lo ganan las comunidades que más se
 *   movilizan».
 *
 * Estilo v2 tematizado (gala de premios + votación) y «publicación útil» (README): apertura y cortes «iris» rosas
 * (transitions.tsx: diafragma de cámara, gala y estrenos); fotos UHD generadas con IA en local (./img.sh: la urna nueva de
 * este vídeo y la gala, el salón y el bulevar de neón del vídeo del 6 dic; parallax 2.5D); 3D (models3d.tsx): trofeo
 * dorado en el gancho, la lista y la miniatura, logo de Rockstar Games en la opinión y logos de YouTube y Twitch en «lo
 * útil»; papeletas con casilla que se marcan, reloj de cierre, calendario del viernes, lluvia de votos y dos efectos
 * gta-fx en español (sello «CONFIRMADO · The Game Awards · 8 dic. 2026» y misión «Lo útil · Vota ya → Antes de las 3:00»).
 * Logos reales: node src/tools/logos.mjs rockstargames youtube=logos:youtube-icon twitch=logos:twitch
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

const IMG = "2026-12-09-videojuegos"; // la urna: ./img.sh stories/2026-12-09-videojuegos (prompt en script.json → "imagenes")
const IMG_GALA = "2026-12-06-videojuegos-2"; // gala, salón y neón, del vídeo de The Game Awards del 6 dic

const DATE = "9 DIC";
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
  { q: "pragmata", t: "PRAGMATA" },
  { q: "resident", t: "RESIDENT EVIL REQUIEM" },
  { q: "zelda", t: "ZELDA: OCARINA OF TIME" },
  { q: "wuthering", t: "WUTHERING WAVES" },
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

/** Casilla de papeleta: vacía y, con `draw`, marcada. */
const BallotBox: React.FC<{ size: number; draw: number; color?: string }> = ({ size, draw, color = PINK }) => (
  <div style={{ width: size, height: size, flex: "none", borderRadius: size * 0.18, background: draw > 0 ? color : "rgba(255,255,255,0.1)", border: `4px solid ${draw > 0 ? "#fff" : "rgba(255,255,255,0.6)"}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: draw > 0 ? `0 0 26px ${color}` : "none" }}>
    <CheckIcon size={size * 0.78} color="#fff" draw={draw} />
  </div>
);

const PinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={14} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} />
    <circle cx={16.5} cy={10.5} r={3} fill="#fff" opacity={0.8} />
    <path d="M 20 24 L 20 38" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

const GlobeIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <circle cx={20} cy={20} r={16} fill={VIOLET} stroke="#fff" strokeWidth={3} />
    <path d="M 4 20 H 36 M 20 4 C 12 12 12 28 20 36 M 20 4 C 28 12 28 28 20 36 M 7 12 H 33 M 7 28 H 33" fill="none" stroke="#fff" strokeWidth={2.2} />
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
  <svg width={size} height={size} viewBox="0 0 100 100">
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

/** Fila de la papeleta: casilla + nombre del juego; aparece al nombrarlo y se marca. */
const GameRow: React.FC<{ at: number; t: string; y: number; hi?: boolean; size?: number; x?: number; w?: number }> = ({ at, t, y, hi = false, size = 64, x = 80, w = 920 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = frame >= at ? popSpring(frame, fps, at) : 0;
  const draw = interpolate(frame, [at + 3, at + 9], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const flash = interpolate(frame, [at, at + 4, at + 14], [0, 1, 0], clamp);
  const slide = interpolate(frame, [at, at + 8], [-60, 0], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: size + 52, opacity: s > 0 ? 1 : 0, scale: String(0.7 + 0.3 * s), translate: `${slide}px 0`, transformOrigin: "0 50%" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 24, background: hi ? "rgba(255,46,136,0.28)" : "rgba(22,4,18,0.84)", border: `3px solid ${flash > 0.05 || hi ? PINK_L : "rgba(255,143,194,0.45)"}`, boxShadow: `0 8px 0 ${C.ink}, 0 0 ${18 + 40 * flash}px ${PINK}${hi ? "" : "88"}` }} />
      <div style={{ position: "absolute", left: 22, top: 0, bottom: 0, right: 22, display: "flex", alignItems: "center", gap: 24 }}>
        <BallotBox size={size + 8} draw={draw} />
        <div style={{ fontFamily: FONT_HEAD, fontSize: size, lineHeight: 1.1, color: "#fff", whiteSpace: "nowrap", textShadow: `0 4px 0 ${C.ink}` }}>{t}</div>
      </div>
    </div>
  );
};

// =====================================================================
// 1. GANCHO — se abre con el diafragma rosa: «ÚLTIMAS HORAS» cae, «PARA VOTAR», el trofeo dorado en 3D, «PREMIO DEL
//    PÚBLICO · THE GAME AWARDS» y «SOLO QUEDAN 5»
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fHor = Math.max(0, w("horas") - 2);
  const fVot = w("votar") - 2;
  const fPre = w("premio") - 2;
  const fPub = w("publico") - 2;
  const fTga = w("the") - 2;
  const fQue = w("quedan") - 2;
  const f5 = w("cinco") - 2;
  const shA = useShake(fVot, 9, 14);
  const shB = useShake(f5, 10, 16);
  const z = punch(frame, fps, fVot, 0.04) * punch(frame, fps, f5, 0.05);
  return (
    <AbsoluteFill style={{ background: "#12030e" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG_GALA} name="gala" dur={dur} zoom={[1.08, 1.22]} par={[-30, 28]} dim={0.5} tint={PINK} />
          <Embers n={30} seed="tvh" size={0.8} opacity={0.6} speed={0.9} palette={GOLDS} />
          <Glint at={f5 + 2} color={PINK_XL} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* «ÚLTIMAS HORAS» cae desde el primer fotograma */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 226, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <MetalText text="ÚLTIMAS HORAS" size={128} top="#FFFFFF" mid={PINK_XL} bot={PINK_L} shineAt={fHor + 4} glow={PINK} />
          </Slam>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 384, display: "flex", justifyContent: "center", opacity: frame >= fVot ? 1 : 0 }}>
          <Slam at={fVot} from={2.6} dur={5} rotate={-8}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: FONT_HEAD, fontSize: 96, lineHeight: 1.1, color: "#fff", background: PINK, padding: "0 34px 6px 20px", borderRadius: 20, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px ${PINK}` }}>
              <BallotBox size={84} draw={interpolate(frame, [fVot + 4, fVot + 10], [0, 1], clamp)} color={C.ink} />
              PARA VOTAR
            </div>
          </Slam>
        </div>
        {/* trofeo dorado en 3D */}
        <Stage3D top={540} height={420} fov={28} camera={[0, 0.25, 10]} fade={0} accent={GOLD} light={GOLD_L}>
          <Hero3D at={fPre} spin={0.03} float={0.06} turn={-2.4} scale={1.15} flips={[fPub + 2, f5]}>
            <Trophy3D at={fPre} accent={GOLD} />
          </Hero3D>
        </Stage3D>
        <Shockwave at={fPre + 2} x={540} y={750} color={GOLD_L} max={360} width={16} />
        {/* «PREMIO DEL PÚBLICO · THE GAME AWARDS» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 962 }}>
          <Pill at={fPub} size={40} border={GOLD_L} glow={GOLD}>
            PREMIO DEL PÚBLICO
          </Pill>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1040, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, letterSpacing: "0.12em", color: PINK_XL, textShadow: `0 3px 0 ${C.ink}`, opacity: frame >= fTga ? 1 : 0 }}>
          THE GAME AWARDS 2026
        </div>
        {/* «SOLO QUEDAN 5» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1100, display: "flex", justifyContent: "center", alignItems: "center", gap: 20, opacity: frame >= fQue ? 1 : 0 }}>
          <Slam at={fQue} from={2.2} dur={5} rotate={-4}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 92, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 30px 4px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px rgba(255,210,63,0.6)`, whiteSpace: "nowrap" }}>
              SOLO QUEDAN
            </div>
          </Slam>
          <div style={{ position: "relative", opacity: frame >= f5 ? 1 : 0 }}>
            <Starburst at={f5} r={170} color={PINK_L} />
            <Slam at={f5} from={3} dur={5} rotate={10}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 130, lineHeight: 1, color: "#fff", background: PINK, padding: "0 30px 6px", borderRadius: 22, rotate: "4deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px ${PINK}` }}>5</div>
            </Slam>
          </div>
        </div>
        <Shockwave at={fVot} x={540} y={440} color={PINK_L} max={460} />
        <Sparks at={fVot} x={540} y={440} n={26} seed="tvs" speed={24} colors={["#FFFFFF", PINK_L, GOLD_L]} />
        <Sparks at={f5} x={800} y={1165} n={30} seed="tv5" speed={26} colors={["#FFFFFF", PINK_L, PINK, GOLD_L]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="9 DIC 2026" />
      </div>
      <WhiteFlash at={f5} peak={0.3} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro rosa sobre la gala desenfocada)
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
        <UhdPhoto dir={IMG_GALA} name="gala" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={PINK} />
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
// 3. LOS FINALISTAS — sello gta-fx «CONFIRMADO · The Game Awards · 8 dic. 2026»; la papeleta con los cinco juegos, que
//    entran y se marcan al nombrarlos, y el trofeo girando
// =====================================================================
const ROW_Y = 352;
const ROW_STEP = 136;

const Finalistas: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("finalistas", q, startMs);
  const ats = GAMES.map((g, i) => (i === 0 ? Math.max(2, w(g.q) - 2) : w(g.q) - 2));
  const fLast = ats[4];
  const stampFrom = 2;
  const stampLen = 76;
  const sh = useShake(fLast + 4, 9, 14);
  const trophyAt = Math.max(fLast + 6, stampFrom + stampLen - 4);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, ats[0], 0.02) * punch(frame, fps, fLast + 4, 0.03)) }}>
      <UhdPhoto dir={IMG_GALA} name="gala" dur={dur} zoom={[1.15, 1.25]} par={[24, -22]} dim={0.62} tint={VIOLET} />
      <Embers n={18} seed="tvf" size={0.6} opacity={0.5} speed={0.6} palette={PINKS} />
      <AiImageNote top={192} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 64, lineHeight: 1.15, color: C.ink, background: GOLD_L, padding: "0 30px 4px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px ${GOLD}88` }}>LOS 5 FINALISTAS</div>
      </div>
      {GAMES.map((g, i) => (
        <GameRow key={g.t} at={ats[i]} t={g.t} y={ROW_Y + i * ROW_STEP} size={g.t.length > 16 ? 60 : 68} />
      ))}
      {/* sello gta-fx traducido: «CONFIRMADO · Fuente: The Game Awards · Anuncio oficial 8 dic. 2026» */}
      <GtaFx name="vj9-sello" from={stampFrom} durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))} style={{ scale: "0.7", transformOrigin: "66px 1413px", translate: "0 -138px" }} />
      {/* el trofeo, cuando ya están los cinco */}
      <Stage3D top={1032} height={220} width={360} left={360} fov={28} camera={[0, 0.25, 10]} fade={0} accent={GOLD} light={GOLD_L}>
        <Hero3D at={trophyAt} spin={0.05} float={0.05} turn={-2.4} scale={0.95}>
          <Trophy3D at={trophyAt} accent={GOLD} />
        </Hero3D>
      </Stage3D>
      {ats.map((a, i) => (
        <PixelBurst key={i} at={a + 3} x={160} y={ROW_Y + i * ROW_STEP + 58} seed={`tvp${i}`} n={14} colors={["#FFFFFF", PINK_L, PINK, GOLD_L]} />
      ))}
      <Shockwave at={trophyAt + 2} x={540} y={1140} color={GOLD_L} max={300} width={16} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — misión gta-fx «Lo útil · Vota ya → Antes de las 3:00 (hora peninsular)»; web oficial, un solo juego y
//    hasta las 3:00; la gala, la madrugada del viernes, gratis en YouTube y Twitch (logos reales en 3D)
// =====================================================================
const StepCard: React.FC<{ at: number; x: number; icon: React.ReactNode; t: string; sub: string; hi?: boolean }> = ({ at, x, icon, t, sub, hi = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = frame >= at ? popSpring(frame, fps, at) : 0;
  return (
    <div style={{ position: "absolute", left: x, top: 650, width: 290, height: 250, borderRadius: 26, background: hi ? PINK : "rgba(22,4,18,0.88)", border: `3px solid ${hi ? "#fff" : PINK_L}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 ${hi ? 50 : 26}px ${PINK}${hi ? "" : "88"}`, opacity: s > 0 ? 1 : 0, scale: String(s), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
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
  const fWeb = w("web") - 2;
  const fSol = w("solo") - 2;
  const f3 = w("las3") - 2;
  const fGal = w("gala") - 2;
  const fMad = w("madrugada") - 2;
  const fVie = w("viernes") - 2;
  const fGra = w("gratis") - 2;
  const fYt = w("youtube") - 2;
  const fTw = w("twitch") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const sh = useShake(f3 + 2, 10, 16);
  const hand = interpolate(frame, [f3, f3 + 14], [0, 450], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, f3 + 2, 0.04)) }}>
      <UhdPhoto dir={IMG_GALA} name="salon" dur={dur} zoom={[1.05, 1.18]} par={[-24, 24]} dim={0.5} tint={PINK} />
      <Embers n={14} seed="tvu" size={0.55} opacity={0.45} speed={0.5} palette={PINKS} />
      <AiImageNote top={192} />
      <Bar active={2} />
      {/* etiqueta «LO ÚTIL» (consejo de TikTok: detalles útiles) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* misión gta-fx traducida: «Lo útil · Vota ya» → «Antes de las 3:00 (hora peninsular)» */}
      <GtaFx name="vj9-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* cómo votar: web oficial · un solo juego · hasta las 3:00 */}
      <StepCard at={fWeb} x={80} icon={<GlobeIcon size={84} />} t="WEB OFICIAL" sub="thegameawards.com" />
      <StepCard at={fSol} x={395} icon={<BallotBox size={80} draw={interpolate(frame, [fSol + 4, fSol + 10], [0, 1], clamp)} />} t="1 SOLO JUEGO" sub="un voto por persona" />
      <StepCard at={f3} x={710} icon={<ClockIcon size={88} ang={hand} />} t="HASTA LAS 3:00" sub="hora peninsular" hi />
      <CircleMark at={f3 + 6} w={330} h={290} color={GOLD_L} width={9} style={{ left: 690, top: 630 }} />
      {/* la gala: madrugada del viernes, gratis en YouTube y Twitch */}
      <div style={{ position: "absolute", left: 80, top: 950, width: 400, height: 290, borderRadius: 26, overflow: "hidden", background: "#fff", border: `5px solid ${PINK}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${PINK}`, opacity: frame >= fGal ? 1 : 0, scale: String(popSpring(frame, fps, fGal)), rotate: "-2deg" }}>
        <div style={{ background: PINK, color: "#fff", fontFamily: FONT_HEAD, fontSize: 46, textAlign: "center", padding: "2px 0 6px" }}>LA GALA</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, padding: "8px 0 0" }}>
          <div style={{ color: C.ink, fontFamily: FONT_HEAD, fontSize: 120, lineHeight: 1 }}>{frame >= fVie ? "VIE 11" : "JUE 10"}</div>
        </div>
        <div style={{ textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 32, color: PINK, opacity: frame >= fMad ? 1 : 0 }}>DE MADRUGADA EN ESPAÑA</div>
      </div>
      <div style={{ position: "absolute", left: 400, top: 900, width: 110, height: 110, scale: String(frame >= fMad ? popSpring(frame, fps, fMad) : 0), rotate: `${Math.sin(frame / 10) * 6}deg`, filter: `drop-shadow(0 0 18px ${GOLD})` }}>
        <MoonIcon size={110} />
      </div>
      <Stage3D top={950} height={170} width={250} left={530} fov={26} camera={[0, 0, 10]} fade={0} accent="#FF0000" light="#FFB3B3">
        <Hero3D at={fYt} spin={0} sway={0.5} float={0.05} turn={-1.2} flips={[fYt + 2]}>
          <Logo3D slug="youtube" size={4.0} />
        </Hero3D>
      </Stage3D>
      <Stage3D top={950} height={170} width={250} left={760} fov={26} camera={[0, 0, 10]} fade={0} accent="#9146FF" light="#D6C2FF">
        <Hero3D at={fTw} spin={0} sway={0.5} float={0.05} turn={-1.2} flips={[fTw + 2]}>
          <Logo3D slug="twitch" size={3.5} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 530, width: 480, top: 1140, display: "flex", justifyContent: "center", opacity: frame >= fGra ? 1 : 0, scale: String(popSpring(frame, fps, fGra)) }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 70, color: C.ink, background: GOLD_L, padding: "0 26px 4px", borderRadius: 14, rotate: "-4deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px ${GOLD}` }}>GRATIS</div>
      </div>
      <Shockwave at={f3 + 2} x={855} y={775} color={PINK_L} max={320} />
      <Sparks at={f3 + 2} x={855} y={775} n={24} seed="tv3" speed={22} colors={["#FFFFFF", PINK_L, GOLD_L]} />
      <Shockwave at={fVie + 2} x={280} y={1080} color={PINK_L} max={280} width={16} />
      <Sparks at={fGra} x={770} y={1180} n={20} seed="tvg" speed={20} colors={["#FFFFFF", GOLD_L, PINK_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — GTA 6 parte como favorito (logo de Rockstar en 3D y corona), pero lo ganan las comunidades que más se
//    movilizan (lluvia de votos hacia la urna)
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("opinion", q, startMs);
  const fGta = Math.max(0, w("gta") - 2);
  const fFav = w("favorito") - 2;
  const fPer = w("pero") - 2;
  const fGan = w("ganan") - 2;
  const fCom = w("comunidades") - 2;
  const fMov = w("movilizan") - 2;
  const sh = useShake(fPer, 10, 16);
  const shM = useShake(fMov, 9, 14);
  const fade = interpolate(frame, [fPer - 4, fPer + 4], [1, 0.25], clamp);
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shM.x}px ${sh.y + shM.y}px`, scale: String(punch(frame, fps, fPer, 0.05) * punch(frame, fps, fMov, 0.03)) }}>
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
      {/* GTA 6, favorito: logo real de Rockstar Games en 3D + corona */}
      <div style={{ position: "absolute", inset: 0, opacity: fade }}>
        <Stage3D top={350} height={340} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={PINK_XL}>
          <Hero3D at={fGta} spin={0} sway={0.5} float={0.05} turn={-1.6} flips={[fFav]}>
            <Logo3D slug="rockstargames" size={2.6} />
          </Hero3D>
        </Stage3D>
        <div style={{ position: "absolute", left: 0, right: 0, top: 700, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, opacity: frame >= fFav ? 1 : 0 }}>
          <Slam at={fFav} from={2.4} dur={5} rotate={-6}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT_HEAD, fontSize: 84, lineHeight: 1.1, color: C.ink, background: GOLD_L, padding: "0 30px 4px 18px", borderRadius: 16, rotate: "-3deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 60px ${GOLD}` }}>
              <CrownIcon size={86} />
              GTA 6, FAVORITO
            </div>
          </Slam>
        </div>
      </div>
      {/* «PERO…» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", opacity: frame >= fPer ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fPer} r={260} color={PINK_L} />
          <Slam at={fPer} from={2.6} dur={6} rotate={-5}>
            <MetalText text="PERO…" size={150} top="#FFFFFF" mid={PINK_XL} bot={PINK_L} shineAt={fPer + 8} glow={PINK} />
          </Slam>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 800, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <MaskLine delay={fGan - 2} size={80} shadow={C.ink}>
          lo ganan las
        </MaskLine>
        <MaskLine delay={fCom - 2} size={92} color={PINK_L} shadow={C.ink}>
          COMUNIDADES
        </MaskLine>
      </div>
      {/* lluvia de votos: casillas marcadas que suben */}
      {Array.from({ length: 26 }, (_, k) => {
        const t0 = fMov - 6 + Math.floor(random(`tvv${k}`) * 14);
        if (frame < t0) return null;
        const p = interpolate(frame, [t0, t0 + 34], [0, 1], { ...clamp, easing: Easing.bezier(0.2, 0.6, 0.4, 1) });
        const x = 90 + random(`tvx${k}`) * 860;
        const s = 0.5 + random(`tvs${k}`) * 0.5;
        return (
          <div key={k} style={{ position: "absolute", left: x - 30, top: 1250 - p * 300, opacity: 1 - p, scale: String(s), rotate: `${(random(`tvr${k}`) - 0.5) * 30}deg` }}>
            <BallotBox size={60} draw={1} color={k % 3 === 0 ? VIOLET : PINK} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1036 }}>
        <Pill at={fMov} size={40} bg={PINK} border="#ffffff" glow={PINK}>
          QUE MÁS SE MOVILIZAN
        </Pill>
      </div>
      <Shockwave at={fPer} x={540} y={640} color={PINK_L} max={460} />
      <Sparks at={fPer} x={540} y={640} n={30} seed="tvo" speed={26} colors={["#FFFFFF", PINK_L, GOLD_L]} />
      <Sparks at={fFav} x={540} y={760} n={22} seed="tvc" speed={22} colors={["#FFFFFF", GOLD_L, GOLD]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿A cuál votas tú? la papeleta con los cinco y un toque que va marcando; «TE LEO EN COMENTARIOS»
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fVot = w("votas") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const sh = useShake(fTe, 8, 12);
  const cyc = Math.max(0, Math.floor((frame - 4) / 6)) % 5; // la casilla «activa» va cambiando: ¿cuál eliges?
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="urna" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.55} tint={PINK} />
      <Embers n={16} seed="tvz" size={0.55} opacity={0.45} speed={0.5} palette={PINKS} />
      <AiImageNote top={192} />
      <Bar active={4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center" }}>
        <MaskLine delay={0} size={100} shadow={C.ink}>
          ¿A cuál
        </MaskLine>
        <MaskLine delay={Math.max(1, fVot - 4)} size={100} color={PINK_L} shadow={C.ink}>
          votas tú?
        </MaskLine>
      </div>
      {GAMES.map((g, i) => (
        <GameRow key={g.t} at={2 + i * 2} t={g.t} y={500 + i * 104} size={48} x={150} w={780} hi={frame < fTe && cyc === i} />
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center" }}>
        <Slam at={fTe} from={2.4} dur={5} rotate={-8}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 76, lineHeight: 1.15, color: "#fff", background: PINK, padding: "0 30px 4px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${PINK}` }}>
            TE LEO EN COMENTARIOS
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 930, top: 1050, scale: String(frame >= fCom - 2 ? popSpring(frame, fps, fCom - 2) : 0), rotate: `${Math.sin(frame / 5) * 5}deg` }}>
        <CommentBubble w={120} />
      </div>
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
      <Shockwave at={fTe} x={540} y={1110} color={PINK_L} max={360} width={18} />
      <div style={{ position: "absolute", left: 50, right: 50, top: 1206, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 19, lineHeight: 1.3, color: "#fff", opacity: lerp(frame, 10, 20, 0, 0.8) }}>
        Fuentes: The Game Awards (anuncio oficial, 8 dic. 2026), LevelUp, Nintendo Life y Keengamer · Cierre: 18:00 PT = 3:00 en la península
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#12030e" }}>
    <UhdPhoto dir={IMG_GALA} name="gala" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.42} tint={PINK} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 26 }}>
        <MetalText text="VOTA YA" size={270} top="#FFFFFF" mid={PINK_XL} bot={PINK_L} shineAt={-100} glow={PINK} />
      </div>
    </div>
    <Stage3D top={700} height={560} fov={28} camera={[0, 0.25, 10]} fade={0} accent={GOLD} light={GOLD_L}>
      <Hero3D at={-60} spin={0} float={0} rotation={[0.05, 0.5, 0]} scale={1.3}>
        <Trophy3D at={-60} accent={GOLD} />
      </Hero3D>
    </Stage3D>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1290, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: FONT_HEAD, fontSize: 104, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 40px 4px 24px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)`, whiteSpace: "nowrap" }}>
        <BallotBox size={96} draw={1} color={PINK} />
        SOLO QUEDAN 5
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 64, lineHeight: 1.1, color: "#fff", background: PINK, padding: "0 30px 4px", borderRadius: 14, rotate: "2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 50px ${PINK}` }}>CIERRA A LAS 3:00</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", opacity: 0.85 }}>
      PREMIO DEL PÚBLICO · THE GAME AWARDS
    </div>
    <AiImageNote top={1662} text="IMAGEN DE FONDO GENERADA CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, Enter: irisIn, overlap: TEAR, sfx: null },
  { key: "finalistas", firstSeg: "finalistas", C: Finalistas, Enter: irisOut, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: irisIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: irisOut, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: irisIn, overlap: TEAR, sfx: null },
];

const CUT_SFX: Record<string, string> = { lema: TRANS_SFX.iris, finalistas: TRANS_SFX.iris, util: TRANS_SFX.iris, opinion: TRANS_SFX.iris, cierre: TRANS_SFX.iris };

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  return (
    <>
      {/* gancho: diafragma + golpe, «para votar», el trofeo, «solo quedan 5» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.iris} volume={0.42} />
      <Sfx at={at("hook", "votar") - 2} src="stamp" volume={0.42} />
      <Sfx at={at("hook", "premio") - 2} src="riser" volume={0.2} />
      <Sfx at={at("hook", "publico") - 2} src="pop" volume={0.3} />
      <Sfx at={at("hook", "quedan") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("hook", "cinco") - 2} src="impact" volume={0.42} />
      {/* corte en cada cambio de escena: diafragma */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("finalistas") + 14} src="stamp" volume={0.4} />
      {GAMES.map((g) => (
        <Sfx key={g.q} at={at("finalistas", g.q) + 1} src="blip" volume={0.3} />
      ))}
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "web") - 2} src="pop" volume={0.3} />
      <Sfx at={at("util", "solo") - 2} src="blip" volume={0.3} />
      <Sfx at={at("util", "las3") - 2} src="impact" volume={0.4} />
      <Sfx at={at("util", "gala") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("util", "viernes") - 2} src="stamp" volume={0.36} />
      <Sfx at={at("util", "youtube") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "twitch") - 2} src="pop" volume={0.28} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "favorito") - 2} src="stamp" volume={0.36} />
      <Sfx at={at("opinion", "pero") - 2} src="impact" volume={0.42} />
      <Sfx at={at("opinion", "comunidades") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("opinion", "movilizan") - 2} src="riser" volume={0.22} />
      <Sfx at={at("cierre", "votas") - 2} src="blip" volume={0.3} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
