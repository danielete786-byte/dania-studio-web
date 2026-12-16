/**
 * HISTORIA: «Google lanza Lyria 4, una IA de música que planifica la canción antes de crearla» (IA · 16 dic 2026;
 * lanzamiento del 15 dic).
 * - Google DeepMind y Google Labs (blog de Google, 15 dic. 2026): Lyria 4 escribe primero un plan de la canción con el
 *   tempo, los instrumentos, las transiciones, el estilo y la letra de cada sección, y después genera el audio; así se puede
 *   cambiar una sección o un instrumento sin rehacer la canción entera. Está en Google Flow Music (también en el plan
 *   gratis), en la API de Gemini y en Google AI Studio; en la app de Gemini, de momento solo en acceso anticipado para
 *   suscriptores de Google AI Ultra. Lo recogen SiliconANGLE, Music Business Worldwide, Android Authority y Digital Music
 *   News (15 dic. 2026).
 * - Detalle útil: ya se puede probar en Google Flow Music, también en el plan gratis; en la app de Gemini, solo con Ultra.
 * - Opinión del canal, dicha como opinión: «editar por partes es justo lo que le faltaba a la música con IA».
 *
 * Estilo v2 tematizado (un modelo de IA → cortes «glitch» en azul Google con luz violeta) y «publicación útil»: fotos UHD
 * generadas con IA en local (./img.sh: estudio de grabación, ondas de sonido de luz y escenario vacío; parallax 2.5D,
 * photo.tsx); modelos 3D (models3d.tsx): logo real de Google en 3D (gancho, cierre y miniatura), ecualizador 3D con los
 * colores de Google que late (Bars3D) y núcleo neuronal (NeuralCore3D) en la opinión; plan de la canción por secciones
 * con el estribillo que se rehace solo, tarjetas de Flow Music y de Gemini, pieza «EDITAR POR PARTES» que encaja, tarjeta
 * «MI OPINIÓN», toque en SÍ y en NO y dos efectos gta-fx en español (sello «Anuncio oficial · CONFIRMADO · Fuente: Google ·
 * Blog de Google · 15 dic. 2026 · Google lanza Lyria 4, su IA para crear música» y misión «Lo útil · Ya en Flow Music →
 * También en el plan gratis»).
 * Logos reales: node src/tools/logos.mjs google gemini (Lyria y Flow Music no están en ningún paquete: se escriben).
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Bars3D, Glow3D, Hero3D, Logo3D, NeuralCore3D, Padlock3D, Stage3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, Glitchy, makeEnter, TargetMark, TRANS_SFX } from "./transitions";

const IMG = "2026-12-16-ia"; // fotos de ./img.sh stories/2026-12-16-ia (prompts en script.json → "imagenes")

const DATE = "16 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="NOTICIA IA" date={DATE} />;
const BLUE = "#4285F4"; // azul Google
const BLUE_L = "#8AB4F8";
const VIOLET = "#9B72F2";
const VIOLET_L = "#C9B2FF";
const GOLD = "#FBBC05"; // amarillo Google
const GOLD_L = "#FFE08A";
const GREEN = "#34A853"; // verde Google
const RED = "#EA4335"; // rojo Google
const YES = "#2ECC71";
const YES_L = "#9BE7A9";
const NO = "#FF4D4D";
const NO_L = "#FF9C9C";
const BLUES: [string, string, string] = ["#FFFFFF", BLUE_L, BLUE];
const VIOLETS: [string, string, string] = ["#FFFFFF", VIOLET_L, VIOLET];
const MUSIC_GRAD = `linear-gradient(90deg, ${BLUE} 0%, ${VIOLET} 100%)`;
const G_COLORS = [BLUE, RED, GOLD, BLUE, GREEN, RED];

// transiciones del tema: «glitch» (un modelo de IA) en azul Google con luz violeta
const Open = makeEnter("glitch", 1, BLUE, VIOLET_L, -3);
const glitchIn = makeEnter("glitch", 1, BLUE, VIOLET_L);
const glitchOut = makeEnter("glitch", -1, BLUE, VIOLET_L);

/** Alturas (0-1) de un ecualizador que late con el fotograma (deterministas). */
const eq = (frame: number, n: number, seed = 0) =>
  Array.from({ length: n }, (_, i) => 0.3 + 0.62 * Math.abs(Math.sin(frame * 0.21 + i * 1.7 + seed)) * (0.72 + 0.28 * Math.sin(frame * 0.09 + i * 0.6)));

const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(6,10,28,0.88)",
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

// ---------- piezas del tema ----------
const PinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={14} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} />
    <circle cx={16.5} cy={10.5} r={3} fill="#fff" opacity={0.8} />
    <path d="M 20 24 L 20 38" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

