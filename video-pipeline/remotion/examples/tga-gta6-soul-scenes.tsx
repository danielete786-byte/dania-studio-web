/**
 * HISTORIA: «GTA 6 llega a The Game Awards como el juego con más nominaciones» (Videojuegos · 6 dic 2026, 2.º vídeo del día).
 * - GTA 6 es el juego con más nominaciones de The Game Awards 2026: 8, incluida juego del año (VGC, GameSpot, PC Gamer).
 * - Geoff Keighley anunció en X el 4 de diciembre «The Music of Grand Theft Auto VI», una actuación en directo solo esa
 *   noche (Insider Gaming, GameSpot), y el estreno en el escenario de una tecnología que «cambiará literalmente tu futuro»:
 *   en la imagen del anuncio solo se lee «Soul» y no ha dicho qué es (PC Gamer, Insider Gaming, Screen Rant).
 * - Detalle útil: la gala es el jueves 10 de diciembre a las 16:30 PT / 19:30 ET → en España peninsular, 01:30 de la
 *   madrugada del viernes 11 (Canarias 00:30); gratis en YouTube y Twitch (Pure Xbox, Kotaku en Español, Nintenderos).
 * - Opinión del canal, dicha como opinión: «prometer que cambiará tu futuro es mucho prometer».
 *
 * Estilo v2 tematizado (gala de premios + estrenos) y «publicación útil» (README): cortes «iris» rosas (transitions.tsx:
 * diafragma de cámara, gala y estrenos) y focos de escenario, fotos UHD generadas con IA en local (./img.sh: gala, orbe,
 * neon, salon; parallax 2.5D), modelos 3D (models3d.tsx): logo de Rockstar Games, trofeo dorado, orbe «Soul», logos de
 * YouTube y Twitch y foto en tarjeta 3D; fila de 8 trofeos, calendario jueves → viernes, tarjeta «MI OPINIÓN» y dos
 * efectos gta-fx en español (contador «8 nominaciones» y misión «Hora en España 01:30 h → Míralo gratis en YouTube o Twitch»).
 * Logos reales: node src/tools/logos.mjs rockstargames youtube=logos:youtube-icon twitch=logos:twitch
 */
import React, { useId } from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Bubble3D, Hero3D, Logo3D, PhotoCard3D, Stage3D, Trophy3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, Glitchy, makeEnter, TRANS_SFX } from "./transitions";

const IMG = "2026-12-06-videojuegos-2"; // fotos de ./img.sh stories/2026-12-06-videojuegos-2 (prompts en script.json → "imagenes")

const DATE = "6 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={5} label="VIDEOJUEGOS" date={DATE} />;
const PINK = "#FF2E88";
const PINK_L = "#FF8FC2";
const GOLD = "#FFC94A";
const GOLD_L = "#FFE7A3";
const VIOLET = "#9B5CFF";
const NEON: [string, string, string] = ["#FFFFFF", PINK_L, PINK];
const GOLDS: [string, string, string] = ["#FFFFFF", GOLD_L, GOLD];

// transiciones del tema: diafragma «iris» rosa (gala de premios y estrenos), girando a un lado o al otro
const enterUp = makeEnter("iris", 1, PINK, PINK_L);
const enterDown = makeEnter("iris", -1, PINK, PINK_L);
const Open = makeEnter("iris", 1, PINK, PINK_L, -3);

const svgId = (raw: string) => raw.replace(/[^a-zA-Z0-9_-]/g, "");

const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(28,6,24,0.84)",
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

// focos de escenario que barren la gala (fondo del gancho y de la miniatura)
const Spotlights: React.FC<{ color: string; opacity?: number; still?: boolean }> = ({ color, opacity = 0.85, still = false }) => {
  const frame = useCurrentFrame();
  const id = svgId(useId());
  const f = still ? 20 : frame;
  const beams = [
    { x: 110, base: -17, sp: 0.05, ph: 0 },
    { x: 970, base: 17, sp: 0.043, ph: 1.7 },
    { x: 540, base: 0, sp: 0.037, ph: 3.1 },
  ];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "screen", opacity, pointerEvents: "none" }}>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={0.75} />
          <stop offset="0.65" stopColor={color} stopOpacity={0.14} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
        <filter id={`${id}b`} x="-50%" y="-10%" width="200%" height="120%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
      </defs>
      {beams.map((b, i) => {
        const ang = b.base + Math.sin(f * b.sp + b.ph) * 15;
        return (
          <path
            key={i}
            d={`M ${b.x - 16} -30 L ${b.x + 16} -30 L ${b.x + 240} 1750 L ${b.x - 240} 1750 Z`}
            fill={`url(#${id}g)`}
            filter={`url(#${id}b)`}
            transform={`rotate(${ang} ${b.x} -30)`}
          />
        );
      })}
    </svg>
  );
};

