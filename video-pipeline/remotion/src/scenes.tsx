/**
 * HISTORIA: «El concierto de Drake en Fortnite bate el récord mundial de conciertos digitales» (Videojuegos · 6 dic 2026).
 * - Según Epic Games, más de 19 millones de jugadores vivieron a la vez «Out of Time», el concierto de Drake (Capitán X)
 *   del 5 de diciembre: el mayor evento en directo de la historia de Fortnite y récord mundial de conciertos digitales
 *   (Billboard, Variety, Complex). Supera los 12,3 millones del concierto de Travis Scott (abril de 2020, dato de Epic).
 * - Detalle útil: ya se puede jugar Fortnite Infinite (temporada 1). Si ganas una partida te conviertes en «Infinite» y
 *   saltas a otra partida en marcha con tus armas (fortnite.com, GameSpot).
 * - Opinión del canal, dicha como opinión: «los conciertos en videojuegos ya son el nuevo estadio».
 *
 * Estilo v2 tematizado (videojuegos + concierto + récord) y «publicación útil» (README): cortes «pixel» rosas
 * (transitions.tsx), fotos UHD generadas con IA en local (./img.sh: luces, escenario, bahia, mando; parallax 2.5D),
 * modelos 3D (models3d.tsx): logo de Fortnite y de Epic Games, trofeo dorado, foto en tarjeta 3D y mando que pulsa «SÍ»;
 * ecualizador del concierto, barras Travis Scott vs. Drake, bucle ∞ de Fortnite Infinite, tarjeta «MI OPINIÓN» y dos
 * efectos gta-fx en español (contador «19M+ jugadores a la vez» y sello «CONFIRMADO · Récord»).
 * Logos reales: node src/tools/logos.mjs fortnite epicgames.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, GREEN, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Gamepad3D, Hero3D, Logo3D, PhotoCard3D, Stage3D, Trophy3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { makeEnter, PixelBurst, TRANS_SFX } from "./transitions";

const IMG = "2026-12-06-videojuegos"; // fotos de ./img.sh stories/2026-12-06-videojuegos (prompts en script.json → "imagenes")

const DATE = "6 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={5} label="VIDEOJUEGOS" date={DATE} />;
const PINK = "#FF2E88";
const PINK_L = "#FF8FC2";
const GOLD = "#FFC94A";
const GOLD_L = "#FFE7A3";
const VIOLET = "#9B5CFF";
const NEON: [string, string, string] = ["#FFFFFF", PINK_L, PINK];
const GOLDS: [string, string, string] = ["#FFFFFF", GOLD_L, GOLD];

// transiciones del tema: píxeles rosas (videojuegos), hacia arriba o hacia abajo
const enterUp = makeEnter("pixel", 1, PINK, PINK_L);
const enterDown = makeEnter("pixel", -1, PINK, PINK_L);
const Open = makeEnter("pixel", 1, PINK, PINK_L, -3);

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
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: size, color, background: bg, border: `3px solid ${border}`, padding: "10px 28px", borderRadius: 999, boxShadow: `0 0 34px ${glow}88`, whiteSpace: "nowrap" }}>
        {children}
      </div>
    </div>
  );
};

// ecualizador de concierto: barras que laten (objeto protagonista del gancho)
const Equalizer: React.FC<{ at: number; x: number; y: number; w: number; h: number; n?: number; boost?: number }> = ({ at, x, y, w, h, n = 17, boost = 0 }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0) return null;
  const on = interpolate(t, [0, 10], [0, 1], clamp);
  const bw = w / n;
  return (
    <svg width={w} height={h + 30} style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
      <defs>
        <linearGradient id="vjEq" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={VIOLET} />
          <stop offset="0.55" stopColor={PINK} />
          <stop offset="1" stopColor={GOLD_L} />
        </linearGradient>
        <filter id="vjEqGlow" x="-20%" y="-40%" width="140%" height="180%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
      {[0, 1].map((layer) =>
        Array.from({ length: n }, (_, i) => {
          const env = 1 - (Math.abs(i - (n - 1) / 2) / ((n - 1) / 2)) * 0.55;
          const beat = 0.35 + 0.65 * Math.abs(Math.sin(frame / (3 + random(`vjf${i}`) * 3) + random(`vjp${i}`) * 6));
          const bh = Math.max(8, h * env * beat * on * (1 + boost * 0.35));
          return (
            <rect
              key={`${layer}-${i}`}
              x={i * bw + bw * 0.16}
              y={h - bh}
              width={bw * 0.68}
              height={bh}
              rx={bw * 0.2}
              fill="url(#vjEq)"
              opacity={layer ? 1 : 0.55}
              filter={layer ? undefined : "url(#vjEqGlow)"}
            />
          );
        }),
      )}
      <rect x={0} y={h + 8} width={w} height={6} rx={3} fill={PINK_L} opacity={0.6 * on} />
    </svg>
  );
};

// =====================================================================
// 1. GANCHO — se abre con píxeles: logo de Fortnite en 3D, «DRAKE» metálico, «RÉCORD MUNDIAL», ecualizador
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const fConc = w("concierto") - 1;
  const fDrake = w("drake") - 1;
  const fFn = w("fortnite") - 1;
  const fBat = w("batido") - 1;
  const fRec = w("record") - 1;
  const fMun = w("mundial") - 1;
  const fDig = w("conciertos") - 1;
  const shA = useShake(fRec, 10, 18);
  const shB = useShake(fDrake, 8, 14);
  const z = punch(frame, fps, fRec, 0.05) * punch(frame, fps, fDrake, 0.03);
  const split = frame >= fRec ? interpolate(frame, [fRec, fRec + 9], [16, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ background: "#0b0210" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="escenario" dur={dur} zoom={[1.08, 1.22]} par={[-30, 28]} dim={0.34} tint={PINK} />
          <Embers n={26} seed="vjh" size={0.75} opacity={0.6} speed={0.8} palette={NEON} />
          <Glint at={fRec + 2} color={GOLD_L} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* logo real en 3D + «FORTNITE» (visible desde el primer fotograma) */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 232, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
              <div style={{ position: "relative", width: 150, height: 150, flex: "none" }}>
                <Stage3D width={230} height={230} left={-40} top={-40} fov={24} fade={0} accent={PINK} light={PINK_L}>
                  <Hero3D at={-8} spin={0} sway={0.5} flips={[fFn - 2]} float={0} turn={-1.2}>
                    <Logo3D slug="fortnite" size={3.4} material="brand" color="#FFFFFF" />
                  </Hero3D>
                </Stage3D>
              </div>
              <MetalText text="FORTNITE" size={150} top="#FFFFFF" mid="#FFD3EA" bot={PINK} shineAt={20} split={split * 0.5} glow={PINK} />
            </div>
          </Slam>
        </div>
        {/* «el concierto de» + «DRAKE» cae metálico */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 400, textAlign: "center", opacity: frame >= fConc ? 1 : 0, scale: String(popSpring(frame, fps, fConc)), fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, letterSpacing: "0.12em", color: PINK_L, textShadow: `0 3px 0 ${C.ink}` }}>
          EL CONCIERTO DE
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 452, display: "flex", justifyContent: "center", opacity: frame >= fDrake ? 1 : 0 }}>
          <Slam at={fDrake} from={2.4} dur={6}>
            <MetalText text="DRAKE" size={230} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fDrake + 10} split={split} glow={GOLD} />
          </Slam>
        </div>
        {/* «ha batido el récord mundial» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 732, display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative" }}>
            <Starburst at={fRec} r={340} color={GOLD_L} />
            <Slam at={fRec} from={3} dur={5} rotate={-10}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 108, lineHeight: 1.12, color: C.ink, background: C.yellow, padding: "0 40px 4px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)`, whiteSpace: "nowrap" }}>
                RÉCORD MUNDIAL
              </div>
            </Slam>
          </div>
        </div>
        {/* ecualizador del concierto: late desde el principio y golpea en «batido» */}
        <Equalizer at={-12} x={150} y={910} w={780} h={175} boost={frame >= fBat ? interpolate(frame, [fBat, fBat + 6, fBat + 16], [0, 1, 0.4], clamp) : 0} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1130 }}>
          <Pill at={fDig} size={44}>
            <span style={{ color: PINK_L }}>●</span> DE CONCIERTOS DIGITALES
          </Pill>
        </div>
        <Shockwave at={fRec} x={540} y={790} color={GOLD_L} />
        <Sparks at={fDrake} x={540} y={560} n={34} seed="vdr" speed={28} colors={["#FFFFFF", GOLD_L, GOLD, PINK_L]} />
        <PixelBurst at={fMun} x={860} y={790} seed="vmun" colors={[PINK, PINK_L, "#FFFFFF", GOLD]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="6 DIC 2026" />
      </div>
      <WhiteFlash at={fRec} peak={0.35} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro sobre el estadio de luces)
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
        <UhdPhoto dir={IMG} name="luces" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={PINK} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <defs>
            <filter id="vjLemaGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
          </defs>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#1a0418" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#3a0d33" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={PINK} strokeWidth="44" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" filter="url(#vjLemaGlow)" opacity={0.75} />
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
      <PixelBurst at={fMenos - 2} x={540} y={1130} seed="lmvj" colors={[PINK, PINK_L, "#FFFFFF", VIOLET]} />
    </AbsoluteFill>
  );
};

