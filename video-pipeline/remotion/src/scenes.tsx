/**
 * HISTORIA: «Los Simpson: Hit & Run vuelve: Activision anuncia una nueva versión del clásico de 2003» (videojuegos ·
 * 13 dic 2026; anuncio en The Game Awards, 10 dic. 2026).
 * - Activision anunció en The Game Awards una nueva versión de The Simpsons: Hit & Run (Radical Entertainment, 2003), el
 *   juego de conducir y hacer misiones por Springfield. La desarrolla el estudio Beenox y llega en verano de 2027 a PC y
 *   consolas (Hypebeast, GameRant, Insider Gaming, VGC y WDW News Today, 10-11 dic. 2026). Las fuentes no coinciden en si
 *   es «remake» o «remaster» ni en la lista exacta de consolas: el vídeo dice «nueva versión» y «PC y consolas».
 * - Detalle útil: llega en verano de 2027 a PC y consolas.
 * - Opinión del canal, dicha como opinión: «si mantiene el humor y las misiones locas del original, será un bombazo».
 *
 * Estilo v2 tematizado (serie de dibujos → cortes «iris» de dibujos animados en el rosa del canal con borde amarillo) y
 * «publicación útil» (README): fotos UHD generadas con IA en local (./img.sh: calle de casas pastel al atardecer, central
 * nuclear con dos torres y dónut rosa gigante en una cafetería retro; parallax 2.5D); 3D (models3d.tsx): logo real de
 * Activision en 3D en el gancho, el cierre y la miniatura, claqueta 3D (el tráiler de la gala), mando 3D en «lo útil» y
 * tarjeta 3D con la calle en el cierre; coche de dibujo que entra en la carretera de Springfield, cronómetro-dónut, línea
 * 2003 → 2026 con contador hasta 23 años, calendario «VERANO 2027», lista «SI MANTIENE…» con ✓ y explosión de cómic
 * «BOMBAZO», tarjeta «MI OPINIÓN», toque en SÍ y en NO (sin elegir) y dos efectos gta-fx en español (sello «CONFIRMADO ·
 * Activision · The Game Awards · 10 dic. 2026» y misión «Nueva misión · Verano de 2027 · Llega a PC y consolas»).
 * Logos reales: node src/tools/logos.mjs activision (Los Simpson y Beenox no están en ningún paquete: se escriben).
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Clapper3D, Gamepad3D, Glow3D, Hero3D, Logo3D, PhotoCard3D, Stage3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, makeEnter, TRANS_SFX } from "./transitions";

const IMG = "2026-12-13-videojuegos"; // fotos de ./img.sh stories/2026-12-13-videojuegos (prompts en script.json → "imagenes")

const DATE = "13 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="VIDEOJUEGOS" date={DATE} />;
const PINK = "#FF2E88"; // acento del canal en videojuegos
const PINK_L = "#FF8FC2";
const YELLOW = "#FFD90F"; // amarillo de dibujos animados
const YELLOW_L = "#FFF09A";
const SKY = "#7EC8E3";
const SKY_L = "#CDEFFF";
const SIGN = "#1F8A4C"; // verde de las señales de carretera
const DOUGH = "#E2A45C"; // masa del dónut
const YES = "#2ECC71";
const NO = "#FF4D4D";
const NO_L = "#FF9C9C";
const PINKS: [string, string, string] = ["#FFFFFF", PINK_L, PINK];
const SUNNY: [string, string, string] = ["#FFFFFF", YELLOW_L, YELLOW];
const PINK_GRAD = `linear-gradient(90deg, ${PINK} 0%, #B0125C 100%)`;
const YELLOW_GRAD = `linear-gradient(180deg, ${YELLOW_L}, ${YELLOW})`;

// transiciones del tema: «iris» de dibujos animados (serie, tráiler) en rosa con borde amarillo
const Open = makeEnter("iris", 1, PINK, YELLOW, -3);
const irisIn = makeEnter("iris", 1, PINK, YELLOW);
const irisOut = makeEnter("iris", -1, PINK, YELLOW);

const clampN = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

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

// tarjeta de dibujo (borde de color + sombra de tinta)
const toonCard = (c: string): React.CSSProperties => ({
  background: "linear-gradient(180deg, rgba(30,10,32,0.94), rgba(12,6,18,0.94))",
  border: `5px solid ${c}`,
  boxShadow: `0 12px 0 ${C.ink}, 0 0 44px ${c}55`,
});

// ---------- iconos y piezas de dibujo ----------
const PinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={14} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} />
    <circle cx={16.5} cy={10.5} r={3} fill="#fff" opacity={0.8} />
    <path d="M 20 24 L 20 38" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

/** Logo real de Activision (simple-icons) recortado a su altura: el SVG es cuadrado y la marca ocupa una franja central. */
const ActivisionMark: React.FC<{ w: number; color?: string }> = ({ w, color = "#FFFFFF" }) => (
  <div style={{ position: "relative", width: w, height: Math.round(w * 0.235), overflow: "hidden", flex: "none" }}>
    <BrandLogo slug="activision" size={w} color={color} style={{ position: "absolute", left: 0, top: -Math.round(w * 0.366) }} />
  </div>
);