const TrophyIcon: React.FC<{ size: number; color?: string }> = ({ size, color = GOLD }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={46} fill="rgba(16,6,22,0.9)" stroke={color} strokeWidth={5} />
    <path d="M 32 28 H 68 V 44 Q 68 62 50 64 Q 32 62 32 44 Z" fill={color} />
    <path d="M 32 32 H 22 Q 22 48 34 50 M 68 32 H 78 Q 78 48 66 50" fill="none" stroke={color} strokeWidth={5} />
    <rect x={45} y={63} width={10} height={10} fill={color} />
    <rect x={36} y={72} width={28} height={8} rx={3} fill={color} />
  </svg>
);

// fila de trofeos: una por nominación (8), en cascada
const TrophyRow: React.FC<{ at: number; y: number; n: number; size?: number; stagger?: number }> = ({ at, y, n, size = 92, stagger = 3 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const gap = 12;
  const x0 = (1080 - (n * size + (n - 1) * gap)) / 2;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const t0 = at + i * stagger;
        const s = frame >= t0 ? popSpring(frame, fps, t0) : 0;
        const bob = frame >= t0 ? Math.sin((frame - t0) / 6 + i) * 4 : 0;
        return (
          <div key={i} style={{ position: "absolute", left: x0 + i * (size + gap), top: y + bob, width: size, height: size, scale: String(s), filter: `drop-shadow(0 0 12px ${GOLD})` }}>
            <TrophyIcon size={size} />
          </div>
        );
      })}
    </>
  );
};

// rejilla 4 × 2 de copas (las 8 nominaciones) a la derecha del contador; la primera es «juego del año»
const TrophyGrid: React.FC<{ at: number; x: number; y: number; goty: number; size?: number }> = ({ at, x, y, goty, size = 96 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const gap = 14;
  return (
    <>
      {Array.from({ length: 8 }, (_, i) => {
        const t0 = at + i * 2;
        const s = frame >= t0 ? popSpring(frame, fps, t0) : 0;
        const hi = i === 0 && frame >= goty;
        const k = hi ? interpolate(frame, [goty, goty + 5, goty + 12], [1, 1.25, 1.12], clamp) : 1;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + (i % 4) * (size + gap),
              top: y + Math.floor(i / 4) * (size + gap),
              width: size,
              height: size,
              scale: String(s * k),
              zIndex: hi ? 2 : 1,
              filter: `drop-shadow(0 0 ${hi ? 26 : 10}px ${hi ? C.yellow : GOLD})`,
            }}
          >
            <TrophyIcon size={size} color={hi ? C.yellow : GOLD} />
          </div>
        );
      })}
    </>
  );
};

// ecualizador: «su música sonará en directo»
const Equalizer: React.FC<{ at: number; x: number; y: number; w: number; h: number; n?: number; boost?: number }> = ({ at, x, y, w, h, n = 17, boost = 0 }) => {
  const frame = useCurrentFrame();
  const id = svgId(useId());
  const t = frame - at;
  if (t < 0) return null;
  const on = interpolate(t, [0, 10], [0, 1], clamp);
  const bw = w / n;
  return (
    <svg width={w} height={h + 30} style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={VIOLET} />
          <stop offset="0.55" stopColor={PINK} />
          <stop offset="1" stopColor={GOLD_L} />
        </linearGradient>
        <filter id={`${id}b`} x="-20%" y="-40%" width="140%" height="180%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
      {[0, 1].map((layer) =>
        Array.from({ length: n }, (_, i) => {
          const env = 1 - (Math.abs(i - (n - 1) / 2) / ((n - 1) / 2)) * 0.55;
          const beat = 0.35 + 0.65 * Math.abs(Math.sin(frame / (3 + random(`tgf${i}`) * 3) + random(`tgp${i}`) * 6));
          const bh = Math.max(8, h * env * beat * on * (1 + boost * 0.35));
          return (
            <rect
              key={`${layer}-${i}`}
              x={i * bw + bw * 0.16}
              y={h - bh}
              width={bw * 0.68}
              height={bh}
              rx={bw * 0.2}
              fill={`url(#${id}g)`}
              opacity={layer ? 1 : 0.55}
              filter={layer ? undefined : `url(#${id}b)`}
            />
          );
        }),
      )}
      <rect x={0} y={h + 8} width={w} height={6} rx={3} fill={PINK_L} opacity={0.6 * on} />
    </svg>
  );
};

