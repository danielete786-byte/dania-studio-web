/**
 * HISTORIA: «Goldman Sachs estudia contratar al menos un 10 % menos de banqueros júnior por la inteligencia artificial»
 * (Noticia IA · 14 dic 2026; informe de Bloomberg del 11 dic. 2026).
 * - Según Bloomberg, los directivos de Goldman Sachs han hablado de recortar al menos un 10 % la contratación anual de
 *   banqueros júnior de banca de inversión, por lo que la IA ya hace del trabajo de entrada: menos fichajes de otros
 *   bancos y menos plazas en las prácticas de verano de 2028, sobre todo en asesoría y financiación, no en trading. No
 *   es definitivo. Goldman responde que no ha hecho cambios importantes en su contratación de verano (Bloomberg, 11 dic.
 *   2026; recogido por Bloomberg Línea, Yahoo Finance e IBTimes).
 * - Detalle útil: a quién afectaría (asesoría y financiación, no trading) y cuándo (prácticas de 2028).
 * - Opinión del canal, dicha como opinión: «la IA no cierra la puerta, pero sube el listón; si estudias finanzas,
 *   aprende a usarla ya» (con consejo práctico).
 *
 * Estilo v2 tematizado (banca y empleo): cortes «bars» (transitions.tsx: velas que caen, y suben en la opinión) en azul;
 * fotos UHD generadas con IA en local (./img.sh: rascacielos de un banco a la hora azul, parqué vacío de noche y maletín
 * con un chip; parallax 2.5D, photo.tsx); modelos 3D (models3d.tsx): la placa azul de Goldman Sachs con su logo real en
 * 3D, barras 3D de la contratación (ahora frente a «al menos −10 %») y el núcleo de IA frente al logo en el cierre;
 * fila de diez banqueros de la que cae uno en «10 %», tarjetas de áreas afectadas, calendario de 2028, puerta que no se
 * cierra y listón que sube, tarjeta «MI OPINIÓN», toque en SÍ y en NO y dos efectos gta-fx en español (sello
 * «EN ESTUDIO · Fuente: Bloomberg · Informe · 11 dic. 2026», sin «confirmado» porque no es definitivo, y misión
 * «Lo útil · Asesoría y financiación → Menos plazas en las prácticas de 2028»).
 * Logo real de Goldman Sachs (simple-icons); Bloomberg no está en ningún paquete de logos: se escribe su nombre.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Bars3D, Glow3D, Hero3D, Logo3D, NeuralCore3D, Stage3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, Glitchy, makeEnter, TRANS_SFX } from "./transitions";

const IMG = "2026-12-14-ia"; // fotos de ./img.sh stories/2026-12-14-ia (prompts en script.json → "imagenes")

const DATE = "14 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="NOTICIA IA" date={DATE} />;
const BLUE = "#0B84F3"; // acento de las noticias de IA
const BLUE_L = "#5CC2FF";
const GS = "#7399C6"; // azul de marca de Goldman Sachs (simple-icons)
const GS_L = "#C9DBF0";
const DOWN = "#FF3B4E"; // recorte
const DOWN_L = "#FF9AA4";
const GOLD = "#FFC94A";
const YES = "#2ECC71";
const NO = "#FF4D4D";
const NO_L = "#FF9C9C";
const ICE: [string, string, string] = ["#FFFFFF", BLUE_L, BLUE];
const EMBERS_RED: [string, string, string] = ["#FFFFFF", DOWN_L, DOWN];
const DOWN_GRAD = `linear-gradient(90deg, ${DOWN} 0%, #A3101F 100%)`;

// transiciones del tema: barras de bolsa (empleo y banca) que caen; suben en la opinión
const Open = makeEnter("bars", -1, BLUE, BLUE_L, -3);
const barsUp = makeEnter("bars", 1, BLUE, BLUE_L);
const barsDown = makeEnter("bars", -1, BLUE, BLUE_L);

const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(4,12,28,0.88)",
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

// ---------- logo real ----------
/** Placa azul de Goldman Sachs en 3D: losa con su color de marca y el logo real (simple-icons) en blanco. */
const GsTile3D: React.FC<{ size?: number }> = ({ size = 3.6 }) => (
  <group>
    <mesh>
      <boxGeometry args={[size, size, 0.42]} />
      <meshPhysicalMaterial color="#1F4E8C" metalness={0} roughness={0.55} clearcoat={0.35} clearcoatRoughness={0.3} envMapIntensity={0.35} />
    </mesh>
    <group position={[0, 0, 0.25]}>
      <Logo3D slug="goldmansachs" size={size * 0.86} depth={0.1} bevel={0.012} material="plastic" color="#FFFFFF" />
    </group>
  </group>
);

