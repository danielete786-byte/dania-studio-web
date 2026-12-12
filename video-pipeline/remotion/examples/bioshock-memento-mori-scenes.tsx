/**
 * HISTORIA: «2K presenta BioShock Memento Mori: el primer BioShock nuevo en 13 años» (videojuegos · 12 dic 2026; anuncio
 * en The Game Awards, 10 dic. 2026 en Los Ángeles).
 * - 2K estrenó en The Game Awards el primer tráiler de BioShock: Memento Mori, el cuarto BioShock principal, 13 años
 *   después de BioShock Infinite. Pero no será el próximo en salir: antes llega un remake del primer BioShock, a
 *   principios de 2028 (VGC, GameSpot, Game Informer, ScreenRant, TechPowerUp y 80.lv, 11 dic. 2026).
 * - Detalle útil: el remake del primer BioShock llega antes, a principios de 2028; Memento Mori, después.
 * - Opinión del canal, dicha como opinión: «el remake es buena idea, pero a Memento Mori aún le queda mucho».
 *
 * Estilo v2 tematizado (tráiler → cortes «iris» de cine en el rosa del canal) y «publicación útil» (README): fotos UHD
 * generadas con IA en local (./img.sh: ciudad art déco bajo el mar tras un ojo de buey, cine art déco con la pantalla
 * encendida y faro en una isla de noche; parallax 2.5D, burbujas); 3D (models3d.tsx): logo real de 2K en 3D en el gancho,
 * el cierre y la miniatura, claqueta en 3D que se cierra en «tráiler» y tarjeta 3D con la ciudad para el remake; cola de
 * lanzamientos (1º remake · 2º Memento Mori), contador hasta 13 años, reloj de arena en la opinión, tarjeta «MI OPINIÓN»,
 * toque en SÍ y en NO (sin elegir) y dos efectos gta-fx en español (sello «CONFIRMADO · 2K · The Game Awards · 10 dic.
 * 2026» y misión «Lo útil · Remake de BioShock · Llega a principios de 2028»).
 * Logos reales: node src/tools/logos.mjs 2k (BioShock no está en ningún paquete: se escribe su nombre).
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Clapper3D, Glow3D, Hero3D, Logo3D, PhotoCard3D, Stage3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, makeEnter, TRANS_SFX } from "./transitions";

const IMG = "2026-12-12-videojuegos"; // fotos de ./img.sh stories/2026-12-12-videojuegos (prompts en script.json → "imagenes")

const DATE = "12 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="VIDEOJUEGOS" date={DATE} />;
const PINK = "#FF2E88"; // acento del canal en videojuegos
const PINK_L = "#FF8FC2";
const PINK_XL = "#FFD1E6";
const TEAL = "#2EE6D6"; // agua de la ciudad bajo el mar
const TEAL_L = "#A8FFF6";
const BRASS = "#E0B354"; // latón art déco
const BRASS_L = "#FFE0A0";
const YES = "#2ECC71";
const NO = "#FF4D4D";
const NO_L = "#FF9C9C";
const BUBBLES: [string, string, string] = ["#FFFFFF", TEAL_L, TEAL];
const PINKS: [string, string, string] = ["#FFFFFF", PINK_L, PINK];
const PINK_GRAD = `linear-gradient(90deg, ${PINK} 0%, #B0125C 100%)`;
const BRASS_GRAD = `linear-gradient(180deg, ${BRASS_L}, ${BRASS})`;

// transiciones del tema: «iris» (tráiler, cine) en rosa
const Open = makeEnter("iris", 1, PINK, PINK_L, -3);
const irisIn = makeEnter("iris", 1, PINK, PINK_L);
const irisOut = makeEnter("iris", -1, PINK, PINK_L);

const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(14,4,20,0.88)",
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
const PinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={14} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} />
    <circle cx={16.5} cy={10.5} r={3} fill="#fff" opacity={0.8} />
    <path d="M 20 24 L 20 38" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

const CheckBig: React.FC<{ size: number; on: number }> = ({ size, on }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ flex: "none" }}>
    <circle cx={50} cy={50} r={44} fill={YES} stroke={C.ink} strokeWidth={6} />
    <path d="M 27 52 L 43 68 L 74 34" fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - on} />
  </svg>
);

/** Reloj de arena: «aún le queda mucho» (la arena de arriba casi no baja). */
const HourGlass: React.FC<{ size: number; t: number; flip: number }> = ({ size, t, flip }) => {
  const top = 0.9 - 0.12 * t; // queda casi toda arriba
  return (
    <svg width={size} height={size * 1.3} viewBox="0 0 100 130" style={{ flex: "none", rotate: `${flip * 180}deg` }}>
      <rect x={10} y={4} width={80} height={10} rx={4} fill={BRASS} stroke={C.ink} strokeWidth={4} />
      <rect x={10} y={116} width={80} height={10} rx={4} fill={BRASS} stroke={C.ink} strokeWidth={4} />
      <path d="M 20 14 L 80 14 Q 80 50 54 65 Q 80 80 80 116 L 20 116 Q 20 80 46 65 Q 20 50 20 14 Z" fill="rgba(168,255,246,0.18)" stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
      <clipPath id="hgTop">
        <path d="M 20 14 L 80 14 Q 80 50 54 65 L 46 65 Q 20 50 20 14 Z" />
      </clipPath>
      <rect x={0} y={65 - 51 * top} width={100} height={51 * top} fill={PINK_L} clipPath="url(#hgTop)" />
      <line x1={50} y1={64} x2={50} y2={112} stroke={PINK_L} strokeWidth={3} strokeDasharray="4 5" strokeDashoffset={-t * 60} />
      <path d={`M 26 116 Q 50 ${116 - 14 * (1 - top)} 74 116 Z`} fill={PINK_L} />
    </svg>
  );
};

