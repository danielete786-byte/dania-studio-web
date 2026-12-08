/**
 * HISTORIA: «Bonfire, el estudio de Rob Pardo (exjefe de diseño de Blizzard, World of Warcraft), cierra y apaga Arkheron»
 * (videojuegos · 8 dic 2026).
 * - Comunicado de despedida de Bonfire Studios firmado por Rob Pardo (7 dic. 2026, noticias de Arkheron en Steam): «nuestro
 *   lanzamiento en acceso anticipado se quedó muy por debajo de los jugadores y los ingresos que necesitábamos».
 * - Arkheron salió en acceso anticipado el 27 nov. 2026 (Steam, PS5 y Xbox Series X|S); los servidores se apagan el 31 dic.
 * - Hasta entonces, todos los modos gratis con el Friend Pass en PC, PS5 y Xbox; el estudio promete reembolsar todas las
 *   compras (también la Supporter Edition) y aún trabaja con las plataformas en cómo y cuándo.
 * - Fuentes: comunicado en Steam, GamesRadar, Game Informer, GamesBeat, Noisy Pixel y PlayStation Trophies (8 dic.).
 * - Opinión del canal, dicha como opinión: «dos semanas es muy poco margen»; consejo: «si lo compraste, guarda el recibo».
 *
 * Estilo v2 tematizado (cierre de un estudio + un juego que se apaga) y «publicación útil» (README): apertura y cortes
 * «bars» que caen (cierres; suben en el reembolso) y «glitch» (servidores que se apagan); fotos UHD generadas con IA en
 * local (./img.sh: hoguera que se apaga = Bonfire y la torre; la sala de servidores es la del 6 dic., reutilizada; parallax 2.5D); 3D
 * (models3d.tsx): la torre en una tarjeta 3D que pierde el color, servidores que se apagan y monedas que vuelven
 * (reembolso, sin cantidades); logos reales de Steam, PlayStation y Xbox (Bonfire y Blizzard no están en ningún paquete:
 * nombre escrito); dos efectos gta-fx en español (sello «CONFIRMADO · Bonfire Studios · 7 dic. 2026» y misión «Hasta el
 * 31 dic. → Juega gratis en PC, PS5 y Xbox»).
 * Logos reales: node src/tools/logos.mjs steam playstation xbox
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Coins3D, Hero3D, PhotoCard3D, Server3D, Stage3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { ArrowMark, CircleMark, Glitchy, makeEnter, PixelBurst, TRANS_SFX } from "./transitions";

const IMG = "2026-12-08-videojuegos"; // fotos de ./img.sh stories/2026-12-08-videojuegos (prompts en script.json → "imagenes")

const DATE = "8 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={5} label="VIDEOJUEGOS" date={DATE} />;
const PINK = "#FF2E88"; // rosa del canal (videojuegos)
const PINK_L = "#FF8FC2";
const GOLD = "#FFC94A";
const GOLD_L = "#FFE7A3";
const EMBER_O = "#FF9A3D"; // brasas de la hoguera
const OK_GREEN = "#2EE6A0";
const RED = "#FF3B4E";
const STEEL = "#8A93A6";
const PINKS: [string, string, string] = ["#FFFFFF", PINK_L, PINK];
const EMBER: [string, string, string] = [GOLD_L, EMBER_O, PINK];

// transiciones del tema: barras que caen (cierre), que suben (el reembolso) y «glitch» (servidores que se apagan)
const Open = makeEnter("bars", -1, PINK, PINK_L, -3);
const barsDown = makeEnter("bars", -1, PINK, PINK_L);
const barsUp = makeEnter("bars", 1, PINK, PINK_L);
const glitchIn = makeEnter("glitch", 1, PINK, PINK_L);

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

// botón de apagado (⏻)
const PowerIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <path d="M 12.5 11.5 A 12 12 0 1 0 27.5 11.5" fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" />
    <path d="M 20 5 L 20 20" stroke={color} strokeWidth={5} strokeLinecap="round" />
  </svg>
);

const PersonIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={13} r={7.5} fill={color} />
    <path d="M 6 37 C 6 26 13 22 20 22 C 27 22 34 26 34 37 Z" fill={color} />
  </svg>
);

const CoinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={20} r={16} fill={GOLD} stroke={C.ink} strokeWidth={3} />
    <circle cx={20} cy={20} r={11} fill="none" stroke="#B87A0E" strokeWidth={2.5} />
    <text x={20} y={26.5} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={900} fontSize={17} fill="#8A5A06">€</text>
  </svg>
);

// ticket de compra (consejo: guarda el recibo)
const ReceiptIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size * 0.78} height={size} viewBox="0 0 31 40">
    <path d="M 3 2 L 28 2 L 28 36 L 24 33 L 20 36 L 15.5 33 L 11 36 L 7 33 L 3 36 Z" fill="#fff" stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M 8 10 L 23 10 M 8 16 L 23 16 M 8 22 L 18 22" stroke={C.ink} strokeWidth={2.5} strokeLinecap="round" />
  </svg>
);

const CrossMark: React.FC<{ at: number; size: number }> = ({ at, size }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const s = interpolate(frame, [at, at + 4], [1.6, 1], clamp);
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", scale: String(s * popSpring(frame, fps, at)) }}>
      <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: `drop-shadow(0 0 18px ${RED})` }}>
        <path d="M 18 18 L 82 82 M 82 18 L 18 82" stroke={RED} strokeWidth={16} strokeLinecap="round" />
      </svg>
    </div>
  );
};

// cursor de toque (círculo blanco)
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <div style={{ position: "absolute", left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: 38, background: "rgba(255,255,255,0.28)", border: "6px solid #fff", boxShadow: `0 0 0 4px ${C.ink}`, scale: String(down ? 0.8 : 1), opacity }} />
);

// =====================================================================
// 1. GANCHO — se abre con barras que caen: «BONFIRE STUDIOS», «el estudio de Rob Pardo», «EX-BLIZZARD · WORLD OF
//    WARCRAFT», sello rojo «CIERRA» sobre la torre en 3D, que pierde el color al apagarse, y «ARKHERON · SE APAGA»
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fPar = w("pardo") - 2;
  const fWow = w("world") - 2;
  const fCie = w("cierra") - 2;
  const fApa = w("apaga") - 2;
  const fArk = w("arkheron") - 2;
  const shA = useShake(fCie, 12, 16);
  const shB = useShake(fArk, 8, 12);
  const z = punch(frame, fps, fCie, 0.06) * punch(frame, fps, fArk, 0.04);
  const off = interpolate(frame, [fApa, fApa + 14], [0, 1], clamp); // la torre pierde el color: el juego se apaga
  return (
    <AbsoluteFill style={{ background: "#0c0306" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="hoguera" dur={dur} zoom={[1.08, 1.22]} par={[-30, 28]} dim={0.36 + 0.2 * off} tint={PINK} />
          <Embers n={30} seed="bfh" size={0.8} opacity={0.65 - 0.35 * off} speed={0.9} palette={EMBER} />
          <Glint at={fCie + 2} color={PINK_L} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* «BONFIRE STUDIOS» (sin logo en ningún paquete: nombre escrito), visible desde el primer fotograma */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 222, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <MetalText text="BONFIRE" size={150} top="#FFFFFF" mid={PINK_L} bot={PINK} shineAt={14} glow={PINK} />
          </Slam>
          <div style={{ marginTop: -4, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, letterSpacing: "0.34em", color: "#fff", textShadow: `0 3px 0 ${C.ink}`, opacity: lerp(frame, 2, 10, 0, 1) }}>STUDIOS</div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 452 }}>
          <Pill at={fPar} size={38}>
            EL ESTUDIO DE <span style={{ color: PINK_L }}>ROB PARDO</span>
          </Pill>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 536 }}>
          <Pill at={fWow} size={32} bg={C.yellow} color={C.ink} border={C.ink} glow={GOLD}>
            EX-BLIZZARD · WORLD OF WARCRAFT
          </Pill>
        </div>
        {/* la torre (foto UHD en una tarjeta 3D): al «apaga» pierde el color */}
        <div style={{ position: "absolute", inset: 0, filter: `grayscale(${off}) brightness(${1 - 0.4 * off})` }}>
          <Stage3D top={600} height={430} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={PINK_L}>
            <Hero3D at={4} spin={0} sway={0.32} float={0.05} turn={-1.3} scale={1.75} flips={[fCie]}>
              <PhotoCard3D dir={IMG} name="torre" width={1.7} accent={PINK} />
            </Hero3D>
          </Stage3D>
        </div>
        {/* sello rojo «CIERRA» sobre la torre */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 742, display: "flex", justifyContent: "center", opacity: frame >= fCie ? 1 : 0 }}>
          <div style={{ position: "relative" }}>
            <Starburst at={fCie} r={300} color={RED} />
            <Slam at={fCie} from={3} dur={5} rotate={-12}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 124, lineHeight: 1.1, color: "#fff", background: RED, padding: "0 44px 6px", borderRadius: 16, rotate: "-8deg", border: "6px solid #fff", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px ${RED}` }}>CIERRA</div>
            </Slam>
          </div>
        </div>
        {/* «ARKHERON · SE APAGA» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1030, display: "flex", justifyContent: "center", opacity: frame >= fArk ? 1 : 0 }}>
          <Glitchy at={fArk} dur={12}>
            <Slam at={fArk} from={2.4} dur={6}>
              <MetalText text="ARKHERON" size={124} top="#FFFFFF" mid="#D9DDE6" bot={STEEL} shineAt={fArk + 8} glow={PINK} />
            </Slam>
          </Glitchy>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1172 }}>
          <Pill at={fApa} size={36} bg={RED} border="#fff" glow={RED}>
            <PowerIcon size={36} /> SE APAGA SU PRIMER JUEGO
          </Pill>
        </div>
        <Shockwave at={fCie} x={540} y={820} color={RED} max={520} />
        <Sparks at={fCie} x={540} y={820} n={32} seed="bfc" speed={26} colors={["#FFFFFF", PINK_L, RED, GOLD_L]} />
        <PixelBurst at={fArk} x={540} y={1090} seed="bfa" n={26} colors={["#FFFFFF", PINK_L, PINK, STEEL]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="8 DIC 2026" />
      </div>
      <WhiteFlash at={fCie} peak={0.3} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro rosa sobre la hoguera desenfocada)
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
        <UhdPhoto dir={IMG} name="hoguera" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={PINK} />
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
// 3. QUÉ HA PASADO — sello gta-fx «CONFIRMADO · Bonfire Studios · 7 dic. 2026»; línea de tiempo 27 nov → 7 dic
//    («menos de 2 semanas») y fichas «JUGADORES» e «INGRESOS» tachadas, con la frase del comunicado
// =====================================================================
const Que: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("que", q, startMs);
  const fSal = w("salio") - 2;
  const fMen = w("menos") - 2;
  const fSem = w("semanas") - 2;
  const fJug = w("jugadores") - 2;
  const fDin = w("dinero") - 2;
  const fNec = w("necesitaba") - 2;
  const stampFrom = 2;
  const stampLen = Math.max(40, Math.min(78, fJug - 8 - stampFrom));
  const sh = useShake(stampFrom + 12, 8, 12);
  const shM = useShake(fMen, 9, 14);
  const fill = interpolate(frame, [fSal, fSem + 6], [0, 1], { ...clamp, easing: EASE_MOVE });
  const cards = [
    { x: 300, at: fJug, cross: fJug + 8, label: "JUGADORES", icon: <PersonIcon size={110} /> },
    { x: 780, at: fDin, cross: fDin + 8, label: "INGRESOS", icon: <CoinIcon size={120} /> },
  ];
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shM.x}px ${sh.y + shM.y}px`, scale: String(punch(frame, fps, stampFrom + 12, 0.03) * punch(frame, fps, fMen, 0.04)) }}>
      <UhdPhoto dir={IMG} name="torre" dur={dur} zoom={[1.05, 1.2]} par={[24, -22]} dim={0.48} tint={PINK} />
      <Embers n={18} seed="bfq" size={0.6} opacity={0.45} speed={0.6} palette={PINKS} />
      <AiImageNote top={192} />
      <Bar active={1} />
      {/* línea de tiempo: 27 nov (acceso anticipado) → 7 dic (anuncia el cierre) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
        <Pill at={fSal} size={34}>
          ACCESO ANTICIPADO · <span style={{ color: PINK_L }}>PC, PS5 Y XBOX</span>
        </Pill>
      </div>
      <div style={{ position: "absolute", left: 120, right: 120, top: 330, height: 150, opacity: frame >= fSal ? 1 : 0, scale: String(popSpring(frame, fps, fSal)) }}>
        <div style={{ position: "absolute", left: 60, right: 60, top: 40, height: 14, borderRadius: 7, background: "rgba(255,255,255,0.22)" }} />
        <div style={{ position: "absolute", left: 60, width: `calc((100% - 120px) * ${fill})`, top: 40, height: 14, borderRadius: 7, background: PINK, boxShadow: `0 0 22px ${PINK}` }} />
        {[
          { left: 0, d: "27 NOV", t: "SALE", on: fSal },
          { left: 720, d: "7 DIC", t: "CIERRE", on: fSem + 4 },
        ].map((n) => (
          <div key={n.d} style={{ position: "absolute", left: n.left, top: 0, width: 120, textAlign: "center" }}>
            <div style={{ margin: "0 auto", width: 92, height: 92, borderRadius: 46, background: frame >= n.on ? (n.t === "CIERRE" ? RED : PINK) : "#3A3F55", border: "5px solid #fff", boxShadow: `0 6px 0 ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: 28, lineHeight: 1, color: "#fff" }}>
              {n.t === "CIERRE" ? <PowerIcon size={46} /> : <span>▶</span>}
            </div>
            <div style={{ marginTop: 10, fontFamily: FONT_HEAD, fontSize: 44, color: "#fff", textShadow: `0 3px 0 ${C.ink}`, whiteSpace: "nowrap" }}>{n.d}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 500, display: "flex", justifyContent: "center", opacity: frame >= fMen ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fMen} r={300} color={PINK_L} />
          <Slam at={fMen} from={2.6} dur={6} rotate={-6}>
            <MetalText text="MENOS DE 2 SEMANAS" size={96} top="#FFFFFF" mid={PINK_L} bot={PINK} shineAt={fMen + 8} glow={PINK} />
          </Slam>
        </div>
      </div>
      {/* sello gta-fx traducido: «CONFIRMADO · Fuente: Bonfire Studios · Comunicado · 7 dic. 2026» */}
      <GtaFx name="vj8-sello" from={stampFrom} durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))} style={{ translate: "0 -110px" }} />
      <Sparks at={stampFrom + 12} x={540} y={980} n={24} seed="bfs" speed={22} colors={["#FFFFFF", GOLD_L, GOLD]} />
      {/* «no logró los jugadores ni el dinero que necesitaba»: fichas tachadas */}
      {cards.map((c) => (
        <div key={c.label} style={{ position: "absolute", left: c.x - 190, top: 660, width: 380, height: 330, opacity: frame >= c.at ? 1 : 0, scale: String(popSpring(frame, fps, c.at)) }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: "rgba(12,4,10,0.9)", border: `4px solid ${frame >= c.cross ? RED : PINK_L}`, boxShadow: `0 12px 0 ${C.ink}, 0 0 40px ${frame >= c.cross ? RED : PINK}66`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
            <div style={{ opacity: frame >= c.cross ? 0.45 : 1 }}>{c.icon}</div>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 58, color: "#fff", textShadow: `0 4px 0 ${C.ink}` }}>{c.label}</div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 8, height: 210 }}>
            <CrossMark at={c.cross} size={170} />
          </div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 90, right: 90, top: 1030, textAlign: "center", opacity: interpolate(frame, [fNec - 6, fNec + 4], [0, 1], clamp), translate: `0 ${interpolate(frame, [fNec - 6, fNec + 4], [20, 0], clamp)}px` }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 800, fontStyle: "italic", fontSize: 34, lineHeight: 1.28, color: "#fff", textShadow: `0 3px 0 ${C.ink}` }}>
          «Se quedó muy por debajo de los jugadores y los ingresos que necesitábamos»
        </div>
        <div style={{ marginTop: 8, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 26, color: PINK_L, textShadow: `0 2px 0 ${C.ink}` }}>— Rob Pardo, comunicado (7 dic.)</div>
      </div>
      <Shockwave at={fJug + 8} x={300} y={825} color={RED} max={280} width={16} />
      <Shockwave at={fDin + 8} x={780} y={825} color={RED} max={280} width={16} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — misión gta-fx «Hasta el 31 dic. → Juega gratis en PC, PS5 y Xbox»; calendario 31 DIC, servidores 3D que