// =====================================================================
// 1. GANCHO — se abre con el diafragma: logo de Rockstar en 3D + «GTA 6», «THE GAME AWARDS», «EL MÁS NOMINADO», 8 trofeos
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const fLle = w("llega") - 1;
  const fTga = w("the") - 1;
  const fMas = w("mas") - 1;
  const fNom = w("nominaciones") - 1;
  const shA = useShake(fTga, 8, 14);
  const shB = useShake(fMas, 10, 18);
  const z = punch(frame, fps, fTga, 0.03) * punch(frame, fps, fMas, 0.05);
  const split = frame >= fMas ? interpolate(frame, [fMas, fMas + 9], [16, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ background: "#0b0210" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="gala" dur={dur} zoom={[1.08, 1.22]} par={[-30, 28]} dim={0.36} tint={PINK} />
          <Spotlights color={GOLD_L} />
          <Embers n={26} seed="tgah" size={0.75} opacity={0.6} speed={0.8} palette={GOLDS} />
          <Glint at={fMas + 2} color={GOLD_L} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* logo real de Rockstar Games en 3D + «GTA 6» (visible desde el primer fotograma) */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 232, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
              <div style={{ position: "relative", width: 160, height: 160, flex: "none" }}>
                <Stage3D width={240} height={240} left={-40} top={-40} fov={24} fade={0} accent={GOLD} light={GOLD_L}>
                  <Hero3D at={-8} spin={0} sway={0.5} flips={[fTga - 2]} float={0} turn={-1.2}>
                    <Logo3D slug="rockstargames" size={3.4} material="brand" />
                  </Hero3D>
                </Stage3D>
              </div>
              <MetalText text="GTA 6" size={190} top="#FFFFFF" mid="#FFD3EA" bot={PINK} shineAt={16} split={split * 0.5} glow={PINK} />
            </div>
          </Slam>
        </div>
        {/* «llega a The Game Awards» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 448, textAlign: "center", opacity: frame >= fLle ? 1 : 0, scale: String(popSpring(frame, fps, fLle)), fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, letterSpacing: "0.14em", color: PINK_L, textShadow: `0 3px 0 ${C.ink}` }}>
          LLEGA A
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 500, display: "flex", justifyContent: "center", opacity: frame >= fTga ? 1 : 0 }}>
          <Slam at={fTga} from={2.2} dur={6}>
            <MetalText text="THE GAME AWARDS" size={112} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fTga + 10} split={split * 0.6} glow={GOLD} />
          </Slam>
        </div>
        {/* «como el juego con más nominaciones» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 690, display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative" }}>
            <Starburst at={fMas} r={330} color={GOLD_L} />
            <Slam at={fMas} from={3} dur={5} rotate={-10}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 108, lineHeight: 1.12, color: C.ink, background: C.yellow, padding: "0 40px 4px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)`, whiteSpace: "nowrap" }}>
                EL MÁS NOMINADO
              </div>
            </Slam>
          </div>
        </div>
        {/* una copa por nominación */}
        <TrophyRow at={fNom} y={890} n={8} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1130 }}>
          <Pill at={fNom + 10} size={44}>
            <span style={{ color: GOLD_L }}>★</span> GALA: JUEVES 10 DE DICIEMBRE
          </Pill>
        </div>
        <Shockwave at={fMas} x={540} y={752} color={GOLD_L} />
        <Sparks at={fTga} x={540} y={560} n={30} seed="tgas" speed={26} colors={["#FFFFFF", GOLD_L, GOLD, PINK_L]} />
        <Sparks at={fNom + 8} x={540} y={936} n={30} seed="tgan" speed={24} colors={["#FFFFFF", GOLD_L, GOLD]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="6 DIC 2026" />
      </div>
      <WhiteFlash at={fMas} peak={0.32} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro sobre la gala desenfocada)