// cursor de toque (círculo blanco)
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <div style={{ position: "absolute", left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: 38, background: "rgba(255,255,255,0.28)", border: "6px solid #fff", boxShadow: `0 0 0 4px ${C.ink}`, scale: String(down ? 0.8 : 1), opacity }} />
);

// marco art déco (latón) para las tarjetas
const decoCard = (c: string): React.CSSProperties => ({
  background: "linear-gradient(180deg, rgba(10,22,30,0.94), rgba(6,10,18,0.94))",
  border: `4px solid ${c}`,
  outline: `2px solid ${c}66`,
  outlineOffset: 6,
  boxShadow: `0 10px 0 ${C.ink}, 0 0 40px ${c}55`,
});

// =====================================================================
// 1. GANCHO — se abre con el iris rosa: «BIOSHOCK» cae sobre la ciudad bajo el mar, el logo real de 2K en 3D,
//    «MEMENTO MORI» con estallido y el contador «EL PRIMERO NUEVO EN 13 AÑOS»
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const f2k = Math.max(0, w("2k") - 2);
  const fBio = w("bioshock") - 2;
  const fMem = w("memento") - 2;
  const fPri = w("primer") - 2;
  const fNue = w("nuevo") - 2;
  const fTre = w("13") - 2;
  const shA = useShake(fMem + 2, 9, 14);
  const shB = useShake(fTre + 4, 8, 12);
  const z = punch(frame, fps, fMem + 2, 0.04) * punch(frame, fps, fTre + 4, 0.04);
  const years = Math.round(interpolate(frame, [fTre - 8, fTre + 6], [0, 13], { ...clamp, easing: EASE_MOVE }));
  const STAGE_TOP = 372;
  return (
    <AbsoluteFill style={{ background: "#03101a" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="ciudad" dur={dur} zoom={[1.08, 1.22]} par={[-30, 28]} dim={0.48} tint={TEAL} />
          <Embers n={34} seed="bsh" size={0.8} opacity={0.55} speed={1.1} palette={BUBBLES} />
          <Glint at={fMem + 2} color={PINK_XL} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* «BIOSHOCK» cae desde el primer fotograma (no hay logo de BioShock en los paquetes: se escribe) */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 220, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <MetalText text="BIOSHOCK" size={150} top="#FFFFFF" mid={BRASS_L} bot={BRASS} shineAt={fBio + 4} glow={PINK} />
          </Slam>
        </div>
        {/* logo real de 2K en 3D */}
        <Stage3D top={STAGE_TOP} height={540} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={PINK_XL}>
          <Hero3D at={-4} spin={0} sway={0.5} float={0.06} turn={-1.6} flips={[fMem]}>
            <Logo3D slug="2k" size={3.2} />
          </Hero3D>
          <Glow3D color={PINK} size={6} position={[0, 0, -1]} opacity={interpolate(frame, [f2k, f2k + 10], [0.2, 0.55], clamp)} />
        </Stage3D>
        <Shockwave at={f2k + 2} x={540} y={STAGE_TOP + 270} color={PINK_L} max={360} width={16} />
        {/* «MEMENTO MORI» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", justifyContent: "center", opacity: frame >= fMem ? 1 : 0 }}>
          <Slam at={fMem} from={2.6} dur={5} rotate={-6}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 124, lineHeight: 1.12, color: "#fff", background: PINK_GRAD, padding: "0 42px 6px", borderRadius: 22, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px ${PINK}99`, whiteSpace: "nowrap" }}>
              MEMENTO MORI
            </div>
          </Slam>
        </div>
        <Sparks at={fMem + 2} x={540} y={1000} n={28} seed="bsm" speed={26} colors={["#FFFFFF", PINK_L, BRASS_L]} />
        <WhiteFlash at={fMem + 2} peak={0.22} />
        {/* «EL PRIMERO NUEVO EN 13 AÑOS» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1112, display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative" }}>
            <Starburst at={fTre + 4} r={300} color={BRASS_L} />
            <Pill at={fPri} size={42} border={BRASS_L} glow={BRASS}>
              <span style={{ color: frame >= fNue ? "#fff" : "rgba(255,255,255,0.6)" }}>EL PRIMERO NUEVO EN</span>
              <span style={{ fontFamily: FONT_HEAD, fontSize: 64, lineHeight: 1, color: C.ink, background: BRASS_GRAD, borderRadius: 12, padding: "0 14px 2px", minWidth: 150, textAlign: "center", opacity: frame >= fTre - 8 ? 1 : 0 }}>
                {years} AÑOS
              </span>
            </Pill>
          </div>
        </div>
        <Sparks at={fTre + 4} x={760} y={1150} n={20} seed="bst" speed={20} colors={["#FFFFFF", BRASS_L, PINK_L]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="10 DIC 2026" />
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro rosa sobre el cine desenfocado)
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
        <UhdPhoto dir={IMG} name="cine" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={PINK} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#14040e" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#2a0b1c" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={PINK} strokeWidth="34" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${PINK})` }} />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          {[5, 4, 3, 2, 1].map((k) => (
            <line key={k} x1="280" y1="280" x2="280" y2="112" stroke={PINK_L} strokeWidth="10" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
          ))}
          <line x1="280" y1="280" x2="280" y2="110" stroke={BRASS} strokeWidth="10" strokeLinecap="round" transform={`rotate(${ang} 280 280)`} />
          <circle cx="280" cy="280" r="18" fill={BRASS} />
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
      <CircleMark at={fMenos + 2} w={530} h={248} color={BRASS_L} width={10} style={{ left: 528, top: 1036 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. EL ESTRENO — sello gta-fx «CONFIRMADO · 2K · The Game Awards · 10 dic. 2026»; la claqueta en 3D se cierra en
//    «tráiler» sobre el cine art déco; después «PERO NO SERÁ EL PRÓXIMO EN SALIR»: Memento Mori baja al segundo puesto
// =====================================================================
const Estreno: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("estreno", q, startMs, n);
  const fEst = Math.max(0, w("estreno") - 2);
  const fTga = w("the") - 2;
  const fPri = w("primer") - 2;
  const fTra = w("trailer") - 2;
  const fPer = w("pero") - 2;
  const fPro = w("proximo") - 2;
  const fSal = w("salir") - 2;
  const stampFrom = 2;
  const stampLen = Math.min(76, Math.max(20, fPer - 6));
  const sh = useShake(fTra + 2, 9, 14);
  const shP = useShake(fPro + 2, 9, 14);
  const phaseB = interpolate(frame, [fPer - 4, fPer + 6], [0, 1], { ...clamp, easing: EASE_MOVE });
  const drop = interpolate(frame, [fPro, fPro + 10], [0, 1], { ...clamp, easing: Easing.bezier(0.5, 0, 0.3, 1.3) });
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shP.x}px ${sh.y + shP.y}px`, scale: String(punch(frame, fps, fTra + 2, 0.04) * punch(frame, fps, fPro + 2, 0.03)) }}>
      <UhdPhoto dir={IMG} name="cine" dur={dur} zoom={[1.05, 1.2]} par={[24, -22]} dim={0.5} tint={PINK} />
      <Embers n={16} seed="bse" size={0.55} opacity={0.45} speed={0.5} palette={PINKS} />
      <AiImageNote top={192} />
      <Bar active={1} />
      {/* FASE A: la claqueta (tráiler) */}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - phaseB, translate: `0 ${-60 * phaseB}px` }}>
        <Stage3D top={236} height={380} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={PINK_XL}>
          <Hero3D at={fEst - 4} spin={0} sway={0.4} float={0.05} turn={-1.2} scale={1.45}>
            <Clapper3D at={fEst - 4} clap={fTra} accent={PINK} />
          </Hero3D>
        </Stage3D>
        <div style={{ position: "absolute", left: 0, right: 0, top: 600 }}>
          <Pill at={fTga} size={40} border={BRASS_L} glow={BRASS}>
            EN <span style={{ color: BRASS_L }}>THE GAME AWARDS</span>
          </Pill>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 690, display: "flex", justifyContent: "center", opacity: frame >= fPri ? 1 : 0 }}>
          <Slam at={fPri} from={2.4} dur={5} rotate={-4}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 92, lineHeight: 1.12, color: "#fff", background: PINK_GRAD, padding: "0 34px 4px", borderRadius: 18, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${PINK}99`, whiteSpace: "nowrap" }}>
              PRIMER <span style={{ color: frame >= fTra ? PINK_XL : "#fff" }}>TRÁILER</span>
            </div>
          </Slam>
        </div>
      </div>
      <Shockwave at={fTra + 2} x={540} y={426} color={PINK_L} max={420} />
      <Sparks at={fTra + 2} x={540} y={426} n={24} seed="bsc" speed={24} colors={["#FFFFFF", PINK_L, BRASS_L]} />
      {/* sello gta-fx traducido: «CONFIRMADO · Fuente: 2K · The Game Awards · Gala 10 dic. 2026» */}
      <GtaFx name="vj12-sello" from={stampFrom} durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))} style={{ scale: "0.7", transformOrigin: "66px 1413px", translate: "0 -118px" }} />
      {/* FASE B: «pero no será el próximo en salir» — la cola de lanzamientos */}
      <div style={{ position: "absolute", inset: 0, opacity: phaseB }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 268, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, letterSpacing: "0.16em", color: BRASS_L }}>PRÓXIMO EN SALIR</div>
        {[0, 1].map((slot) => (
          <div key={slot} style={{ position: "absolute", left: 110, right: 110, top: 340 + slot * 250, height: 210, borderRadius: 26, ...decoCard(slot === 0 ? BRASS_L : "rgba(255,255,255,0.35)") }}>
            <div style={{ position: "absolute", left: 28, top: 36, fontFamily: FONT_HEAD, fontSize: 120, lineHeight: 1, color: slot === 0 ? BRASS_L : "rgba(255,255,255,0.5)" }}>{slot + 1}º</div>
          </div>
        ))}
        {/* la tarjeta de Memento Mori baja del 1º al 2º puesto */}
        <div style={{ position: "absolute", left: 300, right: 140, top: 368 + 250 * drop, height: 154, borderRadius: 18, background: PINK_GRAD, boxShadow: `0 8px 0 ${C.ink}, 0 0 40px ${PINK}99`, display: "flex", alignItems: "center", justifyContent: "center", rotate: `${-2 + 4 * drop}deg` }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 76, color: "#fff", whiteSpace: "nowrap" }}>MEMENTO MORI</div>
        </div>
        {/* el hueco del 1º queda para la sorpresa (siguiente escena) */}
        <div style={{ position: "absolute", left: 300, right: 140, top: 368, height: 154, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: 120, color: BRASS_L, opacity: drop, scale: String(0.6 + 0.4 * drop) }}>?</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 880, display: "flex", justifyContent: "center", opacity: frame >= fPro - 2 ? 1 : 0 }}>
          <Slam at={fPro - 2} from={2.5} dur={5} rotate={6}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 72, lineHeight: 1.12, color: C.ink, background: BRASS_GRAD, padding: "0 30px 4px", borderRadius: 14, rotate: "3deg", border: `6px solid ${C.ink}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${BRASS}aa`, whiteSpace: "nowrap" }}>
              NO SERÁ EL PRÓXIMO <span style={{ opacity: frame >= fSal ? 1 : 0.3 }}>EN SALIR</span>
            </div>
          </Slam>
        </div>
      </div>
      <Shockwave at={fPro + 2} x={540} y={620} color={BRASS_L} max={380} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — misión gta-fx «Lo útil · Remake de BioShock» → «Llega a principios de 2028»; la ciudad bajo el mar en una
//    tarjeta 3D (el remake del primero) y la cola: 1º remake · principios de 2028, 2º Memento Mori · después
// =====================================================================
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("util", q, startMs, n);
  const fUti = Math.max(0, w("util") - 2);
  const fAnt = w("antes") - 2;
  const fRem = w("remake") - 2;
  const fPri = w("primer") - 2;
  const fPrc = w("principios") - 2;
  const f28 = w("2028") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const sh = useShake(f28 + 2, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, f28 + 2, 0.03)) }}>
      <UhdPhoto dir={IMG} name="faro" dur={dur} zoom={[1.12, 1.26]} par={[-24, 24]} dim={0.55} tint={TEAL} />
      <Embers n={14} seed="bsu" size={0.55} opacity={0.45} speed={0.5} palette={BUBBLES} />
      <AiImageNote top={192} />
      <Bar active={2} />
      {/* etiqueta «LO ÚTIL» (consejo de TikTok: detalles útiles) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* misión gta-fx traducida: «Lo útil · Remake de BioShock» → «Llega a principios de 2028» */}
      <GtaFx name="vj12-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* la ciudad del primer BioShock en una tarjeta 3D: el remake */}
      <Stage3D top={640} height={360} fov={30} camera={[0, 0, 10]} fade={0} accent={TEAL} light={TEAL_L}>
        {frame >= fRem - 4 ? (
          <Hero3D at={fRem - 4} spin={0} sway={0.45} float={0.05} turn={-1.4}>
            <PhotoCard3D dir={IMG} name="ciudad" width={2.7} accent={BRASS_L} />
          </Hero3D>
        ) : null}
      </Stage3D>
      {/* la cola de lanzamientos */}
      {[
        { at: fAnt, n: "1º", t: "REMAKE", s: "PRINCIPIOS DE 2028", c: BRASS_L, on: f28, x: 70 },
        { at: fAnt + 6, n: "2º", t: "MEMENTO MORI", s: "DESPUÉS", c: PINK_L, on: 1e9, x: 560 },
      ].map((b, i) => (
        <div key={b.n} style={{ position: "absolute", left: b.x, top: 1040, width: 450, height: 150, borderRadius: 22, ...decoCard(b.c), opacity: frame >= b.at ? 1 : 0, scale: String(popSpring(frame, fps, b.at)), display: "flex", alignItems: "center", gap: 14, padding: "0 18px" }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 84, lineHeight: 1, color: b.c }}>{b.n}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: i === 0 ? 54 : 46, lineHeight: 1.05, color: "#fff", whiteSpace: "nowrap", opacity: i === 1 || frame >= fRem ? 1 : 0.25 }}>{b.t}</div>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: i === 0 ? 26 : 28, color: frame >= b.on ? C.ink : b.c, background: frame >= b.on ? BRASS_GRAD : "transparent", borderRadius: 8, padding: "2px 8px", alignSelf: "flex-start", whiteSpace: "nowrap", opacity: i === 1 || frame >= fPrc ? 1 : 0.25 }}>
              {b.s}
            </div>
          </div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 28, letterSpacing: "0.08em", color: TEAL_L, opacity: frame >= fPri ? 0.95 : 0 }}>
        REMAKE DEL PRIMER BIOSHOCK (2007)
      </div>
      <Shockwave at={f28 + 2} x={295} y={1115} color={BRASS_L} max={300} width={14} />
      <Sparks at={f28 + 2} x={295} y={1115} n={20} seed="bs8" speed={20} colors={["#FFFFFF", BRASS_L, PINK_L]} />
      {/* degradado inferior: deja leer los subtítulos sobre la foto */}
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(3,8,14,0) 66%, rgba(3,8,14,0.7) 75%, rgba(3,8,14,0.85) 100%)" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — «el remake es buena idea» (✓) «pero a Memento Mori aún le queda mucho» (reloj de arena)
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("opinion", q, startMs, n);
  const fRem = Math.max(0, w("remake") - 2);
  const fBue = w("buena") - 2;
  const fPer = w("pero") - 2;
  const fMem = w("memento") - 2;
  const fQue = w("queda") - 2;
  const fMuc = w("mucho") - 2;
  const sh = useShake(fBue + 2, 8, 12);
  const shM = useShake(fMuc + 2, 8, 12);
  const sand = lerp(frame, fMem, dur, 0, 1);
  // el reloj de arena NO se gira (la arena seguiría arriba: «aún le queda mucho»): solo tiembla al decir «queda»
  const wob = frame >= fQue ? 12 * Math.sin((frame - fQue) / 2) * Math.exp(-(frame - fQue) / 12) : 0;
  const flip = wob / 180;
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shM.x}px ${sh.y + shM.y}px`, scale: String(punch(frame, fps, fBue + 2, 0.03) * punch(frame, fps, fMuc + 2, 0.03)) }}>
      <AbsoluteFill style={{ filter: "blur(3px)", scale: "1.05" }}>
        <UhdPhoto dir={IMG} name="ciudad" dur={dur} zoom={[1.15, 1.28]} par={[0, 0]} dim={0.6} tint={PINK} />
      </AbsoluteFill>
      <Embers n={14} seed="bso" size={0.5} opacity={0.4} speed={0.5} palette={BUBBLES} />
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
      {/* dos tarjetas art déco */}
      {[
        { at: fRem, x: 70, c: BRASS_L, t: "REMAKE", s: "BUENA IDEA", sAt: fBue },
        { at: fPer, x: 560, c: PINK_L, t: "MEMENTO MORI", s: "AÚN LE QUEDA MUCHO", sAt: fQue },
      ].map((b, i) => (
        <div key={b.t} style={{ position: "absolute", left: b.x, top: 400, width: 450, height: 560, borderRadius: 30, ...decoCard(b.c), opacity: frame >= b.at ? 1 : 0, scale: String(popSpring(frame, fps, b.at)) }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 30, textAlign: "center", fontFamily: FONT_HEAD, fontSize: i === 0 ? 84 : 66, lineHeight: 1.05, color: b.c, whiteSpace: "nowrap" }}>{b.t}</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center" }}>
            {i === 0 ? (
              <span style={{ scale: String(frame >= fBue ? popSpring(frame, fps, fBue) : 0.6), opacity: frame >= fBue ? 1 : 0.3 }}>
                <CheckBig size={210} on={interpolate(frame, [fBue, fBue + 8], [0, 1], clamp)} />
              </span>
            ) : (
              <HourGlass size={170} t={sand} flip={flip} />
            )}
          </div>
          <div style={{ position: "absolute", left: 16, right: 16, bottom: 34, display: "flex", justifyContent: "center", opacity: frame >= b.sAt ? 1 : 0, scale: String(popSpring(frame, fps, b.sAt)) }}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: i === 0 ? 58 : 44, lineHeight: 1.1, color: i === 0 ? "#fff" : C.ink, background: i === 0 ? YES : BRASS_GRAD, borderRadius: 14, padding: "2px 18px 4px", whiteSpace: "nowrap", boxShadow: `0 6px 0 ${C.ink}` }}>{b.s}</div>
          </div>
        </div>
      ))}
      <Shockwave at={fBue + 2} x={295} y={680} color="#9BE7A9" max={340} />
      <Sparks at={fBue + 2} x={295} y={680} n={22} seed="bsb" speed={22} colors={["#FFFFFF", "#9BE7A9", BRASS_L]} />
      <Shockwave at={fMuc + 2} x={785} y={680} color={PINK_L} max={340} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿Jugarás el remake mientras esperas al nuevo? logo de 2K y la ciudad en 3D + toque en SÍ y en NO
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fEsp = w("esperas") - 2;
  const fNue = w("nuevo") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const tapA = fNue + 2; // toca el SÍ
  const tapB = tapA + 10; // y el NO (antes de que entre «TE LEO EN COMENTARIOS»): no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fNue - 6, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fNue - 6, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  const line2 = Math.max(2, fEsp - 6);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="ciudad" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.56} tint={TEAL} />
      <Embers n={18} seed="bsz" size={0.55} opacity={0.45} speed={0.7} palette={BUBBLES} />
      <AiImageNote top={192} />
      <Bar active={4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center" }}>
        <MaskLine delay={0} size={86} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22 }}>
          ¿Jugarás el remake
        </MaskLine>
        <MaskLine delay={line2} size={80} color={PINK_L} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22, opacity: frame > line2 ? 1 : 0 }}>
          mientras esperas al nuevo?
        </MaskLine>
      </div>
      {/* logo real de 2K en 3D y la ciudad del remake en una tarjeta 3D */}
      <Stage3D top={450} height={440} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={PINK_XL}>
        <Hero3D at={-6} spin={0} sway={0.5} float={0.06} turn={-1.4} flips={[fNue]} position={[-1.85, 0, 0]}>
          <Logo3D slug="2k" size={3.3} />
        </Hero3D>
        <Hero3D at={-2} spin={0} sway={0.4} float={0.06} turn={-1.6} position={[1.9, 0, 0]}>
          <PhotoCard3D dir={IMG} name="ciudad" width={2.3} accent={BRASS_L} />
        </Hero3D>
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
      {frame >= fNue - 6 && frame < tapB + 16 ? <Tap x={tx} y={ty} down={(frame >= tapA - 2 && frame < tapA + 4) || (frame >= tapB - 2 && frame < tapB + 4)} opacity={interpolate(frame, [tapB + 8, tapB + 16], [1, 0], clamp)} /> : null}
      {/* burbujas que suben: detrás de la etiqueta */}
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
        Fuentes: 2K en The Game Awards (10 dic. 2026), recogido por VGC, GameSpot, Game Informer y ScreenRant
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#03101a" }}>
    <UhdPhoto dir={IMG} name="ciudad" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.38} tint={TEAL} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 22 }}>
        <MetalText text="BIOSHOCK" size={170} top="#FFFFFF" mid={BRASS_L} bot={BRASS} shineAt={-100} glow={PINK} />
      </div>
    </div>
    <Stage3D left={40} top={560} width={1000} height={460} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={PINK_XL}>
      <Hero3D at={-60} spin={0} float={0} position={[-2.0, 0, 0.3]} rotation={[0.05, 0.38, 0]}>
        <Logo3D slug="2k" size={2.8} />
      </Hero3D>
      <Hero3D at={-60} spin={0} float={0} position={[1.9, -0.05, 0]} rotation={[0.08, -0.42, 0.04]}>
        <PhotoCard3D dir={IMG} name="ciudad" width={2.0} accent={BRASS_L} />
      </Hero3D>
      <Glow3D color={PINK} size={6} position={[0, 0, -1]} opacity={0.5} />
    </Stage3D>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 140, lineHeight: 1.1, color: "#fff", background: PINK_GRAD, padding: "0 48px 6px", borderRadius: 24, rotate: "-3deg", boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${PINK}aa`, whiteSpace: "nowrap" }}>MEMENTO MORI</div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 68, lineHeight: 1.12, color: C.ink, background: BRASS_GRAD, padding: "0 34px 4px", borderRadius: 16, rotate: "2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${BRASS}aa`, whiteSpace: "nowrap" }}>
        EL PRIMERO EN 13 AÑOS
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 58, lineHeight: 1.12, color: "#fff", background: "rgba(14,4,20,0.88)", border: `4px solid ${PINK_L}`, padding: "0 30px 4px", borderRadius: 16, rotate: "-1deg", boxShadow: `0 0 40px ${PINK}88`, whiteSpace: "nowrap" }}>
        Y ANTES, <span style={{ color: PINK_L }}>REMAKE EN 2028</span>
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
  { key: "lema", firstSeg: "lema", C: Lema, Enter: irisIn, overlap: TEAR, sfx: null },
  { key: "estreno", firstSeg: "estreno", C: Estreno, Enter: irisOut, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: irisIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: irisOut, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: irisIn, overlap: TEAR, sfx: null },
];