// público de píxeles: jugadores genéricos (cabeza + cuerpo) que aparecen en cascada; en «a la vez» laten juntos
const PixelCrowd: React.FC<{ at: number; x: number; y: number; cols: number; rows: number; cell: number; live: number }> = ({ at, x, y, cols, rows, cell, live }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pal = [PINK, GOLD, PINK_L, VIOLET, "#FFFFFF"];
  const beat = frame >= live ? 1 + 0.12 * Math.abs(Math.sin((frame - live) / 3)) : 1;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: cols * cell, height: rows * cell }}>
      {Array.from({ length: cols * rows }, (_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const t0 = at + Math.floor(random(`pc${i}`) * 14);
        const col = pal[Math.floor(random(`pk${i}`) * pal.length)];
        const s = frame >= t0 ? popSpring(frame, fps, t0) * beat : 0;
        return (
          <svg key={i} width={cell - 8} height={cell - 8} viewBox="0 0 8 8" shapeRendering="crispEdges" style={{ position: "absolute", left: c * cell, top: r * cell, scale: String(s), filter: `drop-shadow(0 0 6px ${col})` }}>
            <rect x={3} y={0} width={2} height={2} fill={col} />
            <rect x={2} y={3} width={4} height={3} fill={col} />
            <rect x={2} y={6} width={1} height={2} fill={col} />
            <rect x={5} y={6} width={1} height={2} fill={col} />
          </svg>
        );
      })}
    </div>
  );
};