/** Nota musical (corchea doble). */
const NoteIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ flex: "none", filter: `drop-shadow(0 0 14px ${color})` }}>
    <path d="M 36 22 L 84 12 L 84 66" stroke={color} strokeWidth={9} fill="none" strokeLinejoin="round" />
    <path d="M 36 22 L 36 76" stroke={color} strokeWidth={9} fill="none" />
    <path d="M 36 34 L 84 24" stroke={color} strokeWidth={9} fill="none" />
    <ellipse cx={26} cy={78} rx={14} ry={11} fill={color} />
    <ellipse cx={74} cy={68} rx={14} ry={11} fill={color} />
  </svg>
);

/** Forma de onda (barras) que vibra un poco; `seed` cambia el dibujo. */
const Wave: React.FC<{ seed: string; n: number; color: string; h: number; w?: number }> = ({ seed, n, color, h, w = 7 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 5, height: h }}>
      {Array.from({ length: n }, (_, i) => {
        const base = 0.22 + 0.78 * random(`${seed}-${i}`);
        const wob = 0.82 + 0.18 * Math.sin(frame * 0.32 + i * 0.9);
        return <div key={i} style={{ width: w, height: Math.max(5, h * base * wob), borderRadius: w / 2, background: color }} />;
      })}
    </div>
  );
};

// cursor de toque (círculo blanco)
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <div style={{ position: "absolute", left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: 38, background: "rgba(255,255,255,0.28)", border: "6px solid #fff", boxShadow: `0 0 0 4px ${C.ink}`, scale: String(down ? 0.8 : 1), opacity }} />
);

const card = (c: string): React.CSSProperties => ({
  background: "linear-gradient(180deg, rgba(10,16,40,0.94), rgba(5,8,24,0.94))",
  border: `4px solid ${c}`,
  boxShadow: `0 10px 0 ${C.ink}, 0 0 40px ${c}55`,
});

const SECTIONS = [
  { key: "intro", t: "INTRO", c: BLUE },
  { key: "estrofa", t: "ESTROFA", c: VIOLET },
  { key: "estribillo", t: "ESTRIBILLO", c: RED },
  { key: "final", t: "FINAL", c: GREEN },
];

