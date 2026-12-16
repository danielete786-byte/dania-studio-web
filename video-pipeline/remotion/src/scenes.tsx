/**
 * HISTORIA: «Steam ya tiene listo tu resumen de 2026 y el jueves empiezan sus rebajas de invierno» (videojuegos · 16 dic 2026).
 * - Steam Replay 2026 (Valve) está abierto desde el 15 dic. 2026: tus juegos más jugados, tus logros y, como novedad, los
 *   conjuntos de logros completados (Dexerto, Beebom, The Outer Haven; 15-16 dic. 2026).
 * - Rebajas de invierno de Steam: del 17 dic. 2026 al 4 ene. 2027, desde las 10:00 hora del Pacífico = 19:00 hora peninsular
 *   (calendario oficial de Steamworks; GamesRadar y PC Gamer).
 * - Detalle útil: empiezan el jueves 17 a las 19:00, hora de España, y duran hasta el 4 de enero.
 * - Opinión del canal, dicha como opinión: «es el momento de vaciar tu lista de deseados, pero ponte un límite antes».
 *
 * Estilo v2 tematizado (rebajas: cortes «bars» con barras que suben y bajan, en rosa del canal y azul Steam) y «publicación
 * útil»: fotos UHD generadas con IA en local (./img.sh: escritorio gamer de noche, calle nevada con neones y regalos; parallax
 * 2.5D, photo.tsx) con nieve que cae; modelos 3D (models3d.tsx): logo real de Steam en 3D (gancho, cierre y miniatura),
 * barras 3D de «tu año» que suben (gancho) y precios que bajan (lo útil), trofeo 3D de los logros y monedas 3D del límite de
 * gasto; tarjeta del resumen con juegos, logros y conjuntos completados, calendario «JUEVES 17 · 19:00 → 4 ENE», lista de
 * deseados que se vacía y barra de presupuesto con su límite, tarjeta «MI OPINIÓN», toque en SÍ y en NO y dos efectos
 * gta-fx en español (sello «Ya disponible · CONFIRMADO · Fuente: Steam · 15 dic. 2026 · Ya puedes ver tu Steam Replay 2026» y
 * misión «Nueva misión · Rebajas de invierno → Jueves 17 · 19:00 hora de España»).
 * Logo real: node src/tools/logos.mjs steam.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Bars3D, Coins3D, Glow3D, Hero3D, Logo3D, Stage3D, Trophy3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { ArrowMark, CircleMark, makeEnter, PixelBurst, TargetMark, TRANS_SFX } from "./transitions";

const IMG = "2026-12-16-videojuegos"; // fotos de ./img.sh stories/2026-12-16-videojuegos (prompts en script.json → "imagenes")

const DATE = "16 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="VIDEOJUEGOS" date={DATE} />;
const PINK = "#FF2E88";
const PINK_L = "#FF8FC2";
const STEAM_B = "#66C0F4"; // azul Steam
const STEAM_BL = "#C7D5E0";
const STEAM_D = "#1B2838";
const GOLD = "#FFD23F";
const GOLD_L = "#FFE99A";
const YES = "#2ECC71";
const YES_L = "#9BE7A9";
const NO = "#FF4D4D";
const NO_L = "#FF9C9C";
const STEAM_GRAD = `linear-gradient(90deg, ${STEAM_D} 0%, #2A475E 100%)`;
const SALE_GRAD = `linear-gradient(90deg, ${PINK} 0%, #FF5FA8 100%)`;

// transiciones del tema: barras («bars») en rosa con luz azul Steam: suben y bajan como los precios
const Open = makeEnter("bars", 1, PINK, STEAM_B, -3);
const barsUp = makeEnter("bars", 1, PINK, STEAM_B);
const barsDown = makeEnter("bars", -1, PINK, STEAM_B);

/** Nieve que cae (determinista). */
const Snow: React.FC<{ n?: number; seed: string; opacity?: number; speed?: number }> = ({ n = 60, seed, opacity = 0.75, speed = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: n }, (_, i) => {
        const r = random(`${seed}-r-${i}`);
        const size = 4 + r * 9;
        const v = (1.6 + random(`${seed}-v-${i}`) * 2.4) * speed * (0.6 + r * 0.6);
        const y = ((random(`${seed}-y-${i}`) * 2100 + frame * v) % 2100) - 90;
        const x = random(`${seed}-x-${i}`) * 1080 + Math.sin(frame / 22 + i) * 18;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: size, background: "#fff", opacity: opacity * (0.45 + r * 0.55), filter: `blur(${r < 0.3 ? 2 : 0.6}px)` }} />;
      })}
    </AbsoluteFill>
  );
};

const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(12,18,34,0.9)",
  border = STEAM_B,
  size = 40,
  glow = STEAM_B,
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

const PinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={14} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} />
    <circle cx={16.5} cy={10.5} r={3} fill="#fff" opacity={0.8} />
    <path d="M 20 24 L 20 38" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