/** La misma placa en 2D (etiquetas). */
const GsTile: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ width: size, height: size, flex: "none", borderRadius: size * 0.08, background: GS, border: `3px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <BrandLogo slug="goldmansachs" size={size * 0.92} color="#FFFFFF" />
  </div>
);

// ---------- iconos ----------
const PinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={14} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} />
    <circle cx={16.5} cy={10.5} r={3} fill="#fff" opacity={0.8} />
    <path d="M 20 24 L 20 38" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

/** Banquero júnior (traje y corbata). */
const Banker: React.FC<{ w: number; body: string; tie: string }> = ({ w, body, tie }) => (
  <svg width={w} height={w * 1.25} viewBox="0 0 80 100" style={{ overflow: "visible" }}>
    <path d="M 8 98 Q 8 54 40 52 Q 72 54 72 98 Z" fill={body} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 30 53 L 40 66 L 50 53 Z" fill="#fff" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
    <path d="M 40 60 L 45 68 L 40 90 L 35 68 Z" fill={tie} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
    <circle cx={40} cy={28} r={18} fill="#F2D3B3" stroke={C.ink} strokeWidth={4} />
    <path d="M 22 26 Q 24 8 40 9 Q 57 8 58 26 Q 50 17 40 18 Q 30 17 22 26 Z" fill="#2B2F3A" />
  </svg>
);

const CalendarIcon: React.FC<{ size: number; year: string; color: string }> = ({ size, year, color }) => (
  <div style={{ width: size, height: size * 1.05, flex: "none", borderRadius: size * 0.12, background: "#fff", border: `5px solid ${C.ink}`, boxShadow: `0 8px 0 ${C.ink}`, overflow: "hidden", display: "flex", flexDirection: "column" }}>
    <div style={{ height: size * 0.3, background: color, borderBottom: `4px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: size * 0.15, color: "#fff", letterSpacing: "0.08em" }}>
      VERANO
    </div>
    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: size * 0.4, color: C.ink }}>{year}</div>
  </div>
);

// cursor de toque (círculo blanco)
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <div style={{ position: "absolute", left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: 38, background: "rgba(255,255,255,0.28)", border: "6px solid #fff", boxShadow: `0 0 0 4px ${C.ink}`, scale: String(down ? 0.8 : 1), opacity }} />
);

const card = (c: string): React.CSSProperties => ({
  background: "linear-gradient(180deg, rgba(8,16,32,0.94), rgba(4,8,18,0.94))",
  border: `4px solid ${c}`,
  boxShadow: `0 10px 0 ${C.ink}, 0 0 40px ${c}55`,
});