// =====================================================================
// 1. GANCHO — se abre con el glitch azul: «LYRIA 4» metálico cae sobre el escenario, el logo real de Google en 3D da una
//    vuelta en «Lyria», el ecualizador 3D con los colores de Google empieza a latir en «música» con «IA DE MÚSICA», y
//    «① PLAN → ② CANCIÓN» en «planifica la canción antes de crearla»
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const fLan = w("lanza") - 2;
  const fLyr = w("lyria") - 2;
  const fMus = w("musica") - 2;
  const fPla = w("planifica") - 2;
  const fAnt = w("antes") - 2;
  const fCre = w("crearla") - 2;
  const shA = useShake(fLyr + 2, 9, 14);
  const shB = useShake(fMus + 2, 8, 12);
  const z = punch(frame, fps, fLyr + 2, 0.04) * punch(frame, fps, fMus + 2, 0.035);
  const STAGE_TOP = 430;
  return (
    <AbsoluteFill style={{ background: "#030716" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="escenario" dur={dur} zoom={[1.08, 1.22]} par={[-30, 28]} dim={0.5} tint={BLUE} />
          <Embers n={30} seed="lyh" size={0.8} opacity={0.6} speed={0.9} palette={frame >= fMus ? VIOLETS : BLUES} />
          <Glint at={fLyr + 2} color={VIOLET_L} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* «LYRIA 4» cae desde el primer fotograma (Lyria no está en ningún paquete de logos: se escribe) */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 196, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.8} dur={8}>
            <MetalText text="LYRIA 4" size={190} top="#FFFFFF" mid={BLUE_L} bot={BLUE} shineAt={fLyr + 4} glow={BLUE} />
          </Slam>
        </div>
        {/* «GOOGLE LANZA» */}
        <div style={{ position: "absolute", left: 56, top: 430, scale: String(popSpring(frame, fps, -6)) }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", fontFamily: FONT_HEAD, fontSize: 50, lineHeight: 1.08, color: C.ink, background: "#fff", padding: "12px 18px 4px", borderRadius: 12, rotate: "-7deg", border: `5px solid ${C.ink}`, boxShadow: `0 8px 0 ${C.ink}`, whiteSpace: "nowrap" }}>
            <span style={{ color: BLUE }}>GOOGLE</span>
            <span style={{ opacity: frame >= fLan ? 1 : 0, scale: String(popSpring(frame, fps, fLan)), transformOrigin: "0 50%" }}>LANZA</span>
          </div>
        </div>
        {/* logo real de Google en 3D (vuelta en «Lyria») + ecualizador 3D que late desde «música» */}
        <Stage3D top={STAGE_TOP} height={440} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={VIOLET_L}>
          <Hero3D at={-4} spin={0} sway={0.4} float={0.05} turn={-1.6} flips={[fLyr + 2]} position={[-2.2, 0.15, 0]}>
            <Logo3D slug="google" size={2.5} />
          </Hero3D>
          {frame >= fMus - 4 ? (
            <Hero3D at={fMus - 4} spin={0} sway={0.25} float={0.04} turn={-0.5} position={[2.3, -1.05, 0]} rotation={[0.18, -0.35, 0]} scale={0.6}>
              <Bars3D values={eq(frame, 6)} at={fMus - 4} stagger={2} colors={G_COLORS} maxH={3.2} />
            </Hero3D>
          ) : null}
          <Glow3D color={frame >= fMus ? VIOLET : BLUE} size={7} position={[0, 0, -1.2]} opacity={0.45} />
        </Stage3D>
        <Shockwave at={fLyr + 2} x={360} y={STAGE_TOP + 220} color={BLUE_L} max={360} width={16} />
        {/* «IA DE MÚSICA» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 880, display: "flex", justifyContent: "center", opacity: frame >= fMus ? 1 : 0 }}>
          <div style={{ position: "relative" }}>
            <Starburst at={fMus + 2} r={300} color={VIOLET_L} />
            <Slam at={fMus} from={2.6} dur={5} rotate={-5}>
              <Glitchy at={fMus + 1} dur={8}>
                <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: FONT_HEAD, fontSize: 100, lineHeight: 1.12, color: "#fff", background: MUSIC_GRAD, padding: "0 40px 6px", borderRadius: 22, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px ${VIOLET}99`, whiteSpace: "nowrap" }}>
                  <NoteIcon size={86} color="#FFFFFF" />
                  IA DE MÚSICA
                </div>
              </Glitchy>
            </Slam>
          </div>
        </div>
        <WhiteFlash at={fMus + 2} peak={0.22} />
        <Sparks at={fMus + 2} x={540} y={940} n={28} seed="lys" speed={24} colors={["#FFFFFF", BLUE_L, VIOLET_L, GOLD_L]} />
        {/* «① PLAN → ② CANCIÓN» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1070, display: "flex", justifyContent: "center", alignItems: "center", gap: 22 }}>
          <Pill at={fPla} size={40} border={GOLD} glow={GOLD}>
            <span style={{ color: GOLD }}>①</span> PLAN
          </Pill>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 70, color: "#fff", opacity: frame >= fAnt ? 1 : 0, translate: `${lerp(frame, fAnt, fAnt + 8, -30, 0, EASE_MOVE)}px 0`, textShadow: `0 0 20px ${BLUE}` }}>→</div>
          <Pill at={fCre} size={40} border={BLUE_L} glow={BLUE}>
            <span style={{ color: BLUE_L }}>②</span> CANCIÓN
          </Pill>
        </div>
        <Sparks at={fCre + 2} x={760} y={1110} n={18} seed="lyc" speed={18} colors={["#FFFFFF", BLUE_L, GOLD_L]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="15 DIC 2026" />
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro azul sobre el estudio desenfocado)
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
        <UhdPhoto dir={IMG} name="estudio" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={BLUE} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#05081a" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#141a3a" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={BLUE} strokeWidth="34" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${BLUE})` }} />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          {[5, 4, 3, 2, 1].map((k) => (
            <line key={k} x1="280" y1="280" x2="280" y2="112" stroke={VIOLET_L} strokeWidth="10" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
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
      <CircleMark at={fMenos + 2} w={530} h={248} color={GOLD} width={10} style={{ left: 528, top: 1036 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. EL PLAN — sello gta-fx «CONFIRMADO · Google · 15 dic. 2026»; RITMO, INSTRUMENTOS y LETRA; el plan de la canción por
//    secciones y, en «estribillo», solo esa parte se rehace (las demás se quedan: «SIN REHACERLA ENTERA»)
// =====================================================================
const Plan: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("plan", q, startMs, n);
  const fRit = w("ritmo") - 2;
  const fIns = w("instrumentos") - 2;
  const fLet = w("letra") - 2;
  const fCad = w("cada") - 2;
  const fCam = w("cambiar") - 2;
  const fEst = w("estribillo") - 2;
  const fReh = w("rehacerla") - 2;
  const stampFrom = 2;
  const stampLen = Math.min(76, Math.max(50, fCam - 4 - stampFrom));
  const sh = useShake(fEst + 2, 9, 12);
  const playX = lerp(frame, 0, dur, 0, 1);
  const CHIPS = [
    { t: "RITMO", e: "🥁", at: fRit, c: BLUE_L },
    { t: "INSTRUMENTOS", e: "🎸", at: fIns, c: VIOLET_L },
    { t: "LETRA", e: "✍️", at: fLet, c: GOLD_L },
  ];
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fEst + 2, 0.03)) }}>
      <UhdPhoto dir={IMG} name="estudio" dur={dur} zoom={[1.12, 1.26]} par={[-24, 24]} dim={0.58} tint={BLUE} />
      <Embers n={14} seed="lyp" size={0.55} opacity={0.45} speed={0.5} palette={BLUES} />
      <AiImageNote top={192} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 56, color: "#fff", background: MUSIC_GRAD, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px ${VIOLET}88` }}>
          <NoteIcon size={52} color="#FFFFFF" />
          EL PLAN DE LA CANCIÓN
        </div>
      </div>
      {/* ritmo, instrumentos y letra */}
      <div style={{ position: "absolute", left: 40, right: 40, top: 340, display: "flex", justifyContent: "center", gap: 16 }}>
        {CHIPS.map((c) => (
          <div key={c.t} style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, color: "#fff", background: "rgba(6,10,28,0.9)", border: `3px solid ${c.c}`, padding: "10px 20px", borderRadius: 999, boxShadow: `0 0 26px ${c.c}66`, opacity: frame >= c.at ? 1 : 0, scale: String(popSpring(frame, fps, c.at)), whiteSpace: "nowrap" }}>
            <span>{c.e}</span>
            {c.t}
          </div>
        ))}
      </div>
      {/* el plan por secciones, con el cabezal de reproducción */}
      <div style={{ position: "absolute", left: 50, right: 50, top: 450, height: 300, borderRadius: 28, ...card(BLUE_L), padding: 22, opacity: frame >= 2 ? 1 : 0, scale: String(popSpring(frame, fps, 2)) }}>
        <div style={{ position: "relative", display: "flex", gap: 12, height: "100%" }}>
          {SECTIONS.map((s, i) => {
            const isEst = s.key === "estribillo";
            const lit = frame >= fCad + i * 3;
            const regen = isEst && frame >= fEst;
            const kept = !isEst && frame >= fReh;
            const col = regen ? GOLD : s.c;
            return (
              <div
                key={s.key}
                style={{
                  flex: isEst ? 1.35 : 1,
                  position: "relative",
                  borderRadius: 18,
                  background: `${col}${lit || regen ? "38" : "1c"}`,
                  border: `4px solid ${col}`,
                  boxShadow: regen ? `0 0 44px ${GOLD}` : lit ? `0 0 22px ${col}88` : undefined,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "14px 4px 12px",
                  overflow: "hidden",
                }}
              >
                <div style={{ fontFamily: FONT_HEAD, fontSize: 36, lineHeight: 1, color: "#fff", whiteSpace: "nowrap" }}>{s.t}</div>
                {regen ? (
                  <Glitchy at={fEst} dur={10}>
                    <Wave seed={`${s.key}-nuevo`} n={9} color={GOLD_L} h={120} />
                  </Glitchy>
                ) : (
                  <Wave seed={s.key} n={isEst ? 9 : 6} color={s.c} h={120} />
                )}
                <div style={{ height: 40, fontFamily: FONT_HEAD, fontSize: 34, lineHeight: "40px", color: regen ? C.ink : YES_L, background: regen ? GOLD : "transparent", padding: regen ? "0 10px" : 0, borderRadius: 8, opacity: regen || kept ? 1 : 0, scale: String(regen ? popSpring(frame, fps, fEst + 2) : kept ? popSpring(frame, fps, fReh + i * 2) : 1), whiteSpace: "nowrap" }}>
                  {regen ? "✎ NUEVO" : "✓"}
                </div>
              </div>
            );
          })}
          {/* cabezal de reproducción */}
          <div style={{ position: "absolute", top: -8, bottom: -8, left: `${playX * 100}%`, width: 5, background: "#fff", borderRadius: 3, boxShadow: `0 0 16px #fff, 0 0 30px ${BLUE}` }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 768, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 32, letterSpacing: "0.1em", color: BLUE_L, opacity: frame >= fCad ? 1 : 0, textShadow: `0 3px 0 ${C.ink}` }}>
        ◂ ANTES DE CREAR EL AUDIO ▸
      </div>
      {/* «DE CADA PARTE» (cuando ya se ha ido el sello y hasta «estribillo») */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 910, display: "flex", justifyContent: "center", opacity: frame >= fCad && frame < fEst ? 1 : 0 }}>
        <Slam at={fCad} from={2.2} dur={5} rotate={4}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT_HEAD, fontSize: 86, lineHeight: 1.12, color: "#fff", background: MUSIC_GRAD, padding: "0 34px 6px", borderRadius: 18, rotate: "-2deg", border: `6px solid ${C.ink}`, boxShadow: `0 12px 0 ${C.ink}, 0 0 50px ${VIOLET}aa`, whiteSpace: "nowrap" }}>
            <NoteIcon size={74} color="#FFFFFF" />
            PARTE A PARTE
          </div>
        </Slam>
      </div>
      <TargetMark at={fEst + 2} size={300} color={GOLD} light={GOLD_L} style={{ left: 500, top: 450 }} />
      {/* sello gta-fx traducido: «Anuncio oficial · CONFIRMADO · Fuente: Google · Blog de Google · 15 dic. 2026» */}
      <GtaFx name="ia16-sello" from={stampFrom} durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))} style={{ scale: "0.7", transformOrigin: "66px 1413px", translate: "0 -118px" }} />
      {/* «SOLO EL ESTRIBILLO» + «SIN REHACERLA ENTERA» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 900, display: "flex", justifyContent: "center", opacity: frame >= fEst ? 1 : 0 }}>
        <Slam at={fEst} from={2.5} dur={5} rotate={-5}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 84, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, #FFF6C9, ${GOLD})`, padding: "0 30px 6px", borderRadius: 18, rotate: "-3deg", border: `6px solid ${C.ink}`, boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${GOLD}aa`, whiteSpace: "nowrap" }}>
            CAMBIA SOLO EL ESTRIBILLO
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1070, display: "flex", justifyContent: "center" }}>
        <Pill at={fReh} size={38} border={YES_L} glow={YES}>
          <span style={{ color: YES_L }}>✓</span> SIN REHACERLA ENTERA
        </Pill>
      </div>
      <Sparks at={fEst + 4} x={650} y={600} n={22} seed="lye" speed={22} colors={["#FFFFFF", GOLD_L, BLUE_L]} />
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(3,7,22,0) 66%, rgba(3,7,22,0.65) 76%, rgba(3,7,22,0.85) 100%)" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — misión gta-fx «Lo útil · Ya en Flow Music → También en el plan gratis»; tarjeta de Google Flow Music
//    con «PLAN GRATIS INCLUIDO» y tarjeta de la app de Gemini con «DE MOMENTO, SOLO ULTRA»
// =====================================================================
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("util", q, startMs, n);
  const fUti = Math.max(0, w("util") - 2);
  const fFlo = w("flow") - 2;
  const fGra = w("gratis") - 2;
  const fGem = w("gemini") - 2;
  const fUlt = w("ultra") - 2;
  const fMom = w("momento") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const sh = useShake(fGra + 2, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fGra + 2, 0.03)) }}>
      <UhdPhoto dir={IMG} name="ondas" dur={dur} zoom={[1.12, 1.26]} par={[-24, 24]} dim={0.56} tint={VIOLET} />
      <Embers n={14} seed="lyu" size={0.55} opacity={0.45} speed={0.5} palette={VIOLETS} />
      <AiImageNote top={192} />
      <Bar active={2} />
      {/* etiqueta «LO ÚTIL» (consejo de TikTok: detalles útiles) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* misión gta-fx traducida: «Lo útil · Ya en Flow Music» → «También en el plan gratis» */}
      <GtaFx name="ia16-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* cuando termina la misión: logo real de Gemini en 3D y, en «de momento solo con Ultra», un candado 3D */}
      <Stage3D top={318} height={452} fov={30} camera={[0, 0, 10]} fade={0} accent={VIOLET} light={BLUE_L}>
        {frame >= fGem - 8 ? (
          <Hero3D at={fGem - 8} spin={0} sway={0.35} float={0.05} turn={-1.4} position={[lerp(frame, fMom - 4, fMom + 6, 0, -1.7, EASE_MOVE), 0.05, 0]}>
            <Logo3D slug="gemini" size={2.6} color="#3186FF" />
          </Hero3D>
        ) : null}
        {frame >= fMom - 2 ? (
          <Hero3D at={fMom - 2} spin={0} sway={0.3} float={0.04} turn={-0.6} position={[2.0, -0.15, 0]} scale={0.72}>
            <Padlock3D at={fMom - 2} color={GOLD} accent={VIOLET} />
          </Hero3D>
        ) : null}
        {frame >= fGem - 8 ? <Glow3D color={VIOLET} size={6} position={[0, 0, -1.2]} opacity={0.45} /> : null}
      </Stage3D>
      <Sparks at={fMom} x={760} y={540} n={16} seed="lyk" speed={16} colors={["#FFFFFF", GOLD_L, VIOLET_L]} />
      {/* Google Flow Music */}
      <div style={{ position: "absolute", left: 70, right: 70, top: 790, height: 196, borderRadius: 28, ...card(BLUE_L), display: "flex", alignItems: "center", gap: 26, padding: "0 34px", opacity: frame >= fFlo - 2 ? 1 : 0, scale: String(popSpring(frame, fps, fFlo - 2)) }}>
        <NoteIcon size={110} color={BLUE_L} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 26, letterSpacing: "0.12em", color: BLUE_L }}>GOOGLE</div>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1, color: "#fff" }}>FLOW MUSIC</div>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 38, lineHeight: 1.15, color: C.ink, background: `linear-gradient(180deg, #FFFFFF, ${YES_L})`, padding: "0 14px 2px", borderRadius: 10, opacity: frame >= fGra ? 1 : 0, scale: String(popSpring(frame, fps, fGra)), transformOrigin: "0 50%", whiteSpace: "nowrap" }}>✓ TAMBIÉN EN EL PLAN GRATIS</div>
        </div>
      </div>
      <Shockwave at={fGra + 2} x={540} y={940} color={YES_L} max={380} width={16} />
      {/* app de Gemini */}
      <div style={{ position: "absolute", left: 70, right: 70, top: 1010, height: 196, borderRadius: 28, ...card(VIOLET_L), display: "flex", alignItems: "center", gap: 26, padding: "0 34px", opacity: frame >= fGem - 2 ? 1 : 0, scale: String(popSpring(frame, fps, fGem - 2)) }}>
        <div style={{ width: 110, display: "flex", justifyContent: "center", flex: "none" }}>
          <BrandLogo slug="gemini" size={100} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 26, letterSpacing: "0.12em", color: VIOLET_L }}>APP DE</div>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1, color: "#fff" }}>GEMINI</div>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 38, lineHeight: 1.15, color: "#fff", background: VIOLET, padding: "0 14px 2px", borderRadius: 10, opacity: frame >= fUlt ? 1 : 0, scale: String(popSpring(frame, fps, fUlt)), transformOrigin: "0 50%", whiteSpace: "nowrap" }}>🔒 DE MOMENTO, SOLO CON ULTRA</div>
        </div>
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(3,7,22,0) 66%, rgba(3,7,22,0.55) 78%, rgba(3,7,22,0.8) 100%)" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — «editar por partes es justo lo que le faltaba a la música con IA»: núcleo neuronal 3D y la pieza
//    «EDITAR POR PARTES» que encaja en el hueco que faltaba
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("opinion", q, startMs, n);
  const fEdi = w("editar") - 2;
  const fPar = w("partes") - 2;
  const fFal = w("faltaba") - 2;
  const fMus = w("musica") - 2;
  const land = fEdi + 9;
  const drop = interpolate(frame, [fEdi, land], [-420, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  const bounce = frame >= land ? Math.sin((frame - land) * 0.7) * 14 * Math.max(0, 1 - (frame - land) / 14) : 0;
  const sh = useShake(land, 9, 12);
  const shF = useShake(fFal + 2, 7, 10);
  const SLOTS = [
    { t: "INTRO", c: BLUE },
    { t: "ESTROFA", c: VIOLET },
    { t: "HUECO", c: GOLD },
    { t: "FINAL", c: GREEN },
  ];
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shF.x}px ${sh.y + shF.y}px`, scale: String(punch(frame, fps, fFal + 2, 0.03)) }}>
      <AbsoluteFill style={{ filter: "blur(3px)", scale: "1.05" }}>
        <UhdPhoto dir={IMG} name="estudio" dur={dur} zoom={[1.15, 1.28]} par={[0, 0]} dim={0.62} tint={VIOLET} />
      </AbsoluteFill>
      <Embers n={14} seed="lyo" size={0.5} opacity={0.4} speed={0.5} palette={BLUES} />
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
      {/* núcleo neuronal 3D: la música con IA */}
      <Stage3D top={330} height={400} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={VIOLET_L}>
        <Hero3D at={-2} spin={0.01} sway={0.25} float={0.05} turn={-0.6} scale={1.65}>
          <NeuralCore3D at={-2} accent={BLUE} light={VIOLET_L} radius={1.35} />
        </Hero3D>
        <Glow3D color={frame >= fFal ? GOLD : VIOLET} size={6} position={[0, 0, -1.2]} opacity={0.45} />
      </Stage3D>
      {/* la pieza que faltaba */}
      <div style={{ position: "absolute", left: 70, right: 70, top: 760, height: 170, display: "flex", gap: 14 }}>
        {SLOTS.map((s, i) => {
          const isGap = s.t === "HUECO";
          return (
            <div key={s.t} style={{ flex: isGap ? 1.4 : 1, position: "relative", borderRadius: 18, border: isGap ? `4px dashed ${GOLD_L}` : `4px solid ${s.c}`, background: isGap ? "rgba(255,224,138,0.08)" : `${s.c}30`, display: "flex", alignItems: "center", justifyContent: "center", opacity: frame >= 2 + i * 2 ? 1 : 0, scale: String(popSpring(frame, fps, 2 + i * 2)) }}>
              {isGap ? (
                <>
                  <div style={{ fontFamily: FONT_HEAD, fontSize: 80, color: GOLD_L, opacity: frame >= land ? 0 : 0.7 }}>?</div>
                  {frame >= fEdi ? (
                    <div style={{ position: "absolute", inset: -4, borderRadius: 18, background: `linear-gradient(180deg, #FFF6C9, ${GOLD})`, border: `5px solid ${C.ink}`, boxShadow: `0 8px 0 ${C.ink}, 0 0 ${frame >= land && frame < land + 12 ? 60 : 30}px ${GOLD}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", translate: `0 ${drop + bounce}px` }}>
                      <div style={{ fontFamily: FONT_HEAD, fontSize: 44, lineHeight: 1, color: C.ink }}>EDITAR</div>
                      <div style={{ fontFamily: FONT_HEAD, fontSize: 30, lineHeight: 1.1, color: C.ink, opacity: frame >= fPar ? 1 : 0.25 }}>POR PARTES</div>
                    </div>
                  ) : null}
                </>
              ) : (
                <div style={{ fontFamily: FONT_HEAD, fontSize: 30, color: "#fff" }}>{s.t}</div>
              )}
            </div>
          );
        })}
      </div>
      <Shockwave at={land} x={590} y={845} color={GOLD_L} max={300} width={16} />
      <Sparks at={land} x={590} y={845} n={20} seed="lyl" speed={20} colors={["#FFFFFF", GOLD_L, BLUE_L]} />
      {/* «LO QUE LE FALTABA» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 970, display: "flex", justifyContent: "center", opacity: frame >= fFal ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fFal + 2} r={280} color={GOLD} />
          <Slam at={fFal} from={2.4} dur={5} rotate={5}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 84, lineHeight: 1.12, color: "#fff", background: MUSIC_GRAD, padding: "0 30px 4px", borderRadius: 16, rotate: "-2deg", border: `6px solid ${C.ink}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${VIOLET}aa`, whiteSpace: "nowrap" }}>
              ✓ LO QUE LE FALTABA
            </div>
          </Slam>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1120, display: "flex", justifyContent: "center" }}>
        <Pill at={fMus} size={36} border={BLUE_L} glow={BLUE}>
          <NoteIcon size={40} color={BLUE_L} /> A LA MÚSICA CON IA
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿Harías una canción con IA? logo de Google y ecualizador en 3D + toque en SÍ y en NO
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fCon = w("con") - 2;
  const fIa = w("ia") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const tapA = fIa + 4; // toca el SÍ
  const tapB = tapA + 12; // y el NO: no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fIa - 6, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fIa - 6, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  const line2 = Math.max(2, fCon - 2);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="escenario" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.56} tint={BLUE} />
      <Embers n={18} seed="lyz" size={0.55} opacity={0.45} speed={0.7} palette={VIOLETS} />
      <AiImageNote top={192} />
      <Bar active={4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center" }}>
        <MaskLine delay={0} size={88} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22 }}>
          ¿Harías una canción
        </MaskLine>
        <MaskLine delay={line2} size={88} color={BLUE_L} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22, opacity: frame > line2 ? 1 : 0 }}>
          con IA?
        </MaskLine>
      </div>
      {/* logo de Google y el ecualizador en 3D */}
      <Stage3D top={460} height={430} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={VIOLET_L}>
        <Hero3D at={-6} spin={0} sway={0.4} float={0.06} turn={-1.4} position={[-2.2, 0.1, 0]}>
          <Logo3D slug="google" size={2.4} />
        </Hero3D>
        <Hero3D at={-2} spin={0} sway={0.25} float={0.04} turn={-0.5} position={[2.3, -1.0, 0]} rotation={[0.18, -0.35, 0]} scale={0.6}>
          <Bars3D values={eq(frame, 6, 2)} at={-2} stagger={2} colors={G_COLORS} maxH={3.2} />
        </Hero3D>
        <Glow3D color={BLUE} size={6} position={[0, 0, -1]} opacity={0.45} />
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
      {frame >= fIa - 6 && frame < tapB + 16 ? <Tap x={tx} y={ty} down={(frame >= tapA - 2 && frame < tapA + 4) || (frame >= tapB - 2 && frame < tapB + 4)} opacity={interpolate(frame, [tapB + 8, tapB + 16], [1, 0], clamp)} /> : null}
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
        Fuentes: blog de Google (15 dic. 2026); SiliconANGLE, Music Business Worldwide y Android Authority (15 dic. 2026)
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#030716" }}>
    <UhdPhoto dir={IMG} name="estudio" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.42} tint={BLUE} />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 260px 60px rgba(66,133,244,0.35)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 240, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 14 }}>
        <MetalText text="LYRIA 4" size={200} top="#FFFFFF" mid={BLUE_L} bot={BLUE} shineAt={-100} glow={BLUE} />
      </div>
      <div style={{ marginTop: -2, fontFamily: FONT_HEAD, fontSize: 58, letterSpacing: "0.06em", color: "#FFFFFF", textShadow: `0 5px 0 ${C.ink}, 0 0 34px ${VIOLET}` }}>LA IA DE MÚSICA DE GOOGLE</div>
    </div>
    <Stage3D left={40} top={680} width={1000} height={430} fov={30} camera={[0, 0.3, 10]} fade={0} accent={BLUE} light={VIOLET_L}>
      <Hero3D at={-60} spin={0} float={0} position={[-2.2, 0.2, 0.3]} rotation={[0.05, 0.3, 0]}>
        <Logo3D slug="google" size={2.8} />
      </Hero3D>
      <Hero3D at={-60} spin={0} float={0} position={[2.2, -1.1, 0]} rotation={[0.18, -0.35, 0]} scale={0.66}>
        <Bars3D values={[0.55, 0.85, 0.65, 0.95, 0.7, 0.5]} at={-60} stagger={0} colors={G_COLORS} maxH={3.2} />
      </Hero3D>
      <Glow3D color={VIOLET} size={6} position={[0, 0, -1]} opacity={0.5} />
    </Stage3D>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1130, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 104, lineHeight: 1.1, color: "#fff", background: MUSIC_GRAD, padding: "0 38px 6px", borderRadius: 24, rotate: "-3deg", boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${VIOLET}aa`, whiteSpace: "nowrap" }}>
        COMPONE CANCIONES
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 60, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, #FFF6C9, ${GOLD})`, padding: "0 34px 4px", borderRadius: 16, rotate: "2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${GOLD}aa`, whiteSpace: "nowrap" }}>
        Y CAMBIA SOLO EL ESTRIBILLO
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", opacity: 0.8 }}>NOTICIA IA · EN MENOS DE 1 MINUTO</div>
    <AiImageNote top={1662} text="IMAGEN DE FONDO GENERADA CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, Enter: glitchOut, overlap: TEAR, sfx: null },
  { key: "plan", firstSeg: "plan", C: Plan, Enter: glitchIn, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: glitchOut, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: glitchIn, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: glitchOut, overlap: TEAR, sfx: null },
];