//    se apagan y logos reales de Steam, PlayStation y Xbox
// =====================================================================
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("util", q, startMs);
  const f31 = w("31") - 2;
  const fApa = w("apaga") - 2;
  const fGra = w("gratis") - 2;
  const fPC = w("pc") - 2;
  const fPS = w("playstation") - 2;
  const fXb = w("xbox") - 2;
  // la misión cambia a «Juega gratis…» a los 2,3 s (handoff): justo en «gratis»
  const fxFrom = Math.max(0, fGra - 69);
  const fxLen = Math.max(1, Math.min(153, dur - fxFrom));
  const sh = useShake(f31, 9, 14);
  const off = interpolate(frame, [fApa, fApa + 12], [0, 1], clamp);
  const plats = [
    { slug: "steam", t: "PC", at: fPC },
    { slug: "playstation", t: "PS5", at: fPS },
    { slug: "xbox", t: "XBOX", at: fXb },
  ];
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, f31, 0.04)) }}>
      {/* sala de servidores: foto UHD generada con IA para stories/2026-12-06-ia, reutilizada (ver script.json → imagenes._nota) */}
      <UhdPhoto dir="2026-12-06-ia" name="servidores" dur={dur} zoom={[1.05, 1.18]} par={[-24, 24]} dim={0.5 + 0.15 * off} tint={PINK} />
      <Embers n={14} seed="bfu" size={0.55} opacity={0.45} speed={0.5} palette={PINKS} />
      <AiImageNote top={192} />
      <Bar active={2} />
      {/* etiqueta «LO ÚTIL» (consejo de TikTok: detalles útiles) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* misión gta-fx traducida: «NUEVA MISIÓN · Hasta el 31 dic.» → «Juega gratis en PC, PS5 y Xbox.» */}
      <GtaFx name="vj8-objetivo" from={fxFrom} durationInFrames={fxLen} />
      {/* calendario «31 DIC»: se apagan los servidores */}
      <div style={{ position: "absolute", left: 80, top: 690, width: 330, rotate: "-5deg", opacity: frame >= f31 ? 1 : 0, scale: String(popSpring(frame, fps, f31)) }}>
        <div style={{ borderRadius: 24, overflow: "hidden", background: "#fff", boxShadow: `0 12px 0 ${C.ink}, 0 0 40px rgba(255,255,255,0.3)` }}>
          <div style={{ height: 78, background: RED, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: 50, color: "#fff" }}>DIC 2026</div>
          <div style={{ height: 190, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: 180, lineHeight: 1, color: C.ink }}>31</div>
        </div>
        <div style={{ marginTop: 14, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 28, color: "#fff", textShadow: `0 2px 0 ${C.ink}`, opacity: frame >= fApa ? 1 : 0 }}>
          <PowerIcon size={30} color={RED} /> SERVIDORES OFF
        </div>
      </div>
      {/* servidores 3D que se apagan */}
      <div style={{ position: "absolute", inset: 0, filter: `grayscale(${off}) brightness(${1 - 0.5 * off})` }}>
        <Stage3D left={450} width={590} top={650} height={400} fov={30} camera={[0, 1.2, 9]} lookAt={[0, 0.8, 0]} fade={0} accent={PINK} light={PINK_L}>
          <Hero3D at={f31 - 6} spin={0} sway={0.2} float={0} turn={-0.6}>
            <Server3D at={f31 - 6} accent={PINK} racks={4} />
          </Hero3D>
        </Stage3D>
      </div>
      <div style={{ position: "absolute", left: 450, width: 590, top: 690, textAlign: "center", opacity: frame >= fApa ? 1 : 0 }}>
        <Glitchy at={fApa} dur={10}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, fontFamily: FONT_HEAD, fontSize: 52, color: "#fff", background: "rgba(10,4,8,0.85)", border: `3px solid ${RED}`, padding: "2px 22px 6px", borderRadius: 14, boxShadow: `0 0 30px ${RED}` }}>
            <PowerIcon size={44} color={RED} /> OFF
          </div>
        </Glitchy>
      </div>
      {/* gratis en PC, PS5 y Xbox: logos reales */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1062, display: "flex", justifyContent: "center", gap: 18 }}>
        {plats.map((p) => (
          <Pill key={p.slug} at={p.at} size={36} style={{ display: "flex" }}>
            <BrandLogo slug={p.slug} size={40} /> {p.t}
          </Pill>
        ))}
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 1162, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 24, lineHeight: 1.3, color: "rgba(255,255,255,0.88)", textShadow: `0 2px 0 ${C.ink}`, opacity: frame >= fXb + 4 ? 1 : 0 }}>
        Todos los modos con el Friend Pass · En consola, el online puede pedir PS Plus o Game Pass
      </div>
      <Shockwave at={f31} x={245} y={830} color={PINK_L} max={300} />
      <Sparks at={fGra} x={540} y={500} n={28} seed="bfg" speed={24} colors={["#FFFFFF", PINK_L, PINK, GOLD_L]} />
      <PixelBurst at={fApa} x={745} y={850} seed="bfo" n={30} colors={["#FFFFFF", RED, PINK_L, STEEL]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. EL REEMBOLSO — barras que suben: «REEMBOLSO», monedas 3D que vuelven (sin cantidades) y «cómo y cuándo: por confirmar»
// =====================================================================
const Reembolso: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("reembolso", q, startMs);
  const fPro = w("prometen") - 2;
  const fDev = w("devolver") - 2;
  const fPag = w("pagado") - 2;
  const sh = useShake(fDev, 10, 14);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fDev, 0.05)) }}>
      <UhdPhoto dir={IMG} name="hoguera" dur={dur} zoom={[1.15, 1.25]} par={[20, -20]} dim={0.55} tint={PINK} />
      <Embers n={16} seed="bfr" size={0.6} opacity={0.5} speed={0.7} palette={EMBER} />
      <AiImageNote top={192} />
      <Bar active={3} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 240 }}>
        <Pill at={Math.min(fPro, 4)} size={38}>
          EL ESTUDIO <span style={{ color: PINK_L }}>PROMETE</span>
        </Pill>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 340, display: "flex", justifyContent: "center", opacity: frame >= fDev ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fDev} r={320} color={OK_GREEN} />
          <Slam at={fDev} from={2.6} dur={6} rotate={-5}>
            <MetalText text="REEMBOLSO" size={136} top="#FFFFFF" mid="#C9FFE9" bot={OK_GREEN} shineAt={fDev + 8} glow={OK_GREEN} />
          </Slam>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 520 }}>
        <Pill at={fPag} size={38} bg={C.yellow} color={C.ink} border={C.ink} glow={GOLD}>
          <CheckIcon size={38} /> DE TODO LO PAGADO
        </Pill>
      </div>
      {/* monedas 3D que vuelven al jugador (ilustración, sin cantidades) */}
      <Stage3D top={600} height={430} fov={30} camera={[0, 1.4, 9]} lookAt={[0, 0.6, 0]} fade={0} accent={OK_GREEN} light={GOLD_L}>
        <Hero3D at={fDev - 4} spin={0.02} float={0.04} turn={-0.8} scale={1.6}>
          <Coins3D stacks={[3, 5, 4]} at={fDev - 4} stagger={1.1} symbol="€" spacing={1.5} />
        </Hero3D>
      </Stage3D>
      <ArrowMark at={fDev + 4} size={110} dir="down" color={OK_GREEN} light="#C9FFE9" style={{ left: 485, top: 590 }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 1060, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, lineHeight: 1.3, color: "#fff", textShadow: `0 3px 0 ${C.ink}`, opacity: frame >= fPag + 4 ? 1 : 0 }}>
        Juego y extras, también la Supporter Edition
        <div style={{ marginTop: 6, fontSize: 26, color: GOLD_L }}>Cómo y cuándo: aún por confirmar con cada plataforma</div>
      </div>
      <Shockwave at={fDev} x={540} y={420} color={OK_GREEN} max={460} />
      <Sparks at={fDev} x={540} y={420} n={30} seed="bfd" speed={26} colors={["#FFFFFF", "#C9FFE9", OK_GREEN, GOLD_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. MI OPINIÓN — reloj de arena que se vacía en 2 semanas («muy poco margen») + consejo «guarda el recibo»
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("opinion", q, startMs);
  const fDos = w("dos") - 2;
  const fPoc = w("poco") - 2;
  const fCom = w("compraste") - 2;
  const fGua = w("guarda") - 2;
  const sh = useShake(fPoc, 10, 16);
  // la arena cae durante «dos semanas»: arriba se vacía y abajo se llena
  const sand = interpolate(frame, [fDos - 4, fPoc + 6], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.6, 1) });
  const flow = frame >= fDos - 4 && sand < 1;
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fPoc, 0.05)) }}>
      <AbsoluteFill style={{ filter: "blur(4px)", scale: "1.06" }}>
        <UhdPhoto dir={IMG} name="torre" dur={dur} zoom={[1.25, 1.35]} par={[0, 0]} dim={0.58} tint={PINK} />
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
      {/* reloj de arena «2 SEMANAS» */}
      <div style={{ position: "absolute", left: 540 - 150, top: 360, width: 300, height: 420, opacity: frame >= fDos - 6 ? 1 : 0, scale: String(popSpring(frame, fps, fDos - 6)), rotate: `${Math.sin(frame / 9) * 2}deg` }}>
        <svg width={300} height={420} viewBox="0 0 300 420">
          <defs>
            <clipPath id="bf-top">
              <path d="M 50 26 L 250 26 C 250 120 170 170 160 210 L 140 210 C 130 170 50 120 50 26 Z" />
            </clipPath>
            <clipPath id="bf-bot">
              <path d="M 140 210 C 130 250 50 300 50 394 L 250 394 C 250 300 170 250 160 210 Z" />
            </clipPath>
          </defs>
          <rect x={20} y={0} width={260} height={26} rx={10} fill={PINK} stroke={C.ink} strokeWidth={5} />
          <rect x={20} y={394} width={260} height={26} rx={10} fill={PINK} stroke={C.ink} strokeWidth={5} />
          <path d="M 50 26 L 250 26 C 250 120 170 170 160 210 C 170 250 250 300 250 394 L 50 394 C 50 300 130 250 140 210 C 130 170 50 120 50 26 Z" fill="rgba(255,255,255,0.12)" />
          {/* arena de arriba: baja su nivel */}
          <rect x={40} y={40 + 170 * sand} width={220} height={180} fill={GOLD} clipPath="url(#bf-top)" />
          {/* arena de abajo: sube */}
          <rect x={40} y={394 - 150 * sand} width={220} height={160} fill={GOLD} clipPath="url(#bf-bot)" />
          {flow ? <rect x={146} y={206} width={8} height={Math.max(0, 190 - 150 * sand)} fill={GOLD} /> : null}
          <path d="M 50 26 L 250 26 C 250 120 170 170 160 210 C 170 250 250 300 250 394 L 50 394 C 50 300 130 250 140 210 C 130 170 50 120 50 26 Z" fill="none" stroke="#fff" strokeWidth={7} strokeLinejoin="round" />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 800, display: "flex", justifyContent: "center" }}>
        <Pill at={fDos} size={40}>
          <span style={{ color: PINK_L }}>2 SEMANAS</span> EN ACCESO ANTICIPADO
        </Pill>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 900, display: "flex", justifyContent: "center", opacity: frame >= fPoc ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fPoc} r={320} color={PINK_L} />
          <Slam at={fPoc} from={2.4} dur={6} rotate={-5}>
            <MetalText text="MUY POCO MARGEN" size={112} top="#FFFFFF" mid={PINK_L} bot={PINK} shineAt={fPoc + 8} glow={PINK} />
          </Slam>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1086 }}>
        <Pill at={fCom} size={30} bg={C.yellow} color={C.ink} border={C.ink} glow={GOLD}>
          <ReceiptIcon size={36} /> CONSEJO: SI LO COMPRASTE, GUARDA EL RECIBO
        </Pill>
      </div>
      <Shockwave at={fPoc} x={540} y={960} color={PINK_L} max={500} />
      <Sparks at={fPoc} x={540} y={960} n={32} seed="bfp" speed={26} colors={["#FFFFFF", PINK_L, PINK, GOLD_L]} />
      <Sparks at={fGua} x={540} y={1120} n={22} seed="bfk" speed={20} colors={["#FFFFFF", GOLD_L, GOLD]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. CIERRE — ¿Llegaste a jugar a Arkheron? la torre en 3D (ya apagada) + toque en SÍ/NO
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fJug = w("jugarlo") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const fTap = fJug + 14;
  const tx = lerp(frame, fJug - 2, fTap - 2, 960, 300, EASE_MOVE);
  const ty = lerp(frame, fJug - 2, fTap - 2, 1250, 1000, EASE_MOVE);
  const press = interpolate(frame, [fTap - 2, fTap, fTap + 3, fTap + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="torre" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.5} tint={PINK} />
      <Embers n={16} seed="bfz" size={0.55} opacity={0.45} speed={0.5} palette={EMBER} />
      <AiImageNote top={192} />
      <Bar active={5} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center" }}>
        <MaskLine delay={0} size={96} shadow={C.ink}>
          ¿Llegaste a jugar
        </MaskLine>
        <MaskLine delay={4} size={96} color={PINK_L} shadow={C.ink}>
          a Arkheron?
        </MaskLine>
      </div>
      <div style={{ position: "absolute", inset: 0, filter: "grayscale(0.85) brightness(0.8)" }}>
        <Stage3D top={490} height={410} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={PINK_L}>
          <Hero3D at={2} spin={0} sway={0.35} float={0.06} turn={-1.2} scale={1.7}>
            <PhotoCard3D dir={IMG} name="torre" width={1.6} accent={PINK} />
          </Hero3D>
        </Stage3D>
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 915, display: "flex", gap: 30, justifyContent: "center" }}>
        {[
          { t: "SÍ", c: PINK },
          { t: "NO", c: "#3A3F55" },
        ].map((b, i) => (
          <div
            key={b.t}
            style={{
              position: "relative",
              width: 380,
              height: 150,
              borderRadius: 30,
              background: b.c,
              border: "4px solid #ffffff55",
              color: "#fff",
              fontFamily: FONT_HEAD,
              fontSize: 84,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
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
      <Shockwave at={fTap} x={300} y={990} color={PINK_L} max={300} width={20} />
      <Sparks at={fTap} x={300} y={990} n={22} seed="bft" speed={20} dur={16} colors={["#FFFFFF", PINK_L, PINK, GOLD_L]} />
      {frame >= fJug - 2 && frame < fTap + 16 ? <Tap x={tx} y={ty} down={frame >= fTap - 2 && frame < fTap + 4} opacity={interpolate(frame, [fTap + 8, fTap + 16], [1, 0], clamp)} /> : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1100, display: "flex", justifyContent: "center" }}>
        <Slam at={fTe} from={2.4} dur={5} rotate={-8}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 76, lineHeight: 1.15, color: "#fff", background: PINK, padding: "0 30px 4px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${PINK}` }}>
            TE LEO EN COMENTARIOS
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 930, top: 1090, scale: String(frame >= fCom - 2 ? popSpring(frame, fps, fCom - 2) : 0), rotate: `${Math.sin(frame / 5) * 5}deg` }}>
        <CommentBubble w={130} />
      </div>
      {[0, 1, 2].map((k) => {
        const t0 = fCom + k * 5;
        const p = lerp(frame, t0, t0 + 40, 0, 1, Easing.bezier(0.2, 0.6, 0.4, 1));
        if (frame < t0) return null;
        const x = [160, 900, 240][k];
        return (
          <div key={k} style={{ position: "absolute", left: x - 40, top: 1090 - p * 380, opacity: 1 - p, rotate: `${Math.sin(frame / 6 + k) * 10}deg`, scale: "0.7" }}>
            <CommentBubble w={110} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 50, right: 50, top: 1222, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 19, lineHeight: 1.3, color: "#fff", opacity: lerp(frame, 10, 20, 0, 0.8) }}>
        Fuentes: comunicado de Bonfire Studios en Steam (7 dic.) · GamesRadar · Game Informer · GamesBeat (8 dic.)
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#0c0306" }}>
    <UhdPhoto dir={IMG} name="hoguera" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.3} tint={PINK} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 240, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 24 }}>
        <MetalText text="BONFIRE" size={168} top="#FFFFFF" mid={PINK_L} bot={PINK} shineAt={-100} glow={PINK} />
      </div>
      <div style={{ marginTop: 6, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 36, color: "#fff", letterSpacing: "0.06em", textShadow: `0 3px 0 ${C.ink}` }}>EL ESTUDIO DE UN EX-BLIZZARD</div>
      <div style={{ marginTop: 20, fontFamily: FONT_HEAD, fontSize: 132, lineHeight: 1.1, color: "#fff", background: RED, padding: "0 50px 6px", borderRadius: 18, rotate: "-4deg", border: "6px solid #fff", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px ${RED}` }}>CIERRA</div>
    </div>
    <div style={{ position: "absolute", inset: 0, filter: "grayscale(0.9) brightness(0.8)" }}>
      <Stage3D top={830} height={420} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={PINK_L}>
        <Hero3D at={-60} spin={0} float={0} rotation={[0.04, -0.35, 0]} scale={1.3}>
          <PhotoCard3D dir={IMG} name="torre" width={1.7} accent={PINK} />
        </Hero3D>
      </Stage3D>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1250, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
      <PowerIcon size={96} color={RED} />
      <MetalText text="ARKHERON SE APAGA" size={100} top="#FFFFFF" mid="#D9DDE6" bot={STEEL} shineAt={-100} glow={PINK} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1410, textAlign: "center" }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 16, fontFamily: FONT_HEAD, fontSize: 62, color: C.ink, background: C.yellow, padding: "4px 34px 8px", borderRadius: 20, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px rgba(255,210,63,0.6)` }}>
        GRATIS HASTA EL 31 DIC
        <BrandLogo slug="steam" size={52} color={C.ink} />
        <BrandLogo slug="playstation" size={52} color={C.ink} />
        <BrandLogo slug="xbox" size={52} color={C.ink} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1590, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", opacity: 0.8 }}>
      VIDEOJUEGOS · EN MENOS DE 1 MINUTO
    </div>
    <AiImageNote top={1652} text="IMAGEN DE FONDO GENERADA CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, Enter: barsDown, overlap: TEAR, sfx: null },
  { key: "que", firstSeg: "que", C: Que, Enter: barsDown, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: glitchIn, overlap: TEAR, sfx: null },
  { key: "reembolso", firstSeg: "reembolso", C: Reembolso, Enter: barsUp, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: glitchIn, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: barsDown, overlap: TEAR, sfx: null },
];

