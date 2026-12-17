/**
 * HISTORIA: «Anthropic, OpenAI y Meta destapan una red rusa que usaba la IA y empleos falsos para llevar extranjeros a la
 * guerra» (IA · 17 dic 2026).
 * - Primera denuncia conjunta de las tres empresas (15 dic. 2026): una operación de reclutamiento vinculada a Rusia
 *   prometía trabajos civiles y buen sueldo a extranjeros para acabar llevándolos a la guerra de Ucrania; llegó a gente de
 *   unos 20 países por más de 60 plataformas (OpenAI) y usaba la IA para el trabajo administrativo (Anthropic). Las tres
 *   han cerrado sus cuentas; Meta empezó a retirar la red a principios de 2026. La empresa de Moscú señalada lo niega
 *   (Reuters). Cobertura: Business Today, Interesting Engineering, TechTimes, Benzinga (15-16 dic. 2026).
 * - Detalle útil (consejo práctico): si te ofrecen trabajo fuera con sueldo alto y visado exprés, comprueba la empresa antes
 *   de mandar tus datos.
 * - Opinión del canal, dicha como opinión: «tres rivales unidos contra esto es justo lo que hacía falta».
 *
 * Estilo v2 tematizado (informe que destapa una red: cortes «scan» en azul IA con alertas en rojo) y «publicación útil»:
 * fotos UHD generadas con IA en local (./img.sh: oficina oscura con monitores, puerta de embarque vacía de noche y globo
 * de red digital; parallax 2.5D, photo.tsx); modelos 3D (models3d.tsx): los logos reales de Anthropic, OpenAI y Meta en 3D
 * (gancho, opinión, cierre y miniatura), núcleo de IA 3D («la IA para el papeleo») y candado 3D (cuentas cerradas y
 * protege tus datos); oferta de empleo con sello «FALSA», señales de alarma, tarjeta «MI OPINIÓN», toque en SÍ y en NO y
 * dos efectos gta-fx en español (sello «Informe oficial · CONFIRMADO · Fuente: OpenAI, Anthropic y Meta · 15 dic. 2026» y
 * misión «Lo útil · Protégete → Comprueba la empresa antes de mandar tus datos»).
 * Logos reales: node src/tools/logos.mjs anthropic openai meta.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Coins3D, Glow3D, Hero3D, Logo3D, NeuralCore3D, Padlock3D, Stage3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, makeEnter, PixelBurst, TargetMark, TRANS_SFX } from "./transitions";

const IMG = "2026-12-17-ia"; // fotos de ./img.sh stories/2026-12-17-ia (prompts en script.json → "imagenes")

const DATE = "17 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="NOTICIA IA" date={DATE} />;
const BLUE = "#2F7BFF";
const BLUE_L = "#8AB8FF";
const RED = "#FF3B5C";
const RED_L = "#FF9AAD";
const GOLD = "#FFD23F";
const GOLD_L = "#FFE99A";
const YES = "#2ECC71";
const YES_L = "#9BE7A9";
const NO = "#FF4D4D";
const NO_L = "#FF9C9C";
const INK_GRAD = "linear-gradient(90deg, #0E1A33 0%, #1B2D55 100%)";
const ALERT_GRAD = `linear-gradient(90deg, ${RED} 0%, #FF6A3D 100%)`;

// transiciones del tema: barrido «scan» de informe, en azul IA
const Open = makeEnter("scan", 1, BLUE, BLUE_L, -3);
const scanUp = makeEnter("scan", 1, BLUE, BLUE_L);
const scanDown = makeEnter("scan", -1, BLUE, BLUE_L);

const LOGOS = ["anthropic", "openai", "meta"] as const;

const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(10,16,32,0.9)",
  border = BLUE_L,
  size = 40,
  glow = BLUE,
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

/** Barrido de escáner que baja por la pantalla (al «destapar»). */
const ScanBeam: React.FC<{ at: number; dur?: number; color?: string }> = ({ at, dur = 22, color = BLUE_L }) => {
  const frame = useCurrentFrame();
  if (frame < at || frame > at + dur + 4) return null;
  const y = interpolate(frame, [at, at + dur], [-80, 1960], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const op = interpolate(frame, [at, at + 3, at + dur, at + dur + 4], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: op }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: y - 140, height: 140, background: `linear-gradient(to bottom, transparent, ${color}33)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: y, height: 6, background: color, boxShadow: `0 0 30px 8px ${color}` }} />
    </AbsoluteFill>
  );
};

// cursor de toque (círculo blanco)
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <div style={{ position: "absolute", left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: 38, background: "rgba(255,255,255,0.28)", border: "6px solid #fff", boxShadow: `0 0 0 4px ${C.ink}`, scale: String(down ? 0.8 : 1), opacity }} />
);

const card = (c: string): React.CSSProperties => ({
  background: "linear-gradient(180deg, rgba(18,26,48,0.95), rgba(10,15,30,0.95))",
  border: `4px solid ${c}`,
  boxShadow: `0 10px 0 ${C.ink}, 0 0 40px ${c}55`,
});

/** Los tres logos reales en 3D, en fila; «gap» los junta o separa. */
const LogoTrio: React.FC<{ ats: number[]; gap: number; size?: number; flipAt?: number; y?: number }> = ({ ats, gap, size = 1.9, flipAt, y = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {LOGOS.map((slug, i) =>
        frame >= ats[i] - 4 ? (
          <Hero3D key={slug} at={ats[i] - 4} spin={0} sway={0.35} float={0.05} turn={-1.4} flips={flipAt !== undefined ? [flipAt + i * 3] : []} position={[(i - 1) * gap, y, 0]}>
            <Logo3D slug={slug} size={size} />
          </Hero3D>
        ) : null,
      )}
    </>
  );
};

// =====================================================================
// 1. GANCHO — se abre con el barrido «scan»: los logos reales de Anthropic, OpenAI y Meta en 3D aparecen al nombrarlos;
//    en «destapan» el escáner baja, cae «RED RUSA» metálico, «IA» + «EMPLEOS FALSOS» y «EXTRANJEROS → GUERRA»
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const fAnt = Math.max(0, w("anthropic") - 2);
  const fOpe = w("openai") - 2;
  const fMet = w("meta") - 2;
  const fDes = w("destapan") - 2;
  const fRed = w("red") - 2;
  const fIa = w("ia") - 2;
  const fEmp = w("empleos") - 2;
  const fExt = w("extranjeros") - 2;
  const fGue = w("guerra") - 2;
  const shA = useShake(fRed + 2, 10, 14);
  const shB = useShake(fGue + 2, 8, 12);
  const z = punch(frame, fps, fRed + 2, 0.045) * punch(frame, fps, fGue + 2, 0.035);
  // los logos empiezan grandes en el centro y suben al «destapan» para dejar sitio a la noticia
  const stageTop = interpolate(frame, [fDes - 6, fDes + 4], [430, 170], { ...clamp, easing: EASE_MOVE });
  return (
    <AbsoluteFill style={{ background: "#050915" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="red" dur={dur} zoom={[1.08, 1.24]} par={[-30, 28]} dim={0.5} tint={frame >= fRed ? RED : BLUE} />
          <Glint at={fRed + 2} color={RED_L} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* los tres logos reales en 3D, cada uno al nombrarlo; giran en «destapan» */}
        <Stage3D top={stageTop} height={400} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={BLUE_L}>
          <LogoTrio ats={[fAnt, fOpe, fMet]} gap={3.2} size={2.5} flipAt={fDes + 2} />
          <Glow3D color={frame >= fRed ? RED : BLUE} size={8} position={[0, 0, -1.4]} opacity={0.4} />
        </Stage3D>
        <ScanBeam at={fDes} dur={20} color={BLUE_L} />
        {/* «DESTAPAN» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", opacity: frame >= fDes ? 1 : 0 }}>
          <Slam at={fDes} from={2} dur={5} rotate={-4}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 52, lineHeight: 1.15, color: "#fff", background: INK_GRAD, border: `4px solid ${BLUE_L}`, padding: "0 26px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px ${BLUE}88` }}>
              🔎 DESTAPAN
            </div>
          </Slam>
        </div>
        {/* «RED RUSA» cae */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 666, display: "flex", justifyContent: "center", opacity: frame >= fRed ? 1 : 0 }}>
          <div style={{ position: "relative" }}>
            <Starburst at={fRed + 2} r={300} color={RED_L} />
            <Slam at={fRed} from={2.2} dur={6}>
              <MetalText text="RED RUSA" size={176} top="#FFFFFF" mid={RED_L} bot={RED} shineAt={fRed + 6} glow={RED} />
            </Slam>
          </div>
        </div>
        <Shockwave at={fRed + 2} x={540} y={770} color={RED_L} max={420} width={18} />
        <WhiteFlash at={fRed + 2} peak={0.22} />
        <Sparks at={fRed + 2} x={540} y={770} n={26} seed="i7s" speed={22} colors={["#FFFFFF", RED_L, BLUE_L]} />
        {/* «IA» + «EMPLEOS FALSOS» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 908, display: "flex", justifyContent: "center", alignItems: "center", gap: 18 }}>
          <Pill at={fIa} size={44} border={BLUE_L} glow={BLUE}>
            🤖 IA
          </Pill>
          <span style={{ fontFamily: FONT_HEAD, fontSize: 60, color: "#fff", opacity: frame >= fEmp ? 1 : 0 }}>+</span>
          <div style={{ opacity: frame >= fEmp ? 1 : 0 }}>
            <Slam at={fEmp} from={2.3} dur={5} rotate={4}>
              <div style={{ position: "relative", fontFamily: FONT_HEAD, fontSize: 58, lineHeight: 1.15, color: "#fff", background: "rgba(10,16,32,0.92)", padding: "0 24px 4px", borderRadius: 14, border: `4px solid ${RED}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 40px ${RED}88`, whiteSpace: "nowrap" }}>
                💼 EMPLEOS FALSOS
              </div>
            </Slam>
          </div>
        </div>
        {/* «EXTRANJEROS → GUERRA» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1052, display: "flex", justifyContent: "center", alignItems: "center", gap: 16 }}>
          <Pill at={fExt} size={42} border="#ffffff" glow={BLUE_L}>
            🌍 EXTRANJEROS
          </Pill>
          <div style={{ opacity: frame >= fGue ? 1 : 0 }}>
            <Slam at={fGue} from={2.4} dur={5} rotate={-5}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 64, lineHeight: 1.12, color: "#fff", background: ALERT_GRAD, padding: "0 26px 4px", borderRadius: 14, rotate: "-2deg", border: `5px solid ${C.ink}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${RED}aa`, whiteSpace: "nowrap" }}>
                → A LA GUERRA
              </div>
            </Slam>
          </div>
        </div>
        <PixelBurst at={fGue + 2} x={760} y={1100} seed="i7p" n={20} colors={["#FFFFFF", RED_L, GOLD_L]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="15 DIC 2026" />
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro azul sobre el globo desenfocado)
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
        <UhdPhoto dir={IMG} name="red" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={BLUE} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#0b1020" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#1c2440" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={BLUE} strokeWidth="34" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${BLUE})` }} />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          {[5, 4, 3, 2, 1].map((k) => (
            <line key={k} x1="280" y1="280" x2="280" y2="112" stroke={BLUE_L} strokeWidth="10" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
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
          <div style={{ marginTop: 12, fontFamily: FONT_HEAD, fontSize: 118, color: "#fff", background: BLUE, padding: "0 30px 10px", rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 60px ${BLUE}` }}>MENOS DE 1 MINUTO</div>
        </Slam>
      </div>
      <CircleMark at={fMenos + 2} w={530} h={248} color={GOLD} width={10} style={{ left: 510, top: 1036 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. ASÍ FUNCIONABA — sello gta-fx «CONFIRMADO · Fuente: OpenAI, Anthropic y Meta · 15 dic. 2026»; la oferta de empleo
//    falsa (trabajo civil + buen sueldo) con su sello «FALSA», «UNOS 20 PAÍSES», núcleo de IA 3D «para el papeleo» y el
//    candado 3D de las cuentas cerradas
// =====================================================================
const Red: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("red", q, startMs, n);
  const fCiv = w("civiles") - 2;
  const fSue = w("sueldo") - 2;
  const f20 = w("20") - 2;
  const fIa = w("ia") - 2;
  const fPap = w("papeleo") - 2;
  const fCer = w("cerrado") - 2;
  const fCue = w("cuentas") - 2;
  // el sello gta-fx entero (entra, se lee y se funde solo en ~76 fotogramas); «UNOS 20 PAÍSES» cae cuando ya se ha ido
  const stampFrom = 0;
  const stampLen = 76;
  const f20s = Math.max(f20, stampFrom + stampLen - 2);
  const fFalsa = Math.min(fSue + 12, stampFrom + stampLen - 10);
  // la oferta empieza centrada y se aparta a la izquierda cuando entran las monedas 3D del «buen sueldo»
  const cardLeft = interpolate(frame, [fSue - 4, fSue + 6], [245, 56], { ...clamp, easing: EASE_MOVE });
  const sh = useShake(fCer + 2, 9, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fCer + 2, 0.03)) }}>
      <UhdPhoto dir={IMG} name="oficina" dur={dur} zoom={[1.12, 1.26]} par={[-24, 24]} dim={0.58} tint={RED} />
      <AiImageNote top={192} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 58, color: "#fff", background: INK_GRAD, border: `4px solid ${BLUE_L}`, padding: "0 30px 4px 20px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px ${BLUE}88` }}>
          🕸️ ASÍ FUNCIONABA
        </div>
      </div>
      {/* la oferta de empleo (falsa) */}
      <div style={{ position: "absolute", left: cardLeft, width: 590, top: 340, height: 410, borderRadius: 26, ...card(BLUE_L), padding: "22px 26px", display: "flex", flexDirection: "column", gap: 16, opacity: frame >= 2 ? 1 : 0, scale: String(popSpring(frame, fps, 2)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, letterSpacing: "0.1em", color: BLUE_L }}>💼 OFERTA DE EMPLEO</div>
        <div style={{ height: 3, background: `${BLUE_L}55`, borderRadius: 2 }} />
        <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: frame >= fCiv ? 1 : 0.18, scale: String(frame >= fCiv ? interpolate(frame, [fCiv, fCiv + 3, fCiv + 8], [1, 1.05, 1], clamp) : 1), transformOrigin: "0 50%" }}>
          <div style={{ width: 70, height: 70, borderRadius: 16, background: `${BLUE}33`, border: `3px solid ${BLUE_L}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40 }}>🏗️</div>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 58, lineHeight: 1, color: "#fff" }}>TRABAJO CIVIL</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: frame >= fSue ? 1 : 0.18, scale: String(frame >= fSue ? interpolate(frame, [fSue, fSue + 3, fSue + 8], [1, 1.05, 1], clamp) : 1), transformOrigin: "0 50%" }}>
          <div style={{ width: 70, height: 70, borderRadius: 16, background: `${YES}33`, border: `3px solid ${YES_L}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40 }}>💶</div>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 58, lineHeight: 1, color: "#fff" }}>BUEN SUELDO</div>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
          {[0.9, 0.7, 0.8].map((wd, i) => (
            <div key={i} style={{ height: 14, flex: wd, borderRadius: 7, background: "rgba(255,255,255,0.22)" }} />
          ))}
        </div>
        {/* sello «FALSA» */}
        <div style={{ position: "absolute", right: 22, bottom: 36, opacity: frame >= fFalsa ? 1 : 0 }}>
          <Slam at={fFalsa} from={2.6} dur={5} rotate={-14}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 84, lineHeight: 1.05, color: RED, border: `8px solid ${RED}`, padding: "0 22px 4px", borderRadius: 14, rotate: "-12deg", background: "rgba(10,10,20,0.55)", boxShadow: `0 0 30px ${RED}88`, letterSpacing: "0.04em" }}>FALSA</div>
          </Slam>
        </div>
      </div>
      {/* derecha: monedas 3D («buen sueldo»), núcleo de IA 3D («la IA para el papeleo») y candado 3D (cuentas cerradas) */}
      <Stage3D left={640} top={340} width={440} height={420} fov={30} camera={[0, 0.4, 10]} fade={0} accent={BLUE} light={BLUE_L}>
        {frame >= fSue - 4 && frame < fIa - 4 ? (
          <Hero3D at={fSue - 4} spin={0} sway={0.3} float={0.04} turn={-0.8} position={[0.2, -0.8, 0]} rotation={[0.42, 0, 0]} scale={1.3}>
            <Coins3D stacks={[3, 5, 4]} at={fSue - 2} stagger={3} symbol="€" spacing={1.15} />
          </Hero3D>
        ) : null}
        {frame >= fSue - 4 && frame < fIa - 4 ? <Glow3D color={GOLD} size={5} position={[0, 0, -1.2]} opacity={0.4} /> : null}
        {frame >= fIa - 4 && frame < fCer ? (
          <Hero3D at={fIa - 4} spin={0.02} sway={0.3} float={0.05} turn={-1} scale={1.0}>
            <NeuralCore3D at={fIa - 4} accent={BLUE} light={BLUE_L} radius={2.0} />
          </Hero3D>
        ) : null}
        {frame >= fCer - 2 ? (
          <Hero3D at={fCer - 2} spin={0} sway={0.3} float={0.05} turn={-0.9} scale={1.4}>
            <Padlock3D at={fCer - 2} color={GOLD} accent={RED} />
          </Hero3D>
        ) : null}
      </Stage3D>
      <Shockwave at={fCer + 2} x={850} y={550} color={GOLD_L} max={300} width={16} />
      {/* sello gta-fx traducido: «Informe oficial · CONFIRMADO · Fuente: OpenAI, Anthropic y Meta · 15 dic. 2026» */}
      <GtaFx name="ia17-sello" from={stampFrom} durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))} style={{ scale: "0.7", transformOrigin: "66px 1413px", translate: "0 -118px" }} />
      {/* cuando se va el sello: países, papeleo y cuentas cerradas */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 812, display: "flex", justifyContent: "center", opacity: frame >= f20s ? 1 : 0 }}>
        <Slam at={f20s} from={2.3} dur={5} rotate={-4}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_HEAD, fontSize: 70, lineHeight: 1.12, color: "#fff", background: INK_GRAD, border: `5px solid ${BLUE_L}`, padding: "0 30px 6px 22px", borderRadius: 18, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${BLUE}88`, whiteSpace: "nowrap" }}>
            🌍 UNOS <span style={{ color: GOLD }}>20</span> PAÍSES
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, display: "flex", justifyContent: "center" }}>
        <Pill at={fPap} size={42} border={BLUE_L} glow={BLUE}>
          🤖 LA IA, PARA EL PAPELEO <span style={{ fontSize: 34 }}>📄📄</span>
        </Pill>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1090, display: "flex", justifyContent: "center", opacity: frame >= fCer ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fCue} r={260} color={GOLD_L} />
          <Slam at={fCer} from={2.4} dur={5} rotate={5}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 72, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, #FFF6C9, ${GOLD})`, padding: "0 30px 6px", borderRadius: 18, rotate: "-2deg", border: `6px solid ${C.ink}`, boxShadow: `0 12px 0 ${C.ink}, 0 0 50px ${GOLD}aa`, whiteSpace: "nowrap" }}>
              🔒 CUENTAS CERRADAS
            </div>
          </Slam>
        </div>
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(5,9,21,0) 66%, rgba(5,9,21,0.6) 78%, rgba(5,9,21,0.85) 100%)" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — misión gta-fx «Protégete → Comprueba la empresa antes de mandar tus datos»; señales de alarma (trabajo
//    fuera, sueldo alto, visado exprés) y «COMPRUEBA LA EMPRESA»; candado 3D que protege tus datos
// =====================================================================
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("util", q, startMs, n);
  const fUti = Math.max(0, w("util") - 2);
  const fFue = w("fuera") - 2;
  const fAlt = w("alto") - 2;
  const fVis = w("visado") - 2;
  const fCom = w("comprueba") - 2;
  const fEmp = w("empresa") - 2;
  const fDat = w("datos") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const fxEnd = fxFrom + fxLen;
  const sh = useShake(fEmp + 2, 8, 12);
  const FLAGS = [
    { t: "TRABAJO FUERA", i: "✈️", at: fFue },
    { t: "SUELDO ALTO", i: "💶", at: fAlt },
    { t: "VISADO EXPRÉS", i: "🛂", at: fVis },
  ];
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fEmp + 2, 0.03)) }}>
      <UhdPhoto dir={IMG} name="aeropuerto" dur={dur} zoom={[1.12, 1.26]} par={[-24, 24]} dim={0.55} tint={BLUE} />
      <AiImageNote top={192} />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* misión gta-fx traducida: «Lo útil · Protégete» → «Comprueba la empresa antes de mandar tus datos» */}
      <GtaFx name="ia17-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* cuando termina la misión: candado 3D que protege tus datos */}
      <Stage3D top={330} height={440} fov={30} camera={[0, 0, 10]} fade={0} accent={YES} light={BLUE_L}>
        {frame >= fxEnd - 6 ? (
          <Hero3D at={fxEnd - 6} spin={0} sway={0.35} float={0.05} turn={-1.1} scale={1.15}>
            <Padlock3D at={fxEnd - 6} color={GOLD} accent={frame >= fDat ? YES : BLUE} />
          </Hero3D>
        ) : null}
      </Stage3D>
      {/* señales de alarma */}
      <div style={{ position: "absolute", left: 50, right: 50, top: 790, height: 214, borderRadius: 26, ...card(RED_L), padding: "18px 22px", display: "flex", flexDirection: "column", gap: 16, opacity: frame >= fFue - 4 ? 1 : 0, scale: String(popSpring(frame, fps, fFue - 4)) }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, letterSpacing: "0.12em", color: RED_L }}>🚩 SEÑALES DE ALARMA</div>
        <div style={{ display: "flex", gap: 14 }}>
          {FLAGS.map((f) => (
            <div key={f.t} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "12px 6px", borderRadius: 16, background: frame >= f.at ? `${RED}2e` : "rgba(255,255,255,0.06)", border: `3px solid ${frame >= f.at ? RED : "rgba(255,255,255,0.15)"}`, opacity: frame >= f.at ? 1 : 0.25, scale: String(frame >= f.at ? popSpring(frame, fps, f.at) : 1) }}>
              <div style={{ fontSize: 44, lineHeight: 1 }}>{f.i}</div>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 36, lineHeight: 1.05, color: "#fff", whiteSpace: "nowrap" }}>{f.t}</div>
            </div>
          ))}
        </div>
      </div>
      {/* comprueba la empresa */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1030, display: "flex", flexDirection: "column", alignItems: "center", gap: 24, opacity: frame >= fCom ? 1 : 0 }}>
        <Slam at={fCom} from={2.3} dur={5} rotate={-4}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 70, lineHeight: 1.12, color: "#fff", background: `linear-gradient(90deg, ${YES} 0%, #1FAF5C 100%)`, padding: "0 30px 6px", borderRadius: 18, rotate: "-2deg", border: `6px solid ${C.ink}`, boxShadow: `0 12px 0 ${C.ink}, 0 0 50px ${YES}aa`, whiteSpace: "nowrap" }}>
            ✅ COMPRUEBA LA <span style={{ color: C.ink, background: "#fff", padding: "0 12px", borderRadius: 10, opacity: frame >= fEmp ? 1 : 0.2 }}>EMPRESA</span>
          </div>
        </Slam>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 46, lineHeight: 1.15, color: C.ink, background: `linear-gradient(180deg, #FFFFFF, ${GOLD_L})`, padding: "2px 20px 4px", borderRadius: 10, opacity: frame >= fDat ? 1 : 0, scale: String(frame >= fDat ? popSpring(frame, fps, fDat) : 0), whiteSpace: "nowrap" }}>
          ANTES DE MANDAR TUS DATOS
        </div>
      </div>
      <div style={{ opacity: interpolate(frame, [fDat - 8, fDat - 2], [1, 0], clamp) }}>
        <TargetMark at={fEmp + 2} size={200} color={GOLD} light={GOLD_L} style={{ left: 700, top: 960 }} />
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(5,9,21,0) 68%, rgba(5,9,21,0.55) 78%, rgba(5,9,21,0.8) 100%)" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — «tres rivales unidos contra esto es justo lo que hacía falta»: los tres logos 3D se juntan en «unidos»
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("opinion", q, startMs, n);
  const fTre = w("tres") - 2;
  const fRiv = w("rivales") - 2;
  const fUni = w("unidos") - 2;
  const fJus = w("justo") - 2;
  const fFal = w("falta") - 2;
  const gap = interpolate(frame, [fUni - 2, fUni + 10], [3.6, 2.65], { ...clamp, easing: Easing.bezier(0.34, 1.56, 0.64, 1) });
  const shU = useShake(fUni + 2, 9, 12);
  return (
    <AbsoluteFill style={{ translate: `${shU.x}px ${shU.y}px`, scale: String(punch(frame, fps, fUni + 2, 0.03)) }}>
      <AbsoluteFill style={{ filter: "blur(3px)", scale: "1.05" }}>
        <UhdPhoto dir={IMG} name="red" dur={dur} zoom={[1.15, 1.28]} par={[0, 0]} dim={0.6} tint={BLUE} />
      </AbsoluteFill>
      <AiImageNote top={192} />
      <Bar active={3} />
      {/* tarjeta «MI OPINIÓN» (consejo de TikTok: da tu opinión sincera) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_HEAD, fontSize: 62, color: "#fff", background: BLUE, padding: "0 32px 4px 14px", borderRadius: 16, rotate: "2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 44px ${BLUE}` }}>
          <div style={{ width: 70, height: 70, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CommentBubble w={64} />
          </div>
          MI OPINIÓN
        </div>
      </div>
      {/* los tres logos 3D se juntan en «unidos» */}
      <Stage3D top={360} height={460} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={BLUE_L}>
        <LogoTrio ats={[fTre, fTre + 5, fTre + 10]} gap={gap} size={2.0} flipAt={fUni + 2} />
        <Glow3D color={frame >= fUni ? GOLD : BLUE} size={8} position={[0, 0, -1.4]} opacity={frame >= fUni ? 0.5 : 0.3} />
      </Stage3D>
      <Shockwave at={fUni + 4} x={540} y={590} color={GOLD_L} max={460} width={18} />
      <Sparks at={fUni + 4} x={540} y={590} n={24} seed="i7u" speed={22} colors={["#FFFFFF", GOLD_L, BLUE_L]} />
      {/* «TRES RIVALES» → «UNIDOS» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 860, display: "flex", justifyContent: "center", alignItems: "center", gap: 16 }}>
        <Pill at={fRiv} size={44} border={BLUE_L} glow={BLUE}>
          3 RIVALES
        </Pill>
        <div style={{ opacity: frame >= fUni ? 1 : 0 }}>
          <Slam at={fUni} from={2.4} dur={5} rotate={-4}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 76, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, #FFF6C9, ${GOLD})`, padding: "0 30px 6px", borderRadius: 18, rotate: "-2deg", border: `6px solid ${C.ink}`, boxShadow: `0 12px 0 ${C.ink}, 0 0 50px ${GOLD}aa`, whiteSpace: "nowrap" }}>
              🤝 UNIDOS
            </div>
          </Slam>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1020, display: "flex", justifyContent: "center", opacity: frame >= fJus ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fFal + 2} r={260} color={BLUE_L} />
          <Slam at={fJus} from={2.2} dur={5} rotate={4}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 64, lineHeight: 1.12, color: "#fff", background: BLUE, padding: "0 28px 6px", borderRadius: 16, rotate: "-2deg", border: `5px solid ${C.ink}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${BLUE}aa`, whiteSpace: "nowrap" }}>
              JUSTO LO QUE <span style={{ color: GOLD, opacity: frame >= fFal ? 1 : 0.25 }}>HACÍA FALTA</span>
            </div>
          </Slam>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿Te ha llegado alguna oferta de trabajo sospechosa? logos 3D + toque en SÍ y en NO
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("cierre", q, startMs, n);
  const fOfe = w("oferta") - 2;
  const fSos = w("sospechosa") - 2;
  const fTe = w("te", 1) - 2;
  const fCom = w("comentarios");
  const tapA = fSos + 6; // toca el SÍ
  const tapB = tapA + 12; // y el NO: no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fSos - 4, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fSos - 4, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  const line2 = Math.max(2, fOfe - 2);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="oficina" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.6} tint={BLUE} />
      <AiImageNote top={192} />
      <Bar active={4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center" }}>
        <MaskLine delay={0} size={76} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22 }}>
          ¿Te ha llegado alguna
        </MaskLine>
        <MaskLine delay={line2} size={76} color={RED_L} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22, opacity: frame > line2 ? 1 : 0 }}>
          oferta de trabajo sospechosa?
        </MaskLine>
      </div>
      {/* los tres logos 3D */}
      <Stage3D top={440} height={430} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={BLUE_L}>
        <LogoTrio ats={[-4, 0, 4]} gap={2.6} size={1.9} />
        <Glow3D color={BLUE} size={7} position={[0, 0, -1.2]} opacity={0.4} />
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
      {frame >= fSos - 4 && frame < tapB + 16 ? <Tap x={tx} y={ty} down={(frame >= tapA - 2 && frame < tapA + 4) || (frame >= tapB - 2 && frame < tapB + 4)} opacity={interpolate(frame, [tapB + 8, tapB + 16], [1, 0], clamp)} /> : null}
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
          <div style={{ fontFamily: FONT_HEAD, fontSize: 76, lineHeight: 1.15, color: "#fff", background: BLUE, padding: "0 30px 4px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${BLUE}` }}>
            TE LEO EN COMENTARIOS
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 930, top: 1100, scale: String(frame >= fCom - 2 ? popSpring(frame, fps, fCom - 2) : 0), rotate: `${Math.sin(frame / 5) * 5}deg` }}>
        <CommentBubble w={130} />
      </div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 1226, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 19, lineHeight: 1.3, color: "#fff", opacity: lerp(frame, 10, 20, 0, 0.8) }}>
        Fuentes: informes de OpenAI, Anthropic y Meta; Business Today, Interesting Engineering y TechTimes (dic. 2026)
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#050915" }}>
    <UhdPhoto dir={IMG} name="red" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.45} tint={RED} />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 260px 60px rgba(255,59,92,0.28)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 240, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 14 }}>
        <MetalText text="RED RUSA" size={196} top="#FFFFFF" mid={RED_L} bot={RED} shineAt={-100} glow={RED} />
      </div>
      <div style={{ marginTop: -2, fontFamily: FONT_HEAD, fontSize: 60, letterSpacing: "0.04em", color: "#FFFFFF", textShadow: `0 5px 0 ${C.ink}, 0 0 34px ${RED}` }}>DE EMPLEOS FALSOS CON IA</div>
    </div>
    <Stage3D left={40} top={690} width={1000} height={420} fov={30} camera={[0, 0.2, 10]} fade={0} accent={BLUE} light={BLUE_L}>
      {LOGOS.map((slug, i) => (
        <Hero3D key={slug} at={-60} spin={0} float={0} position={[(i - 1) * 3.0, 0, 0]} rotation={[0.05, (1 - i) * 0.25, 0]}>
          <Logo3D slug={slug} size={2.3} />
        </Hero3D>
      ))}
      <Glow3D color={BLUE} size={8} position={[0, 0, -1.4]} opacity={0.5} />
    </Stage3D>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1140, display: "flex", flexDirection: "column", alignItems: "center", gap: 44 }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 104, lineHeight: 1.1, color: "#fff", background: ALERT_GRAD, padding: "0 40px 6px", borderRadius: 24, rotate: "-3deg", border: `6px solid ${C.ink}`, boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${RED}aa`, whiteSpace: "nowrap" }}>⚠ DESTAPADA</div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 58, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, #FFF6C9, ${GOLD})`, padding: "0 30px 4px", borderRadius: 16, rotate: "2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${GOLD}aa`, whiteSpace: "nowrap" }}>
        ANTHROPIC · OPENAI · META
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", opacity: 0.8 }}>NOTICIA IA · EN MENOS DE 1 MINUTO</div>
    <AiImageNote top={1662} text="IMAGEN DE FONDO GENERADA CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, Enter: scanDown, overlap: TEAR, sfx: null },
  { key: "red", firstSeg: "red", C: Red, Enter: scanUp, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: scanDown, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: scanUp, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: scanDown, overlap: TEAR, sfx: null },
];

