/**
 * HISTORIA: «Maryland declara el estado de emergencia por ciberataques que atribuye a la inteligencia artificial»
 * (Noticia IA · 13 dic 2026; orden del viernes 11 dic. 2026).
 * - El gobernador de Maryland, Wes Moore, declaró el 11 de diciembre el estado de emergencia por lo que llama
 *   «incidentes de ciberseguridad coordinados impulsados por IA»: es el primer estado de EE. UU. que lo hace. Los ataques
 *   han golpeado sistemas de más de una docena de estados. Maryland desconectó su portal del paro (BEACON) como
 *   precaución y la orden permite activar los planes de emergencia y llamar a la Guardia Nacional (comunicado del
 *   gobernador; The Hill, TIME, PBS NewsHour, The Daily Record, 11-12 dic. 2026).
 * - Detalle útil (consejo práctico): si cae una web oficial, no pinches enlaces que prometan arreglarlo.
 * - Opinión del canal, dicha como opinión: «es un aviso serio; la defensa tiene que ir tan rápido como la IA».
 *
 * Estilo v2 tematizado (ciberseguridad): cortes «glitch» azules (transitions.tsx) y alerta roja; fotos UHD generadas con
 * IA en local (./img.sh: edificio de gobierno con cúpula bajo luces de emergencia, pasillo de servidores con alarmas y
 * candado roto sobre un circuito; parallax 2.5D, photo.tsx); modelos 3D (models3d.tsx): candado que se abre en
 * «ciberataques», pasillo de servidores que se apaga en «desconectó» y núcleo de IA frente al candado en el cierre;
 * grietas, rejilla de casillas que se encienden en rojo, interruptor del portal del paro, mensaje trampa con «NO PINCHES»,
 * carrera ataque-defensa, tarjeta «MI OPINIÓN», toque en SÍ y en NO y dos efectos gta-fx en español (sello
 * «CONFIRMADO · Gobierno de Maryland · 11 dic. 2026» y misión «Lo útil · Si cae una web oficial»).
 * Sin logo de empresa: la protagonista es un estado de EE. UU. (ningún paquete de logos lo tiene); se escribe su nombre.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Glow3D, Hero3D, NeuralCore3D, Padlock3D, Server3D, Stage3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, Glitchy, makeEnter, TargetMark, TRANS_SFX } from "./transitions";

const IMG = "2026-12-13-ia"; // fotos de ./img.sh stories/2026-12-13-ia (prompts en script.json → "imagenes")

const DATE = "13 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={5} label="NOTICIA IA" date={DATE} />;
const BLUE = "#0B84F3"; // acento de las noticias de IA
const BLUE_L = "#5CC2FF";
const CYAN = "#5CE1FF";
const ALERT = "#FF3B4E"; // alerta roja de emergencia
const ALERT_L = "#FF9AA4";
const GOLD = "#FFC94A";
const LOCK = "#AFC3DD"; // acero azulado del candado
const YES = "#2ECC71";
const NO = "#FF4D4D";
const NO_L = "#FF9C9C";
const ICE: [string, string, string] = ["#FFFFFF", BLUE_L, BLUE];
const EMBERS_RED: [string, string, string] = ["#FFFFFF", ALERT_L, ALERT];
const ALERT_GRAD = `linear-gradient(90deg, ${ALERT} 0%, #A3101F 100%)`;

// transiciones del tema: glitch azul (ciberseguridad), hacia arriba o hacia abajo
const Open = makeEnter("glitch", 1, BLUE, CYAN, -3);
const enterUp = makeEnter("glitch", 1, BLUE, CYAN);
const enterDown = makeEnter("glitch", -1, BLUE, CYAN);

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

// grietas que se dibujan desde un punto (como en anthropic-cifrado-scenes.tsx)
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
  color = ALERT_L,
  width = 6,
}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const paths = crackPaths(seed, n, cx, cy, len);
  const settle = interpolate(frame, [at + 22, at + 40], [1, 0.45], clamp); // ya formadas, se quedan de fondo
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none", opacity: settle }}>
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

// luz roja de emergencia que late en los bordes de la pantalla
const AlarmGlow: React.FC<{ from: number; strength?: number }> = ({ from, strength = 1 }) => {
  const frame = useCurrentFrame();
  if (frame < from) return null;
  const pulse = 0.5 + 0.5 * Math.sin(((frame - from) / 30) * Math.PI * 2 * 1.4);
  const a = interpolate(frame, [from, from + 6], [0, 1], clamp) * (0.35 + 0.45 * pulse) * strength;
  return <AbsoluteFill style={{ pointerEvents: "none", boxShadow: `inset 0 0 220px 40px rgba(255,40,60,${a.toFixed(3)})` }} />;
};

// ---------- iconos ----------
const PinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={14} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} />
    <circle cx={16.5} cy={10.5} r={3} fill="#fff" opacity={0.8} />
    <path d="M 20 24 L 20 38" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

const WarnIcon: React.FC<{ size: number; color?: string }> = ({ size, color = ALERT }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ flex: "none" }}>
    <path d="M 50 8 L 94 88 L 6 88 Z" fill={color} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    <rect x={45} y={34} width={10} height={30} rx={4} fill="#fff" />
    <circle cx={50} cy={75} r={6} fill="#fff" />
  </svg>
);

const ShieldIcon: React.FC<{ size: number; color?: string }> = ({ size, color = BLUE }) => (
  <svg width={size} height={size * 1.15} viewBox="0 0 100 115" style={{ flex: "none" }}>
    <path d="M 50 6 L 92 22 L 88 62 Q 82 92 50 108 Q 18 92 12 62 L 8 22 Z" fill={color} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 50 22 L 56 40 L 75 40 L 60 51 L 66 70 L 50 58 L 34 70 L 40 51 L 25 40 L 44 40 Z" fill="#fff" />
  </svg>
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
// 1. GANCHO — se abre con el glitch azul: «MARYLAND» cae sobre el edificio de gobierno, «ESTADO DE EMERGENCIA» en rojo
//    con la alarma latiendo, el candado 3D salta y se agrieta en «ciberataques» y «ATRIBUIDOS A LA IA»
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const fMar = Math.max(0, w("maryland") - 2);
  const fDec = w("declara") - 2;
  const fEme = w("emergencia") - 2;
  const fCib = w("ciberataques") - 2;
  const fAtr = w("atribuye") - 2;
  const fInt = w("inteligencia") - 2;
  const shA = useShake(fEme + 2, 9, 14);
  const shB = useShake(fCib + 4, 8, 12);
  const z = punch(frame, fps, fEme + 2, 0.04) * punch(frame, fps, fCib + 4, 0.04);
  const STAGE_TOP = 372;
  const red = frame >= fCib;
  return (
    <AbsoluteFill style={{ background: "#03060d" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="capitolio" dur={dur} zoom={[1.08, 1.22]} par={[-30, 28]} dim={0.5} tint={BLUE} />
          <Embers n={30} seed="mdh" size={0.7} opacity={0.5} speed={1} palette={frame >= fEme ? EMBERS_RED : ICE} />
          <Glint at={fEme + 2} color="rgba(255,154,164,0.3)" />
        </Open>
        <AlarmGlow from={fEme} />
        <AiImageNote top={118} align="right" />
        {/* «MARYLAND» cae desde el primer fotograma */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 220, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <MetalText text="MARYLAND" size={150} top="#FFFFFF" mid={BLUE_L} bot={BLUE} shineAt={fMar + 6} glow={BLUE} />
          </Slam>
        </div>
        {/* candado 3D: salta en «ciberataques» */}
        <Stage3D top={STAGE_TOP} height={520} fov={28} camera={[0, 0, 10]} fade={0} accent={red ? ALERT : BLUE} light={red ? ALERT_L : CYAN}>
          <Hero3D at={-4} spin={0} sway={0.45} float={0.07} turn={-1.5} scale={1.35}>
            <Padlock3D at={-4} open={fCib + 2} color={LOCK} accent={red ? ALERT : BLUE} />
          </Hero3D>
          <Glow3D color={red ? ALERT : BLUE} size={6} position={[0, 0, -1]} opacity={0.5} />
        </Stage3D>
        <Cracks at={fCib + 2} seed="h1" cx={540} cy={STAGE_TOP + 290} len={260} n={9} />
        <Sparks at={fCib + 2} x={540} y={STAGE_TOP + 260} n={26} seed="mdc" speed={24} colors={["#FFFFFF", ALERT_L, GOLD]} />
        {/* «ESTADO DE EMERGENCIA» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", justifyContent: "center", opacity: frame >= fEme ? 1 : 0 }}>
          <Slam at={fEme} from={2.6} dur={5} rotate={-6}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 96, lineHeight: 1.12, color: "#fff", background: ALERT_GRAD, padding: "0 36px 6px", borderRadius: 20, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px ${ALERT}aa`, whiteSpace: "nowrap" }}>
              ESTADO DE EMERGENCIA
            </div>
          </Slam>
        </div>
        <Shockwave at={fEme + 2} x={540} y={990} color={ALERT_L} max={420} />
        <WhiteFlash at={fEme + 2} peak={0.22} />
        {/* «CIBERATAQUES ATRIBUIDOS A LA IA» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1100, display: "flex", justifyContent: "center" }}>
          <Pill at={fCib} size={36} border={CYAN} glow={BLUE}>
            <span>CIBERATAQUES</span>
            <span style={{ color: frame >= fAtr ? "#fff" : "rgba(255,255,255,0.35)" }}>ATRIBUIDOS A LA</span>
            <Glitchy at={fInt} dur={12}>
              <span style={{ display: "inline-block", fontFamily: FONT_HEAD, fontWeight: 400, fontSize: 56, lineHeight: 1, color: C.ink, background: `linear-gradient(180deg, ${CYAN}, ${BLUE_L})`, borderRadius: 12, padding: "2px 14px 4px", opacity: frame >= fInt ? 1 : 0 }}>IA</span>
            </Glitchy>
          </Pill>
        </div>
        <Sparks at={fInt + 2} x={880} y={1140} n={18} seed="mdi" speed={18} colors={["#FFFFFF", CYAN, BLUE_L]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, fDec - 8, fDec, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="11 DIC 2026" />
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro azul sobre los servidores desenfocados)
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
          <line x1="280" y1="280" x2="280" y2="110" stroke={ALERT} strokeWidth="10" strokeLinecap="round" transform={`rotate(${ang} 280 280)`} />
          <circle cx="280" cy="280" r="18" fill={ALERT} />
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
      <CircleMark at={fMenos + 2} w={530} h={248} color={ALERT_L} width={10} style={{ left: 528, top: 1036 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. EL PRIMERO — sello gta-fx «CONFIRMADO · Gobierno de Maryland · 11 dic. 2026»; «1º ESTADO EN HACERLO» y una rejilla de
//    casillas que se encienden en rojo hasta «MÁS DE UNA DOCENA DE ESTADOS»
// =====================================================================
const COLS = 10;
const ROWS = 5;
const DOT = 58;
const GAP = 20;
// doce casillas en rojo («más de una docena»), sin pretender que sean estados concretos: es una rejilla, no un mapa
const HIT = [3, 8, 12, 17, 21, 26, 30, 34, 39, 41, 45, 48];
const Primero: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("primero", q, startMs, n);
  const fPri = Math.max(0, w("primer") - 2);
  const fAta = w("ataques") - 2;
  const fGol = w("golpeado") - 2;
  const fDoc = w("docena") - 2;
  const fEst = w("estados") - 2;
  const stampFrom = 2;
  const stampLen = Math.min(76, Math.max(20, fDoc - 6 - stampFrom));
  const sh = useShake(fDoc + 2, 8, 12);
  const gridW = COLS * DOT + (COLS - 1) * GAP;
  const gx = (1080 - gridW) / 2;
  const gy = 430;
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fDoc + 2, 0.03)) }}>
      <UhdPhoto dir={IMG} name="servidores" dur={dur} zoom={[1.05, 1.2]} par={[24, -22]} dim={0.6} tint={BLUE} />
      <Embers n={16} seed="mdp" size={0.55} opacity={0.45} speed={0.5} palette={ICE} />
      <AlarmGlow from={fGol} strength={0.7} />
      <AiImageNote top={192} />
      <Bar active={1} />
      {/* «1º ESTADO EN HACERLO» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", justifyContent: "center", opacity: frame >= fPri ? 1 : 0 }}>
        <Slam at={fPri} from={2.4} dur={5} rotate={-4}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: FONT_HEAD, fontSize: 84, lineHeight: 1.1, color: "#fff", background: `linear-gradient(90deg, ${BLUE}, #0757A8)`, padding: "0 34px 4px", borderRadius: 18, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${BLUE}99`, whiteSpace: "nowrap" }}>
            <span style={{ color: GOLD }}>1º</span> ESTADO EN HACERLO
          </div>
        </Slam>
      </div>
      {/* rejilla: las casillas se encienden en rojo con «golpeado» */}
      <div style={{ position: "absolute", left: gx - 26, top: gy - 26, width: gridW + 52, height: ROWS * DOT + (ROWS - 1) * GAP + 52, borderRadius: 26, ...card(frame >= fGol ? ALERT_L : BLUE_L), opacity: frame >= fAta - 4 ? 1 : 0, scale: String(popSpring(frame, fps, fAta - 4)) }} />
      {Array.from({ length: COLS * ROWS }, (_, i) => {
        const cx = gx + (i % COLS) * (DOT + GAP);
        const cy = gy + Math.floor(i / COLS) * (DOT + GAP);
        const k = HIT.indexOf(i);
        const hitAt = k >= 0 ? fGol + Math.round((k / HIT.length) * Math.max(6, fDoc - fGol + 4)) : 1e9;
        const on = frame >= hitAt;
        const p = interpolate(frame, [hitAt, hitAt + 5], [0, 1], clamp);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: cx,
              top: cy,
              width: DOT,
              height: DOT,
              borderRadius: 12,
              background: on ? ALERT : "rgba(92,194,255,0.16)",
              border: `3px solid ${on ? "#fff" : "rgba(92,194,255,0.45)"}`,
              boxShadow: on ? `0 0 ${18 + 20 * (1 - p)}px ${ALERT}` : "none",
              scale: String(on ? 1 + 0.35 * (1 - p) : 1),
              opacity: frame >= fAta - 2 + Math.floor(i / COLS) ? 1 : 0,
            }}
          />
        );
      })}
      <div style={{ position: "absolute", left: 872, top: 360, width: 112, height: 112, borderRadius: 56, background: ALERT, border: "6px solid #fff", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px ${ALERT}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: 50, color: "#fff", rotate: "8deg", opacity: frame >= fDoc ? 1 : 0, scale: String(popSpring(frame, fps, fDoc)) }}>
        +12
      </div>
      <Shockwave at={fDoc + 2} x={540} y={615} color={ALERT_L} max={460} />
      {/* «MÁS DE UNA DOCENA DE ESTADOS» (cuando el sello ya se ha ido) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 900, display: "flex", justifyContent: "center", opacity: frame >= fDoc - 2 ? 1 : 0 }}>
        <Slam at={fDoc - 2} from={2.5} dur={5} rotate={5}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 66, lineHeight: 1.12, color: "#fff", background: ALERT_GRAD, padding: "0 30px 4px", borderRadius: 16, rotate: "2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${ALERT}aa`, whiteSpace: "nowrap" }}>
            MÁS DE UNA DOCENA <span style={{ opacity: frame >= fEst ? 1 : 0.3 }}>DE ESTADOS</span>
          </div>
        </Slam>
      </div>
      {/* sello gta-fx traducido: «CONFIRMADO · Fuente: Gobierno de Maryland · Orden · 11 dic. 2026» */}
      <GtaFx name="ia13-sello" from={stampFrom} durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))} style={{ scale: "0.7", transformOrigin: "66px 1413px", translate: "0 -118px" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LAS MEDIDAS — el pasillo de servidores en 3D se apaga en «desconectó» (interruptor del portal del paro a OFF) y la
//    orden permite llamar a la Guardia Nacional (escudo)
// =====================================================================
const Medidas: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("medidas", q, startMs, n);
  const fMar = Math.max(0, w("maryland") - 2);
  const fDes = w("desconecto") - 2;
  const fPar = w("paro") - 2;
  const fOrd = w("orden") - 2;
  const fGua = w("guardia") - 2;
  const fNac = w("nacional") - 2;
  const off = interpolate(frame, [fDes, fDes + 6], [0, 1], { ...clamp, easing: EASE_MOVE });
  const dark = off > 0.5;
  const sh = useShake(fDes + 4, 8, 12);
  const shG = useShake(fGua + 2, 8, 12);
  const knobX = interpolate(off, [0, 1], [96, 8]);
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shG.x}px ${sh.y + shG.y}px`, scale: String(punch(frame, fps, fGua + 2, 0.03)) }}>
      <UhdPhoto dir={IMG} name="servidores" dur={dur} zoom={[1.18, 1.3]} par={[-20, 20]} dim={0.55 + 0.25 * off} tint={BLUE} />
      <AiImageNote top={192} />
      <Bar active={2} />
      {/* pasillo de servidores en 3D: se apaga en «desconectó» */}
      <Stage3D top={220} height={440} fov={30} camera={[0, 0.5, 8]} fade={0} accent={dark ? "#8A1A26" : BLUE} light={dark ? "#FF6B78" : CYAN}>
        <Hero3D at={fMar - 4} spin={0} sway={0.25} float={0.03} turn={-0.9} scale={1.0}>
          <Server3D at={fMar - 4} accent={dark ? "#8A1A26" : BLUE} racks={4} />
        </Hero3D>
      </Stage3D>
      {/* interruptor «PORTAL DEL PARO» → OFF */}
      <div style={{ position: "absolute", left: 140, right: 140, top: 660, height: 150, borderRadius: 26, ...card(dark ? ALERT_L : BLUE_L), opacity: frame >= fMar ? 1 : 0, scale: String(popSpring(frame, fps, fMar)), display: "flex", alignItems: "center", gap: 26, padding: "0 30px" }}>
        <div style={{ position: "relative", width: 180, height: 96, borderRadius: 48, background: dark ? "#3a1016" : YES, border: `5px solid ${C.ink}`, flex: "none", boxShadow: "inset 0 4px 0 rgba(255,255,255,0.25)" }}>
          <div style={{ position: "absolute", left: knobX, top: 6, width: 74, height: 74, borderRadius: 37, background: "#fff", border: `4px solid ${C.ink}` }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 60, lineHeight: 1.05, color: "#fff", whiteSpace: "nowrap", opacity: frame >= fPar - 4 || dark ? 1 : 0.85 }}>PORTAL DEL PARO</div>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, letterSpacing: "0.08em", color: dark ? ALERT_L : "#9BE7A9", whiteSpace: "nowrap" }}>{dark ? "● DESCONECTADO" : "● EN LÍNEA"}</div>
        </div>
      </div>
      <Shockwave at={fDes + 4} x={290} y={735} color={ALERT_L} max={300} width={14} />
      {/* la orden permite llamar a la Guardia Nacional */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 862, display: "flex", justifyContent: "center" }}>
        <Pill at={fOrd} size={36} border={GOLD} glow={GOLD}>
          LA ORDEN PERMITE LLAMAR A LA
        </Pill>
      </div>
      <div style={{ position: "absolute", left: 540, top: 1022, width: 0, height: 0 }}>
        <Starburst at={fGua + 2} r={300} color={GOLD} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, display: "flex", justifyContent: "center", opacity: frame >= fGua ? 1 : 0 }}>
        <Slam at={fGua} from={2.5} dur={5} rotate={-5}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: FONT_HEAD, fontSize: 96, lineHeight: 1.1, color: "#fff", background: `linear-gradient(90deg, ${BLUE}, #0757A8)`, padding: "6px 36px 8px 24px", borderRadius: 20, rotate: "-2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${BLUE}aa`, whiteSpace: "nowrap" }}>
            <ShieldIcon size={92} color={GOLD} />
            GUARDIA <span style={{ opacity: frame >= fNac ? 1 : 0.35 }}>NACIONAL</span>
          </div>
        </Slam>
      </div>
      <Sparks at={fGua + 2} x={540} y={1030} n={22} seed="mdg" speed={22} colors={["#FFFFFF", GOLD, BLUE_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. LO ÚTIL — misión gta-fx «Lo útil · Si cae una web oficial» → «No pinches enlaces que prometan arreglarlo»; un mensaje
//    trampa con enlace, un dedo que se acerca… y «NO PINCHES EL ENLACE» lo tacha
// =====================================================================
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("util", q, startMs, n);
  const fUti = Math.max(0, w("util") - 2);
  const fCae = w("cae") - 2;
  const fWeb = w("web") - 2;
  const fPin = w("pinches") - 2;
  const fEnl = w("enlaces") - 2;
  const fArr = w("arreglarlo") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const sh = useShake(fPin + 2, 8, 12);
  const fingerY = interpolate(frame, [fPin - 12, fPin - 1], [1250, 960], { ...clamp, easing: EASE_MOVE });
  const fingerX = interpolate(frame, [fPin - 12, fPin - 1], [900, 720], { ...clamp, easing: EASE_MOVE });
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fPin + 2, 0.03)) }}>
      <UhdPhoto dir={IMG} name="candado" dur={dur} zoom={[1.12, 1.26]} par={[-24, 24]} dim={0.55} tint={BLUE} />
      <Embers n={14} seed="mdu" size={0.55} opacity={0.45} speed={0.5} palette={ICE} />
      <AiImageNote top={192} />
      <Bar active={3} />
      {/* etiqueta «LO ÚTIL» (consejo de TikTok: detalles útiles) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* misión gta-fx traducida: «Lo útil · Si cae una web oficial» → «No pinches enlaces que prometan arreglarlo» */}
      <GtaFx name="ia13-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* web oficial caída */}
      <div style={{ position: "absolute", left: 120, right: 120, top: 700, height: 96, borderRadius: 18, ...card(frame >= fCae ? ALERT_L : BLUE_L), display: "flex", alignItems: "center", gap: 16, padding: "0 24px", opacity: frame >= fWeb - 2 ? 1 : 0, scale: String(popSpring(frame, fps, fWeb - 2)) }}>
        <WarnIcon size={58} />
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", whiteSpace: "nowrap" }}>
          WEB OFICIAL · <span style={{ color: ALERT_L }}>NO DISPONIBLE</span>
        </div>
      </div>
      {/* mensaje trampa con enlace */}
      <div style={{ position: "absolute", left: 120, right: 120, top: 830, borderRadius: 26, background: "rgba(255,255,255,0.96)", border: `4px solid ${C.ink}`, boxShadow: `0 10px 0 ${C.ink}`, padding: "18px 26px", opacity: frame >= fPin - 14 ? 1 : 0, scale: String(popSpring(frame, fps, fPin - 14)), rotate: "-1deg" }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 800, fontSize: 32, color: "#1a1f2b", lineHeight: 1.25 }}>⚠️ Tu trámite ha fallado. Arréglalo aquí:</div>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 800, fontSize: 32, color: "#1F6FEB", textDecoration: "underline", marginTop: 6 }}>enlace-para-arreglarlo…</div>
      </div>
      {frame >= fPin - 12 && frame < fPin + 10 ? <Tap x={fingerX} y={fingerY} down={frame >= fPin - 2 && frame < fPin + 3} opacity={interpolate(frame, [fPin + 2, fPin + 10], [1, 0], clamp)} /> : null}
      {/* «NO PINCHES» tacha el mensaje */}
      {frame >= fPin ? (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
          {[
            [170, 840, 910, 990],
            [910, 840, 170, 990],
          ].map(([x1, y1, x2, y2], i) => {
            const p = interpolate(frame - fPin - i * 3, [0, 6], [0, 1], clamp);
            return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={NO} strokeWidth={26} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 12px ${NO})` }} />;
          })}
        </svg>
      ) : null}
      <TargetMark at={fPin} size={260} color={NO} light={NO_L} style={{ left: 540 - 130, top: 915 - 130 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1070, display: "flex", justifyContent: "center", opacity: frame >= fPin ? 1 : 0 }}>
        <Slam at={fPin} from={2.4} dur={5} rotate={6}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 92, lineHeight: 1.12, color: "#fff", background: ALERT_GRAD, padding: "0 34px 4px", borderRadius: 16, rotate: "3deg", border: `6px solid ${C.ink}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${ALERT}aa`, whiteSpace: "nowrap" }}>
            NO PINCHES <span style={{ opacity: frame >= fEnl ? 1 : 0.35 }}>EL ENLACE</span>
          </div>
        </Slam>
      </div>
      <Sparks at={fArr} x={540} y={1120} n={16} seed="mda" speed={18} colors={["#FFFFFF", ALERT_L, GOLD]} />
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(3,6,14,0) 66%, rgba(3,6,14,0.7) 75%, rgba(3,6,14,0.85) 100%)" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. MI OPINIÓN — «es un aviso serio» (triángulo de alerta) y «la defensa tiene que ir tan rápido como la IA» (carrera)
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("opinion", q, startMs, n);
  const fAvi = Math.max(0, w("aviso") - 2);
  const fSer = w("serio") - 2;
  const fDef = w("defensa") - 2;
  const fRap = w("rapido") - 2;
  const fIa = w("ia") - 2;
  const sh = useShake(fSer + 2, 8, 12);
  const shR = useShake(fIa + 2, 8, 12);
  // la IA (ataque) va por delante; la defensa la alcanza en «tan rápido como la IA»
  const atk = interpolate(frame, [fDef - 6, fDef + 18], [0.15, 0.82], { ...clamp, easing: EASE_MOVE });
  const def = interpolate(frame, [fDef - 6, fDef + 10, fRap, fIa + 4], [0.1, 0.4, 0.55, 0.82], { ...clamp, easing: EASE_MOVE });
  const even = frame >= fIa + 4;
  const TRACK = 900;
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shR.x}px ${sh.y + shR.y}px`, scale: String(punch(frame, fps, fSer + 2, 0.03) * punch(frame, fps, fIa + 4, 0.03)) }}>
      <AbsoluteFill style={{ filter: "blur(3px)", scale: "1.05" }}>
        <UhdPhoto dir={IMG} name="capitolio" dur={dur} zoom={[1.15, 1.28]} par={[0, 0]} dim={0.62} tint={BLUE} />
      </AbsoluteFill>
      <Embers n={14} seed="mdo" size={0.5} opacity={0.4} speed={0.5} palette={ICE} />
      <AiImageNote top={192} />
      <Bar active={4} />
      {/* tarjeta «MI OPINIÓN» (consejo de TikTok: da tu opinión sincera) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_HEAD, fontSize: 62, color: "#fff", background: BLUE, padding: "0 32px 4px 14px", borderRadius: 16, rotate: "2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 44px ${BLUE}` }}>
          <div style={{ width: 70, height: 70, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CommentBubble w={64} />
          </div>
          MI OPINIÓN
        </div>
      </div>
      {/* «AVISO SERIO» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", justifyContent: "center", alignItems: "center", gap: 24, opacity: frame >= fAvi ? 1 : 0, scale: String(popSpring(frame, fps, fAvi)) }}>
        <WarnIcon size={150} />
        <div style={{ fontFamily: FONT_HEAD, fontSize: 110, lineHeight: 1, color: "#fff", textShadow: `0 8px 0 ${C.ink}, 0 0 40px ${ALERT}` }}>
          AVISO <span style={{ color: frame >= fSer ? ALERT_L : "rgba(255,255,255,0.35)" }}>SERIO</span>
        </div>
      </div>
      <Shockwave at={fSer + 2} x={540} y={455} color={ALERT_L} max={360} />
      {/* la carrera: ataques con IA contra defensa */}
      {[
        { label: "ATAQUES CON IA", c: ALERT, cl: ALERT_L, v: atk, at: fDef - 6, icon: "IA" },
        { label: "DEFENSA", c: BLUE, cl: BLUE_L, v: def, at: fDef, icon: "" },
      ].map((r) => (
        <div key={r.label} style={{ position: "absolute", left: 90, top: r.icon ? 640 : 830, width: TRACK, height: 160, opacity: frame >= r.at ? 1 : 0, scale: String(popSpring(frame, fps, r.at)) }}>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, letterSpacing: "0.08em", color: r.cl }}>{r.label}</div>
          <div style={{ position: "absolute", left: 0, top: 56, width: TRACK, height: 86, borderRadius: 43, background: "rgba(255,255,255,0.08)", border: `3px solid ${r.cl}66` }} />
          <div style={{ position: "absolute", left: 0, top: 56, width: Math.max(86, TRACK * r.v), height: 86, borderRadius: 43, background: `linear-gradient(90deg, ${r.c}55, ${r.c})`, boxShadow: `0 0 30px ${r.c}` }} />
          <div style={{ position: "absolute", left: Math.max(0, TRACK * r.v - 92), top: 50, width: 98, height: 98, borderRadius: 49, background: "#fff", border: `6px solid ${r.c}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: 46, color: r.c }}>
            {r.icon ? r.icon : <ShieldIcon size={58} color={BLUE} />}
          </div>
        </div>
      ))}
      {/* «TAN RÁPIDO COMO LA IA» cuando la defensa alcanza a la IA */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1030, display: "flex", justifyContent: "center", opacity: frame >= fRap ? 1 : 0 }}>
        <Slam at={fRap} from={2.4} dur={5} rotate={-5}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 84, lineHeight: 1.12, color: C.ink, background: even ? `linear-gradient(180deg, #CFF7DC, ${YES})` : `linear-gradient(180deg, #FFFFFF, ${BLUE_L})`, padding: "0 30px 4px", borderRadius: 16, rotate: "-2deg", border: `6px solid ${C.ink}`, boxShadow: `0 10px 0 ${C.ink}`, whiteSpace: "nowrap" }}>
            TAN RÁPIDO COMO LA IA
          </div>
        </Slam>
      </div>
      <Sparks at={fIa + 4} x={830} y={880} n={22} seed="mdr" speed={22} colors={["#FFFFFF", BLUE_L, YES]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. CIERRE — ¿Tu país está preparado para algo así? núcleo de IA frente al candado en 3D + toque en SÍ y en NO
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fPre = w("preparado") - 2;
  const fAsi = w("asi") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const tapA = fAsi + 2; // toca el SÍ
  const tapB = tapA + 10; // y el NO (antes de que entre «TE LEO EN COMENTARIOS»): no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fAsi - 6, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fAsi - 6, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  const line2 = Math.max(2, fPre - 2);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="capitolio" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.56} tint={BLUE} />
      <Embers n={18} seed="mdz" size={0.55} opacity={0.45} speed={0.7} palette={ICE} />
      <AiImageNote top={192} />
      <Bar active={5} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center" }}>
        <MaskLine delay={0} size={84} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22 }}>
          ¿Tu país está preparado
        </MaskLine>
        <MaskLine delay={line2} size={84} color={BLUE_L} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22, opacity: frame > line2 ? 1 : 0 }}>
          para algo así?
        </MaskLine>
      </div>
      {/* núcleo de IA (ataque, rojo) frente al candado (defensa) en 3D */}
      <Stage3D top={450} height={440} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={CYAN}>
        <Hero3D at={-6} spin={0} sway={0.5} float={0.06} turn={-1.4} position={[-1.9, 0, 0]}>
          <NeuralCore3D at={-6} accent={ALERT} light={ALERT_L} radius={1.35} />
        </Hero3D>
        <Hero3D at={-2} spin={0} sway={0.4} float={0.06} turn={-1.6} position={[1.95, 0, 0]} scale={0.95}>
          <Padlock3D at={-2} color={LOCK} accent={BLUE} />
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
      {frame >= fAsi - 6 && frame < tapB + 16 ? <Tap x={tx} y={ty} down={(frame >= tapA - 2 && frame < tapA + 4) || (frame >= tapB - 2 && frame < tapB + 4)} opacity={interpolate(frame, [tapB + 8, tapB + 16], [1, 0], clamp)} /> : null}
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
        Fuentes: Gobierno de Maryland (11 dic. 2026), The Hill, TIME y PBS NewsHour
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#03060d" }}>
    <UhdPhoto dir={IMG} name="capitolio" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.4} tint={BLUE} />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 260px 60px rgba(255,40,60,0.55)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 22 }}>
        <MetalText text="MARYLAND" size={164} top="#FFFFFF" mid={BLUE_L} bot={BLUE} shineAt={-100} glow={BLUE} />
      </div>
    </div>
    <Stage3D left={40} top={560} width={1000} height={460} fov={30} camera={[0, 0, 10]} fade={0} accent={ALERT} light={ALERT_L}>
      <Hero3D at={-60} spin={0} float={0} position={[-1.95, 0, 0.3]} rotation={[0.05, 0.3, 0]}>
        <NeuralCore3D at={-60} accent={ALERT} light={ALERT_L} radius={1.4} />
      </Hero3D>
      <Hero3D at={-60} spin={0} float={0} position={[1.9, -0.05, 0]} rotation={[0.08, -0.42, 0.04]} scale={1.05}>
        <Padlock3D at={-60} open={-50} color={LOCK} accent={ALERT} />
      </Hero3D>
      <Glow3D color={ALERT} size={6} position={[0, 0, -1]} opacity={0.5} />
    </Stage3D>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 98, lineHeight: 1.1, color: "#fff", background: ALERT_GRAD, padding: "0 38px 6px", borderRadius: 24, rotate: "-3deg", boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${ALERT}aa`, whiteSpace: "nowrap" }}>ESTADO DE EMERGENCIA</div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 58, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, #FFFFFF, ${BLUE_L})`, padding: "0 34px 4px", borderRadius: 16, rotate: "2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${BLUE}aa`, whiteSpace: "nowrap" }}>
        CIBERATAQUES ATRIBUIDOS A LA IA
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", opacity: 0.8 }}>NOTICIA IA · EN MENOS DE 1 MINUTO</div>
    <AiImageNote top={1662} text="IMAGEN DE FONDO GENERADA CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, Enter: enterUp, overlap: TEAR, sfx: null },
  { key: "primero", firstSeg: "primero", C: Primero, Enter: enterDown, overlap: TEAR, sfx: null },
  { key: "medidas", firstSeg: "medidas", C: Medidas, Enter: enterUp, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: enterDown, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: enterUp, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: enterDown, overlap: TEAR, sfx: null },
];

