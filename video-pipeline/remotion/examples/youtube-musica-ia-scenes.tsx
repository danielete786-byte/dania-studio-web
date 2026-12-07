/**
 * HISTORIA: «YouTube ya no paga con sus suscripciones las canciones hechas 100 % con IA» (IA · 7 dic 2026; anuncio del 4 dic).
 * - YouTube anunció el viernes 4 de diciembre (blog oficial «How we're protecting and rewarding artists as AI changes
 *   music») que excluye las pistas «fully AI» del reparto de las suscripciones de YouTube Music y Premium; el cambio se
 *   está aplicando ya (Axios, 4 dic.; TechCrunch, 5 dic.).
 * - No las elimina ni las desmonetiza del todo: ese dinero se queda para los artistas humanos (TechCrunch, Axios).
 * - Detalle útil: un detector de voz (amplía su detección de parecido) para que los artistas que se apunten encuentren
 *   canciones que imitan su voz cantada con IA y pidan retirarlas (YouTube, Axios, TechCrunch).
 * - Opinión del canal, dicha como opinión: «es justo, aunque lo difícil serán las canciones mitad IA» (la cobertura señala
 *   que las pistas híbridas no quedan claras).
 *
 * Estilo v2 tematizado (dinero + detector) y «publicación útil» (README): cortes «bars» rojos (el dinero que deja de
 * llegar) y «scan» cian en el detector de voz; fotos UHD generadas con IA en local (./img.sh: estudio, vinilo, robot,
 * micro; parallax 2.5D); 3D (models3d.tsx): logo de YouTube, monedas 3D tachadas, logos de YouTube Music y YouTube, foto
 * en tarjeta 3D y núcleo de IA; monedas que vuelan de la IA a los artistas, buscador de canciones con escáner, tarjeta
 * «MI OPINIÓN», toque en SÍ/NO y dos efectos gta-fx en español (sello «CONFIRMADO · YouTube · 4 dic. 2026» y misión
 * «Si eres artista · Detector de voz → Pide que quiten tus imitaciones con IA»).
 * Logos reales: node src/tools/logos.mjs youtube=logos:youtube-icon youtubemusic
 */
import React, { useId } from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Coins3D, Hero3D, Logo3D, NeuralCore3D, PhotoCard3D, Stage3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, Glitchy, makeEnter, PixelBurst, TargetMark, TRANS_SFX } from "./transitions";

const IMG = "2026-12-07-ia"; // fotos de ./img.sh stories/2026-12-07-ia (prompts en script.json → "imagenes")

const DATE = "7 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={5} label="NOTICIA IA" date={DATE} />;
const RED = "#FF0033"; // rojo de YouTube
const RED_L = "#FF6B7A";
const CYAN = "#2FE0FF";
const CYAN_L = "#B8F4FF";
const GOLD = "#FFC94A";
const GOLD_L = "#FFE7A3";
const OK_GREEN = "#2EE6A0";
const REDS: [string, string, string] = ["#FFFFFF", RED_L, RED];
const GOLDS: [string, string, string] = ["#FFFFFF", GOLD_L, GOLD];
const CYANS: [string, string, string] = ["#FFFFFF", CYAN_L, CYAN];

// transiciones del tema: barras de bolsa rojas que caen (el dinero que deja de llegar) y escáner cian (detector de voz)
const Open = makeEnter("bars", -1, RED, RED_L, -3);
const barsUp = makeEnter("bars", 1, RED, RED_L);
const barsDown = makeEnter("bars", -1, RED, RED_L);
const scanIn = makeEnter("scan", 1, CYAN, CYAN_L);
const scanOut = makeEnter("scan", -1, CYAN, CYAN_L);

const svgId = (raw: string) => raw.replace(/[^a-zA-Z0-9_-]/g, "");

const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(24,4,10,0.86)",
  border = RED_L,
  size = 40,
  glow = RED,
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

// señal de «prohibido» que se dibuja (aro + barra) sobre lo que deja de cobrar
const NoSign: React.FC<{ at: number; size: number; x: number; y: number; color?: string; stroke?: number }> = ({ at, size, x, y, color = RED, stroke = 28 }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0) return null;
  const c = size / 2;
  const R = c - stroke / 2 - 6;
  const L = 2 * Math.PI * R;
  const ring = interpolate(t, [0, 9], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const bar = interpolate(t, [5, 11], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const d = R * Math.SQRT1_2;
  const s = interpolate(t, [0, 4, 9], [1.3, 0.95, 1], clamp);
  return (
    <svg width={size} height={size} style={{ position: "absolute", left: x - c, top: y - c, overflow: "visible", scale: String(s), filter: `drop-shadow(0 0 18px ${color}) drop-shadow(0 6px 0 ${C.ink})` }}>
      <circle cx={c} cy={c} r={R} fill="none" stroke={color} strokeWidth={stroke} strokeDasharray={L} strokeDashoffset={L * (1 - ring)} transform={`rotate(-135 ${c} ${c})`} strokeLinecap="round" />
      {bar > 0 ? <line x1={c - d} y1={c - d} x2={c - d + 2 * d * bar} y2={c - d + 2 * d * bar} stroke={color} strokeWidth={stroke} strokeLinecap="round" /> : null}
    </svg>
  );
};

const NoteIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <path d="M 15 30 V 9 L 33 5 V 26" fill="none" stroke={color} strokeWidth={4} strokeLinejoin="round" />
    <ellipse cx={11} cy={30} rx={5.5} ry={4.5} fill={color} />
    <ellipse cx={29} cy={26} rx={5.5} ry={4.5} fill={color} />
  </svg>
);

const CoinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={46} fill={GOLD} stroke="#B87A0E" strokeWidth={6} />
    <circle cx={50} cy={50} r={34} fill="none" stroke={GOLD_L} strokeWidth={4} opacity={0.75} />
    <text x={50} y={67} textAnchor="middle" fontFamily={FONT_HEAD} fontSize={48} fill="#8A5A00">
      €
    </text>
  </svg>
);

const RobotIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#E6ECF5" }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <line x1={50} y1={8} x2={50} y2={22} stroke={color} strokeWidth={5} strokeLinecap="round" />
    <circle cx={50} cy={8} r={6} fill={RED} />
    <rect x={18} y={22} width={64} height={54} rx={14} fill={color} />
    <rect x={8} y={40} width={10} height={20} rx={4} fill={color} />
    <rect x={82} y={40} width={10} height={20} rx={4} fill={color} />
    <circle cx={37} cy={45} r={8} fill={RED} />
    <circle cx={63} cy={45} r={8} fill={RED} />
    <rect x={32} y={60} width={36} height={7} rx={3} fill="#3a4152" />
    <rect x={30} y={80} width={40} height={12} rx={5} fill={color} />
  </svg>
);

const MicIcon: React.FC<{ size: number; color?: string }> = ({ size, color = GOLD_L }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <rect x={34} y={6} width={32} height={52} rx={16} fill={color} />
    <line x1={34} y1={24} x2={66} y2={24} stroke="#8A5A00" strokeWidth={3} />
    <line x1={34} y1={36} x2={66} y2={36} stroke="#8A5A00" strokeWidth={3} />
    <path d="M 22 40 Q 22 70 50 70 Q 78 70 78 40" fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />
    <line x1={50} y1={70} x2={50} y2={88} stroke={color} strokeWidth={7} />
    <line x1={32} y1={92} x2={68} y2={92} stroke={color} strokeWidth={7} strokeLinecap="round" />
  </svg>
);

const TrashIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <rect x={20} y={20} width={60} height={9} rx={4} fill={color} />
    <rect x={40} y={10} width={20} height={10} rx={3} fill={color} />
    <path d="M 26 34 H 74 L 69 92 H 31 Z" fill={color} />
    <line x1={41} y1={44} x2={42} y2={82} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
    <line x1={59} y1={44} x2={58} y2={82} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
  </svg>
);

const PinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={14} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} />
    <circle cx={16.5} cy={10.5} r={3} fill="#fff" opacity={0.8} />
    <path d="M 20 24 L 20 38" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