// =====================================================================
// 1. GANCHO — se abre con las barras que caen: «GOLDMAN SACHS» cae sobre el rascacielos, su placa azul en 3D da una
//    vuelta en «estudia», aparece una fila de diez banqueros júnior y en «10 %» cae uno de ellos con el «−10 %» metálico
// =====================================================================
const N_BANK = 10;
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const fGol = Math.max(0, w("goldman") - 2);
  const fEst = w("estudia") - 2;
  const fCon = w("contratar") - 2;
  const fAl = w("al") - 2;
  const f10 = w("10") - 2;
  const fBan = w("banqueros") - 2;
  const fJun = w("junior") - 2;
  const fInt = w("inteligencia") - 2;
  const shA = useShake(f10 + 2, 9, 14);
  const shB = useShake(fInt + 2, 6, 10);
  const z = punch(frame, fps, f10 + 2, 0.045);
  const BW = 80;
  const BG = 10;
  const rowW = N_BANK * BW + (N_BANK - 1) * BG;
  const rowX = (1080 - rowW) / 2;
  const fall = interpolate(frame, [f10 + 2, f10 + 18], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <AbsoluteFill style={{ background: "#03060d" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="torre" dur={dur} zoom={[1.08, 1.22]} par={[-30, 28]} dim={0.52} tint={BLUE} />
          <Embers n={28} seed="gsh" size={0.7} opacity={0.5} speed={1} palette={frame >= f10 ? EMBERS_RED : ICE} />
          <Glint at={f10 + 2} color="rgba(255,154,164,0.3)" />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* «GOLDMAN SACHS» cae desde el primer fotograma */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 214, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <MetalText text="GOLDMAN SACHS" size={118} top="#FFFFFF" mid={GS_L} bot={BLUE} shineAt={fGol + 6} glow={BLUE} />
          </Slam>
        </div>
        {/* logo real en 3D: la placa azul de Goldman Sachs; da una vuelta en «estudia» */}
        <Stage3D top={360} height={390} fov={28} camera={[0, 0, 10]} fade={0} accent={GS} light={BLUE_L}>
          <Hero3D at={-4} spin={0} sway={0.38} float={0.06} turn={-1.6} flips={[fEst + 2]}>
            <GsTile3D size={3.6} />
          </Hero3D>
          <Glow3D color={BLUE} size={6} position={[0, 0, -1]} opacity={0.5} />
        </Stage3D>
        {/* diez banqueros júnior: en «10 %» cae uno */}
        {Array.from({ length: N_BANK }, (_, i) => {
          const at = fCon + i * 2;
          const last = i === N_BANK - 1;
          const red = last && frame >= f10 + 2;
          return (
            <div key={i} style={{ position: "absolute", left: rowX + i * (BW + BG), top: 770, width: BW, opacity: frame >= at ? 1 : 0, scale: String(popSpring(frame, fps, at)) }}>
              {last && frame >= f10 + 2 ? (
                <div style={{ position: "absolute", left: 0, top: 0, width: BW, height: BW * 1.25, borderRadius: 14, border: `4px dashed ${DOWN_L}`, opacity: 0.8 }} />
              ) : null}
              <div style={{ translate: `0 ${last ? fall * 170 : 0}px`, rotate: `${last ? fall * 38 : 0}deg`, opacity: last ? 1 - fall * 0.75 : 1 }}>
                <Banker w={BW} body={red ? DOWN : i % 2 ? GS : "#3E5F8A"} tie={red ? "#fff" : GOLD} />
              </div>
            </div>
          );
        })}
        {/* «AL MENOS −10 %» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 900, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 56, lineHeight: 1.1, color: C.ink, background: "#fff", padding: "0 18px 2px", borderRadius: 12, rotate: "-6deg", border: `5px solid ${C.ink}`, opacity: frame >= fAl ? 1 : 0, scale: String(popSpring(frame, fps, fAl)), whiteSpace: "nowrap" }}>
            AL MENOS
          </div>
          <div style={{ opacity: frame >= f10 ? 1 : 0 }}>
            <Slam at={f10} from={2.6} dur={5} rotate={-6}>
              <MetalText text={"–10 %"} size={196} top="#FFFFFF" mid={DOWN_L} bot={DOWN} shineAt={f10 + 6} glow={DOWN} />
            </Slam>
          </div>
        </div>
        <Shockwave at={f10 + 2} x={640} y={1010} color={DOWN_L} max={420} />
        <WhiteFlash at={f10 + 2} peak={0.22} />
        <Sparks at={f10 + 2} x={640} y={1000} n={26} seed="gss" speed={24} colors={["#FFFFFF", DOWN_L, GOLD]} />
        {/* «BANQUEROS JÚNIOR · POR LA IA» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1166, display: "flex", justifyContent: "center" }}>
          <Pill at={fBan} size={38} border={BLUE_L} glow={BLUE}>
            <span>BANQUEROS</span>
            <span style={{ opacity: frame >= fJun ? 1 : 0.3 }}>JÚNIOR</span>
            <span style={{ opacity: frame >= fInt - 3 ? 1 : 0 }}>· POR LA</span>
            <Glitchy at={fInt} dur={12}>
              <span style={{ display: "inline-block", fontFamily: FONT_HEAD, fontWeight: 400, fontSize: 54, lineHeight: 1, color: C.ink, background: `linear-gradient(180deg, ${BLUE_L}, ${BLUE})`, borderRadius: 12, padding: "2px 14px 4px", opacity: frame >= fInt ? 1 : 0 }}>IA</span>
            </Glitchy>
          </Pill>
        </div>
        <Sparks at={fInt + 2} x={870} y={1200} n={18} seed="gsi" speed={18} colors={["#FFFFFF", BLUE_L, GOLD]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, fEst - 8, fEst, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="11 DIC 2026" />
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro azul sobre el parqué desenfocado)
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
        <UhdPhoto dir={IMG} name="parque" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={BLUE} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#040a16" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#0b1a33" strokeWidth="34" />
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
      <CircleMark at={fMenos + 2} w={530} h={248} color={GOLD} width={10} style={{ left: 528, top: 1036 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. EL INFORME — sello gta-fx «EN ESTUDIO · Fuente: Bloomberg · Informe · 11 dic. 2026»; barras 3D de la contratación
//    júnior (ahora frente a «al menos −10 %») y la respuesta de Goldman: «no ha hecho cambios importantes»
// =====================================================================
const Informe: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("informe", q, startMs, n);
  const fAde = Math.max(0, w("adelanto") - 2);
  const fBlo = w("bloomberg") - 2;
  const fRes = w("responde") - 2;
  const fCam = w("cambios") - 2;
  const fImp = w("importantes") - 2;
  const fCon = w("contratacion") - 2;
  const fVer = w("verano") - 2;
  const stampFrom = 2;
  const stampLen = Math.min(76, Math.max(60, fRes - 2 - stampFrom));
  const stampEnd = stampFrom + stampLen;
  const sh = useShake(fImp + 2, 7, 10);
  // fase A: las barras; fase B (en «responde»): la respuesta del banco ocupa su sitio
  const outA = interpolate(frame, [fRes - 4, fRes + 4], [1, 0], { ...clamp, easing: EASE_MOVE });
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fImp + 2, 0.03)) }}>
      <UhdPhoto dir={IMG} name="parque" dur={dur} zoom={[1.05, 1.2]} par={[24, -22]} dim={0.6} tint={BLUE} />
      <Embers n={16} seed="gsp" size={0.55} opacity={0.45} speed={0.5} palette={ICE} />
      <AiImageNote top={192} />
      <Bar active={1} />
      {/* «LO ADELANTÓ BLOOMBERG» (sin logo en ningún paquete: se escribe su nombre) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", justifyContent: "center", opacity: outA }}>
        <Pill at={fAde} size={40} border={GOLD} glow={GOLD}>
          <span style={{ color: "rgba(255,255,255,0.75)" }}>LO ADELANTÓ</span>
          <span style={{ fontFamily: FONT_HEAD, fontWeight: 400, fontSize: 52, lineHeight: 1, opacity: frame >= fBlo ? 1 : 0.3 }}>BLOOMBERG</span>
        </Pill>
      </div>
      {/* barras 3D: contratación júnior ahora frente a «al menos −10 %» */}
      <div style={{ position: "absolute", inset: 0, opacity: outA }}>
        <Stage3D top={330} height={410} fov={30} camera={[0, 0.9, 9]} fade={0} accent={BLUE} light={BLUE_L}>
          <Hero3D at={fAde} spin={0} sway={0.22} float={0.03} turn={-0.9} position={[0, -1.25, 0]} scale={1.05}>
            <Bars3D values={[1, 0.9]} from={[0, 1]} at={fAde + 2} stagger={8} colors={[BLUE_L, DOWN]} maxH={2.6} gap={2.1} barW={1.3} arrow="down" arrowAt={fAde + 16} />
          </Hero3D>
        </Stage3D>
        {[
          { t: "AHORA", c: BLUE_L, x: 300 },
          { t: "– 10 % O MÁS", c: DOWN_L, x: 780 },
        ].map((b, i) => (
          <div key={b.t} style={{ position: "absolute", left: b.x - 190, width: 380, top: 742, display: "flex", justifyContent: "center", opacity: frame >= fAde + 4 + i * 8 ? 1 : 0, scale: String(popSpring(frame, fps, fAde + 4 + i * 8)) }}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 40, lineHeight: 1.15, color: "#fff", background: "rgba(4,10,22,0.9)", border: `3px solid ${b.c}`, padding: "0 18px 2px", borderRadius: 10, whiteSpace: "nowrap" }}>{b.t}</div>
          </div>
        ))}
      </div>
      {/* la respuesta del banco */}
      <div style={{ position: "absolute", left: 90, right: 90, top: 300, borderRadius: 30, ...card(GS_L), padding: "30px 34px 34px", opacity: frame >= fRes ? 1 : 0, scale: String(popSpring(frame, fps, fRes)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <GsTile size={110} />
          <div style={{ fontFamily: FONT_HEAD, fontSize: 64, lineHeight: 1.05, color: "#fff", whiteSpace: "nowrap" }}>
            EL BANCO <span style={{ color: GS_L }}>RESPONDE</span>
          </div>
        </div>
        <div style={{ marginTop: 22, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 50, lineHeight: 1.18, color: "#fff" }}>
          No ha hecho <span style={{ color: frame >= fCam ? GOLD : "rgba(255,255,255,0.35)" }}>cambios</span>{" "}
          <span style={{ color: frame >= fImp ? GOLD : "rgba(255,255,255,0.35)" }}>importantes</span>{" "}
          <span style={{ opacity: frame >= fCon ? 1 : 0.35 }}>en su contratación</span> <span style={{ opacity: frame >= fVer ? 1 : 0.35 }}>de verano</span>
        </div>
      </div>
      <Sparks at={fImp + 2} x={760} y={520} n={18} seed="gsr" speed={18} colors={["#FFFFFF", GOLD, BLUE_L]} />
      {/* sello gta-fx traducido: «EN ESTUDIO · Fuente: Bloomberg · Informe · 11 dic. 2026» */}
      <GtaFx name="ia14-sello" from={stampFrom} durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))} style={{ scale: "0.7", transformOrigin: "66px 1413px", translate: "0 -118px" }} />
      {/* cuando el sello se ha ido: «PLAN NO DEFINITIVO» (Bloomberg: nada es definitivo) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, display: "flex", justifyContent: "center", opacity: frame >= stampEnd + 2 ? 1 : 0 }}>
        <Slam at={stampEnd + 2} from={2.2} dur={5} rotate={4}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, #FFFFFF, ${GS_L})`, padding: "0 30px 4px", borderRadius: 16, rotate: "2deg", border: `6px solid ${C.ink}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${BLUE}88`, whiteSpace: "nowrap" }}>
            AÚN NO ES DEFINITIVO
          </div>
        </Slam>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — misión gta-fx «Lo útil · Asesoría y financiación» → «Menos plazas en las prácticas de 2028»; tarjetas de
//    las áreas (asesoría ▼, financiación ▼, trading fuera del foco) y el calendario de 2028
// =====================================================================
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("util", q, startMs, n);
  const fUti = Math.max(0, w("util") - 2);
  const fAse = w("asesoria") - 2;
  const fFin = w("financiacion") - 2;
  const fTra = w("trading") - 2;
  const fPra = w("practicas") - 2;
  const f28 = w("2028") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const sh = useShake(f28 + 2, 8, 12);
  const areas = [
    { t: "ASESORÍA", at: fAse, hit: true },
    { t: "FINANCIACIÓN", at: fFin, hit: true },
    { t: "TRADING", at: fTra, hit: false },
  ];
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, f28 + 2, 0.03)) }}>
      <UhdPhoto dir={IMG} name="maletin" dur={dur} zoom={[1.12, 1.26]} par={[-24, 24]} dim={0.58} tint={BLUE} />
      <Embers n={14} seed="gsu" size={0.55} opacity={0.45} speed={0.5} palette={ICE} />
      <AiImageNote top={192} />
      <Bar active={2} />
      {/* etiqueta «LO ÚTIL» (consejo de TikTok: detalles útiles) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* misión gta-fx traducida: «Lo útil · Asesoría y financiación» → «Menos plazas en las prácticas de 2028» */}
      <GtaFx name="ia14-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* áreas afectadas */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 704, display: "flex", gap: 22, justifyContent: "center" }}>
        {areas.map((a) => {
          const on = frame >= a.at;
          const c = a.hit ? DOWN : YES;
          return (
            <div key={a.t} style={{ position: "relative", width: 300, height: 176, borderRadius: 22, ...card(on ? (a.hit ? DOWN_L : "#9BE7A9") : BLUE_L), opacity: frame >= a.at - 4 ? 1 : 0, scale: String(popSpring(frame, fps, a.at - 4)), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: a.t.length > 9 ? 44 : 52, lineHeight: 1.05, color: "#fff", whiteSpace: "nowrap" }}>{a.t}</div>
              <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 23, letterSpacing: "0.03em", color: a.hit ? DOWN_L : "#9BE7A9", opacity: on ? 1 : 0, whiteSpace: "nowrap" }}>{a.hit ? "▼ EN EL RECORTE" : "✓ FUERA DEL FOCO"}</div>
              <div style={{ position: "absolute", right: -14, top: -16, width: 56, height: 56, borderRadius: 28, background: c, border: "5px solid #fff", boxShadow: `0 6px 0 ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: 32, color: "#fff", opacity: on ? 1 : 0, scale: String(popSpring(frame, fps, a.at)) }}>
                {a.hit ? "▼" : "✓"}
              </div>
            </div>
          );
        })}
      </div>
      {/* prácticas de 2028: menos plazas */}
      <div style={{ position: "absolute", left: 110, right: 110, top: 930, display: "flex", alignItems: "center", gap: 30, opacity: frame >= fPra - 2 ? 1 : 0, scale: String(popSpring(frame, fps, fPra - 2)) }}>
        <CalendarIcon size={170} year={frame >= f28 ? "2028" : "····"} color={BLUE} />
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 70, lineHeight: 1.02, color: "#fff", textShadow: `0 6px 0 ${C.ink}` }}>PRÁCTICAS DE VERANO</div>
          <div style={{ display: "flex", gap: 10 }}>
            {Array.from({ length: 8 }, (_, i) => {
              const gone = i >= 7 && frame >= f28 + 4;
              return (
                <div key={i} style={{ width: 46, height: 46, borderRadius: 10, background: gone ? "transparent" : GS_L, border: gone ? `4px dashed ${DOWN_L}` : `4px solid ${C.ink}`, opacity: frame >= fPra + i ? 1 : 0 }} />
              );
            })}
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1138, display: "flex", justifyContent: "center", opacity: frame >= f28 + 4 ? 1 : 0 }}>
        <Slam at={f28 + 4} from={2.4} dur={5} rotate={-5}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 70, lineHeight: 1.12, color: "#fff", background: DOWN_GRAD, padding: "0 30px 4px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${DOWN}aa`, whiteSpace: "nowrap" }}>
            MENOS PLAZAS EN 2028
          </div>
        </Slam>
      </div>
      <Shockwave at={f28 + 6} x={540} y={1180} color={DOWN_L} max={360} />
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(3,6,14,0) 66%, rgba(3,6,14,0.7) 75%, rgba(3,6,14,0.85) 100%)" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — «la IA no cierra la puerta» (la puerta amaga con cerrarse y se queda abierta), «sube el listón» (el
//    listón sube) y el consejo «si estudias finanzas, aprende a usarla ya»
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("opinion", q, startMs, n);
  const fCie = Math.max(0, w("cierra") - 2);
  const fPue = w("puerta") - 2;
  const fSub = w("sube") - 2;
  const fLis = w("liston") - 2;
  const fEst = w("estudias") - 2;
  const fApr = w("aprende") - 2;
  const fYa = w("ya") - 2;
  const sh = useShake(fLis + 2, 8, 12);
  const shY = useShake(fYa + 2, 8, 12);
  // la puerta: abierta → amaga con cerrarse en «cierra» → se vuelve a abrir en «puerta»
  const doorAng = interpolate(frame, [0, 10, fCie, fCie + 6, fPue, fPue + 8], [8, 62, 62, 22, 22, 66], { ...clamp, easing: EASE_MOVE });
  const barY = interpolate(frame, [fSub, fLis + 6], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shY.x}px ${sh.y + shY.y}px`, scale: String(punch(frame, fps, fLis + 2, 0.03) * punch(frame, fps, fYa + 2, 0.03)) }}>
      <AbsoluteFill style={{ filter: "blur(3px)", scale: "1.05" }}>
        <UhdPhoto dir={IMG} name="torre" dur={dur} zoom={[1.15, 1.28]} par={[0, 0]} dim={0.62} tint={BLUE} />
      </AbsoluteFill>
      <Embers n={14} seed="gso" size={0.5} opacity={0.4} speed={0.5} palette={ICE} />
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
      {/* la puerta que no se cierra */}
      <div style={{ position: "absolute", left: 120, top: 370, width: 300, height: 430, opacity: frame >= 2 ? 1 : 0, scale: String(popSpring(frame, fps, 2)) }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "16px 16px 0 0", background: `radial-gradient(ellipse at 50% 60%, #FFF6D6 0%, ${GOLD} 45%, #B9791A 100%)`, boxShadow: `0 0 80px ${GOLD}aa` }} />
        <div style={{ position: "absolute", inset: -14, borderRadius: "22px 22px 0 0", border: `14px solid #1B2A44`, borderBottom: "none" }} />
        <div style={{ position: "absolute", inset: 0, perspective: 900 }}>
          <div style={{ position: "absolute", inset: 0, transformOrigin: "0% 50%", transform: `rotateY(${-doorAng}deg)`, background: "linear-gradient(90deg, #2F4F7A, #1F3658)", border: `5px solid ${C.ink}`, borderRadius: "10px 10px 0 0" }}>
            <div style={{ position: "absolute", left: 30, right: 30, top: 34, height: 150, border: `5px solid #5E82B5`, borderRadius: 8 }} />
            <div style={{ position: "absolute", left: 30, right: 30, top: 214, height: 180, border: `5px solid #5E82B5`, borderRadius: 8 }} />
            <div style={{ position: "absolute", right: 22, top: 210, width: 22, height: 22, borderRadius: 11, background: GOLD, border: `3px solid ${C.ink}` }} />
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 470, top: 420, width: 520, display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 64, lineHeight: 1.04, color: "#fff", textShadow: `0 6px 0 ${C.ink}`, opacity: frame >= fCie - 4 ? 1 : 0, scale: String(popSpring(frame, fps, fCie - 4)), transformOrigin: "0 50%" }}>
          LA IA NO CIERRA
        </div>
        <div style={{ alignSelf: "flex-start", fontFamily: FONT_HEAD, fontSize: 74, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, #FFF6D6, ${GOLD})`, padding: "0 24px 4px", borderRadius: 14, border: `5px solid ${C.ink}`, rotate: "-3deg", boxShadow: `0 8px 0 ${C.ink}`, opacity: frame >= fPue ? 1 : 0, scale: String(popSpring(frame, fps, fPue)) }}>
          LA PUERTA
        </div>
      </div>
      {/* el listón sube */}
      <div style={{ position: "absolute", left: 140, right: 140, top: 830, height: 190, opacity: frame >= fSub - 4 ? 1 : 0, scale: String(popSpring(frame, fps, fSub - 4)) }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 26, height: 190, borderRadius: 8, background: "#E8EEF8", border: `4px solid ${C.ink}` }} />
        <div style={{ position: "absolute", right: 0, top: 0, width: 26, height: 190, borderRadius: 8, background: "#E8EEF8", border: `4px solid ${C.ink}` }} />
        <div style={{ position: "absolute", left: 10, right: 10, top: 150 - barY * 130, height: 30, borderRadius: 15, background: `repeating-linear-gradient(90deg, ${DOWN} 0 60px, #fff 60px 120px)`, border: `4px solid ${C.ink}`, boxShadow: `0 0 ${20 + 30 * barY}px ${GOLD}` }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center", opacity: frame >= fLis ? 1 : 0 }}>
          <Slam at={fLis} from={2.2} dur={5} rotate={-4}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 70, lineHeight: 1.12, color: "#fff", background: `linear-gradient(90deg, ${BLUE}, #0757A8)`, padding: "0 28px 4px", borderRadius: 14, boxShadow: `0 8px 0 ${C.ink}, 0 0 40px ${BLUE}aa`, whiteSpace: "nowrap" }}>
              ▲ SUBE EL LISTÓN
            </div>
          </Slam>
        </div>
      </div>
      {/* el consejo */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1048, display: "flex", justifyContent: "center" }}>
        <Pill at={fEst} size={36} border={GOLD} glow={GOLD}>
          SI ESTUDIAS FINANZAS…
        </Pill>
      </div>
      <div style={{ position: "absolute", left: 540, top: 1172, width: 0, height: 0 }}>
        <Starburst at={fApr + 2} r={280} color={GOLD} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1126, display: "flex", justifyContent: "center", opacity: frame >= fApr ? 1 : 0 }}>
        <Slam at={fApr} from={2.5} dur={5} rotate={5}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 82, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, #CFF7DC, ${YES})`, padding: "0 30px 4px", borderRadius: 16, rotate: "-2deg", border: `6px solid ${C.ink}`, boxShadow: `0 10px 0 ${C.ink}`, whiteSpace: "nowrap" }}>
            APRENDE A USARLA <span style={{ opacity: frame >= fYa ? 1 : 0.3 }}>YA</span>
          </div>
        </Slam>
      </div>
      <Sparks at={fYa + 2} x={860} y={1180} n={22} seed="gsy" speed={22} colors={["#FFFFFF", GOLD, YES]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿Crees que la IA quitará empleos de entrada? placa de Goldman Sachs frente al núcleo de IA en 3D + toque
//    en SÍ y en NO
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fEmp = w("empleos") - 2;
  const fEnt = w("entrada") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const tapA = fEnt + 2; // toca el SÍ
  const tapB = tapA + 10; // y el NO (antes de que entre «TE LEO EN COMENTARIOS»): no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fEnt - 6, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fEnt - 6, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  const line2 = Math.max(2, fEmp - 2);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="torre" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.56} tint={BLUE} />
      <Embers n={18} seed="gsz" size={0.55} opacity={0.45} speed={0.7} palette={ICE} />
      <AiImageNote top={192} />
      <Bar active={4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center" }}>
        <MaskLine delay={0} size={84} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22 }}>
          ¿Crees que la IA quitará
        </MaskLine>
        <MaskLine delay={line2} size={84} color={BLUE_L} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22, opacity: frame > line2 ? 1 : 0 }}>
          empleos de entrada?
        </MaskLine>
      </div>
      {/* placa de Goldman Sachs frente al núcleo de IA en 3D */}
      <Stage3D top={460} height={430} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={BLUE_L}>
        <Hero3D at={-6} spin={0} sway={0.4} float={0.06} turn={-1.4} position={[-2.0, 0, 0]}>
          <GsTile3D size={2.9} />
        </Hero3D>
        <Hero3D at={-2} spin={0} sway={0.5} float={0.06} turn={-1.6} position={[2.0, 0, 0]}>
          <NeuralCore3D at={-2} accent={BLUE} light={BLUE_L} radius={1.35} />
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
      <Shockwave at={tapA} x={300} y={995} color="#9BE7A9" max={260} width={18} />
      <Shockwave at={tapB} x={780} y={995} color={NO_L} max={260} width={18} />
      {frame >= fEnt - 6 && frame < tapB + 16 ? <Tap x={tx} y={ty} down={(frame >= tapA - 2 && frame < tapA + 4) || (frame >= tapB - 2 && frame < tapB + 4)} opacity={interpolate(frame, [tapB + 8, tapB + 16], [1, 0], clamp)} /> : null}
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
      <div style={{ position: "absolute", left: 50, right: 50, top: 1226, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 19, lineHeight: 1.3, color: "#fff", opacity: lerp(frame, 10, 20, 0, 0.8) }}>
        Fuentes: Bloomberg (11 dic. 2026), recogido por Bloomberg Línea, Yahoo Finance e IBTimes
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#03060d" }}>
    <UhdPhoto dir={IMG} name="torre" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.42} tint={BLUE} />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 260px 60px rgba(255,40,60,0.35)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 22 }}>
        <MetalText text="GOLDMAN SACHS" size={136} top="#FFFFFF" mid={GS_L} bot={BLUE} shineAt={-100} glow={BLUE} />
      </div>
    </div>
    <Stage3D left={40} top={560} width={1000} height={470} fov={30} camera={[0, 0.4, 10]} fade={0} accent={BLUE} light={BLUE_L}>
      <Hero3D at={-60} spin={0} float={0} position={[-2.15, 0.1, 0.3]} rotation={[0.06, 0.34, 0]}>
        <GsTile3D size={3.3} />
      </Hero3D>
      <Hero3D at={-60} spin={0} float={0} position={[2.3, -1.5, 0]} rotation={[0.12, 0.42, 0]} scale={0.95}>
        <Bars3D values={[1, 0.9]} from={[0, 1]} at={-60} stagger={2} colors={[BLUE_L, DOWN]} maxH={2.6} gap={1.6} barW={1.1} arrow="down" arrowAt={-50} />
      </Hero3D>
      <Glow3D color={BLUE} size={6} position={[0, 0, -1]} opacity={0.5} />
    </Stage3D>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1070, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 104, lineHeight: 1.1, color: "#fff", background: DOWN_GRAD, padding: "0 38px 6px", borderRadius: 24, rotate: "-3deg", boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${DOWN}aa`, whiteSpace: "nowrap" }}>
        {"–10 % JÚNIORS"}
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 60, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, #FFFFFF, ${BLUE_L})`, padding: "0 34px 4px", borderRadius: 16, rotate: "2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${BLUE}aa`, whiteSpace: "nowrap" }}>
        POR LA INTELIGENCIA ARTIFICIAL
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", opacity: 0.8 }}>NOTICIA IA · EN MENOS DE 1 MINUTO</div>
    <AiImageNote top={1662} text="IMAGEN DE FONDO GENERADA CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, Enter: barsDown, overlap: TEAR, sfx: null },
  { key: "informe", firstSeg: "informe", C: Informe, Enter: barsUp, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: barsDown, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: barsUp, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: barsDown, overlap: TEAR, sfx: null },
];