/** Coche de dibujo visto de lado (mira a la derecha); `spin` gira las ruedas. */
const Car: React.FC<{ w: number; spin: number; color?: string }> = ({ w, spin, color = PINK }) => (
  <svg width={w} height={(w * 130) / 260} viewBox="0 0 260 130" style={{ overflow: "visible", display: "block" }}>
    <ellipse cx={130} cy={122} rx={116} ry={8} fill="rgba(0,0,0,0.35)" />
    <path d="M 66 56 L 88 18 Q 92 12 100 12 L 172 12 Q 180 12 184 18 L 206 56 Z" fill={color} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 82 52 L 98 24 L 132 24 L 132 52 Z" fill={SKY_L} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 142 52 L 142 24 L 172 24 L 190 52 Z" fill={SKY_L} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 14 66 Q 14 54 28 54 L 234 54 Q 250 54 252 68 L 254 92 Q 254 102 244 102 L 22 102 Q 12 102 12 92 Z" fill={color} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <rect x={18} y={74} width={232} height={7} fill="#fff" opacity={0.45} />
    <rect x={238} y={62} width={14} height={11} rx={3} fill={YELLOW} stroke={C.ink} strokeWidth={3} />
    <rect x={10} y={62} width={11} height={11} rx={3} fill={C.red} stroke={C.ink} strokeWidth={3} />
    {[66, 196].map((cx) => (
      <g key={cx} transform={`rotate(${spin} ${cx} 100)`}>
        <circle cx={cx} cy={100} r={22} fill="#1b1b22" stroke={C.ink} strokeWidth={4} />
        <circle cx={cx} cy={100} r={10} fill="#cfd3dc" />
        <line x1={cx - 9} y1={100} x2={cx + 9} y2={100} stroke="#6b7080" strokeWidth={3} />
        <line x1={cx} y1={91} x2={cx} y2={109} stroke="#6b7080" strokeWidth={3} />
      </g>
    ))}
  </svg>
);

/** Señal verde de carretera con su poste. */
const RoadSign: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
    <div style={{ fontFamily: FONT_HEAD, fontSize: 46, lineHeight: 1.1, color: "#fff", background: SIGN, border: "4px solid #fff", outline: `4px solid ${C.ink}`, borderRadius: 12, padding: "2px 20px 4px", whiteSpace: "nowrap", boxShadow: `0 8px 0 ${C.ink}` }}>{text} →</div>
    <div style={{ width: 16, height: 46, background: "#A3A9B5", borderLeft: `4px solid ${C.ink}`, borderRight: `4px solid ${C.ink}` }} />
  </div>
);

/** Cronómetro-dónut: el glaseado rosa (con virutas) avanza como el tiempo. */
const DonutClock: React.FC<{ sweep: number; ang: number }> = ({ sweep, ang }) => {
  const R = 196;
  const L = 2 * Math.PI * R;
  const done = sweep * 0.92;
  const N = 28;
  const COLS = [YELLOW, "#FFFFFF", SKY, "#7CFC9A", C.red];
  return (
    <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
      <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" stroke={C.ink} strokeWidth={4} />
      <circle cx="280" cy="280" r={R} fill="none" stroke={DOUGH} strokeWidth={150} />
      <circle cx="280" cy="280" r={R} fill="none" stroke={PINK_L} strokeWidth={112} strokeDasharray={L} strokeDashoffset={L * (1 - done)} transform="rotate(-90 280 280)" strokeLinecap="round" />
      {Array.from({ length: N }, (_, i) => {
        const a = ((i + 0.5) / N) * 2 * Math.PI;
        if ((i + 0.5) / N > done - 0.02) return null;
        const r = R + (((i * 37) % 5) - 2) * 15;
        const x = 280 + r * Math.sin(a);
        const y = 280 - r * Math.cos(a);
        return <rect key={i} x={x - 13} y={y - 4.5} width={26} height={9} rx={4.5} fill={COLS[i % COLS.length]} transform={`rotate(${(i * 53) % 180} ${x} ${y})`} />;
      })}
      <circle cx="280" cy="280" r={R + 75} fill="none" stroke={C.ink} strokeWidth={8} />
      <circle cx="280" cy="280" r={R - 75} fill="#14040e" stroke={C.ink} strokeWidth={8} />
      <path d="M 120 190 A 200 200 0 0 1 200 110" fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" opacity={0.35} />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1="280" y1="172" x2="280" y2="188" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
      ))}
      {[5, 4, 3, 2, 1].map((k) => (
        <line key={k} x1="280" y1="280" x2="280" y2="196" stroke={PINK_L} strokeWidth="9" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
      ))}
      <line x1="280" y1="280" x2="280" y2="194" stroke={YELLOW} strokeWidth="10" strokeLinecap="round" transform={`rotate(${ang} 280 280)`} />
      <circle cx="280" cy="280" r="15" fill={YELLOW} stroke={C.ink} strokeWidth={4} />
    </svg>
  );
};

const SunIcon: React.FC<{ size: number; rot: number }> = ({ size, rot }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ flex: "none", rotate: `${rot}deg` }}>
    {Array.from({ length: 10 }, (_, i) => (
      <path key={i} d="M -6 -29 L 0 -47 L 6 -29 Z" fill={YELLOW} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" transform={`rotate(${i * 36})`} />
    ))}
    <circle r={25} fill={YELLOW} stroke={C.ink} strokeWidth={4} />
  </svg>
);

const MonitorIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 60 60" style={{ flex: "none" }}>
    <rect x={4} y={8} width={52} height={34} rx={5} fill={SKY_L} stroke={C.ink} strokeWidth={5} />
    <rect x={24} y={42} width={12} height={8} fill={C.ink} />
    <rect x={14} y={50} width={32} height={6} rx={3} fill={C.ink} />
  </svg>
);

const PadIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size * 1.3} height={size} viewBox="0 0 78 60" style={{ flex: "none" }}>
    <path d="M 18 12 L 60 12 Q 74 12 76 30 L 77 44 Q 78 56 68 56 Q 60 56 54 44 L 24 44 Q 18 56 10 56 Q 0 56 1 44 L 2 30 Q 4 12 18 12 Z" fill={PINK_L} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <rect x={14} y={25} width={14} height={5} fill={C.ink} />
    <rect x={18.5} y={20.5} width={5} height={14} fill={C.ink} />
    <circle cx={56} cy={24} r={4} fill={C.ink} />
    <circle cx={64} cy={31} r={4} fill={C.ink} />
  </svg>
);

const Chip: React.FC<{ at: number; icon: React.ReactNode; children: React.ReactNode }> = ({ at, icon, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT_HEAD, fontSize: 62, lineHeight: 1.12, color: "#fff", background: "rgba(14,4,20,0.9)", border: `5px solid ${YELLOW}`, padding: "4px 30px 6px 22px", borderRadius: 999, boxShadow: `0 8px 0 ${C.ink}, 0 0 36px ${YELLOW}66`, opacity: frame >= at ? 1 : 0, scale: String(popSpring(frame, fps, at)), whiteSpace: "nowrap" }}>
      {icon}
      {children}
    </div>
  );
};