const CheckIcon: React.FC<{ size: number; color?: string }> = ({ size, color = C.ink }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <path d="M 8 21 L 17 30 L 33 11" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// forma de onda de una canción (barras); `hot` la tiñe de rojo
const Wave: React.FC<{ w: number; h: number; seed: string; color: string; n?: number; live?: boolean }> = ({ w, h, seed, color, n = 26, live = true }) => {
  const frame = useCurrentFrame();
  const bw = w / n;
  return (
    <svg width={w} height={h} style={{ overflow: "visible" }}>
      {Array.from({ length: n }, (_, i) => {
        const base = 0.25 + 0.75 * random(`${seed}${i}`);
        const k = live ? 0.65 + 0.35 * Math.abs(Math.sin(frame / (4 + random(`${seed}f${i}`) * 3) + i)) : 1;
        const bh = Math.max(6, h * base * k);
        return <rect key={i} x={i * bw + bw * 0.18} y={(h - bh) / 2} width={bw * 0.64} height={bh} rx={bw * 0.3} fill={color} />;
      })}
    </svg>
  );
};

// =====================================================================
// 1. GANCHO — se abre con barras que caen: logo de YouTube en 3D, «YA NO PAGA», monedas 3D tachadas y «100 % CON IA»
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fYa = w("ya") - 1;
  const fPaga = w("paga") - 1;
  const fSus = w("suscripciones") - 2;
  const fCan = w("canciones") - 2;
  const f100 = w("100") - 1;
  const fIA = w("ia") - 1;
  const shA = useShake(fPaga, 10, 16);
  const shB = useShake(f100, 9, 14);
  const z = punch(frame, fps, fPaga, 0.05) * punch(frame, fps, f100, 0.04);
  const split = frame >= fPaga ? interpolate(frame, [fPaga, fPaga + 9], [16, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ background: "#0d0204" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="estudio" dur={dur} zoom={[1.08, 1.22]} par={[-30, 28]} dim={0.42} tint={RED} />
          <Embers n={26} seed="yth" size={0.75} opacity={0.55} speed={0.8} palette={REDS} />
          <Glint at={f100 + 2} color={RED_L} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* logo real de YouTube en 3D + «YOUTUBE» (visible desde el primer fotograma) */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 232, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div style={{ position: "relative", width: 190, height: 170, flex: "none" }}>
                <Stage3D width={270} height={250} left={-40} top={-40} fov={24} fade={0} accent={RED} light={RED_L}>
                  <Hero3D at={-8} spin={0} sway={0.5} flips={[fPaga - 2]} float={0} turn={-1.2}>
                    <Logo3D slug="youtube" size={4.4} />
                  </Hero3D>
                </Stage3D>
              </div>
              <MetalText text="YOUTUBE" size={156} top="#FFFFFF" mid="#FFD0D6" bot={RED} shineAt={16} split={split * 0.5} glow={RED} />
            </div>
          </Slam>
        </div>
        {/* «ya no paga» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 436, display: "flex", justifyContent: "center", opacity: frame >= fYa ? 1 : 0 }}>
          <div style={{ position: "relative" }}>
            <Starburst at={fPaga} r={330} color={RED_L} />
            <Slam at={fYa} from={3} dur={5} rotate={-10}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 112, lineHeight: 1.12, color: C.ink, background: C.yellow, padding: "0 42px 4px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)`, whiteSpace: "nowrap" }}>
                YA NO PAGA
              </div>
            </Slam>
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 604 }}>
          <Pill at={fSus} size={38}>
            <span style={{ color: GOLD_L }}>€</span> CON SUS SUSCRIPCIONES
          </Pill>
        </div>
        {/* monedas 3D que caen… y se tachan en «paga» */}
        <Stage3D top={690} height={330} fov={26} camera={[0, 1.6, 7.2]} lookAt={[0, 0.85, 0]} fade={0} accent={GOLD} light={GOLD_L}>
          <Hero3D at={0} spin={0} float={0} turn={0} sway={0.18}>
            <Coins3D at={-2} stacks={[5, 8, 11]} stagger={0.45} symbol="€" spacing={2.1} />
          </Hero3D>
        </Stage3D>
        <NoSign at={fPaga + 1} size={330} x={540} y={852} />
        {/* «las canciones hechas 100 % con IA» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1030, display: "flex", justifyContent: "center", alignItems: "center", gap: 14, opacity: frame >= fCan ? 1 : 0, scale: String(popSpring(frame, fps, fCan)), fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, letterSpacing: "0.1em", color: "#fff", textShadow: `0 3px 0 ${C.ink}` }}>
          <NoteIcon size={44} color={RED_L} /> LAS CANCIONES HECHAS
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1084, display: "flex", justifyContent: "center", opacity: frame >= f100 ? 1 : 0 }}>
          <Slam at={f100} from={2.4} dur={6}>
            <Glitchy at={fIA} dur={12}>
              <MetalText text="100 % CON IA" size={128} top="#FFFFFF" mid="#FFD0D6" bot={RED} shineAt={f100 + 10} glow={RED} />
            </Glitchy>
          </Slam>
        </div>
        <Shockwave at={fPaga} x={540} y={852} color={RED_L} />
        <Sparks at={fPaga} x={540} y={500} n={30} seed="ytps" speed={26} colors={["#FFFFFF", GOLD_L, GOLD, RED_L]} />
        <Sparks at={f100 + 2} x={540} y={1150} n={30} seed="yt100" speed={24} colors={["#FFFFFF", RED_L, RED]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="4 DIC 2026" />
      </div>
      <WhiteFlash at={fPaga} peak={0.32} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro sobre el estudio desenfocado)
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
        <UhdPhoto dir={IMG} name="estudio" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={RED} />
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
          <circle cx="280" cy="280" r={R + 24} fill="#1a0408" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#3a0d14" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={RED} strokeWidth="44" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" filter={`url(#${id}g)`} opacity={0.75} />
          <circle cx="280" cy="280" r={R} fill="none" stroke={RED} strokeWidth="34" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          {[5, 4, 3, 2, 1].map((k) => (
            <line key={k} x1="280" y1="280" x2="280" y2="112" stroke={RED_L} strokeWidth="10" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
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
          <div style={{ marginTop: 12, fontFamily: FONT_HEAD, fontSize: 118, color: "#fff", background: RED, padding: "0 30px 10px", rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 60px ${RED}` }}>MENOS DE 1 MINUTO</div>
        </Slam>
      </div>
      <CircleMark at={fMenos + 2} w={760} h={250} color={GOLD_L} width={10} style={{ left: 160, top: 1040 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. PAGOS — sello gta-fx «CONFIRMADO · YouTube · 4 dic. 2026» y logos 3D de YouTube Music y YouTube (Premium)
// =====================================================================
const Pagos: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("pagos", q, startMs);
  const fAnu = w("anuncio") - 2;
  const fVie = w("viernes") - 2;
  const fAfe = w("afecta") - 2;
  const fMus = w("youtube") - 2;
  const fPre = w("premium") - 2;
  const stampFrom = Math.max(0, fAnu - 4);
  const fX = fPre + 8; // las dos suscripciones se tachan para la música 100 % IA
  const sh = useShake(stampFrom + 12, 8, 12);
  const shX = useShake(fX, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shX.x}px ${sh.y + shX.y}px`, scale: String(punch(frame, fps, stampFrom + 12, 0.03) * punch(frame, fps, fX, 0.03)) }}>
      <UhdPhoto dir={IMG} name="vinilo" dur={dur} zoom={[1.05, 1.2]} par={[24, -22]} dim={0.44} tint={RED} />
      <Embers n={18} seed="ytp" size={0.6} opacity={0.5} speed={0.6} palette={GOLDS} />
      <AiImageNote top={192} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center" }}>
        <MaskLine delay={fAnu} size={88} shadow={C.ink}>
          Lo anunció el viernes
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 350 }}>
        <Pill at={fVie} size={34} bg={C.yellow} color={C.ink} border={C.ink} glow={GOLD}>
          VIERNES 4 DE DICIEMBRE
        </Pill>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 452, textAlign: "center" }}>
        <MaskLine delay={fAfe} size={70} color={RED_L} shadow={C.ink}>
          y afecta a:
        </MaskLine>
      </div>
      {/* logos reales en 3D: YouTube Music y YouTube (Premium) */}
      {[
        { slug: "youtubemusic", label: "YOUTUBE MUSIC", x: 70, at: fMus, size: 2.9 },
        { slug: "youtube", label: "PREMIUM", x: 570, at: fPre, size: 3.6 },
      ].map((l, i) => (
        <React.Fragment key={l.slug}>
          <div style={{ position: "absolute", left: l.x, top: 590, width: 440, height: 300, borderRadius: 28, background: "rgba(14,4,8,0.74)", border: `3px solid ${RED_L}66`, opacity: frame >= l.at ? 1 : 0, scale: String(popSpring(frame, fps, l.at)) }} />
          <Stage3D top={592} height={230} width={440} left={l.x} fov={26} camera={[0, 0, 10]} fade={0} accent={RED} light={RED_L}>
            <Hero3D at={l.at} spin={0} sway={0.45} float={0.05} turn={-1.2} flips={[l.at + 2]}>
              <Logo3D slug={l.slug} size={l.size} />
            </Hero3D>
          </Stage3D>
          <div style={{ position: "absolute", left: l.x, width: 440, top: 820, textAlign: "center", opacity: frame >= l.at + 2 ? 1 : 0, fontFamily: FONT_HEAD, fontSize: 48, color: "#fff", textShadow: `0 4px 0 ${C.ink}` }}>{l.label}</div>
          <NoSign at={fX + i * 4} size={150} x={l.x + 380} y={632} stroke={16} />
        </React.Fragment>
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 940 }}>
        <Pill at={fPre + 4} size={36}>
          <span style={{ color: GOLD_L }}>€</span> SUSCRIPCIONES DE PAGO DE YOUTUBE
        </Pill>
      </div>
      {/* sello gta-fx traducido: «CONFIRMADO · Fuente: YouTube · Anunciado · 4 dic. 2026» */}
      <GtaFx name="ia7-sello" from={stampFrom} durationInFrames={Math.max(1, Math.min(66, dur - stampFrom))} style={{ translate: "0 -110px" }} />
      <Sparks at={stampFrom + 12} x={540} y={900} n={28} seed="pst" speed={24} colors={["#FFFFFF", CYAN_L, "#2EC4B6"]} />
      <Sparks at={fX} x={540} y={700} n={26} seed="pxx" speed={22} colors={["#FFFFFF", RED_L, RED]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. NO LAS BORRA — la papelera tachada y el dinero que vuela de la IA a los artistas de carne y hueso
// =====================================================================
const Borra: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("borra", q, startMs);
  const fNo = w("no") - 2;
  const fBor = w("borra") - 2;
  const fDin = w("dinero") - 2;
  const fArt = w("artistas") - 2;
  const fCar = w("carne") - 2;
  const sh = useShake(fCar, 10, 16);
  const A = { x: 250, y: 790 };
  const B = { x: 830, y: 790 };
  const N = 9;
  const landed = Array.from({ length: N }, (_, i) => fDin + i * 3 + 16).filter((t) => frame >= t).length;
  const aiDim = interpolate(frame, [fDin, fDin + 30], [1, 0.45], clamp);
  const artGlow = interpolate(landed, [0, N], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fCar, 0.05)) }}>
      <UhdPhoto dir={IMG} name="micro" dur={dur} zoom={[1.05, 1.18]} par={[-24, 24]} dim={0.5} tint={RED} />
      <AiImageNote top={192} />
      <Bar active={2} />
      {/* «no las borra»: papelera tachada */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 240, display: "flex", justifyContent: "center", alignItems: "center", gap: 20, opacity: frame >= fNo ? 1 : 0 }}>
        <div style={{ position: "relative", width: 120, height: 120, scale: String(popSpring(frame, fps, fNo)) }}>
          <TrashIcon size={120} />
          <NoSign at={fBor} size={150} x={60} y={60} stroke={16} />
        </div>
        <Slam at={fNo} from={2.4} dur={6} rotate={-6}>
          <MetalText text="NO LAS BORRA" size={118} top="#FFFFFF" mid="#FFD0D6" bot={RED} shineAt={fBor + 6} glow={RED} />
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 410 }}>
        <Pill at={fBor + 6} size={36} bg="rgba(6,22,16,0.88)" border={OK_GREEN} glow={OK_GREEN}>
          <CheckIcon size={36} color={OK_GREEN} /> SIGUEN EN YOUTUBE
        </Pill>
      </div>
      {/* origen: la IA (se apaga) → destino: artistas (se enciende) */}
      {[
        { p: A, at: fDin - 6, label: "100 % IA", color: RED, icon: <RobotIcon size={150} />, dim: aiDim, glow: 0 },
        { p: B, at: fDin - 2, label: "ARTISTAS", color: GOLD, icon: <MicIcon size={150} />, dim: 1, glow: artGlow },
      ].map((b) => (
        <div key={b.label} style={{ position: "absolute", left: b.p.x - 135, top: b.p.y - 135, width: 270, opacity: frame >= b.at ? b.dim : 0, scale: String(popSpring(frame, fps, b.at) * (1 + 0.08 * b.glow * Math.abs(Math.sin(frame / 5)))) }}>
          <div style={{ width: 270, height: 270, borderRadius: 135, background: "rgba(12,4,8,0.86)", border: `6px solid ${b.color}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 ${30 + 60 * b.glow}px ${b.color}` }}>{b.icon}</div>
          <div style={{ marginTop: 14, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 52, color: "#fff", textShadow: `0 4px 0 ${C.ink}` }}>{b.label}</div>
        </div>
      ))}
      {/* «ese dinero va para artistas»: monedas en arco */}
      {Array.from({ length: N }, (_, i) => {
        const t0 = fDin + i * 3;
        const p = interpolate(frame, [t0, t0 + 16], [0, 1], { ...clamp, easing: Easing.bezier(0.45, 0, 0.55, 1) });
        if (frame < t0 || p >= 1) return null;
        const x = A.x + (B.x - A.x) * p;
        const y = A.y - 60 - Math.sin(p * Math.PI) * (230 + 30 * random(`bc${i}`));
        return (
          <div key={i} style={{ position: "absolute", left: x - 40, top: y - 40, rotate: `${p * 540}deg`, filter: `drop-shadow(0 0 10px ${GOLD})` }}>
            <CoinIcon size={80} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1050, display: "flex", justifyContent: "center", opacity: frame >= fCar ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fCar} r={320} color={GOLD_L} />
          <Slam at={fCar} from={2.6} dur={6} rotate={-5}>
            <MetalText text="DE CARNE Y HUESO" size={104} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fCar + 8} glow={GOLD} />
          </Slam>
        </div>
      </div>
      <Shockwave at={fArt + 6} x={B.x} y={B.y} color={GOLD_L} max={340} width={18} />
      <Sparks at={fCar} x={540} y={1110} n={34} seed="bch" speed={28} colors={["#FFFFFF", GOLD_L, GOLD]} />
      <Embers n={16} seed="ytb" size={0.6} opacity={0.5} speed={0.6} palette={GOLDS} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. LO ÚTIL — misión gta-fx «Si eres artista · Detector de voz», buscador de canciones con escáner y retirada
// =====================================================================
const SongRow: React.FC<{ at: number; y: number; seed: string; hue: string; flag?: number; tap?: number; gone?: number }> = ({ at, y, seed, hue, flag, tap, gone }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const hot = flag !== undefined && frame >= flag;
  const out = gone !== undefined ? interpolate(frame, [gone, gone + 8], [1, 0], clamp) : 1;
  const press = tap !== undefined ? interpolate(frame, [tap - 2, tap, tap + 3, tap + 8], [1, 0.85, 1.08, 1], clamp) : 1;
  return (
    <div style={{ position: "absolute", left: 90, top: y, width: 900, height: 118, opacity: out, translate: `${(1 - out) * 60}px 0`, scale: String(popSpring(frame, fps, at)) }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 22, background: hot ? "rgba(40,4,10,0.9)" : "rgba(8,12,22,0.84)", border: `4px solid ${hot ? RED : "rgba(255,255,255,0.18)"}`, boxShadow: hot ? `0 0 40px ${RED}` : "0 8px 24px rgba(0,0,0,0.5)" }} />
      <div style={{ position: "absolute", left: 14, top: 14, width: 90, height: 90, borderRadius: 16, background: `linear-gradient(135deg, ${hue}, #10131f)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <NoteIcon size={50} />
      </div>
      {hot ? (
        <div style={{ position: "absolute", left: 124, top: 14, width: 300, fontFamily: FONT_HEAD, fontSize: 40, lineHeight: 1.05, color: RED_L, scale: String(popSpring(frame, fps, flag ?? 0)), transformOrigin: "left center" }}>
          ¡IMITA TU VOZ CON IA!
        </div>
      ) : (
        <>
          <div style={{ position: "absolute", left: 124, top: 30, width: 270, height: 22, borderRadius: 11, background: "rgba(255,255,255,0.75)" }} />
          <div style={{ position: "absolute", left: 124, top: 66, width: 170, height: 16, borderRadius: 8, background: "rgba(255,255,255,0.38)" }} />
        </>
      )}
      <div style={{ position: "absolute", left: 420, top: 24 }}>
        <Wave w={hot ? 250 : 440} h={70} seed={seed} color={hot ? RED_L : CYAN_L} />
      </div>
      {hot ? (
        <div style={{ position: "absolute", right: 16, top: 16, width: 196, height: 86, borderRadius: 18, background: RED, color: "#fff", fontFamily: FONT_HEAD, fontSize: 40, lineHeight: 1.05, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", scale: String(popSpring(frame, fps, flag ?? 0) * press), boxShadow: `0 6px 0 ${C.ink}` }}>
          {tap !== undefined && frame >= tap ? "PEDIDO" : "RETIRAR"}
        </div>
      ) : null}
    </div>
  );
};

const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("util", q, startMs);
  const fDet = w("detector") - 2;
  const fEnc = w("encuentra") - 2;
  const fImi = w("imitan") - 2;
  const fPed = w("pedir") - 2;
  const fQui = w("quiten") - 2;
  const fxFrom = Math.max(0, fDet - 8);
  const ROWS = [640, 780, 920];
  const scanY = interpolate(frame, [fEnc - 4, fImi], [620, 1056], clamp);
  const scanOn = frame >= fEnc - 4 && frame < fImi + 6 ? interpolate(frame, [fImi, fImi + 6], [1, 0], clamp) : 0;
  const tapT = fPed + 6;
  const tx = lerp(frame, fPed - 8, tapT - 2, 960, 880, EASE_MOVE);
  const ty = lerp(frame, fPed - 8, tapT - 2, 1240, ROWS[1] + 60, EASE_MOVE);
  const sh = useShake(fImi, 9, 14);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fImi, 0.04)) }}>
      <UhdPhoto dir={IMG} name="robot" dur={dur} zoom={[1.05, 1.18]} par={[-24, 24]} dim={0.52} tint={CYAN} />
      <Embers n={14} seed="ytu" size={0.55} opacity={0.45} speed={0.5} palette={CYANS} />
      <AiImageNote top={192} />
      <Bar active={3} />
      {/* etiqueta «LO ÚTIL» (consejo de TikTok: detalles útiles) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* misión gta-fx: «Si eres artista · Detector de voz» → «Pide que quiten tus imitaciones con IA» */}
      <GtaFx name="ia7-objetivo" from={fxFrom} durationInFrames={Math.max(1, Math.min(147, dur - fxFrom))} style={{ translate: "0 -30px" }} />
      {/* buscador: tres canciones; el escáner encuentra la que imita tu voz */}
      <SongRow at={fEnc - 2} y={ROWS[0]} seed="sa" hue="#2F6BFF" />
      <SongRow at={fEnc + 2} y={ROWS[1]} seed="sb" hue="#9B5CFF" flag={fImi} tap={tapT} gone={fQui + 4} />
      <SongRow at={fEnc + 6} y={ROWS[2]} seed="sc" hue="#1FBF8F" />
      {scanOn > 0 ? (
        <div style={{ position: "absolute", left: 70, width: 940, top: scanY - 3, height: 6, borderRadius: 3, background: CYAN_L, opacity: scanOn, boxShadow: `0 0 26px ${CYAN}, 0 0 60px ${CYAN}` }} />
      ) : null}
      <div style={{ position: "absolute", inset: 0, opacity: interpolate(frame, [fQui + 4, fQui + 10], [1, 0], clamp) }}>
        <TargetMark at={fImi} size={170} color={RED} light={RED_L} style={{ left: 545, top: ROWS[1] - 26 }} />
      </div>
      <PixelBurst at={fQui + 4} x={540} y={ROWS[1] + 59} seed="uq" n={36} colors={["#FFFFFF", RED_L, RED, CYAN_L]} />
      {frame >= fPed - 8 && frame < tapT + 14 ? (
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
            scale: String(frame >= tapT - 2 && frame < tapT + 4 ? 0.8 : 1),
            opacity: interpolate(frame, [tapT + 6, tapT + 14], [1, 0], clamp),
          }}
        />
      ) : null}
      {/* consejo práctico */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1110 }}>
        <Pill at={fQui + 6} size={36} bg={C.yellow} color={C.ink} border={C.ink} glow={GOLD}>
          <CheckIcon size={36} />
          CONSEJO: SI ERES ARTISTA, ACTÍVALO
        </Pill>
      </div>
      <Shockwave at={tapT} x={880} y={ROWS[1] + 59} color={RED_L} max={260} width={16} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. MI OPINIÓN — tarjeta «MI OPINIÓN», foto del robot en tarjeta 3D y «¿MITAD HUMANA, MITAD IA?»
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("opinion", q, startMs);
  const fJus = w("justo") - 2;
  const fAun = w("aunque") - 2;
  const fDif = w("dificil") - 2;
  const fMit = w("mitad") - 2;
  const fIA = w("ia") - 2;
  const sh = useShake(fMit, 10, 16);
  const slideL = interpolate(frame, [fMit, fMit + 8], [-520, 0], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const slideR = interpolate(frame, [fIA, fIA + 8], [520, 0], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fMit, 0.05)) }}>
      <AbsoluteFill style={{ filter: "blur(4px)", scale: "1.06" }}>
        <UhdPhoto dir={IMG} name="estudio" dur={dur} zoom={[1.25, 1.35]} par={[0, 0]} dim={0.56} tint={RED} />
      </AbsoluteFill>
      <AiImageNote top={192} />
      <Bar active={4} />
      {/* tarjeta «MI OPINIÓN» (consejo de TikTok: da tu opinión sincera) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_HEAD, fontSize: 62, color: "#fff", background: RED, padding: "0 32px 4px 14px", borderRadius: 16, rotate: "2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 44px ${RED}` }}>
          <div style={{ width: 70, height: 70, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CommentBubble w={64} />
          </div>
          MI OPINIÓN
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 350, display: "flex", justifyContent: "center", alignItems: "center", gap: 18 }}>
        <div style={{ width: 92, height: 92, borderRadius: 46, background: OK_GREEN, display: "flex", alignItems: "center", justifyContent: "center", opacity: frame >= fJus ? 1 : 0, scale: String(popSpring(frame, fps, fJus)), boxShadow: `0 6px 0 ${C.ink}` }}>
          <CheckIcon size={62} />
        </div>
        <MaskLine delay={fJus} size={112} shadow={C.ink}>
          Es justo
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 482, textAlign: "center" }}>
        <MaskLine delay={fAun} size={74} color={RED_L} shadow={C.ink}>
          aunque lo difícil…
        </MaskLine>
      </div>
      <Stage3D top={570} height={400} fov={30} camera={[0, 0, 10]} fade={0} accent={RED} light={RED_L}>
        <Hero3D at={4} spin={0} sway={0.35} float={0.07} turn={-1.6} scale={1.6} flips={[fDif]}>
          <PhotoCard3D dir={IMG} name="robot" width={2.3} accent={RED} />
        </Hero3D>
      </Stage3D>
      {/* canciones mitad humanas, mitad IA */}
      <div style={{ position: "absolute", left: 90, width: 900, top: 1000, height: 130, borderRadius: 24, overflow: "hidden", opacity: frame >= fMit ? 1 : 0, boxShadow: `0 10px 0 ${C.ink}` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 450, height: 130, background: GOLD, translate: `${slideL}px 0`, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: FONT_HEAD, fontSize: 50, color: C.ink }}>
          <MicIcon size={70} color={C.ink} /> HUMANA
        </div>
        <div style={{ position: "absolute", left: 450, top: 0, width: 450, height: 130, background: RED, translate: `${slideR}px 0`, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: FONT_HEAD, fontSize: 50, color: "#fff" }}>
          IA <RobotIcon size={70} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 540 - 60, top: 1005, width: 120, height: 120, borderRadius: 60, background: "#fff", color: C.ink, fontFamily: FONT_HEAD, fontSize: 96, lineHeight: "120px", textAlign: "center", opacity: frame >= fIA + 6 ? 1 : 0, scale: String(popSpring(frame, fps, fIA + 6)), boxShadow: `0 6px 0 ${C.ink}, 0 0 40px #fff` }}>
        ?
      </div>
      <Shockwave at={fIA + 6} x={540} y={1065} color={RED_L} />
      <Sparks at={fIA + 6} x={540} y={1065} n={34} seed="omi" speed={28} colors={["#FFFFFF", GOLD_L, RED_L, RED]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. CIERRE — ¿escucharías música hecha solo con IA? núcleo de IA en 3D + toque en «SÍ» / «NO»
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fIA = w("ia") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const fTap = fIA + 12;
  const tx = lerp(frame, fIA - 4, fTap - 2, 960, 330, EASE_MOVE);
  const ty = lerp(frame, fIA - 4, fTap - 2, 1250, 990, EASE_MOVE);
  const press = interpolate(frame, [fTap - 2, fTap, fTap + 3, fTap + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="estudio" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.5} tint={RED} />
      <AiImageNote top={192} />
      <Bar active={5} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center" }}>
        <MaskLine delay={0} size={100} shadow={C.ink}>
          ¿Escucharías música
        </MaskLine>
        <MaskLine delay={4} size={100} color={RED_L} shadow={C.ink}>
          hecha solo con IA?
        </MaskLine>
      </div>
      <Stage3D top={520} height={380} fov={30} camera={[0, 0, 10]} fade={0} accent={RED} light={RED_L}>
        <Hero3D at={2} spin={0.02} float={0.08} turn={-1.2}>
          <NeuralCore3D at={2} accent={RED} light={RED_L} radius={1.5} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 120, right: 120, top: 905, display: "flex", gap: 40, justifyContent: "center" }}>
        {[
          { t: "SÍ", c: RED },
          { t: "NO", c: "#3A3F55" },
        ].map((b, i) => (
          <div
            key={b.t}
            style={{
              position: "relative",
              width: 330,
              height: 170,
              borderRadius: 30,
              background: b.c,
              border: "4px solid #ffffff55",
              color: "#fff",
              fontFamily: FONT_HEAD,
              fontSize: 108,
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
      <Shockwave at={fTap} x={330} y={990} color={RED_L} max={300} width={20} />
      <Sparks at={fTap} x={330} y={990} n={22} seed="c7t" speed={20} dur={16} colors={["#FFFFFF", RED_L, RED, GOLD_L]} />
      {frame >= fIA - 4 && frame < fTap + 16 ? (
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
          <div style={{ fontFamily: FONT_HEAD, fontSize: 76, lineHeight: 1.15, color: "#fff", background: RED, padding: "0 30px 4px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${RED}` }}>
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
        Fuentes: blog oficial de YouTube (4 dic.) · Axios (4 dic.) · TechCrunch (5 dic.)
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#0d0204" }}>
    <UhdPhoto dir={IMG} name="estudio" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.3} tint={RED} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ position: "relative", width: 210, height: 190, flex: "none" }}>
          <Stage3D width={290} height={270} left={-40} top={-40} fov={24} fade={0} accent={RED} light={RED_L}>
            <Hero3D at={-60} spin={0} float={0} rotation={[0.12, -0.42, 0]}>
              <Logo3D slug="youtube" size={4.4} />
            </Hero3D>
          </Stage3D>
        </div>
        <MetalText text="YOUTUBE" size={180} top="#FFFFFF" mid="#FFD0D6" bot={RED} shineAt={-100} glow={RED} />
      </div>
      <div style={{ marginTop: 20, fontFamily: FONT_HEAD, fontSize: 138, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 46px 4px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)`, whiteSpace: "nowrap" }}>
        YA NO PAGA
      </div>
    </div>
    <Stage3D top={790} height={330} fov={26} camera={[0, 1.6, 7.2]} lookAt={[0, 0.85, 0]} fade={0} accent={GOLD} light={GOLD_L}>
      <Hero3D at={-60} spin={0} float={0} turn={0}>
        <Coins3D at={-60} stacks={[5, 8, 11]} stagger={0.2} symbol="€" spacing={2.1} />
      </Hero3D>
    </Stage3D>
    <NoSign at={-30} size={330} x={540} y={952} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1150, display: "flex", justifyContent: "center" }}>
      <MetalText text="CANCIONES 100 % IA" size={112} top="#FFFFFF" mid="#FFD0D6" bot={RED} shineAt={-100} glow={RED} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1330, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_HEAD, fontSize: 70, color: "#fff", background: RED, padding: "4px 34px 8px", borderRadius: 20, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${RED}` }}>
        + DETECTOR DE TU VOZ
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1490, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: "#fff", textShadow: `0 3px 0 ${C.ink}` }}>
      SUSCRIPCIONES DE <span style={{ color: RED_L }}>YOUTUBE MUSIC Y PREMIUM</span>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", opacity: 0.8 }}>
      NOTICIA IA · EN MENOS DE 1 MINUTO
    </div>
    <AiImageNote top={1662} text="IMAGEN DE FONDO GENERADA CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, Enter: barsUp, overlap: TEAR, sfx: null },
  { key: "pagos", firstSeg: "pagos", C: Pagos, Enter: barsDown, overlap: TEAR, sfx: null },
  { key: "borra", firstSeg: "borra", C: Borra, Enter: barsUp, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: scanIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: scanOut, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: barsDown, overlap: TEAR, sfx: null },
];

const CUT_SFX: Record<string, string> = { lema: TRANS_SFX.bars, pagos: TRANS_SFX.bars, borra: TRANS_SFX.bars, util: TRANS_SFX.scan, opinion: TRANS_SFX.scan, cierre: TRANS_SFX.bars };

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  return (
    <>
      {/* gancho: barras que caen + golpe, «ya no paga» tachando las monedas y «100 % con IA» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.bars} volume={0.45} />
      <Sfx at={at("hook", "ya") - 2} src="whoosh" volume={0.3} />
      <Sfx at={at("hook", "paga") - 1} src="stamp" volume={0.44} />
      <Sfx at={at("hook", "paga") + 1} src="impact" volume={0.36} />
      <Sfx at={at("hook", "suscripciones") - 2} src="pop" volume={0.26} />
      <Sfx at={at("hook", "canciones") - 2} src="tick" volume={0.28} />
      <Sfx at={at("hook", "100") - 6} src="riser" volume={0.2} />
      <Sfx at={at("hook", "100")} src="impact" volume={0.38} />
      <Sfx at={at("hook", "ia") - 1} src="glitch" volume={0.34} />
      {/* corte en cada cambio de escena: barras de bolsa o escáner */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={at("pagos", "anuncio") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("pagos", "anuncio") + 8} src="stamp" volume={0.44} />
      <Sfx at={at("pagos", "viernes") - 2} src="ding" volume={0.26} />
      <Sfx at={at("pagos", "afecta") + 2} src="pop" volume={0.3} />
      <Sfx at={at("pagos", "premium") - 2} src="pop" volume={0.3} />
      <Sfx at={at("pagos", "premium") + 8} src="slash" volume={0.3} />
      <Sfx at={at("borra", "no") - 2} src="impact" volume={0.36} />
      <Sfx at={at("borra", "borra") - 2} src="stamp" volume={0.34} />
      <Sfx at={at("borra", "dinero") - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("borra", "dinero") + 14} src="cash" volume={0.34} />
      <Sfx at={at("borra", "artistas") + 4} src="shimmer" volume={0.28} />
      <Sfx at={at("borra", "carne") - 2} src="impact" volume={0.4} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "detector") - 2} src="riser" volume={0.18} />
      <Sfx at={at("util", "encuentra") - 4} src="scan" volume={0.3} />
      <Sfx at={at("util", "imitan") - 2} src="glitch" volume={0.34} />
      <Sfx at={at("util", "imitan")} src="lock" volume={0.32} />
      <Sfx at={at("util", "pedir") + 4} src="pop" volume={0.34} />
      <Sfx at={at("util", "quiten") + 2} src="blip" volume={0.34} />
      <Sfx at={at("util", "quiten") + 6} src="ding" volume={0.26} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "justo") - 2} src="ding" volume={0.28} />
      <Sfx at={at("opinion", "aunque") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("opinion", "mitad") - 4} src="riser" volume={0.2} />
      <Sfx at={at("opinion", "mitad") - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("opinion", "ia") - 2} src="glitch" volume={0.32} />
      <Sfx at={at("opinion", "ia") + 4} src="impact" volume={0.38} />
      <Sfx at={at("cierre", "escucharias") - 2} src="pop" volume={0.3} />
      <Sfx at={at("cierre", "ia") + 10} src="pop" volume={0.38} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
