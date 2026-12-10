/**
 * HISTORIA: «Nvidia deja a Jensen Huang con un sueldo de un dólar al año, y revela tres investigaciones en Estados Unidos»
 * (IA · 10 dic 2026).
 * - Nvidia presentó el 9 de diciembre su informe trimestral (10-Q), con retraso: el 4 de diciembre había pedido más plazo
 *   a la SEC alegando una «debilidad material» en sus controles internos. En el informe dice que la SEC, el Departamento
 *   de Justicia y el de Comercio investigan asuntos relacionados con Megaspeed y otros (CNBC), recoge varias demandas de
 *   inversores ligadas a Megaspeed (Yahoo Finance) y avisa de que las investigaciones pueden costarle dinero (CNBC).
 *   Jensen Huang cobrará un sueldo base de 1 dólar al año al menos hasta 2028 (Quartz, ABC News, Yahoo Finance).
 * - Detalle útil: el dólar de sueldo dura hasta 2028 y ya hay demandas de inversores.
 * - Opinión del canal, dicha como opinión: «el dólar es un gesto, porque su fortuna está en acciones; lo que de verdad
 *   puede doler son las investigaciones».
 *
 * Estilo v2 tematizado (informe e investigaciones + dinero) y «publicación útil» (README): apertura y cortes «scan»
 * (escáner) en verde Nvidia y corte «bars» (velas que caen) al entrar en el sueldo; fotos UHD generadas con IA en local
 * (./img.sh: chip y evidencia; parallax 2.5D; el parqué de bolsa del 5 dic en el sueldo y la opinión); 3D (models3d.tsx): logo real de Nvidia en 3D en el gancho y la
 * miniatura, moneda de 1 $ y pilas de monedas (Coins3D) y chip con el logo de Nvidia (Chip3D) en el cierre; informe que
 * se escanea con el sello «ENTREGADO TARDE», las tres agencias, Megaspeed marcado (CircleMark), calendario hasta 2028,
 * mazo de las demandas, tarjeta «MI OPINIÓN», toque en SÍ y en NO (sin elegir) y dos efectos gta-fx en español (sello
 * «CONFIRMADO · Informe trimestral de Nvidia (10-Q) · 9 dic. 2026» y misión «Lo útil · 1 dólar al año»).
 * Logos reales: node src/tools/logos.mjs nvidia
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Chip3D, Coins3D, Hero3D, Logo3D, Stage3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, makeEnter, TargetMark, TRANS_SFX } from "./transitions";

const IMG = "2026-12-10-ia"; // fotos de ./img.sh stories/2026-12-10-ia (prompts en script.json → "imagenes")
const IMG_BOLSA = "2026-12-05-ia"; // parqué de bolsa (foto UHD del 5 dic): la moneda generada hoy salió con un retrato y letras, no se usa

const DATE = "10 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="NOTICIA IA" date={DATE} />;
const GREEN = "#76B900"; // verde Nvidia
const GREEN_L = "#A6E22E";
const GREEN_XL = "#E4FBC4";
const GOLD = "#FFC94A"; // el dólar
const GOLD_L = "#FFE7A3";
const RED = "#FF3B3B";
const RED_L = "#FF9A9A";
const GREENS: [string, string, string] = ["#FFFFFF", GREEN_L, GREEN];
const GOLDS: [string, string, string] = ["#FFFFFF", GOLD_L, GOLD];

// transiciones del tema: escáner («scan», informes e investigaciones) en verde Nvidia; velas que caen («bars») en el sueldo
const Open = makeEnter("scan", 1, GREEN, GREEN_L, -3);
const scanIn = makeEnter("scan", 1, GREEN, GREEN_L);
const scanOut = makeEnter("scan", -1, GREEN, GREEN_L);
const barsDown = makeEnter("bars", -1, GREEN, GREEN_L);

const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(4,14,6,0.88)",
  border = GREEN_L,
  size = 40,
  glow = GREEN,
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
const PinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={14} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} />
    <circle cx={16.5} cy={10.5} r={3} fill="#fff" opacity={0.8} />
    <path d="M 20 24 L 20 38" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

/** Lupa: investigación. */
const LensIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <circle cx={16} cy={16} r={11} fill="rgba(166,226,46,0.18)" stroke={color} strokeWidth={4.5} />
    <path d="M 24.5 24.5 L 36 36" stroke={color} strokeWidth={6} strokeLinecap="round" />
    <path d="M 10 13 C 11 10 13 9 16 9" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" fill="none" opacity={0.8} />
  </svg>
);

