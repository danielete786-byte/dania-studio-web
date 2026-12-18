/**
 * HISTORIA: «Mistral lanza Mistral 5: sus nuevos modelos abiertos, entrenados por primera vez junto a Nvidia» (IA ·
 * 18 dic 2026).
 * - Fichas oficiales de Mistral en Hugging Face (lanzamiento: 17 dic. 2026): Mistral 5 Nano Preview (95.200 millones de
 *   parámetros, 6.700 millones activos; funciona con una sola gráfica H100 o H200) y Mistral 5 Flash Preview (422.100
 *   millones, 24.100 millones activos; puntos fuertes: agentes y programación; pide 8 H100, 4 H200 o 2 B200). Los dos
 *   leen hasta 1 millón de tokens, aceptan texto e imagen y hablan unos 50 idiomas (español incluido). Nano es «el primer
 *   modelo que preentrenamos junto a NVIDIA» (Nemotron Coalition). Licencia abierta (MIT modificada): quien facture más
 *   de 1.000 millones de dólares al año o lo venda como servicio necesita un acuerdo aparte con Mistral.
 *   Cobertura: The Next Web y Trending Topics (17 dic. 2026).
 * - Detalle útil: se descargan gratis en Hugging Face y hablan español, aunque piden gráficas de centro de datos.
 * - Opinión del canal, dicha como opinión: «es una gran noticia que Europa compita en IA abierta, aunque sea de la mano
 *   de Nvidia».
 *
 * Estilo v2 tematizado (modelos de IA: cortes «glitch», en el naranja de Mistral) y «publicación útil»: fotos UHD
 * generadas con IA en local (./img.sh: centro de datos naranja, gráfica de centro de datos en macro, tejados de una
 * ciudad europea con estelas de datos y viento dorado sobre campos de lavanda de la Provenza, el «mistral»; parallax
 * 2.5D, photo.tsx); modelos 3D (models3d.tsx): el logo real de Mistral en 3D (gancho, opinión, cierre y miniatura),
 * dos núcleos neuronales 3D (Nano pequeño, Flash grande) y el chip 3D con el logo de Nvidia («gráficas de centro de
 * datos»); logos reales de Mistral, Nvidia y Hugging Face; anillo de estrellas de la UE; tarjeta «MI OPINIÓN», toque en
 * SÍ y en NO y dos efectos gta-fx en español (sello «Lanzamiento oficial · CONFIRMADO · Fuente: Mistral, ficha oficial ·
 * Hugging Face · 17 dic. 2026» y misión «Lo útil · Gratis → Descárgalo en Hugging Face»).
 * Logos reales: node src/tools/logos.mjs mistral nvidia huggingface.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Chip3D, Glow3D, Hero3D, Logo3D, NeuralCore3D, Stage3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, Glitchy, makeEnter, TargetMark, TRANS_SFX } from "./transitions";

const IMG = "2026-12-18-ia"; // fotos de ./img.sh stories/2026-12-18-ia (prompts en script.json → "imagenes")

const DATE = "18 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="NOTICIA IA" date={DATE} />;
const OR = "#FF6A00"; // naranja Mistral
const OR_L = "#FFB547";
const YEL = "#FFD23F";
const YEL_L = "#FFE99A";
const NV = "#76B900"; // verde Nvidia
const NV_L = "#A6F23A";
const HF = "#FFD21E"; // amarillo Hugging Face
const YES = "#2ECC71";
const YES_L = "#9BE7A9";
const NO = "#FF4D4D";
const NO_L = "#FF9C9C";
const GOLD_GRAD = `linear-gradient(180deg, #FFF6C9, ${YEL})`;

// transiciones del tema: «glitch» (modelos de IA), en el naranja de Mistral; alterna el sentido en cada corte
const Open = makeEnter("glitch", 1, OR, OR_L, -3);
const glitchIn = makeEnter("glitch", 1, OR, OR_L);
const glitchBack = makeEnter("glitch", -1, OR, OR_L);

const Pill: React.FC<{
  children: React.ReactNode;
  at: number;
  style?: React.CSSProperties;
  bg?: string;
  border?: string;
  size?: number;
  glow?: string;
  color?: string;
}> = ({ children, at, style, bg = "rgba(26,12,4,0.9)", border = OR_L, size = 40, glow = OR, color = "#fff" }) => {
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
  background: "linear-gradient(180deg, rgba(42,20,6,0.95), rgba(18,9,3,0.95))",
  border: `4px solid ${c}`,
  boxShadow: `0 10px 0 ${C.ink}, 0 0 40px ${c}55`,
});

// anillo de 12 estrellas de la UE que aparecen una a una y giran despacio
const starPts = (R: number, r: number) =>
  Array.from({ length: 10 }, (_, k) => {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const d = k % 2 === 0 ? R : r;
    return `${(Math.cos(a) * d).toFixed(1)},${(Math.sin(a) * d).toFixed(1)}`;
  }).join(" ");
const STAR = starPts(26, 11);
const EuStars: React.FC<{ at: number; cx: number; cy: number; r: number }> = ({ at, cx, cy, r }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const rot = ((frame - at) * 0.5 * Math.PI) / 180;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      {Array.from({ length: 12 }, (_, i) => {
        const s = interpolate(frame, [at + i * 1.5, at + i * 1.5 + 7], [0, 1], {
          ...clamp,
          easing: Easing.bezier(0.34, 1.56, 0.64, 1),
        });
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2 + rot;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        return (
          <polygon
            key={i}
            points={STAR}
            transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`}
            fill={YEL}
            style={{ filter: `drop-shadow(0 0 10px ${YEL})` }}
          />
        );
      })}
    </svg>
  );
};

// =====================================================================
// 1. GANCHO — se abre con el «glitch» naranja: el logo real de Mistral en 3D (empieza en el centro y sube en «cinco»);
//    cae «MISTRAL 5» metálico con onda, chispas y destello; «MODELOS ABIERTOS» y «ENTRENADOS CON NVIDIA» (logo real,
//    glitch) con la pegatina «POR 1ª VEZ»
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const fCin = w("5") - 2;
  const fMod = w("modelos") - 2;
  const fAbi = w("abiertos") - 2;
  const fEnt = w("entrenados") - 2;
  const fPri = w("primera") - 2;
  const fNvi = w("nvidia") - 2;
  const shA = useShake(fCin + 2, 10, 14);
  const z = punch(frame, fps, fCin + 2, 0.045) * punch(frame, fps, fNvi + 2, 0.02);
  const lift = interpolate(frame, [fCin - 8, fCin + 3], [220, 0], {
    ...clamp,
    easing: EASE_MOVE,
  });
  return (
    <AbsoluteFill style={{ background: "#120802" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x}px ${shA.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="centro" dur={dur} zoom={[1.08, 1.24]} par={[-30, 28]} dim={0.5} tint={OR} />
          <Glint at={fCin + 2} color={YEL_L} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* quién: Mistral AI, la empresa francesa */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
          <Pill at={2} size={40} border={YEL_L} glow={OR}>
            🇫🇷 MISTRAL AI · LA IA FRANCESA
          </Pill>
        </div>
        {/* el logo real de Mistral en 3D: empieza en el centro y sube en «cinco» para dejar sitio al titular */}
        <AbsoluteFill style={{ translate: `0 ${lift}px` }}>
          <div
            style={{
              position: "absolute",
              left: 190,
              top: 320,
              width: 700,
              height: 420,
              background: "radial-gradient(closest-side, rgba(18,8,2,0.72), rgba(18,8,2,0))",
            }}
          />
          <Stage3D top={310} height={440} fov={30} camera={[0, 0, 10]} fade={0} accent={OR} light={OR_L}>
            <Hero3D at={-4} spin={0} sway={0.35} float={0.05} turn={-1.4} flips={[fCin + 2]}>
              <Logo3D slug="mistral" size={3.6} />
            </Hero3D>
            <Glow3D color={OR} size={7} position={[0, 0, -1.4]} opacity={0.45} />
          </Stage3D>
        </AbsoluteFill>
        {/* «MISTRAL 5» cae */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 735,
            display: "flex",
            justifyContent: "center",
            opacity: frame >= fCin ? 1 : 0,
          }}
        >
          <div style={{ position: "relative" }}>
            <Starburst at={fCin + 2} r={300} color={YEL_L} />
            <Slam at={fCin} from={2.2} dur={6}>
              <MetalText text="MISTRAL 5" size={176} top="#FFFFFF" mid={OR_L} bot={OR} shineAt={fCin + 6} glow={OR} />
            </Slam>
          </div>
        </div>
        <Shockwave at={fCin + 2} x={540} y={830} color={OR_L} max={440} width={18} />
        <WhiteFlash at={fCin + 2} peak={0.22} />
        <Sparks at={fCin + 2} x={540} y={830} n={26} seed="ia18s" speed={22} colors={["#FFFFFF", OR_L, YEL_L]} />
        {/* «modelos abiertos» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 935 }}>
          <Pill at={fMod} size={50} border="#ffffff" glow={OR}>
            🧠 MODELOS
            <span
              style={{
                color: YEL,
                opacity: frame >= fAbi ? 1 : 0,
                scale: String(frame >= fAbi ? popSpring(frame, fps, fAbi) : 0.6),
              }}
            >
              🔓 ABIERTOS
            </span>
          </Pill>
        </div>
        {/* «entrenados por primera vez junto a Nvidia» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1050 }}>
          <Glitchy at={fNvi} dur={10} style={{ display: "block" }}>
            <Pill at={fEnt} size={44} border={NV_L} glow={NV}>
              🤝 ENTRENADOS CON
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  opacity: frame >= fNvi ? 1 : 0.15,
                }}
              >
                <BrandLogo slug="nvidia" size={40} color={NV_L} />
                <span style={{ color: NV_L }}>NVIDIA</span>
              </span>
            </Pill>
          </Glitchy>
        </div>
        <div style={{ position: "absolute", left: 690, top: 1112, opacity: frame >= fPri ? 1 : 0 }}>
          <Slam at={fPri} from={2.4} dur={5} rotate={10}>
            <div
              style={{
                fontFamily: FONT_HEAD,
                fontSize: 44,
                lineHeight: 1.15,
                color: C.ink,
                background: GOLD_GRAD,
                padding: "0 18px 4px",
                borderRadius: 12,
                rotate: "6deg",
                border: `4px solid ${C.ink}`,
                boxShadow: `0 8px 0 ${C.ink}, 0 0 30px ${YEL}aa`,
              }}
            >
              POR 1ª VEZ
            </div>
          </Slam>
        </div>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          inset: 0,
          translate: `${lerp(frame, -2, 6, -60, 0)}px 0`,
        }}
      >
        <HookBadge label="ÚLTIMA HORA" date="17 DIC 2026" />
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro naranja sobre la gráfica desenfocada)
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
        <UhdPhoto dir={IMG} name="grafica" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={OR} />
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
          <circle cx="280" cy="280" r={R + 24} fill="#1a0c04" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#3a1c08" strokeWidth="34" />
          <circle
            cx="280"
            cy="280"
            r={R}
            fill="none"
            stroke={OR}
            strokeWidth="34"
            strokeDasharray={L}
            strokeDashoffset={L * (1 - sweep * 0.92)}
            transform="rotate(-90 280 280)"
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 14px ${OR})` }}
          />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          {[5, 4, 3, 2, 1].map((k) => (
            <line key={k} x1="280" y1="280" x2="280" y2="112" stroke={OR_L} strokeWidth="10" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
          ))}
          <line x1="280" y1="280" x2="280" y2="110" stroke={YEL} strokeWidth="10" strokeLinecap="round" transform={`rotate(${ang} 280 280)`} />
          <circle cx="280" cy="280" r="18" fill={YEL} />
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
              background: OR,
              padding: "0 30px 10px",
              rotate: "-2deg",
              boxShadow: `0 10px 0 ${C.ink}, 0 0 60px ${OR}`,
            }}
          >
            MENOS DE 1 MINUTO
          </div>
        </Slam>
      </div>
      <CircleMark at={fMenos + 2} w={530} h={248} color={YEL} width={10} style={{ left: 510, top: 1036 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. SON DOS — sello gta-fx «CONFIRMADO · Fuente: Mistral, ficha oficial · Hugging Face · 17 dic. 2026»; dos tarjetas
//    con núcleos neuronales 3D: NANO (pequeño, «1 sola gráfica») y FLASH («el grande», agentes y programar); al final
//    «los dos: 1 millón de tokens · texto e imagen»
// =====================================================================
const MODELS = [
  { k: "nano", name: "NANO", params: "95.200", radius: 1.25, left: 40 },
  { k: "flash", name: "FLASH", params: "422.100", radius: 2.05, left: 560 },
];

const Dato: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("dato", q, startMs, n);
  const fDos = Math.max(2, w("dos") - 2);
  const fNan = w("nano") - 2;
  const fSol = w("sola") - 2;
  const fFla = w("flash") - 2;
  const fGrd = w("grande") - 2;
  const fAge = w("agentes") - 2;
  const fPro = w("programar") - 2;
  // el sello gta-fx entero (entra, se lee y se funde solo en ~76 fotogramas) bajo las tarjetas
  const stampFrom = 0;
  const stampLen = 76;
  const fTok = Math.max(stampFrom + stampLen, fSol + 10); // en cuanto se va el sello
  const sh = useShake(fGrd + 2, 8, 12);
  const appear = [fNan, fFla];
  return (
    <AbsoluteFill
      style={{
        translate: `${sh.x}px ${sh.y}px`,
        scale: String(punch(frame, fps, fGrd + 2, 0.03)),
      }}
    >
      <UhdPhoto dir={IMG} name="grafica" dur={dur} zoom={[1.12, 1.26]} par={[-24, 24]} dim={0.6} tint={OR} />
      <AiImageNote top={192} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
        <Pill at={fDos} size={44}>
          🧠 SON <span style={{ color: YEL }}>2</span> MODELOS
        </Pill>
      </div>
      {MODELS.map((m, i) => {
        const a = appear[i];
        const big = i === 1;
        const c = big ? YEL_L : OR_L;
        return (
          <div
            key={m.k}
            style={{
              position: "absolute",
              left: m.left,
              top: 320,
              width: 480,
              height: 460,
              borderRadius: 30,
              ...card(c),
              opacity: frame >= a ? 1 : 0,
              scale: String(popSpring(frame, fps, a)),
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 16,
                textAlign: "center",
                fontFamily: FONT_BODY,
                fontWeight: 900,
                fontSize: 26,
                letterSpacing: "0.14em",
                color: OR_L,
              }}
            >
              MISTRAL 5
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 46,
                textAlign: "center",
                fontFamily: FONT_HEAD,
                fontSize: 84,
                lineHeight: 1,
                color: "#fff",
                textShadow: `0 6px 0 ${C.ink}, 0 0 30px ${OR}`,
              }}
            >
              {m.name}
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 302,
                textAlign: "center",
                fontFamily: FONT_HEAD,
                fontSize: 58,
                lineHeight: 1,
                color: big ? YEL : OR_L,
              }}
            >
              {m.params}
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 360,
                textAlign: "center",
                fontFamily: FONT_BODY,
                fontWeight: 800,
                fontSize: 22,
                letterSpacing: "0.06em",
                color: "#fff",
                opacity: 0.8,
              }}
            >
              MILLONES DE PARÁMETROS
            </div>
          </div>
        );
      })}
      {/* núcleos neuronales 3D: Nano pequeño, Flash grande */}
      {MODELS.map((m, i) => (
        <Stage3D key={m.k} left={m.left} top={456} width={480} height={170} fov={30} camera={[0, 0, 10]} fade={0} accent={OR} light={OR_L}>
          {frame >= appear[i] - 2 ? (
            <Hero3D at={appear[i] - 2} spin={0.6} float={0.05} sway={0.2}>
              <NeuralCore3D at={appear[i]} accent={i === 1 ? YEL : OR} light={i === 1 ? YEL_L : OR_L} radius={m.radius} />
            </Hero3D>
          ) : null}
          <Glow3D color={i === 1 ? YEL : OR} size={4.5} position={[0, 0, -1.2]} opacity={frame >= appear[i] ? 0.4 : 0} />
        </Stage3D>
      ))}
      {/* Nano: «1 sola gráfica» */}
      <div style={{ position: "absolute", left: 40, width: 480, top: 712 }}>
        <Pill at={fSol} size={30} border={NV_L} glow={NV} style={{}}>
          🖥️ 1 SOLA GRÁFICA
        </Pill>
      </div>
      {/* Flash: «el grande», agentes y programar */}
      <div style={{ position: "absolute", left: 830, top: 286, opacity: frame >= fGrd ? 1 : 0 }}>
        <Slam at={fGrd} from={2.4} dur={5} rotate={10}>
          <div
            style={{
              fontFamily: FONT_HEAD,
              fontSize: 40,
              lineHeight: 1.15,
              color: C.ink,
              background: GOLD_GRAD,
              padding: "0 16px 4px",
              borderRadius: 12,
              rotate: "8deg",
              border: `4px solid ${C.ink}`,
              boxShadow: `0 8px 0 ${C.ink}, 0 0 30px ${YEL}aa`,
            }}
          >
            EL GRANDE
          </div>
        </Slam>
      </div>
      <div
        style={{
          position: "absolute",
          left: 560,
          width: 480,
          top: 712,
          display: "flex",
          justifyContent: "center",
          gap: 10,
        }}
      >
        <Pill at={fAge} size={26} border={YEL_L} glow={YEL}>
          🤖 AGENTES
          <span style={{ opacity: frame >= fPro ? 1 : 0.15 }}>· 💻 PROGRAMAR</span>
        </Pill>
      </div>
      {/* sello gta-fx traducido: «Lanzamiento oficial · CONFIRMADO · Fuente: Mistral, ficha oficial · Hugging Face · 17 dic. 2026» */}
      <GtaFx
        name="ia18-sello"
        from={stampFrom}
        durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))}
        style={{
          scale: "0.7",
          transformOrigin: "66px 1413px",
          translate: "0 -118px",
        }}
      />
      {/* cuando el sello se ha ido: lo que comparten los dos */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 880 }}>
        <Pill at={fTok} size={40} border="#ffffff" glow={OR}>
          📄 LOS DOS: <span style={{ color: YEL }}>1 MILLÓN</span> DE TOKENS
        </Pill>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 990 }}>
        <Pill at={fTok + 12} size={36} border={OR_L} glow={OR}>
          💬 TEXTO + 🖼️ IMAGEN
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — misión gta-fx «Lo útil · Gratis → Descárgalo en Hugging Face»; logo real de Hugging Face, «HABLAN
//    ESPAÑOL» y aviso «PIDEN GRÁFICAS DE CENTRO DE DATOS» (Nano: 1 H100 · Flash: 8 H100) con el chip 3D de Nvidia
// =====================================================================
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("util", q, startMs, n);
  const fUti = Math.max(0, w("util") - 2);
  const fHug = w("hugging") - 2;
  const fEsp = w("espanol") - 2;
  const fAun = w("aunque") - 2;
  const fGra = w("graficas") - 2;
  const fCen = w("centro") - 2;
  const fDat = w("datos") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const fxEnd = fxFrom + fxLen;
  const fChip = Math.min(fxEnd - 6, Math.max(fGra - 2, fxEnd - 30));
  const sh = useShake(fGra + 2, 8, 12);
  return (
    <AbsoluteFill
      style={{
        translate: `${sh.x}px ${sh.y}px`,
        scale: String(punch(frame, fps, fGra + 2, 0.03)),
      }}
    >
      <UhdPhoto dir={IMG} name="centro" dur={dur} zoom={[1.28, 1.4]} par={[24, -24]} dim={0.62} tint={OR} />
      <AiImageNote top={192} />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
        <Pill at={fxEnd - 4} size={44} border={YEL_L} glow={YEL}>
          📌 LO ÚTIL
        </Pill>
      </div>
      {/* misión gta-fx traducida: «Lo útil · Gratis» → «Descárgalo en Hugging Face» */}
      <GtaFx name="ia18-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* cuando termina la misión: el chip 3D con el logo de Nvidia («gráficas de centro de datos») */}
      <Stage3D top={330} height={440} fov={30} camera={[0, 3.2, 8.2]} lookAt={[0, 0, 0]} fade={0} accent={NV} light={NV_L}>
        {frame >= fChip ? (
          <Hero3D at={fChip} spin={0.035} float={0.05} turn={-1.2} scale={1.05}>
            <Chip3D at={fChip} accent={NV} logo="nvidia" />
          </Hero3D>
        ) : null}
        {frame >= fChip ? <Glow3D color={NV} size={7} position={[0, 0, -1.4]} opacity={0.4} /> : null}
      </Stage3D>
      <TargetMark at={Math.max(fCen, fChip + 8)} size={400} color={NV_L} light="#ffffff" style={{ left: 540 - 200, top: 560 - 200 }} />
      {/* Hugging Face */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 800 }}>
        <Pill at={fHug} size={46} border={HF} glow={HF}>
          ⬇️
          <BrandLogo slug="huggingface" size={46} color={HF} />
          HUGGING FACE · <span style={{ color: YES_L }}>GRATIS</span>
        </Pill>
      </div>
      {/* hablan español */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 905 }}>
        <Pill at={fEsp} size={42} border="#ffffff" glow={OR}>
          🇪🇸 HABLAN ESPAÑOL <span style={{ color: OR_L, fontSize: 30 }}>· ~50 IDIOMAS</span>
        </Pill>
      </div>
      {/* aviso: piden gráficas de centro de datos */}
      <div
        style={{
          position: "absolute",
          left: 110,
          width: 860,
          top: 1012,
          borderRadius: 26,
          ...card(NV_L),
          padding: "14px 26px 16px",
          opacity: frame >= fAun ? 1 : 0,
          scale: String(popSpring(frame, fps, fAun)),
        }}
      >
        <div
          style={{
            fontFamily: FONT_BODY,
            fontWeight: 900,
            fontSize: 32,
            color: "#fff",
            textAlign: "center",
          }}
        >
          ⚠️ PIDEN <span style={{ color: NV_L }}>GRÁFICAS DE CENTRO DE DATOS</span>
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 26, marginTop: 12 }}>
          {[
            { t: "NANO", v: "1 × H100", at: Math.max(fGra, fAun + 4) },
            { t: "FLASH", v: "8 × H100", at: Math.max(fDat, fGra + 6) },
          ].map((r) => (
            <div
              key={r.t}
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 12,
                fontFamily: FONT_HEAD,
                fontSize: 50,
                lineHeight: 1.1,
                color: "#fff",
                opacity: frame >= r.at ? 1 : 0.12,
                scale: String(frame >= r.at ? interpolate(frame, [r.at, r.at + 3, r.at + 8], [1, 1.08, 1], clamp) : 1),
              }}
            >
              <span style={{ color: OR_L, fontSize: 34 }}>{r.t}</span>
              {r.v}
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — «es una gran noticia que Europa compita en IA abierta, aunque sea de la mano de Nvidia»: el logo de
//    Mistral en 3D rodeado por las estrellas de la UE, «¡GRAN NOTICIA!» → «EUROPA COMPITE», «EN IA ABIERTA» y «DE LA MANO
//    DE NVIDIA»
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("opinion", q, startMs, n);
  const fGran = w("gran") - 2;
  const fEur = w("europa") - 2;
  const fCom = w("compita") - 2;
  const fAbi = w("abierta") - 2;
  const fMan = w("mano") - 2;
  const fNvi = w("nvidia") - 2;
  const shP = useShake(fCom + 2, 9, 12);
  return (
    <AbsoluteFill
      style={{
        translate: `${shP.x}px ${shP.y}px`,
        scale: String(punch(frame, fps, fCom + 2, 0.03)),
      }}
    >
      <AbsoluteFill style={{ filter: "blur(3px)", scale: "1.05" }}>
        <UhdPhoto dir={IMG} name="europa" dur={dur} zoom={[1.15, 1.28]} par={[0, 0]} dim={0.58} tint={OR} />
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
            background: OR,
            padding: "0 32px 4px 14px",
            borderRadius: 16,
            rotate: "2deg",
            boxShadow: `0 8px 0 ${C.ink}, 0 0 44px ${OR}`,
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
      {/* el logo de Mistral en 3D y, en «Europa», el anillo de estrellas */}
      <div
        style={{
          position: "absolute",
          left: 200,
          top: 360,
          width: 680,
          height: 400,
          background: "radial-gradient(closest-side, rgba(18,8,2,0.7), rgba(18,8,2,0))",
        }}
      />
      <Stage3D top={350} height={420} fov={30} camera={[0, 0, 10]} fade={0} accent={OR} light={OR_L}>
        <Hero3D at={-4} spin={0} sway={0.3} float={0.05} turn={-1.2} flips={[fEur + 2]}>
          <Logo3D slug="mistral" size={2.6} />
        </Hero3D>
        <Glow3D color={OR} size={6} position={[0, 0, -1.2]} opacity={0.4} />
      </Stage3D>
      <EuStars at={fEur} cx={540} cy={565} r={195} />
      <Shockwave at={fCom + 4} x={540} y={870} color={OR_L} max={420} width={18} />
      <Sparks at={fCom + 4} x={540} y={870} n={22} seed="ia18o" speed={20} colors={["#FFFFFF", YEL_L, OR_L]} />
      {/* «gran noticia» → «EUROPA COMPITE» */}
      {frame < fCom ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 812 }}>
          <Pill at={fGran} size={56} border={YEL_L} glow={YEL}>
            👍 ¡GRAN NOTICIA!
          </Pill>
        </div>
      ) : null}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 796,
          display: "flex",
          justifyContent: "center",
          opacity: frame >= fCom ? 1 : 0,
        }}
      >
        <Slam at={fCom} from={2.2} dur={6}>
          <MetalText text="EUROPA COMPITE" size={116} top="#FFFFFF" mid={OR_L} bot={OR} shineAt={fCom + 6} glow={OR} />
        </Slam>
      </div>
      {/* «en IA abierta» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 950 }}>
        <Pill at={fAbi} size={46} border="#ffffff" glow={OR}>
          🔓 EN <span style={{ color: YEL }}>IA ABIERTA</span>
        </Pill>
      </div>
      {/* «aunque sea de la mano de Nvidia» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1060 }}>
        <Glitchy at={fNvi} dur={10} style={{ display: "block" }}>
          <Pill at={fMan} size={44} border={NV_L} glow={NV}>
            🤝 DE LA MANO DE
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                opacity: frame >= fNvi ? 1 : 0.15,
              }}
            >
              <BrandLogo slug="nvidia" size={40} color={NV_L} />
              <span style={{ color: NV_L }}>NVIDIA</span>
            </span>
          </Pill>
        </Glitchy>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — «¿Probarías una IA europea en vez de las americanas? Te leo en comentarios» (viento dorado sobre la
//    Provenza: el «mistral»), logo de Mistral en 3D, toque en SÍ y en NO
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("cierre", q, startMs, n);
  const fVez = w("vez") - 4;
  const fAme = w("americanas") - 2;
  const fTe = w("leo") - 6;
  const fCom = w("comentarios");
  const tapA = fAme + 6; // toca el SÍ
  const tapB = tapA + 12; // y el NO: no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fAme - 4, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fAme - 4, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  const line2 = Math.max(2, fVez);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="viento" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.6} tint={OR} />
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
        <MaskLine delay={0} size={76} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22 }}>
          ¿Probarías una IA europea
        </MaskLine>
        <MaskLine
          delay={line2}
          size={76}
          color={OR_L}
          shadow={C.ink}
          style={{
            paddingTop: 22,
            marginTop: -22,
            opacity: frame > line2 ? 1 : 0,
          }}
        >
          en vez de las americanas?
        </MaskLine>
      </div>
      {/* el logo real de Mistral en 3D */}
      <div
        style={{
          position: "absolute",
          left: 170,
          top: 420,
          width: 740,
          height: 470,
          background: "radial-gradient(closest-side, rgba(18,8,2,0.78), rgba(18,8,2,0))",
        }}
      />
      <Stage3D top={440} height={430} fov={30} camera={[0, 0, 10]} fade={0} accent={OR} light={OR_L}>
        <Hero3D at={-4} spin={0} sway={0.35} float={0.05} turn={-1.2}>
          <Logo3D slug="mistral" size={3.4} />
        </Hero3D>
        <Glow3D color={OR} size={7} position={[0, 0, -1.2]} opacity={0.45} />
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
      {frame >= fAme - 4 && frame < tapB + 16 ? (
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
              background: OR,
              padding: "0 30px 4px",
              borderRadius: 16,
              rotate: "-2deg",
              boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${OR}`,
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
          top: 1226,
          textAlign: "center",
          fontFamily: FONT_BODY,
          fontWeight: 800,
          fontSize: 19,
          lineHeight: 1.3,
          color: "#fff",
          opacity: lerp(frame, 10, 20, 0, 0.8),
        }}
      >
        Fuentes: fichas oficiales de Mistral en Hugging Face; The Next Web y Trending Topics (17 dic. 2026)
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#120802" }}>
    <UhdPhoto dir={IMG} name="centro" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.42} tint={OR} />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 260px 60px rgba(255,106,0,0.28)" }} />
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
      <div style={{ marginTop: 14 }}>
        <MetalText text="MISTRAL 5" size={170} top="#FFFFFF" mid={OR_L} bot={OR} shineAt={-100} glow={OR} />
      </div>
      <div
        style={{
          marginTop: -2,
          fontFamily: FONT_HEAD,
          fontSize: 58,
          letterSpacing: "0.04em",
          color: "#FFFFFF",
          textShadow: `0 5px 0 ${C.ink}, 0 0 34px ${OR}`,
        }}
      >
        LA IA ABIERTA DE EUROPA
      </div>
    </div>
    <div
      style={{
        position: "absolute",
        left: 120,
        top: 640,
        width: 840,
        height: 520,
        background: "radial-gradient(closest-side, rgba(18,8,2,0.82), rgba(18,8,2,0))",
      }}
    />
    <Stage3D left={40} top={670} width={1000} height={460} fov={30} camera={[0, 0.2, 10]} fade={0} accent={OR} light={OR_L}>
      <Hero3D at={-60} spin={0} float={0} rotation={[0.05, -0.3, 0]}>
        <Logo3D slug="mistral" size={3.9} />
      </Hero3D>
      <Glow3D color={OR} size={8} position={[0, 0, -1.4]} opacity={0.5} />
    </Stage3D>
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1160,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 44,
      }}
    >
      <div
        style={{
          fontFamily: FONT_HEAD,
          fontSize: 100,
          lineHeight: 1.1,
          color: "#fff",
          background: OR,
          padding: "0 40px 6px",
          borderRadius: 24,
          rotate: "-3deg",
          border: `6px solid ${C.ink}`,
          boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${OR}aa`,
          whiteSpace: "nowrap",
        }}
      >
        NANO + FLASH
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontFamily: FONT_HEAD,
          fontSize: 56,
          lineHeight: 1.12,
          color: C.ink,
          background: GOLD_GRAD,
          padding: "0 30px 4px",
          borderRadius: 16,
          rotate: "2deg",
          boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${YEL}aa`,
          whiteSpace: "nowrap",
        }}
      >
        ENTRENADOS CON <BrandLogo slug="nvidia" size={48} color={C.ink} /> NVIDIA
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
    Enter: glitchIn,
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
    Enter: glitchIn,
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
    Enter: glitchIn,
    overlap: TEAR,
    sfx: null,
  },
];

const CUT_SFX: Record<string, string> = {
  lema: TRANS_SFX.glitch,
  dato: TRANS_SFX.glitch,
  util: TRANS_SFX.glitch,
  opinion: TRANS_SFX.glitch,
  cierre: TRANS_SFX.glitch,
};

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const cTap = at("cierre", "americanas") + 4; // = tapA de la escena (fAme + 6)
  const dTok = Math.max(sceneF("dato") + 76, at("dato", "sola") + 8);
  return (
    <>
      {/* gancho: glitch + golpe, logo de Mistral, «MISTRAL 5», «MODELOS ABIERTOS», «ENTRENADOS CON NVIDIA», «POR 1ª VEZ» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.glitch} volume={0.42} />
      <Sfx at={at("hook", "5") - 6} src="riser" volume={0.2} />
      <Sfx at={at("hook", "5")} src="impact" volume={0.44} />
      <Sfx at={at("hook", "modelos") - 2} src="pop" volume={0.26} />
      <Sfx at={at("hook", "abiertos") - 2} src="blip" volume={0.26} />
      <Sfx at={at("hook", "entrenados") - 2} src="whoosh" volume={0.3} />
      <Sfx at={at("hook", "primera") - 2} src="stamp" volume={0.34} />
      <Sfx at={at("hook", "nvidia") - 2} src="glitch" volume={0.3} />
      {/* corte «glitch» en cada cambio de escena */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("dato") + 12} src="stamp" volume={0.4} />
      <Sfx at={at("dato", "nano") - 2} src="pop" volume={0.3} />
      <Sfx at={at("dato", "sola") - 2} src="blip" volume={0.28} />
      <Sfx at={at("dato", "flash") - 2} src="pop" volume={0.3} />
      <Sfx at={at("dato", "grande") - 2} src="impact" volume={0.34} />
      <Sfx at={at("dato", "agentes") - 2} src="pop" volume={0.24} />
      <Sfx at={at("dato", "programar") - 2} src="pop" volume={0.24} />
      <Sfx at={dTok} src="whoosh" volume={0.28} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "hugging") - 2} src="pop" volume={0.3} />
      <Sfx at={at("util", "espanol") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "aunque") - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("util", "graficas") - 2} src="impact" volume={0.34} />
      <Sfx at={at("util", "datos") - 2} src="blip" volume={0.28} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "gran") - 2} src="pop" volume={0.26} />
      <Sfx at={at("opinion", "europa") - 2} src="whoosh" volume={0.3} />
      <Sfx at={at("opinion", "compita") - 2} src="impact" volume={0.38} />
      <Sfx at={at("opinion", "abierta") - 2} src="pop" volume={0.28} />
      <Sfx at={at("opinion", "nvidia") - 2} src="glitch" volume={0.28} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 12} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "leo") - 6} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