// =====================================================================
// 3. CIFRA — logo de Epic en 3D, «SEGÚN EPIC GAMES» y contador gta-fx «19M+ jugadores a la vez»
// =====================================================================
const Cifra: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cifra", q, startMs);
  const fEpic = w("epic") - 2;
  const f19 = w("19") - 2;
  const fJug = w("jugadores") - 2;
  const fVez = w("vez") - 2;
  const sh = useShake(f19 + 14, 9, 14);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, f19 + 14, 0.04)) }}>
      <UhdPhoto dir={IMG} name="luces" dur={dur} zoom={[1.05, 1.2]} par={[24, -22]} dim={0.36} tint={VIOLET} />
      <Embers n={20} seed="vjc" size={0.6} opacity={0.5} speed={0.6} palette={GOLDS} />
      <AiImageNote top={192} />
      <Bar active={1} />
      <Stage3D top={232} height={300} fov={26} camera={[0, 0, 10]} fade={0} accent={PINK} light={PINK_L}>
        <Hero3D at={fEpic} spin={0} sway={0.45} flips={[f19]} float={0.06} turn={-2}>
          <Logo3D slug="epicgames" size={3.0} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 0, right: 0, top: 540 }}>
        <Pill at={fEpic + 4} size={38} bg="rgba(10,10,18,0.85)" border="#ffffff">
          <span style={{ display: "inline-flex", alignItems: "center", gap: 14 }}>
            <BrandLogo slug="epicgames" size={40} />
            SEGÚN EPIC GAMES
          </span>
        </Pill>
      </div>
      {/* contador gta-fx traducido: «19M+ · jugadores a la vez» */}
      <GtaFx name="vj-jugadores" from={Math.max(0, f19 - 4)} durationInFrames={Math.max(1, Math.min(90, dur - (f19 - 4)))} style={{ translate: "0 90px" }} />
      {/* «jugadores … a la vez»: público de píxeles que se llena junto al número */}
      <PixelCrowd at={fJug} x={735} y={790} cols={5} rows={4} cell={54} live={fVez} />
      <Sparks at={f19 + 14} x={400} y={880} n={30} seed="c19" speed={26} colors={["#FFFFFF", GOLD_L, GOLD, PINK_L]} />
      <PixelBurst at={fVez} x={870} y={900} seed="cvez" colors={[PINK, PINK_L, "#FFFFFF", GOLD]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. RÉCORD — barras Travis Scott (12,3 M, 2020) vs. Drake (19 M+, 2026), trofeo 3D y sello «CONFIRMADO · Récord»
// =====================================================================
const BAR_X = 160;
const BAR_W = 760;
const TRAVIS = 12.3 / 19.4; // proporción aproximada de las barras (19 M+ = barra llena)
const RecordRow: React.FC<{ at: number; grow: number; y: number; name: string; year: string; value: string; color: string; frac: number; dim?: number; tag?: React.ReactNode }> = ({
  at,
  grow,
  y,
  name,
  year,
  value,
  color,
  frac,
  dim = 1,
  tag,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [at, at + grow], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const len = Math.max(0, (BAR_W - 12) * frac * p);
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: 150, opacity: frame >= at ? dim : 0 }}>
      <div style={{ position: "absolute", left: BAR_X, top: 0, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 36, color: "#fff", letterSpacing: "0.04em", textShadow: `0 3px 0 ${C.ink}` }}>
        {name} <span style={{ color, opacity: 0.9 }}>· {year}</span>
      </div>
      <div style={{ position: "absolute", left: BAR_X, top: 52, width: BAR_W, height: 70, borderRadius: 35, background: "rgba(10,4,14,0.72)", border: "3px solid rgba(255,255,255,0.25)" }} />
      <div style={{ position: "absolute", left: BAR_X + 6, top: 58, width: len, height: 58, borderRadius: 29, background: `linear-gradient(90deg, ${color}aa, ${color})`, boxShadow: `0 0 30px ${color}` }} />
      <div
        style={{
          position: "absolute",
          left: BAR_X + 6 + len - 200,
          width: 180,
          top: 56,
          textAlign: "right",
          fontFamily: FONT_HEAD,
          fontSize: 56,
          lineHeight: 1.1,
          color: C.ink,
          opacity: p > 0.35 ? 1 : 0,
          scale: String(popSpring(frame, fps, at + grow - 4)),
        }}
      >
        {value}
      </div>
      {tag}
    </div>
  );
};

