/**
 * HISTORIA: «OpenAI dice que su IA ha resuelto un problema matemático de un millón de dólares» (IA · 21 dic 2026).
 * - OpenAI publicó en GitHub el sábado 19 dic. por la noche (hora de EE. UU.) una prueba de casi mil páginas y su versión
 *   formal en Lean: dice que un modelo interno, sin nombre ni fecha de lanzamiento, ha demostrado la parte del rango de la
 *   conjetura de Birch y Swinnerton-Dyer para curvas elípticas sobre los racionales, que es como la enuncia el problema del
 *   premio del Instituto Clay (uno de los problemas del milenio, con 1 millón de dólares); la fórmula completa del
 *   coeficiente principal sigue sin resolverse en general. Scientific American (20 dic.): el matemático del MIT Andrew
 *   Sutherland comprobó de forma independiente la prueba en Lean (terminó hacia la 1:00 del domingo, hora del este de
 *   EE. UU.); eso no cubre el manuscrito en prosa. The Next Web: prueba principal de 896 páginas, tres artículos más y el
 *   código Lean en su repositorio público de matemáticas; OpenAI avisa de que lo no formalizado «podría tener errores».
 *   La conjetura es de los años 60 (Birch y Swinnerton-Dyer).
 * - Detalle útil: el millón aún no llega: las reglas del Instituto Clay exigen publicarla en una revista, esperar al menos
 *   2 años y que la comunidad matemática la acepte.
 * - Opinión del canal, dicha como opinión: «es enorme, pero hasta que la revisen los expertos, prudencia».
 *
 * Estilo v2 tematizado (un modelo de IA: cortes «glitch»; verificación e informe: cortes «scan»; en azul IA) y
 * «publicación útil»: fotos UHD generadas con IA en local (./img.sh: un toro dorado de luz en una sala de investigación,
 * un pasillo de supercomputadores, una pila enorme de folios y una medalla de oro en una vitrina; parallax 2.5D,
 * photo.tsx); modelos 3D (models3d.tsx): el logo real de OpenAI en 3D (gancho y miniatura), monedas 3D del premio (lo
 * útil), un trofeo 3D (opinión) y el núcleo neuronal 3D de la IA (cierre); curva elíptica que se dibuja con sus puntos,
 * ventana del verificador que comprueba la prueba, los tres pasos del premio Clay, tarjeta «MI OPINIÓN», toque en SÍ y
 * en NO y dos efectos gta-fx en español (sello «Verificó · Andrew Sutherland (MIT) · Prueba en Lean · 20 dic. 2026 ·
 * Comprobado», variante 1, y misión «Lo útil · ¿Y el millón? → Clay exige publicarla y esperar 2 años»). Ojo:
 * renderizar los gta-fx con --variables '{"variant": "1", "bg": "none"}'.
 * Sin garras ni arañazos (no es una noticia de acción ni de monstruos).
 * Logos: node src/tools/logos.mjs openai github
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Coins3D, Glow3D, Hero3D, Logo3D, NeuralCore3D, Stage3D, Trophy3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, Glitchy, makeEnter, TargetMark, TRANS_SFX } from "./transitions";

const IMG = "2026-12-21-ia";

const DATE = "21 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="NOTICIA IA" date={DATE} />;
const AB = "#0B84F3"; // azul IA
const AB_L = "#5CC2FF";
const CURVE = "#7FE9FF"; // trazo de la curva elíptica
const GOLD = "#FFD23F";
const GOLD_L = "#FFE99A";
const YES = "#2ECC71";
const YES_L = "#9BE7A9";
const NO = "#FF4D4D";
const NO_L = "#FF9C9C";
const GOLD_GRAD = `linear-gradient(180deg, #FFF6C9, ${GOLD})`;
const BG = "#060b18";

// transiciones del tema: «glitch» (un modelo de IA) y «scan» (la verificación), en azul IA; alterna el sentido
const Open = makeEnter("glitch", 1, AB, AB_L, -3);
const scanIn = makeEnter("scan", 1, AB, AB_L);
const glitchBack = makeEnter("glitch", -1, AB, AB_L);

const Pill: React.FC<{
  children: React.ReactNode;
  at: number;
  style?: React.CSSProperties;
  bg?: string;
  border?: string;
  size?: number;
  glow?: string;
  color?: string;
}> = ({ children, at, style, bg = "rgba(8,16,34,0.9)", border = AB_L, size = 40, glow = AB, color = "#fff" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        opacity: frame >= at ? 1 : 0,
        scale: String(popSpring(frame, fps, at)),
        ...style,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontFamily: FONT_BODY,
          fontWeight: 900,
          fontSize: size,
          color,
          background: bg,
          border: `3px solid ${border}`,
          padding: "10px 28px",
          borderRadius: 999,
          boxShadow: `0 0 34px ${glow}88`,
          whiteSpace: "nowrap",
        }}
      >
        {children}
      </div>
    </div>
  );
};

// cursor de toque (círculo blanco)
const Tap: React.FC<{
  x: number;
  y: number;
  down: boolean;
  opacity: number;
}> = ({ x, y, down, opacity }) => (
  <div
    style={{
      position: "absolute",
      left: x - 38,
      top: y - 38,
      width: 76,
      height: 76,
      borderRadius: 38,
      background: "rgba(255,255,255,0.28)",
      border: "6px solid #fff",
      boxShadow: `0 0 0 4px ${C.ink}`,
      scale: String(down ? 0.8 : 1),
      opacity,
    }}
  />
);

const card = (c: string): React.CSSProperties => ({
  background: "linear-gradient(180deg, rgba(14,26,52,0.95), rgba(6,11,24,0.95))",
  border: `4px solid ${c}`,
  boxShadow: `0 10px 0 ${C.ink}, 0 0 40px ${c}55`,
});

const Sticker: React.FC<{ at: number; text: string; rotate?: number; size?: number }> = ({ at, text, rotate = 6, size = 44 }) => (
  <Slam at={at} from={2.4} dur={5} rotate={10}>
    <div
      style={{
        fontFamily: FONT_HEAD,
        fontSize: size,
        lineHeight: 1.15,
        color: C.ink,
        background: GOLD_GRAD,
        padding: "0 18px 4px",
        borderRadius: 12,
        rotate: `${rotate}deg`,
        border: `4px solid ${C.ink}`,
        boxShadow: `0 8px 0 ${C.ink}, 0 0 30px ${GOLD}aa`,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  </Slam>
);

// curva elíptica y² = x³ − x (el óvalo y la rama), muestreada una vez; se dibuja con un trazo que avanza
const SX = 210; // px por unidad en x
const SY = 118; // px por unidad en y
const curveY = (x: number) => Math.sqrt(Math.max(0, x * x * x - x));
const ovalPath = (() => {
  const xs: number[] = [];
  for (let i = 0; i <= 60; i++) xs.push(-1 + (1 - Math.cos((Math.PI * i) / 60)) / 2); // −1 → 0, más fino en los extremos
  const up = xs.map((x) => [x, curveY(x)]);
  const down = [...xs].reverse().map((x) => [x, -curveY(x)]);
  return [...up, ...down].map(([x, y], i) => `${i ? "L" : "M"}${(x * SX).toFixed(1)} ${(-y * SY).toFixed(1)}`).join(" ") + " Z";
})();
const branchPath = (() => {
  const XM = 1.95;
  const xs: number[] = [];
  for (let i = 0; i <= 60; i++) xs.push(1 + (XM - 1) * (1 - Math.cos((Math.PI * i) / 120)));
  const down = [...xs].reverse().map((x) => [x, -curveY(x)]);
  const up = xs.map((x) => [x, curveY(x)]);
  return [...down, ...up].map(([x, y], i) => `${i ? "L" : "M"}${(x * SX).toFixed(1)} ${(-y * SY).toFixed(1)}`).join(" ");
})();
const DOTS = [-0.78, -0.3, 1.25, 1.6, 1.85].map((x, i) => ({ x, y: (i % 2 ? -1 : 1) * curveY(x) }));

const EllipticCurve: React.FC<{ at: number; dotsAt: number; cx: number; cy: number; scale?: number; opacity?: number }> = ({
  at,
  dotsAt,
  cx,
  cy,
  scale = 1,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [at, at + 26], [0, 1], { ...clamp, easing: EASE_MOVE });
  const glow = 0.6 + 0.4 * Math.sin(frame / 5);
  const W = 1000;
  const H = 640;
  return (
    <svg
      width={W}
      height={H}
      viewBox={`${-W / 2} ${-H / 2} ${W} ${H}`}
      style={{ position: "absolute", left: cx - W / 2, top: cy - H / 2, overflow: "visible", opacity, scale: String(scale) }}
    >
      {/* ejes */}
      <line x1={-460} y1={0} x2={460} y2={0} stroke="#ffffff" strokeOpacity={0.3 * draw} strokeWidth={3} />
      <line x1={0} y1={-300} x2={0} y2={300} stroke="#ffffff" strokeOpacity={0.3 * draw} strokeWidth={3} />
      <g transform="translate(-60 0)" style={{ filter: `drop-shadow(0 0 ${10 + 10 * glow}px ${AB_L})` }}>
        <path d={ovalPath} fill="none" stroke={CURVE} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
        <path d={branchPath} fill="none" stroke={CURVE} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
        {DOTS.map((d, i) => {
          const t = dotsAt + i * 3;
          const s = interpolate(frame, [t, t + 5, t + 9], [0, 1.5, 1], clamp);
          return <circle key={i} cx={d.x * SX} cy={-d.y * SY} r={15 * s} fill={GOLD} stroke="#fff" strokeWidth={4} />;
        })}
      </g>
    </svg>
  );
};