const CUT_SFX: Record<string, string> = { lema: TRANS_SFX.iris, estreno: TRANS_SFX.iris, util: TRANS_SFX.iris, opinion: TRANS_SFX.iris, cierre: TRANS_SFX.iris };

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const cTap = at("cierre", "nuevo"); // = tapA de la escena (fNue + 2)
  return (
    <>
      {/* gancho: iris + golpe, el logo de 2K, «Memento Mori» y el contador de 13 años */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.iris} volume={0.42} />
      <Sfx at={Math.max(1, at("hook", "2k"))} src="pop" volume={0.3} />
      <Sfx at={at("hook", "bioshock") - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("hook", "memento") - 6} src="riser" volume={0.2} />
      <Sfx at={at("hook", "memento")} src="impact" volume={0.42} />
      <Sfx at={at("hook", "primer") - 2} src="blip" volume={0.26} />
      <Sfx at={at("hook", "13") - 8} src="tick" volume={0.26} />
      <Sfx at={at("hook", "13") + 2} src="shimmer" volume={0.3} />
      {/* corte «iris» (obturador) en cada cambio de escena */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("estreno") + 14} src="stamp" volume={0.4} />
      <Sfx at={at("estreno", "the") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("estreno", "trailer")} src="impact" volume={0.4} />
      <Sfx at={at("estreno", "pero") - 2} src="whoosh_down" volume={0.3} />
      <Sfx at={at("estreno", "proximo")} src="stamp" volume={0.4} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "antes") - 2} src="blip" volume={0.28} />
      <Sfx at={at("util", "remake") - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("util", "2028")} src="ding" volume={0.32} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "buena")} src="ding" volume={0.3} />
      <Sfx at={at("opinion", "pero") - 2} src="whoosh_down" volume={0.28} />
      <Sfx at={at("opinion", "queda") - 2} src="tick" volume={0.3} />
      <Sfx at={at("opinion", "mucho") + 2} src="impact" volume={0.36} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 10} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