const CUT_SFX: Record<string, string> = {
  lema: TRANS_SFX.glitch,
  primero: TRANS_SFX.glitch,
  medidas: TRANS_SFX.glitch,
  util: TRANS_SFX.glitch,
  opinion: TRANS_SFX.glitch,
  cierre: TRANS_SFX.glitch,
};

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const cTap = at("cierre", "asi"); // = tapA de la escena (fAsi + 2)
  return (
    <>
      {/* gancho: glitch + golpe, «estado de emergencia», el candado que salta y «IA» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.glitch} volume={0.42} />
      <Sfx at={at("hook", "declara") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("hook", "emergencia") - 6} src="riser" volume={0.2} />
      <Sfx at={at("hook", "emergencia")} src="impact" volume={0.42} />
      <Sfx at={at("hook", "ciberataques")} src="lock" volume={0.36} />
      <Sfx at={at("hook", "inteligencia")} src="glitch" volume={0.3} />
      {/* corte «glitch» en cada cambio de escena */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("primero") + 14} src="stamp" volume={0.4} />
      <Sfx at={at("primero", "primer") - 2} src="pop" volume={0.3} />
      <Sfx at={at("primero", "golpeado") - 2} src="blip" volume={0.3} />
      <Sfx at={at("primero", "docena")} src="impact" volume={0.38} />
      <Sfx at={at("medidas", "desconecto")} src="whoosh_down" volume={0.34} />
      <Sfx at={at("medidas", "orden") - 2} src="pop" volume={0.28} />
      <Sfx at={at("medidas", "guardia")} src="impact" volume={0.38} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "web") - 2} src="blip" volume={0.28} />
      <Sfx at={at("util", "pinches") - 12} src="whoosh" volume={0.26} />
      <Sfx at={at("util", "pinches")} src="stamp" volume={0.42} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "serio")} src="impact" volume={0.34} />
      <Sfx at={at("opinion", "defensa") - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("opinion", "ia") + 2} src="ding" volume={0.3} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 10} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