// ventana del verificador: líneas de la prueba que pasan, barra de progreso y «✔ VERSIÓN FORMAL: OK»
const LINE_W = [520, 380, 610, 300, 560, 450, 640, 350, 500, 420, 590, 330];
const Checker: React.FC<{ at: number; runAt: number; okAt: number; left: number; top: number; w: number; h: number }> = ({
  at,
  runAt,
  okAt,
  left,
  top,
  w,
  h,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [runAt, okAt], [0, 1], clamp);
  const scroll = Math.max(0, frame - runAt) * 7;
  const ok = frame >= okAt;
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width: w,
        height: h,
        borderRadius: 26,
        overflow: "hidden",
        ...card(ok ? YES_L : AB_L),
        opacity: frame >= at ? 1 : 0,
        scale: String(popSpring(frame, fps, at)),
      }}
    >
      <div
        style={{
          height: 64,
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "0 24px",
          background: "rgba(255,255,255,0.08)",
          borderBottom: "2px solid #ffffff22",
        }}
      >
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <div key={c} style={{ width: 20, height: 20, borderRadius: 10, background: c }} />
        ))}
        <div style={{ marginLeft: 14, fontFamily: FONT_BODY, fontWeight: 800, fontSize: 30, color: "#ffffffcc" }}>
          🖥️ VERIFICADOR · PRUEBA EN LEAN
        </div>
      </div>
      <div style={{ position: "absolute", left: 30, right: 30, top: 84, bottom: 96, overflow: "hidden" }}>
        <div style={{ translate: `0 ${-(scroll % 560)}px` }}>
          {[...LINE_W, ...LINE_W, ...LINE_W].map((lw, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, height: 40 }}>
              <div
                style={{
                  width: 26,
                  fontFamily: FONT_BODY,
                  fontWeight: 900,
                  fontSize: 26,
                  color: YES_L,
                  opacity: frame >= runAt ? 1 : 0,
                }}
              >
                ✔
              </div>
              <div style={{ width: Math.min(lw, w - 120), height: 14, borderRadius: 7, background: i % 3 ? "#5CC2FF55" : "#ffffff55" }} />
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 30, right: 30, bottom: 34, height: 30, borderRadius: 15, background: "#ffffff1f" }}>
        <div
          style={{
            width: `${p * 100}%`,
            height: "100%",
            borderRadius: 15,
            background: ok ? `linear-gradient(90deg, ${YES}, ${YES_L})` : `linear-gradient(90deg, ${AB}, ${AB_L})`,
            boxShadow: `0 0 18px ${ok ? YES : AB}`,
          }}
        />
      </div>
      {ok ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: h / 2 - 70, display: "flex", justifyContent: "center" }}>
          <Slam at={okAt} from={2.4} dur={5} rotate={-10}>
            <div
              style={{
                fontFamily: FONT_HEAD,
                fontSize: 64,
                whiteSpace: "nowrap",
                color: "#fff",
                background: YES,
                border: `6px solid ${C.ink}`,
                borderRadius: 16,
                padding: "0 26px 4px",
                rotate: "-4deg",
                boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${YES}`,
              }}
            >
              ✔ VERSIÓN FORMAL: OK
            </div>
          </Slam>
        </div>
      ) : null}
    </div>
  );
};

// =====================================================================
// 1. GANCHO — se abre con el «glitch» azul sobre el toro de luz: el logo real de OpenAI en 3D (da una vuelta en
//    «resuelto»), «SEGÚN OPENAI», «🤖 SU IA HA RESUELTO», «🧮 UN PROBLEMA MATEMÁTICO» y cae «1.000.000 $» metálico con
//    onda, chispas y destello
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const fIa = Math.max(4, w("ia") - 2);
  const fRes = w("resuelto") - 2;
  const fPro = w("problema") - 2;
  const fMil = w("millon") - 2;
  const fDol = w("dolares") - 2;
  const shA = useShake(fMil + 2, 10, 14);
  const z = punch(frame, fps, fRes + 2, 0.03) * punch(frame, fps, fMil + 2, 0.05);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x}px ${shA.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="toro" dur={dur} zoom={[1.08, 1.24]} par={[-30, 28]} dim={0.52} tint={AB} />
          <Glint at={fMil + 2} color={GOLD_L} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* quién lo dice: OpenAI (es su afirmación) */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
          <Pill at={0} size={40} border="#ffffff" glow={AB}>
            <BrandLogo slug="openai" size={44} />
            SEGÚN <span style={{ color: AB_L }}>OPENAI</span>
          </Pill>
        </div>
        {/* el logo real de OpenAI en 3D */}
        <div
          style={{
            position: "absolute",
            left: 240,
            top: 330,
            width: 600,
            height: 380,
            background: "radial-gradient(closest-side, rgba(6,11,24,0.6), rgba(6,11,24,0))",
          }}
        />
        <Stage3D top={320} height={400} fov={30} camera={[0, 0, 10]} fade={0} accent={AB} light={AB_L}>
          <Hero3D at={-4} spin={0} sway={0.4} float={0.06} turn={-1.2} flips={[fRes + 2]}>
            <Logo3D slug="openai" size={3.4} material="chrome" />
          </Hero3D>
          <Glow3D color={AB} size={6} position={[0, 0, -1.4]} opacity={0.45} />
        </Stage3D>
        {/* «1.000.000 $» cae */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 722,
            display: "flex",
            justifyContent: "center",
            opacity: frame >= fMil ? 1 : 0,
          }}
        >
          <div style={{ position: "relative" }}>
            <Starburst at={fMil + 2} r={280} color={GOLD_L} />
            <Slam at={fMil} from={2.2} dur={6}>
              <MetalText text="1.000.000 $" size={150} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fMil + 6} glow={AB} />
            </Slam>
          </div>
        </div>
        <Shockwave at={fMil + 2} x={540} y={815} color={GOLD_L} max={460} width={18} />
        <WhiteFlash at={fMil + 2} peak={0.22} />
        <Sparks at={fMil + 2} x={540} y={815} n={26} seed="ia21s" speed={22} colors={["#FFFFFF", GOLD_L, AB_L]} />
        {/* «su IA ha resuelto» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 962 }}>
          <Pill at={fIa} size={48} border={AB_L} glow={AB}>
            🤖 SU IA
            <span style={{ color: GOLD, opacity: frame >= fRes ? 1 : 0.12 }}>HA RESUELTO</span>
          </Pill>
        </div>
        {/* «un problema matemático» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1074 }}>
          <Pill at={fPro} size={44} border={GOLD_L} glow={GOLD}>
            🧮 UN PROBLEMA MATEMÁTICO
          </Pill>
        </div>
        <div style={{ position: "absolute", left: 660, top: 596, opacity: frame >= fDol + 2 ? 1 : 0 }}>
          <Sticker at={fDol + 2} text="💰 DE PREMIO" rotate={7} size={40} />
        </div>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          inset: 0,
          translate: `${lerp(frame, -2, 6, -60, 0)}px 0`,
        }}
      >
        <HookBadge label="ÚLTIMA HORA" date="19 DIC 2026" />
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro azul sobre los supercomputadores desenfocados)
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
    <AbsoluteFill
      style={{
        translate: `${sh.x}px ${sh.y}px`,
        scale: String(punch(frame, fps, fMenos - 2, 0.05)),
      }}
    >
      <AbsoluteFill style={{ filter: "blur(5px)", scale: "1.08" }}>
        <UhdPhoto dir={IMG} name="servidores" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={AB} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div
        style={{
          position: "absolute",
          left: 540 - 280,
          top: 300,
          width: 560,
          height: 600,
          scale: String(popSpring(frame, fps, 0)),
        }}
      >
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#0a1226" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#14244a" strokeWidth="34" />
          <circle
            cx="280"
            cy="280"
            r={R}
            fill="none"
            stroke={AB}
            strokeWidth="34"
            strokeDasharray={L}
            strokeDashoffset={L * (1 - sweep * 0.92)}
            transform="rotate(-90 280 280)"
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 14px ${AB})` }}
          />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          {[5, 4, 3, 2, 1].map((k) => (
            <line key={k} x1="280" y1="280" x2="280" y2="112" stroke={AB_L} strokeWidth="10" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
          ))}
          <line x1="280" y1="280" x2="280" y2="110" stroke={GOLD} strokeWidth="10" strokeLinecap="round" transform={`rotate(${ang} 280 280)`} />
          <circle cx="280" cy="280" r="18" fill={GOLD} />
        </svg>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 930,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <MaskLine delay={0} size={104} shadow={C.ink}>
          Te lo cuento en
        </MaskLine>
        <Slam at={fMenos - 2} from={2.3} dur={5} rotate={6}>
          <div
            style={{
              marginTop: 12,
              fontFamily: FONT_HEAD,
              fontSize: 118,
              color: "#fff",
              background: AB,
              padding: "0 30px 10px",
              rotate: "-2deg",
              boxShadow: `0 10px 0 ${C.ink}, 0 0 60px ${AB}`,
            }}
          >
            MENOS DE 1 MINUTO
          </div>
        </Slam>
      </div>
      <CircleMark at={fMenos + 2} w={530} h={248} color={GOLD} width={10} style={{ left: 510, top: 1036 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. EL DATO — «🏛️ PROBLEMAS DEL MILENIO»: se dibuja una curva elíptica con sus puntos; «LA CONJETURA DE / BIRCH Y /
//    SWINNERTON-DYER» metálico; «📅 ABIERTA DESDE LOS AÑOS 60» con el año que corre hasta 2026. Después, «🎓 UN
//    MATEMÁTICO DEL MIT»: la ventana del verificador pasa la prueba en Lean («✔ VERSIÓN FORMAL: OK») y sello gta-fx
//    «Verificó · Andrew Sutherland (MIT) · Comprobado»
// =====================================================================
const Dato: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("dato", q, startMs, n);
  const fMil = Math.max(2, w("milenio") - 2);
  const fCon = w("conjetura") - 2;
  const fBir = w("birch") - 2;
  const fSwi = w("swinnerton") - 2;
  const fAbi = w("abierta") - 2;
  const f60 = w("60") - 2;
  const fMat = w("matematico") - 2;
  const fMit = w("mit") - 2;
  const fCom = w("comprobado") - 2;
  const fOrd = w("ordenador") - 2;
  const fFor = w("formal") - 2;
  // fase 1 (la conjetura) hasta «matemático»; fase 2 (la verificación) desde ahí
  const out1 = interpolate(frame, [fMat - 6, fMat + 2], [1, 0], clamp);
  const in2 = interpolate(frame, [fMat - 4, fMat + 2], [0, 1], clamp);
  // el sello gta-fx entero (entra, se lee y se funde solo en ~76 fotogramas), en «comprobado»
  const stampFrom = Math.max(fMat + 4, fCom - 4);
  const stampLen = Math.max(1, Math.min(76, dur - stampFrom));
  const year = Math.round(interpolate(frame, [f60, f60 + 18], [1965, 2026], { ...clamp, easing: EASE_MOVE }));
  const sh = useShake(fBir + 2, 8, 12);
  const sh2 = useShake(fFor + 2, 8, 10);
  return (
    <AbsoluteFill
      style={{
        translate: `${sh.x + sh2.x}px ${sh.y + sh2.y}px`,
        scale: String(punch(frame, fps, fBir + 2, 0.03) * punch(frame, fps, fFor + 2, 0.02)),
      }}
    >
      <UhdPhoto dir={IMG} name="toro" dur={dur} zoom={[1.18, 1.32]} par={[-24, 24]} dim={0.6} tint={AB} />
      <AbsoluteFill style={{ opacity: in2 }}>
        <UhdPhoto dir={IMG} name="servidores" dur={dur} zoom={[1.12, 1.24]} par={[24, -24]} dim={0.55} tint={AB} />
      </AbsoluteFill>
      <AiImageNote top={192} />
      <Bar active={1} />
      {/* ---------- fase 1: la conjetura ---------- */}
      <AbsoluteFill style={{ opacity: out1 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
          <Pill at={2} size={44}>
            🏛️ PROBLEMAS DEL <span style={{ color: GOLD, opacity: frame >= fMil ? 1 : 0.12 }}>MILENIO</span>
          </Pill>
        </div>
        <EllipticCurve at={Math.max(4, fCon - 10)} dotsAt={fSwi + 4} cx={540} cy={540} scale={0.8} />
        <div
          style={{
            position: "absolute",
            left: 120,
            top: 392,
            fontFamily: FONT_BODY,
            fontWeight: 900,
            fontSize: 28,
            color: CURVE,
            letterSpacing: "0.06em",
            opacity: interpolate(frame, [fCon + 6, fCon + 12], [0, 1], clamp),
          }}
        >
          CURVAS ELÍPTICAS
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 752 }}>
          <Pill at={fCon} size={38} border="#ffffff" glow={AB}>
            📜 LA CONJETURA DE
          </Pill>
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 832,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 0,
          }}
        >
          <div style={{ opacity: frame >= fBir ? 1 : 0 }}>
            <Slam at={fBir} from={2.2} dur={6}>
              <MetalText text="BIRCH Y" size={104} top="#FFFFFF" mid={AB_L} bot={AB} shineAt={fBir + 6} glow={AB} />
            </Slam>
          </div>
          <div style={{ marginTop: -8, opacity: frame >= fSwi ? 1 : 0 }}>
            <Slam at={fSwi} from={2.2} dur={6}>
              <Glitchy at={fSwi + 1} dur={8}>
                <MetalText text="SWINNERTON-DYER" size={104} top="#FFFFFF" mid={AB_L} bot={AB} shineAt={fSwi + 6} glow={AB} />
              </Glitchy>
            </Slam>
          </div>
        </div>
        <Sparks at={fBir + 2} x={540} y={900} n={18} seed="ia21b" speed={18} colors={["#FFFFFF", AB_L, CURVE]} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1104 }}>
          <Pill at={fAbi} size={42} border={GOLD_L} glow={GOLD}>
            📅 ABIERTA DESDE LOS AÑOS
            <span style={{ color: GOLD, opacity: frame >= f60 ? 1 : 0.12 }}>60</span>
            <span
              style={{
                fontFamily: FONT_HEAD,
                fontSize: 40,
                color: C.ink,
                background: GOLD_GRAD,
                borderRadius: 10,
                padding: "0 12px 2px",
                opacity: frame >= f60 ? 1 : 0,
              }}
            >
              → {year}
            </span>
          </Pill>
        </div>
      </AbsoluteFill>
      {/* ---------- fase 2: la verificación del MIT ---------- */}
      <AbsoluteFill style={{ opacity: in2 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
          <Pill at={fMat} size={44} border="#ffffff" glow={AB}>
            🎓 UN MATEMÁTICO DEL <span style={{ color: AB_L, opacity: frame >= fMit ? 1 : 0.12 }}>MIT</span>
          </Pill>
        </div>
        <Checker at={fMat + 2} runAt={fCom} okAt={Math.max(fCom + 12, fFor)} left={90} top={324} w={900} h={410} />
        <TargetMark at={Math.max(fCom + 12, fFor) + 2} size={300} color={YES_L} light="#ffffff" style={{ left: 540 - 150, top: 529 - 150 }} />
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 752,
            display: "flex",
            justifyContent: "center",
            opacity: frame >= fOrd ? 1 : 0,
            scale: String(popSpring(frame, fps, fOrd)),
          }}
        >
          <div
            style={{
              fontFamily: FONT_HEAD,
              fontSize: 40,
              color: "#fff",
              background: AB,
              padding: "0 22px 2px",
              borderRadius: 10,
              boxShadow: `0 6px 0 ${C.ink}, 0 0 30px ${AB}`,
              letterSpacing: "0.03em",
              whiteSpace: "nowrap",
            }}
          >
            🖥️ COMPROBADA POR ORDENADOR
          </div>
        </div>
      </AbsoluteFill>
      {/* sello gta-fx traducido: «Verificó · Andrew Sutherland (MIT) · Prueba en Lean · 20 dic. 2026 · Comprobado» */}
      <GtaFx
        name="ia21-sello"
        from={stampFrom}
        durationInFrames={stampLen}
        style={{
          scale: "0.7",
          transformOrigin: "66px 1413px",
          translate: "0 -118px",
        }}
      />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — misión gta-fx «Lo útil · ¿Y el millón? → Clay exige publicarla y esperar 2 años»; monedas 3D del premio