const CUT_SFX: Record<string, string> = {
  lema: TRANS_SFX.glitch,
  plan: TRANS_SFX.glitch,
  util: TRANS_SFX.glitch,
  opinion: TRANS_SFX.glitch,
  cierre: TRANS_SFX.glitch,
};

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const cTap = at("cierre", "ia") + 2; // = tapA de la escena (fIa + 4)
  return (
    <>
      {/* gancho: glitch + golpe, «LANZA», «LYRIA 4», «IA DE MÚSICA», «PLAN → CANCIÓN» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.glitch} volume={0.42} />
      <Sfx at={at("hook", "lanza") - 2} src="pop" volume={0.26} />
      <Sfx at={at("hook", "lyria")} src="impact" volume={0.4} />
      <Sfx at={at("hook", "musica") - 6} src="riser" volume={0.2} />
      <Sfx at={at("hook", "musica")} src="stamp" volume={0.42} />
      <Sfx at={at("hook", "planifica") - 2} src="pop" volume={0.24} />
      <Sfx at={at("hook", "antes")} src="whoosh" volume={0.24} />
      <Sfx at={at("hook", "crearla") - 2} src="ding" volume={0.28} />
      {/* corte «glitch» en cada cambio de escena */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("plan") + 14} src="stamp" volume={0.4} />
      <Sfx at={at("plan", "ritmo") - 2} src="blip" volume={0.28} />
      <Sfx at={at("plan", "instrumentos") - 2} src="blip" volume={0.28} />
      <Sfx at={at("plan", "letra") - 2} src="blip" volume={0.28} />
      <Sfx at={at("plan", "cada") - 2} src="tick" volume={0.3} />
      <Sfx at={at("plan", "estribillo") - 2} src="impact" volume={0.38} />
      <Sfx at={at("plan", "rehacerla") - 2} src="shimmer" volume={0.28} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "flow") - 4} src="pop" volume={0.28} />
      <Sfx at={at("util", "gratis") - 2} src="ding" volume={0.34} />
      <Sfx at={at("util", "gemini") - 4} src="pop" volume={0.28} />
      <Sfx at={at("util", "ultra") - 2} src="stamp" volume={0.34} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "editar") - 2} src="whoosh" volume={0.3} />
      <Sfx at={at("opinion", "editar") + 7} src="impact" volume={0.38} />
      <Sfx at={at("opinion", "faltaba") - 2} src="shimmer" volume={0.32} />
      <Sfx at={at("opinion", "musica") - 2} src="pop" volume={0.26} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 12} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
