/**
 * HISTORIA: «Nintendo anuncia un Direct de la película de Zelda: el martes enseñará su mundo en imagen real»
 * (videojuegos · 18 dic 2026).
 * - Anuncio de Nintendo (18 dic. 2026), recogido por Gematsu, GameSpot, VGC, Siliconera y Nintendo Everything: un
 *   Nintendo Direct dedicado a la película de acción real de The Legend of Zelda, el martes 22 de diciembre a las
 *   6:00 de Los Ángeles (15:00, hora peninsular española), en YouTube y en Nintendo.com; «un primer vistazo al mundo de
 *   The Legend of Zelda llevado a la vida en una película de acción real»; no incluirá información de juegos.
 *   La película se estrena en 2027 (las fuentes no coinciden en el día: 30 de abril o 7 de mayo; por eso solo «2027»).
 * - Detalle útil: martes 22 a las 15:00 (hora de España), en YouTube y en la web de Nintendo.
 * - Opinión del canal, dicha como opinión: «me ilusiona, pero en imagen real Zelda se arriesga mucho más que Mario».
 *
 * Estilo v2 tematizado (cine: cortes «iris» de diafragma, en el rosa del canal de videojuegos) y «publicación útil»:
 * fotos UHD generadas con IA en local (./img.sh: reino de fantasía al amanecer, bosque encantado con niebla, sala de
 * cine vacía y ruinas de piedra al atardecer; parallax 2.5D, photo.tsx); modelos 3D (models3d.tsx): el logo real de
 * Nintendo en 3D (gancho, cierre y miniatura), la claqueta 3D («la película llega en 2027»), un mando 3D genérico
 * tachado («no habrá información de juegos») y una foto UHD en tarjeta 3D («imagen real»); logos reales de Nintendo y
 * YouTube; calendario y reloj; tarjeta «MI OPINIÓN», toque en SÍ y en NO y dos efectos gta-fx en español (sello
 * «Nintendo Direct · CONFIRMADO · Fuente: Nintendo · Anuncio oficial · 18 dic. 2026» y misión «Lo útil · Martes 22 →
 * A las 15:00, en YouTube»). Sin garras ni arañazos (no es una noticia de acción ni de monstruos).
 * Logos reales: node src/tools/logos.mjs nintendoswitch youtube (el «nintendo» de los paquetes es solo una «N» que se
 * confunde con la de Netflix y no hay logotipo de Nintendo en ninguno: se usa el logo real de Nintendo Switch y el nombre
 * «NINTENDO» se escribe).
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Clapper3D, Gamepad3D, Glow3D, Hero3D, Logo3D, PhotoCard3D, Stage3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, makeEnter, TargetMark, TRANS_SFX } from "./transitions";

const IMG = "2026-12-18-videojuegos"; // fotos de ./img.sh stories/2026-12-18-videojuegos (prompts en script.json → "imagenes")

const DATE = "18 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="VIDEOJUEGOS" date={DATE} />;
const PK = "#FF2E88"; // rosa del canal de videojuegos
const PK_L = "#FF8FC2";
const GOLD = "#FFD23F";
const GOLD_L = "#FFE99A";
const NRED = "#E60012"; // rojo Nintendo
const YT = "#FF3B30";
const YES = "#2ECC71";
const YES_L = "#9BE7A9";
const NO = "#FF4D4D";
const NO_L = "#FF9C9C";
const GOLD_GRAD = `linear-gradient(180deg, #FFF6C9, ${GOLD})`;
const BG = "#14060d";

// transiciones del tema: «iris» (cine), en rosa; alterna el sentido en cada corte
const Open = makeEnter("iris", 1, PK, PK_L, -3);
const irisIn = makeEnter("iris", 1, PK, PK_L);
const irisBack = makeEnter("iris", -1, PK, PK_L);

const Pill: React.FC<{
  children: React.ReactNode;
  at: number;
  style?: React.CSSProperties;
  bg?: string;
  border?: string;
  size?: number;
  glow?: string;
  color?: string;
}> = ({ children, at, style, bg = "rgba(28,8,18,0.9)", border = PK_L, size = 40, glow = PK, color = "#fff" }) => {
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
  background: "linear-gradient(180deg, rgba(44,12,28,0.95), rgba(20,6,13,0.95))",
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

// =====================================================================
// 1. GANCHO — se abre con el diafragma «iris» rosa sobre el reino de fantasía: el logo real de Nintendo en 3D (sube en
//    «Zelda»); «UN DIRECT · DE LA PELÍCULA»; cae «ZELDA» metálico con onda, chispas y destello; «¡EL MARTES!» y «SU
//    MUNDO EN IMAGEN REAL»
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const fDir = w("direct") - 2;
  const fPel = w("pelicula") - 2;
  const fZel = w("zelda") - 2;
  const fMar = w("martes") - 2;
  const fMun = w("mundo") - 2;
  const fRea = w("real") - 2;
  const shA = useShake(fZel + 2, 10, 14);
  const z = punch(frame, fps, fZel + 2, 0.045) * punch(frame, fps, fRea + 2, 0.02);
  const lift = interpolate(frame, [fZel - 8, fZel + 3], [200, 0], {
    ...clamp,
    easing: EASE_MOVE,
  });
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x}px ${shA.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="reino" dur={dur} zoom={[1.08, 1.24]} par={[-30, 28]} dim={0.48} tint={PK} />
          <Glint at={fZel + 2} color={GOLD_L} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* quién: Nintendo, anuncio oficial */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
          <Pill at={2} size={40} border="#ffffff" glow={NRED}>
            📣 NINTENDO · <span style={{ color: PK_L }}>ANUNCIO OFICIAL</span>
          </Pill>
        </div>
        {/* el logo real de Nintendo en 3D: empieza en el centro y sube en «Zelda» para dejar sitio al titular */}
        <AbsoluteFill style={{ translate: `0 ${lift}px` }}>
          <div
            style={{
              position: "absolute",
              left: 170,
              top: 330,
              width: 740,
              height: 400,
              background: "radial-gradient(closest-side, rgba(20,6,13,0.72), rgba(20,6,13,0))",
            }}
          />
          <Stage3D top={320} height={420} fov={30} camera={[0, 0, 10]} fade={0} accent={NRED} light={PK_L}>
            <Hero3D at={-4} spin={0} sway={0.35} float={0.05} turn={-1.4} flips={[fZel + 2]}>
              <Logo3D slug="nintendoswitch" size={3.6} depth={0.32} material="plastic" color={NRED} />
            </Hero3D>
            <Glow3D color={PK} size={7} position={[0, 0, -1.4]} opacity={0.45} />
          </Stage3D>
        </AbsoluteFill>
        {/* «ZELDA» cae */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 712,
            display: "flex",
            justifyContent: "center",
            opacity: frame >= fZel ? 1 : 0,
          }}
        >
          <div style={{ position: "relative" }}>
            <Starburst at={fZel + 2} r={300} color={GOLD_L} />
            <Slam at={fZel} from={2.2} dur={6}>
              <MetalText text="ZELDA" size={200} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fZel + 6} glow={PK} />
            </Slam>
          </div>
        </div>
        <Shockwave at={fZel + 2} x={540} y={820} color={PK_L} max={440} width={18} />
        <WhiteFlash at={fZel + 2} peak={0.22} />
        <Sparks at={fZel + 2} x={540} y={820} n={26} seed="vj18s" speed={22} colors={["#FFFFFF", PK_L, GOLD_L]} />
        {/* «un Direct de la película» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 955 }}>
          <Pill at={fDir} size={48} border="#ffffff" glow={PK}>
            📺 UN DIRECT
            {frame >= fPel ? (
              <span
                style={{
                  color: PK_L,
                  overflow: "hidden",
                  maxWidth: interpolate(frame, [fPel, fPel + 6], [0, 640], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_MOVE }),
                }}
              >
                DE LA 🎬 PELÍCULA
              </span>
            ) : null}
          </Pill>
        </div>
        {/* «el martes enseñará su mundo en imagen real» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1068 }}>
          <Pill at={fMun} size={42} border={GOLD_L} glow={GOLD}>
            🌍 SU MUNDO EN
            <span style={{ color: GOLD, opacity: frame >= fRea ? 1 : 0.15 }}>IMAGEN REAL</span>
          </Pill>
        </div>
        <div style={{ position: "absolute", left: 780, top: 676, opacity: frame >= fMar ? 1 : 0 }}>
          <Sticker at={fMar} text="¡EL MARTES!" rotate={6} />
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
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro rosa sobre la sala de cine desenfocada)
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
        <UhdPhoto dir={IMG} name="cine" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={PK} />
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
          <circle cx="280" cy="280" r={R + 24} fill="#1c0812" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#3a1024" strokeWidth="34" />
          <circle
            cx="280"
            cy="280"
            r={R}
            fill="none"
            stroke={PK}
            strokeWidth="34"
            strokeDasharray={L}
            strokeDashoffset={L * (1 - sweep * 0.92)}
            transform="rotate(-90 280 280)"
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 14px ${PK})` }}
          />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          {[5, 4, 3, 2, 1].map((k) => (
            <line key={k} x1="280" y1="280" x2="280" y2="112" stroke={PK_L} strokeWidth="10" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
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
              background: PK,
              padding: "0 30px 10px",
              rotate: "-2deg",
              boxShadow: `0 10px 0 ${C.ink}, 0 0 60px ${PK}`,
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
// 3. LA PELÍCULA — sello gta-fx «CONFIRMADO · Fuente: Nintendo · Anuncio oficial · 18 dic. 2026»; la claqueta 3D golpea
//    en «2027» (metálico); «OJO»: mando 3D genérico tachado y «NO HABRÁ INFO DE JUEGOS»
// =====================================================================
const Dato: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("dato", q, startMs, n);
  const fPel = Math.max(2, w("pelicula") - 2);
  const fAno = w("2027") - 2;
  const fOjo = w("ojo") - 2;
  const fDir = w("direct") - 2;
  const fNo = w("no") - 2;
  const fJue = w("juegos") - 2;
  // el sello gta-fx entero (entra, se lee y se funde solo en ~76 fotogramas) en la mitad de abajo
  const stampFrom = 0;
  const stampLen = 76;
  const fOjoV = Math.max(stampFrom + stampLen - 2, fOjo); // «ojo» cuando el sello ya se ha ido
  const fCard = Math.min(fOjoV + 8, fDir); // el mando entra justo después de «ojo»
  const sh = useShake(fAno + 2, 9, 12);
  const sh2 = useShake(fNo + 2, 7, 10);
  return (
    <AbsoluteFill
      style={{
        translate: `${sh.x + sh2.x}px ${sh.y + sh2.y}px`,
        scale: String(punch(frame, fps, fAno + 2, 0.03) * punch(frame, fps, fNo + 2, 0.02)),
      }}
    >
      <UhdPhoto dir={IMG} name="cine" dur={dur} zoom={[1.12, 1.26]} par={[-24, 24]} dim={0.55} tint={PK} />
      <AiImageNote top={192} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
        <Pill at={fPel} size={44}>
          🎬 LA PELÍCULA LLEGA EN
        </Pill>
      </div>
      {/* la claqueta 3D: golpea en «2027» */}
      <div
        style={{
          position: "absolute",
          left: 190,
          top: 320,
          width: 700,
          height: 360,
          background: "radial-gradient(closest-side, rgba(20,6,13,0.7), rgba(20,6,13,0))",
        }}
      />
      <Stage3D top={310} height={380} fov={30} camera={[0, 0.3, 10]} fade={0} accent={PK} light={PK_L}>
        {frame >= fPel - 2 ? (
          <Hero3D at={fPel - 2} spin={0} sway={0.3} float={0.05} turn={-0.9} scale={1.05}>
            <Clapper3D at={fPel} clap={fAno + 2} accent={PK} />
          </Hero3D>
        ) : null}
        <Glow3D color={PK} size={6} position={[0, 0, -1.4]} opacity={frame >= fPel ? 0.42 : 0} />
      </Stage3D>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 668,
          display: "flex",
          justifyContent: "center",
          opacity: frame >= fAno ? 1 : 0,
        }}
      >
        <div style={{ position: "relative" }}>
          <Starburst at={fAno + 2} r={240} color={GOLD_L} />
          <Slam at={fAno} from={2.2} dur={6}>
            <MetalText text="2027" size={170} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fAno + 6} glow={PK} />
          </Slam>
        </div>
      </div>
      <Shockwave at={fAno + 2} x={540} y={760} color={GOLD_L} max={380} width={16} />
      <Sparks at={fAno + 2} x={540} y={760} n={20} seed="vj18d" speed={20} colors={["#FFFFFF", GOLD_L, PK_L]} />
      {/* sello gta-fx traducido: «Nintendo Direct · CONFIRMADO · Fuente: Nintendo · Anuncio oficial · 18 dic. 2026» */}
      <GtaFx
        name="vj18-sello"
        from={stampFrom}
        durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))}
        style={{
          scale: "0.7",
          transformOrigin: "66px 1413px",
          translate: "0 -118px",
        }}
      />
      {/* cuando el sello se ha ido: «OJO» y el mando tachado */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 878 }}>
        <Pill at={fOjoV} size={42} border={GOLD_L} glow={GOLD}>
          👀 OJO: EN ESTE DIRECT…
        </Pill>
      </div>
      <div
        style={{
          position: "absolute",
          left: 90,
          width: 900,
          top: 975,
          height: 260,
          borderRadius: 30,
          ...card(NO_L),
          opacity: frame >= fCard ? 1 : 0,
          scale: String(popSpring(frame, fps, fCard)),
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 330,
            right: 20,
            top: 34,
            fontFamily: FONT_BODY,
            fontWeight: 900,
            fontSize: 40,
            color: "#fff",
            opacity: frame >= fNo ? 1 : 0.15,
          }}
        >
          🚫 NO HABRÁ
        </div>
        <div
          style={{
            position: "absolute",
            left: 330,
            right: 20,
            top: 96,
            fontFamily: FONT_HEAD,
            fontSize: 74,
            lineHeight: 1.02,
            color: NO_L,
            opacity: frame >= fJue ? 1 : 0.15,
            scale: String(frame >= fJue ? interpolate(frame, [fJue, fJue + 3, fJue + 8], [1, 1.08, 1], clamp) : 1),
            transformOrigin: "left center",
          }}
        >
          INFO DE JUEGOS
        </div>
      </div>
      <Stage3D left={95} top={985} width={330} height={240} fov={30} camera={[0, 0, 10]} fade={0} accent={PK} light={PK_L}>
        {frame >= fCard ? (
          <Hero3D at={fCard} spin={0} sway={0.4} float={0.05} turn={-0.6} scale={0.95}>
            <Gamepad3D at={fCard} accent={PK} press={[fCard + 6]} />
          </Hero3D>
        ) : null}
      </Stage3D>
      {/* tachado rojo sobre el mando en «no» */}
      {frame >= fNo ? (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
          {(() => {
            const p = interpolate(frame, [fNo, fNo + 7], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
            const cx = 258;
            const cy = 1105;
            const r = 104;
            const L = 2 * Math.PI * r;
            return (
              <g style={{ filter: `drop-shadow(0 0 10px ${NO})` }}>
                <circle cx={cx} cy={cy} r={r} fill="none" stroke={NO} strokeWidth={16} strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
                <line x1={cx - r * 0.7} y1={cy - r * 0.7} x2={cx - r * 0.7 + r * 1.4 * p} y2={cy - r * 0.7 + r * 1.4 * p} stroke={NO} strokeWidth={16} strokeLinecap="round" />
              </g>
            );
          })()}
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — misión gta-fx «Lo útil · Martes 22 → A las 15:00, en YouTube»; calendario «MARTES 22 DIC», reloj «15:00 ·
//    HORA DE ESPAÑA» (marcado) y dónde verlo: YouTube (logo real) y la web de Nintendo
// =====================================================================
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("util", q, startMs, n);
  const fUti = Math.max(0, w("util") - 2);
  const fMar = w("martes") - 2;
  const f22 = w("22") - 2;
  const f15 = w("15") - 2;
  const fHor = w("hora") - 2;
  const fYou = w("youtube") - 2;
  const fWeb = w("web") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const fxEnd = fxFrom + fxLen;
  const sh = useShake(f15 + 2, 8, 12);
  return (
    <AbsoluteFill
      style={{
        translate: `${sh.x}px ${sh.y}px`,
        scale: String(punch(frame, fps, f15 + 2, 0.03)),
      }}
    >
      <UhdPhoto dir={IMG} name="bosque" dur={dur} zoom={[1.15, 1.3]} par={[24, -24]} dim={0.6} tint={PK} />
      <AiImageNote top={192} />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
        <Pill at={fxEnd - 4} size={44} border={GOLD_L} glow={GOLD}>
          📌 LO ÚTIL
        </Pill>
      </div>
      {/* misión gta-fx traducida: «Lo útil · Martes 22» → «A las 15:00, en YouTube» */}
      <GtaFx name="vj18-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* calendario */}
      <div
        style={{
          position: "absolute",
          left: 110,
          top: 690,
          width: 400,
          height: 320,
          borderRadius: 28,
          overflow: "hidden",
          background: "#fff",
          border: `5px solid ${C.ink}`,
          boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${PK}99`,
          opacity: frame >= fMar ? 1 : 0,
          scale: String(popSpring(frame, fps, fMar)),
          rotate: "-3deg",
        }}
      >
        <div
          style={{
            height: 84,
            background: PK,
            color: "#fff",
            fontFamily: FONT_HEAD,
            fontSize: 52,
            lineHeight: "84px",
            textAlign: "center",
            letterSpacing: "0.06em",
          }}
        >
          DICIEMBRE
        </div>
        <div
          style={{
            fontFamily: FONT_HEAD,
            fontSize: 150,
            lineHeight: 1,
            marginTop: 8,
            textAlign: "center",
            color: C.ink,
            opacity: frame >= f22 ? 1 : 0.12,
            scale: String(frame >= f22 ? interpolate(frame, [f22, f22 + 3, f22 + 8], [1, 1.1, 1], clamp) : 1),
          }}
        >
          22
        </div>
        <div
          style={{
            fontFamily: FONT_BODY,
            fontWeight: 900,
            fontSize: 38,
            textAlign: "center",
            color: PK,
            letterSpacing: "0.12em",
          }}
        >
          MARTES
        </div>
      </div>
      {/* reloj: 15:00, hora de España */}
      <div
        style={{
          position: "absolute",
          left: 570,
          top: 690,
          width: 400,
          height: 320,
          borderRadius: 28,
          ...card(PK_L),
          opacity: frame >= f15 ? 1 : 0,
          scale: String(popSpring(frame, fps, f15)),
          rotate: "2deg",
        }}
      >
        <div style={{ textAlign: "center", marginTop: 26, fontSize: 64 }}>🕒</div>
        <div
          style={{
            fontFamily: FONT_HEAD,
            fontSize: 124,
            lineHeight: 1,
            textAlign: "center",
            color: "#fff",
            textShadow: `0 6px 0 ${C.ink}, 0 0 30px ${PK}`,
          }}
        >
          15:00
        </div>
        <div
          style={{
            marginTop: 12,
            fontFamily: FONT_BODY,
            fontWeight: 900,
            fontSize: 30,
            textAlign: "center",
            color: GOLD,
            opacity: frame >= fHor ? 1 : 0,
          }}
        >
          🇪🇸 HORA DE ESPAÑA
        </div>
      </div>
      <TargetMark at={fHor + 4} size={420} color={GOLD} light="#ffffff" style={{ left: 770 - 210, top: 850 - 210 }} />
      {/* dónde verlo */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1078 }}>
        <Pill at={fYou} size={44} border="#ffffff" glow={YT}>
          <BrandLogo slug="youtube" size={50} />
          YOUTUBE
          <span style={{ opacity: frame >= fWeb ? 1 : 0.12 }}>
            · 🌐 <span style={{ color: PK_L }}>WEB DE NINTENDO</span>
          </span>
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — «me ilusiona, pero en imagen real Zelda se arriesga mucho más que Mario»: una foto UHD en tarjeta 3D
//    (la «imagen real») que gira, «ME ILUSIONA» → «IMAGEN REAL» metálico y «SE ARRIESGA MUCHO MÁS QUE MARIO»
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("opinion", q, startMs, n);
  const fIlu = w("ilusiona") - 2;
  const fIma = w("imagen") - 2;
  const fRea = w("real") - 2;
  const fArr = w("arriesga") - 2;
  const fMas = w("mas") - 2;
  const fMario = w("mario") - 2;
  const shP = useShake(fRea + 2, 9, 12);
  return (
    <AbsoluteFill
      style={{
        translate: `${shP.x}px ${shP.y}px`,
        scale: String(punch(frame, fps, fRea + 2, 0.03)),
      }}
    >
      <AbsoluteFill style={{ filter: "blur(3px)", scale: "1.05" }}>
        <UhdPhoto dir={IMG} name="ruinas" dur={dur} zoom={[1.15, 1.28]} par={[0, 0]} dim={0.58} tint={PK} />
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
            background: PK,
            padding: "0 32px 4px 14px",
            borderRadius: 16,
            rotate: "2deg",
            boxShadow: `0 8px 0 ${C.ink}, 0 0 44px ${PK}`,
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
      {/* la «imagen real»: foto UHD en una tarjeta 3D que gira en «imagen» */}
      <Stage3D top={340} height={470} fov={30} camera={[0, 0, 10]} fade={0} accent={PK} light={PK_L}>
        <Hero3D at={-4} spin={0} sway={0.3} float={0.05} turn={-1.0} flips={[fIma + 2]} scale={0.95}>
          <PhotoCard3D dir={IMG} name="bosque" width={2.4} accent={PK} />
        </Hero3D>
        <Glow3D color={PK} size={6} position={[0, 0, -1.2]} opacity={0.4} />
      </Stage3D>
      <Shockwave at={fRea + 4} x={540} y={900} color={GOLD_L} max={420} width={18} />
      <Sparks at={fRea + 4} x={540} y={900} n={22} seed="vj18o" speed={20} colors={["#FFFFFF", GOLD_L, PK_L]} />
      {/* «me ilusiona» → «IMAGEN REAL» */}
      {frame < fRea ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 850 }}>
          <Pill at={fIlu} size={56} border={GOLD_L} glow={GOLD}>
            ✨ ¡ME ILUSIONA!
          </Pill>
        </div>
      ) : null}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 832,
          display: "flex",
          justifyContent: "center",
          opacity: frame >= fRea ? 1 : 0,
        }}
      >
        <Slam at={fRea} from={2.2} dur={6}>
          <MetalText text="IMAGEN REAL" size={128} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fRea + 6} glow={PK} />
        </Slam>
      </div>
      {/* «se arriesga mucho más que Mario» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000 }}>
        <Pill at={fArr} size={44} border={NO_L} glow={NO}>
          ⚠️ SE ARRIESGA
          <span style={{ color: NO_L, opacity: frame >= fMas ? 1 : 0.15 }}>MUCHO MÁS</span>
        </Pill>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1100 }}>
        <Pill at={fMario} size={42} border="#ffffff" glow={NRED}>
          🍄 QUE <span style={{ color: PK_L }}>MARIO</span>
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — «¿Vas a ver el Direct de Zelda? Te leo en comentarios» (el reino de fantasía), logo de Nintendo en 3D, toque
//    en SÍ y en NO
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("cierre", q, startMs, n);
  const fZel = w("zelda") - 4;
  const fTe = w("leo") - 6;
  const fCom = w("comentarios");
  const tapA = fZel + 8; // toca el SÍ
  const tapB = tapA + 12; // y el NO: no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fZel - 2, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fZel - 2, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  const line2 = Math.max(2, fZel);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="reino" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.6} tint={PK} />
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
          ¿Vas a ver el Direct
        </MaskLine>
        <MaskLine
          delay={line2}
          size={84}
          color={PK_L}
          shadow={C.ink}
          style={{
            paddingTop: 22,
            marginTop: -22,
            opacity: frame > line2 ? 1 : 0,
          }}
        >
          de Zelda?
        </MaskLine>
      </div>
      {/* el logo real de Nintendo en 3D */}
      <div
        style={{
          position: "absolute",
          left: 150,
          top: 440,
          width: 780,
          height: 440,
          background: "radial-gradient(closest-side, rgba(20,6,13,0.78), rgba(20,6,13,0))",
        }}
      />
      <Stage3D top={450} height={420} fov={30} camera={[0, 0, 10]} fade={0} accent={NRED} light={PK_L}>
        <Hero3D at={-4} spin={0} sway={0.35} float={0.05} turn={-1.2}>
          <Logo3D slug="nintendoswitch" size={3.4} depth={0.32} material="plastic" color={NRED} />
        </Hero3D>
        <Glow3D color={PK} size={7} position={[0, 0, -1.2]} opacity={0.45} />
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
      {frame >= fZel - 2 && frame < tapB + 16 ? (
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
              background: PK,
              padding: "0 30px 4px",
              borderRadius: 16,
              rotate: "-2deg",
              boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${PK}`,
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
        Fuentes: anuncio oficial de Nintendo (18 dic. 2026); Gematsu, GameSpot y VGC
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <UhdPhoto dir={IMG} name="reino" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.4} tint={PK} />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 260px 60px rgba(255,46,136,0.28)" }} />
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
        <MetalText text="ZELDA" size={230} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={-100} glow={PK} />
      </div>
      <div
        style={{
          marginTop: -6,
          fontFamily: FONT_HEAD,
          fontSize: 64,
          letterSpacing: "0.04em",
          color: "#FFFFFF",
          textShadow: `0 5px 0 ${C.ink}, 0 0 34px ${PK}`,
        }}
      >
        LA PELÍCULA TIENE DIRECT
      </div>
    </div>
    <div
      style={{
        position: "absolute",
        left: 100,
        top: 700,
        width: 880,
        height: 460,
        background: "radial-gradient(closest-side, rgba(20,6,13,0.82), rgba(20,6,13,0))",
      }}
    />
    <Stage3D left={40} top={710} width={1000} height={430} fov={30} camera={[0, 0.2, 10]} fade={0} accent={NRED} light={PK_L}>
      <Hero3D at={-60} spin={0} float={0} rotation={[0.05, -0.3, 0]}>
        <Logo3D slug="nintendoswitch" size={3.7} depth={0.32} material="plastic" color={NRED} />
      </Hero3D>
      <Glow3D color={PK} size={8} position={[0, 0, -1.4]} opacity={0.5} />
    </Stage3D>
    {/* el nombre se escribe: los paquetes de logos no traen el logotipo de Nintendo */}
    <div
      style={{
        position: "absolute",
        left: 118,
        top: 786,
        fontFamily: FONT_HEAD,
        fontSize: 58,
        lineHeight: 1.1,
        color: NRED,
        background: "#fff",
        padding: "6px 22px 2px",
        borderRadius: 14,
        rotate: "-7deg",
        border: `5px solid ${C.ink}`,
        boxShadow: `0 8px 0 ${C.ink}`,
        whiteSpace: "nowrap",
      }}
    >
      NINTENDO
    </div>
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1170,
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
          background: PK,
          padding: "0 40px 6px",
          borderRadius: 24,
          rotate: "-3deg",
          border: `6px solid ${C.ink}`,
          boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${PK}aa`,
          whiteSpace: "nowrap",
        }}
      >
        MARTES 22
      </div>
      <div
        style={{
          fontFamily: FONT_HEAD,
          fontSize: 60,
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
        15:00 🇪🇸 · EN YOUTUBE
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
      VIDEOJUEGOS · EN MENOS DE 1 MINUTO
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
    Enter: irisIn,
    overlap: TEAR,
    sfx: null,
  },
  {
    key: "dato",
    firstSeg: "dato",
    C: Dato,
    Enter: irisBack,
    overlap: TEAR,
    sfx: null,
  },
  {
    key: "util",
    firstSeg: "util",
    C: Util,
    Enter: irisIn,
    overlap: TEAR,
    sfx: null,
  },
  {
    key: "opinion",
    firstSeg: "opinion",
    C: Opinion,
    Enter: irisBack,
    overlap: TEAR,
    sfx: null,
  },
  {
    key: "cierre",
    firstSeg: "cierre",
    C: Cierre,
    Enter: irisIn,
    overlap: TEAR,
    sfx: null,
  },
];

const CUT_SFX: Record<string, string> = {
  lema: TRANS_SFX.iris,
  dato: TRANS_SFX.iris,
  util: TRANS_SFX.iris,
  opinion: TRANS_SFX.iris,
  cierre: TRANS_SFX.iris,
};

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const cTap = at("cierre", "zelda") + 4; // = tapA de la escena (fZel + 8, con fZel = zelda - 4)
  const dOjo = Math.max(sceneF("dato") + 74, at("dato", "ojo") - 2);
  return (
    <>
      {/* gancho: diafragma + golpe, «UN DIRECT DE LA PELÍCULA», «ZELDA», «¡EL MARTES!», «SU MUNDO EN IMAGEN REAL» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.iris} volume={0.42} />
      <Sfx at={at("hook", "direct") - 2} src="pop" volume={0.28} />
      <Sfx at={at("hook", "pelicula") - 2} src="blip" volume={0.26} />
      <Sfx at={at("hook", "zelda") - 8} src="riser" volume={0.2} />
      <Sfx at={at("hook", "zelda")} src="impact" volume={0.44} />
      <Sfx at={at("hook", "martes") - 2} src="stamp" volume={0.34} />
      <Sfx at={at("hook", "mundo") - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("hook", "real") - 2} src="blip" volume={0.26} />
      {/* corte «iris» (obturador) en cada cambio de escena */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("dato") + 12} src="stamp" volume={0.4} />
      <Sfx at={at("dato", "pelicula") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("dato", "2027")} src="impact" volume={0.4} />
      <Sfx at={dOjo} src="pop" volume={0.3} />
      <Sfx at={at("dato", "no") - 2} src="stamp" volume={0.36} />
      <Sfx at={at("dato", "juegos") - 2} src="blip" volume={0.28} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "martes") - 2} src="pop" volume={0.3} />
      <Sfx at={at("util", "22") - 2} src="blip" volume={0.26} />
      <Sfx at={at("util", "15") - 2} src="impact" volume={0.36} />
      <Sfx at={at("util", "hora") + 2} src="blip" volume={0.26} />
      <Sfx at={at("util", "youtube") - 2} src="pop" volume={0.3} />
      <Sfx at={at("util", "web") - 2} src="pop" volume={0.26} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "ilusiona") - 2} src="pop" volume={0.26} />
      <Sfx at={at("opinion", "imagen") - 2} src="whoosh" volume={0.3} />
      <Sfx at={at("opinion", "real") - 2} src="impact" volume={0.38} />
      <Sfx at={at("opinion", "arriesga") - 2} src="pop" volume={0.28} />
      <Sfx at={at("opinion", "mario") - 2} src="pop" volume={0.28} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 12} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "leo") - 6} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