const Record: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("record", q, startMs);
  const fSup = w("supera") - 2;
  const f12 = w("12") - 2;
  const fTra = w("travis") - 2;
  const fMay = w("mayor") - 2;
  const fHis = w("historia") - 2;
  const fDrakeBar = fSup + 4;
  const fPass = fDrakeBar + 8; // la barra de Drake pasa a la de Travis Scott
  const sh = useShake(fPass, 9, 14);
  const pulse12 = frame >= f12 ? interpolate(frame, [f12, f12 + 5, f12 + 12], [1, 1.08, 1], clamp) : 1;
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fMay, 0.04)) }}>
      <UhdPhoto dir={IMG} name="escenario" dur={dur} zoom={[1.18, 1.3]} par={[26, -24]} pan={[0, -30]} dim={0.46} tint={VIOLET} />
      <AiImageNote top={192} />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center" }}>
        <MaskLine delay={0} size={104} shadow={C.ink}>
          Nuevo récord
        </MaskLine>
      </div>
      {/* trofeo dorado en 3D: entra con el récord y da una vuelta en «el mayor evento» */}
      <Stage3D top={340} height={290} fov={28} camera={[0, 0.25, 10]} fade={0} accent={GOLD} light={GOLD_L}>
        <Hero3D at={2} spin={0.03} float={0.08} turn={-2.4} scale={1.1} flips={[fMay]}>
          <Trophy3D at={2} accent={GOLD} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", inset: 0, opacity: interpolate(frame, [fMay - 6, fMay], [1, 0], clamp), translate: `0 ${interpolate(frame, [fMay - 6, fMay], [0, 40], clamp)}px` }}>
      <div style={{ scale: String(pulse12), transformOrigin: "540px 700px", position: "absolute", inset: 0 }}>
        <RecordRow
          at={fSup - 2}
          grow={10}
          y={640}
          name="TRAVIS SCOTT"
          year="2020"
          value="12,3 M"
          color={PINK_L}
          frac={TRAVIS}
          dim={frame >= fPass ? 0.75 : 1}
          tag={
            <div style={{ position: "absolute", left: BAR_X + 560, top: -8, opacity: frame >= fTra ? 1 : 0, scale: String(popSpring(frame, fps, fTra)), rotate: "4deg", fontFamily: FONT_HEAD, fontSize: 40, color: "#fff", background: C.red, padding: "0 16px 2px", borderRadius: 10, boxShadow: `0 5px 0 ${C.ink}` }}>
              SUPERADO
            </div>
          }
        />
      </div>
      <RecordRow at={fDrakeBar} grow={20} y={795} name="DRAKE" year="2026" value="19 M+" color={GOLD} frac={1} />
      </div>
      <PixelBurst at={fPass} x={BAR_X + 6 + (BAR_W - 12) * TRAVIS} y={882} seed="vpass" colors={[GOLD, GOLD_L, "#FFFFFF", PINK]} />
      <Sparks at={fDrakeBar + 18} x={BAR_X + BAR_W - 10} y={882} n={28} seed="vbar" speed={24} colors={["#FFFFFF", GOLD_L, GOLD]} />
      <Shockwave at={fMay} x={540} y={480} color={GOLD_L} max={420} width={22} />
      <Sparks at={fMay + 2} x={540} y={470} n={30} seed="vmay" speed={24} colors={["#FFFFFF", GOLD_L, GOLD]} />
      <Sparks at={fHis} x={540} y={470} n={26} seed="vhis" speed={22} colors={["#FFFFFF", GOLD_L, GOLD]} />
      {/* «el mayor evento en directo de la historia de Fortnite»: tarjeta + sello «CONFIRMADO · Récord» (gta-fx traducido) */}
      <GtaFx name="vj-confirmado" from={Math.max(0, fMay - 2)} durationInFrames={Math.max(1, Math.min(72, dur - (fMay - 2)))} style={{ translate: "0 -110px" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. LO ÚTIL — Fortnite Infinite ya se puede jugar: bucle ∞ «si ganas → saltas a otra partida → con tus armas»
// =====================================================================
const INF_CX = 540;
const INF_CY = 832;
const INF_A = 330;
const infPt = (t: number): [number, number] => {
  const s = Math.sin(t);
  const c = Math.cos(t);
  const d = 1 + s * s;
  return [INF_CX + (INF_A * c) / d, INF_CY + (INF_A * s * c) / d];
};
// de la punta izquierda (t = π) a la vuelta completa (t = 3π)
const INF_PATH = Array.from({ length: 121 }, (_, i) => {
  const [x, y] = infPt(Math.PI + (i / 120) * 2 * Math.PI);
  return `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`;
}).join(" ");

const PinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={14} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} />
    <circle cx={16.5} cy={10.5} r={3} fill="#fff" opacity={0.8} />
    <path d="M 20 24 L 20 38" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

const Step: React.FC<{ at: number; y: number; n: string; children: React.ReactNode; color: string }> = ({ at, y, n, children, color }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: frame >= at ? 1 : 0, scale: String(popSpring(frame, fps, at)) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: FONT_HEAD, fontSize: 54, lineHeight: 1.1, color: "#fff", background: "rgba(16,6,22,0.86)", border: `3px solid ${color}`, padding: "4px 30px 6px 10px", borderRadius: 999, boxShadow: `0 0 30px ${color}77` }}>
        <span style={{ width: 62, height: 62, borderRadius: 31, background: color, color: C.ink, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 44 }}>{n}</span>
        {children}
      </div>
    </div>
  );
};

