/**
 * HISTORIA: «OpenAI se estanca: según el Wall Street Journal, ingresa un 20 % menos de lo previsto» (Noticia IA · 5 dic 2026).
 * - The Wall Street Journal (4 dic 2026, fuentes conocedoras): OpenAI cerró noviembre con unos ingresos anualizados de
 *   ~50.000 millones de dólares, casi igual que dos meses antes y casi un 20 % por debajo de su objetivo interno del trimestre.
 *   OpenAI no ha comentado las cifras. (The Next Web, Yahoo Finance, AOL/Motley Fool, WinBuzzer)
 * - Las acciones de IA cayeron ese día: Nvidia llegó a caer ~7 % (también pesó el retraso de su informe 10-Q) y CoreWeave,
 *   Nebius o IREN, más de un 10 %. Preocupa que el gasto en computación de OpenAI supere a sus ingresos.
 *
 * Estilo v2 tematizado (bolsa + IA): ciudad financiera de neón dibujada (parallax, luz, partículas y un gráfico rojo que cae
 * en el cielo), apertura con glitch digital (IA) y cortes con velas de bolsa que suben o caen (transitions.tsx), barra de
 * ingresos que se queda corta con flechas ▼ en vez de arañazos, contador, caída en bolsa, balanza del gasto,
 * burbuja que tiembla y dos efectos gta-fx en español (tarjeta «SEGÚN EL WSJ» y misión «CUADRAR LAS CUENTAS»).
 * Logos reales con BrandLogo (node src/tools/logos.mjs openai nvidia): símbolo de OpenAI y ojo de Nvidia.
 * v3 (5 dic, «modelos en 3D tematizados … con imágenes en ultra HD hiperrealistas»): 4 fotos generadas con IA en local
 * (./img.sh: skyline, datacenter, trading, obra; 2160×3840 con parallax 2.5D, photo.tsx) como mundo de cada escena y
 * modelos 3D (models3d.tsx): logo de OpenAI en cromo, pilas de monedas con la pila del objetivo en rojo, barras que se
 * hunden y una burbuja iridiscente que tiembla.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, GREEN, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Bubble3D, Coins3D, Hero3D, Logo3D, project3D, Stage3D, V3, Bars3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { ArrowMark, Glitchy, makeEnter, TRANS_SFX } from "./transitions";

const IMG = "2026-12-05-ia"; // fotos de ./img.sh stories/2026-12-05-ia (prompts en script.json → "imagenes")

const DATE = "5 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="NOTICIA IA" date={DATE} />;
const BLUE = C.nv;
const ICE = C.nvLight;
const RED = "#FF3B4E";
const RED_L = "#FF8A95";
const COOL: [string, string, string] = ["#FFFFFF", "#9CC9FF", "#0B84F3"];

// transiciones del tema: velas de bolsa que suben (escenas neutras) o caen en rojo (bolsa y miedo); apertura con glitch de IA
const enterUp = makeEnter("bars", 1, BLUE, ICE);
const enterDown = makeEnter("bars", -1, BLUE, ICE);
const Open = makeEnter("glitch", 1, BLUE, ICE, -3);

// =====================================================================
// MUNDO: distrito financiero de neón de noche (parallax), resplandor, rayos, estelas de coches,
// gráfico rojo holográfico que cae en el cielo y partículas (dibujo propio)
// =====================================================================
type Bld = { x: number; w: number; h: number };
const city = (seed: string, n: number, x0: number, step: number, hMin: number, hMax: number, wMin: number, wMax: number): Bld[] =>
  Array.from({ length: n }, (_, i) => ({
    x: x0 + i * step + random(`${seed}x${i}`) * step * 0.35,
    w: wMin + random(`${seed}w${i}`) * (wMax - wMin),
    h: hMin + random(`${seed}h${i}`) * (hMax - hMin),
  }));
const FAR_B = city("far", 34, -320, 80, 170, 430, 56, 104);
const MID_B = city("mid", 24, -320, 112, 280, 660, 86, 150);
const NEAR_B = city("near", 15, -320, 180, 420, 860, 140, 210);
const GLOW = { x: 540, y: 900 };
// gráfico «de bolsa» en el cielo: sube y se desploma (decorado, sin cifras)
const SKY_CHART = "M -40 520 L 90 470 L 180 500 L 280 420 L 360 450 L 450 380 L 540 410 L 610 560 L 690 520 L 770 680 L 850 650 L 930 820 L 1120 900";

const Towers: React.FC<{ b: Bld[]; base: number; fill: string; win: string; spire?: boolean }> = ({ b, base, fill, win, spire }) => (
  <g>
    {b.map((t, i) => (
      <g key={i}>
        <rect x={t.x} y={base - t.h} width={t.w} height={t.h + 400} fill={fill} />
        <rect x={t.x} y={base - t.h} width={t.w} height={t.h + 400} fill={`url(#${win})`} />
        {spire && i % 3 === 0 ? <rect x={t.x + t.w / 2 - 3} y={base - t.h - 70} width={6} height={70} fill={fill} /> : null}
        {spire && i % 3 === 0 ? <circle cx={t.x + t.w / 2} cy={base - t.h - 72} r={5} fill={RED} opacity={0.9} /> : null}
      </g>
    ))}
  </g>
);

const City: React.FC<{ dark?: number; pan?: number; rays?: number; chart?: number; trails?: boolean }> = ({ dark = 0.3, pan = 1, rays = 1, chart = 1, trails = true }) => {
  const frame = useCurrentFrame();
  const px = (k: number) => `translate(${(-frame * pan * k).toFixed(1)} 0)`;
  const rayMask = `radial-gradient(circle at ${GLOW.x}px ${GLOW.y}px, #000 0%, rgba(0,0,0,0.6) 30%, transparent 66%)`;
  const pulse = 0.75 + 0.25 * Math.sin(frame / 7);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #01030b 0%, #051233 18%, #0a2a6e 32%, #1758c4 40%, #3a95ff 46%, #1450b0 54%, #08204f 66%, #030817 82%, #02040c 100%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <pattern id="cityWinFar" width={14} height={22} patternUnits="userSpaceOnUse">
            <rect x={4} y={6} width={5} height={8} fill="#6FB7FF" opacity={0.35} />
          </pattern>
          <pattern id="cityWinMid" width={20} height={30} patternUnits="userSpaceOnUse">
            <rect x={5} y={8} width={8} height={12} fill="#9CD3FF" opacity={0.42} />
          </pattern>
          <pattern id="cityWinNear" width={28} height={40} patternUnits="userSpaceOnUse">
            <rect x={7} y={10} width={12} height={16} fill="#FFD98A" opacity={0.3} />
          </pattern>
          <filter id="cityChartGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
        </defs>
        {Array.from({ length: 70 }, (_, i) => (
          <circle key={i} cx={random(`cs${i}`) * 1080} cy={random(`ct${i}`) * 700} r={0.8 + random(`cr${i}`) * 1.6} fill="#DCEBFF" opacity={(0.2 + 0.5 * random(`co${i}`)) * (0.6 + 0.4 * Math.sin(frame / 6 + i))} />
        ))}
        {/* gráfico holográfico en el cielo */}
        <g transform={px(0.04)} opacity={0.55 * chart}>
          <path d={SKY_CHART} fill="none" stroke={RED} strokeWidth={22} strokeLinejoin="round" filter="url(#cityChartGlow)" opacity={0.7 * pulse} />
          <path d={SKY_CHART} fill="none" stroke={RED_L} strokeWidth={6} strokeLinejoin="round" />
          {[180, 360, 540, 720, 900].map((x) => (
            <line key={x} x1={x} y1={300} x2={x} y2={940} stroke="#5CC2FF" strokeOpacity={0.08} strokeWidth={2} />
          ))}
        </g>
      </svg>
      {rays > 0 ? (
        <AbsoluteFill
          style={{
            background: `repeating-conic-gradient(from ${(frame * 0.2).toFixed(2)}deg at ${GLOW.x}px ${GLOW.y}px, rgba(140,200,255,0.13) 0deg 2.5deg, rgba(140,200,255,0) 2.5deg 9deg)`,
            opacity: rays,
            WebkitMaskImage: rayMask,
            maskImage: rayMask,
          }}
        />
      ) : null}
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${GLOW.x}px ${GLOW.y}px, rgba(220,240,255,0.95) 0px, rgba(120,190,255,0.75) 70px, rgba(11,132,243,0.35) 220px, rgba(11,132,243,0.08) 480px, rgba(11,132,243,0) 760px)` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <g transform={px(0.08)}>
          <Towers b={FAR_B} base={1300} fill="#0a1a44" win="cityWinFar" />
        </g>
        <g transform={px(0.2)}>
          <Towers b={MID_B} base={1390} fill="#061232" win="cityWinMid" spire />
        </g>
        <defs>
          <linearGradient id="cityBeam" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#BFE3FF" stopOpacity={0.5} />
            <stop offset="0.65" stopColor="#5CC2FF" stopOpacity={0.1} />
            <stop offset="1" stopColor="#5CC2FF" stopOpacity={0} />
          </linearGradient>
        </defs>
        {[0, 1].map((k) => {
          const bx = k ? 850 : 230;
          const a = (k ? -1 : 1) * (16 + 12 * Math.sin(frame / 32 + k * 2.1));
          return <polygon key={k} points={`${bx - 10},1400 ${bx + 10},1400 ${bx + 170},0 ${bx - 170},0`} fill="url(#cityBeam)" transform={`rotate(${a.toFixed(2)} ${bx} 1400)`} />;
        })}
        <g transform={px(0.45)}>
          <Towers b={NEAR_B} base={1470} fill="#030a1f" win="cityWinNear" />
        </g>
        <g transform={px(0.9)}>
          <rect x={-400} y={1470} width={3000} height={500} fill="#02050f" />
          {(trails ? Array.from({ length: 12 }) : []).map((_, i) => {
            const dir = i % 2 ? 1 : -1;
            const x = dir > 0 ? ((i * 260 + frame * 26) % 2600) - 600 : 2000 - ((i * 260 + frame * 30) % 2600);
            const y = 1510 + (i % 4) * 34;
            return <line key={i} x1={x} y1={y} x2={x + dir * 220} y2={y} stroke={dir > 0 ? "#FF5468" : "#F4FBFF"} strokeOpacity={0.55} strokeWidth={5} strokeLinecap="round" />;
          })}
        </g>
      </svg>
      <Embers n={26} seed="city" size={0.7} opacity={0.6} speed={0.7} palette={COOL} />
      <AbsoluteFill style={{ background: `rgba(2,5,16,${dark})` }} />
    </AbsoluteFill>
  );
};

const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number }> = ({
  children,
  at,
  style,
  bg = "rgba(4,12,36,0.82)",
  border = ICE,
  size = 40,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", justifyContent: "center", opacity: frame >= at ? 1 : 0, scale: String(popSpring(frame, fps, at)), ...style }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: size, color: "#fff", background: bg, border: `3px solid ${border}`, padding: "10px 28px", borderRadius: 999, boxShadow: `0 0 34px ${BLUE}88`, whiteSpace: "nowrap" }}>
        {children}
      </div>
    </div>
  );
};

// =====================================================================
// 1. GANCHO — la pantalla se rasga: «OPENAI SE ESTANCA», tarjeta del WSJ y barra de ingresos que se queda en el 80 %
// =====================================================================
const GOAL_X0 = 150;
const GOAL_W = 780;
const BAR_Y = 740;
const GAP_X = GOAL_X0 + GOAL_W * 0.9;
// héroe del gancho: la barra de ingresos sube y se atasca en el 80 % (bajo la tarjeta del WSJ, que la tapa un momento)
const RevenueBar: React.FC<{ fIn: number; fEst: number; f20: number }> = ({ fIn, fEst, f20 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const grow = spring({ frame: frame - fIn, fps, config: { damping: 18, stiffness: 70 } });
  const jam = frame >= fEst ? Math.sin((frame - fEst) * 2.4) * interpolate(frame, [fEst, fEst + 14], [0.014, 0.002], clamp) : 0;
  const fill = 0.8 * grow + jam;
  const tip = frame >= fEst ? 0.5 + 0.5 * Math.sin((frame - fEst) / 2) : 0;
  const gap = frame >= f20 ? interpolate(frame, [f20, f20 + 6], [0, 1], clamp) : 0;
  const blink = frame >= f20 ? 0.6 + 0.4 * Math.sin((frame - f20) / 2.5) : 0;
  const link = frame >= f20 ? interpolate(frame, [f20 + 2, f20 + 12], [0, 1], clamp) : 0;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: frame >= fIn ? 1 : 0, scale: String(popSpring(frame, fps, fIn)) }}>
      <div style={{ position: "absolute", left: GOAL_X0, top: BAR_Y - 52, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, color: ICE, letterSpacing: "0.06em" }}>INGRESOS DE OPENAI</div>
      <div style={{ position: "absolute", left: GOAL_X0 + GOAL_W - 200, top: BAR_Y - 52, width: 230, textAlign: "right", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, color: "#fff", letterSpacing: "0.06em" }}>OBJETIVO</div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <linearGradient id="revFill" x1="0" x2="1">
            <stop offset="0" stopColor={BLUE} />
            <stop offset="1" stopColor={ICE} />
          </linearGradient>
          <pattern id="revHatch" width={22} height={22} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={10} height={22} fill={RED} opacity={0.85} />
          </pattern>
          <filter id="revTip" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>
        <rect x={GOAL_X0 - 8} y={BAR_Y - 8} width={GOAL_W + 16} height={116} rx={22} fill="rgba(3,8,26,0.82)" stroke="rgba(156,201,255,0.6)" strokeWidth={4} />
        <rect x={GOAL_X0} y={BAR_Y} width={GOAL_W * fill} height={100} rx={16} fill="url(#revFill)" />
        <circle cx={GOAL_X0 + GOAL_W * fill} cy={BAR_Y + 50} r={46} fill={RED} opacity={0.75 * tip} filter="url(#revTip)" />
        <rect x={GOAL_X0 + GOAL_W * 0.8} y={BAR_Y} width={GOAL_W * 0.2 * gap} height={100} rx={10} fill="url(#revHatch)" opacity={blink} />
        <line x1={GOAL_X0 + GOAL_W} y1={BAR_Y - 30} x2={GOAL_X0 + GOAL_W} y2={BAR_Y + 130} stroke="#fff" strokeWidth={6} strokeDasharray="12 8" />
        <line x1={GAP_X} y1={BAR_Y + 112} x2={GAP_X} y2={BAR_Y + 112 + 210 * link} stroke={RED_L} strokeWidth={6} strokeDasharray="12 8" />
      </svg>
    </div>
  );
};

const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const fEst = w("estanca") - 1;
  const fSeg = w("segun") - 1;
  const f20 = w("20") - 1;
  const shA = useShake(fEst, 10, 18);
  const shB = useShake(f20, 12, 24);
  const z = punch(frame, fps, fEst, 0.04) * punch(frame, fps, f20, 0.06);
  const split = frame >= f20 ? interpolate(frame, [f20, f20 + 9], [18, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ background: "#01030b" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="skyline" dur={dur} zoom={[1.1, 1.24]} par={[-34, 30]} dim={0.3} tint={BLUE} />
          <Embers n={22} seed="hk" size={0.7} opacity={0.55} speed={0.7} palette={COOL} />
          <Glint at={fEst + 2} />
        </Open>
        <AiImageNote top={118} align="right" />
        <RevenueBar fIn={3} fEst={fEst} f20={f20} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <Glitchy at={fEst} dur={12}>
              <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
                <div style={{ position: "relative", width: 176, height: 176, flex: "none" }}>
                  <Stage3D width={260} height={260} left={-42} top={-42} fov={24} fade={0} accent={BLUE} light={ICE}>
                    <Hero3D at={-8} spin={0} sway={0.55} flips={[fEst - 2]} float={0} turn={-1.2}>
                      <Logo3D slug="openai" size={3.7} />
                    </Hero3D>
                  </Stage3D>
                </div>
                <MetalText text="OPENAI" size={196} top="#FFFFFF" mid="#D7E9FF" bot="#6FA8FF" shineAt={24} split={split * 0.5} glow={BLUE} />
              </div>
            </Glitchy>
          </Slam>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 452, display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative" }}>
            <Starburst at={fEst} r={300} color={ICE} />
            <Slam at={fEst} from={3} dur={5} rotate={-10}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 118, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 44px 4px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)` }}>
                SE ESTANCA
              </div>
            </Slam>
          </div>
        </div>
        {/* tarjeta + sello «INFORME · SEGÚN EL WSJ» (gta-fx, traducido), subida para no pisar los subtítulos */}
        <GtaFx name="ia5-informe" from={fSeg} style={{ translate: "0 -130px" }} />
        {/* «−20%» se estampa encima (esquina libre de la tarjeta) y queda bajo el hueco rojo de la barra */}
        <Shockwave at={f20} x={GAP_X} y={1160} color={RED} />
        <div style={{ position: "absolute", left: GAP_X - 190, width: 380, top: 1072, display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative" }}>
            <ArrowMark at={f20 - 2} size={300} style={{ left: "50%", top: "50%", marginLeft: -150, marginTop: -150 }} />
            <Slam at={f20} from={3} dur={6} rotate={-6}>
              <MetalText text="−20%" size={150} top="#FFFFFF" mid={RED_L} bot={RED} shineAt={f20 + 12} split={split} glow={RED} />
            </Slam>
          </div>
        </div>
        <Sparks at={f20} x={GAP_X} y={1160} n={46} seed="h20" speed={34} colors={["#FFFFFF", RED_L, RED, C.yellow]} />
        <Sparks at={fEst} x={540} y={520} n={30} seed="hes" speed={26} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="5 DIC 2026" />
      </div>
      <WhiteFlash at={f20} peak={0.42} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto»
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
      <AbsoluteFill style={{ filter: "blur(4px)", scale: "1.08" }}>
        <City dark={0.55} pan={2.2} rays={0.6} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <defs>
            <filter id="ia5LemaGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
          </defs>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#030a1f" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#14244a" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={BLUE} strokeWidth="44" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" filter="url(#ia5LemaGlow)" opacity={0.75} />
          <circle cx="280" cy="280" r={R} fill="none" stroke={BLUE} strokeWidth="34" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          {[5, 4, 3, 2, 1].map((k) => (
            <line key={k} x1="280" y1="280" x2="280" y2="112" stroke={ICE} strokeWidth="10" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
          ))}
          <line x1="280" y1="280" x2="280" y2="110" stroke={C.red} strokeWidth="10" strokeLinecap="round" transform={`rotate(${ang} 280 280)`} />
          <circle cx="280" cy="280" r="18" fill={C.red} />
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
      <Sparks at={fMenos - 2} x={540} y={1130} n={30} seed="lm5" colors={["#FFFFFF", ICE, BLUE, "#CFE6FF"]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. EL DATO — contador hasta ~50.000 M$ al año y línea plana SEP → NOV, lejos del objetivo
// =====================================================================
const COIN = { top: 700, height: 440, width: 1080, fov: 26, camera: [0, 1.05, 9] as V3, spacing: 2.6 };
const GOAL_LBL = project3D([COIN.spacing, 12.5 * 0.16, 0], COIN);
const Dato: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("dato", q, startMs);
  const fNov = w("noviembre") - 2;
  const f50 = w("50") - 2;
  const fAno = w("ano") - 2;
  const fDos = w("dos") - 3;
  const fMes = w("meses") - 1;
  const fPanel = fNov + 10;
  const count = interpolate(frame, [f50, f50 + 20], [0, 50000], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const goal = lerp(frame, fMes, fMes + 12, 0, 1, EASE_MOVE);
  const sh = useShake(fMes + 2, 8, 12);
  const MONTHS = ["SEP", "OCT", "NOV"];
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="datacenter" dur={dur} zoom={[1.06, 1.2]} par={[24, -24]} dim={0.4} tint={BLUE} />
      <AiImageNote top={192} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: frame >= fNov ? 1 : 0, scale: String(popSpring(frame, fps, fNov)) }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 14, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 36, color: "#fff", background: BLUE, padding: "8px 26px", borderRadius: 999, letterSpacing: "0.06em" }}>
          <BrandLogo slug="openai" size={38} />
          OPENAI · NOVIEMBRE
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 322, display: "flex", justifyContent: "center", opacity: frame >= f50 ? 1 : 0 }}>
        <Slam at={f50} from={1.8} dur={6}>
          <MetalText text={`${Math.round(count).toLocaleString("es-ES").replace(/\s/g, ".")} M$`} size={150} top="#FFFFFF" mid="#D7E9FF" bot="#6FA8FF" shineAt={f50 + 22} glow={BLUE} />
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 500, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: ICE, opacity: frame >= fAno ? 1 : 0, scale: String(popSpring(frame, fps, fAno)) }}>
        AL AÑO (APROX.) · RITMO DE NOVIEMBRE
      </div>
      {/* pilas de monedas 3D: mismo ritmo que hace dos meses; la pila fantasma roja es el objetivo interno (sin cifra oficial) */}
      <div style={{ position: "absolute", left: 100, width: 880, top: 700, height: 440, borderRadius: 28, background: "rgba(3,8,26,0.62)", border: "3px solid rgba(156,201,255,0.35)", opacity: frame >= fPanel ? 1 : 0, scale: String(popSpring(frame, fps, fPanel)) }} />
      <Stage3D top={COIN.top} height={COIN.height} fov={COIN.fov} camera={COIN.camera} fade={0} accent={BLUE} light={ICE}>
        <Hero3D at={fPanel} spin={0} float={0} turn={0}>
          <Coins3D at={f50} stacks={[10, 10, 10]} ghost={[0, 0, 12.5]} ghostAt={fMes} stagger={Math.max(0.5, (fDos - f50) / 30)} spacing={COIN.spacing} />
        </Hero3D>
      </Stage3D>
      {MONTHS.map((m, i) => {
        const q = project3D([(i - 1) * COIN.spacing, -0.2, 0], COIN);
        return (
          <div key={m} style={{ position: "absolute", left: q.x - 60, width: 120, top: COIN.top + q.y, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 48, color: "#fff", opacity: frame >= fPanel ? 1 : 0, textShadow: "0 4px 12px #000" }}>
            {m}
          </div>
        );
      })}
      {/* etiqueta del objetivo centrada sobre la pila fantasma (sin pisar la pila de octubre) */}
      <div style={{ position: "absolute", left: GOAL_LBL.x - 180, width: 360, top: COIN.top + GOAL_LBL.y - 112, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 27, color: "#fff", opacity: goal, textShadow: "0 3px 10px #000" }}>
        OBJETIVO INTERNO
      </div>
      <div style={{ position: "absolute", left: GOAL_LBL.x - 100, width: 200, top: COIN.top + GOAL_LBL.y - 80, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 64, lineHeight: 1.1, color: RED_L, opacity: goal, scale: String(interpolate(goal, [0, 1], [1.4, 1])), textShadow: `0 0 20px ${RED}` }}>−20%</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 610, display: "flex", justifyContent: "center" }}>
        <Slam at={fMes} from={2.6} dur={5} rotate={-8}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 64, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 28px 2px", borderRadius: 12, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}` }}>= IGUAL QUE HACE 2 MESES</div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 24, color: "rgba(255,255,255,0.72)", opacity: frame >= fPanel ? 1 : 0 }}>
        Gráfico ilustrativo · cifras del Wall Street Journal
      </div>
      <Sparks at={fMes} x={540} y={680} n={26} seed="dm" speed={22} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LA BOLSA — la gráfica se desploma: Nvidia hasta −7 % y otras empresas de IA, más de −10 %