// =====================================================================
const Lema: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const id = svgId(useId());
  const fMenos = wordF("lema", "menos", startMs);
  const sh = useShake(fMenos - 2, 9, 16);
  const sweep = lerp(frame, 0, dur, 0, 1, EASE_MOVE);
  const ang = lerp(frame, 0, dur, 0, 560, Easing.bezier(0.2, 0.75, 0.3, 1));
  const R = 230;
  const L = 2 * Math.PI * R;
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fMenos - 2, 0.05)) }}>
      <AbsoluteFill style={{ filter: "blur(5px)", scale: "1.08" }}>
        <UhdPhoto dir={IMG} name="gala" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={PINK} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <defs>
            <filter id={`${id}g`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
          </defs>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#1a0418" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#3a0d33" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={PINK} strokeWidth="44" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" filter={`url(#${id}g)`} opacity={0.75} />
          <circle cx="280" cy="280" r={R} fill="none" stroke={PINK} strokeWidth="34" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" />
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
      <CircleMark at={fMenos + 2} w={760} h={250} color={GOLD_L} width={10} style={{ left: 160, top: 1040 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. CIFRA — trofeo 3D, contador gta-fx «8 nominaciones», «juego del año» y «su música, en directo»
// =====================================================================
const Cifra: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cifra", q, startMs);
  const f8 = w("8") - 2;
  const fGoty = w("juego") - 2;
  const fAno = w("ano") - 2;
  const fMus = w("musica") - 2;
  const fSon = w("sonara") - 2;
  const fDir = w("directo") - 2;
  const fNoche = w("noche") - 2;
  const fxFrom = Math.max(0, f8 - 4);
  const fxDur = Math.max(1, Math.min(90, fMus - 2 - fxFrom)); // el contador se va antes de la música
  const live = fMus - 2;
  const sh = useShake(f8 + 14, 9, 14);
  const shL = useShake(fDir, 8, 12);
  const boost = frame >= fDir ? interpolate(frame, [fDir, fDir + 6, fDir + 16], [0, 1, 0.4], clamp) : 0;
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shL.x}px ${sh.y + shL.y}px`, scale: String(punch(frame, fps, f8 + 14, 0.04) * punch(frame, fps, fDir, 0.03)) }}>
      <UhdPhoto dir={IMG} name="neon" dur={dur} zoom={[1.05, 1.2]} par={[24, -22]} dim={0.4} tint={VIOLET} />
      <Embers n={20} seed="tgc" size={0.6} opacity={0.5} speed={0.6} palette={GOLDS} />
      <AiImageNote top={192} />
      <Bar active={1} />
      {/* trofeo dorado en 3D: gira en el «8» y en «juego del año» */}
      <Stage3D top={232} height={300} fov={28} camera={[0, 0.25, 10]} fade={0} accent={GOLD} light={GOLD_L}>
        <Hero3D at={2} spin={0.03} float={0.08} turn={-2.4} scale={1.1} flips={[f8 + 12, fAno]}>
          <Trophy3D at={2} accent={GOLD} />
        </Hero3D>
      </Stage3D>
      {/* contador gta-fx traducido: «8 · nominaciones · GTA 6, el juego más nominado» */}
      <GtaFx name="vj2-nominaciones" from={fxFrom} durationInFrames={fxDur} style={{ translate: "0 16px" }} />
      {/* las 8 nominaciones como 8 copas; la primera se ilumina en «juego del año» */}
      <div style={{ position: "absolute", inset: 0, opacity: interpolate(frame, [live - 6, live], [1, 0], clamp) }}>
        <TrophyGrid at={f8 + 8} x={576} y={676} goty={fGoty} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1184, opacity: interpolate(frame, [live - 6, live], [1, 0], clamp) }}>
        <Pill at={fGoty} size={44} bg={GOLD} color={C.ink} border="#ffffff" glow={GOLD}>
          ★ INCLUIDO JUEGO DEL AÑO
        </Pill>
      </div>
      {/* «y su música sonará en directo esa noche» */}
      {frame >= live ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 590, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, live)) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: FONT_HEAD, fontSize: 66, color: "#fff", background: C.red, padding: "2px 32px 6px", borderRadius: 14, boxShadow: `0 8px 0 ${C.ink}, 0 0 50px ${C.red}` }}>
              <span style={{ width: 30, height: 30, borderRadius: 15, background: "#fff", opacity: 0.45 + 0.55 * Math.abs(Math.sin(frame / 6)) }} />
              EN DIRECTO
            </div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 700, textAlign: "center" }}>
            <MaskLine delay={fMus} size={84} shadow={C.ink}>
              La música de GTA 6
            </MaskLine>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 806, textAlign: "center", opacity: frame >= fSon ? 0.92 : 0, fontFamily: FONT_BODY, fontWeight: 800, fontSize: 30, letterSpacing: "0.06em", color: GOLD_L, textShadow: `0 3px 0 ${C.ink}` }}>
            «THE MUSIC OF GRAND THEFT AUTO VI»
          </div>
          <Equalizer at={fSon} x={150} y={870} w={780} h={190} boost={boost} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1150 }}>
            <Pill at={fNoche} size={44}>
              <span style={{ color: PINK_L }}>●</span> SOLO ESA NOCHE
            </Pill>
          </div>
        </>
      ) : null}
      <Sparks at={f8 + 14} x={300} y={820} n={30} seed="c8" speed={26} colors={["#FFFFFF", GOLD_L, GOLD, PINK_L]} />
      <Shockwave at={fDir} x={540} y={965} color={PINK_L} max={420} width={20} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. SOUL — la promesa de Geoff Keighley: cita, orbe 3D y «SOUL» (no ha dicho qué es)
// =====================================================================
const Soul: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("soul", q, startMs);
  const fGeo = w("geoff") - 2;
  const fTec = w("tecnologia") - 2;
  const fCam = w("cambiara") - 2;
  const fFut = w("futuro") - 2;
  const fIma = w("imagen") - 2;
  const fSoul = w("soul") - 2;
  const sh = useShake(fSoul, 11, 18);
  const orbPulse = frame >= fSoul ? interpolate(frame, [fSoul, fSoul + 5, fSoul + 16], [1, 1.18, 1.04], clamp) : 1;
  const quoteDim = interpolate(frame, [fIma - 4, fIma + 4], [1, 0.55], clamp);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fSoul, 0.06)) }}>
      <UhdPhoto dir={IMG} name="orbe" dur={dur} zoom={[1.06, 1.22]} par={[-22, 22]} dim={0.32} tint={VIOLET} />
      <Embers n={22} seed="tgsoul" size={0.6} opacity={0.55} speed={0.5} palette={NEON} />
      <AiImageNote top={192} />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 240 }}>
        <Pill at={fGeo} size={36} bg="rgba(10,10,18,0.86)" border="#ffffff" glow={VIOLET}>
          GEOFF KEIGHLEY PROMETE:
        </Pill>
      </div>
      {/* la cita, palabra a palabra */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", opacity: quoteDim }}>
        <MaskLine delay={fTec} size={92} shadow={C.ink}>
          «Una tecnología
        </MaskLine>
        <MaskLine delay={fCam} size={92} color={PINK_L} shadow={C.ink}>
          que cambiará
        </MaskLine>
        <MaskLine delay={fFut} size={92} color={GOLD_L} shadow={C.ink}>
          tu futuro»
        </MaskLine>
      </div>
      {/* orbe misterioso en 3D */}
      <div style={{ position: "absolute", inset: 0, scale: String(orbPulse), transformOrigin: "540px 860px" }}>
        <Stage3D top={650} height={420} fov={28} camera={[0, 0, 10]} fade={0} accent={PINK} light={PINK_L}>
          <Hero3D at={fTec} spin={0.02} float={0.1} turn={-1.2}>
            <Bubble3D at={fTec} radius={1.45} tension={frame >= fSoul ? 0.9 : 0.35} accent={PINK} />
          </Hero3D>
        </Stage3D>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 690, textAlign: "center", opacity: frame >= fIma ? 1 : 0, scale: String(popSpring(frame, fps, fIma)), fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, letterSpacing: "0.12em", color: "#fff", textShadow: `0 3px 0 ${C.ink}, 0 0 20px ${VIOLET}` }}>
        SU IMAGEN SOLO DICE:
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", opacity: frame >= fSoul ? 1 : 0 }}>
        <Slam at={fSoul} from={2.6} dur={6}>
          <Glitchy at={fSoul} dur={12}>
            <MetalText text="SOUL" size={210} top="#FFFFFF" mid="#FFD3EA" bot={PINK} shineAt={fSoul + 10} glow={PINK} />
          </Glitchy>
        </Slam>
      </div>
      <CircleMark at={fSoul + 4} w={620} h={300} color={GOLD_L} width={11} style={{ left: 230, top: 730 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1130 }}>
        <Pill at={fSoul + 12} size={42} bg="rgba(16,6,22,0.88)">
          <span style={{ color: GOLD_L }}>?</span> AÚN NO HA DICHO QUÉ ES
        </Pill>
      </div>
      <Shockwave at={fSoul} x={540} y={860} color={PINK_L} max={520} width={24} />
      <Sparks at={fSoul + 2} x={540} y={860} n={36} seed="tgsl" speed={30} colors={["#FFFFFF", PINK_L, PINK, GOLD_L]} />
      <WhiteFlash at={fSoul} peak={0.3} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. LO ÚTIL — hora en España (misión gta-fx), calendario jueves 10 → viernes 11 y logos 3D de YouTube y Twitch
// =====================================================================
const PinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={14} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} />
    <circle cx={16.5} cy={10.5} r={3} fill="#fff" opacity={0.8} />
    <path d="M 20 24 L 20 38" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

const BellIcon: React.FC<{ size: number; color?: string }> = ({ size, color = C.ink }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <path d="M 20 5 C 12 5 10 12 10 18 V 25 L 6 30 H 34 L 30 25 V 18 C 30 12 28 5 20 5 Z" fill={color} />
    <circle cx={20} cy={34} r={4} fill={color} />
  </svg>
);

const MoonIcon: React.FC<{ size: number }> = ({ size }) => {
  const id = svgId(useId());
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <defs>
        <mask id={`${id}m`}>
          <rect width={100} height={100} fill="white" />
          <circle cx={66} cy={36} r={32} fill="black" />
        </mask>
      </defs>
      <circle cx={46} cy={54} r={38} fill={GOLD_L} mask={`url(#${id}m)`} />
      <circle cx={80} cy={70} r={4} fill="#fff" />
      <circle cx={88} cy={18} r={3} fill="#fff" />
    </svg>
  );
};

const CalTile: React.FC<{ at: number; x: number; y: number; wd: string; d: string; label: string; hi?: boolean }> = ({ at, x, y, wd, d, label, hi = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = frame >= at ? popSpring(frame, fps, at) : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 250, scale: String(s), rotate: hi ? "3deg" : "-3deg" }}>
      <div style={{ borderRadius: 22, overflow: "hidden", background: "#fff", border: `5px solid ${hi ? PINK : "#ffffff"}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 ${hi ? 60 : 24}px ${hi ? PINK : "rgba(0,0,0,0.5)"}` }}>
        <div style={{ background: hi ? PINK : "#3a3550", color: "#fff", fontFamily: FONT_HEAD, fontSize: 46, textAlign: "center", padding: "2px 0 6px" }}>{wd}</div>
        <div style={{ color: C.ink, fontFamily: FONT_HEAD, fontSize: 126, lineHeight: 1.05, textAlign: "center", padding: "2px 0 8px" }}>{d}</div>
      </div>
      <div style={{ marginTop: 12, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, color: hi ? PINK_L : "#fff", textShadow: `0 3px 0 ${C.ink}`, whiteSpace: "nowrap" }}>{label}</div>
    </div>
  );
};

