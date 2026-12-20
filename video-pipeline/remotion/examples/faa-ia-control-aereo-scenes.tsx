/**
 * HISTORIA: «Una IA podría dirigir aviones en Estados Unidos: según The New York Times, la FAA ya lo estudia»
 * (IA · 20 dic 2026; el informe del NYT es del 18 dic.: en las últimas 24 h no hubo nada más sólido en IA).
 * - The New York Times (18 dic. 2026), recogido por CTV News, Gizmodo, Simple Flying, One Mile at a Time, Mediaite y Free
 *   Malaysia Today: altos cargos de la FAA (con su administrador, Bryan Bedford) impulsan que la IA asuma parte del trabajo
 *   de los controladores; el subjefe de tráfico aéreo, Chris Wilbanks, habló de dejar que la IA dirija aviones a gran
 *   altitud y que los humanos intervengan en emergencias. Está en una fase temprana y sin calendario. La FAA responde que
 *   es «categóricamente falso» que vaya a sustituir a los controladores por IA. Su herramienta de IA actual, SMART (en todo
 *   el país desde el 10 nov.), solo propone desvíos (por tormentas o retrasos) y decide una persona.
 * - Detalle útil: si vuelas estas fiestas no cambia nada: hoy la IA de la FAA solo propone desvíos.
 * - Opinión del canal, dicha como opinión: «que ayude la IA, pero que decida siempre un humano».
 *
 * Estilo v2 tematizado (informe de prensa: cortes «scan» de escáner; aviones y vuelos: cortes «warp»; en azul IA) y
 * «publicación útil»: fotos UHD generadas con IA en local (./img.sh: torre de control al anochecer, sala de radar vacía,
 * avión sin marcas sobre las nubes y pista de noche; parallax 2.5D, photo.tsx); modelos 3D (models3d.tsx): un avión 3D
 * (icono genérico mdi:airplane extruido; la FAA no tiene logo en los paquetes de logos) sobre un radar que barre (gancho,
 * cierre y miniatura) y el núcleo neuronal 3D de la IA con el avión dando vueltas a su alrededor (el dato) y en la opinión;
 * logo real de The New York Times (fuente del informe); altímetro, tarjeta «HUMANOS: SOLO EN EMERGENCIAS», tarjeta de
 * embarque «SIN CAMBIOS» y radar con el desvío que propone la IA; tarjeta «MI OPINIÓN», toque en SÍ y en NO y dos efectos
 * gta-fx en español (sello «La FAA · LO NIEGA · Fuente: FAA (EE. UU.) · Respuesta · 18 dic. 2026 · ¿Sustituir a los
 * controladores con IA? «Categóricamente falso»», variante 1, y misión «Lo útil · ¿Vuelas estas fiestas? → Nada cambia: la
 * IA solo propone desvíos»). Ojo: renderizar los gta-fx con --variables '{"variant": "1", "bg": "none"}'.
 * Sin garras ni arañazos (no es una noticia de acción ni de monstruos).
 * Logos: node src/tools/logos.mjs avion=mdi:airplane newyorktimes
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Glow3D, Hero3D, Logo3D, NeuralCore3D, Stage3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, makeEnter, TargetMark, TRANS_SFX } from "./transitions";

const IMG = "2026-12-20-ia"; // fotos de ./img.sh stories/2026-12-20-ia (prompts en script.json → "imagenes")

const DATE = "20 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="NOTICIA IA" date={DATE} />;
const AB = "#0B84F3"; // azul IA
const AB_L = "#5CC2FF";
const RADAR = "#3DFFA8"; // verde de pantalla de radar
const GOLD = "#FFD23F";
const GOLD_L = "#FFE99A";
const YES = "#2ECC71";
const YES_L = "#9BE7A9";
const NO = "#FF4D4D";
const NO_L = "#FF9C9C";
const GOLD_GRAD = `linear-gradient(180deg, #FFF6C9, ${GOLD})`;
const BG = "#060b18";

// transiciones del tema: «scan» (informe de prensa) y «warp» (aviones, vuelo), en azul IA; alterna el sentido
const Open = makeEnter("scan", 1, AB, AB_L, -3);
const warpIn = makeEnter("warp", 1, AB, AB_L);
const scanBack = makeEnter("scan", -1, AB, AB_L);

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

// pantalla de radar: anillos, haz que barre en el sentido del reloj y ecos que se encienden cuando pasa el haz
const BLIPS: { a: number; d: number }[] = [
  { a: 35, d: 0.55 },
  { a: 140, d: 0.78 },
  { a: 215, d: 0.42 },
  { a: 300, d: 0.7 },
  { a: 250, d: 0.86 },
];
const Radar: React.FC<{ cx: number; cy: number; r: number; at?: number; color?: string; opacity?: number; speed?: number }> = ({
  cx,
  cy,
  r,
  at = 0,
  color = RADAR,
  opacity = 1,
  speed = 5,
}) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  const ang = (((t * speed) % 360) + 360) % 360;
  const on = interpolate(t, [0, 10], [0, 1], clamp);
  const wedge = 0.75;
  return (
    <svg
      width={2 * r}
      height={2 * r}
      viewBox={`${-r} ${-r} ${2 * r} ${2 * r}`}
      style={{
        position: "absolute",
        left: cx - r,
        top: cy - r,
        overflow: "visible",
        opacity: on * opacity,
        scale: String(0.85 + 0.15 * on),
      }}
    >
      <circle r={r} fill="rgba(2,14,18,0.62)" stroke={color} strokeWidth={5} />
      {[0.34, 0.67].map((k) => (
        <circle key={k} r={r * k} fill="none" stroke={color} strokeOpacity={0.4} strokeWidth={2.5} />
      ))}
      <line x1={-r} y1={0} x2={r} y2={0} stroke={color} strokeOpacity={0.25} strokeWidth={2} />
      <line x1={0} y1={-r} x2={0} y2={r} stroke={color} strokeOpacity={0.25} strokeWidth={2} />
      <g transform={`rotate(${ang})`}>
        <path d={`M0 0 L${r} 0 A${r} ${r} 0 0 0 ${r * Math.cos(-wedge)} ${r * Math.sin(-wedge)} Z`} fill={color} fillOpacity={0.22} />
        <line x1={0} y1={0} x2={r} y2={0} stroke={color} strokeWidth={4} />
      </g>
      {BLIPS.map((b, i) => {
        const since = (((ang - b.a) % 360) + 360) % 360;
        const glow = Math.max(0.15, 1 - since / 200);
        const x = Math.cos((b.a * Math.PI) / 180) * r * b.d;
        const y = Math.sin((b.a * Math.PI) / 180) * r * b.d;
        return <circle key={i} cx={x} cy={y} r={Math.max(6, r * 0.04)} fill={color} opacity={glow} />;
      })}
    </svg>
  );
};

// altímetro: la barra se llena y el avión sube hasta «GRAN ALTITUD»
const Altimeter: React.FC<{ at: number; left: number; top: number; h: number }> = ({ at, left, top, h }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 18], [0, 1], { ...clamp, easing: EASE_MOVE });
  const on = interpolate(frame, [at - 4, at + 2], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left, top, width: 130, height: h, opacity: on }}>
      <div
        style={{
          position: "absolute",
          left: 52,
          top: 0,
          bottom: 0,
          width: 18,
          borderRadius: 9,
          background: "rgba(255,255,255,0.14)",
          border: `3px solid ${AB_L}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 55,
          bottom: 3,
          width: 12,
          height: Math.max(0, p * (h - 6)),
          borderRadius: 6,
          background: `linear-gradient(0deg, ${AB}, ${AB_L})`,
          boxShadow: `0 0 20px ${AB}`,
        }}
      />
      {Array.from({ length: 9 }, (_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 78,
            top: (h * i) / 8 - 2,
            width: i % 2 ? 16 : 30,
            height: 4,
            borderRadius: 2,
            background: "#ffffffaa",
          }}
        />
      ))}
      <div style={{ position: "absolute", left: 30, top: h * (1 - p) - 34, fontSize: 56, rotate: "-45deg" }}>✈️</div>
    </div>
  );
};

// =====================================================================
// 1. GANCHO — se abre con el escáner «scan» azul sobre la torre de control: un avión 3D sobre un radar que barre (da una
//    vuelta en «IA»); cae «IA» metálico con onda y destello; «DIRIGIENDO AVIONES»; «SEGÚN THE NEW YORK TIMES» con su logo;
//    «¡LA FAA YA LO ESTUDIA!»
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const fIa = Math.max(3, w("ia") - 2);
  const fDir = w("dirigir") - 2;
  const fAvi = w("aviones") - 2;
  const fSeg = w("segun") - 2;
  const fNyt = w("new") - 2;
  const fFaa = w("faa") - 2;
  const fEst = w("estudia") - 2;
  const shA = useShake(fIa + 2, 10, 14);
  const z = punch(frame, fps, fIa + 2, 0.045) * punch(frame, fps, fEst + 2, 0.02);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x}px ${shA.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="torre" dur={dur} zoom={[1.08, 1.24]} par={[-30, 28]} dim={0.5} tint={AB} />
          <Glint at={fIa + 2} color={AB_L} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* dónde: EE. UU., control aéreo */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
          <Pill at={2} size={40} border="#ffffff" glow={AB}>
            🇺🇸 EE. UU. · <span style={{ color: AB_L }}>CONTROL AÉREO</span>
          </Pill>
        </div>
        {/* el radar barre y el avión 3D vuela encima (vuelta completa en «IA») */}
        <Radar cx={540} cy={528} r={215} at={0} />
        <Stage3D top={318} height={420} fov={30} camera={[0, 0, 10]} fade={0} accent={AB} light={AB_L}>
          <Hero3D at={-4} spin={0} sway={0.35} float={0.06} tilt={-0.3} turn={-1.4} flips={[fIa + 2]} rotation={[0, 0, 0.4]}>
            <Logo3D slug="avion" size={3.1} />
          </Hero3D>
          <Glow3D color={AB} size={6} position={[0, 0, -1.4]} opacity={0.4} />
        </Stage3D>
        {/* «IA» cae */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 712,
            display: "flex",
            justifyContent: "center",
            opacity: frame >= fIa ? 1 : 0,
          }}
        >
          <div style={{ position: "relative" }}>
            <Starburst at={fIa + 2} r={260} color={AB_L} />
            <Slam at={fIa} from={2.2} dur={6}>
              <MetalText text="IA" size={210} top="#FFFFFF" mid={AB_L} bot={AB} shineAt={fIa + 6} glow={AB} />
            </Slam>
          </div>
        </div>
        <Shockwave at={fIa + 2} x={540} y={830} color={AB_L} max={440} width={18} />
        <WhiteFlash at={fIa + 2} peak={0.22} />
        <Sparks at={fIa + 2} x={540} y={830} n={24} seed="ia20s" speed={22} colors={["#FFFFFF", AB_L, RADAR]} />
        {/* «podría dirigir aviones» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 960 }}>
          <Pill at={fDir} size={48} border={GOLD_L} glow={GOLD}>
            🛫 DIRIGIENDO
            <span style={{ color: GOLD, opacity: frame >= fAvi ? 1 : 0.12 }}>AVIONES</span>
          </Pill>
        </div>
        {/* «según The New York Times» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1072 }}>
          <Pill at={fSeg} size={38} border="#ffffff" glow={AB}>
            📰 SEGÚN
            <span style={{ display: "flex", alignItems: "center", gap: 10, opacity: frame >= fNyt ? 1 : 0.12 }}>
              <BrandLogo slug="newyorktimes" size={44} />
              THE NEW YORK TIMES
            </span>
          </Pill>
        </div>
        <div style={{ position: "absolute", left: 92, top: 598, opacity: frame >= fFaa ? 1 : 0 }}>
          <Sticker at={fFaa} text="¡LA FAA YA LO ESTUDIA!" rotate={-7} />
        </div>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          inset: 0,
          translate: `${lerp(frame, -2, 6, -60, 0)}px 0`,
        }}
      >
        <HookBadge label="ÚLTIMA HORA" date="18 DIC 2026" />
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro azul sobre la sala de radar desenfocada)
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
        <UhdPhoto dir={IMG} name="radar" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={AB} />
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
// 3. EL DATO — «A GRAN ALTITUD»: el altímetro se llena y el avión 3D da vueltas alrededor del núcleo neuronal 3D de la IA;
//    «HUMANOS: SOLO EN 🚨 EMERGENCIAS» (la sirena parpadea); sello gta-fx «La FAA · LO NIEGA · «Categóricamente falso»»
// =====================================================================
const Dato: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("dato", q, startMs, n);
  const fGran = Math.max(2, w("gran") - 2);
  const fHum = w("humanos") - 2;
  const fEme = w("emergencias") - 2;
  const fFaa = w("faa") - 2;
  // el sello gta-fx entero (entra, se lee y se funde solo en ~76 fotogramas), en «La FAA niega…»
  const stampFrom = Math.max(fEme + 12, fFaa - 4);
  const stampLen = Math.max(1, Math.min(76, dur - stampFrom));
  const sh = useShake(fGran + 2, 8, 12);
  const sh2 = useShake(fEme + 2, 8, 10);
  const th = (frame - 2) / 16; // el avión orbita alrededor de la IA
  const siren = frame >= fEme ? 0.5 + 0.5 * Math.sin((frame - fEme) / 2.2) : 0;
  return (
    <AbsoluteFill
      style={{
        translate: `${sh.x + sh2.x}px ${sh.y + sh2.y}px`,
        scale: String(punch(frame, fps, fGran + 2, 0.03) * punch(frame, fps, fEme + 2, 0.02)),
      }}
    >
      <UhdPhoto dir={IMG} name="crucero" dur={dur} zoom={[1.12, 1.26]} par={[-24, 24]} dim={0.55} tint={AB} />
      <AiImageNote top={192} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
        <Pill at={fGran} size={46}>
          ⬆️ A <span style={{ color: GOLD }}>GRAN ALTITUD</span>
        </Pill>
      </div>
      <Altimeter at={fGran} left={70} top={340} h={330} />
      {/* la IA (núcleo neuronal 3D) y el avión 3D que gira a su alrededor */}
      <div
        style={{
          position: "absolute",
          left: 190,
          top: 320,
          width: 700,
          height: 380,
          background: "radial-gradient(closest-side, rgba(6,11,24,0.7), rgba(6,11,24,0))",
        }}
      />
      <Stage3D top={316} height={380} fov={30} camera={[0, 0.6, 10]} lookAt={[0, 0, 0]} fade={0} accent={AB} light={AB_L}>
        <Hero3D at={2} spin={0.01} float={0.04} turn={-1.0} scale={0.95}>
          <NeuralCore3D at={2} accent={AB} light={AB_L} radius={1.75} />
        </Hero3D>
        <Hero3D
          at={2}
          spin={0}
          float={0}
          tilt={-0.25}
          turn={0}
          position={[3.1 * Math.cos(th), 0.4 * Math.sin(th), 1.5 * Math.sin(th)]}
          rotation={[0, 0, Math.atan2(0.4 * Math.cos(th), -3.1 * Math.sin(th)) - Math.PI / 4]}
        >
          <Logo3D slug="avion" size={1.95} />
        </Hero3D>
      </Stage3D>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 640,
          display: "flex",
          justifyContent: "center",
          opacity: frame >= 4 ? 1 : 0,
          scale: String(popSpring(frame, fps, 4)),
        }}
      >
        <div
          style={{
            fontFamily: FONT_HEAD,
            fontSize: 44,
            color: "#fff",
            background: AB,
            padding: "0 22px 2px",
            borderRadius: 10,
            boxShadow: `0 6px 0 ${C.ink}, 0 0 30px ${AB}`,
            letterSpacing: "0.04em",
          }}
        >
          🤖 LA IA DIRIGIRÍA
        </div>
      </div>
      {/* «los humanos solo entrarían en emergencias» */}
      <div
        style={{
          position: "absolute",
          left: 60,
          width: 960,
          top: 708,
          height: 100,
          borderRadius: 26,
          ...card(AB_L),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 16,
          fontFamily: FONT_BODY,
          fontWeight: 900,
          fontSize: 40,
          color: "#fff",
          whiteSpace: "nowrap",
          opacity: frame >= fHum ? 1 : 0,
          scale: String(popSpring(frame, fps, fHum)),
        }}
      >
        🎧 HUMANOS: SOLO EN
        <span
          style={{
            color: "#fff",
            background: frame >= fEme ? `rgba(255,77,77,${0.55 + 0.45 * siren})` : "transparent",
            boxShadow: frame >= fEme ? `0 0 ${18 + 22 * siren}px ${NO}` : "none",
            padding: "2px 14px",
            borderRadius: 12,
            opacity: frame >= fEme ? 1 : 0.15,
          }}
        >
          🚨 EMERGENCIAS
        </span>
      </div>
      {/* sello gta-fx traducido: «La FAA · LO NIEGA · Fuente: FAA (EE. UU.) · Respuesta · 18 dic. 2026» */}
      <GtaFx
        name="ia20-sello"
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
// 4. LO ÚTIL — misión gta-fx «Lo útil · ¿Vuelas estas fiestas? → Nada cambia: la IA solo propone desvíos»; tarjeta de
//    embarque con el sello «SIN CAMBIOS» y el radar de la IA de hoy, que dibuja el desvío alrededor de una tormenta;
//    «DECIDE UNA PERSONA»
// =====================================================================
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("util", q, startMs, n);
  const fUti = Math.max(0, w("util") - 2);
  const fVue = w("vuelas") - 2;
  const fNad = w("nada") - 2;
  const fHoy = w("hoy") - 2;
  const fPro = w("propone") - 2;
  const fDes = w("desvios") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const fxEnd = fxFrom + fxLen;
  const sh = useShake(fNad + 4, 8, 12);
  const route = interpolate(frame, [fPro, fPro + 14], [0, 1], { ...clamp, easing: EASE_MOVE });
  return (
    <AbsoluteFill
      style={{
        translate: `${sh.x}px ${sh.y}px`,
        scale: String(punch(frame, fps, fNad + 4, 0.03)),
      }}
    >
      <UhdPhoto dir={IMG} name="pista" dur={dur} zoom={[1.15, 1.3]} par={[24, -24]} dim={0.6} tint={AB} />
      <AiImageNote top={192} />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
        <Pill at={fxEnd - 4} size={44} border={GOLD_L} glow={GOLD}>
          📌 LO ÚTIL
        </Pill>
      </div>
      {/* misión gta-fx traducida: «Lo útil · ¿Vuelas estas fiestas?» → «Nada cambia: la IA solo propone desvíos» */}
      <GtaFx name="ia20-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* tarjeta de embarque: «SIN CAMBIOS» en «nada cambia» */}
      <div
        style={{
          position: "absolute",
          left: 110,
          top: 760,
          width: 400,
          height: 320,
          borderRadius: 28,
          overflow: "hidden",
          background: "#fff",
          border: `5px solid ${C.ink}`,
          boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${AB}99`,
          opacity: frame >= fVue ? 1 : 0,
          scale: String(popSpring(frame, fps, fVue)),
          rotate: "-3deg",
        }}
      >
        <div
          style={{
            height: 84,
            background: AB,
            color: "#fff",
            fontFamily: FONT_HEAD,
            fontSize: 48,
            lineHeight: "84px",
            textAlign: "center",
            letterSpacing: "0.04em",
          }}
        >
          ✈️ TU VUELO
        </div>
        {[0, 1, 2].map((k) => (
          <div
            key={k}
            style={{
              margin: "22px 34px 0",
              height: 16,
              width: [300, 230, 270][k],
              borderRadius: 8,
              background: "#e3e8f0",
            }}
          />
        ))}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, display: "flex", justifyContent: "center", opacity: frame >= fNad ? 1 : 0 }}>
          <Slam at={fNad} from={2.4} dur={5} rotate={-10}>
            <div
              style={{
                fontFamily: FONT_HEAD,
                fontSize: 50,
                whiteSpace: "nowrap",
                color: YES,
                border: `6px solid ${YES}`,
                borderRadius: 14,
                padding: "0 18px 2px",
                rotate: "-8deg",
                background: "rgba(255,255,255,0.9)",
              }}
            >
              ✅ SIN CAMBIOS
            </div>
          </Slam>
        </div>
      </div>
      {/* la IA de hoy: radar con una tormenta y el desvío que propone */}
      <div
        style={{
          position: "absolute",
          left: 570,
          top: 760,
          width: 400,
          height: 320,
          borderRadius: 28,
          ...card(AB_L),
          opacity: frame >= fHoy ? 1 : 0,
          scale: String(popSpring(frame, fps, fHoy)),
          rotate: "2deg",
          overflow: "hidden",
        }}
      >
        <div style={{ textAlign: "center", marginTop: 16, fontFamily: FONT_HEAD, fontSize: 46, color: "#fff", textShadow: `0 5px 0 ${C.ink}` }}>
          📡 SU IA, HOY:
        </div>
        <svg width={400} height={140} viewBox="0 0 400 140" style={{ position: "absolute", left: 0, top: 74 }}>
          <line x1={40} y1={104} x2={360} y2={104} stroke="#ffffff66" strokeWidth={6} strokeDasharray="14 12" />
          <path
            d="M40 104 C 120 -6, 280 -6, 360 104"
            fill="none"
            stroke={GOLD}
            strokeWidth={9}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={1 - route}
            style={{ filter: `drop-shadow(0 0 8px ${GOLD})` }}
          />
          <circle cx={40} cy={104} r={10} fill={RADAR} />
          <circle cx={360} cy={104} r={10} fill={RADAR} />
        </svg>
        <div style={{ position: "absolute", left: 170, top: 146, fontSize: 60 }}>⛈️</div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 226,
            textAlign: "center",
            fontFamily: FONT_HEAD,
            fontSize: 40,
            whiteSpace: "nowrap",
            color: GOLD,
            textShadow: `0 4px 0 ${C.ink}`,
            opacity: frame >= fPro + 4 ? 1 : 0.12,
          }}
        >
          SOLO PROPONE DESVÍOS
        </div>
      </div>
      <TargetMark at={fDes + 2} size={360} color={GOLD} light="#ffffff" style={{ left: 770 - 180, top: 920 - 180 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1112 }}>
        <Pill at={fDes + 6} size={36} border="#ffffff" glow={AB}>
          👤 Y DECIDE <span style={{ color: GOLD }}>UNA PERSONA</span>
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — «que ayude la IA, pero que decida siempre un humano»: el núcleo neuronal 3D de la IA («LA IA: AYUDA»)
//    y «DECIDE» metálico con «SIEMPRE UN HUMANO»
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("opinion", q, startMs, n);
  const fAyu = w("ayude") - 2;
  const fDec = w("decida") - 2;
  const fSie = w("siempre") - 2;
  const fHum = w("humano") - 2;
  const shP = useShake(fDec + 2, 9, 12);
  return (
    <AbsoluteFill
      style={{
        translate: `${shP.x}px ${shP.y}px`,
        scale: String(punch(frame, fps, fDec + 2, 0.03)),
      }}
    >
      <AbsoluteFill style={{ filter: "blur(3px)", scale: "1.05" }}>
        <UhdPhoto dir={IMG} name="radar" dur={dur} zoom={[1.15, 1.28]} par={[0, 0]} dim={0.58} tint={AB} />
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
      {/* la IA (núcleo neuronal 3D): ayuda */}
      <div
        style={{
          position: "absolute",
          left: 190,
          top: 350,
          width: 700,
          height: 420,
          background: "radial-gradient(closest-side, rgba(6,11,24,0.7), rgba(6,11,24,0))",
        }}
      />
      <Stage3D top={340} height={430} fov={30} camera={[0, 0, 10]} fade={0} accent={AB} light={AB_L}>
        <Hero3D at={-4} spin={0.012} float={0.05} turn={-1.0} flips={[fAyu + 2]}>
          <NeuralCore3D at={-4} accent={AB} light={AB_L} radius={2.05} />
        </Hero3D>
      </Stage3D>
      <div style={{ position: "absolute", left: 0, right: 0, top: 790 }}>
        <Pill at={fAyu} size={50} border={AB_L} glow={AB}>
          🤖 LA IA: <span style={{ color: AB_L }}>QUE AYUDE</span>
        </Pill>
      </div>
      {/* «pero que decida siempre un humano» */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 890,
          display: "flex",
          justifyContent: "center",
          opacity: frame >= fDec ? 1 : 0,
        }}
      >
        <div style={{ position: "relative" }}>
          <Starburst at={fDec + 2} r={240} color={GOLD_L} />
          <Slam at={fDec} from={2.2} dur={6}>
            <MetalText text="DECIDE" size={140} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fDec + 6} glow={AB} />
          </Slam>
        </div>
      </div>
      <Shockwave at={fDec + 2} x={540} y={960} color={GOLD_L} max={420} width={18} />
      <Sparks at={fDec + 2} x={540} y={960} n={22} seed="ia20o" speed={20} colors={["#FFFFFF", GOLD_L, AB_L]} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1090 }}>
        <Pill at={fSie} size={46} border={YES_L} glow={YES}>
          👤 SIEMPRE
          <span style={{ color: YES_L, opacity: frame >= fHum ? 1 : 0.12 }}>UN HUMANO</span>
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — «¿Te subirías a un avión guiado por una IA? Te leo en comentarios» (el avión sobre las nubes), el avión 3D
//    sobre el radar, toque en SÍ y en NO
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("cierre", q, startMs, n);
  const fGui = w("guiado") - 4;
  const fIa = w("ia") - 4;
  const fTe = w("leo") - 6;
  const fCom = w("comentarios");
  const tapA = fIa + 8; // toca el SÍ
  const tapB = tapA + 12; // y el NO: no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fIa - 2, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fIa - 2, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  const line2 = Math.max(2, fGui);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="crucero" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.6} tint={AB} />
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
        <MaskLine delay={0} size={84} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22 }}>
          ¿Te subirías a un avión
        </MaskLine>
        <MaskLine
          delay={line2}
          size={84}
          color={AB_L}
          shadow={C.ink}
          style={{
            paddingTop: 22,
            marginTop: -22,
            opacity: frame > line2 ? 1 : 0,
          }}
        >
          guiado por una IA?
        </MaskLine>
      </div>
      {/* el avión 3D sobre el radar */}
      <Radar cx={540} cy={668} r={190} at={-10} />
      <Stage3D top={460} height={420} fov={30} camera={[0, 0, 10]} fade={0} accent={AB} light={AB_L}>
        <Hero3D at={-4} spin={0} sway={0.35} float={0.06} tilt={-0.3} turn={-1.2} rotation={[0, 0, 0.4]}>
          <Logo3D slug="avion" size={2.8} />
        </Hero3D>
        <Glow3D color={AB} size={6} position={[0, 0, -1.4]} opacity={0.4} />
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
        Fuentes: The New York Times (18 dic. 2026); CTV News, Gizmodo, Simple Flying y One Mile at a Time; respuesta de la FAA
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <UhdPhoto dir={IMG} name="torre" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.42} tint={AB} />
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
          marginTop: 18,
          fontFamily: FONT_HEAD,
          fontSize: 66,
          letterSpacing: "0.04em",
          color: "#FFFFFF",
          textShadow: `0 5px 0 ${C.ink}, 0 0 34px ${AB}`,
        }}
      >
        EE. UU. ESTUDIA QUE
      </div>
      <div style={{ marginTop: -4 }}>
        <MetalText text="UNA IA" size={190} top="#FFFFFF" mid={AB_L} bot={AB} shineAt={-100} glow={AB} />
      </div>
    </div>
    <Radar cx={540} cy={940} r={215} at={-37} />
    <Stage3D left={40} top={730} width={1000} height={420} fov={30} camera={[0, 0.2, 10]} fade={0} accent={AB} light={AB_L}>
      <Hero3D at={-60} spin={0} float={0} tilt={-0.3} rotation={[0, 0.25, 0.4]}>
        <Logo3D slug="avion" size={3.1} />
      </Hero3D>
      <Glow3D color={AB} size={7} position={[0, 0, -1.4]} opacity={0.45} />
    </Stage3D>
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1180,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 40,
      }}
    >
      <div
        style={{
          fontFamily: FONT_HEAD,
          fontSize: 82,
          lineHeight: 1.1,
          color: "#fff",
          background: AB,
          padding: "0 36px 6px",
          borderRadius: 24,
          rotate: "-3deg",
          border: `6px solid ${C.ink}`,
          boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${AB}aa`,
          whiteSpace: "nowrap",
        }}
      >
        ¿DIRIJA LOS AVIONES?
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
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
        📰 SEGÚN
        <BrandLogo slug="newyorktimes" size={56} color={C.ink} />
        THE NEW YORK TIMES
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
    Enter: warpIn,
    overlap: TEAR,
    sfx: null,
  },
  {
    key: "dato",
    firstSeg: "dato",
    C: Dato,
    Enter: scanBack,
    overlap: TEAR,
    sfx: null,
  },
  {
    key: "util",
    firstSeg: "util",
    C: Util,
    Enter: warpIn,
    overlap: TEAR,
    sfx: null,
  },
  {
    key: "opinion",
    firstSeg: "opinion",
    C: Opinion,
    Enter: scanBack,
    overlap: TEAR,
    sfx: null,
  },
  {
    key: "cierre",
    firstSeg: "cierre",
    C: Cierre,
    Enter: warpIn,
    overlap: TEAR,
    sfx: null,
  },
];