// =====================================================================
const TickerCard: React.FC<{ at: number; y: number; logo?: React.ReactNode; name: string; drop: string; fDrop: number }> = ({ at, y, logo, name, drop, fDrop }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 15, stiffness: 120 } });
  const hit = frame >= fDrop;
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        top: y,
        height: 150,
        borderRadius: 26,
        background: "rgba(4,10,30,0.86)",
        border: `4px solid ${hit ? RED : "rgba(156,201,255,0.5)"}`,
        boxShadow: hit ? `0 0 50px ${RED}77` : `0 0 30px ${BLUE}44`,
        display: "flex",
        alignItems: "center",
        padding: "0 34px",
        gap: 22,
        translate: `${interpolate(s, [0, 1], [-1100, 0])}px 0`,
        opacity: frame >= at ? 1 : 0,
      }}
    >
      {logo}
      <div style={{ flex: 1, fontFamily: FONT_HEAD, fontSize: 60, lineHeight: 1, color: "#fff" }}>{name}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, opacity: hit ? 1 : 0, scale: String(hit ? interpolate(frame, [fDrop, fDrop + 5], [2.2, 1], clamp) : 1) }}>
        <svg width={56} height={56} viewBox="0 0 56 56">
          <path d="M 6 14 L 50 14 L 28 48 Z" fill={RED} />
        </svg>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 84, color: RED_L, textShadow: `0 0 24px ${RED}` }}>{drop}</div>
      </div>
    </div>
  );
};