const CUT_SFX: Record<string, string> = {
  lema: TRANS_SFX.bars,
  informe: TRANS_SFX.bars,
  util: TRANS_SFX.bars,
  opinion: TRANS_SFX.bars,
  cierre: TRANS_SFX.bars,
};

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const cTap = at("cierre", "entrada"); // = tapA de la escena (fEnt + 2)
  return (
    <>
      {/* gancho: barras que caen + golpe, la placa que gira, los banqueros, «−10 %» y «IA» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.bars} volume={0.42} />
      <Sfx at={at("hook", "estudia")} src="whoosh" volume={0.26} />
      <Sfx at={at("hook", "contratar") - 2} src="pop" volume={0.26} />
      <Sfx at={at("hook", "10") - 6} src="riser" volume={0.2} />
      <Sfx at={at("hook", "10")} src="impact" volume={0.42} />
      <Sfx at={at("hook", "10") + 4} src="whoosh_down" volume={0.3} />
      <Sfx at={at("hook", "inteligencia")} src="glitch" volume={0.3} />
      {/* corte «bars» en cada cambio de escena */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("informe") + 14} src="stamp" volume={0.4} />
      <Sfx at={at("informe", "bloomberg") - 2} src="pop" volume={0.28} />
      <Sfx at={at("informe", "adelanto") + 14} src="bars" volume={0.26} />
      <Sfx at={at("informe", "responde") - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("informe", "importantes")} src="ding" volume={0.26} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "asesoria") - 2} src="blip" volume={0.28} />
      <Sfx at={at("util", "financiacion") - 2} src="blip" volume={0.28} />
      <Sfx at={at("util", "trading") - 2} src="tick" volume={0.3} />
      <Sfx at={at("util", "2028") + 4} src="stamp" volume={0.4} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "cierra")} src="whoosh_down" volume={0.28} />
      <Sfx at={at("opinion", "puerta")} src="whoosh" volume={0.26} />
      <Sfx at={at("opinion", "sube") - 2} src="riser" volume={0.2} />
      <Sfx at={at("opinion", "liston")} src="impact" volume={0.34} />
      <Sfx at={at("opinion", "estudias") - 2} src="pop" volume={0.26} />
      <Sfx at={at("opinion", "aprende")} src="shimmer" volume={0.3} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 10} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