const CUT_SFX: Record<string, string> = {
  lema: TRANS_SFX.warp,
  dato: TRANS_SFX.scan,
  util: TRANS_SFX.warp,
  opinion: TRANS_SFX.scan,
  cierre: TRANS_SFX.warp,
};

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const cTap = at("cierre", "ia") + 4; // = tapA de la escena (fIa + 8, con fIa = ia - 4)
  const dStamp = Math.max(at("dato", "emergencias") + 10, at("dato", "faa") - 6); // = stampFrom de la escena
  return (
    <>
      {/* gancho: escáner + golpe, avión, «IA», «DIRIGIENDO AVIONES», «SEGÚN THE NEW YORK TIMES», «¡LA FAA YA LO ESTUDIA!» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.scan} volume={0.42} />
      <Sfx at={2} src="pop" volume={0.26} />
      <Sfx at={at("hook", "ia") - 8} src="riser" volume={0.2} />
      <Sfx at={at("hook", "ia")} src="impact" volume={0.44} />
      <Sfx at={at("hook", "dirigir") - 2} src="whoosh" volume={0.3} />
      <Sfx at={at("hook", "segun") - 2} src="pop" volume={0.28} />
      <Sfx at={at("hook", "new") - 2} src="blip" volume={0.26} />
      <Sfx at={at("hook", "faa") - 2} src="stamp" volume={0.34} />
      {/* cortes «warp» y «scan» en cada cambio de escena */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("dato") + 4} src="shimmer" volume={0.24} />
      <Sfx at={at("dato", "gran") - 2} src="riser" volume={0.22} />
      <Sfx at={at("dato", "gran") + 2} src="pop" volume={0.28} />
      <Sfx at={at("dato", "humanos") - 2} src="pop" volume={0.3} />
      <Sfx at={at("dato", "emergencias") - 2} src="blip" volume={0.32} />
      <Sfx at={dStamp + 12} src="stamp" volume={0.42} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "vuelas") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "nada") - 2} src="stamp" volume={0.36} />
      <Sfx at={at("util", "hoy") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "propone") - 2} src="scan" volume={0.26} />
      <Sfx at={at("util", "desvios") - 2} src="ding" volume={0.26} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "ayude") - 2} src="pop" volume={0.28} />
      <Sfx at={at("opinion", "decida") - 2} src="impact" volume={0.38} />
      <Sfx at={at("opinion", "siempre") - 2} src="pop" volume={0.28} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 12} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "leo") - 6} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