const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("util", q, startMs);
  const fMad = w("madrugada") - 2;
  const fJue = w("jueves") - 2;
  const fVie = w("viernes") - 2;
  const f130 = w("1") - 2;
  const fGra = w("gratis") - 2;
  const fYt = w("youtube") - 2;
  const fTw = w("twitch") - 2;
  // misión gta-fx: «Hora en España · 01:30 h» y, a los 3,7 s, «Míralo gratis en YouTube o Twitch» (justo en «gratis»)
  const fxFrom = Math.max(0, fGra - 111);
  const sh = useShake(f130, 9, 14);
  const arrow = interpolate(frame, [fVie - 6, fVie + 4], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, f130, 0.04)) }}>
      <UhdPhoto dir={IMG} name="salon" dur={dur} zoom={[1.05, 1.18]} par={[-24, 24]} dim={0.44} tint={PINK} />
      <AiImageNote top={192} />
      <Bar active={3} />
      {/* etiqueta «LO ÚTIL» (consejo de TikTok: detalles útiles) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      <GtaFx name="vj2-objetivo" from={fxFrom} durationInFrames={Math.max(1, Math.min(210, dur - fxFrom))} />
      {/* calendario: la gala es el jueves 10 en Los Ángeles → en España, madrugada del viernes 11 */}
      <CalTile at={fJue} x={110} y={694} wd="JUE" d="10" label="GALA EN EE. UU." />
      <CalTile at={fVie} x={720} y={694} wd="VIE" d="11" label="ESPAÑA · 01:30" hi />
      <svg width={300} height={120} style={{ position: "absolute", left: 390, top: 780, overflow: "visible", opacity: arrow }}>
        <path d={`M 20 60 L ${20 + 220 * arrow} 60`} stroke={PINK_L} strokeWidth={14} strokeLinecap="round" />
        <path d={`M ${210 * arrow + 10} 30 L ${240 * arrow + 10} 60 L ${210 * arrow + 10} 90`} fill="none" stroke={PINK_L} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", left: 480, top: 690, width: 120, height: 120, scale: String(frame >= fMad ? popSpring(frame, fps, fMad) : 0), rotate: `${Math.sin(frame / 10) * 6}deg`, filter: `drop-shadow(0 0 18px ${GOLD})` }}>
        <MoonIcon size={120} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 984, textAlign: "center", opacity: frame >= f130 ? 0.9 : 0, fontFamily: FONT_BODY, fontWeight: 800, fontSize: 27, color: "#fff", textShadow: `0 3px 0 ${C.ink}` }}>
        PENÍNSULA Y BALEARES · CANARIAS: 00:30
      </div>
      {/* gratis en YouTube y Twitch: logos reales en 3D */}
      <Stage3D top={1022} height={176} width={320} left={150} fov={26} camera={[0, 0, 10]} fade={0} accent="#FF0000" light="#FFB3B3">
        <Hero3D at={fYt} spin={0} sway={0.5} float={0.05} turn={-1.2} flips={[fYt + 2]}>
          <Logo3D slug="youtube" size={4.2} />
        </Hero3D>
      </Stage3D>
      <Stage3D top={1022} height={176} width={320} left={610} fov={26} camera={[0, 0, 10]} fade={0} accent="#9146FF" light="#D6C2FF">
        <Hero3D at={fTw} spin={0} sway={0.5} float={0.05} turn={-1.2} flips={[fTw + 2]}>
          <Logo3D slug="twitch" size={3.7} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center", opacity: frame >= fGra ? 1 : 0, scale: String(popSpring(frame, fps, fGra)) }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 64, color: C.ink, background: GOLD_L, padding: "0 22px 4px", borderRadius: 14, rotate: "-4deg", boxShadow: `0 6px 0 ${C.ink}` }}>GRATIS</div>
      </div>
      {/* consejo práctico */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1206 }}>
        <Pill at={fTw + 8} size={34} bg={C.yellow} color={C.ink} border={C.ink} glow={GOLD}>
          <BellIcon size={34} />
          CONSEJO: ACTIVA EL RECORDATORIO
        </Pill>
      </div>
      <Sparks at={f130} x={540} y={470} n={28} seed="u130" speed={24} colors={["#FFFFFF", GOLD_L, PINK_L]} />
      <Shockwave at={fVie + 4} x={845} y={760} color={PINK_L} max={300} width={18} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. MI OPINIÓN — tarjeta «MI OPINIÓN», foto de la gala en una tarjeta 3D y «ES MUCHO PROMETER»
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("opinion", q, startMs, n);
  const fPro = w("prometer") - 2;
  const fCam = w("cambiara") - 2;
  const fMuc = w("mucho") - 2;
  const fPro2 = w("prometer", 1) - 2;
  const sh = useShake(fPro2, 10, 16);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fPro2, 0.05)) }}>
      <AbsoluteFill style={{ filter: "blur(4px)", scale: "1.06" }}>
        <UhdPhoto dir={IMG} name="orbe" dur={dur} zoom={[1.25, 1.35]} par={[0, 0]} dim={0.55} tint={VIOLET} />
      </AbsoluteFill>
      <AiImageNote top={192} />
      <Bar active={4} />
      {/* tarjeta «MI OPINIÓN» (consejo de TikTok: da tu opinión sincera) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_HEAD, fontSize: 62, color: "#fff", background: PINK, padding: "0 32px 4px 14px", borderRadius: 16, rotate: "2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 44px ${PINK}` }}>
          <div style={{ width: 70, height: 70, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CommentBubble w={64} />
          </div>
          MI OPINIÓN
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 350, textAlign: "center" }}>
        <MaskLine delay={fPro} size={92} shadow={C.ink}>
          Prometer que
        </MaskLine>
        <MaskLine delay={fCam} size={92} color={PINK_L} shadow={C.ink}>
          cambiará tu futuro
        </MaskLine>
      </div>
      <Stage3D top={560} height={450} fov={30} camera={[0, 0, 10]} fade={0} accent={GOLD} light={GOLD_L}>
        <Hero3D at={fCam} spin={0} sway={0.35} float={0.07} turn={-1.6} scale={1.5}>
          <PhotoCard3D dir={IMG} name="gala" width={2.3} accent={GOLD} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1030, display: "flex", flexDirection: "column", alignItems: "center", opacity: frame >= fMuc ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fPro2} r={330} color={GOLD_L} />
          <Slam at={fMuc} from={2.6} dur={6} rotate={-5}>
            <MetalText text="ES MUCHO PROMETER" size={96} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fPro2 + 6} glow={GOLD} />
          </Slam>
        </div>
      </div>
      <Shockwave at={fPro2} x={540} y={1080} color={GOLD_L} />
      <Sparks at={fPro2} x={540} y={1080} n={34} seed="opro" speed={28} colors={["#FFFFFF", GOLD_L, GOLD, PINK_L]} />
      <Embers n={16} seed="tgo" size={0.6} opacity={0.5} speed={0.6} palette={GOLDS} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. CIERRE — ¿qué crees que será «Soul»? orbe 3D con «?» y tres apuestas
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fCre = w("crees") - 2;
  const fSer = w("sera") - 2;
  const fSoul = w("soul") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const sh = useShake(fTe, 8, 12);
  const chips = [
    { t: "¿UNA CONSOLA?", x: 70, y: 640, at: fCre, rot: -5 },
    { t: "¿UNA IA?", x: 720, y: 690, at: fSer, rot: 4 },
    { t: "¿UN JUEGO?", x: 110, y: 930, at: fSoul, rot: 3 },
  ];
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="gala" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.5} tint={PINK} />
      <AiImageNote top={192} />
      <Bar active={5} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center" }}>
        <MaskLine delay={0} size={110} shadow={C.ink}>
          ¿Qué crees
        </MaskLine>
        <MaskLine delay={4} size={110} color={PINK_L} shadow={C.ink}>
          que será «Soul»?
        </MaskLine>
      </div>
      <Stage3D top={560} height={460} fov={28} camera={[0, 0, 10]} fade={0} accent={PINK} light={PINK_L}>
        <Hero3D at={2} spin={0.02} float={0.1} turn={-1.2}>
          <Bubble3D at={2} radius={1.35} tension={0.5} accent={PINK} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 0, right: 0, top: 650, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 230, lineHeight: 1, color: "#fff", textShadow: `0 8px 0 ${C.ink}, 0 0 40px ${PINK}`, scale: String(popSpring(frame, fps, 6) * (1 + 0.05 * Math.sin(frame / 5))) }}>
        ?
      </div>
      {chips.map((c) => (
        <div
          key={c.t}
          style={{
            position: "absolute",
            left: c.x,
            top: c.y + Math.sin((frame + c.x) / 9) * 6,
            opacity: frame >= c.at ? 1 : 0,
            scale: String(popSpring(frame, fps, c.at)),
            rotate: `${c.rot}deg`,
            fontFamily: FONT_HEAD,
            fontSize: 50,
            color: "#fff",
            background: "rgba(16,6,22,0.9)",
            border: `4px solid ${PINK_L}`,
            borderRadius: 18,
            padding: "0 22px 4px",
            boxShadow: `0 6px 0 ${C.ink}, 0 0 30px ${PINK}88`,
            whiteSpace: "nowrap",
          }}
        >
          {c.t}
        </div>
      ))}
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
      <div style={{ position: "absolute", left: 50, right: 50, top: 1226, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 19, lineHeight: 1.3, color: "#fff", opacity: lerp(frame, 10, 20, 0, 0.8) }}>
        Fuentes: Geoff Keighley en X (4 dic.) vía PC Gamer e Insider Gaming · Nominaciones: VGC y GameSpot · Hora: 19:30 ET (thegameawards.com)
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#0b0210" }}>
    <UhdPhoto dir={IMG} name="gala" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.24} tint={PINK} />
    <Spotlights color={GOLD_L} opacity={0.7} still />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ position: "relative", width: 190, height: 190, flex: "none" }}>
          <Stage3D width={270} height={270} left={-40} top={-40} fov={24} fade={0} accent={GOLD} light={GOLD_L}>
            <Hero3D at={-60} spin={0} float={0} rotation={[0.12, -0.42, 0]}>
              <Logo3D slug="rockstargames" size={3.4} material="brand" />
            </Hero3D>
          </Stage3D>
        </div>
        <MetalText text="GTA 6" size={240} top="#FFFFFF" mid="#FFD3EA" bot={PINK} shineAt={-100} glow={PINK} />
      </div>
      <div style={{ marginTop: 6 }}>
        <MetalText text="THE GAME AWARDS" size={124} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={-100} glow={GOLD} />
      </div>
      <div style={{ marginTop: 26, fontFamily: FONT_HEAD, fontSize: 124, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 42px 4px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)`, whiteSpace: "nowrap" }}>
        8 NOMINACIONES
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1280, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_HEAD, fontSize: 80, color: "#fff", background: PINK, padding: "4px 34px 8px", borderRadius: 20, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${PINK}` }}>
        Y LA MISTERIOSA «SOUL»
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1450, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: "#fff", textShadow: `0 3px 0 ${C.ink}` }}>
      MADRUGADA DEL VIE 11 · <span style={{ color: GOLD_L }}>01:30 EN ESPAÑA</span>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", opacity: 0.8 }}>
      VIDEOJUEGOS · EN MENOS DE 1 MINUTO
    </div>
    <AiImageNote top={1662} text="IMAGEN DE FONDO GENERADA CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, Enter: enterUp, overlap: TEAR, sfx: null },
  { key: "cifra", firstSeg: "cifra", C: Cifra, Enter: enterDown, overlap: TEAR, sfx: null },
  { key: "soul", firstSeg: "soul", C: Soul, Enter: enterUp, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: enterDown, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: enterUp, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: enterDown, overlap: TEAR, sfx: null },
];

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  return (
    <>
      {/* gancho: diafragma + golpe, «The Game Awards», «el más nominado» y las 8 copas */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.iris} volume={0.45} />
      <Sfx at={at("hook", "llega") - 1} src="pop" volume={0.26} />
      <Sfx at={at("hook", "the") - 2} src="whoosh" volume={0.3} />
      <Sfx at={at("hook", "the")} src="impact" volume={0.36} />
      <Sfx at={at("hook", "the") + 4} src="shimmer" volume={0.24} />
      <Sfx at={at("hook", "mas") - 1} src="stamp" volume={0.44} />
      <Sfx at={at("hook", "nominaciones") - 1} src="ding" volume={0.26} />
      <Sfx at={at("hook", "nominaciones") + 10} src="pop" volume={0.28} />
      {/* corte en cada cambio de escena: diafragma de cámara */}
      {["lema", "cifra", "soul", "util", "opinion", "cierre"].map((id) => (
        <Sfx key={id} at={sceneF(id) - 1} src={TRANS_SFX.iris} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={at("cifra", "8") - 4} src="riser" volume={0.2} />
      <Sfx at={at("cifra", "8") + 12} src="impact" volume={0.42} />
      <Sfx at={at("cifra", "juego") - 2} src="shimmer" volume={0.28} />
      <Sfx at={at("cifra", "musica") - 4} src="whoosh" volume={0.3} />
      <Sfx at={at("cifra", "directo") - 2} src="impact" volume={0.36} />
      <Sfx at={at("cifra", "noche") - 2} src="pop" volume={0.28} />
      <Sfx at={at("soul", "geoff") - 2} src="pop" volume={0.26} />
      <Sfx at={at("soul", "tecnologia") - 4} src="riser" volume={0.22} />
      <Sfx at={at("soul", "futuro") - 2} src="shimmer" volume={0.3} />
      <Sfx at={at("soul", "imagen") - 2} src="tick" volume={0.3} />
      <Sfx at={at("soul", "soul") - 2} src="glitch" volume={0.4} />
      <Sfx at={at("soul", "soul")} src="boom" volume={0.42} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "madrugada") - 2} src="shimmer" volume={0.24} />
      <Sfx at={at("util", "jueves") - 2} src="pop" volume={0.3} />
      <Sfx at={at("util", "viernes") - 4} src="whoosh" volume={0.3} />
      <Sfx at={at("util", "viernes") - 1} src="stamp" volume={0.36} />
      <Sfx at={at("util", "1") - 2} src="ding" volume={0.32} />
      <Sfx at={at("util", "gratis") - 2} src="cash" volume={0.3} />
      <Sfx at={at("util", "youtube") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "twitch") - 2} src="pop" volume={0.28} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "cambiara") - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("opinion", "mucho") - 2} src="riser" volume={0.2} />
      <Sfx at={at("opinion", "prometer", 1) - 2} src="impact" volume={0.42} />
      <Sfx at={at("cierre", "crees") - 2} src="pop" volume={0.3} />
      <Sfx at={at("cierre", "sera") - 2} src="pop" volume={0.3} />
      <Sfx at={at("cierre", "soul") - 2} src="glitch" volume={0.3} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