/** Edificio institucional (agencia del Gobierno). */
const GovIcon: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <path d="M 4 14 L 20 5 L 36 14 Z" fill={color} stroke={C.ink} strokeWidth={2.2} strokeLinejoin="round" />
    {[9, 16, 24, 31].map((x) => (
      <rect key={x} x={x - 2} y={16} width={4} height={14} fill={color} stroke={C.ink} strokeWidth={1.6} />
    ))}
    <rect x={4} y={31} width={32} height={5} rx={1} fill={color} stroke={C.ink} strokeWidth={2.2} />
  </svg>
);

/** Mazo de juez: las demandas. */
const GavelIcon: React.FC<{ size: number; swing?: number }> = ({ size, swing = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none", overflow: "visible" }}>
    <rect x={3} y={33} width={22} height={5} rx={2} fill="#8B5A2B" stroke={C.ink} strokeWidth={2} />
    <g transform={`rotate(${-35 + 35 * swing} 30 30)`}>
      <rect x={20} y={6} width={9} height={30} rx={2} transform="rotate(-45 24 21)" fill="#C98A4B" stroke={C.ink} strokeWidth={2} />
      <rect x={11} y={3} width={20} height={11} rx={3} transform="rotate(-45 21 8)" fill="#A66A33" stroke={C.ink} strokeWidth={2.2} />
    </g>
  </svg>
);

const CalIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <rect x={4} y={7} width={32} height={29} rx={5} fill="#fff" stroke={C.ink} strokeWidth={2.6} />
    <rect x={4} y={7} width={32} height={9} rx={4} fill={GREEN} stroke={C.ink} strokeWidth={2.6} />
    <path d="M 12 4 V 11 M 28 4 V 11" stroke={C.ink} strokeWidth={3} strokeLinecap="round" />
    {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={8 + c * 7} y={19 + r * 5.5} width={4.5} height={3.5} rx={1} fill={r === 2 && c === 3 ? RED : "#9aa3ad"} />))}
  </svg>
);

/** Moneda dorada plana (2D) para las etiquetas. */
const CoinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <circle cx={20} cy={20} r={17} fill={GOLD} stroke={C.ink} strokeWidth={2.6} />
    <circle cx={20} cy={20} r={12.5} fill="none" stroke="#D99A1E" strokeWidth={2} />
    <text x={20} y={27} textAnchor="middle" fontFamily={FONT_HEAD} fontSize={20} fill={C.ink}>
      $
    </text>
  </svg>
);

// cursor de toque (círculo blanco)
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <div style={{ position: "absolute", left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: 38, background: "rgba(255,255,255,0.28)", border: "6px solid #fff", boxShadow: `0 0 0 4px ${C.ink}`, scale: String(down ? 0.8 : 1), opacity }} />
);

// =====================================================================
// EL INFORME (papel en 3D CSS): cabecera «NVIDIA · FORM 10-Q», «INFORME TRIMESTRAL», líneas de texto y escáner verde
// =====================================================================
const Report: React.FC<{ left: number; top: number; w: number; h: number; scan: number; ry?: number; rx?: number; lines?: number }> = ({ left, top, w, h, scan, ry = -10, rx = 6, lines = 9 }) => (
  <div style={{ position: "absolute", left, top, width: w, height: h, perspective: 1400 }}>
    <div style={{ position: "absolute", inset: 0, transform: `rotateX(${rx}deg) rotateY(${ry}deg)`, borderRadius: 18, background: "linear-gradient(170deg, #FFFFFF 0%, #EEF2EA 100%)", border: `4px solid ${C.ink}`, boxShadow: `0 14px 0 ${C.ink}, 0 0 60px ${GREEN}66`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: h * 0.2, background: "#0B1408", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px" }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: h * 0.075, color: GREEN_L, letterSpacing: "0.04em" }}>NVIDIA</div>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: h * 0.045, color: "#fff", background: GREEN, padding: "4px 14px", borderRadius: 8 }}>FORM 10-Q</div>
      </div>
      <div style={{ position: "absolute", left: 26, right: 26, top: h * 0.24, fontFamily: FONT_HEAD, fontSize: h * 0.075, lineHeight: 1.05, color: C.ink }}>INFORME TRIMESTRAL</div>
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: 26, top: h * 0.38 + i * h * 0.062, width: `${[88, 76, 92, 64, 84, 70, 90, 58, 80][i % 9]}%`, height: h * 0.026, borderRadius: 6, background: i === 4 || i === 7 ? "#B9D98A" : "#C9CFC4" }} />
      ))}
      {/* escáner */}
      <div style={{ position: "absolute", left: 0, right: 0, top: `${scan * 100}%`, height: 14, marginTop: -7, background: `linear-gradient(90deg, rgba(0,0,0,0), ${GREEN_L}, rgba(0,0,0,0))`, boxShadow: `0 0 30px ${GREEN_L}`, opacity: scan > 0 && scan < 1 ? 1 : 0 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: `${scan * 100}%`, background: `${GREEN}14` }} />
    </div>
  </div>
);