/** Copo de nieve. */
const Flake: React.FC<{ size: number; color?: string }> = ({ size, color = "#FFFFFF" }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ flex: "none", filter: `drop-shadow(0 0 10px ${STEAM_B})` }}>
    {[0, 60, 120].map((a) => (
      <g key={a} transform={`rotate(${a})`} stroke={color} strokeWidth={8} strokeLinecap="round">
        <line x1={0} y1={-44} x2={0} y2={44} />
        <line x1={0} y1={-30} x2={-12} y2={-42} />
        <line x1={0} y1={-30} x2={12} y2={-42} />
        <line x1={0} y1={30} x2={-12} y2={42} />
        <line x1={0} y1={30} x2={12} y2={42} />
      </g>
    ))}
  </svg>
);

// cursor de toque (círculo blanco)
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <div style={{ position: "absolute", left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: 38, background: "rgba(255,255,255,0.28)", border: "6px solid #fff", boxShadow: `0 0 0 4px ${C.ink}`, scale: String(down ? 0.8 : 1), opacity }} />
);

const card = (c: string): React.CSSProperties => ({
  background: "linear-gradient(180deg, rgba(23,32,52,0.95), rgba(14,20,36,0.95))",
  border: `4px solid ${c}`,
  boxShadow: `0 10px 0 ${C.ink}, 0 0 40px ${c}55`,
});