const CUT_SFX: Record<string, string> = { lema: TRANS_SFX.bars, que: TRANS_SFX.bars, util: TRANS_SFX.glitch, reembolso: TRANS_SFX.bars, opinion: TRANS_SFX.glitch, cierre: TRANS_SFX.bars };

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  return (
    <>
      {/* gancho: barras que caen + golpe, «Rob Pardo», sello «CIERRA», la torre se apaga y «ARKHERON» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.bars} volume={0.42} />
      <Sfx at={at("hook", "pardo") - 2} src="pop" volume={0.28} />
      <Sfx at={at("hook", "world") - 2} src="pop" volume={0.26} />
      <Sfx at={at("hook", "cierra") - 6} src="riser" volume={0.2} />
      <Sfx at={at("hook", "cierra") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("hook", "cierra") - 2} src="impact" volume={0.36} />
      <Sfx at={at("hook", "apaga") - 2} src="glitch" volume={0.32} />
      <Sfx at={at("hook", "arkheron") - 2} src="impact" volume={0.34} />
      {/* corte en cada cambio de escena: barras que caen (suben en el reembolso) o «glitch» */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("que") + 12} src="stamp" volume={0.42} />
      <Sfx at={at("que", "salio") - 2} src="pop" volume={0.28} />
      <Sfx at={at("que", "menos") - 2} src="impact" volume={0.36} />
      <Sfx at={at("que", "semanas") + 4} src="tick" volume={0.28} />
      <Sfx at={at("que", "jugadores") + 6} src="impact" volume={0.32} />
      <Sfx at={at("que", "dinero") + 6} src="impact" volume={0.32} />
      <Sfx at={at("que", "necesitaba") - 6} src="whoosh" volume={0.24} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "31") - 2} src="impact" volume={0.36} />
      <Sfx at={at("util", "apaga") - 2} src="glitch" volume={0.34} />
      <Sfx at={at("util", "gratis") - 2} src="shimmer" volume={0.3} />
      <Sfx at={at("util", "pc") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "playstation") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "xbox") - 2} src="pop" volume={0.28} />
      <Sfx at={at("reembolso", "devolver") - 2} src="cash" volume={0.42} />
      <Sfx at={at("reembolso", "devolver") - 2} src="impact" volume={0.3} />
      <Sfx at={at("reembolso", "pagado") - 2} src="ding" volume={0.3} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "dos") - 4} src="tick" volume={0.28} />
      <Sfx at={at("opinion", "poco") - 2} src="impact" volume={0.4} />
      <Sfx at={at("opinion", "compraste") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "recibo") - 2} src="ding" volume={0.28} />
      <Sfx at={at("cierre", "jugarlo") + 12} src="pop" volume={0.38} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
