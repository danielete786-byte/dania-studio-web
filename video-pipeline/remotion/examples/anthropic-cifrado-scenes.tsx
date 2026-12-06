/**
 * HISTORIA: «La inteligencia artificial ha encontrado grietas en el cifrado que protege internet» (Noticia IA · 6 dic 2026).
 * - Anthropic publicó el lunes 30 de noviembre que un modelo de investigación de Claude encontró un ataque teórico contra
 *   el cifrado que protege internet (ML-KEM y ML-DSA); los revisores lo ven «galáctico» y sin peligro práctico hoy
 *   (AP, SecurityWeek, The Hacker News, Live Science).
 * - El 2 de diciembre la NSA (con CISA y ONCD) avisó de que lo que le han revelado los laboratorios de IA es una «amenaza
 *   significativa» para el cifrado, aunque no inmediata ni generalizada, y pidió pasar al cifrado poscuántico.
 * - Ese día, ocho tecnológicas (Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI y Oracle) firmaron un
 *   comunicado para pasar «cuanto antes» a los estándares poscuánticos (Euronews, Al Jazeera, Anadolu, The Next Web).
 *   El 5 de diciembre OpenAI y Anthropic insistieron en que no es una amenaza inmediata (Axios, TechCrunch).
 *
 * Estilo v2 tematizado (ciberseguridad): cortes «glitch» azules (transitions.tsx), fotos UHD generadas con IA en local
 * (./img.sh: ciudad con escudo agrietado, candado, servidores y cámara acorazada; parallax 2.5D, photo.tsx), modelos 3D
 * (models3d.tsx): logo de Anthropic en 3D y candado que se agrieta y se vuelve a cerrar; grietas que se dibujan, retícula
 * matemática que se rompe, medidor de amenaza de la NSA, logos reales de Apple, Google, Microsoft y Amazon y dos efectos
 * gta-fx en español (sello «CONFIRMADO · Anthropic» y contador «8 gigantes tecnológicos»).
 * Logos reales: node src/tools/logos.mjs anthropic claude apple google microsoft amazon.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, GREEN, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Hero3D, Logo3D, Padlock3D, Stage3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, Glitchy, makeEnter, TargetMark, TRANS_SFX } from "./transitions";

const IMG = "2026-12-06-ia"; // fotos de ./img.sh stories/2026-12-06-ia (prompts en script.json → "imagenes")

const DATE = "6 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="NOTICIA IA" date={DATE} />;
const BLUE = "#2F8CFF";
const BLUE_L = "#8CC8FF";
const CYAN = "#5CE1FF";
const ALERT = "#FF4D5E";
const ANTH = "#E8A07E"; // tono cálido de Anthropic / Claude
const ICE: [string, string, string] = ["#FFFFFF", BLUE_L, BLUE];
const LOCK = "#AFC3DD"; // cuerpo del candado: acero azulado

// transiciones del tema: glitch azul (ciberseguridad), hacia arriba o hacia abajo
const enterUp = makeEnter("glitch", 1, BLUE, CYAN);
const enterDown = makeEnter("glitch", -1, BLUE, CYAN);
const Open = makeEnter("glitch", 1, BLUE, CYAN, -3);

const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(4,12,28,0.86)",
  border = BLUE_L,
  size = 40,
  glow = BLUE,
  color = "#fff",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", justifyContent: "center", opacity: frame >= at ? 1 : 0, scale: String(popSpring(frame, fps, at)), ...style }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: size, color, background: bg, border: `3px solid ${border}`, padding: "10px 28px", borderRadius: 999, boxShadow: `0 0 34px ${glow}88`, whiteSpace: "nowrap" }}>
        {children}
      </div>
    </div>
  );
};

// grietas que se dibujan desde un punto (sobre el candado, la retícula o la pantalla entera)
const crackPaths = (seed: string, n: number, cx: number, cy: number, len: number) =>
  Array.from({ length: n }, (_, i) => {
    let x = cx;
    let y = cy;
    const a0 = (i / n) * Math.PI * 2 + random(`${seed}a${i}`) * 0.7;
    const pts: number[][] = [[x, y]];
    for (let k = 0; k < 6; k++) {
      const a = a0 + (random(`${seed}${i}-${k}`) - 0.5) * 1.1;
      const step = (len / 6) * (0.55 + random(`${seed}s${i}${k}`) * 0.9);
      x += Math.cos(a) * step;
      y += Math.sin(a) * step;
      pts.push([x, y]);
    }
    return "M " + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ");
  });

const Cracks: React.FC<{ at: number; seed: string; cx: number; cy: number; len: number; n?: number; grow?: number; color?: string; width?: number }> = ({
  at,
  seed,
  cx,
  cy,
  len,
  n = 9,
  grow = 10,
  color = CYAN,
  width = 6,
}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const paths = crackPaths(seed, n, cx, cy, len);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      <defs>
        <filter id={`ck${seed}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      {paths.map((d, i) => {
        const p = interpolate(frame - at - i * 0.6, [0, grow], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        return (
          <g key={i}>
            <path d={d} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} fill="none" stroke={color} strokeWidth={width * 3} strokeLinecap="round" strokeLinejoin="round" opacity={0.55} filter={`url(#ck${seed})`} />
            <path d={d} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} fill="none" stroke="#FFFFFF" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })}
    </svg>
  );
};

// =====================================================================
// 1. GANCHO — se abre con glitch: logo de Anthropic en 3D, «GRIETAS» metálico y candado 3D que se agrieta
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fEnc = w("encontrado") - 2;
  const fGri = w("grietas") - 1;
  const fCif = w("cifrado") - 2;
  const fInt = w("internet") - 2;
  const shA = useShake(fGri, 12, 22);
  const shB = useShake(fInt, 9, 14);
  const z = punch(frame, fps, fGri, 0.05) * punch(frame, fps, fInt, 0.03);
  const split = frame >= fGri ? interpolate(frame, [fGri, fGri + 9], [18, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ background: "#020612" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="ciudad" dur={dur} zoom={[1.08, 1.22]} par={[-30, 28]} dim={0.34} tint={BLUE} />
          <Embers n={26} seed="crh" size={0.7} opacity={0.6} speed={0.8} palette={ICE} />
          <Glint at={fGri + 2} color={CYAN} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* logo real de Anthropic en 3D + «LA IA» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
              <div style={{ position: "relative", width: 150, height: 150, flex: "none" }}>
                <Stage3D width={230} height={230} left={-40} top={-40} fov={24} fade={0} accent={BLUE} light={CYAN}>
                  <Hero3D at={-8} spin={0} sway={0.5} flips={[fGri - 2]} float={0} turn={-1.2}>
                    <Logo3D slug="anthropic" size={3.2} material="brand" color="#F4E9DF" />
                  </Hero3D>
                </Stage3D>
              </div>
              <MetalText text="LA IA" size={150} top="#FFFFFF" mid={BLUE_L} bot={BLUE} shineAt={20} split={split * 0.5} glow={BLUE} />
            </div>
          </Slam>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 404, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 44, color: CYAN, letterSpacing: "0.12em", opacity: frame >= fEnc ? 1 : 0, scale: String(popSpring(frame, fps, fEnc)) }}>
          HA ENCONTRADO
        </div>
        {/* «GRIETAS» cae metálico con glitch */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 452, display: "flex", justifyContent: "center", opacity: frame >= fGri ? 1 : 0 }}>
          <div style={{ position: "relative" }}>
            <Starburst at={fGri} r={360} color={CYAN} />
            <Glitchy at={fGri} dur={12}>
              <Slam at={fGri} from={2.6} dur={6} rotate={-4}>
                <MetalText text="GRIETAS" size={240} top="#FFFFFF" mid={BLUE_L} bot={BLUE} shineAt={fGri + 10} split={split} glow={CYAN} />
              </Slam>
            </Glitchy>
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 748, display: "flex", justifyContent: "center", opacity: frame >= fCif ? 1 : 0 }}>
          <Slam at={fCif} from={2.4} dur={5} rotate={-8}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 84, lineHeight: 1.12, color: C.ink, background: C.yellow, padding: "0 34px 4px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 60px rgba(255,210,63,0.55)`, whiteSpace: "nowrap" }}>
              EN EL CIFRADO DE INTERNET
            </div>
          </Slam>
        </div>
        {/* candado 3D (el cifrado) que se agrieta en «grietas» y en «internet» */}
        <Stage3D top={860} height={420} fov={26} camera={[0, 0, 10]} fade={0} accent={BLUE} light={CYAN}>
          <Hero3D at={-6} spin={0} sway={0.4} float={0.08} turn={-1.4} scale={1.55}>
            <Padlock3D at={-6} color={LOCK} accent={frame >= fGri ? ALERT : BLUE} />
          </Hero3D>
        </Stage3D>
        <Cracks at={fGri} seed="h1" cx={540} cy={1050} len={300} n={8} />
        <Cracks at={fInt} seed="h2" cx={540} cy={1050} len={560} n={7} grow={12} color={BLUE_L} width={4} />
        <Shockwave at={fGri} x={540} y={560} color={CYAN} />
        <Sparks at={fGri} x={540} y={1050} n={34} seed="hgr" speed={28} colors={["#FFFFFF", BLUE_L, CYAN]} />
        <Sparks at={fInt} x={540} y={1050} n={24} seed="hin" speed={24} colors={["#FFFFFF", CYAN, ALERT]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="6 DIC 2026" />
      </div>
      <WhiteFlash at={fGri} peak={0.35} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (reloj sobre los servidores)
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
        <UhdPhoto dir={IMG} name="servidores" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={BLUE} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <defs>
            <filter id="crLemaGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
          </defs>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#030a1c" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#0b2346" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={BLUE} strokeWidth="44" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" filter="url(#crLemaGlow)" opacity={0.75} />
          <circle cx="280" cy="280" r={R} fill="none" stroke={BLUE} strokeWidth="34" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          {[5, 4, 3, 2, 1].map((k) => (
            <line key={k} x1="280" y1="280" x2="280" y2="112" stroke={BLUE_L} strokeWidth="10" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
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
          <div style={{ marginTop: 12, fontFamily: FONT_HEAD, fontSize: 118, color: "#fff", background: BLUE, padding: "0 30px 10px", rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 60px ${BLUE}` }}>MENOS DE 1 MINUTO</div>
        </Slam>
      </div>
      <Sparks at={fMenos - 2} x={540} y={1130} n={22} seed="lmcr" speed={22} colors={["#FFFFFF", BLUE_L, CYAN]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. QUIÉN — logo de Anthropic en 3D, sello «CONFIRMADO · Anthropic» (gta-fx) y retícula matemática que se rompe
// =====================================================================
const LAT = { x0: 160, y0: 905, bx: 128, sx: 44, by: 92, cols: 7, rows: 4 };
const latPt = (i: number, j: number) => [LAT.x0 + i * LAT.bx + j * LAT.sx, LAT.y0 + j * LAT.by];
const LAT_PATH = [
  [0, 3],
  [1, 2],
  [3, 2],
  [4, 1],
  [5, 1],
  [6, 0],
];
const Quien: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("quien", q, startMs);
  const fAnt = w("anthropic") - 2;
  const fMod = w("modelo") - 2;
  const fCla = w("claude") - 2;
  const fRom = w("romperlo") - 1;
  const sh = useShake(fRom, 10, 16);
  const cardIn = fCla;
  const cardOut = fRom - 3;
  const pathP = interpolate(frame, [fMod + 2, fCla + 6], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const latOn = interpolate(frame, [fMod - 4, fMod + 8], [0, 1], clamp);
  const broken = frame >= fRom;
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="candado" dur={dur} zoom={[1.06, 1.18]} par={[24, -22]} dim={0.46} tint={BLUE} />
      <AiImageNote top={192} />
      <Bar active={1} />
      <Stage3D top={232} height={360} fov={26} camera={[0, 0, 10]} fade={0} accent={ANTH} light="#FFE3D3">
        <Hero3D at={fAnt} spin={0} sway={0.45} flips={[fCla]} float={0.06} turn={-2}>
          <Logo3D slug="anthropic" size={3.0} material="brand" color="#F4E9DF" />
        </Hero3D>
      </Stage3D>
      <AbsoluteFill style={{ opacity: interpolate(frame, [cardIn - 2, cardIn + 2], [1, 0], clamp) }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 600 }}>
          <Pill at={fAnt + 4} size={38} bg="rgba(10,10,18,0.85)" border={ANTH} glow={ANTH}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 14 }}>
              ANTHROPIC
              {frame >= fMod ? (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 12 }}>
                  · <BrandLogo slug="claude" size={40} /> CLAUDE
                </span>
              ) : null}
            </span>
          </Pill>
        </div>
      </AbsoluteFill>
      {/* «una forma teórica de romperlo»: retícula (la matemática del cifrado) y el atajo que encuentra el modelo */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: latOn }}>
        <defs>
          <filter id="crLat" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        {Array.from({ length: LAT.rows }, (_, j) =>
          Array.from({ length: LAT.cols }, (_, i) => {
            const [x, y] = latPt(i, j);
            const pop = interpolate(frame - fMod - (i + j) * 1.2, [0, 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
            const jit = broken ? (random(`lj${i}${j}`) - 0.5) * interpolate(frame - fRom, [0, 6, 30], [0, 28, 18], clamp) : 0;
            return <circle key={`${i}-${j}`} cx={x + jit} cy={y + jit * 0.6} r={9 * pop} fill={broken ? ALERT : BLUE_L} opacity={0.9} />;
          }),
        )}
        {Array.from({ length: LAT.rows }, (_, j) => {
          const [xa, ya] = latPt(0, j);
          const [xb, yb] = latPt(LAT.cols - 1, j);
          return <line key={`r${j}`} x1={xa} y1={ya} x2={xb} y2={yb} stroke={BLUE} strokeWidth={2} opacity={0.35} />;
        })}
        {Array.from({ length: LAT.cols }, (_, i) => {
          const [xa, ya] = latPt(i, 0);
          const [xb, yb] = latPt(i, LAT.rows - 1);
          return <line key={`c${i}`} x1={xa} y1={ya} x2={xb} y2={yb} stroke={BLUE} strokeWidth={2} opacity={0.35} />;
        })}
        {[0, 1].map((layer) => (
          <path
            key={layer}
            d={"M " + LAT_PATH.map(([i, j]) => latPt(i, j).join(" ")).join(" L ")}
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={1 - pathP}
            fill="none"
            stroke={layer ? "#FFFFFF" : CYAN}
            strokeWidth={layer ? 6 : 18}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={layer ? 1 : 0.6}
            filter={layer ? undefined : "url(#crLat)"}
          />
        ))}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1214, textAlign: "center", opacity: frame >= cardOut ? 1 : 0, scale: String(popSpring(frame, fps, cardOut)) }}>
        <span style={{ fontFamily: FONT_HEAD, fontSize: 50, color: "#fff", background: broken ? ALERT : BLUE, padding: "0 22px 2px", borderRadius: 12, boxShadow: `0 6px 0 ${C.ink}, 0 0 30px ${broken ? ALERT : BLUE}` }}>
          ATAQUE TEÓRICO
        </span>
      </div>
      <Cracks at={fRom} seed="q1" cx={latPt(3, 2)[0]} cy={latPt(3, 2)[1]} len={330} n={8} color={ALERT} width={5} />
      {/* tarjeta + sello «CONFIRMADO · Anthropic» (gta-fx, traducido): «Claude halló un ataque teórico contra el cifrado» */}
      <AbsoluteFill style={{ opacity: interpolate(frame, [cardOut - 6, cardOut], [1, 0], clamp) }}>
        <GtaFx name="ia-confirmado" from={cardIn} durationInFrames={Math.max(1, cardOut - cardIn)} style={{ translate: "0 -130px" }} />
      </AbsoluteFill>
      <Sparks at={fRom} x={latPt(3, 2)[0]} y={latPt(3, 2)[1]} n={30} seed="qrom" speed={26} colors={["#FFFFFF", ALERT, CYAN]} />
      <WhiteFlash at={fRom} peak={0.22} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. NSA — escudo «NSA», aviso y medidor: amenaza SIGNIFICATIVA, pero NO INMEDIATA
// =====================================================================
const Shield: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 1.15} viewBox="0 0 100 115">
    <defs>
      <linearGradient id="crShield" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1d4f9c" />
        <stop offset="1" stopColor="#071a3a" />
      </linearGradient>
    </defs>
    <path d="M 50 4 L 92 18 L 92 52 Q 92 90 50 111 Q 8 90 8 52 L 8 18 Z" fill="url(#crShield)" stroke={BLUE_L} strokeWidth={4} />
    <path d="M 50 14 L 83 25 L 83 52 Q 83 82 50 99 Q 17 82 17 52 L 17 25 Z" fill="none" stroke={CYAN} strokeWidth={1.5} opacity={0.7} />
  </svg>
);

const GAUGE = { cx: 540, cy: 900, r: 250 };
const Nsa: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("nsa", q, startMs);
  const fNsa = w("nsa") - 2;
  const fAvisa = w("avisa") - 2;
  const fLab = w("laboratorios") - 2;
  const fAme = w("amenaza") - 2;
  const fSig = w("significativa") - 1;
  const fAun = w("aunque") - 2;
  const fInm = w("inmediata") - 2;
  const sh = useShake(fSig, 10, 16);
  // aguja: de baja a «significativa» (zona roja); no se inventa ningún número, solo la etiqueta oficial
  const needle = interpolate(frame, [fAme, fSig + 4], [-82, 52], { ...clamp, easing: Easing.out(Easing.back(1.4)) }) + (frame >= fSig ? Math.sin((frame - fSig) / 2.2) * interpolate(frame - fSig, [0, 24], [4, 0.8], clamp) : 0);
  const gaugeOn = interpolate(frame, [fLab - 6, fLab + 6], [0, 1], clamp);
  const arc = (a0: number, a1: number, r: number) => {
    const p = (a: number) => [GAUGE.cx + r * Math.cos(((a - 90) * Math.PI) / 180), GAUGE.cy + r * Math.sin(((a - 90) * Math.PI) / 180)];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a1);
    return `M ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`;
  };
  const alarm = frame >= fAvisa && frame < fAvisa + 40 ? 0.5 + 0.5 * Math.sin((frame - fAvisa) / 2) : 0;
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fSig, 0.04)) }}>
      <UhdPhoto dir={IMG} name="servidores" dur={dur} zoom={[1.05, 1.2]} par={[-24, 26]} dim={0.42} tint={BLUE} />
      <AbsoluteFill style={{ background: ALERT, opacity: alarm * 0.12, mixBlendMode: "screen" }} />
      <AiImageNote top={192} />
      <Bar active={2} />
      {/* escudo con las siglas (no es el sello oficial) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 240, display: "flex", justifyContent: "center", alignItems: "center", gap: 26, opacity: frame >= fNsa ? 1 : 0, scale: String(popSpring(frame, fps, fNsa)) }}>
        <div style={{ position: "relative", width: 150, height: 172 }}>
          <Shield size={150} />
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: 56, color: "#fff", paddingBottom: 14 }}>NSA</div>
        </div>
        <div style={{ textAlign: "left" }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 92, lineHeight: 1, color: "#fff", textShadow: `0 6px 0 ${C.ink}` }}>LA NSA AVISA</div>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 28, color: BLUE_L, letterSpacing: "0.06em" }}>AGENCIA DE SEGURIDAD DE EE. UU.</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 458 }}>
        <Pill at={fLab} size={34} border={CYAN}>
          LO QUE HAN HALLADO LOS LABORATORIOS DE IA
        </Pill>
      </div>
      {/* medidor de amenaza */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: gaugeOn }}>
        <defs>
          <filter id="crGauge" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>
        <path d={arc(-90, -30, GAUGE.r)} stroke={GREEN} strokeWidth={46} fill="none" />
        <path d={arc(-28, 28, GAUGE.r)} stroke={C.yellow} strokeWidth={46} fill="none" />
        <path d={arc(30, 90, GAUGE.r)} stroke={ALERT} strokeWidth={46} fill="none" opacity={frame >= fSig ? 1 : 0.7} />
        {frame >= fSig ? <path d={arc(30, 90, GAUGE.r)} stroke={ALERT} strokeWidth={70} fill="none" filter="url(#crGauge)" opacity={0.5 + 0.3 * Math.sin(frame / 3)} /> : null}
        {Array.from({ length: 13 }, (_, i) => {
          const a = -90 + i * 15;
          const r0 = GAUGE.r - 44;
          const r1 = GAUGE.r - 62;
          const rad = ((a - 90) * Math.PI) / 180;
          return <line key={i} x1={GAUGE.cx + r0 * Math.cos(rad)} y1={GAUGE.cy + r0 * Math.sin(rad)} x2={GAUGE.cx + r1 * Math.cos(rad)} y2={GAUGE.cy + r1 * Math.sin(rad)} stroke="#fff" strokeWidth={4} opacity={0.7} />;
        })}
        <g transform={`rotate(${needle} ${GAUGE.cx} ${GAUGE.cy})`}>
          <path d={`M ${GAUGE.cx - 14} ${GAUGE.cy} L ${GAUGE.cx} ${GAUGE.cy - GAUGE.r + 30} L ${GAUGE.cx + 14} ${GAUGE.cy} Z`} fill="#fff" />
        </g>
        <circle cx={GAUGE.cx} cy={GAUGE.cy} r={26} fill="#fff" stroke={C.ink} strokeWidth={6} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: GAUGE.cy - 150, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: "#fff", letterSpacing: "0.2em", opacity: frame >= fAme ? 1 : 0 }}>
        AMENAZA
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: GAUGE.cy + 40, display: "flex", justifyContent: "center", opacity: frame >= fSig ? 1 : 0 }}>
        <Slam at={fSig} from={2.5} dur={6} rotate={-4}>
          <MetalText text="SIGNIFICATIVA" size={124} top="#FFFFFF" mid="#FFC2C8" bot={ALERT} shineAt={fSig + 10} glow={ALERT} />
        </Slam>
      </div>
      {/* «aunque no inmediata» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1128, display: "flex", justifyContent: "center", opacity: frame >= fAun ? 1 : 0, scale: String(popSpring(frame, fps, fAun)) }}>
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 18, fontFamily: FONT_HEAD, fontSize: 70, color: C.ink, background: GREEN, padding: "0 30px 4px", borderRadius: 16, boxShadow: `0 8px 0 ${C.ink}, 0 0 40px ${GREEN}` }}>
          <svg width={56} height={56} viewBox="0 0 40 40" style={{ opacity: frame >= fInm ? 1 : 0 }}>
            <circle cx={20} cy={20} r={17} fill="none" stroke={C.ink} strokeWidth={5} />
            <path d="M 20 9 L 20 21 L 28 25" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          </svg>
          PERO NO INMEDIATA
        </div>
      </div>
      <CircleMark at={fInm} w={640} h={140} color={C.yellow} style={{ left: 220, top: 1102 }} />
      <Shockwave at={fSig} x={540} y={GAUGE.cy} color={ALERT} />
      <Sparks at={fSig} x={540} y={GAUGE.cy + 110} n={28} seed="nsig" speed={24} colors={["#FFFFFF", "#FFC2C8", ALERT]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. GIGANTES — contador «8 gigantes tecnológicos» (gta-fx), logos reales y candado poscuántico que se cierra
// =====================================================================
const BRANDS = [
  { slug: "apple", q: "apple" },
  { slug: "google", q: "google" },
  { slug: "microsoft", q: "microsoft" },
  { slug: "amazon", q: "amazon" },
];
const Gigantes: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("gigantes", q, startMs);
  const f8 = w("8") - 3;
  const fPiden = w("piden") - 2;
  const fCuanto = w("cuanto") - 2;
  const fPosc = w("poscuantico") - 2;
  const fLock = fPosc + 4;
  const sh = useShake(fPosc, 9, 14);
  const counterOut = Math.min(fPiden - 2, f8 + 84);
  const after = interpolate(frame, [counterOut - 2, counterOut + 6], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="boveda" dur={dur} zoom={[1.04, 1.18]} par={[26, -24]} dim={0.4} tint={BLUE} />
      <AiImageNote top={192} />
      <Bar active={3} />
      {/* logos reales: aparecen al nombrarlos */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", gap: 26 }}>
        {BRANDS.map((b) => {
          const at = w(b.q) - 2;
          return (
            <div
              key={b.slug}
              style={{
                width: 190,
                height: 150,
                borderRadius: 26,
                background: "rgba(6,14,32,0.88)",
                border: `3px solid ${frame >= at && frame < at + 10 ? "#fff" : BLUE_L}`,
                boxShadow: `0 0 ${frame >= at && frame < at + 10 ? 50 : 24}px ${BLUE}99`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                opacity: frame >= at ? 1 : 0,
                scale: String(popSpring(frame, fps, at)),
                translate: `0 ${interpolate(frame - at, [0, 8], [-40, 0], { ...clamp, easing: Easing.out(Easing.back(2)) })}px`,
              }}
            >
              <BrandLogo slug={b.slug} size={84} />
            </div>
          );
        })}
      </div>
      {/* contador gta-fx «8 · gigantes tecnológicos · piden pasar ya al cifrado poscuántico» */}
      <AbsoluteFill style={{ opacity: interpolate(frame, [counterOut - 5, counterOut], [1, 0], clamp) }}>
        <GtaFx name="ia-gigantes" from={f8} durationInFrames={Math.max(1, counterOut - f8)} style={{ translate: "0 40px" }} />
      </AbsoluteFill>
      {/* después: candado poscuántico que se cierra y brilla */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 452, opacity: after }}>
        <Pill at={fPiden} size={44} border={GREEN} glow={GREEN}>
          PIDEN PASAR CUANTO ANTES AL…
        </Pill>
      </div>
      <Stage3D top={540} height={440} fov={26} camera={[0, 0, 10]} fade={0} accent={GREEN} light="#C9FFE4">
        <Hero3D at={counterOut} spin={0} sway={0.35} float={0.08} turn={-1.6} scale={Math.max(0.001, after)}>
          <Padlock3D at={counterOut} color={LOCK} accent={frame >= fLock ? GREEN : BLUE} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 0, right: 0, top: 990, display: "flex", flexDirection: "column", alignItems: "center", opacity: frame >= fPosc ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <TargetMark at={fPosc} size={300} color={GREEN} light="#C9FFE4" style={{ left: "50%", top: "50%", marginLeft: -150, marginTop: -150 }} />
          <Slam at={fPosc} from={2.5} dur={6} rotate={-4}>
            <MetalText text="CIFRADO POSCUÁNTICO" size={104} top="#FFFFFF" mid="#C9FFE4" bot={GREEN} shineAt={fPosc + 10} glow={GREEN} />
          </Slam>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1150, opacity: frame >= fCuanto ? after : 0 }}>
        <Pill at={fCuanto} size={34} border={C.yellow} glow={C.yellow} color={C.yellow}>
          RESISTENTE A LOS ORDENADORES CUÁNTICOS
        </Pill>
      </div>
      <Shockwave at={fLock} x={540} y={760} color={GREEN} />
      <Sparks at={fLock} x={540} y={760} n={28} seed="glk" speed={24} colors={["#FFFFFF", "#C9FFE4", GREEN]} />
      <Embers n={16} seed="gge" size={0.6} opacity={0.5} speed={0.6} palette={ICE} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿te preocupa la seguridad de tus datos? + candado 3D y toque en «SÍ»
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fDatos = w("datos") - 2;
  const fLeo = w("leo") - 4;
  const fCom = w("comentarios");
  const fTap = fDatos + 12;
  const tx = lerp(frame, fDatos - 4, fTap - 2, 960, 330, EASE_MOVE);
  const ty = lerp(frame, fDatos - 4, fTap - 2, 1250, 990, EASE_MOVE);
  const press = interpolate(frame, [fTap - 2, fTap, fTap + 3, fTap + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fLeo, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="ciudad" dur={dur} zoom={[1.2, 1.3]} par={[22, -22]} pan={[0, -40]} dim={0.44} tint={BLUE} />
      <AiImageNote top={192} />
      <Bar active={4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center" }}>
        <MaskLine delay={0} size={78} shadow={C.ink}>
          ¿Te preocupa la seguridad
        </MaskLine>
        <MaskLine delay={4} size={104} color={BLUE_L} shadow={C.ink}>
          de tus datos?
        </MaskLine>
      </div>
      <Stage3D top={540} height={340} fov={28} camera={[0, 0, 10]} fade={0} accent={BLUE} light={CYAN}>
        <Hero3D at={2} spin={0} sway={0.35} float={0.08} turn={-1.6}>
          <Padlock3D at={2} color={LOCK} accent={BLUE} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 120, right: 120, top: 905, display: "flex", gap: 40, justifyContent: "center" }}>
        {[
          { t: "SÍ", c: BLUE },
          { t: "NO", c: "#2d3550" },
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
      <Shockwave at={fTap} x={330} y={990} color={CYAN} max={300} width={20} />
      <Sparks at={fTap} x={330} y={990} n={20} seed="ctap" speed={20} colors={["#FFFFFF", BLUE_L, CYAN]} />
      {frame >= fDatos - 4 && frame < fTap + 16 ? (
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
        <Slam at={fLeo} from={2.4} dur={5} rotate={-8}>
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
      <div style={{ position: "absolute", left: 60, right: 60, top: 1232, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 19, color: "#fff", opacity: lerp(frame, 10, 20, 0, 0.78) }}>
        Fuentes: Anthropic, NSA y 8 tecnológicas (vía AP, Axios, TechCrunch y Euronews)
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#020612" }}>
    <UhdPhoto dir={IMG} name="candado" dur={1} zoom={[1.1, 1.1]} par={[0, 0]} dim={0.3} tint={BLUE} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ position: "relative", width: 170, height: 170, flex: "none" }}>
          <Stage3D width={250} height={250} left={-40} top={-40} fov={24} fade={0} accent={BLUE} light={CYAN}>
            <Hero3D at={-60} spin={0} float={0} rotation={[0.12, -0.42, 0]}>
              <Logo3D slug="anthropic" size={3.2} material="brand" color="#F4E9DF" />
            </Hero3D>
          </Stage3D>
        </div>
        <MetalText text="LA IA HALLA" size={150} top="#FFFFFF" mid={BLUE_L} bot={BLUE} shineAt={-100} glow={BLUE} />
      </div>
      <div style={{ marginTop: 6 }}>
        <MetalText text="GRIETAS" size={290} top="#FFFFFF" mid={BLUE_L} bot={BLUE} shineAt={-100} glow={CYAN} />
      </div>
      <div style={{ marginTop: 4, fontFamily: FONT_HEAD, fontSize: 88, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 34px 4px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)`, whiteSpace: "nowrap" }}>
        EN EL CIFRADO DE INTERNET
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1290, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_HEAD, fontSize: 76, color: "#fff", background: ALERT, padding: "4px 34px 8px", borderRadius: 20, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${ALERT}` }}>
        LA NSA: AMENAZA SIGNIFICATIVA
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1450, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 38, color: "#fff" }}>
      PERO NO INMEDIATA · ANTHROPIC Y CLAUDE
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
  { key: "quien", firstSeg: "quien", C: Quien, Enter: enterDown, overlap: TEAR, sfx: null },
  { key: "nsa", firstSeg: "nsa", C: Nsa, Enter: enterUp, overlap: TEAR, sfx: null },
  { key: "gigantes", firstSeg: "gigantes", C: Gigantes, Enter: enterDown, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: enterUp, overlap: TEAR, sfx: null },
];

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  return (
    <>
      {/* gancho: glitch + golpe, «GRIETAS» que se agrietan, «EN EL CIFRADO», «INTERNET» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.glitch} volume={0.45} />
      <Sfx at={at("hook", "encontrado") - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("hook", "grietas") - 1} src="impact" volume={0.42} />
      <Sfx at={at("hook", "grietas")} src="glitch" volume={0.3} />
      <Sfx at={at("hook", "cifrado") - 2} src="stamp" volume={0.4} />
      <Sfx at={at("hook", "internet") - 2} src="impact" volume={0.32} />
      {/* corte en cada cambio de escena: glitch */}
      {["lema", "quien", "nsa", "gigantes", "cierre"].map((id) => (
        <Sfx key={id} at={sceneF(id) - 1} src={TRANS_SFX.glitch} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={at("quien", "anthropic") - 2} src="whoosh" volume={0.3} />
      <Sfx at={at("quien", "claude") - 2} src="shimmer" volume={0.3} />
      <Sfx at={at("quien", "para") - 1} src="stamp" volume={0.4} />
      <Sfx at={at("quien", "romperlo") - 1} src="impact" volume={0.4} />
      <Sfx at={at("quien", "romperlo")} src="glitch" volume={0.26} />
      <Sfx at={at("nsa", "nsa") - 2} src="whoosh" volume={0.3} />
      <Sfx at={at("nsa", "avisa") - 2} src="scan" volume={0.3} />
      <Sfx at={at("nsa", "amenaza") - 2} src="riser" volume={0.24} />
      <Sfx at={at("nsa", "significativa") - 1} src="impact" volume={0.42} />
      <Sfx at={at("nsa", "aunque") - 2} src="pop" volume={0.3} />
      <Sfx at={at("nsa", "inmediata") - 2} src="ding" volume={0.3} />
      <Sfx at={at("gigantes", "8") - 3} src="whoosh" volume={0.3} />
      {[0, 3, 6, 9].map((k) => (
        <Sfx key={k} at={at("gigantes", "8") + k} src="tick" volume={0.22} />
      ))}
      {["apple", "google", "microsoft", "amazon"].map((q) => (
        <Sfx key={q} at={at("gigantes", q) - 2} src="pop" volume={0.26} />
      ))}
      <Sfx at={at("gigantes", "piden") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("gigantes", "poscuantico") + 2} src="lock" volume={0.42} />
      <Sfx at={at("gigantes", "poscuantico") - 2} src="impact" volume={0.36} />
      <Sfx at={at("cierre", "datos") + 10} src="lock" volume={0.35} />
      <Sfx at={at("cierre", "leo") - 4} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