// =====================================================================
// 1. GANCHO — se abre con el escáner verde: «NVIDIA» cae, su logo real en 3D, «JENSEN HUANG», «1 $ AL AÑO» en oro y
//    «3 INVESTIGACIONES EN ESTADOS UNIDOS»
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fNv = Math.max(0, w("nvidia") - 2);
  const fJen = w("jensen") - 2;
  const fSue = w("sueldo") - 2;
  const f1 = w("1") - 2;
  const fRev = w("revela") - 2;
  const f3 = w("3") - 2;
  const fEst = w("estados") - 2;
  const shA = useShake(f1, 10, 16);
  const shB = useShake(f3, 9, 14);
  const z = punch(frame, fps, f1, 0.05) * punch(frame, fps, f3, 0.04);
  return (
    <AbsoluteFill style={{ background: "#020802" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="chip" dur={dur} zoom={[1.08, 1.22]} par={[-30, 28]} dim={0.5} tint={GREEN} />
          <Embers n={30} seed="nvh" size={0.8} opacity={0.6} speed={0.9} palette={GREENS} />
          <Glint at={f1 + 2} color={GOLD_L} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* «NVIDIA» cae desde el primer fotograma */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 226, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <MetalText text="NVIDIA" size={150} top="#FFFFFF" mid={GREEN_L} bot={GREEN} shineAt={fNv + 4} glow={GREEN} />
          </Slam>
        </div>
        {/* logo real de Nvidia en 3D */}
        <Stage3D top={392} height={430} fov={30} camera={[0, 0, 10]} fade={0} accent={GREEN} light={GREEN_XL}>
          <Hero3D at={fNv} spin={0} sway={0.5} float={0.05} turn={-1.6} flips={[f1, f3]}>
            <Logo3D slug="nvidia" size={3.5} />
          </Hero3D>
        </Stage3D>
        <Shockwave at={fNv + 2} x={540} y={606} color={GREEN_L} max={340} width={16} />
        {/* «JENSEN HUANG · CEO» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 808 }}>
          <Pill at={fJen} size={40}>
            JENSEN HUANG <span style={{ color: GREEN_L }}>· CEO</span>
          </Pill>
        </div>
        {/* «1 $ AL AÑO» en oro */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 924, display: "flex", justifyContent: "center", opacity: frame >= Math.max(fSue, f1 - 4) ? 1 : 0 }}>
          <div style={{ position: "relative" }}>
            <Starburst at={f1} r={260} color={GOLD_L} />
            <Slam at={Math.max(fSue, f1 - 4)} from={2.6} dur={5} rotate={-6}>
              <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: FONT_HEAD, fontSize: 118, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, ${GOLD_L}, ${GOLD})`, padding: "0 40px 6px 24px", borderRadius: 22, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px ${GOLD}99`, whiteSpace: "nowrap" }}>
                <CoinIcon size={104} />1 $ AL AÑO
              </div>
            </Slam>
          </div>
        </div>
        {/* «3 INVESTIGACIONES» + «EN ESTADOS UNIDOS» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1100, display: "flex", justifyContent: "center", opacity: frame >= f3 ? 1 : 0 }}>
          <Slam at={f3} from={2.4} dur={5} rotate={5}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT_HEAD, fontSize: 78, lineHeight: 1.12, color: "#fff", background: RED, padding: "0 34px 4px 20px", borderRadius: 16, rotate: "2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${RED}aa`, whiteSpace: "nowrap" }}>
              <LensIcon size={74} />3 INVESTIGACIONES
            </div>
          </Slam>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1196 }}>
          <Pill at={fEst} size={34} border={RED_L} glow={RED}>
            EN ESTADOS UNIDOS
          </Pill>
        </div>
        <Shockwave at={fRev} x={540} y={1140} color={RED_L} max={300} width={12} />
        <Shockwave at={f1} x={540} y={990} color={GOLD_L} max={480} />
        <Sparks at={f1} x={540} y={990} n={30} seed="nvs" speed={26} colors={["#FFFFFF", GOLD_L, GOLD, GREEN_L]} />
        <Sparks at={f3} x={540} y={1140} n={24} seed="nv3" speed={22} colors={["#FFFFFF", RED_L, GREEN_L]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="10 DIC 2026" />
      </div>
      <WhiteFlash at={f1} peak={0.3} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro verde sobre la foto de la evidencia desenfocada)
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
        <UhdPhoto dir={IMG} name="evidencia" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={GREEN} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#061204" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#18300c" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={GREEN} strokeWidth="34" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${GREEN})` }} />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          {[5, 4, 3, 2, 1].map((k) => (
            <line key={k} x1="280" y1="280" x2="280" y2="112" stroke={GREEN_L} strokeWidth="10" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
          ))}
          <line x1="280" y1="280" x2="280" y2="110" stroke={GOLD} strokeWidth="10" strokeLinecap="round" transform={`rotate(${ang} 280 280)`} />
          <circle cx="280" cy="280" r="18" fill={GOLD} />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <MaskLine delay={0} size={104} shadow={C.ink}>
          Te lo cuento en
        </MaskLine>
        <Slam at={fMenos - 2} from={2.3} dur={5} rotate={6}>
          <div style={{ marginTop: 12, fontFamily: FONT_HEAD, fontSize: 118, color: "#fff", background: GREEN, padding: "0 30px 10px", rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 60px ${GREEN}` }}>MENOS DE 1 MINUTO</div>
        </Slam>
      </div>
      <CircleMark at={fMenos + 2} w={530} h={248} color={GOLD_L} width={10} style={{ left: 528, top: 1036 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. EL INFORME — sello gta-fx «CONFIRMADO · Informe trimestral de Nvidia (10-Q) · 9 dic. 2026»; el informe se escanea,
//    «ENTREGADO TARDE», las tres agencias (SEC, Justicia y Comercio) y Megaspeed marcado
// =====================================================================
const AGENCIES = [
  { big: "SEC", small: "REGULADOR BURSÁTIL" },
  { big: "JUSTICIA", small: "DEPARTAMENTO DE" },
  { big: "COMERCIO", small: "DEPARTAMENTO DE" },
];

const Informe: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("informe", q, startMs);
  const fInf = Math.max(0, w("informe") - 2);
  const fTar = w("tarde") - 2;
  const f3 = w("3") - 2; // «tres agencias»: las tarjetas entran una tras otra
  const fInv = w("investigan") - 2;
  const fMeg = w("megaspeed") - 2;
  const stampFrom = 2;
  const stampLen = 76;
  const sh = useShake(fTar + 2, 9, 14);
  const shM = useShake(fMeg, 8, 12);
  const scan = interpolate(frame, [fInf, fTar], [0, 1], { ...clamp, easing: EASE_MOVE });
  const lens = interpolate(frame, [fInv, fInv + 22], [0, 1], { ...clamp, easing: EASE_MOVE });
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shM.x}px ${sh.y + shM.y}px`, scale: String(punch(frame, fps, fTar + 2, 0.03) * punch(frame, fps, fMeg, 0.03)) }}>
      <UhdPhoto dir={IMG} name="evidencia" dur={dur} zoom={[1.05, 1.2]} par={[24, -22]} dim={0.55} tint={GREEN} />
      <Embers n={18} seed="nvk" size={0.6} opacity={0.5} speed={0.6} palette={GREENS} />
      <AiImageNote top={192} />
      <Bar active={1} />
      {/* el informe trimestral (10-Q), que se escanea */}
      <Report left={260} top={296} w={560} h={500} scan={scan} ry={-12 + 4 * Math.sin(frame / 40)} />
      {/* «ENTREGADO TARDE» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 600, display: "flex", justifyContent: "center", opacity: frame >= fTar ? 1 : 0 }}>
        <Slam at={fTar} from={2.8} dur={5} rotate={-14}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 84, lineHeight: 1.1, color: RED, border: `8px solid ${RED}`, padding: "0 26px 4px", borderRadius: 14, rotate: "-9deg", background: "rgba(255,255,255,0.88)", boxShadow: `0 0 40px ${RED}66`, whiteSpace: "nowrap" }}>
            ENTREGADO TARDE
          </div>
        </Slam>
      </div>
      {/* sello gta-fx traducido: «CONFIRMADO · Fuente: Informe trimestral de Nvidia (10-Q) · Presentado 9 dic. 2026» */}
      <GtaFx name="vj10-sello" from={stampFrom} durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))} style={{ scale: "0.7", transformOrigin: "66px 1413px", translate: "0 -138px" }} />
      {/* las tres agencias */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 960, display: "flex", justifyContent: "space-between" }}>
        {AGENCIES.map((a, i) => {
          const at = f3 + i * 5;
          const on = frame >= at;
          return (
            <div key={a.big} style={{ position: "relative", width: 300, height: 196, borderRadius: 22, background: "rgba(4,14,6,0.9)", border: `3px solid ${GREEN_L}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 34px ${GREEN}88`, opacity: on ? 1 : 0, scale: String(popSpring(frame, fps, at)), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 }}>
              <GovIcon size={58} color={GREEN_XL} />
              <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 19, color: GREEN_L, letterSpacing: "0.06em" }}>{a.small}</div>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 62, lineHeight: 1, color: "#fff" }}>{a.big}</div>
            </div>
          );
        })}
      </div>
      {/* la lupa pasa por las tres: «INVESTIGAN» */}
      {frame >= fInv ? (
        <div style={{ position: "absolute", left: lerp(lens, 0, 1, 110, 820), top: 1020 + 18 * Math.sin(lens * Math.PI * 3), rotate: "-12deg", filter: `drop-shadow(0 0 16px ${GREEN})`, opacity: interpolate(frame, [fMeg, fMeg + 6], [1, 0], clamp) }}>
          <LensIcon size={130} color={GREEN_L} />
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 880 }}>
        <Pill at={fInv} size={36} border={RED_L} glow={RED}>
          <LensIcon size={40} color={RED_L} /> INVESTIGAN
        </Pill>
      </div>
      {/* Megaspeed, marcado sobre el informe */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center", opacity: frame >= fMeg ? 1 : 0 }}>
        <Slam at={fMeg} from={2.6} dur={5} rotate={4}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 92, lineHeight: 1.1, color: "#fff", background: C.ink, padding: "0 30px 4px", borderRadius: 16, rotate: "3deg", border: `4px solid ${GOLD}`, boxShadow: `0 10px 0 ${GOLD}55, 0 0 50px ${GOLD}66`, whiteSpace: "nowrap" }}>MEGASPEED</div>
        </Slam>
      </div>
      <CircleMark at={fMeg + 3} w={560} h={190} color={GOLD_L} width={10} style={{ left: 260, top: 448 }} />
      <Shockwave at={fTar + 2} x={540} y={650} color={RED_L} max={460} />
      <Sparks at={fMeg} x={540} y={530} n={24} seed="nvm" speed={22} colors={["#FFFFFF", GOLD_L, GREEN_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — misión gta-fx «Lo útil · 1 dólar al año» → «Durará hasta 2028»; la moneda de 1 $ en 3D, el calendario
//    hasta 2028 y el mazo de las demandas de inversores
// =====================================================================
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("util", q, startMs);
  const fUti = Math.max(0, w("util") - 2);
  const fDol = w("dolar") - 2;
  const fDur = w("durara") - 2;
  const f28 = w("2028") - 2;
  const fRec = w("recoge") - 2;
  const fDem = w("demandas") - 2;
  const fInv = w("inversores") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const sh = useShake(f28, 10, 16);
  const shD = useShake(fDem + 7, 9, 12);
  const prog = interpolate(frame, [fDur, f28 + 4], [0, 1], { ...clamp, easing: EASE_MOVE });
  const swing = interpolate(frame, [fDem, fDem + 4, fDem + 7, fDem + 14, fDem + 18], [0, 0, 1, 0.2, 1], clamp);
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shD.x}px ${sh.y + shD.y}px`, scale: String(punch(frame, fps, f28, 0.04)) }}>
      <UhdPhoto dir={IMG_BOLSA} name="trading" dur={dur} zoom={[1.15, 1.25]} par={[-24, 24]} dim={0.62} tint={GREEN} />
      <Embers n={14} seed="nvu" size={0.55} opacity={0.45} speed={0.5} palette={GOLDS} />
      <AiImageNote top={192} />
      <Bar active={2} />
      {/* etiqueta «LO ÚTIL» (consejo de TikTok: detalles útiles) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* misión gta-fx traducida: «Lo útil · 1 dólar al año» → «Durará hasta 2028» */}
      <GtaFx name="vj10-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* el sueldo: una moneda de 1 $ en 3D */}
      <div style={{ position: "absolute", left: 90, top: 680, width: 430, height: 330, borderRadius: 26, background: "rgba(4,14,6,0.86)", border: `3px solid ${GOLD_L}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 30px ${GOLD}66`, opacity: frame >= fDol - 4 ? 1 : 0, scale: String(popSpring(frame, fps, fDol - 4)) }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 16, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 50, color: "#fff" }}>
          SUELDO: <span style={{ color: GOLD }}>1 $</span> AL AÑO
        </div>
      </div>
      <Stage3D left={90} top={670} width={430} height={260} fov={30} camera={[0, 2.4, 6.4]} lookAt={[0, 0.3, 0]} fade={0} accent={GOLD} light={GOLD_L}>
        <Hero3D at={fDol - 4} spin={0.03} float={0.04} turn={-0.8} scale={2.8}>
          <Coins3D stacks={[1]} at={fDol - 2} symbol="$" />
        </Hero3D>
      </Stage3D>
      {/* calendario: de hoy a 2028 */}
      <div style={{ position: "absolute", left: 560, top: 680, width: 430, height: 330, borderRadius: 26, background: "rgba(4,14,6,0.86)", border: `3px solid ${GREEN_L}`, boxShadow: `0 10px 0 ${C.ink}`, opacity: frame >= fDur - 4 ? 1 : 0, scale: String(popSpring(frame, fps, fDur - 4)) }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 26, display: "flex", justifyContent: "center" }}>
          <CalIcon size={92} />
        </div>
        <div style={{ position: "absolute", left: 40, right: 40, top: 150, height: 26, borderRadius: 13, background: "#1d2a14", border: "3px solid rgba(255,255,255,0.4)", overflow: "hidden" }}>
          <div style={{ width: `${prog * 100}%`, height: "100%", background: `linear-gradient(90deg, ${GREEN}, ${GREEN_L})`, boxShadow: `0 0 18px ${GREEN_L}` }} />
        </div>
        <div style={{ position: "absolute", left: 40, right: 40, top: 186, display: "flex", justifyContent: "space-between", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 26, color: "#fff" }}>
          <span>HOY</span>
          <span style={{ color: frame >= f28 ? GREEN_L : "#fff" }}>2028</span>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 56, color: "#fff", opacity: frame >= f28 ? 1 : 0, scale: String(frame >= f28 ? popSpring(frame, fps, f28) : 0) }}>
          HASTA <span style={{ color: GREEN_L }}>2028</span>
        </div>
      </div>
      <CircleMark at={f28 + 2} w={250} h={104} color={GREEN_L} width={8} style={{ left: 722, top: 912 }} />
      {/* las demandas de inversores */}
      <div style={{ position: "absolute", left: 90, right: 90, top: 1044, height: 190, borderRadius: 26, background: "rgba(40,6,6,0.88)", border: `3px solid ${RED_L}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 36px ${RED}77`, opacity: frame >= fRec ? 1 : 0, scale: String(popSpring(frame, fps, fRec)), display: "flex", alignItems: "center", gap: 24, padding: "0 34px" }}>
        <GavelIcon size={130} swing={swing} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 70, lineHeight: 1.05, color: "#fff", opacity: frame >= fDem ? 1 : 0.35 }}>VARIAS DEMANDAS</div>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 50, lineHeight: 1.1, color: RED_L, opacity: frame >= fInv ? 1 : 0 }}>DE INVERSORES</div>
        </div>
      </div>
      <Shockwave at={f28} x={850} y={965} color={GREEN_L} max={300} />
      <Sparks at={f28} x={850} y={965} n={24} seed="nv8" speed={22} colors={["#FFFFFF", GREEN_L, GREEN, GOLD_L]} />
      <Shockwave at={fDem + 7} x={180} y={1139} color={RED_L} max={260} />
      <Sparks at={fDol} x={305} y={800} n={18} seed="nvc" speed={18} colors={["#FFFFFF", GOLD_L, GOLD]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — el dólar es un gesto (1 moneda frente a unas pilas: su fortuna está en acciones); lo que puede doler:
//    las investigaciones
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("opinion", q, startMs);
  const fDol = Math.max(0, w("dolar") - 2);
  const fGes = w("gesto") - 2;
  const fFor = w("fortuna") - 2;
  const fAcc = w("acciones") - 2;
  const fDoler = w("doler") - 2;
  const fInv = w("investigaciones") - 2;
  const sh = useShake(fInv, 10, 16);
  const fadeCoins = interpolate(frame, [fDoler - 4, fDoler + 4], [1, 0.3], clamp);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fInv, 0.05)) }}>
      <AbsoluteFill style={{ filter: "blur(4px)", scale: "1.06" }}>
        <UhdPhoto dir={IMG_BOLSA} name="trading" dur={dur} zoom={[1.25, 1.35]} par={[0, 0]} dim={0.6} tint={GREEN} />
      </AbsoluteFill>
      <AiImageNote top={192} />
      <Bar active={3} />
      {/* tarjeta «MI OPINIÓN» (consejo de TikTok: da tu opinión sincera) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_HEAD, fontSize: 62, color: "#fff", background: GREEN, padding: "0 32px 4px 14px", borderRadius: 16, rotate: "2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 44px ${GREEN}` }}>
          <div style={{ width: 70, height: 70, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CommentBubble w={64} />
          </div>
          MI OPINIÓN
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 350, display: "flex", justifyContent: "center", alignItems: "center", gap: 18 }}>
        <MaskLine delay={fDol - 2} size={74} shadow={C.ink} style={{ paddingTop: 20, marginTop: -20 }}>
          El dólar es
        </MaskLine>
        <MaskLine delay={fGes - 2} size={74} color={GOLD_L} shadow={C.ink}>
          un gesto
        </MaskLine>
      </div>
      {/* 1 moneda (el sueldo) frente a unas pilas (las acciones): ilustración, sin cantidades */}
      <div style={{ opacity: fadeCoins }}>
        {[
          { left: 90, label: "SUELDO", at: fDol, c: GOLD_L },
          { left: 560, label: "ACCIONES", at: fFor, c: GREEN_L },
        ].map((b) => (
          <div key={b.label} style={{ position: "absolute", left: b.left, top: 470, width: 430, height: 430, borderRadius: 26, background: "rgba(4,14,6,0.7)", border: `3px solid ${b.c}`, boxShadow: `0 10px 0 ${C.ink}`, opacity: frame >= b.at - 4 ? 1 : 0, scale: String(popSpring(frame, fps, b.at - 4)) }}>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 60, color: b.c }}>{b.label}</div>
          </div>
        ))}
        <Stage3D left={90} top={470} width={430} height={350} fov={30} camera={[0, 2.2, 8]} lookAt={[0, 0.9, 0]} fade={0} accent={GOLD} light={GOLD_L}>
          <Hero3D at={fDol} spin={0.02} float={0.03} turn={-0.6} scale={1.5}>
            <Coins3D stacks={[1]} at={fDol} symbol="$" />
          </Hero3D>
        </Stage3D>
        <Stage3D left={560} top={470} width={430} height={350} fov={30} camera={[0, 2.2, 8]} lookAt={[0, 0.9, 0]} fade={0} accent={GREEN} light={GREEN_XL}>
          <Hero3D at={fFor} spin={0.02} float={0.03} turn={-0.6} scale={1.5}>
            <Coins3D stacks={[6, 9, 7]} at={fFor} stagger={Math.max(0.4, (fAcc + 6 - fFor) / 22)} symbol="$" spacing={1.25} />
          </Hero3D>
        </Stage3D>
      </div>
      {/* lo que puede doler: las investigaciones */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", justifyContent: "center" }}>
        <MaskLine delay={fDoler - 6} size={58} shadow={C.ink}>
          LO QUE PUEDE DOLER:
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1010, display: "flex", justifyContent: "center", opacity: frame >= fInv ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fInv} r={300} color={RED_L} />
          <Slam at={fInv} from={2.4} dur={6} rotate={-5}>
            <MetalText text="LAS INVESTIGACIONES" size={96} top="#FFFFFF" mid={RED_L} bot={RED} shineAt={fInv + 8} glow={RED} />
          </Slam>
        </div>
      </div>
      <TargetMark at={fDoler} size={200} color={RED} light={RED_L} style={{ left: 440, top: 580 }} />
      <Shockwave at={fInv} x={540} y={1070} color={RED_L} max={460} />
      <Sparks at={fInv} x={540} y={1070} n={30} seed="nvo" speed={26} colors={["#FFFFFF", RED_L, GOLD_L, GREEN_L]} />
      <Sparks at={fAcc} x={775} y={640} n={20} seed="nva" speed={20} colors={["#FFFFFF", GREEN_L, GOLD_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿Debería seguir Huang al frente? chip de Nvidia en 3D + toque en SÍ y en NO (la decisión es tuya)
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fSeg = w("seguir") - 2;
  const fFre = w("frente") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const tapA = fFre + 6; // toca el SÍ
  const tapB = tapA + 14; // y el NO: no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fFre - 6, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fFre - 6, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="chip" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.55} tint={GREEN} />
      <Embers n={16} seed="nvz" size={0.55} opacity={0.45} speed={0.5} palette={GREENS} />
      <AiImageNote top={192} />
      <Bar active={4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center" }}>
        <MaskLine delay={0} size={84} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22 }}>
          ¿Debería seguir
        </MaskLine>
        <MaskLine delay={Math.max(2, fSeg - 2)} size={84} color={GREEN_L} shadow={C.ink}>
          Huang al frente?
        </MaskLine>
      </div>
      {/* chip con el logo real de Nvidia en 3D */}
      <Stage3D top={440} height={460} fov={30} camera={[0, 3.2, 8.2]} lookAt={[0, 0, 0]} fade={0} accent={GREEN} light={GREEN_XL}>
        <Hero3D at={-6} spin={0.035} float={0.05} turn={-1.2} scale={1.05} flips={[fFre]}>
          <Chip3D at={-6} accent={GREEN_L} logo="nvidia" />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 70, right: 70, top: 915, display: "flex", gap: 30, justifyContent: "center" }}>
        {[
          { t: "SÍ", c: GREEN, at: tapA },
          { t: "NO", c: RED, at: tapB },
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
      <Shockwave at={tapA} x={300} y={995} color={GREEN_L} max={260} width={18} />
      <Shockwave at={tapB} x={780} y={995} color={RED_L} max={260} width={18} />
      {frame >= fFre - 6 && frame < tapB + 16 ? <Tap x={tx} y={ty} down={(frame >= tapA - 2 && frame < tapA + 4) || (frame >= tapB - 2 && frame < tapB + 4)} opacity={interpolate(frame, [tapB + 8, tapB + 16], [1, 0], clamp)} /> : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1112, display: "flex", justifyContent: "center" }}>
        <Slam at={fTe} from={2.4} dur={5} rotate={-8}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 76, lineHeight: 1.15, color: "#fff", background: GREEN, padding: "0 30px 4px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${GREEN}` }}>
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
        Fuentes: informe trimestral 10-Q de Nvidia, CNBC, Quartz y ABC News (9-10 dic. 2026)
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#020802" }}>
    <UhdPhoto dir={IMG} name="chip" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.4} tint={GREEN} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 22 }}>
        <MetalText text="NVIDIA" size={170} top="#FFFFFF" mid={GREEN_L} bot={GREEN} shineAt={-100} glow={GREEN} />
      </div>
    </div>
    <Stage3D left={190} top={570} width={700} height={460} fov={30} camera={[0, 0, 10]} fade={0} accent={GREEN} light={GREEN_XL}>
      <Hero3D at={-60} spin={0} float={0} rotation={[0.06, 0.42, 0]}>
        <Logo3D slug="nvidia" size={3.4} />
      </Hero3D>
    </Stage3D>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1050, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 92, lineHeight: 1, color: "#fff", WebkitTextStroke: `5px ${C.ink}`, paintOrder: "stroke", textShadow: `0 8px 0 ${C.ink}` }}>HUANG COBRARÁ</div>
      <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: FONT_HEAD, fontSize: 150, lineHeight: 1.1, color: C.ink, background: `linear-gradient(180deg, ${GOLD_L}, ${GOLD})`, padding: "0 48px 6px 28px", borderRadius: 24, rotate: "-3deg", boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${GOLD}aa`, whiteSpace: "nowrap" }}>
        <CoinIcon size={132} />1 $ AL AÑO
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_HEAD, fontSize: 72, lineHeight: 1.12, color: "#fff", background: RED, padding: "0 34px 4px 20px", borderRadius: 16, rotate: "2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${RED}aa`, whiteSpace: "nowrap" }}>
        <LensIcon size={68} />Y 3 INVESTIGACIONES
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", opacity: 0.8 }}>
      NOTICIA IA · EN MENOS DE 1 MINUTO
    </div>
    <AiImageNote top={1662} text="IMAGEN DE FONDO GENERADA CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, Enter: scanIn, overlap: TEAR, sfx: null },
  { key: "informe", firstSeg: "informe", C: Informe, Enter: scanOut, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: barsDown, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: scanIn, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: scanOut, overlap: TEAR, sfx: null },
];