const BARS_MID = [0.66, 0.62, 0.58, 0.53, 0.49, 0.45];
const Bolsa: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("bolsa", q, startMs);
  const fBolsa = w("bolsa") - 3;
  const fNv = w("nvidia") - 3;
  const f7 = w("7") - 1;
  const fEmp = w("empresas") - 3;
  const f10 = w("10") - 1;
  const shA = useShake(f7, 10, 18);
  const shB = useShake(f10, 10, 18);
  const red = Math.max(frame >= f7 ? interpolate(frame, [f7, f7 + 10], [0.35, 0], clamp) : 0, frame >= f10 ? interpolate(frame, [f10, f10 + 10], [0.35, 0], clamp) : 0);
  return (
    <AbsoluteFill style={{ translate: `${shA.x + shB.x}px ${shA.y + shB.y}px`, scale: String(punch(frame, fps, f7, 0.04)) }}>
      <UhdPhoto dir={IMG} name="trading" dur={dur} zoom={[1.05, 1.16]} par={[-26, 26]} dim={0.42} tint={RED} />
      <AiImageNote top={192} />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 248, textAlign: "center" }}>
        <MaskLine delay={1} size={112} shadow={C.ink}>
          La bolsa lo notó
        </MaskLine>
      </div>
      {/* barras 3D que se hunden una tras otra (de «7 %» a «más de un 10 %») con flecha roja */}
      <Stage3D top={372} height={352} fov={28} camera={[0, 3.1, 9.2]} lookAt={[0, 1.0, 0]} fade={6} accent={RED} light={RED_L} exposure={0.72}>
        <Hero3D at={fBolsa} spin={0} float={0} turn={-0.8} rotation={[0, -0.52, 0]}>
          {/* dos caídas con la voz: «un 7%» (cascada) y «más de un 10%» (se hunden más); la flecha baja con ellas */}
          <Bars3D
            at={frame >= f10 - 2 ? f10 - 2 : f7 - 4}
            stagger={frame >= f10 - 2 ? 2 : 3}
            from={frame >= f10 - 2 ? BARS_MID : [0.8, 0.86, 0.82, 0.88, 0.84, 0.9]}
            values={frame >= f10 - 2 ? [0.5, 0.42, 0.34, 0.27, 0.2, 0.13] : BARS_MID}
            arrowAt={f7 + 22}
            color={RED}
            maxH={2.5}
            gap={1.3}
            barW={0.9}
            arrow="down"
          />
        </Hero3D>
      </Stage3D>
      <TickerCard at={fNv} y={720} fDrop={f7} name="NVIDIA" drop="7%" logo={<BrandLogo slug="nvidia" size={84} color="#76B900" />} />
      <TickerCard
        at={fEmp}
        y={900}
        fDrop={f10}
        name="OTRAS DE IA"
        drop=">10%"
        logo={
          <svg width={84} height={84} viewBox="0 0 84 84">
            <rect x={10} y={14} width={64} height={18} rx={4} fill="#9CC9FF" />
            <rect x={10} y={36} width={64} height={18} rx={4} fill="#9CC9FF" opacity={0.8} />
            <rect x={10} y={58} width={64} height={18} rx={4} fill="#9CC9FF" opacity={0.6} />
          </svg>
        }
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1076, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 25, lineHeight: 1.3, color: "rgba(255,255,255,0.78)", opacity: frame >= f7 ? 1 : 0 }}>
        Caídas máximas en la sesión del 4 dic. (CoreWeave, Nebius, IREN…)
        <br />A Nvidia también le pesó el retraso de su informe trimestral
      </div>
      <Shockwave at={f7} x={880} y={795} color={RED} max={500} width={26} />
      <Sparks at={f7} x={880} y={795} n={30} seed="b7" speed={24} colors={["#FFFFFF", RED_L, RED]} />
      <Sparks at={f10} x={880} y={975} n={30} seed="b10" speed={24} colors={["#FFFFFF", RED_L, RED]} />
      <AbsoluteFill style={{ background: RED, opacity: red, mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. EL MIEDO — balanza: el gasto en centros de datos pesa mucho más que los ingresos; misión «CUADRAR LAS CUENTAS»
// =====================================================================
const Rack: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={0} width={86} height={62} rx={6} fill="#0d1f4d" stroke="#5CC2FF" strokeWidth={3} />
    {[12, 28, 44].map((yy) => (
      <g key={yy}>
        <rect x={8} y={yy} width={52} height={8} rx={2} fill="#1a3a80" />
        <circle cx={72} cy={yy + 4} r={3.5} fill="#7CFFB0" />
      </g>
    ))}
  </g>
);

const Miedo: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("miedo", q, startMs);
  const fMiedo = w("miedo") - 2;
  const fGaste = w("gaste") - 2;
  const fCentros = w("centros") - 2;
  const fMucho = w("mucho") - 2;
  const fIng = w("ingresa") - 2;
  const fOai = w("openai") - 2;
  const fCom = w("comentado") - 1;
  const racks = [0, 1, 2, 3, 4, 5].map((i) => fCentros + i * 3);
  // la balanza se inclina hacia el gasto (izquierda abajo) en «mucho»
  const tilt = spring({ frame: frame - fMucho, fps, config: { damping: 9, stiffness: 80 } });
  const ang = interpolate(tilt, [0, 1], [0, 16]) + Math.sin(frame / 9) * 0.6;
  const PX = 540;
  const PY = 760;
  const ARM = 300;
  const rad = (ang * Math.PI) / 180;
  const lx = PX - ARM * Math.cos(rad);
  const ly = PY + ARM * Math.sin(rad);
  const rx = PX + ARM * Math.cos(rad);
  const ry = PY - ARM * Math.sin(rad);
  const sh = useShake(fMucho + 4, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="obra" dur={dur} zoom={[1.04, 1.16]} par={[28, -20]} dim={0.45} tint={BLUE} />
      <AiImageNote top={192} />
      <Bar active={3} />
      {/* misión GTA traducida: «NUEVA MISIÓN · CUADRAR LAS CUENTAS» */}
      <GtaFx name="ia5-mision" from={fMiedo} style={{ translate: "0 -120px" }} />
      <div style={{ position: "absolute", inset: 0, scale: "1.1", transformOrigin: "540px 800px" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: frame >= fGaste - 4 ? 1 : 0, scale: String(popSpring(frame, fps, fGaste - 4)) }}>
        <defs>
          <linearGradient id="ia5beam" x1="0" x2="1">
            <stop offset="0" stopColor="#CFE6FF" />
            <stop offset="1" stopColor="#6FA8FF" />
          </linearGradient>
        </defs>
        <path d={`M ${PX - 70} 1120 L ${PX + 70} 1120 L ${PX + 16} ${PY} L ${PX - 16} ${PY} Z`} fill="#0d1f4d" stroke="#5CC2FF" strokeWidth={4} />
        <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="url(#ia5beam)" strokeWidth={16} strokeLinecap="round" />
        <circle cx={PX} cy={PY} r={18} fill="#fff" />
        {/* platillo izquierdo: gasto */}
        <line x1={lx} y1={ly} x2={lx - 90} y2={ly + 150} stroke="#9CC9FF" strokeWidth={4} />
        <line x1={lx} y1={ly} x2={lx + 90} y2={ly + 150} stroke="#9CC9FF" strokeWidth={4} />
        <path d={`M ${lx - 120} ${ly + 150} L ${lx + 120} ${ly + 150} Q ${lx} ${ly + 200} ${lx - 120} ${ly + 150} Z`} fill="#0d1f4d" stroke="#5CC2FF" strokeWidth={4} />
        {racks.map((at, i) =>
          frame >= at ? (
            <g key={i} transform={`translate(0 ${-interpolate(frame, [at, at + 6], [180, 0], { ...clamp, easing: Easing.bezier(0.5, 0, 0.75, 0) })})`}>
              <Rack x={lx - 130 + (i % 3) * 88} y={ly + 86 - Math.floor(i / 3) * 64} />
            </g>
          ) : null,
        )}
        {/* platillo derecho: ingresos */}
        <line x1={rx} y1={ry} x2={rx - 90} y2={ry + 150} stroke="#9CC9FF" strokeWidth={4} />
        <line x1={rx} y1={ry} x2={rx + 90} y2={ry + 150} stroke="#9CC9FF" strokeWidth={4} />
        <path d={`M ${rx - 120} ${ry + 150} L ${rx + 120} ${ry + 150} Q ${rx} ${ry + 200} ${rx - 120} ${ry + 150} Z`} fill="#0d1f4d" stroke="#5CC2FF" strokeWidth={4} />
        {frame >= fIng
          ? [0, 1, 2].map((i) => (
              <ellipse key={i} cx={rx} cy={ry + 138 - i * 14} rx={44} ry={12} fill={C.yellow} stroke="#B8860B" strokeWidth={3} opacity={interpolate(frame, [fIng + i * 2, fIng + i * 2 + 4], [0, 1], clamp)} />
            ))
          : null}
      </svg>
      <div style={{ position: "absolute", left: lx - 170, width: 340, top: ly + 214, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 46, lineHeight: 1.05, color: "#fff", opacity: frame >= fGaste ? 1 : 0 }}>
        GASTO EN
        <br />
        CENTROS DE DATOS
      </div>
      <div style={{ position: "absolute", left: rx - 150, width: 300, top: ry + 214, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 50, color: C.yellow, opacity: frame >= fIng ? 1 : 0 }}>INGRESOS</div>
      </div>
      <Sparks at={fMucho + 4} x={lx} y={ly + 150} n={26} seed="mi" speed={22} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1196, scale: String(punch(frame, fps, fCom, 0.14)) }}>
        <Pill at={fOai} size={36} bg="rgba(20,20,30,0.85)" border={frame >= fCom ? RED_L : "rgba(255,255,255,0.6)"}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 14 }}>
            <BrandLogo slug="openai" size={38} />
            OPENAI NO LO HA COMENTADO
          </span>
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿va a estallar la burbuja de la IA? + toque en «SÍ»
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fEst = w("estallar") - 2;
  const fBur = w("burbuja") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const fTap = fBur + 16;
  const tx = lerp(frame, fBur - 2, fTap - 2, 960, 330, EASE_MOVE);
  const ty = lerp(frame, fBur - 2, fTap - 2, 1250, 990, EASE_MOVE);
  const press = interpolate(frame, [fTap - 2, fTap, fTap + 3, fTap + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="skyline" dur={dur} zoom={[1.22, 1.32]} par={[22, -22]} pan={[0, -40]} dim={0.42} tint={BLUE} />
      <AiImageNote top={192} />
      <Bar active={4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center" }}>
        <MaskLine delay={0} size={118} shadow={C.ink}>
          ¿Va a estallar
        </MaskLine>
        <MaskLine delay={4} size={118} color={ICE} shadow={C.ink}>
          la burbuja de la IA?
        </MaskLine>
      </div>
      {/* «IA» detrás de la película de la burbuja 3D, que tiembla más desde «estallar» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 150, lineHeight: 1, color: "#fff", textShadow: `0 0 30px ${BLUE}`, scale: String(popSpring(frame, fps, 4)) }}>IA</div>
      <Stage3D top={530} height={380} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={ICE}>
        <Hero3D at={2} spin={0} float={0.06} turn={0}>
          <Bubble3D at={0} radius={2.25} tension={frame >= fEst ? interpolate(frame, [fEst, fEst + 8], [0.3, 1.3], clamp) : 0.3} accent={ICE} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 120, right: 120, top: 905, display: "flex", gap: 40, justifyContent: "center" }}>
        {[
          { t: "SÍ", c: BLUE },
          { t: "NO", c: RED },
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
      <Shockwave at={fTap} x={330} y={990} color={ICE} max={300} width={20} />
      <Sparks at={fTap} x={330} y={990} n={22} seed="c5t" speed={20} dur={16} colors={["#FFFFFF", ICE, BLUE, "#CFE6FF"]} />
      {frame >= fBur - 2 && frame < fTap + 16 ? (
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
          <div style={{ fontFamily: FONT_HEAD, fontSize: 76, lineHeight: 1.15, color: "#fff", background: BLUE, padding: "0 30px 4px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${BLUE}` }}>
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
        Fuente: The Wall Street Journal (vía The Next Web y Yahoo Finance)
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#01030b" }}>
    <UhdPhoto dir={IMG} name="skyline" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.18} tint={BLUE} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 30 }}>
        <div style={{ position: "relative", width: 200, height: 200, flex: "none" }}>
          <Stage3D width={290} height={290} left={-45} top={-45} fov={24} fade={0} accent={BLUE} light={ICE}>
            <Hero3D at={-60} spin={0} float={0} rotation={[0.12, -0.42, 0]}>
              <Logo3D slug="openai" size={3.7} />
            </Hero3D>
          </Stage3D>
        </div>
        <MetalText text="OPENAI" size={230} top="#FFFFFF" mid="#D7E9FF" bot="#6FA8FF" shineAt={-100} glow={BLUE} />
      </div>
      <div style={{ marginTop: 6, fontFamily: FONT_HEAD, fontSize: 150, lineHeight: 1.08, color: C.ink, background: C.yellow, padding: "0 46px 4px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)` }}>
        SE ESTANCA
      </div>
      <div style={{ position: "relative", marginTop: 40 }}>
        <ArrowMark at={-40} size={540} rest={0.9} style={{ left: "50%", top: "50%", marginLeft: -270, marginTop: -270 }} />
        <MetalText text="−20%" size={330} top="#FFFFFF" mid={RED_L} bot={RED} shineAt={-100} glow={RED} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1420, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 44, color: "#fff", background: BLUE, padding: "10px 28px", borderRadius: 999, boxShadow: `0 0 40px ${BLUE}` }}>
        DE SU OBJETIVO DE INGRESOS
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1530, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", opacity: 0.9 }}>
      SEGÚN EL WALL STREET JOURNAL
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", opacity: 0.8 }}>
      NOTICIA IA · EN MENOS DE 1 MINUTO
    </div>
    <AiImageNote top={1662} text="IMAGEN DE FONDO GENERADA CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, Enter: enterUp, overlap: TEAR, sfx: null },
  { key: "dato", firstSeg: "dato", C: Dato, Enter: enterUp, overlap: TEAR, sfx: null },
  { key: "bolsa", firstSeg: "bolsa", C: Bolsa, Enter: enterDown, overlap: TEAR, sfx: null },
  { key: "miedo", firstSeg: "miedo", C: Miedo, Enter: enterDown, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: enterUp, overlap: TEAR, sfx: null },
];

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  return (
    <>
      {/* gancho: glitch de IA + golpe, «SE ESTANCA», tarjeta del WSJ, barra y «−20%» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.glitch} volume={0.45} />
      <Sfx at={at("hook", "estanca")} src="glitch" volume={0.22} />
      <Sfx at={at("hook", "estanca") - 1} src="stamp" volume={0.42} />
      <Sfx at={at("hook", "segun") - 1} src="whoosh" volume={0.3} />
      <Sfx at={at("hook", "segun") + 9} src="stamp" volume={0.4} />
      <Sfx at={at("hook", "20") - 4} src="riser" volume={0.25} />
      <Sfx at={at("hook", "20") - 1} src="impact" volume={0.45} />
      <Sfx at={at("hook", "20") + 4} src="glitch" volume={0.25} />
      {/* corte en cada cambio de escena: velas de bolsa */}
      {["lema", "dato", "bolsa", "miedo", "cierre"].map((id) => (
        <Sfx key={id} at={sceneF(id) - 1} src={TRANS_SFX.bars} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={at("dato", "noviembre") - 2} src="pop" volume={0.3} />
      <Sfx at={at("dato", "50") - 2} src="cash" volume={0.35} />
      {[0, 4, 8, 12, 16].map((k) => (
        <Sfx key={k} at={at("dato", "50") - 2 + k} src="tick" volume={0.25} />
      ))}
      <Sfx at={at("dato", "noviembre") + 8} src="whoosh" volume={0.26} />
      <Sfx at={Math.round((at("dato", "50") + at("dato", "dos")) / 2)} src="pop" volume={0.26} />
      <Sfx at={at("dato", "dos")} src="pop" volume={0.28} />
      <Sfx at={at("dato", "meses") - 1} src="stamp" volume={0.42} />
      <Sfx at={at("bolsa", "bolsa") - 3} src="whoosh_down" volume={0.35} />
      <Sfx at={at("bolsa", "nvidia") - 3} src="whoosh" volume={0.3} />
      <Sfx at={at("bolsa", "7") - 1} src="impact" volume={0.42} />
      <Sfx at={at("bolsa", "empresas") - 3} src="whoosh" volume={0.3} />
      <Sfx at={at("bolsa", "10") - 1} src="impact" volume={0.42} />
      <Sfx at={at("miedo", "miedo") - 2} src="riser" volume={0.22} />
      {[0, 3, 6, 9, 12, 15].map((k) => (
        <Sfx key={k} at={at("miedo", "centros") - 2 + k + 6} src="tick" volume={0.3} />
      ))}
      <Sfx at={at("miedo", "mucho") - 2} src="boom" volume={0.35} />
      <Sfx at={at("miedo", "ingresa") - 2} src="cash" volume={0.3} />
      <Sfx at={at("miedo", "openai") - 2} src="pop" volume={0.32} />
      <Sfx at={at("miedo", "comentado") - 1} src="stamp" volume={0.36} />
      <Sfx at={at("cierre", "estallar") - 2} src="glitch" volume={0.25} />
      <Sfx at={at("cierre", "burbuja") + 14} src="lock" volume={0.4} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
