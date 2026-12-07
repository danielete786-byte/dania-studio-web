/**
 * HISTORIA: «Dawn of War 4 bate el récord de su saga en Steam: más de 71.000 jugadores a la vez» (videojuegos · 7 dic 2026).
 * - Warhammer 40,000: Dawn of War IV (KING Art / Deep Silver) salió el 3 de diciembre de 2026, solo en PC (Steam).
 * - SteamDB registró un pico de 71.163 jugadores simultáneos en Steam en su semana de estreno: récord de la saga (el
 *   anterior era Dawn of War III, 25.676 en 2017) y a 2.765 del récord de Age of Empires IV (73.928). Lo publican SteamDB
 *   (noticia en Steam), GamesRadar (7 dic.) y otros medios.
 * - Detalle útil: salió el 3 de diciembre y es solo para PC, en Steam. Consejo: revisa los requisitos de tu PC.
 * - Opinión del canal, dicha como opinión: «la estrategia en tiempo real no estaba muerta; solo faltaba un buen juego».
 *
 * Estilo v2 tematizado (guerra de ciencia ficción + récord) y «publicación útil» (README): apertura y cortes «warp» rosas
 * (el universo de ciencia ficción) y «bars» que suben (el récord); fotos UHD generadas con IA en local (./img.sh: campo,
 * mando, catedral; parallax 2.5D); 3D (models3d.tsx): logo real de Steam, trofeo y barras 3D (Dawn of War III frente a
 * Dawn of War 4); corona del récord de Age of Empires IV, monitor «SOLO EN PC», electrocardiograma que vuelve a latir,
 * tarjeta «MI OPINIÓN», toque en el botón y dos efectos gta-fx en español (sello «CONFIRMADO · SteamDB» y contador «71.163»).
 * Logos reales: node src/tools/logos.mjs steam
 * Contador gta-fx (26-stat-counter): numSize 200 y maxWidth 520 para dejar libre la columna derecha (con 300 el número
 * ocupa casi todo el ancho y pisa la corona de Age of Empires IV).
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Bars3D, Hero3D, Logo3D, Stage3D, Trophy3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, makeEnter, PixelBurst, TRANS_SFX } from "./transitions";

const IMG = "2026-12-07-videojuegos"; // fotos de ./img.sh stories/2026-12-07-videojuegos (prompts en script.json → "imagenes")

const DATE = "7 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={5} label="VIDEOJUEGOS" date={DATE} />;
const PINK = "#FF2E88"; // rosa del canal (videojuegos)
const PINK_L = "#FF8FC2";
const GOLD = "#FFC94A"; // oro imperial
const GOLD_L = "#FFE7A3";
const BLOOD = "#E0262F";
const BLOOD_L = "#FF7A7F";
const STEEL = "#7D8597";
const OK_GREEN = "#2EE6A0";
const RED = "#FF3B4E";
const PINKS: [string, string, string] = ["#FFFFFF", PINK_L, PINK];
const GOLDS: [string, string, string] = ["#FFFFFF", GOLD_L, GOLD];
const EMBER: [string, string, string] = [GOLD_L, "#FF9A3D", BLOOD];

// transiciones del tema: salto «warp» (universo de ciencia ficción) y barras que suben (el récord)
const Open = makeEnter("warp", 1, PINK, PINK_L, -3);
const barsUp = makeEnter("bars", 1, PINK, PINK_L);
const warpIn = makeEnter("warp", 1, PINK, PINK_L);
const warpOut = makeEnter("warp", -1, PINK, PINK_L);

const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(26,4,14,0.88)",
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

const CheckIcon: React.FC<{ size: number; color?: string }> = ({ size, color = C.ink }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <path d="M 8 21 L 17 30 L 33 11" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={14} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} />
    <circle cx={16.5} cy={10.5} r={3} fill="#fff" opacity={0.8} />
    <path d="M 20 24 L 20 38" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

const CrownIcon: React.FC<{ size: number; color?: string }> = ({ size, color = GOLD }) => (
  <svg width={size} height={size * 0.72} viewBox="0 0 100 72" style={{ overflow: "visible" }}>
    <path d="M 8 64 L 4 16 L 30 38 L 50 6 L 70 38 L 96 16 L 92 64 Z" fill={color} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    <circle cx={4} cy={14} r={6} fill={color} stroke={C.ink} strokeWidth={3} />
    <circle cx={50} cy={6} r={6} fill={color} stroke={C.ink} strokeWidth={3} />
    <circle cx={96} cy={14} r={6} fill={color} stroke={C.ink} strokeWidth={3} />
    <rect x={8} y={56} width={84} height={10} rx={3} fill="#B87A0E" />
  </svg>
);

// cursor de toque (círculo blanco)
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <div style={{ position: "absolute", left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: 38, background: "rgba(255,255,255,0.28)", border: "6px solid #fff", boxShadow: `0 0 0 4px ${C.ink}`, scale: String(down ? 0.8 : 1), opacity }} />
);

// =====================================================================
// 1. GANCHO — se abre con un salto «warp»: logo de Steam en 3D + «DAWN OF WAR 4», «RÉCORD DE SU SAGA», trofeo 3D y
//    «+71.000 JUGADORES A LA VEZ»
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fBat = w("batir") - 2;
  const fRec = w("record") - 2;
  const fSte = w("steam") - 2;
  const f71 = w("71") - 2;
  const fVez = w("vez") - 2;
  const shA = useShake(fRec, 10, 16);
  const shB = useShake(f71, 10, 16);
  const z = punch(frame, fps, fRec, 0.05) * punch(frame, fps, f71, 0.05);
  const split = frame >= fRec ? interpolate(frame, [fRec, fRec + 9], [16, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ background: "#0c0306" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="campo" dur={dur} zoom={[1.08, 1.22]} par={[-30, 28]} dim={0.4} tint={BLOOD} />
          <Embers n={30} seed="dwh" size={0.8} opacity={0.6} speed={0.9} palette={EMBER} />
          <Glint at={f71 + 2} color={GOLD_L} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* logo real de Steam en 3D + «DAWN OF WAR 4» (visible desde el primer fotograma) */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 232, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div style={{ position: "relative", width: 150, height: 150, flex: "none" }}>
                <Stage3D width={230} height={230} left={-40} top={-40} fov={24} fade={0} accent={PINK} light={GOLD_L}>
                  <Hero3D at={-8} spin={0} sway={0.5} flips={[fSte]} float={0} turn={-1.2}>
                    <Logo3D slug="steam" size={4.2} />
                  </Hero3D>
                </Stage3D>
              </div>
              <MetalText text="DAWN OF WAR 4" size={118} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={16} split={split * 0.5} glow={BLOOD} />
            </div>
          </Slam>
        </div>
        {/* «récord de su saga» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 420, display: "flex", justifyContent: "center", opacity: frame >= fRec ? 1 : 0 }}>
          <div style={{ position: "relative" }}>
            <Starburst at={fRec} r={330} color={PINK_L} />
            <Slam at={fRec} from={3} dur={5} rotate={-10}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 104, lineHeight: 1.12, color: C.ink, background: C.yellow, padding: "0 40px 4px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)`, whiteSpace: "nowrap" }}>
                RÉCORD DE SU SAGA
              </div>
            </Slam>
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 572 }}>
          <Pill at={fSte} size={40}>
            <BrandLogo slug="steam" size={44} /> EN STEAM
          </Pill>
        </div>
        {/* trofeo 3D del récord */}
        <Stage3D top={650} height={400} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={GOLD_L}>
          <Hero3D at={fBat} spin={0.03} float={0.06} turn={-1.6} scale={1.15} flips={[f71]}>
            <Trophy3D at={fBat} accent={PINK} />
          </Hero3D>
        </Stage3D>
        {/* «más de 71.000 jugadores a la vez» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1030, display: "flex", justifyContent: "center", opacity: frame >= f71 ? 1 : 0 }}>
          <Slam at={f71} from={2.4} dur={6}>
            <MetalText text="+71.000" size={150} top="#FFFFFF" mid={PINK_L} bot={PINK} shineAt={f71 + 8} glow={PINK} />
          </Slam>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1190 }}>
          <Pill at={fVez - 6} size={38} bg={C.yellow} color={C.ink} border={C.ink} glow={GOLD}>
            JUGADORES A LA VEZ
          </Pill>
        </div>
        <Shockwave at={fRec} x={540} y={470} color={PINK_L} />
        <Shockwave at={f71} x={540} y={850} color={GOLD_L} max={460} />
        <Sparks at={fRec} x={540} y={470} n={30} seed="dwr" speed={26} colors={["#FFFFFF", GOLD_L, PINK_L, PINK]} />
        <Sparks at={f71} x={540} y={1100} n={34} seed="dw7" speed={28} colors={["#FFFFFF", GOLD_L, GOLD, PINK]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="7 DIC 2026" />
      </div>
      <WhiteFlash at={fRec} peak={0.3} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro rosa sobre el campo de batalla desenfocado)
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
        <UhdPhoto dir={IMG} name="campo" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={BLOOD} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#1a0410" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#3a0d22" strokeWidth="34" />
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
      <CircleMark at={fMenos + 2} w={760} h={250} color={GOLD_L} width={10} style={{ left: 160, top: 1040 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. EL RÉCORD — sello gta-fx «CONFIRMADO · SteamDB»; «CASI EL TRIPLE» y barras 3D Dawn of War III (2017) → 4 (2026)
// =====================================================================
const Record: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("record", q, startMs);
  const fSeg = w("segun") - 2;
  const fTri = w("triplica") - 2;
  const fDow = w("dawn") - 2;
  const f17 = w("2017") - 2;
  const stampFrom = Math.max(0, fSeg - 2);
  const stampLen = 70;
  const fBars = Math.max(stampFrom + stampLen - 6, fDow - 8);
  const sh = useShake(stampFrom + 12, 8, 12);
  const shT = useShake(fTri, 10, 16);
  const labels = [
    { x: 358, at: fBars, name: "DAWN OF WAR III", year: "2017", n: "25.676", c: STEEL },
    { x: 722, at: fBars + 8, name: "DAWN OF WAR 4", year: "2026", n: "71.163", c: PINK },
  ];
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shT.x}px ${sh.y + shT.y}px`, scale: String(punch(frame, fps, stampFrom + 12, 0.03) * punch(frame, fps, fTri, 0.05)) }}>
      <UhdPhoto dir={IMG} name="mando" dur={dur} zoom={[1.05, 1.2]} par={[24, -22]} dim={0.46} tint={BLOOD} />
      <Embers n={18} seed="dwe" size={0.6} opacity={0.5} speed={0.6} palette={GOLDS} />
      <AiImageNote top={192} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
        <Pill at={fSeg} size={38}>
          SEGÚN <span style={{ color: PINK_L }}>STEAMDB</span>
        </Pill>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center", opacity: frame >= fTri ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fTri} r={300} color={GOLD_L} />
          <Slam at={fTri} from={2.6} dur={6} rotate={-6}>
            <MetalText text="CASI EL TRIPLE" size={124} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fTri + 8} glow={BLOOD} />
          </Slam>
        </div>
      </div>
      {/* sello gta-fx traducido: «CONFIRMADO · Fuente: SteamDB · Récord en Steam · 71.163 jugadores a la vez» */}
      <GtaFx name="vj7-sello" from={stampFrom} durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))} style={{ translate: "0 -110px" }} />
      <Sparks at={stampFrom + 12} x={540} y={760} n={26} seed="dws" speed={22} colors={["#FFFFFF", GOLD_L, GOLD]} />
      {/* barras 3D: Dawn of War III (2017) frente a Dawn of War 4 (2026), con flecha que sube */}
      <Stage3D top={500} height={560} fov={30} camera={[0, 1.6, 8]} lookAt={[0, 1.2, 0]} fade={0} accent={PINK} light={GOLD_L}>
        <Hero3D at={fBars} spin={0} float={0} turn={0} sway={0.12}>
          <Bars3D at={fBars} stagger={8} values={[25676 / 71163, 1]} colors={[STEEL, PINK]} maxH={3.1} gap={3} barW={1.3} arrow="up" />
        </Hero3D>
      </Stage3D>
      {labels.map((l) => (
        <div key={l.name} style={{ position: "absolute", left: l.x - 160, width: 320, top: 1064, textAlign: "center", opacity: frame >= l.at ? 1 : 0, scale: String(popSpring(frame, fps, l.at)) }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 64, lineHeight: 1, color: "#fff", textShadow: `0 4px 0 ${C.ink}, 0 0 24px ${l.c}` }}>{l.n}</div>
          <div style={{ marginTop: 6, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 26, color: l.c === PINK ? PINK_L : "#C9CFDB", textShadow: `0 2px 0 ${C.ink}` }}>
            {l.name} · {l.year}
          </div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1200, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 24, color: "rgba(255,255,255,0.82)", opacity: frame >= f17 ? 1 : 0 }}>
        Pico de jugadores simultáneos en Steam (SteamDB)
      </div>
      <Shockwave at={fBars + 14} x={722} y={760} color={PINK_L} max={360} />
      <Sparks at={fBars + 14} x={722} y={700} n={30} seed="dwb" speed={24} colors={["#FFFFFF", PINK_L, PINK, GOLD_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. EL RIVAL — contador gta-fx «71.163» y la corona de Age of Empires IV (73.928): se queda a 2.765
// =====================================================================
const Rival: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("rival", q, startMs);
  const fQue = w("queda") - 2;
  const fMen = w("menos") - 2;
  const fRec = w("record") - 2;
  const fAge = w("age") - 2;
  const fxFrom = Math.max(0, fQue - 6);
  const fxLen = Math.max(1, Math.min(126, dur - fxFrom));
  const sh = useShake(fAge, 9, 14);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fAge, 0.04)) }}>
      <UhdPhoto dir={IMG} name="catedral" dur={dur} zoom={[1.05, 1.18]} par={[-24, 24]} dim={0.5} tint={BLOOD} />
      <Embers n={16} seed="dwv" size={0.55} opacity={0.45} speed={0.5} palette={EMBER} />
      <AiImageNote top={192} />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 240, textAlign: "center" }}>
        <MaskLine delay={fQue} size={84} shadow={C.ink}>
          Se queda a menos de
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 344 }}>
        <Pill at={fMen} size={44} bg={RED} border="#fff" glow={RED}>
          −2.765 JUGADORES
        </Pill>
      </div>
      {/* contador gta-fx traducido: «Dawn of War 4 · Steam · 71.163 · jugadores a la vez · A 2.765 del récord de AoE IV» */}
      <GtaFx name="vj7-contador" from={fxFrom} durationInFrames={fxLen} />
      {/* la corona: récord de Age of Empires IV */}
      <div style={{ position: "absolute", left: 640, width: 380, top: 490, textAlign: "center", opacity: frame >= fRec ? 1 : 0, scale: String(popSpring(frame, fps, fRec)) }}>
        <div style={{ display: "flex", justifyContent: "center", filter: `drop-shadow(0 0 24px ${GOLD})`, rotate: `${Math.sin(frame / 7) * 4}deg` }}>
          <CrownIcon size={150} />
        </div>
        <div style={{ marginTop: 10, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 28, letterSpacing: "0.08em", color: GOLD_L, textShadow: `0 2px 0 ${C.ink}` }}>RÉCORD A BATIR</div>
      </div>
      <div style={{ position: "absolute", left: 640, width: 380, top: 700, textAlign: "center", opacity: frame >= fAge ? 1 : 0, scale: String(popSpring(frame, fps, fAge)) }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 58, lineHeight: 1.02, color: "#fff", textShadow: `0 4px 0 ${C.ink}` }}>
          AGE OF
          <br />
          EMPIRES IV
        </div>
        <div style={{ marginTop: 8 }}>
          <MetalText text="73.928" size={92} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fAge + 8} glow={GOLD} />
        </div>
      </div>
      <Shockwave at={fAge} x={830} y={900} color={GOLD_L} max={320} width={16} />
      <Sparks at={fMen} x={540} y={380} n={26} seed="dwm" speed={22} colors={["#FFFFFF", RED, BLOOD_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. LO ÚTIL — calendario «3 DIC», monitor «SOLO EN PC» con Steam y consejo de requisitos
// =====================================================================
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("util", q, startMs);
  const fSal = w("salio") - 2;
  const fDic = w("diciembre") - 2;
  const fSolo = w("solo") - 2;
  const fPC = w("pc") - 2;
  const fSte = w("steam") - 2;
  const sh = useShake(fSolo, 9, 14);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fSolo, 0.04)) }}>
      <UhdPhoto dir={IMG} name="mando" dur={dur} zoom={[1.05, 1.18]} par={[-24, 24]} dim={0.55} tint={PINK} />
      <Embers n={14} seed="dwu" size={0.55} opacity={0.45} speed={0.5} palette={PINKS} />
      <AiImageNote top={192} />
      <Bar active={3} />
      {/* etiqueta «LO ÚTIL» (consejo de TikTok: detalles útiles) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* calendario «3 DIC 2026» */}
      <div style={{ position: "absolute", left: 90, top: 380, width: 330, rotate: "-5deg", opacity: frame >= fSal ? 1 : 0, scale: String(popSpring(frame, fps, fSal)) }}>
        <div style={{ borderRadius: 24, overflow: "hidden", background: "#fff", boxShadow: `0 12px 0 ${C.ink}, 0 0 40px rgba(255,255,255,0.3)` }}>
          <div style={{ height: 82, background: PINK, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: 54, color: "#fff" }}>{frame >= fDic ? "DIC 2026" : "SALIÓ EL"}</div>
          <div style={{ height: 200, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: 190, lineHeight: 1, color: C.ink }}>3</div>
        </div>
        <div style={{ marginTop: 16, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, color: OK_GREEN, textShadow: `0 2px 0 ${C.ink}`, opacity: frame >= fDic + 4 ? 1 : 0 }}>✓ YA A LA VENTA</div>
      </div>
      {/* monitor de PC con el campo de batalla y Steam */}
      <div style={{ position: "absolute", left: 470, top: 390, width: 540, opacity: frame >= fPC - 4 ? 1 : 0, scale: String(popSpring(frame, fps, fPC - 4)) }}>
        <div style={{ position: "relative", width: 540, height: 330, borderRadius: 22, background: "#0b0d14", border: "8px solid #1d2230", boxShadow: `0 14px 0 ${C.ink}, 0 0 50px ${PINK}66`, overflow: "hidden" }}>
          <AbsoluteFill style={{ overflow: "hidden", borderRadius: 14 }}>
            <UhdPhoto dir={IMG} name="campo" dur={dur} zoom={[1.15, 1.25]} par={[0, 0]} dim={0.15} tint={BLOOD} />
          </AbsoluteFill>
          <div style={{ position: "absolute", right: 14, bottom: 12, display: "flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: 999, background: "rgba(10,12,20,0.85)", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 24, color: "#fff", opacity: frame >= fSte ? 1 : 0 }}>
            <BrandLogo slug="steam" size={28} /> STEAM
          </div>
        </div>
        <div style={{ margin: "0 auto", width: 90, height: 44, background: "#1d2230" }} />
        <div style={{ margin: "0 auto", width: 240, height: 16, borderRadius: 8, background: "#1d2230" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 820, display: "flex", justifyContent: "center", opacity: frame >= fSolo ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fSolo} r={300} color={PINK_L} />
          <Slam at={fSolo} from={2.6} dur={6} rotate={-5}>
            <MetalText text="SOLO EN PC" size={140} top="#FFFFFF" mid={PINK_L} bot={PINK} shineAt={fSolo + 8} glow={PINK} />
          </Slam>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000 }}>
        <Pill at={fSte} size={40}>
          <BrandLogo slug="steam" size={44} /> EN STEAM
        </Pill>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1120 }}>
        <Pill at={fSte + 8} size={33} bg={C.yellow} color={C.ink} border={C.ink} glow={GOLD}>
          <CheckIcon size={33} /> CONSEJO: REVISA LOS REQUISITOS DE TU PC
        </Pill>
      </div>
      <Shockwave at={fSolo} x={540} y={900} color={PINK_L} max={420} />
      <Sparks at={fSolo} x={540} y={900} n={30} seed="dwp" speed={26} colors={["#FFFFFF", PINK_L, PINK, GOLD_L]} />
      <PixelBurst at={fPC - 2} x={740} y={555} seed="dwpc" n={28} colors={["#FFFFFF", PINK_L, PINK, GOLD_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. MI OPINIÓN — la estrategia en tiempo real: el electrocardiograma vuelve a latir («no estaba muerta»)
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("opinion", q, startMs);
  const fEst = w("estrategia") - 2;
  const fNo = w("no") - 2;
  const fMue = w("muerta") - 2;
  const fSolo = w("solo") - 2;
  const fJue = w("juego") - 2;
  const sh = useShake(fMue, 10, 16);
  // electrocardiograma: plano hasta «no estaba muerta» y después late
  const W = 860;
  const H = 260;
  const alive = frame >= fNo;
  const amp = interpolate(frame, [fNo, fNo + 10], [0, 1], clamp);
  const pts: string[] = [];
  for (let x = 0; x <= W; x += 6) {
    const t = (x + frame * 9) % 300;
    let y = H / 2;
    if (alive) {
      if (t > 120 && t < 135) y -= ((t - 120) / 15) * 30 * amp;
      else if (t >= 135 && t < 150) y += -30 * amp + ((t - 135) / 15) * 140 * amp;
      else if (t >= 150 && t < 165) y += 110 * amp - ((t - 150) / 15) * 210 * amp;
      else if (t >= 165 && t < 180) y += -100 * amp + ((t - 165) / 15) * 100 * amp;
    }
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fMue, 0.05)) }}>
      <AbsoluteFill style={{ filter: "blur(4px)", scale: "1.06" }}>
        <UhdPhoto dir={IMG} name="catedral" dur={dur} zoom={[1.25, 1.35]} par={[0, 0]} dim={0.56} tint={PINK} />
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
      <div style={{ position: "absolute", left: 0, right: 0, top: 352, textAlign: "center" }}>
        <MaskLine delay={fEst} size={80} shadow={C.ink}>
          La estrategia en tiempo real
        </MaskLine>
      </div>
      {/* monitor de constantes */}
      <div style={{ position: "absolute", left: 90, top: 480, width: 900, height: 300, borderRadius: 26, background: "rgba(4,10,8,0.9)", border: `4px solid ${alive ? OK_GREEN : "#3A3F55"}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 ${alive ? 50 : 10}px ${alive ? OK_GREEN : "#000"}`, opacity: frame >= fEst - 4 ? 1 : 0, scale: String(popSpring(frame, fps, fEst - 4)) }}>
        <svg width={W} height={H} style={{ position: "absolute", left: 20, top: 20, overflow: "visible" }}>
          {Array.from({ length: 9 }, (_, i) => (
            <line key={i} x1={i * 107} y1={0} x2={i * 107} y2={H} stroke="rgba(46,230,160,0.12)" strokeWidth={2} />
          ))}
          <polyline points={pts.join(" ")} fill="none" stroke={alive ? OK_GREEN : "#8A93A6"} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" style={{ filter: alive ? `drop-shadow(0 0 10px ${OK_GREEN})` : "none" }} />
        </svg>
        <div style={{ position: "absolute", right: 22, top: 14, fontFamily: FONT_HEAD, fontSize: 44, color: alive ? OK_GREEN : "#8A93A6" }}>{alive ? "♥ RTS" : "— RTS"}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 820, display: "flex", justifyContent: "center", opacity: frame >= fMue ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fMue} r={320} color={OK_GREEN} />
          <Slam at={fMue} from={2.4} dur={6} rotate={-5}>
            <MetalText text="NO ESTABA MUERTA" size={116} top="#FFFFFF" mid="#C9FFE9" bot={OK_GREEN} shineAt={fMue + 8} glow={OK_GREEN} />
          </Slam>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 990 }}>
        <Pill at={fSolo} size={40} bg={C.yellow} color={C.ink} border={C.ink} glow={GOLD}>
          <CheckIcon size={40} /> SOLO FALTABA UN BUEN JUEGO
        </Pill>
      </div>
      <Shockwave at={fNo} x={540} y={630} color={OK_GREEN} max={520} />
      <Sparks at={fMue} x={540} y={890} n={32} seed="dwo" speed={26} colors={["#FFFFFF", "#C9FFE9", OK_GREEN, GOLD_L]} />
      <Sparks at={fJue} x={540} y={1030} n={22} seed="dwj" speed={20} colors={["#FFFFFF", GOLD_L, GOLD]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. CIERRE — ¿Dawn of War 4 o Age of Empires IV? trofeo 3D + toque en un botón
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fAge = w("age") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const fTap = fAge + 14;
  const tx = lerp(frame, fAge - 2, fTap - 2, 960, 300, EASE_MOVE);
  const ty = lerp(frame, fAge - 2, fTap - 2, 1250, 1000, EASE_MOVE);
  const press = interpolate(frame, [fTap - 2, fTap, fTap + 3, fTap + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="campo" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.5} tint={BLOOD} />
      <Embers n={16} seed="dwc" size={0.55} opacity={0.45} speed={0.5} palette={EMBER} />
      <AiImageNote top={192} />
      <Bar active={5} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center" }}>
        <MaskLine delay={0} size={96} shadow={C.ink}>
          ¿Dawn of War 4
        </MaskLine>
        <MaskLine delay={fAge - 6} size={96} color={GOLD_L} shadow={C.ink}>
          o Age of Empires IV?
        </MaskLine>
      </div>
      <Stage3D top={500} height={400} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={GOLD_L}>
        <Hero3D at={2} spin={0.03} float={0.07} turn={-1.4}>
          <Trophy3D at={2} accent={PINK} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 70, right: 70, top: 915, display: "flex", gap: 30, justifyContent: "center" }}>
        {[
          { t: "DAWN OF\nWAR 4", c: PINK },
          { t: "AGE OF\nEMPIRES IV", c: "#2F5FA8" },
        ].map((b, i) => (
          <div
            key={b.t}
            style={{
              position: "relative",
              width: 455,
              height: 170,
              borderRadius: 30,
              background: b.c,
              border: "4px solid #ffffff55",
              color: "#fff",
              fontFamily: FONT_HEAD,
              fontSize: 60,
              lineHeight: 1.02,
              whiteSpace: "pre-line",
              textAlign: "center",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0 16px",
              scale: String(popSpring(frame, fps, 6 + i * 4) * (i === 0 ? press : 1 + 0.03 * Math.sin((frame + 10) / 5))),
              boxShadow: `0 0 ${i === 0 && frame >= fTap ? 70 : 40}px ${b.c}`,
            }}
          >
            {b.t}
            {i === 0 && frame >= fTap ? (
              <div style={{ position: "absolute", right: -18, top: -18, width: 66, height: 66, borderRadius: 33, background: OK_GREEN, display: "flex", alignItems: "center", justifyContent: "center", scale: String(popSpring(frame, fps, fTap)) }}>
                <CheckIcon size={40} />
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 540 - 46, top: 954, width: 92, height: 92, borderRadius: 46, background: "#fff", color: C.ink, fontFamily: FONT_HEAD, fontSize: 52, lineHeight: "92px", textAlign: "center", boxShadow: `0 6px 0 ${C.ink}`, scale: String(popSpring(frame, fps, 12)) }}>VS</div>
      <Shockwave at={fTap} x={300} y={1000} color={PINK_L} max={300} width={20} />
      <Sparks at={fTap} x={300} y={1000} n={22} seed="dwt" speed={20} dur={16} colors={["#FFFFFF", PINK_L, PINK, GOLD_L]} />
      {frame >= fAge - 2 && frame < fTap + 16 ? <Tap x={tx} y={ty} down={frame >= fTap - 2 && frame < fTap + 4} opacity={interpolate(frame, [fTap + 8, fTap + 16], [1, 0], clamp)} /> : null}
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
        Fuentes: SteamDB (noticia en Steam) · GamesRadar (7 dic.) · ficha de Dawn of War IV en Steam
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#0c0306" }}>
    <UhdPhoto dir={IMG} name="campo" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.32} tint={BLOOD} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ position: "relative", width: 160, height: 160, flex: "none" }}>
          <Stage3D width={240} height={240} left={-40} top={-40} fov={24} fade={0} accent={PINK} light={GOLD_L}>
            <Hero3D at={-60} spin={0} float={0} rotation={[0.1, -0.4, 0]}>
              <Logo3D slug="steam" size={4.2} />
            </Hero3D>
          </Stage3D>
        </div>
        <MetalText text="DAWN OF WAR 4" size={126} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={-100} glow={BLOOD} />
      </div>
      <div style={{ marginTop: 20, fontFamily: FONT_HEAD, fontSize: 124, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 44px 4px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)`, whiteSpace: "nowrap" }}>
        RÉCORD EN STEAM
      </div>
    </div>
    <Stage3D top={740} height={440} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={GOLD_L}>
      <Hero3D at={-60} spin={0} float={0} rotation={[0.05, -0.5, 0]} scale={1.2}>
        <Trophy3D at={-60} accent={PINK} />
      </Hero3D>
    </Stage3D>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1170, display: "flex", justifyContent: "center" }}>
      <MetalText text="71.163" size={200} top="#FFFFFF" mid={PINK_L} bot={PINK} shineAt={-100} glow={PINK} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1420, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_HEAD, fontSize: 68, color: "#fff", background: PINK, padding: "4px 34px 8px", borderRadius: 20, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${PINK}` }}>
        JUGADORES A LA VEZ
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", opacity: 0.8 }}>
      VIDEOJUEGOS · EN MENOS DE 1 MINUTO
    </div>
    <AiImageNote top={1662} text="IMAGEN DE FONDO GENERADA CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, Enter: barsUp, overlap: TEAR, sfx: null },
  { key: "record", firstSeg: "record", C: Record, Enter: barsUp, overlap: TEAR, sfx: null },
  { key: "rival", firstSeg: "rival", C: Rival, Enter: warpIn, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: barsUp, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: warpOut, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: barsUp, overlap: TEAR, sfx: null },
];