const CUT_SFX: Record<string, string> = { lema: TRANS_SFX.scan, informe: TRANS_SFX.scan, util: TRANS_SFX.bars, opinion: TRANS_SFX.scan, cierre: TRANS_SFX.scan };

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const cTap = at("cierre", "frente") + 4;
  return (
    <>
      {/* gancho: escáner + golpe, el logo, el «1 $» y las «3 investigaciones» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.scan} volume={0.42} />
      <Sfx at={Math.max(1, at("hook", "nvidia"))} src="pop" volume={0.3} />
      <Sfx at={at("hook", "jensen") - 2} src="blip" volume={0.26} />
      <Sfx at={at("hook", "1") - 6} src="riser" volume={0.2} />
      <Sfx at={at("hook", "1") - 2} src="cash" volume={0.42} />
      <Sfx at={at("hook", "revela") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("hook", "3") - 2} src="impact" volume={0.4} />
      {/* corte en cada cambio de escena: escáner (y velas que caen al entrar en el sueldo) */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("informe") + 14} src="stamp" volume={0.4} />
      <Sfx at={at("informe", "tarde") - 2} src="stamp" volume={0.42} />
      {[0, 1, 2].map((i) => (
        <Sfx key={i} at={at("informe", "3") - 2 + i * 5} src="pop" volume={0.28} />
      ))}
      <Sfx at={at("informe", "investigan") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("informe", "megaspeed") - 2} src="impact" volume={0.38} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "dolar") - 2} src="cash" volume={0.34} />
      <Sfx at={at("util", "durara") - 2} src="riser" volume={0.2} />
      <Sfx at={at("util", "2028") - 2} src="impact" volume={0.4} />
      <Sfx at={at("util", "demandas") + 5} src="stamp" volume={0.4} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "dolar") - 2} src="cash" volume={0.3} />
      <Sfx at={at("opinion", "acciones") - 2} src="blip" volume={0.28} />
      <Sfx at={at("opinion", "doler") - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("opinion", "investigaciones") - 2} src="impact" volume={0.42} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 14} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