const CUT_SFX: Record<string, string> = {
  lema: TRANS_SFX.scan,
  red: TRANS_SFX.scan,
  util: TRANS_SFX.scan,
  opinion: TRANS_SFX.scan,
  cierre: TRANS_SFX.scan,
};

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const cTap = at("cierre", "sospechosa") + 4; // = tapA de la escena (fSos + 6)
  return (
    <>
      {/* gancho: escáner + golpe, logos, «DESTAPAN», «RED RUSA», «IA», «EMPLEOS FALSOS», «A LA GUERRA» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.scan} volume={0.42} />
      <Sfx at={at("hook", "openai") - 2} src="pop" volume={0.24} />
      <Sfx at={at("hook", "meta") - 2} src="pop" volume={0.24} />
      <Sfx at={at("hook", "destapan") - 2} src={TRANS_SFX.scan} volume={0.36} />
      <Sfx at={at("hook", "red") - 6} src="riser" volume={0.2} />
      <Sfx at={at("hook", "red")} src="impact" volume={0.44} />
      <Sfx at={at("hook", "ia") - 2} src="blip" volume={0.28} />
      <Sfx at={at("hook", "empleos") - 2} src="stamp" volume={0.38} />
      <Sfx at={at("hook", "guerra") - 2} src="impact" volume={0.34} />
      {/* corte «scan» en cada cambio de escena */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("red") + 12} src="stamp" volume={0.4} />
      <Sfx at={at("red", "civiles") - 2} src="pop" volume={0.26} />
      <Sfx at={at("red", "sueldo") - 2} src="pop" volume={0.26} />
      <Sfx at={at("red", "sueldo") + 10} src="stamp" volume={0.4} />
      <Sfx at={Math.max(at("red", "20") - 2, sceneF("red") + 74)} src="whoosh" volume={0.28} />
      <Sfx at={at("red", "ia") - 2} src="blip" volume={0.28} />
      <Sfx at={at("red", "cerrado") - 2} src="impact" volume={0.38} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "fuera") - 2} src="pop" volume={0.26} />
      <Sfx at={at("util", "alto") - 2} src="pop" volume={0.26} />
      <Sfx at={at("util", "visado") - 2} src="pop" volume={0.26} />
      <Sfx at={at("util", "comprueba") - 2} src="stamp" volume={0.38} />
      <Sfx at={at("util", "datos") - 2} src="ding" volume={0.3} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "rivales") - 2} src="pop" volume={0.26} />
      <Sfx at={at("opinion", "unidos") - 2} src="impact" volume={0.38} />
      <Sfx at={at("opinion", "falta") - 2} src="ding" volume={0.28} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 12} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "te", 1) - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