// =====================================================================
// 1. GANCHO — se abre con las barras rosas: «STEAM» metálico cae sobre el escritorio nevado, el logo real de Steam en 3D da
//    una vuelta y las barras 3D de «tu año» suben en «resumen» con «TU RESUMEN 2026»; «JUEVES» y «REBAJAS DE INVIERNO»
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const fRes = w("resumen") - 2;
  const fAno = w("2026") - 2;
  const fJue = w("jueves") - 2;
  const fReb = w("rebajas") - 2;
  const fInv = w("invierno") - 2;
  const shA = useShake(fRes + 2, 9, 14);
  const shB = useShake(fReb + 2, 8, 12);
  const z = punch(frame, fps, fRes + 2, 0.04) * punch(frame, fps, fReb + 2, 0.035);
  const STAGE_TOP = 400;
  return (
    <AbsoluteFill style={{ background: "#070B16" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="escritorio" dur={dur} zoom={[1.08, 1.22]} par={[-30, 28]} dim={0.5} tint={STEAM_B} />
          <Snow n={55} seed="vjh" opacity={frame >= fReb ? 0.85 : 0.5} speed={frame >= fReb ? 1.4 : 1} />
          <Glint at={fRes + 2} color={STEAM_B} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* «STEAM» cae desde el primer fotograma */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 196, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.8} dur={8}>
            <MetalText text="STEAM" size={200} top="#FFFFFF" mid={STEAM_BL} bot={STEAM_B} shineAt={fRes + 4} glow={STEAM_B} />
          </Slam>
        </div>
        {/* logo real de Steam en 3D (vuelta en «resumen») + barras 3D de «tu año» que suben */}
        <Stage3D top={STAGE_TOP} height={440} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={STEAM_B}>
          <Hero3D at={-4} spin={0} sway={0.4} float={0.05} turn={-1.6} flips={[fRes + 2]} position={[-2.1, 0.15, 0]}>
            <Logo3D slug="steam" size={2.7} />
          </Hero3D>
          {frame >= fRes - 4 ? (
            <Hero3D at={fRes - 4} spin={0} sway={0.25} float={0.04} turn={-0.5} position={[2.3, -1.05, 0]} rotation={[0.18, -0.35, 0]} scale={0.62}>
              <Bars3D values={[0.42, 0.62, 0.5, 0.82, 0.68, 1]} at={fRes - 2} stagger={3} colors={[STEAM_B, PINK, STEAM_B, PINK, STEAM_B, GOLD]} maxH={3.2} arrow="up" />
            </Hero3D>
          ) : null}
          <Glow3D color={frame >= fReb ? PINK : STEAM_B} size={7} position={[0, 0, -1.2]} opacity={0.45} />
        </Stage3D>
        <Shockwave at={fRes + 2} x={360} y={STAGE_TOP + 220} color={STEAM_B} max={360} width={16} />
        {/* «TU RESUMEN 2026» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 862, display: "flex", justifyContent: "center", opacity: frame >= fRes ? 1 : 0 }}>
          <div style={{ position: "relative" }}>
            <Starburst at={fRes + 2} r={290} color={STEAM_B} />
            <Slam at={fRes} from={2.6} dur={5} rotate={-5}>
              <div style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: FONT_HEAD, fontSize: 88, lineHeight: 1.12, color: "#fff", background: STEAM_GRAD, border: `5px solid ${STEAM_B}`, padding: "0 34px 6px", borderRadius: 22, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${STEAM_B}88`, whiteSpace: "nowrap" }}>
                TU RESUMEN
                <span style={{ color: C.ink, background: STEAM_B, padding: "0 16px", borderRadius: 12, opacity: frame >= fAno ? 1 : 0.15, scale: String(frame >= fAno ? popSpring(frame, fps, fAno) : 1) }}>2026</span>
              </div>
            </Slam>
          </div>
        </div>
        <WhiteFlash at={fRes + 2} peak={0.2} />
        <Sparks at={fRes + 2} x={540} y={920} n={26} seed="vjs" speed={22} colors={["#FFFFFF", STEAM_B, PINK_L]} />
        {/* «JUEVES» → «REBAJAS DE INVIERNO» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1068, display: "flex", justifyContent: "center", alignItems: "center", gap: 18 }}>
          <Pill at={fJue} size={42} border={GOLD} glow={GOLD}>
            <span style={{ color: GOLD }}>📅</span> JUEVES
          </Pill>
          <div style={{ opacity: frame >= fReb ? 1 : 0 }}>
            <Slam at={fReb} from={2.3} dur={5} rotate={4}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 58, lineHeight: 1.15, color: "#fff", background: SALE_GRAD, padding: "0 24px 4px 16px", borderRadius: 16, rotate: "-2deg", border: `5px solid ${C.ink}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${PINK}aa`, whiteSpace: "nowrap" }}>
                <Flake size={50} />
                REBAJAS
                <span style={{ opacity: frame >= fInv ? 1 : 0 }}>DE INVIERNO</span>
              </div>
            </Slam>
          </div>
        </div>
        <ArrowMark at={fReb + 4} size={120} dir="down" color={PINK} light={PINK_L} style={{ left: 920, top: 1150 }} />
        <PixelBurst at={fReb + 2} x={700} y={1110} seed="vjp" n={22} colors={["#FFFFFF", PINK_L, STEAM_B]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="15 DIC 2026" />
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro rosa sobre el escritorio desenfocado)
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
        <UhdPhoto dir={IMG} name="escritorio" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={PINK} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#0b1020" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#1c2440" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={PINK} strokeWidth="34" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${PINK})` }} />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          {[5, 4, 3, 2, 1].map((k) => (
            <line key={k} x1="280" y1="280" x2="280" y2="112" stroke={STEAM_B} strokeWidth="10" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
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
          <div style={{ marginTop: 12, fontFamily: FONT_HEAD, fontSize: 118, color: "#fff", background: PINK, padding: "0 30px 10px", rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 60px ${PINK}` }}>MENOS DE 1 MINUTO</div>
        </Slam>
      </div>
      <CircleMark at={fMenos + 2} w={530} h={248} color={GOLD} width={10} style={{ left: 528, top: 1036 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. TU RESUMEN — sello gta-fx «CONFIRMADO · Steam · 15 dic. 2026»; tarjeta del Steam Replay 2026: juegos más jugados,
//    logros (trofeo 3D) y, como novedad, los conjuntos de logros completados
// =====================================================================
const Replay: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("replay", q, startMs, n);
  const fJug = w("juegos") - 2;
  const fLog = w("logros") - 2;
  const fNov = w("novedad") - 2;
  const fCon = w("conjuntos") - 2;
  const fCom = w("completaste") - 2;
  const stampFrom = 2;
  const stampLen = Math.min(76, Math.max(50, fNov - 4 - stampFrom));
  const sh = useShake(fCon + 2, 9, 12);
  const BARS = [1, 0.78, 0.6, 0.45, 0.32];
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fCon + 2, 0.03)) }}>
      <UhdPhoto dir={IMG} name="escritorio" dur={dur} zoom={[1.14, 1.26]} par={[-24, 24]} dim={0.6} tint={STEAM_B} />
      <Snow n={30} seed="vjr" opacity={0.45} speed={0.8} />
      <AiImageNote top={192} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_HEAD, fontSize: 58, color: "#fff", background: STEAM_GRAD, border: `4px solid ${STEAM_B}`, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px ${STEAM_B}88` }}>
          <BrandLogo slug="steam" size={56} color="#FFFFFF" />
          STEAM REPLAY 2026
        </div>
      </div>
      {/* la tarjeta del resumen */}
      <div style={{ position: "absolute", left: 50, right: 50, top: 340, height: 420, borderRadius: 28, ...card(STEAM_B), padding: "22px 28px", display: "flex", flexDirection: "column", gap: 16, opacity: frame >= 2 ? 1 : 0, scale: String(popSpring(frame, fps, 2)) }}>
        {/* juegos más jugados: barras sin nombres */}
        <div style={{ display: "flex", alignItems: "center", gap: 22, height: 110, opacity: frame >= fJug ? 1 : 0.18 }}>
          <div style={{ fontSize: 60, width: 74, textAlign: "center" }}>🎮</div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 42, lineHeight: 1, color: "#fff" }}>TUS JUEGOS MÁS JUGADOS</div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 50 }}>
              {BARS.map((b, i) => (
                <div key={i} style={{ width: 70, height: 50 * b * interpolate(frame, [fJug + i * 2, fJug + i * 2 + 10], [0, 1], { ...clamp, easing: EASE_MOVE }), borderRadius: 6, background: i === 0 ? PINK : STEAM_B, boxShadow: i === 0 ? `0 0 18px ${PINK}` : undefined }} />
              ))}
            </div>
          </div>
        </div>
        {/* logros */}
        <div style={{ display: "flex", alignItems: "center", gap: 22, height: 100, opacity: frame >= fLog ? 1 : 0.18 }}>
          <div style={{ fontSize: 58, width: 74, textAlign: "center" }}>🏆</div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 42, lineHeight: 1, color: "#fff" }}>TUS LOGROS</div>
            <div style={{ display: "flex", gap: 12 }}>
              {Array.from({ length: 7 }, (_, i) => (
                <div key={i} style={{ width: 40, height: 40, borderRadius: 10, background: i % 3 === 0 ? GOLD : i % 3 === 1 ? STEAM_B : PINK_L, border: `3px solid ${C.ink}`, scale: String(frame >= fLog + i * 2 ? popSpring(frame, fps, fLog + i * 2) : 0) }} />
              ))}
            </div>
          </div>
        </div>
        {/* novedad: conjuntos de logros completados */}
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 22, height: 118, borderRadius: 18, padding: "0 14px", background: frame >= fNov ? `linear-gradient(90deg, ${GOLD}38, ${GOLD}10)` : "transparent", border: `4px solid ${frame >= fNov ? GOLD : "transparent"}`, boxShadow: frame >= fCon ? `0 0 40px ${GOLD}88` : undefined, opacity: frame >= fNov ? 1 : 0.18 }}>
          <div style={{ fontSize: 58, width: 60, textAlign: "center" }}>✨</div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 24, letterSpacing: "0.14em", color: GOLD }}>NOVEDAD 2026</div>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 40, lineHeight: 1.05, color: "#fff" }}>CONJUNTOS DE LOGROS</div>
          </div>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 36, color: C.ink, background: `linear-gradient(180deg, #FFFFFF, ${YES_L})`, padding: "4px 14px", borderRadius: 10, rotate: "-6deg", opacity: frame >= fCom ? 1 : 0, scale: String(frame >= fCom ? popSpring(frame, fps, fCom) : 0), whiteSpace: "nowrap" }}>✓ COMPLETOS</div>
        </div>
      </div>
      <TargetMark at={fCom} size={230} color={GOLD} light={GOLD_L} style={{ left: 773, top: 548 }} />
      <Sparks at={fCon + 2} x={560} y={690} n={22} seed="vjc" speed={20} colors={["#FFFFFF", GOLD_L, STEAM_B]} />
      {/* trofeo 3D de los logros (a la derecha, sin tapar el sello) */}
      <Stage3D left={640} top={790} width={420} height={400} fov={30} camera={[0, 0, 10]} fade={0} accent={GOLD} light={STEAM_B}>
        {frame >= fLog - 4 ? (
          <Hero3D at={fLog - 4} spin={0.02} sway={0.3} float={0.06} turn={-1.2} flips={[fCon + 2]} scale={1.15}>
            <Trophy3D at={fLog - 4} accent={GOLD} />
          </Hero3D>
        ) : null}
        <Glow3D color={GOLD} size={5} position={[0, 0, -1.2]} opacity={frame >= fLog ? 0.45 : 0} />
      </Stage3D>
      {/* sello gta-fx traducido: «Ya disponible · CONFIRMADO · Fuente: Steam · 15 dic. 2026 · Ya puedes ver tu Steam Replay 2026» */}
      <GtaFx name="vj16-sello" from={stampFrom} durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))} style={{ scale: "0.7", transformOrigin: "66px 1413px", translate: "0 -118px" }} />
      {/* cuando se va el sello: «¡NOVEDAD!» a la izquierda (lo que dice la voz: «como novedad») */}
      <div style={{ position: "absolute", left: 70, top: 930, opacity: frame >= fNov ? 1 : 0 }}>
        <Slam at={fNov} from={2.3} dur={5} rotate={-4}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 84, lineHeight: 1.1, color: C.ink, background: `linear-gradient(180deg, #FFF6C9, ${GOLD})`, padding: "4px 30px 8px 22px", borderRadius: 18, rotate: "-3deg", border: `6px solid ${C.ink}`, boxShadow: `0 12px 0 ${C.ink}, 0 0 50px ${GOLD}aa`, whiteSpace: "nowrap" }}>
            <span style={{ fontSize: 70 }}>✨</span>¡NOVEDAD!
          </div>
        </Slam>
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(7,11,22,0) 66%, rgba(7,11,22,0.65) 76%, rgba(7,11,22,0.85) 100%)" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — misión gta-fx «Nueva misión · Rebajas de invierno → Jueves 17 · 19:00 hora de España»; calendario
//    «JUEVES 17 DIC · 19:00» y «HASTA EL 4 DE ENERO»; barras 3D de precios que bajan
// =====================================================================
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("util", q, startMs, n);
  const fUti = Math.max(0, w("util") - 2);
  const fEmp = w("empiezan") - 2;
  const fJue = w("jueves") - 2;
  const fDie = w("17") - 2;
  const fHor = w("19:00") - 2;
  const fEsp = w("espana") - 2;
  const fDur = w("duran") - 2;
  const fCua = w("4") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const fxEnd = fxFrom + fxLen;
  const sh = useShake(fHor + 2, 8, 12);
  const fill = interpolate(frame, [fCua, fCua + 18], [0, 1], { ...clamp, easing: EASE_MOVE });
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fHor + 2, 0.03)) }}>
      <UhdPhoto dir={IMG} name="nieve" dur={dur} zoom={[1.12, 1.26]} par={[-24, 24]} dim={0.55} tint={PINK} />
      <Snow n={50} seed="vju" opacity={0.7} speed={1.1} />
      <AiImageNote top={192} />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* misión gta-fx traducida: «Nueva misión · Rebajas de invierno» → «Jueves 17 · 19:00 hora de España» */}
      <GtaFx name="vj16-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* cuando termina la misión: barras 3D de precios que bajan */}
      <Stage3D top={326} height={444} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={STEAM_B}>
        {frame >= fxEnd - 6 ? (
          <Hero3D at={fxEnd - 6} spin={0} sway={0.3} float={0.04} turn={-0.6} position={[0, -0.25, 0]} rotation={[0.16, -0.3, 0]} scale={0.7}>
            <Bars3D values={[0.95, 0.75, 0.55, 0.38, 0.24]} from={[1, 1, 1, 1, 1]} at={fxEnd - 4} stagger={3} colors={[STEAM_B, STEAM_B, PINK, PINK, PINK]} maxH={3.2} arrow="down" />
          </Hero3D>
        ) : null}
        {frame >= fxEnd - 6 ? <Glow3D color={PINK} size={6} position={[0, 0, -1.2]} opacity={0.45} /> : null}
      </Stage3D>
      {/* jueves 17 · 19:00 */}
      <div style={{ position: "absolute", left: 70, right: 70, top: 790, height: 196, borderRadius: 28, ...card(PINK_L), display: "flex", alignItems: "center", gap: 26, padding: "0 30px", opacity: frame >= fEmp ? 1 : 0, scale: String(popSpring(frame, fps, fEmp)) }}>
        <div style={{ width: 140, height: 150, flex: "none", borderRadius: 18, overflow: "hidden", border: `4px solid ${C.ink}`, boxShadow: `0 6px 0 ${C.ink}` }}>
          <div style={{ height: 44, background: PINK, color: "#fff", fontFamily: FONT_HEAD, fontSize: 32, lineHeight: "44px", textAlign: "center" }}>DIC</div>
          <div style={{ height: 106, background: "#fff", color: C.ink, fontFamily: FONT_HEAD, fontSize: 84, lineHeight: "106px", textAlign: "center", opacity: frame >= fDie ? 1 : 0.15, scale: String(frame >= fDie ? popSpring(frame, fps, fDie) : 1) }}>17</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 2 }}>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 28, letterSpacing: "0.12em", color: PINK_L, opacity: frame >= fJue ? 1 : 0.35 }}>EMPIEZAN EL JUEVES</div>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 116, lineHeight: 1.02, color: "#fff", opacity: frame >= fHor ? 1 : 0.15, scale: String(frame >= fHor ? popSpring(frame, fps, fHor) : 1), transformOrigin: "0 50%", textShadow: frame >= fHor ? `0 0 30px ${PINK}` : undefined }}>19:00</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", fontFamily: FONT_HEAD, fontSize: 46, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, #FFFFFF, ${GOLD_L})`, padding: "10px 18px 8px", borderRadius: 12, rotate: "-3deg", boxShadow: `0 6px 0 ${C.ink}`, marginLeft: 4, marginTop: 26, opacity: frame >= fEsp ? 1 : 0, scale: String(frame >= fEsp ? popSpring(frame, fps, fEsp) : 0), whiteSpace: "nowrap" }}>
          <span>HORA DE</span>
          <span>ESPAÑA</span>
        </div>
      </div>
      <Shockwave at={fHor + 2} x={600} y={890} color={PINK_L} max={360} width={16} />
      {/* hasta el 4 de enero */}
      <div style={{ position: "absolute", left: 70, right: 70, top: 1010, height: 196, borderRadius: 28, ...card(STEAM_B), display: "flex", flexDirection: "column", justifyContent: "center", gap: 18, padding: "0 34px", opacity: frame >= fDur - 2 ? 1 : 0, scale: String(popSpring(frame, fps, fDur - 2)) }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 44, color: STEAM_BL }}>17 DIC</div>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 64, lineHeight: 1, color: "#fff", opacity: frame >= fCua ? 1 : 0.2 }}>HASTA EL 4 DE ENERO</div>
        </div>
        <div style={{ position: "relative", height: 26, borderRadius: 13, background: "#1c2440", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, background: `linear-gradient(90deg, ${PINK}, ${STEAM_B})`, boxShadow: `0 0 18px ${PINK}` }} />
        </div>
      </div>
      <Sparks at={fCua + 2} x={760} y={1100} n={18} seed="vjf" speed={18} colors={["#FFFFFF", STEAM_B, PINK_L]} />
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(7,11,22,0) 66%, rgba(7,11,22,0.55) 78%, rgba(7,11,22,0.8) 100%)" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — «es el momento de vaciar tu lista de deseados, pero ponte un límite antes»: la lista se vacía y la
//    barra de presupuesto se para en el límite, con monedas 3D
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("opinion", q, startMs, n);
  const fMom = w("momento") - 2;
  const fVac = w("vaciar") - 2;
  const fDes = w("deseados") - 2;
  const fPer = w("pero") - 2;
  const fLim = w("limite") - 2;
  const shL = useShake(fLim + 2, 9, 12);
  // el gasto sube con cada juego que compras y se para en la raya del límite
  const budget = interpolate(frame, [fVac, fVac + 18, fPer, fLim + 4], [0.06, 0.6, 0.6, 0.8], { ...clamp, easing: EASE_MOVE });
  return (
    <AbsoluteFill style={{ translate: `${shL.x}px ${shL.y}px`, scale: String(punch(frame, fps, fLim + 2, 0.03)) }}>
      <AbsoluteFill style={{ filter: "blur(3px)", scale: "1.05" }}>
        <UhdPhoto dir={IMG} name="regalos" dur={dur} zoom={[1.15, 1.28]} par={[0, 0]} dim={0.6} tint={PINK} />
      </AbsoluteFill>
      <Snow n={30} seed="vjo" opacity={0.45} speed={0.7} />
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
      {/* lista de deseados que se vacía */}
      <div style={{ position: "absolute", left: 60, width: 600, top: 340, height: 430, borderRadius: 26, ...card(PINK_L), padding: "20px 24px", display: "flex", flexDirection: "column", gap: 14, opacity: frame >= 2 ? 1 : 0, scale: String(popSpring(frame, fps, 2)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 40, color: "#fff" }}>
          <span style={{ color: PINK }}>♥</span> LISTA DE DESEADOS
        </div>
        {/* «vaciar»: los tres primeros se compran (✓); en «límite» el cuarto se queda fuera (✋) */}
        {[0, 1, 2, 3].map((i) => {
          const over = i === 3;
          const tOk = fVac + i * 6;
          const ok = !over && frame >= tOk;
          const cut = over && frame >= fLim;
          const base = i % 2 ? STEAM_B : PINK_L;
          return (
            <div key={i} style={{ position: "relative", display: "flex", alignItems: "center", gap: 16, height: 70, borderRadius: 14, background: ok ? `${YES}33` : "rgba(255,255,255,0.08)", border: `3px solid ${ok ? YES : cut ? NO : `${base}55`}`, padding: "0 14px", opacity: cut ? 0.6 : 1, scale: String(ok ? interpolate(frame, [tOk, tOk + 3, tOk + 8], [1, 1.05, 1], clamp) : 1) }}>
              <div style={{ width: 92, height: 48, borderRadius: 8, background: `linear-gradient(135deg, ${i % 2 ? STEAM_B : PINK}, ${STEAM_D})`, filter: cut ? "grayscale(1)" : undefined }} />
              <div style={{ flex: 1, height: 14, borderRadius: 7, background: "rgba(255,255,255,0.35)" }} />
              {ok ? (
                <div style={{ width: 54, height: 46, borderRadius: 10, background: YES, color: "#fff", fontFamily: FONT_HEAD, fontSize: 36, lineHeight: "46px", textAlign: "center", border: `3px solid ${C.ink}`, scale: String(popSpring(frame, fps, tOk)) }}>✓</div>
              ) : cut ? (
                <div style={{ width: 54, height: 46, borderRadius: 10, background: NO, fontSize: 30, lineHeight: "46px", textAlign: "center", border: `3px solid ${C.ink}`, scale: String(popSpring(frame, fps, fLim)) }}>✋</div>
              ) : (
                <div style={{ fontFamily: FONT_HEAD, fontSize: 30, color: C.ink, background: YES_L, padding: "0 10px", borderRadius: 8 }}>−%</div>
              )}
              {cut ? <div style={{ position: "absolute", left: 10, right: 84, top: 30, height: 6, borderRadius: 3, background: NO, scale: `${interpolate(frame, [fLim, fLim + 6], [0, 1], clamp)} 1`, transformOrigin: "0 50%" }} /> : null}
            </div>
          );
        })}
      </div>
      {/* monedas 3D (lo que te gastas) a la derecha */}
      <Stage3D left={640} top={360} width={420} height={420} fov={30} camera={[0, 0.4, 10]} fade={0} accent={GOLD} light={PINK_L}>
        <Hero3D at={-2} spin={0} sway={0.3} float={0.04} turn={-0.8} position={[0, -0.6, 0]} rotation={[0.42, 0, 0]} scale={1.15}>
          <Coins3D stacks={[3, 5, 4]} at={fMom - 2} stagger={3} symbol="€" spacing={1.3} />
        </Hero3D>
        <Glow3D color={GOLD} size={5} position={[0, 0, -1.2]} opacity={0.4} />
      </Stage3D>
      {/* «VACÍALA» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 800, display: "flex", justifyContent: "center", opacity: frame >= fDes ? 1 : 0 }}>
        <Pill at={fDes} size={40} border={PINK_L} glow={PINK}>
          <span style={{ color: PINK_L }}>🛒</span> ES EL MOMENTO DE VACIARLA
        </Pill>
      </div>
      {/* barra de presupuesto con su límite */}
      <div style={{ position: "absolute", left: 90, right: 90, top: 900, height: 70, opacity: frame >= fVac - 2 ? 1 : 0 }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 35, background: "#1c2440", border: `4px solid ${C.ink}`, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${budget * 100}%`, background: frame >= fLim ? `linear-gradient(90deg, ${YES}, ${GOLD})` : `linear-gradient(90deg, ${YES}, ${YES_L})` }} />
        </div>
        <div style={{ position: "absolute", left: "80%", top: -26, bottom: -26, width: 8, marginLeft: -4, borderRadius: 4, background: NO, boxShadow: `0 0 20px ${NO}`, opacity: frame >= fLim - 4 ? 1 : 0 }} />
      </div>
      <Shockwave at={fLim + 2} x={812} y={935} color={NO_L} max={300} width={16} />
      {/* «PONTE UN LÍMITE» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1010, display: "flex", justifyContent: "center", opacity: frame >= fLim ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fLim + 2} r={280} color={NO_L} />
          <Slam at={fLim} from={2.4} dur={5} rotate={5}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 90, lineHeight: 1.12, color: "#fff", background: NO, padding: "0 34px 6px", borderRadius: 18, rotate: "-2deg", border: `6px solid ${C.ink}`, boxShadow: `0 12px 0 ${C.ink}, 0 0 50px ${NO}aa`, whiteSpace: "nowrap" }}>
              ✋ PONTE UN LÍMITE
            </div>
          </Slam>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿Vas a comprar algo en estas rebajas? logo de Steam en 3D y barras + toque en SÍ y en NO
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fEst = w("estas") - 2;
  const fReb = w("rebajas") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const tapA = fReb + 4; // toca el SÍ
  const tapB = tapA + 12; // y el NO: no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fReb - 6, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fReb - 6, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  const line2 = Math.max(2, fEst - 2);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="escritorio" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.56} tint={STEAM_B} />
      <Snow n={45} seed="vjz" opacity={0.6} speed={1} />
      <AiImageNote top={192} />
      <Bar active={4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center" }}>
        <MaskLine delay={0} size={86} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22 }}>
          ¿Vas a comprar algo
        </MaskLine>
        <MaskLine delay={line2} size={86} color={PINK_L} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22, opacity: frame > line2 ? 1 : 0 }}>
          en estas rebajas?
        </MaskLine>
      </div>
      {/* logo de Steam en 3D y barras */}
      <Stage3D top={460} height={430} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={STEAM_B}>
        <Hero3D at={-6} spin={0} sway={0.4} float={0.06} turn={-1.4} position={[-2.1, 0.1, 0]}>
          <Logo3D slug="steam" size={2.6} />
        </Hero3D>
        <Hero3D at={-2} spin={0} sway={0.25} float={0.04} turn={-0.5} position={[2.3, -1.0, 0]} rotation={[0.18, -0.35, 0]} scale={0.6}>
          <Bars3D values={[0.95, 0.75, 0.55, 0.38, 0.24]} from={[1, 1, 1, 1, 1]} at={-2} stagger={2} colors={[STEAM_B, STEAM_B, PINK, PINK, PINK]} maxH={3.2} arrow="down" />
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
      <Shockwave at={tapA} x={300} y={995} color={YES_L} max={260} width={18} />
      <Shockwave at={tapB} x={780} y={995} color={NO_L} max={260} width={18} />
      {frame >= fReb - 6 && frame < tapB + 16 ? <Tap x={tx} y={ty} down={(frame >= tapA - 2 && frame < tapA + 4) || (frame >= tapB - 2 && frame < tapB + 4)} opacity={interpolate(frame, [tapB + 8, tapB + 16], [1, 0], clamp)} /> : null}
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
      <div style={{ position: "absolute", left: 40, right: 40, top: 1226, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 19, lineHeight: 1.3, color: "#fff", opacity: lerp(frame, 10, 20, 0, 0.8) }}>
        Fuentes: calendario de Steamworks (Valve); Dexerto, Beebom y GamesRadar (dic. 2026)
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#070B16" }}>
    <UhdPhoto dir={IMG} name="escritorio" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.42} tint={STEAM_B} />
    <Snow n={60} seed="vjm" opacity={0.7} />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 260px 60px rgba(255,46,136,0.3)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 240, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 14 }}>
        <MetalText text="STEAM" size={210} top="#FFFFFF" mid={STEAM_BL} bot={STEAM_B} shineAt={-100} glow={STEAM_B} />
      </div>
      <div style={{ marginTop: -2, fontFamily: FONT_HEAD, fontSize: 60, letterSpacing: "0.06em", color: "#FFFFFF", textShadow: `0 5px 0 ${C.ink}, 0 0 34px ${STEAM_B}` }}>TU RESUMEN 2026 YA ESTÁ</div>
    </div>
    <Stage3D left={40} top={680} width={1000} height={430} fov={30} camera={[0, 0.3, 10]} fade={0} accent={PINK} light={STEAM_B}>
      <Hero3D at={-60} spin={0} float={0} position={[-2.1, 0.2, 0.3]} rotation={[0.05, 0.3, 0]}>
        <Logo3D slug="steam" size={2.9} />
      </Hero3D>
      <Hero3D at={-60} spin={0} float={0} position={[2.2, -1.1, 0]} rotation={[0.18, -0.35, 0]} scale={0.66}>
        <Bars3D values={[0.95, 0.75, 0.55, 0.38, 0.24]} at={-60} stagger={0} colors={[STEAM_B, STEAM_B, PINK, PINK, PINK]} maxH={3.2} arrow="down" arrowAt={-60} />
      </Hero3D>
      <Glow3D color={PINK} size={6} position={[0, 0, -1]} opacity={0.5} />
    </Stage3D>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1124, display: "flex", flexDirection: "column", alignItems: "center", gap: 46 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT_HEAD, fontSize: 100, lineHeight: 1.1, color: "#fff", background: SALE_GRAD, padding: "0 38px 6px 24px", borderRadius: 24, rotate: "-3deg", boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${PINK}aa`, whiteSpace: "nowrap" }}>
        <Flake size={86} />
        REBAJAS DE INVIERNO
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 64, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, #FFF6C9, ${GOLD})`, padding: "0 34px 4px", borderRadius: 16, rotate: "2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${GOLD}aa`, whiteSpace: "nowrap" }}>
        JUEVES 17 · 19:00 → 4 ENERO
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", opacity: 0.8 }}>VIDEOJUEGOS · EN MENOS DE 1 MINUTO</div>
    <AiImageNote top={1662} text="IMAGEN DE FONDO GENERADA CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, Enter: barsDown, overlap: TEAR, sfx: null },
  { key: "replay", firstSeg: "replay", C: Replay, Enter: barsUp, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: barsDown, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: barsUp, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: barsDown, overlap: TEAR, sfx: null },
];