const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("util", q, startMs);
  const fJugar = w("jugar") - 2;
  const fFnI = w("fortnite") - 2;
  const fGan = w("ganas") - 2;
  const fSal = w("saltas") - 2;
  const fMar = w("marcha") - 2;
  const fArm = w("armas") - 2;
  const sh = useShake(fFnI + 2, 9, 14);
  const draw = interpolate(frame, [fGan, fArm + 6], [0, 1], { ...clamp, easing: Easing.bezier(0.45, 0, 0.3, 1) });
  const [dx, dy] = infPt(Math.PI + draw * 2 * Math.PI);
  const lobe = (at: number) => (frame >= at ? popSpring(frame, fps, at) : 0);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="bahia" dur={dur} zoom={[1.05, 1.18]} par={[-24, 24]} dim={0.4} tint={VIOLET} />
      <AiImageNote top={192} />
      <Bar active={3} />
      {/* etiqueta «LO ÚTIL» (consejo de TikTok: detalles útiles) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 352 }}>
        <Pill at={fJugar} size={38}>
          YA SE PUEDE JUGAR · TEMPORADA 1
        </Pill>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 432, display: "flex", flexDirection: "column", alignItems: "center", opacity: frame >= fFnI ? 1 : 0 }}>
        <Slam at={fFnI} from={2.4} dur={6} rotate={-4}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <MetalText text="FORTNITE" size={96} top="#FFFFFF" mid="#FFD3EA" bot={PINK} shineAt={fFnI + 8} glow={PINK} />
            <div style={{ marginTop: -6 }}>
              <MetalText text="INFINITE" size={150} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fFnI + 14} glow={GOLD} />
            </div>
          </div>
        </Slam>
      </div>
      {/* bucle ∞: si ganas → saltas a otra partida en marcha (el punto recorre el bucle) */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: frame >= fGan - 4 ? 1 : 0 }}>
        <defs>
          <linearGradient id="vjInf" x1="0" x2="1">
            <stop offset="0" stopColor={GOLD} />
            <stop offset="0.5" stopColor={PINK_L} />
            <stop offset="1" stopColor={PINK} />
          </linearGradient>
          <filter id="vjInfGlow" x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
        </defs>
        <path d={INF_PATH} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
        <path d={INF_PATH} fill="none" stroke="url(#vjInf)" strokeWidth={34} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} strokeLinecap="round" strokeLinejoin="round" filter="url(#vjInfGlow)" opacity={0.7} />
        <path d={INF_PATH} fill="none" stroke="url(#vjInf)" strokeWidth={22} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} strokeLinecap="round" strokeLinejoin="round" />
        {draw > 0 && draw < 1 ? <circle cx={dx} cy={dy} r={22} fill="#fff" stroke={C.ink} strokeWidth={5} /> : null}
      </svg>
      {/* iconos en cada lazo: trofeo (si ganas) y rayo (saltas) */}
      <div style={{ position: "absolute", left: INF_CX - 200 - 50, top: INF_CY - 50, width: 100, height: 100, scale: String(lobe(fGan)) }}>
        <svg width={100} height={100} viewBox="0 0 100 100">
          <circle cx={50} cy={50} r={46} fill="rgba(16,6,22,0.9)" stroke={GOLD} strokeWidth={5} />
          <path d="M 32 28 H 68 V 44 Q 68 62 50 64 Q 32 62 32 44 Z" fill={GOLD} />
          <path d="M 32 32 H 22 Q 22 48 34 50 M 68 32 H 78 Q 78 48 66 50" fill="none" stroke={GOLD} strokeWidth={5} />
          <rect x={45} y={63} width={10} height={10} fill={GOLD} />
          <rect x={36} y={72} width={28} height={8} rx={3} fill={GOLD} />
        </svg>
      </div>
      <div style={{ position: "absolute", left: INF_CX + 200 - 50, top: INF_CY - 50, width: 100, height: 100, scale: String(lobe(fSal)) }}>
        <svg width={100} height={100} viewBox="0 0 100 100">
          <circle cx={50} cy={50} r={46} fill="rgba(16,6,22,0.9)" stroke={PINK} strokeWidth={5} />
          <path d="M 56 18 L 32 54 H 50 L 44 82 L 70 44 H 52 Z" fill={PINK_L} stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
        </svg>
      </div>
      <Step at={fGan} y={968} n="1" color={GOLD}>
        SI GANAS…
      </Step>
      <Step at={fSal} y={1056} n="2" color={PINK}>
        SALTAS A OTRA PARTIDA
      </Step>
      <Step at={fArm - 2} y={1144} n="3" color={PINK_L}>
        CON TUS ARMAS
      </Step>
      <PixelBurst at={fMar} x={INF_CX + 200} y={INF_CY} seed="umar" colors={[PINK, PINK_L, "#FFFFFF", GOLD]} />
      <Sparks at={fFnI} x={540} y={560} n={30} seed="ufni" speed={26} colors={["#FFFFFF", GOLD_L, GOLD, PINK_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. MI OPINIÓN — tarjeta «MI OPINIÓN», foto del estadio de luces en una tarjeta 3D y «YA SON EL NUEVO ESTADIO»
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("opinion", q, startMs);
  const fConc = w("conciertos") - 2;
  const fVid = w("videojuegos") - 2;
  const fNue = w("nuevo") - 2;
  const fEst = w("estadio") - 2;
  const sh = useShake(fEst, 10, 16);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fEst, 0.05)) }}>
      <AbsoluteFill style={{ filter: "blur(4px)", scale: "1.06" }}>
        <UhdPhoto dir={IMG} name="escenario" dur={dur} zoom={[1.25, 1.35]} par={[0, 0]} dim={0.55} tint={VIOLET} />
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
        <MaskLine delay={fConc} size={96} shadow={C.ink}>
          Los conciertos
        </MaskLine>
        <MaskLine delay={fVid} size={96} color={PINK_L} shadow={C.ink}>
          en videojuegos
        </MaskLine>
      </div>
      <Stage3D top={548} height={460} fov={30} camera={[0, 0, 10]} fade={0} accent={GOLD} light={GOLD_L}>
        <Hero3D at={fVid} spin={0} sway={0.35} float={0.07} turn={-1.6} scale={1.5}>
          <PhotoCard3D dir={IMG} name="luces" width={2.3} accent={GOLD} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1018, display: "flex", flexDirection: "column", alignItems: "center", opacity: frame >= fNue ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fEst} r={330} color={GOLD_L} />
          <Slam at={fNue} from={2.6} dur={6} rotate={-5}>
            <MetalText text="YA SON EL NUEVO ESTADIO" size={84} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fEst + 6} glow={GOLD} />
          </Slam>
        </div>
      </div>
      <Shockwave at={fEst} x={540} y={1062} color={GOLD_L} />
      <Sparks at={fEst} x={540} y={1062} n={34} seed="oest" speed={28} colors={["#FFFFFF", GOLD_L, GOLD, PINK_L]} />
      <Embers n={16} seed="opn" size={0.6} opacity={0.5} speed={0.6} palette={GOLDS} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. CIERRE — ¿lo viste en directo? + mando en 3D que pulsa «SÍ»
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fDir = w("directo") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const fTap = fDir + 10;
  const tx = lerp(frame, fDir - 6, fTap - 2, 960, 330, EASE_MOVE);
  const ty = lerp(frame, fDir - 6, fTap - 2, 1250, 990, EASE_MOVE);
  const press = interpolate(frame, [fTap - 2, fTap, fTap + 3, fTap + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="mando" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.45} tint={PINK} />
      <AiImageNote top={192} />
      <Bar active={5} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center" }}>
        <MaskLine delay={0} size={118} shadow={C.ink}>
          ¿Lo viste
        </MaskLine>
        <MaskLine delay={4} size={118} color={PINK_L} shadow={C.ink}>
          en directo?
        </MaskLine>
      </div>
      <Stage3D top={540} height={340} fov={28} camera={[0, 0, 10]} fade={0} accent={PINK} light={PINK_L}>
        <Hero3D at={2} spin={0} sway={0.35} float={0.08} turn={-1.6} rotation={[0.35, 0, 0]}>
          <Gamepad3D at={2} accent={PINK} press={[fTap - 2]} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 120, right: 120, top: 905, display: "flex", gap: 40, justifyContent: "center" }}>
        {[
          { t: "SÍ", c: PINK },
          { t: "NO", c: "#3a3550" },
        ].map((b, i) => (
          <div
            key={b.t}
            style={{
              position: "relative",
              width: 330,
              height: 170,
              borderRadius: 30,
              background: b.c,
              color: "#fff",
              fontFamily: FONT_HEAD,
              fontSize: 108,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              scale: String(popSpring(frame, fps, 6 + i * 4) * (i === 0 ? press : 1 + 0.03 * Math.sin((frame + 10) / 5))),
              boxShadow: `0 0 ${i === 0 && frame >= fTap ? 70 : 40}px ${b.c}`,
              border: "4px solid rgba(255,255,255,0.6)",
            }}
          >
            {b.t}
            {i === 0 && frame >= fTap ? (
              <div style={{ position: "absolute", right: -18, top: -18, width: 66, height: 66, borderRadius: 33, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", scale: String(popSpring(frame, fps, fTap)) }}>
                <svg width={40} height={40} viewBox="0 0 40 40">
                  <path d="M 8 21 L 17 30 L 33 11" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <Shockwave at={fTap} x={330} y={990} color={PINK_L} max={300} width={20} />
      <PixelBurst at={fTap} x={330} y={990} seed="ctap" colors={[PINK, PINK_L, "#FFFFFF"]} />
      {frame >= fDir - 6 && frame < fTap + 16 ? (
        <div
          style={{
            position: "absolute",
            left: tx - 38,
            top: ty - 38,
            width: 76,
            height: 76,
            borderRadius: 38,
            background: "rgba(255,255,255,0.28)",
            border: "6px solid #fff",
            boxShadow: `0 0 0 4px ${C.ink}`,
            scale: String(frame >= fTap - 2 && frame < fTap + 4 ? 0.8 : 1),
            opacity: interpolate(frame, [fTap + 8, fTap + 16], [1, 0], clamp),
          }}
        />
      ) : null}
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
      <div style={{ position: "absolute", left: 60, right: 60, top: 1232, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 19, color: "#fff", opacity: lerp(frame, 10, 20, 0, 0.78) }}>
        Fuente: Epic Games (vía Billboard, Variety y Complex) · Fortnite Infinite: fortnite.com y GameSpot
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#0b0210" }}>
    <UhdPhoto dir={IMG} name="escenario" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.22} tint={PINK} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ position: "relative", width: 170, height: 170, flex: "none" }}>
          <Stage3D width={250} height={250} left={-40} top={-40} fov={24} fade={0} accent={PINK} light={PINK_L}>
            <Hero3D at={-60} spin={0} float={0} rotation={[0.12, -0.42, 0]}>
              <Logo3D slug="fortnite" size={3.4} material="brand" color="#FFFFFF" />
            </Hero3D>
          </Stage3D>
        </div>
        <MetalText text="FORTNITE" size={170} top="#FFFFFF" mid="#FFD3EA" bot={PINK} shineAt={-100} glow={PINK} />
      </div>
      <div style={{ marginTop: 10 }}>
        <MetalText text="DRAKE" size={300} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={-100} glow={GOLD} />
      </div>
      <div style={{ marginTop: 4, fontFamily: FONT_HEAD, fontSize: 124, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 42px 4px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)`, whiteSpace: "nowrap" }}>
        RÉCORD MUNDIAL
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1290, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_HEAD, fontSize: 84, color: "#fff", background: PINK, padding: "4px 34px 8px", borderRadius: 20, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${PINK}` }}>
        +19 MILLONES A LA VEZ
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1450, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 38, color: "#fff" }}>
      CONCIERTO DIGITAL · SEGÚN EPIC GAMES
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
  { key: "record", firstSeg: "record", C: Record, Enter: enterUp, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: enterDown, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: enterUp, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: enterDown, overlap: TEAR, sfx: null },
];

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  return (
    <>
      {/* gancho: píxeles + golpe, «DRAKE», «RÉCORD MUNDIAL» y «conciertos digitales» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.pixel} volume={0.45} />
      <Sfx at={at("hook", "concierto") - 1} src="pop" volume={0.26} />
      <Sfx at={at("hook", "drake") - 2} src="whoosh" volume={0.3} />
      <Sfx at={at("hook", "drake")} src="impact" volume={0.38} />
      <Sfx at={at("hook", "fortnite") - 1} src="shimmer" volume={0.24} />
      <Sfx at={at("hook", "batido") - 2} src="riser" volume={0.22} />
      <Sfx at={at("hook", "record") - 1} src="stamp" volume={0.44} />
      <Sfx at={at("hook", "mundial") - 1} src="impact" volume={0.36} />
      <Sfx at={at("hook", "conciertos") - 1} src="pop" volume={0.3} />
      {/* corte en cada cambio de escena: píxeles */}
      {["lema", "cifra", "record", "util", "opinion", "cierre"].map((id) => (
        <Sfx key={id} at={sceneF(id) - 1} src={TRANS_SFX.pixel} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={at("cifra", "epic") - 2} src="whoosh" volume={0.3} />
      <Sfx at={at("cifra", "19") - 4} src="riser" volume={0.2} />
      <Sfx at={at("cifra", "19") + 12} src="impact" volume={0.42} />
      <Sfx at={at("cifra", "jugadores") - 2} src="pop" volume={0.26} />
      <Sfx at={at("cifra", "vez") - 2} src="ding" volume={0.28} />
      <Sfx at={at("record", "supera") - 4} src="whoosh" volume={0.3} />
      <Sfx at={at("record", "supera") + 10} src="impact" volume={0.38} />
      <Sfx at={at("record", "travis") - 2} src="stamp" volume={0.34} />
      <Sfx at={at("record", "mayor") - 4} src="shimmer" volume={0.3} />
      <Sfx at={at("record", "mayor") + 6} src="stamp" volume={0.4} />
      <Sfx at={at("record", "historia") - 2} src="cash" volume={0.3} />
      <Sfx at={at("util", "jugar") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "fortnite") - 2} src="impact" volume={0.38} />
      <Sfx at={at("util", "ganas") - 2} src="ding" volume={0.3} />
      <Sfx at={at("util", "saltas") - 2} src="warp" volume={0.3} />
      <Sfx at={at("util", "marcha") - 2} src="blip" volume={0.3} />
      <Sfx at={at("util", "armas") - 4} src="lock" volume={0.36} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "videojuegos") - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("opinion", "nuevo") - 2} src="riser" volume={0.2} />
      <Sfx at={at("opinion", "estadio") - 2} src="impact" volume={0.42} />
      <Sfx at={at("cierre", "directo") + 8} src="lock" volume={0.4} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