//    con el sello rojo «AÚN NO»; los tres pasos de las reglas del Instituto Clay (publicarla, 2 años, aceptación)
// =====================================================================
const STEPS: { icon: string; t: string; k: string }[] = [
  { icon: "📄", t: "PUBLICARLA", k: "pub" },
  { icon: "⏳", t: "ESPERAR 2 AÑOS", k: "dos" },
  { icon: "🤝", t: "QUE LA ACEPTEN", k: "ace" },
];
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("util", q, startMs, n);
  const fUti = Math.max(0, w("util") - 2);
  const fMil = w("millon") - 2;
  const fNo = w("no") - 2;
  const fCla = w("clay") - 2;
  const fPub = w("publicarla") - 2;
  const fDos = w("dos") - 2;
  const fAce = fDos + 14;
  const stepAt: Record<string, number> = { pub: fPub, dos: fDos, ace: fAce };
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const fxEnd = fxFrom + fxLen;
  const sh = useShake(fNo + 4, 8, 12);
  return (
    <AbsoluteFill
      style={{
        translate: `${sh.x}px ${sh.y}px`,
        scale: String(punch(frame, fps, fNo + 4, 0.03)),
      }}
    >
      <UhdPhoto dir={IMG} name="medalla" dur={dur} zoom={[1.15, 1.3]} par={[24, -24]} dim={0.6} tint={AB} />
      <AiImageNote top={192} />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
        <Pill at={fxEnd - 4} size={44} border={GOLD_L} glow={GOLD}>
          📌 LO ÚTIL
        </Pill>
      </div>
      {/* misión gta-fx traducida: «Lo útil · ¿Y el millón?» → «Clay exige publicarla y esperar 2 años» */}
      <GtaFx name="ia21-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* el premio: monedas 3D y el sello «AÚN NO» */}
      <div
        style={{
          position: "absolute",
          left: 50,
          top: 760,
          width: 470,
          height: 340,
          borderRadius: 28,
          ...card(GOLD_L),
          opacity: frame >= fMil ? 1 : 0,
          scale: String(popSpring(frame, fps, fMil)),
        }}
      >
        <div style={{ textAlign: "center", marginTop: 14, fontFamily: FONT_HEAD, fontSize: 50, color: GOLD, textShadow: `0 5px 0 ${C.ink}` }}>
          💰 1.000.000 $
        </div>
      </div>
      <Stage3D left={50} top={826} width={470} height={270} fov={30} camera={[0, 1.2, 9]} lookAt={[0, 0.6, 0]} fade={0} accent={GOLD} light={GOLD_L}>
        {frame >= fMil ? (
          <Hero3D at={fMil} spin={0.01} float={0.03} turn={-0.6} scale={1.0}>
            <Coins3D stacks={[4, 6, 8]} at={fMil} stagger={1} symbol="$" spacing={1.3} />
          </Hero3D>
        ) : null}
      </Stage3D>
      <div style={{ position: "absolute", left: 50, width: 470, top: 950, display: "flex", justifyContent: "center", opacity: frame >= fNo ? 1 : 0 }}>
        <Slam at={fNo} from={2.4} dur={5} rotate={-12}>
          <div
            style={{
              fontFamily: FONT_HEAD,
              fontSize: 70,
              whiteSpace: "nowrap",
              color: NO,
              border: `7px solid ${NO}`,
              borderRadius: 16,
              padding: "0 22px 4px",
              rotate: "-10deg",
              background: "rgba(255,255,255,0.92)",
              boxShadow: `0 0 40px ${NO}88`,
            }}
          >
            ⛔ AÚN NO
          </div>
        </Slam>
      </div>
      {/* las reglas del Instituto Clay, paso a paso */}
      <div
        style={{
          position: "absolute",
          left: 548,
          top: 760,
          width: 400,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div
          style={{
            fontFamily: FONT_BODY,
            fontWeight: 900,
            fontSize: 30,
            color: "#fff",
            textAlign: "center",
            textShadow: `0 3px 0 ${C.ink}`,
            opacity: frame >= fCla ? 1 : 0,
          }}
        >
          🏛️ REGLAS DE CLAY
        </div>
        {STEPS.map((s, i) => {
          const at = stepAt[s.k];
          const on = frame >= at;
          return (
            <div
              key={s.k}
              style={{
                height: 84,
                borderRadius: 22,
                ...card(on ? GOLD_L : "#ffffff44"),
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "0 20px",
                fontFamily: FONT_HEAD,
                fontSize: 40,
                color: on ? "#fff" : "#ffffff55",
                whiteSpace: "nowrap",
                opacity: frame >= fCla - 2 ? 1 : 0,
                scale: String(on ? popSpring(frame, fps, at) : 0.94),
              }}
            >
              <span style={{ fontSize: 44 }}>{s.icon}</span>
              <span style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, color: on ? GOLD : "#ffffff55" }}>{i + 1}.</span>
              {s.t}
            </div>
          );
        })}
      </div>
      <TargetMark at={fDos + 2} size={240} color={GOLD} light="#ffffff" style={{ left: 748 - 120, top: 954 - 120 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1130 }}>
        <Pill at={fAce + 4} size={36} border="#ffffff" glow={AB}>
          🧑‍🏫 DE LA COMUNIDAD MATEMÁTICA
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — «es enorme, pero hasta que la revisen los expertos, prudencia»: trofeo 3D, «ENORME» metálico, «🔍 FALTA
//    QUE LA REVISEN LOS EXPERTOS» y el aviso «⚠️ PRUDENCIA»
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("opinion", q, startMs, n);
  const fEno = w("enorme") - 2;
  const fRev = w("revisen") - 2;
  const fExp = w("expertos") - 2;
  const fPru = w("prudencia") - 2;
  const shP = useShake(fEno + 2, 9, 12);
  const shQ = useShake(fPru + 2, 8, 10);
  return (
    <AbsoluteFill
      style={{
        translate: `${shP.x + shQ.x}px ${shP.y + shQ.y}px`,
        scale: String(punch(frame, fps, fEno + 2, 0.03) * punch(frame, fps, fPru + 2, 0.02)),
      }}
    >
      <AbsoluteFill style={{ filter: "blur(3px)", scale: "1.05" }}>
        <UhdPhoto dir={IMG} name="manuscrito" dur={dur} zoom={[1.15, 1.28]} par={[0, 0]} dim={0.58} tint={AB} />
      </AbsoluteFill>
      <AiImageNote top={192} />
      <Bar active={3} />
      {/* tarjeta «MI OPINIÓN» (consejo de TikTok: da tu opinión sincera) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 236,
          display: "flex",
          justifyContent: "center",
          scale: String(popSpring(frame, fps, 0)),
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontFamily: FONT_HEAD,
            fontSize: 62,
            color: "#fff",
            background: AB,
            padding: "0 32px 4px 14px",
            borderRadius: 16,
            rotate: "2deg",
            boxShadow: `0 8px 0 ${C.ink}, 0 0 44px ${AB}`,
          }}
        >
          <div
            style={{
              width: 70,
              height: 70,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CommentBubble w={64} />
          </div>
          MI OPINIÓN
        </div>
      </div>
      {/* el trofeo 3D: el logro */}
      <div
        style={{
          position: "absolute",
          left: 240,
          top: 350,
          width: 600,
          height: 400,
          background: "radial-gradient(closest-side, rgba(6,11,24,0.7), rgba(6,11,24,0))",
        }}
      />
      <Stage3D top={340} height={420} fov={30} camera={[0, 0.2, 10]} fade={0} accent={GOLD} light={GOLD_L}>
        <Hero3D at={-4} spin={0} sway={0.35} float={0.05} turn={-1.0} scale={1.5} flips={[fEno + 2]}>
          <Trophy3D at={-4} accent={AB} />
        </Hero3D>
        <Glow3D color={GOLD} size={5} position={[0, 0, -1.4]} opacity={0.4} />
      </Stage3D>
      {/* «es enorme» */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 770,
          display: "flex",
          justifyContent: "center",
          opacity: frame >= fEno ? 1 : 0,
        }}
      >
        <div style={{ position: "relative" }}>
          <Starburst at={fEno + 2} r={240} color={GOLD_L} />
          <Slam at={fEno} from={2.2} dur={6}>
            <MetalText text="ENORME" size={150} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fEno + 6} glow={AB} />
          </Slam>
        </div>
      </div>
      <Shockwave at={fEno + 2} x={540} y={850} color={GOLD_L} max={420} width={18} />
      <Sparks at={fEno + 2} x={540} y={850} n={22} seed="ia21o" speed={20} colors={["#FFFFFF", GOLD_L, AB_L]} />
      {/* «pero hasta que la revisen los expertos» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 962 }}>
        <Pill at={fRev} size={42} border={AB_L} glow={AB}>
          🔍 FALTA QUE LA REVISEN
          <span style={{ color: AB_L, opacity: frame >= fExp ? 1 : 0.12 }}>LOS EXPERTOS</span>
        </Pill>
      </div>
      {/* «prudencia» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1068, display: "flex", justifyContent: "center", opacity: frame >= fPru ? 1 : 0 }}>
        <Slam at={fPru} from={2.4} dur={5} rotate={-8}>
          <div
            style={{
              fontFamily: FONT_HEAD,
              fontSize: 80,
              lineHeight: 1.12,
              color: C.ink,
              background: GOLD_GRAD,
              padding: "0 34px 4px",
              borderRadius: 18,
              rotate: "-3deg",
              border: `5px solid ${C.ink}`,
              boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${GOLD}aa`,
              whiteSpace: "nowrap",
            }}
          >
            ⚠️ PRUDENCIA
          </div>
        </Slam>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — «¿Te fiarías de una demostración hecha por una IA? Te leo en comentarios» (el toro de luz), el núcleo
//    neuronal 3D de la IA, toque en SÍ y en NO
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("cierre", q, startMs, n);
  const fDem = w("demostracion") - 4;
  const fHec = w("hecha") - 4;
  const fIa = w("ia") - 4;
  const fTe = w("leo") - 6;
  const fCom = w("comentarios");
  const tapA = fIa + 8; // toca el SÍ
  const tapB = tapA + 12; // y el NO: no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fIa - 2, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fIa - 2, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  const line2 = Math.max(2, fDem);
  const line3 = Math.max(4, fHec);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="toro" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.62} tint={AB} />
      <AiImageNote top={192} />
      <Bar active={4} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 236,
          textAlign: "center",
        }}
      >
        <MaskLine delay={0} size={80} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22 }}>
          ¿Te fiarías de una
        </MaskLine>
        <MaskLine delay={line2} size={80} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22, opacity: frame > line2 ? 1 : 0 }}>
          demostración
        </MaskLine>
        <MaskLine
          delay={line3}
          size={80}
          color={AB_L}
          shadow={C.ink}
          style={{
            paddingTop: 22,
            marginTop: -22,
            opacity: frame > line3 ? 1 : 0,
          }}
        >
          hecha por una IA?
        </MaskLine>
      </div>
      {/* el núcleo neuronal 3D de la IA */}
      <div
        style={{
          position: "absolute",
          left: 290,
          top: 560,
          width: 500,
          height: 340,
          background: "radial-gradient(closest-side, rgba(6,11,24,0.7), rgba(6,11,24,0))",
        }}
      />
      <Stage3D top={520} height={400} fov={30} camera={[0, 0, 10]} fade={0} accent={AB} light={AB_L}>
        <Hero3D at={-4} spin={0.012} float={0.05} turn={-1.0} flips={[fIa + 2]}>
          <NeuralCore3D at={-4} accent={AB} light={AB_L} radius={2.4} />
        </Hero3D>
      </Stage3D>
      <div
        style={{
          position: "absolute",
          left: 70,
          right: 70,
          top: 915,
          display: "flex",
          gap: 30,
          justifyContent: "center",
        }}
      >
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
      {frame >= fIa - 2 && frame < tapB + 16 ? (
        <Tap x={tx} y={ty} down={(frame >= tapA - 2 && frame < tapA + 4) || (frame >= tapB - 2 && frame < tapB + 4)} opacity={interpolate(frame, [tapB + 8, tapB + 16], [1, 0], clamp)} />
      ) : null}
      {[0, 1, 2].map((k) => {
        const t0 = fCom + k * 5;
        const p = lerp(frame, t0, t0 + 40, 0, 1, Easing.bezier(0.2, 0.6, 0.4, 1));
        if (frame < t0) return null;
        const x = [160, 900, 240][k];
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              left: x - 40,
              top: 1100 - p * 380,
              opacity: 1 - p,
              rotate: `${Math.sin(frame / 6 + k) * 10}deg`,
              scale: "0.7",
            }}
          >
            <CommentBubble w={110} />
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1112,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Slam at={fTe} from={2.4} dur={5} rotate={-8}>
          <div
            style={{
              fontFamily: FONT_HEAD,
              fontSize: 76,
              lineHeight: 1.15,
              color: "#fff",
              background: AB,
              padding: "0 30px 4px",
              borderRadius: 16,
              rotate: "-2deg",
              boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${AB}`,
            }}
          >
            TE LEO EN COMENTARIOS
          </div>
        </Slam>
      </div>
      <div
        style={{
          position: "absolute",
          left: 930,
          top: 1100,
          scale: String(frame >= fCom - 2 ? popSpring(frame, fps, fCom - 2) : 0),
          rotate: `${Math.sin(frame / 5) * 5}deg`,
        }}
      >
        <CommentBubble w={130} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 40,
          right: 40,
          top: 1222,
          textAlign: "center",
          fontFamily: FONT_BODY,
          fontWeight: 800,
          fontSize: 19,
          lineHeight: 1.3,
          color: "#fff",
          opacity: lerp(frame, 10, 20, 0, 0.8),
        }}
      >
        Fuentes: OpenAI (prueba y código Lean en GitHub, 19 dic. 2026); Scientific American y The Next Web; verificación: Andrew
        Sutherland (MIT); reglas del premio: Clay Mathematics Institute
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <UhdPhoto dir={IMG} name="toro" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.42} tint={AB} />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 260px 60px rgba(11,132,243,0.28)" }} />
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 240,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div
        style={{
          fontFamily: FONT_BODY,
          fontWeight: 900,
          fontSize: 46,
          color: "#fff",
          background: C.red,
          padding: "10px 28px",
          borderRadius: 10,
          letterSpacing: "0.08em",
          boxShadow: `0 0 40px ${C.red}`,
        }}
      >
        ● ÚLTIMA HORA
      </div>
      <div
        style={{
          marginTop: 22,
          display: "flex",
          alignItems: "center",
          gap: 16,
          fontFamily: FONT_HEAD,
          fontSize: 58,
          letterSpacing: "0.03em",
          color: "#FFFFFF",
          textShadow: `0 5px 0 ${C.ink}, 0 0 34px ${AB}`,
          whiteSpace: "nowrap",
        }}
      >
        <BrandLogo slug="openai" size={58} />
        OPENAI DICE QUE SU IA HA RESUELTO
      </div>
      <div
        style={{
          marginTop: 26,
          fontFamily: FONT_HEAD,
          fontSize: 84,
          lineHeight: 1.08,
          color: "#fff",
          background: AB,
          padding: "2px 36px 8px",
          borderRadius: 24,
          rotate: "-3deg",
          border: `6px solid ${C.ink}`,
          boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${AB}aa`,
          whiteSpace: "nowrap",
        }}
      >
        UN PROBLEMA DEL MILENIO
      </div>
      <div style={{ marginTop: 18, position: "relative" }}>
        <MetalText text="1.000.000 $" size={150} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={-100} glow={AB} />
      </div>
    </div>
    <Stage3D left={40} top={770} width={1000} height={500} fov={30} camera={[0, 0, 10]} fade={0} accent={AB} light={AB_L}>
      <Hero3D at={-60} spin={0} float={0} tilt={-0.1} rotation={[0, 0.35, 0]}>
        <Logo3D slug="openai" size={4.6} material="chrome" />
      </Hero3D>
      <Glow3D color={AB} size={8} position={[0, 0, -1.4]} opacity={0.5} />
    </Stage3D>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1300, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          fontFamily: FONT_HEAD,
          fontSize: 54,
          lineHeight: 1.12,
          color: C.ink,
          background: GOLD_GRAD,
          padding: "0 30px 4px",
          borderRadius: 16,
          rotate: "2deg",
          boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${GOLD}aa`,
          whiteSpace: "nowrap",
        }}
      >
        🧮 BIRCH Y SWINNERTON-DYER
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1420, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          fontFamily: FONT_BODY,
          fontWeight: 900,
          fontSize: 38,
          color: "#fff",
          background: "rgba(8,16,34,0.9)",
          border: `3px solid ${YES_L}`,
          borderRadius: 999,
          padding: "8px 26px",
          boxShadow: `0 0 30px ${YES}88`,
          whiteSpace: "nowrap",
        }}
      >
        ✔ VERSIÓN FORMAL: COMPROBADA
      </div>
    </div>
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1600,
        textAlign: "center",
        fontFamily: FONT_BODY,
        fontWeight: 900,
        fontSize: 34,
        color: "#fff",
        opacity: 0.8,
      }}
    >
      NOTICIA IA · EN MENOS DE 1 MINUTO
    </div>
    <AiImageNote top={1662} text="IMAGEN DE FONDO GENERADA CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  {
    key: "lema",
    firstSeg: "lema",
    C: Lema,
    Enter: scanIn,
    overlap: TEAR,
    sfx: null,
  },
  {
    key: "dato",
    firstSeg: "dato",
    C: Dato,
    Enter: glitchBack,
    overlap: TEAR,
    sfx: null,
  },
  {
    key: "util",
    firstSeg: "util",
    C: Util,
    Enter: scanIn,
    overlap: TEAR,
    sfx: null,
  },
  {
    key: "opinion",
    firstSeg: "opinion",
    C: Opinion,
    Enter: glitchBack,
    overlap: TEAR,
    sfx: null,
  },
  {
    key: "cierre",
    firstSeg: "cierre",
    C: Cierre,
    Enter: scanIn,
    overlap: TEAR,
    sfx: null,
  },
];

const CUT_SFX: Record<string, string> = {
  lema: TRANS_SFX.scan,
  dato: TRANS_SFX.glitch,
  util: TRANS_SFX.scan,
  opinion: TRANS_SFX.glitch,
  cierre: TRANS_SFX.scan,
};

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const cTap = at("cierre", "ia") + 4; // = tapA de la escena (fIa + 8, con fIa = ia - 4)
  const dStamp = Math.max(at("dato", "matematico") + 2, at("dato", "comprobado") - 6); // = stampFrom de la escena
  return (
    <>
      {/* gancho: glitch + golpe, logo de OpenAI, «SU IA HA RESUELTO», «UN PROBLEMA MATEMÁTICO», «1.000.000 $» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.glitch} volume={0.42} />
      <Sfx at={2} src="pop" volume={0.26} />
      <Sfx at={at("hook", "ia") - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("hook", "resuelto") - 2} src="pop" volume={0.3} />
      <Sfx at={at("hook", "problema") - 2} src="pop" volume={0.28} />
      <Sfx at={at("hook", "millon") - 10} src="riser" volume={0.2} />
      <Sfx at={at("hook", "millon")} src="impact" volume={0.46} />
      <Sfx at={at("hook", "dolares")} src="stamp" volume={0.32} />
      {/* cortes «scan» y «glitch» en cada cambio de escena */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("dato") + 4} src="shimmer" volume={0.24} />
      <Sfx at={at("dato", "milenio") - 2} src="pop" volume={0.28} />
      <Sfx at={at("dato", "conjetura") - 10} src="scan" volume={0.22} />
      <Sfx at={at("dato", "birch") - 2} src="impact" volume={0.36} />
      <Sfx at={at("dato", "swinnerton") - 2} src="glitch" volume={0.3} />
      <Sfx at={at("dato", "abierta") - 2} src="pop" volume={0.28} />
      <Sfx at={at("dato", "60") - 2} src="blip" volume={0.3} />
      <Sfx at={at("dato", "matematico") - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("dato", "comprobado") - 2} src="scan" volume={0.26} />
      <Sfx at={dStamp + 12} src="stamp" volume={0.42} />
      <Sfx at={at("dato", "formal") - 2} src="ding" volume={0.3} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "millon") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "no") - 2} src="stamp" volume={0.38} />
      <Sfx at={at("util", "clay") - 2} src="pop" volume={0.26} />
      <Sfx at={at("util", "publicarla") - 2} src="blip" volume={0.28} />
      <Sfx at={at("util", "dos") - 2} src="ding" volume={0.28} />
      <Sfx at={at("util", "dos") + 12} src="blip" volume={0.26} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "enorme") - 2} src="impact" volume={0.38} />
      <Sfx at={at("opinion", "revisen") - 2} src="pop" volume={0.28} />
      <Sfx at={at("opinion", "prudencia") - 2} src="stamp" volume={0.36} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 12} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "leo") - 6} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