/** Hoja de calendario: «VERANO» (con sol) y el año. */
const Calendar: React.FC<{ at: number; numAt: number; left: number; top: number }> = ({ at, numAt, left, top }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ position: "absolute", left, top, width: 440, height: 330, borderRadius: 28, background: "#FFF8E6", border: `6px solid ${C.ink}`, boxShadow: `0 12px 0 ${C.ink}, 0 0 50px ${YELLOW}66`, overflow: "hidden", opacity: frame >= at ? 1 : 0, scale: String(popSpring(frame, fps, at)), rotate: "2deg" }}>
      <div style={{ height: 104, background: PINK_GRAD, borderBottom: `6px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
        <SunIcon size={74} rot={frame * 1.5} />
        <span style={{ fontFamily: FONT_HEAD, fontSize: 66, lineHeight: 1, color: "#fff", textShadow: `0 4px 0 ${C.ink}` }}>VERANO</span>
      </div>
      {[34, 366].map((x) => (
        <div key={x} style={{ position: "absolute", left: x, top: 14, width: 34, height: 34, borderRadius: 17, background: "#FFF8E6", border: `5px solid ${C.ink}` }} />
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 108, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 168, lineHeight: 1.15, color: C.ink, opacity: frame >= numAt ? 1 : 0, scale: String(popSpring(frame, fps, numAt)) }}>2027</div>
    </div>
  );
};

/** Casilla con ✓ que se dibuja (on 0→1). */
const TickBox: React.FC<{ size: number; on: number }> = ({ size, on }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ flex: "none" }}>
    <rect x={6} y={6} width={88} height={88} rx={18} fill={on > 0 ? YES : "rgba(255,255,255,0.12)"} stroke={on > 0 ? C.ink : "#fff"} strokeWidth={6} />
    <path d="M 26 52 L 43 69 L 76 32" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - on} />
  </svg>
);

/** Explosión de cómic (estrella irregular). */
const Kaboom: React.FC<{ w: number; h: number; spikes?: number; fill: string }> = ({ w, h, spikes = 16, fill }) => {
  const pts: string[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    const k = i % 2 === 0 ? 1 - ((i * 7) % 5) * 0.035 : 0.7 + ((i * 3) % 4) * 0.025;
    pts.push(`${((Math.cos(a) * w) / 2 * k).toFixed(1)},${((Math.sin(a) * h) / 2 * k).toFixed(1)}`);
  }
  return (
    <svg width={w + 20} height={h + 20} viewBox={`${-w / 2 - 10} ${-h / 2 - 10} ${w + 20} ${h + 20}`} style={{ overflow: "visible", display: "block" }}>
      <polygon points={pts.join(" ")} fill={fill} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
    </svg>
  );
};

// cursor de toque (círculo blanco)
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <div style={{ position: "absolute", left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: 38, background: "rgba(255,255,255,0.28)", border: "6px solid #fff", boxShadow: `0 0 0 4px ${C.ink}`, scale: String(down ? 0.8 : 1), opacity }} />
);

// =====================================================================
// 1. GANCHO — se abre con el iris: «LOS SIMPSON: HIT & RUN» cae sobre la calle, logo real de Activision en 3D, «¡VUELVE!»
//    con estallido; en «conducir» entra la carretera y el coche de dibujo, en «Springfield» la señal verde y en
//    «nueva versión» la pegatina amarilla
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const fHit = Math.max(0, w("hit") - 2);
  const fVue = w("vuelve") - 2;
  const fCon = w("conducir") - 2;
  const fSpr = w("springfield") - 2;
  const fNue = w("nueva") - 2;
  const shA = useShake(fVue + 2, 9, 14);
  const shB = useShake(fNue + 4, 8, 12);
  const z = punch(frame, fps, fVue + 2, 0.04) * punch(frame, fps, fNue + 4, 0.04);
  // el coche entra frenando en «conducir» y se queda rodando: la carretera sigue pasando por debajo
  const carAt = (f: number) => interpolate(f, [fCon - 8, fCon + 10], [-300, 250], { ...clamp, easing: Easing.bezier(0.15, 0.85, 0.35, 1) });
  const carX = carAt(frame);
  const carV = carX - carAt(frame - 1);
  const road = interpolate(frame, [fCon - 14, fCon - 4], [0, 1], { ...clamp, easing: EASE_MOVE });
  const roll = Math.max(0, frame - (fCon - 8)) * 24;
  const ROAD_TOP = 1150;
  return (
    <AbsoluteFill style={{ background: "#1a0f14" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="pueblo" dur={dur} zoom={[1.08, 1.22]} par={[-30, 28]} dim={0.46} tint={YELLOW} />
          <Embers n={26} seed="hrh" size={0.7} opacity={0.5} speed={0.9} palette={SUNNY} />
          <Glint at={fVue + 2} color="rgba(255,240,154,0.55)" />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* «LOS SIMPSON: HIT & RUN» cae desde el primer fotograma (no hay logo de Los Simpson en los paquetes: se escribe) */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 210, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Slam at={-5} from={1.6} dur={8}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 76, lineHeight: 1.1, color: YELLOW, textShadow: `0 6px 0 ${C.ink}, 0 0 30px ${C.ink}` }}>LOS SIMPSON:</div>
          </Slam>
          <Slam at={-3} from={1.8} dur={8}>
            <MetalText text="HIT & RUN" size={160} top="#FFFFFF" mid={YELLOW_L} bot={YELLOW} shineAt={fHit + 4} glow={PINK} />
          </Slam>
        </div>
        {/* logo real de Activision en 3D */}
        <Stage3D top={484} height={280} fov={30} camera={[0, 0, 7]} fade={0} accent={PINK} light={YELLOW_L}>
          <Hero3D at={-4} spin={0} sway={0.3} float={0.05} turn={-1.6} flips={[fVue]}>
            <Logo3D slug="activision" size={7.4} />
          </Hero3D>
          <Glow3D color={PINK} size={7} position={[0, 0, -1]} opacity={0.45} />
        </Stage3D>
        {/* «¡VUELVE!» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 772, display: "flex", justifyContent: "center", opacity: frame >= fVue ? 1 : 0 }}>
          <Slam at={fVue} from={2.6} dur={5} rotate={-6}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 130, lineHeight: 1.12, color: "#fff", background: PINK_GRAD, padding: "0 44px 6px", borderRadius: 24, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px ${PINK}99`, whiteSpace: "nowrap" }}>¡VUELVE!</div>
          </Slam>
        </div>
        <Sparks at={fVue + 2} x={540} y={850} n={28} seed="hrv" speed={26} colors={["#FFFFFF", PINK_L, YELLOW]} />
        <WhiteFlash at={fVue + 2} peak={0.22} />
        {/* la carretera de Springfield */}
        <div style={{ position: "absolute", left: 0, right: 0, top: ROAD_TOP, height: 100, background: "linear-gradient(180deg, #3a3a44, #24242c)", borderTop: `6px solid ${C.ink}`, borderBottom: `6px solid ${C.ink}`, overflow: "hidden", opacity: road, translate: `${(1 - road) * -300}px 0` }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 8, height: 4, background: "rgba(255,255,255,0.5)" }} />
          {Array.from({ length: 8 }, (_, i) => {
            const x = ((((i * 180 - roll) % 1440) + 1440) % 1440) - 180;
            return <div key={i} style={{ position: "absolute", left: x, top: 44, width: 100, height: 12, borderRadius: 6, background: YELLOW }} />;
          })}
        </div>
        {/* señal verde «SPRINGFIELD» */}
        <div style={{ position: "absolute", left: 690, top: 1042, opacity: frame >= fSpr ? 1 : 0, scale: String(popSpring(frame, fps, fSpr)), transformOrigin: "50% 100%" }}>
          <RoadSign text="SPRINGFIELD" />
        </div>
        {/* el coche, con líneas de velocidad detrás */}
        {frame >= fCon - 8 ? (
          <div style={{ position: "absolute", left: carX, top: ROAD_TOP - 42, translate: `0 ${Math.sin(frame / 2.4) * 2}px`, rotate: `${clampN(-carV * 0.1, -4, 0)}deg` }}>
            {[0, 1, 2, 3].map((k) => (
              <div key={k} style={{ position: "absolute", left: -70 - (k % 2) * 50 - ((frame * 9 + k * 37) % 60), top: 26 + k * 18, width: 80 + (k % 3) * 40, height: 6, borderRadius: 3, background: "#fff", opacity: 0.3 + Math.min(0.5, Math.abs(carV) / 40) }} />
            ))}
            <Car w={240} spin={(carX + roll) * 2.8} />
          </div>
        ) : null}
        <Sparks at={fCon + 8} x={262} y={ROAD_TOP + 66} n={14} seed="hrd" speed={14} colors={["#FFFFFF", "#D8D8D8", YELLOW_L]} />
        {/* «NUEVA VERSIÓN» (pegatina amarilla) */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 934, display: "flex", justifyContent: "center", opacity: frame >= fNue ? 1 : 0 }}>
          <div style={{ position: "relative", translate: "70px 0" }}>
            <Starburst at={fNue + 4} r={280} color={YELLOW_L} />
            <Slam at={fNue} from={2.2} dur={5} rotate={8}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 70, lineHeight: 1.15, color: C.ink, background: YELLOW_GRAD, padding: "0 28px 4px", borderRadius: 14, rotate: "4deg", border: `5px solid ${C.ink}`, boxShadow: `0 8px 0 ${C.ink}, 0 0 40px ${YELLOW}aa`, whiteSpace: "nowrap" }}>
                NUEVA VERSIÓN
              </div>
            </Slam>
          </div>
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="10 DIC 2026" />
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro-dónut sobre la calle desenfocada)
// =====================================================================
const Lema: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fMenos = wordF("lema", "menos", startMs);
  const sh = useShake(fMenos - 2, 9, 16);
  const sweep = lerp(frame, 0, dur, 0, 1, EASE_MOVE);
  const ang = lerp(frame, 0, dur, 0, 560, Easing.bezier(0.2, 0.75, 0.3, 1));
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fMenos - 2, 0.05)) }}>
      <AbsoluteFill style={{ filter: "blur(5px)", scale: "1.08" }}>
        <UhdPhoto dir={IMG} name="pueblo" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={PINK} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <DonutClock sweep={sweep} ang={ang} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <MaskLine delay={0} size={104} shadow={C.ink}>
          Te lo cuento en
        </MaskLine>
        <Slam at={fMenos - 2} from={2.3} dur={5} rotate={6}>
          <div style={{ marginTop: 12, fontFamily: FONT_HEAD, fontSize: 118, color: "#fff", background: PINK, padding: "0 30px 10px", rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 60px ${PINK}` }}>MENOS DE 1 MINUTO</div>
        </Slam>
      </div>
      <CircleMark at={fMenos + 2} w={530} h={248} color={YELLOW} width={10} style={{ left: 528, top: 1036 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. EL ANUNCIO — sello gta-fx «CONFIRMADO · Activision · The Game Awards · 10 dic. 2026»; claqueta 3D (el tráiler de la
//    gala) y el logo real de Activision; después la línea 2003 → 2026 con el cochecito y el contador hasta «23 AÑOS
//    DESPUÉS»; al final «LO DESARROLLA EL ESTUDIO BEENOX»
// =====================================================================
const Anuncio: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("anuncio", q, startMs, n);
  const fAct = Math.max(0, w("activision") - 2);
  const fAnu = w("anuncio") - 2;
  const fTga = w("the") - 2;
  const f23 = w("23") - 2;
  const fDes = w("despues") - 2;
  const fOri = w("original") - 2;
  const fDev = w("desarrolla") - 2;
  const fBee = w("beenox") - 2;
  const stampFrom = 2;
  const stampLen = Math.min(76, Math.max(60, f23 - 4)); // 2 s: se va justo cuando entra el contador grande
  const sh = useShake(fAnu + 2, 8, 12);
  const shB = useShake(fBee + 2, 9, 14);
  const phaseB = interpolate(frame, [f23 - 8, f23 + 2], [0, 1], { ...clamp, easing: EASE_MOVE });
  const years = Math.round(interpolate(frame, [f23 - 6, f23 + 10], [0, 23], { ...clamp, easing: EASE_MOVE }));
  const trip = interpolate(frame, [f23 - 6, f23 + 10], [0, 1], { ...clamp, easing: EASE_MOVE });
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shB.x}px ${sh.y + shB.y}px`, scale: String(punch(frame, fps, fAnu + 2, 0.03) * punch(frame, fps, fBee + 2, 0.04)) }}>
      <UhdPhoto dir={IMG} name="central" dur={dur} zoom={[1.05, 1.2]} par={[24, -22]} dim={0.5} tint={PINK} />
      <Embers n={16} seed="hra" size={0.55} opacity={0.45} speed={0.5} palette={SUNNY} />
      <AiImageNote top={192} />
      <Bar active={1} />
      {/* FASE A: Activision lo anunció en The Game Awards (la claqueta se cierra en «anunció») */}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - phaseB, translate: `0 ${-60 * phaseB}px` }}>
        <Stage3D top={232} height={330} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={YELLOW_L}>
          <Hero3D at={fAct - 4} spin={0} sway={0.4} float={0.05} turn={-1.2} scale={1.6}>
            <Clapper3D at={fAct - 4} clap={fAnu + 2} accent={PINK} />
          </Hero3D>
        </Stage3D>
        <div style={{ position: "absolute", left: 0, right: 0, top: 568, display: "flex", justifyContent: "center", opacity: frame >= fAct ? 1 : 0, scale: String(popSpring(frame, fps, fAct)) }}>
          <div style={{ padding: "18px 38px", borderRadius: 24, background: "rgba(14,4,20,0.88)", border: `4px solid ${PINK_L}`, boxShadow: `0 0 40px ${PINK}88` }}>
            <ActivisionMark w={380} />
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 712 }}>
          <Pill at={fTga} size={40} border={YELLOW} glow={YELLOW}>
            EN <span style={{ color: YELLOW }}>THE GAME AWARDS</span>
          </Pill>
        </div>
      </div>
      <Shockwave at={fAnu + 4} x={540} y={406} color={PINK_L} max={400} />
      <Sparks at={fAnu + 4} x={540} y={406} n={22} seed="hrc" speed={22} colors={["#FFFFFF", PINK_L, YELLOW]} />
      {/* FASE B: 2003 → 2026, «23 años después del original» */}
      <div style={{ position: "absolute", inset: 0, opacity: phaseB, translate: `0 ${30 * (1 - phaseB)}px` }}>
        {[
          { x: 80, y: "2003", t: "EL ORIGINAL", c: YELLOW, hi: fOri },
          { x: 640, y: "2026", t: "EL ANUNCIO", c: PINK_L, hi: 1e9 },
        ].map((b) => (
          <div key={b.y} style={{ position: "absolute", left: b.x, top: 296, width: 360, height: 236, borderRadius: 26, ...toonCard(b.c), scale: String(frame >= b.hi ? popSpring(frame, fps, b.hi) : 1) }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 14, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 116, lineHeight: 1.1, color: b.c }}>{b.y}</div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 20, display: "flex", justifyContent: "center" }}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 44, lineHeight: 1.15, color: frame >= b.hi ? C.ink : "#fff", background: frame >= b.hi ? YELLOW_GRAD : "transparent", borderRadius: 10, padding: "0 14px 2px" }}>{b.t}</div>
            </div>
          </div>
        ))}
        {/* carretera entre las dos fechas: el cochecito recorre los 23 años */}
        <div style={{ position: "absolute", left: 440, width: 200, top: 484, height: 10, borderRadius: 5, background: `repeating-linear-gradient(90deg, ${YELLOW} 0 22px, transparent 22px 40px)` }} />
        <div style={{ position: "absolute", left: 440 + trip * 200 - 56, top: 424 }}>
          <Car w={112} spin={trip * 900} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 610, display: "flex", justifyContent: "center", opacity: frame >= f23 - 6 ? 1 : 0 }}>
          <Slam at={f23 - 6} from={2.2} dur={5} rotate={-4}>
            <div style={{ display: "flex", alignItems: "center", gap: 24, rotate: "-2deg" }}>
              <span style={{ fontFamily: FONT_HEAD, fontSize: 176, lineHeight: 1.05, color: C.ink, background: YELLOW_GRAD, borderRadius: 22, padding: "0 24px 4px", minWidth: 262, textAlign: "center", border: `6px solid ${C.ink}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${YELLOW}aa` }}>{years}</span>
              <span style={{ display: "flex", flexDirection: "column", fontFamily: FONT_HEAD, lineHeight: 1.02, color: "#fff", textShadow: `0 6px 0 ${C.ink}` }}>
                <span style={{ fontSize: 108 }}>AÑOS</span>
                <span style={{ fontSize: 90, color: frame >= fDes ? PINK_L : "rgba(255,255,255,0.35)" }}>DESPUÉS</span>
              </span>
            </div>
          </Slam>
        </div>
      </div>
      <Shockwave at={f23 + 10} x={400} y={712} color={YELLOW_L} max={380} />
      <Sparks at={f23 + 10} x={400} y={712} n={20} seed="hr23" speed={20} colors={["#FFFFFF", YELLOW_L, PINK_L]} />
      {/* FASE C: lo desarrolla Beenox */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 848, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 38, letterSpacing: "0.06em", color: YELLOW_L, textShadow: `0 4px 0 ${C.ink}`, opacity: frame >= fDev ? 1 : 0, translate: `0 ${lerp(frame, fDev, fDev + 8, 20, 0, EASE_MOVE)}px` }}>
        LO DESARROLLA EL ESTUDIO
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 912, display: "flex", justifyContent: "center", opacity: frame >= fBee ? 1 : 0 }}>
        <Slam at={fBee} from={2.5} dur={5} rotate={5}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 130, lineHeight: 1.12, color: "#fff", background: PINK_GRAD, padding: "0 46px 6px", borderRadius: 22, rotate: "2deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px ${PINK}99`, whiteSpace: "nowrap" }}>BEENOX</div>
        </Slam>
      </div>
      <Shockwave at={fBee + 2} x={540} y={990} color={PINK_L} max={380} />
      <Sparks at={fBee + 2} x={540} y={990} n={24} seed="hrb" speed={24} colors={["#FFFFFF", PINK_L, YELLOW]} />
      {/* sello gta-fx traducido: «CONFIRMADO · Fuente: Activision · The Game Awards · 10 dic. 2026» */}
      <GtaFx name="vj13-sello" from={stampFrom} durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))} style={{ scale: "0.7", transformOrigin: "66px 1413px", translate: "0 -118px" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — misión gta-fx «Nueva misión · Verano de 2027 · Llega a PC y consolas»; mando 3D, calendario «VERANO 2027»
//    y las fichas «PC» y «CONSOLAS» (sin logos de consolas: las fuentes no coinciden en la lista exacta)
// =====================================================================
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("util", q, startMs, n);
  const fUti = Math.max(0, w("util") - 2);
  const fLle = w("llega") - 2;
  const fVer = w("verano") - 2;
  const f27 = w("2027") - 2;
  const fPc = w("pc") - 2;
  const fCon = w("consolas") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const sh = useShake(f27 + 2, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, f27 + 2, 0.03)) }}>
      <UhdPhoto dir={IMG} name="pueblo" dur={dur} zoom={[1.14, 1.28]} par={[24, -24]} dim={0.56} tint={SKY} />
      <Embers n={14} seed="hru" size={0.55} opacity={0.45} speed={0.5} palette={SUNNY} />
      <AiImageNote top={192} />
      <Bar active={2} />
      {/* etiqueta «LO ÚTIL» (consejo de TikTok: detalles útiles) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* misión gta-fx traducida: «Nueva misión · Verano de 2027» → «Llega a PC y consolas» */}
      <GtaFx name="vj13-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* mando 3D: pulsa botones en «PC» y en «consolas» */}
      <Stage3D left={20} top={690} width={540} height={360} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={YELLOW_L}>
        {frame >= fLle - 4 ? (
          <Hero3D at={fLle - 4} spin={0} sway={0.45} float={0.05} turn={-1.4} scale={1.2}>
            <Gamepad3D at={fLle - 4} accent={PINK} press={[fPc + 2, fCon + 2]} />
          </Hero3D>
        ) : null}
      </Stage3D>
      <Calendar at={fVer} numAt={f27} left={566} top={706} />
      <Shockwave at={f27 + 2} x={786} y={930} color={YELLOW_L} max={300} width={14} />
      <Sparks at={f27 + 2} x={786} y={930} n={20} seed="hr27" speed={20} colors={["#FFFFFF", YELLOW_L, PINK_L]} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1092, display: "flex", justifyContent: "center", gap: 28 }}>
        <Chip at={fPc} icon={<MonitorIcon size={62} />}>
          PC
        </Chip>
        <Chip at={fCon} icon={<PadIcon size={50} />}>
          CONSOLAS
        </Chip>
      </div>
      {/* degradado inferior: deja leer los subtítulos sobre la foto */}
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(10,6,14,0) 66%, rgba(10,6,14,0.7) 75%, rgba(10,6,14,0.85) 100%)" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — «si mantiene el humor (✓) y las misiones locas (✓) del original, será un bombazo» (explosión de cómic)
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("opinion", q, startMs, n);
  const fMan = Math.max(0, w("mantiene") - 2);
  const fHum = w("humor") - 2;
  const fMis = w("misiones") - 2;
  const fLoc = w("locas") - 2;
  const fOri = w("original") - 2;
  const fSer = w("sera") - 2;
  const fBom = w("bombazo") - 2;
  const sh = useShake(fBom + 2, 12, 16);
  const kab = frame >= fBom ? popSpring(frame, fps, fBom) : 0;
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fBom + 2, 0.05)) }}>
      <AbsoluteFill style={{ filter: "blur(3px)", scale: "1.05" }}>
        <UhdPhoto dir={IMG} name="donut" dur={dur} zoom={[1.15, 1.28]} par={[0, 0]} dim={0.58} tint={PINK} />
      </AbsoluteFill>
      <Embers n={14} seed="hro" size={0.5} opacity={0.4} speed={0.5} palette={PINKS} />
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
      {/* la lista «SI MANTIENE…» */}
      <div style={{ position: "absolute", left: 90, right: 90, top: 384, height: 462, borderRadius: 30, ...toonCard(YELLOW), opacity: frame >= fMan - 10 ? 1 : 0, scale: String(popSpring(frame, fps, fMan - 10)) }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 22, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 64, lineHeight: 1.1, color: YELLOW }}>SI MANTIENE…</div>
        {[
          { t: "EL HUMOR", at: fHum, on: fHum + 4, size: 84 },
          { t: "LAS MISIONES LOCAS", at: fMis, on: fLoc + 2, size: 70 },
        ].map((r, i) => (
          <div key={r.t} style={{ position: "absolute", left: 44, right: 30, top: 122 + i * 140, height: 120, display: "flex", alignItems: "center", gap: 26, opacity: frame >= r.at ? 1 : 0.28 }}>
            <TickBox size={104} on={interpolate(frame, [r.on, r.on + 8], [0, 1], clamp)} />
            <span style={{ fontFamily: FONT_HEAD, fontSize: r.size, lineHeight: 1.05, color: "#fff", whiteSpace: "nowrap" }}>{r.t}</span>
          </div>
        ))}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 24, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, letterSpacing: "0.1em", color: PINK_L, opacity: frame >= fOri ? 1 : 0 }}>DEL ORIGINAL (2003)</div>
      </div>
      <Sparks at={fHum + 6} x={190} y={566} n={14} seed="hrhu" speed={16} colors={["#FFFFFF", "#9BE7A9", YELLOW_L]} />
      <Sparks at={fLoc + 4} x={190} y={706} n={14} seed="hrlo" speed={16} colors={["#FFFFFF", "#9BE7A9", YELLOW_L]} />
      {/* «SERÁ UN BOMBAZO»: explosión de cómic */}
      <div style={{ position: "absolute", left: 540, top: 1076, width: 0, height: 0 }}>
        <Starburst at={fBom + 2} r={420} color={YELLOW_L} />
      </div>
      <div style={{ position: "absolute", left: 540 - 390, top: 1076 - 180, width: 780, height: 360, scale: String(kab), rotate: `${Math.sin(frame / 7) * 2}deg`, opacity: frame >= fBom ? 1 : 0 }}>
        <Kaboom w={760} h={340} fill={PINK} />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Kaboom w={600} h={262} spikes={14} fill={YELLOW} />
        </div>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: 124, lineHeight: 1, color: C.ink, paddingBottom: 10 }}>BOMBAZO</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 862, display: "flex", justifyContent: "center", opacity: frame >= fSer ? 1 : 0, scale: String(popSpring(frame, fps, fSer)) }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, letterSpacing: "0.08em", color: "#fff", background: "rgba(14,4,20,0.92)", border: `4px solid ${PINK_L}`, borderRadius: 999, padding: "6px 28px", boxShadow: `0 6px 0 ${C.ink}` }}>SERÁ UN…</div>
      </div>
      <Shockwave at={fBom + 2} x={540} y={1076} color={YELLOW_L} max={460} />
      <Sparks at={fBom + 2} x={540} y={1076} n={32} seed="hrbo" speed={28} colors={["#FFFFFF", YELLOW, PINK_L]} />
      <WhiteFlash at={fBom + 2} peak={0.25} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿Lo volverías a jugar? logo de Activision y la calle en 3D + toque en SÍ y en NO
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fJug = w("jugar") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const tapA = fJug + 2; // toca el SÍ
  const tapB = tapA + 10; // y el NO (antes de que entre «TE LEO EN COMENTARIOS»): no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fJug - 6, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fJug - 6, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  const line2 = Math.max(2, fJug - 8);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="central" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.56} tint={PINK} />
      <Embers n={18} seed="hrz" size={0.55} opacity={0.45} speed={0.7} palette={SUNNY} />
      <AiImageNote top={192} />
      <Bar active={4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center" }}>
        <MaskLine delay={0} size={92} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22 }}>
          ¿Lo volverías
        </MaskLine>
        <MaskLine delay={line2} size={92} color={YELLOW} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22, opacity: frame > line2 ? 1 : 0 }}>
          a jugar?
        </MaskLine>
      </div>
      {/* logo real de Activision en 3D y la calle de Springfield en una tarjeta 3D */}
      <Stage3D top={470} height={420} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={YELLOW_L}>
        <Hero3D at={-6} spin={0} sway={0.35} float={0.06} turn={-1.4} flips={[fJug]} position={[-2.0, 0, 0]}>
          <Logo3D slug="activision" size={4.9} />
        </Hero3D>
        <Hero3D at={-2} spin={0} sway={0.4} float={0.06} turn={-1.6} position={[2.3, 0, 0]}>
          <PhotoCard3D dir={IMG} name="pueblo" width={2.5} accent={YELLOW} />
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
      {frame >= fJug - 6 && frame < tapB + 16 ? <Tap x={tx} y={ty} down={(frame >= tapA - 2 && frame < tapA + 4) || (frame >= tapB - 2 && frame < tapB + 4)} opacity={interpolate(frame, [tapB + 8, tapB + 16], [1, 0], clamp)} /> : null}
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
        Fuentes: Activision en The Game Awards (10 dic. 2026), recogido por Hypebeast, GameRant e Insider Gaming
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#1a0f14" }}>
    <UhdPhoto dir={IMG} name="pueblo" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.36} tint={YELLOW} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 26, fontFamily: FONT_HEAD, fontSize: 100, lineHeight: 1.05, color: YELLOW, textShadow: `0 8px 0 ${C.ink}, 0 0 40px ${C.ink}` }}>LOS SIMPSON</div>
      <div style={{ marginTop: 4 }}>
        <MetalText text="HIT & RUN" size={180} top="#FFFFFF" mid={YELLOW_L} bot={YELLOW} shineAt={-100} glow={PINK} />
      </div>
    </div>
    <Stage3D left={40} top={716} width={1000} height={370} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={YELLOW_L}>
      <Hero3D at={-60} spin={0} float={0} position={[-2.25, 0.1, 0.3]} rotation={[0.05, 0.32, 0]}>
        <Logo3D slug="activision" size={5.2} />
      </Hero3D>
      <Hero3D at={-60} spin={0} float={0} position={[3.15, -0.15, 0]} rotation={[0.4, -0.45, 0.12]} scale={0.62}>
        <Gamepad3D at={-60} accent={PINK} />
      </Hero3D>
      <Glow3D color={PINK} size={6} position={[0, 0, -1]} opacity={0.5} />
    </Stage3D>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1110, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 150, lineHeight: 1.1, color: "#fff", background: PINK_GRAD, padding: "0 50px 6px", borderRadius: 24, rotate: "-3deg", boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${PINK}aa`, whiteSpace: "nowrap" }}>¡VUELVE!</div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 58, lineHeight: 1.12, color: C.ink, background: YELLOW_GRAD, padding: "0 30px 4px", borderRadius: 16, rotate: "2deg", border: `5px solid ${C.ink}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${YELLOW}aa`, whiteSpace: "nowrap" }}>
        VERANO 2027 · PC Y CONSOLAS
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
  { key: "anuncio", firstSeg: "anuncio", C: Anuncio, Enter: irisOut, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: irisIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: irisOut, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: irisIn, overlap: TEAR, sfx: null },
];

const CUT_SFX: Record<string, string> = { lema: TRANS_SFX.iris, anuncio: TRANS_SFX.iris, util: TRANS_SFX.iris, opinion: TRANS_SFX.iris, cierre: TRANS_SFX.iris };

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const cTap = at("cierre", "jugar"); // = tapA de la escena (fJug + 2)
  return (
    <>
      {/* gancho: iris + golpe, «¡vuelve!», el coche que entra, la señal y la pegatina */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.iris} volume={0.42} />
      <Sfx at={Math.max(1, at("hook", "hit") - 2)} src="whoosh" volume={0.26} />
      <Sfx at={at("hook", "vuelve") - 6} src="riser" volume={0.2} />
      <Sfx at={at("hook", "vuelve")} src="impact" volume={0.42} />
      <Sfx at={at("hook", "conducir") - 8} src="whoosh" volume={0.34} />
      <Sfx at={at("hook", "springfield") - 2} src="pop" volume={0.3} />
      <Sfx at={at("hook", "nueva")} src="stamp" volume={0.34} />
      <Sfx at={at("hook", "nueva") + 4} src="shimmer" volume={0.26} />
      {/* corte «iris» (obturador) en cada cambio de escena */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("anuncio") + 14} src="stamp" volume={0.4} />
      <Sfx at={at("anuncio", "anuncio") + 2} src="impact" volume={0.3} />
      <Sfx at={at("anuncio", "the") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("anuncio", "23") - 8} src="tick" volume={0.26} />
      <Sfx at={at("anuncio", "23") + 8} src="shimmer" volume={0.28} />
      <Sfx at={at("anuncio", "desarrolla") - 2} src="blip" volume={0.24} />
      <Sfx at={at("anuncio", "beenox")} src="impact" volume={0.38} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "verano") - 2} src="blip" volume={0.28} />
      <Sfx at={at("util", "2027")} src="ding" volume={0.32} />
      <Sfx at={at("util", "pc") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "consolas") - 2} src="pop" volume={0.28} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "humor") + 2} src="ding" volume={0.26} />
      <Sfx at={at("opinion", "locas")} src="ding" volume={0.26} />
      <Sfx at={at("opinion", "bombazo") - 8} src="riser" volume={0.22} />
      <Sfx at={at("opinion", "bombazo")} src="boom" volume={0.42} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 10} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
