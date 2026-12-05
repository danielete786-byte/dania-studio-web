/**
 * HISTORIA: «Drake es el Capitán X de Fortnite y hoy da un concierto en directo para cerrar el capítulo 7»
 * (Videojuegos · 5 dic 2026).
 * - Epic Games confirmó que Drake es el Capitán X y encabeza «Out of Time», el evento en directo que cierra el
 *   Capítulo 7 de Fortnite (Kotaku en español, The Loadout, Beebom, Sportskeeda, HardwarePremium).
 * - Sábado 5 de diciembre a las 20:00 (hora peninsular, 14:00 ET); la experiencia se abre en Descubrir a las 19:20 y hay
 *   que estar dentro antes de que empiece. Recompensas: pantalla de carga «Out of Time» y un traje dorado del Capitán al
 *   azar (de los que no tengas).
 *
 * Estilo v2 tematizado (videojuegos + concierto): cortes «pixel» rosas (transitions.tsx), fotos UHD generadas con IA en
 * local (./img.sh: escenario, isla, reloj, tesoro; parallax 2.5D, photo.tsx), modelos 3D (models3d.tsx): logo de Fortnite
 * y de Epic Games en cromo, trofeo dorado y mando que pulsa «SÍ»; ecualizador de concierto, reloj 20:00 con línea
 * 19:20 → 20:00, cartas de recompensa y dos efectos gta-fx en español (sello «CONFIRMADO · Epic Games» y misión
 * «ENTRA ANTES DE LAS 20:00»). Logos reales: node src/tools/logos.mjs fortnite epicgames.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, GREEN, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Gamepad3D, Hero3D, Logo3D, Stage3D, Trophy3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { makeEnter, PixelBurst, TargetMark, TRANS_SFX } from "./transitions";

const IMG = "2026-12-05-videojuegos"; // fotos de ./img.sh stories/2026-12-05-videojuegos (prompts en script.json → "imagenes")

const DATE = "5 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="VIDEOJUEGOS" date={DATE} />;
const PINK = "#FF2E88";
const PINK_L = "#FF8FC2";
const GOLD = "#FFC94A";
const VIOLET = "#9B5CFF";
const NEON: [string, string, string] = ["#FFFFFF", PINK_L, PINK];
const GOLDS: [string, string, string] = ["#FFFFFF", "#FFE7A3", GOLD];

// transiciones del tema: píxeles rosas (videojuegos), hacia arriba o hacia abajo
const enterUp = makeEnter("pixel", 1, PINK, PINK_L);
const enterDown = makeEnter("pixel", -1, PINK, PINK_L);
const Open = makeEnter("pixel", 1, PINK, PINK_L, -3);

const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(28,6,24,0.84)",
  border = PINK_L,
  size = 40,
  glow = PINK,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", justifyContent: "center", opacity: frame >= at ? 1 : 0, scale: String(popSpring(frame, fps, at)), ...style }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: size, color: "#fff", background: bg, border: `3px solid ${border}`, padding: "10px 28px", borderRadius: 999, boxShadow: `0 0 34px ${glow}88`, whiteSpace: "nowrap" }}>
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
        <linearGradient id="fnEq" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={VIOLET} />
          <stop offset="0.55" stopColor={PINK} />
          <stop offset="1" stopColor="#FFFFFF" />
        </linearGradient>
        <filter id="fnEqGlow" x="-20%" y="-40%" width="140%" height="180%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
      {[0, 1].map((layer) =>
        Array.from({ length: n }, (_, i) => {
          const env = 1 - Math.abs(i - (n - 1) / 2) / ((n - 1) / 2) * 0.55;
          const beat = 0.35 + 0.65 * Math.abs(Math.sin(frame / (3 + random(`eqf${i}`) * 3) + random(`eqp${i}`) * 6));
          const bh = Math.max(8, h * env * beat * on * (1 + boost * 0.35));
          return (
            <rect
              key={`${layer}-${i}`}
              x={i * bw + bw * 0.16}
              y={h - bh}
              width={bw * 0.68}
              height={bh}
              rx={bw * 0.2}
              fill="url(#fnEq)"
              opacity={layer ? 1 : 0.55}
              filter={layer ? undefined : "url(#fnEqGlow)"}
            />
          );
        }),
      )}
      <rect x={0} y={h + 8} width={w} height={6} rx={3} fill={PINK_L} opacity={0.6 * on} />
    </svg>
  );
};

// =====================================================================
// 1. GANCHO — se abre con píxeles: logo de Fortnite en 3D, «DRAKE» metálico, «ES EL CAPITÁN X», ecualizador del concierto
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const fDrake = w("drake") - 1;
  const fCap = w("capitan") - 1;
  const fConc = w("concierto") - 1;
  const fDir = w("directo") - 1;
  const fCerrar = w("cerrar") - 1;
  const f7 = w("capitulo") - 1; // «capítulo 7» es una sola palabra en la línea de tiempo
  const shA = useShake(fCap, 10, 18);
  const shB = useShake(f7, 12, 22);
  const z = punch(frame, fps, fCap, 0.04) * punch(frame, fps, f7, 0.05);
  const split = frame >= fCap ? interpolate(frame, [fCap, fCap + 9], [16, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ background: "#0b0210" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="escenario" dur={dur} zoom={[1.08, 1.22]} par={[-30, 28]} dim={0.32} tint={PINK} />
          <Embers n={26} seed="fnh" size={0.75} opacity={0.6} speed={0.8} palette={NEON} />
          <Glint at={fCap + 2} color={PINK_L} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* logo real en 3D + «FORTNITE» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 232, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
              <div style={{ position: "relative", width: 150, height: 150, flex: "none" }}>
                <Stage3D width={230} height={230} left={-40} top={-40} fov={24} fade={0} accent={PINK} light={PINK_L}>
                  <Hero3D at={-8} spin={0} sway={0.5} flips={[fCap - 2]} float={0} turn={-1.2}>
                    <Logo3D slug="fortnite" size={3.4} material="brand" color="#FFFFFF" />
                  </Hero3D>
                </Stage3D>
              </div>
              <MetalText text="FORTNITE" size={150} top="#FFFFFF" mid="#FFD3EA" bot={PINK} shineAt={20} split={split * 0.5} glow={PINK} />
            </div>
          </Slam>
        </div>
        {/* «DRAKE» cae metálico y «ES EL CAPITÁN X» se estampa */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 410, display: "flex", justifyContent: "center", opacity: frame >= fDrake ? 1 : 0 }}>
          <Slam at={fDrake} from={2.4} dur={6}>
            <MetalText text="DRAKE" size={230} top="#FFFFFF" mid="#FFE7A3" bot={GOLD} shineAt={fDrake + 10} split={split} glow={GOLD} />
          </Slam>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 660, display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative" }}>
            <Starburst at={fCap} r={330} color={PINK_L} />
            <Slam at={fCap} from={3} dur={5} rotate={-10}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 104, lineHeight: 1.12, color: C.ink, background: C.yellow, padding: "0 40px 4px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)`, whiteSpace: "nowrap" }}>
                ES EL CAPITÁN X
              </div>
            </Slam>
          </div>
        </div>
        {/* ecualizador del concierto: entra con «concierto» y late más fuerte en «directo» */}
        <Equalizer at={fConc - 2} x={150} y={880} w={780} h={190} boost={frame >= fDir ? interpolate(frame, [fDir, fDir + 6, fDir + 16], [0, 1, 0.4], clamp) : 0} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1112 }}>
          <Pill at={fConc} size={44}>
            <span style={{ color: PINK_L }}>●</span> CONCIERTO EN DIRECTO · HOY
          </Pill>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1196, display: "flex", justifyContent: "center", opacity: frame >= fCerrar ? 1 : 0 }}>
          <Slam at={fCerrar} from={2} dur={5} rotate={6}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 58, color: "#fff", background: PINK, padding: "0 26px 2px", borderRadius: 12, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px ${PINK}` }}>
              ADIÓS AL CAPÍTULO 7
            </div>
          </Slam>
        </div>
        <Shockwave at={fCap} x={540} y={720} color={PINK_L} />
        <Sparks at={fDrake} x={540} y={520} n={34} seed="fdr" speed={28} colors={["#FFFFFF", "#FFE7A3", GOLD, PINK_L]} />
        <PixelBurst at={f7} x={810} y={1230} seed="f7" colors={[PINK, PINK_L, "#FFFFFF", VIOLET]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="5 DIC 2026" />
      </div>
      <WhiteFlash at={fCap} peak={0.35} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (reloj sobre la isla)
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
        <UhdPhoto dir={IMG} name="isla" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={PINK} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <defs>
            <filter id="fnLemaGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
          </defs>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#1a0418" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#3a0d33" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={PINK} strokeWidth="44" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" filter="url(#fnLemaGlow)" opacity={0.75} />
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
      <PixelBurst at={fMenos - 2} x={540} y={1130} seed="lmfn" colors={[PINK, PINK_L, "#FFFFFF", VIOLET]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. QUIÉN — logo de Epic en 3D, sello «CONFIRMADO» (gta-fx) y «ESTRELLA DEL EVENTO FINAL: OUT OF TIME»
// =====================================================================
const Quien: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("quien", q, startMs);
  const fEpic = w("epic") - 2;
  const fConf = w("confirmado") - 2;
  const fEst = w("estrella") - 1;
  const fFin = w("final") - 1;
  const sh = useShake(fEst, 9, 14);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="isla" dur={dur} zoom={[1.06, 1.18]} par={[24, -22]} dim={0.4} tint={VIOLET} />
      <AiImageNote top={192} />
      <Bar active={1} />
      <Stage3D top={232} height={360} fov={26} camera={[0, 0, 10]} fade={0} accent={PINK} light={PINK_L}>
        <Hero3D at={fEpic} spin={0} sway={0.45} flips={[fConf]} float={0.06} turn={-2}>
          <Logo3D slug="epicgames" size={3.2} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 0, right: 0, top: 600 }}>
        <Pill at={fEpic + 4} size={38} bg="rgba(10,10,18,0.85)" border="#ffffff">
          <span style={{ display: "inline-flex", alignItems: "center", gap: 14 }}>
            <BrandLogo slug="epicgames" size={40} />
            EPIC GAMES LO CONFIRMA
          </span>
        </Pill>
      </div>
      {/* «el rapero es la estrella del gran evento final»: tarjeta del evento con su nombre oficial */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 700, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <div style={{ opacity: frame >= fEst - 2 ? 1 : 0, scale: String(popSpring(frame, fps, fEst - 2)), fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: GOLD, letterSpacing: "0.08em" }}>
          ★ ESTRELLA DEL EVENTO FINAL ★
        </div>
        <div style={{ position: "relative", opacity: frame >= fEst ? 1 : 0 }}>
          <TargetMark at={fEst} size={330} color={PINK} light={PINK_L} style={{ left: "50%", top: "50%", marginLeft: -165, marginTop: -165 }} />
          <Slam at={fEst} from={2.6} dur={6} rotate={-4}>
            <MetalText text="OUT OF TIME" size={150} top="#FFFFFF" mid="#FFD3EA" bot={PINK} shineAt={fEst + 10} glow={PINK} />
          </Slam>
        </div>
        <div style={{ opacity: frame >= fFin ? 1 : 0, scale: String(popSpring(frame, fps, fFin)), fontFamily: FONT_HEAD, fontSize: 52, color: "#fff", background: VIOLET, padding: "0 22px 2px", borderRadius: 12, boxShadow: `0 6px 0 ${C.ink}, 0 0 30px ${VIOLET}` }}>
          CIERRA EL CAPÍTULO 7
        </div>
      </div>
      {/* tarjeta + sello «CONFIRMADO · Epic Games» (gta-fx, traducido); se funde antes de «estrella» para dejar paso al evento */}
      <AbsoluteFill style={{ opacity: interpolate(frame, [fEst - 7, fEst - 1], [1, 0], clamp) }}>
        <GtaFx name="fn-confirmado" from={fConf} durationInFrames={Math.max(1, fEst - fConf)} style={{ translate: "0 -90px" }} />
      </AbsoluteFill>
      <Sparks at={fEst} x={540} y={830} n={30} seed="qe" speed={26} colors={["#FFFFFF", PINK_L, PINK, GOLD]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. HORA — misión «ENTRA ANTES DE LAS 20:00» (gta-fx), reloj 20:00 y línea 19:20 → 20:00
// =====================================================================
const TL_X0 = 150;
const TL_W = 780;
const TL_Y = 1056;
const Hora: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hora", q, startMs);
  const fEmp = w("empieza") - 2;
  const f20 = w("20") - 2;
  const fPen = w("peninsular") - 2;
  const fAntes = w("antes") - 2;
  const fAbre = w("abre") - 2;
  const f19 = w("19") - 2;
  const sh = useShake(f20, 10, 16);
  const fill = interpolate(frame, [f19 + 4, f19 + 34], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const blink = 0.55 + 0.45 * Math.sin(frame / 3);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, f20, 0.05)) }}>
      <UhdPhoto dir={IMG} name="reloj" dur={dur} zoom={[1.05, 1.2]} par={[-24, 26]} dim={0.38} tint={PINK} />
      <AiImageNote top={192} />
      <Bar active={2} />
      {/* misión GTA traducida: «NUEVA MISIÓN · ENTRA ANTES DE LAS 20:00» */}
      <GtaFx name="fn-mision" from={Math.max(0, fEmp - 4)} style={{ translate: "0 -50px" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", opacity: frame >= f20 ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={f20} r={360} color={PINK_L} />
          <Slam at={f20} from={2.8} dur={6} rotate={-5}>
            <MetalText text="20:00" size={250} top="#FFFFFF" mid="#FFD3EA" bot={PINK} shineAt={f20 + 10} glow={PINK} />
          </Slam>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 860 }}>
        <Pill at={fPen} size={40}>
          HORA PENINSULAR · HOY
        </Pill>
      </div>
      {/* línea de tiempo: se abre a las 19:20 y empieza a las 20:00 */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: frame >= fAntes ? 1 : 0, scale: String(popSpring(frame, fps, fAntes)), transformOrigin: "540px 1040px" }}>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <linearGradient id="fnTl" x1="0" x2="1">
              <stop offset="0" stopColor={GREEN} />
              <stop offset="1" stopColor={PINK} />
            </linearGradient>
          </defs>
          <rect x={TL_X0 - 8} y={TL_Y - 8} width={TL_W + 16} height={56} rx={28} fill="rgba(20,4,18,0.85)" stroke="rgba(255,143,194,0.7)" strokeWidth={4} />
          <rect x={TL_X0} y={TL_Y} width={TL_W * fill} height={40} rx={20} fill="url(#fnTl)" />
          <circle cx={TL_X0} cy={TL_Y + 20} r={30} fill={GREEN} stroke="#fff" strokeWidth={6} opacity={frame >= f19 ? 1 : 0.35} />
          <circle cx={TL_X0 + TL_W} cy={TL_Y + 20} r={30} fill={PINK} stroke="#fff" strokeWidth={6} opacity={0.6 + 0.4 * blink} />
        </svg>
        <div style={{ position: "absolute", left: TL_X0 - 120, width: 240, top: TL_Y + 66, textAlign: "center", opacity: frame >= f19 ? 1 : 0.4 }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 74, color: "#fff", lineHeight: 1 }}>19:20</div>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 28, color: GREEN }}>SE ABRE</div>
        </div>
        <div style={{ position: "absolute", left: TL_X0 + TL_W - 120, width: 240, top: TL_Y + 66, textAlign: "center" }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 74, color: "#fff", lineHeight: 1 }}>20:00</div>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 28, color: PINK_L }}>EMPIEZA</div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: TL_Y - 78, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 36, color: C.yellow, opacity: frame >= fAntes ? 1 : 0 }}>
          ▼ ENTRA ANTES DE QUE EMPIECE ▼
        </div>
      </div>
      <Shockwave at={f20} x={540} y={700} color={PINK_L} />
      <PixelBurst at={fAbre} x={TL_X0} y={TL_Y + 20} seed="ab" colors={[GREEN, "#FFFFFF", PINK_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. PREMIO — trofeo dorado en 3D y dos cartas de recompensa (pantalla de carga + traje dorado al azar)
// =====================================================================
const RewardCard: React.FC<{ at: number; x: number; title: string; sub: string; children: React.ReactNode; color: string; shuffle?: number }> = ({ at, x, title, sub, children, color, shuffle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - at;
  const flip = interpolate(t, [0, 10], [90, 0], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const shake = shuffle !== undefined && frame >= shuffle && frame < shuffle + 18 ? Math.sin((frame - shuffle) * 2.2) * 6 : 0;
  return (
    <div style={{ position: "absolute", left: x, top: 760, width: 380, height: 430, opacity: t >= 0 ? 1 : 0, scale: String(popSpring(frame, fps, at)), transform: `perspective(900px) rotateY(${flip}deg)`, rotate: `${shake}deg` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 26, background: "linear-gradient(160deg, rgba(40,8,36,0.92), rgba(12,4,16,0.92))", border: `4px solid ${color}`, boxShadow: `0 0 40px ${color}88, inset 0 0 40px ${color}33` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 22, display: "flex", justifyContent: "center" }}>{children}</div>
      <div style={{ position: "absolute", left: 16, right: 16, top: 272, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 50, lineHeight: 1.02, color: "#fff" }}>{title}</div>
      <div style={{ position: "absolute", left: 16, right: 16, top: 372, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 26, color }}>{sub}</div>
    </div>
  );
};

const Premio: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("premio", q, startMs);
  const fSolo = w("solo") - 2;
  const fDentro = w("dentro") - 2;
  const fPant = w("pantalla") - 2;
  const fTraje = w("traje") - 2;
  const fDor = w("dorado") - 1;
  const fAzar = w("azar") - 2;
  const sh = useShake(fDor, 9, 14);
  const qHue = frame >= fAzar ? Math.floor((frame - fAzar) / 3) % 3 : 0;
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="tesoro" dur={dur} zoom={[1.04, 1.18]} par={[26, -24]} dim={0.4} tint={GOLD} />
      <AiImageNote top={192} />
      <Bar active={3} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
        <Pill at={fSolo} size={40} border={GOLD} glow={GOLD}>
          SOLO POR ESTAR DENTRO
        </Pill>
      </div>
      <Stage3D top={306} height={460} fov={28} camera={[0, 0.25, 10]} fade={0} accent={GOLD} light="#FFE7A3">
        <Hero3D at={fDentro} spin={0.03} float={0.08} turn={-2.4} scale={1.3}>
          <Trophy3D at={fDentro} accent={GOLD} />
        </Hero3D>
      </Stage3D>
      <RewardCard at={fPant} x={70} title="PANTALLA DE CARGA" sub="«OUT OF TIME»" color={PINK_L}>
        <div style={{ width: 300, height: 190, borderRadius: 14, overflow: "hidden", border: "4px solid #fff", position: "relative", background: `linear-gradient(135deg, ${VIOLET}, ${PINK} 60%, ${GOLD})` }}>
          <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(90deg, rgba(255,255,255,0.10) 0 2px, transparent 2px 22px)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 58, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 52, color: "#fff", textShadow: `0 4px 0 ${C.ink}` }}>OUT OF TIME</div>
          <div style={{ position: "absolute", left: 18, right: 18, bottom: 16, height: 12, borderRadius: 6, background: "rgba(0,0,0,0.45)" }}>
            <div style={{ width: `${interpolate(frame, [fPant + 6, fPant + 40], [5, 100], clamp)}%`, height: "100%", borderRadius: 6, background: "#fff" }} />
          </div>
        </div>
      </RewardCard>
      <RewardCard at={fTraje} x={630} title="TRAJE DORADO" sub="DEL CAPITÁN · AL AZAR" color={GOLD} shuffle={fAzar}>
        <div style={{ width: 300, height: 190, borderRadius: 14, position: "relative", display: "flex", alignItems: "center", justifyContent: "center", background: "radial-gradient(circle at 50% 40%, rgba(255,231,163,0.55), rgba(40,20,0,0.2) 70%)" }}>
          <svg width={150} height={180} viewBox="0 0 150 180">
            <defs>
              <linearGradient id="fnGold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#FFF4C8" />
                <stop offset="0.5" stopColor={GOLD} />
                <stop offset="1" stopColor="#B7791F" />
              </linearGradient>
            </defs>
            {/* silueta genérica de un traje (sin rostro) */}
            <circle cx={75} cy={34} r={26} fill="url(#fnGold)" />
            <path d="M 30 70 Q 75 54 120 70 L 132 150 L 104 150 L 98 104 L 96 178 L 54 178 L 52 104 L 46 150 L 18 150 Z" fill="url(#fnGold)" />
          </svg>
          <div style={{ position: "absolute", fontFamily: FONT_HEAD, fontSize: 120, color: ["#fff", C.ink, PINK][qHue], textShadow: "0 4px 18px rgba(0,0,0,0.6)", opacity: frame >= fAzar ? 1 : 0, scale: String(popSpring(frame, fps, fAzar)) }}>?</div>
        </div>
      </RewardCard>
      <Sparks at={fDor} x={820} y={900} n={34} seed="pdor" speed={26} colors={["#FFFFFF", "#FFE7A3", GOLD]} />
      <Sparks at={fDentro} x={540} y={520} n={26} seed="pdt" speed={22} colors={["#FFFFFF", "#FFE7A3", GOLD]} />
      <Embers n={18} seed="pre" size={0.6} opacity={0.55} speed={0.6} palette={GOLDS} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿vas a estar en el concierto? + mando en 3D que pulsa «SÍ»
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fConc = w("concierto") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const fTap = fConc + 12;
  const tx = lerp(frame, fConc - 4, fTap - 2, 960, 330, EASE_MOVE);
  const ty = lerp(frame, fConc - 4, fTap - 2, 1250, 990, EASE_MOVE);
  const press = interpolate(frame, [fTap - 2, fTap, fTap + 3, fTap + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="escenario" dur={dur} zoom={[1.2, 1.3]} par={[22, -22]} pan={[0, -40]} dim={0.42} tint={PINK} />
      <AiImageNote top={192} />
      <Bar active={4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center" }}>
        <MaskLine delay={0} size={118} shadow={C.ink}>
          ¿Vas a estar
        </MaskLine>
        <MaskLine delay={4} size={118} color={PINK_L} shadow={C.ink}>
          en el concierto?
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
      {frame >= fConc - 4 && frame < fTap + 16 ? (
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
      <div style={{ position: "absolute", left: 60, right: 60, top: 1232, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 20, color: "#fff", opacity: lerp(frame, 10, 20, 0, 0.78) }}>
        Fuente: Epic Games (vía Kotaku, The Loadout y Beebom) · hora peninsular española
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#0b0210" }}>
    <UhdPhoto dir={IMG} name="escenario" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.2} tint={PINK} />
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
        <MetalText text="DRAKE" size={300} top="#FFFFFF" mid="#FFE7A3" bot={GOLD} shineAt={-100} glow={GOLD} />
      </div>
      <div style={{ marginTop: 4, fontFamily: FONT_HEAD, fontSize: 124, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 42px 4px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)`, whiteSpace: "nowrap" }}>
        ES EL CAPITÁN X
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1290, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_HEAD, fontSize: 84, color: "#fff", background: PINK, padding: "4px 34px 8px", borderRadius: 20, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${PINK}` }}>
        CONCIERTO HOY · 20:00
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1450, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 38, color: "#fff" }}>
      ADIÓS AL CAPÍTULO 7 · HORA PENINSULAR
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
  { key: "quien", firstSeg: "quien", C: Quien, Enter: enterDown, overlap: TEAR, sfx: null },
  { key: "hora", firstSeg: "hora", C: Hora, Enter: enterUp, overlap: TEAR, sfx: null },
  { key: "premio", firstSeg: "premio", C: Premio, Enter: enterDown, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: enterUp, overlap: TEAR, sfx: null },
];

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  return (
    <>
      {/* gancho: píxeles + golpe, «DRAKE», «ES EL CAPITÁN X», concierto y «CAPÍTULO 7» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.pixel} volume={0.45} />
      <Sfx at={at("hook", "drake") - 2} src="whoosh" volume={0.3} />
      <Sfx at={at("hook", "drake")} src="impact" volume={0.38} />
      <Sfx at={at("hook", "capitan") - 1} src="stamp" volume={0.42} />
      <Sfx at={at("hook", "concierto") - 2} src="riser" volume={0.22} />
      <Sfx at={at("hook", "directo") - 1} src="pop" volume={0.3} />
      <Sfx at={at("hook", "cerrar") - 1} src="stamp" volume={0.36} />
      <Sfx at={at("hook", "capitulo") - 1} src="impact" volume={0.4} />
      {/* corte en cada cambio de escena: píxeles */}
      {["lema", "quien", "hora", "premio", "cierre"].map((id) => (
        <Sfx key={id} at={sceneF(id) - 1} src={TRANS_SFX.pixel} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={at("quien", "epic") - 2} src="whoosh" volume={0.3} />
      <Sfx at={at("quien", "confirmado") - 1} src="stamp" volume={0.4} />
      <Sfx at={at("quien", "estrella") - 1} src="impact" volume={0.38} />
      <Sfx at={at("quien", "final") - 1} src="pop" volume={0.3} />
      <Sfx at={at("hora", "empieza") - 4} src="whoosh" volume={0.28} />
      <Sfx at={at("hora", "20") - 2} src="impact" volume={0.42} />
      <Sfx at={at("hora", "peninsular") - 2} src="pop" volume={0.28} />
      <Sfx at={at("hora", "antes") - 2} src="riser" volume={0.22} />
      {[0, 4, 8, 12, 16, 20].map((k) => (
        <Sfx key={k} at={at("hora", "19") + 2 + k} src="tick" volume={0.25} />
      ))}
      <Sfx at={at("premio", "solo") - 2} src="pop" volume={0.3} />
      <Sfx at={at("premio", "dentro") - 2} src="ding" volume={0.3} />
      <Sfx at={at("premio", "pantalla") - 2} src="whoosh" volume={0.3} />
      <Sfx at={at("premio", "traje") - 2} src="whoosh" volume={0.3} />
      <Sfx at={at("premio", "dorado") - 1} src="cash" volume={0.35} />
      <Sfx at={at("premio", "azar") - 2} src="glitch" volume={0.22} />
      <Sfx at={at("cierre", "concierto") + 10} src="lock" volume={0.4} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