const CUT_SFX: Record<string, string> = { lema: TRANS_SFX.bars, record: TRANS_SFX.bars, rival: TRANS_SFX.warp, util: TRANS_SFX.bars, opinion: TRANS_SFX.warp, cierre: TRANS_SFX.bars };

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  return (
    <>
      {/* gancho: salto warp + golpe, «récord de su saga», trofeo y «+71.000» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.warp} volume={0.42} />
      <Sfx at={at("hook", "batir") - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("hook", "record") - 2} src="impact" volume={0.4} />
      <Sfx at={at("hook", "steam") - 2} src="pop" volume={0.28} />
      <Sfx at={at("hook", "71") - 6} src="riser" volume={0.2} />
      <Sfx at={at("hook", "71") - 2} src="impact" volume={0.4} />
      <Sfx at={at("hook", "vez") - 6} src="pop" volume={0.26} />
      {/* corte en cada cambio de escena: barras que suben o salto warp */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={at("record", "segun") - 2} src="pop" volume={0.28} />
      <Sfx at={at("record", "segun") + 8} src="stamp" volume={0.42} />
      <Sfx at={at("record", "triplica") - 2} src="impact" volume={0.38} />
      <Sfx at={at("record", "dawn") - 8} src="whoosh" volume={0.26} />
      <Sfx at={at("record", "dawn") + 8} src="shimmer" volume={0.26} />
      <Sfx at={at("rival", "queda") - 6} src="tick" volume={0.28} />
      <Sfx at={at("rival", "menos") - 2} src="pop" volume={0.32} />
      <Sfx at={at("rival", "record") - 2} src="ding" volume={0.28} />
      <Sfx at={at("rival", "age") - 2} src="impact" volume={0.36} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "salio") - 2} src="pop" volume={0.3} />
      <Sfx at={at("util", "pc") - 6} src="blip" volume={0.3} />
      <Sfx at={at("util", "solo") - 2} src="impact" volume={0.36} />
      <Sfx at={at("util", "steam") - 2} src="pop" volume={0.3} />
      <Sfx at={at("util", "steam") + 8} src="ding" volume={0.26} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "estrategia") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("opinion", "no") - 2} src="blip" volume={0.32} />
      <Sfx at={at("opinion", "muerta") - 2} src="impact" volume={0.4} />
      <Sfx at={at("opinion", "solo") - 2} src="ding" volume={0.28} />
      <Sfx at={at("cierre", "dawn") - 2} src="pop" volume={0.3} />
      <Sfx at={at("cierre", "age") + 12} src="pop" volume={0.38} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