const CUT_SFX: Record<string, string> = {
  lema: TRANS_SFX.bars,
  replay: TRANS_SFX.bars,
  util: TRANS_SFX.bars,
  opinion: TRANS_SFX.bars,
  cierre: TRANS_SFX.bars,
};

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const cTap = at("cierre", "rebajas") + 2; // = tapA de la escena (fReb + 4)
  return (
    <>
      {/* gancho: barras + golpe, «TU RESUMEN 2026», «JUEVES», «REBAJAS DE INVIERNO» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.bars} volume={0.42} />
      <Sfx at={at("hook", "resumen") - 6} src="riser" volume={0.2} />
      <Sfx at={at("hook", "resumen")} src="impact" volume={0.42} />
      <Sfx at={at("hook", "2026") - 2} src="ding" volume={0.26} />
      <Sfx at={at("hook", "jueves") - 2} src="pop" volume={0.26} />
      <Sfx at={at("hook", "rebajas") - 2} src="stamp" volume={0.42} />
      <Sfx at={at("hook", "invierno")} src="shimmer" volume={0.24} />
      {/* corte «bars» en cada cambio de escena */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("replay") + 14} src="stamp" volume={0.4} />
      <Sfx at={at("replay", "juegos") - 2} src="blip" volume={0.28} />
      <Sfx at={at("replay", "logros") - 2} src="pop" volume={0.3} />
      <Sfx at={at("replay", "novedad") - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("replay", "conjuntos") - 2} src="impact" volume={0.36} />
      <Sfx at={at("replay", "completaste") - 2} src="ding" volume={0.3} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "jueves") - 4} src="pop" volume={0.28} />
      <Sfx at={at("util", "19:00") - 2} src="stamp" volume={0.36} />
      <Sfx at={at("util", "duran") - 4} src="pop" volume={0.28} />
      <Sfx at={at("util", "4") - 2} src="ding" volume={0.3} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "vaciar") - 2} src="whoosh" volume={0.3} />
      <Sfx at={at("opinion", "deseados") - 2} src="pop" volume={0.26} />
      <Sfx at={at("opinion", "limite") - 2} src="impact" volume={0.38} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 12} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
