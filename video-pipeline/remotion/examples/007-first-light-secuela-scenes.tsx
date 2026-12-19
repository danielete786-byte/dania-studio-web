/**
 * HISTORIA: «007 First Light tendrá secuela: IO Interactive confirma que James Bond volverá en un nuevo juego»
 * (videojuegos · 19 dic 2026; el comunicado es del 18 dic.: en las últimas 24 h no hubo nada más importante y confirmado).
 * - Comunicado oficial de IO Interactive (18 dic. 2026), recogido por VGC, Gematsu, GamesRadar, Nintendo Life y Game
 *   Developer: IO Interactive, junto con Amazon MGM Studios, confirma que la secuela de 007 First Light está en
 *   desarrollo (la desarrolla y la edita IOI). El primero salió el 27 de mayo de 2026 en PS5, Xbox Series X|S y PC, es el
 *   juego que más rápido se ha vendido en la historia de IOI y ha superado los 5 millones de copias (a 15 dic. 2026).
 *   La secuela no tiene fecha, título ni plataformas. La versión de Switch 2 sale el 18 de marzo de 2027 (IOI, 14 oct.).
 * - Detalle útil: el primero ya está en PS5, Xbox y PC, y llega a Switch 2 el 18 de marzo.
 * - Opinión del canal, dicha como opinión: «que se tomen su tiempo; prefiero un Bond pulido a uno con prisas».
 *
 * Estilo v2 tematizado (cine y espías: cortes «iris» de diafragma, en el rosa del canal de videojuegos) y «publicación
 * útil»: fotos UHD generadas con IA en local (./img.sh: casino de época, deportivo plateado en un callejón mojado, mesa
 * de gadgets de espía y ciudad de noche desde una azotea; parallax 2.5D, photo.tsx); modelos 3D (models3d.tsx): la
 * claqueta 3D («toma 2»: tendrá secuela; gancho, cierre y miniatura), el trofeo 3D («más de 5 millones de copias») y un
 * mando 3D genérico («llega a Switch 2»); logos reales de PlayStation, Xbox y Nintendo Switch; reloj de arena («que se
 * tomen su tiempo»), calendario «18 MARZO 2027», tarjeta «MI OPINIÓN», toque en SÍ y en NO y dos efectos gta-fx en
 * español (sello «James Bond · CONFIRMADO · Fuente: IO Interactive · Comunicado · 18 dic. 2026 · 007 First Light tendrá
 * secuela», variante 1, y misión «Lo útil · 007 First Light → Llega a Switch 2 el 18 de marzo.», variante 1).
 * Ojo: renderizar los efectos con --variables '{"variant": "1", "bg": "none"}' (la variante 0 es la plantilla en inglés).
 * Sin garras ni arañazos (no es una noticia de acción ni de monstruos).
 * Logos reales: node src/tools/logos.mjs playstation xbox nintendoswitch (IO Interactive no está en los paquetes de
 * logos: se escribe el nombre «IO INTERACTIVE»). Sin imágenes oficiales: el servidor de imágenes de IOI no es accesible.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Clapper3D, Gamepad3D, Glow3D, Hero3D, Stage3D, Trophy3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, makeEnter, TargetMark, TRANS_SFX } from "./transitions";

const IMG = "2026-12-19-videojuegos"; // fotos de ./img.sh stories/2026-12-19-videojuegos (prompts en script.json → "imagenes")

const DATE = "19 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="VIDEOJUEGOS" date={DATE} />;
const PK = "#FF2E88"; // rosa del canal de videojuegos
const PK_L = "#FF8FC2";
const GOLD = "#FFD23F";
const GOLD_L = "#FFE99A";
const NRED = "#E60012"; // rojo Nintendo
const YES = "#2ECC71";
const YES_L = "#9BE7A9";
const NO = "#FF4D4D";
const NO_L = "#FF9C9C";
const GOLD_GRAD = `linear-gradient(180deg, #FFF6C9, ${GOLD})`;
const BG = "#14060d";

// transiciones del tema: «iris» (cine y espías), en rosa; alterna el sentido en cada corte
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
  background: "linear-gradient(180deg, rgba(44,12,30,0.95), rgba(20,6,13,0.95))",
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

// reloj de arena (la opinión: «que se tomen su tiempo»); p = arena caída (0-1)
const Hourglass: React.FC<{ p: number; w: number }> = ({ p, w }) => {
  const ys = 34 + 92 * p; // superficie de la arena de arriba
  const half = Math.max(0, 54 - (ys - 34) * 0.5);
  const pile = 62 * p;
  return (
    <svg width={w} height={w * 1.4} viewBox="0 0 200 280" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="vj19sand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={GOLD_L} />
          <stop offset="1" stopColor={GOLD} />
        </linearGradient>
      </defs>
      <path d="M40 22 L160 22 Q160 92 108 140 Q160 188 160 258 L40 258 Q40 188 92 140 Q40 92 40 22 Z" fill="rgba(255,255,255,0.1)" />
      {p < 0.99 ? <polygon points={`${100 - half},${ys} ${100 + half},${ys} 104,136 96,136`} fill="url(#vj19sand)" /> : null}
      {p > 0.01 && p < 0.98 ? <rect x="98" y="136" width="4" height={252 - pile - 136} fill={GOLD_L} /> : null}
      {p > 0.02 ? <path d={`M${100 - pile * 0.95} 252 Q100 ${252 - pile * 1.25} ${100 + pile * 0.95} 252 Z`} fill="url(#vj19sand)" /> : null}
      <path d="M40 22 L160 22 Q160 92 108 140 Q160 188 160 258 L40 258 Q40 188 92 140 Q40 92 40 22 Z" fill="none" stroke="#fff" strokeWidth="7" />
      <rect x="22" y="6" width="156" height="20" rx="9" fill={PK} stroke={C.ink} strokeWidth="4" />
      <rect x="22" y="254" width="156" height="20" rx="9" fill={PK} stroke={C.ink} strokeWidth="4" />
    </svg>
  );
};

// =====================================================================
// 1. GANCHO — se abre con el iris rosa sobre el casino: «007» metálico cae desde el primer fotograma con onda, chispas y
//    destello; «FIRST LIGHT»; la claqueta 3D da el golpe en «secuela» («¡TENDRÁ SECUELA!»); «IO INTERACTIVE LO CONFIRMA» y
//    «JAMES BOND VUELVE · NUEVO JUEGO»
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const fFir = Math.max(4, w("first") - 2);
  const fSec = w("secuela") - 2;
  const fIo = w("io") - 2;
  const fCon = w("confirma") - 2;
  const fJam = w("james") - 2;
  const fVol = w("volvera") - 2;
  const fJue = w("juego") - 2;
  const fClap = Math.max(fFir + 4, fSec - 12);
  const shA = useShake(fSec + 2, 10, 14);
  const z = punch(frame, fps, 3, 0.04) * punch(frame, fps, fSec + 2, 0.045) * punch(frame, fps, fJue + 2, 0.02);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x}px ${shA.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="casino" dur={dur} zoom={[1.08, 1.24]} par={[-30, 28]} dim={0.5} tint={PK} />
          <Glint at={fSec + 2} color={GOLD_L} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* quién: IO Interactive (no está en los paquetes de logos: se escribe el nombre), comunicado oficial */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
          <Pill at={2} size={40} border="#ffffff" glow={PK}>
            📣 IO INTERACTIVE · <span style={{ color: PK_L }}>COMUNICADO OFICIAL</span>
          </Pill>
        </div>
        {/* «007» cae desde el primer fotograma */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 316,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div style={{ position: "relative" }}>
            <Starburst at={3} r={330} color={GOLD_L} />
            <Slam at={0} from={2.2} dur={6}>
              <MetalText text="007" size={270} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={8} glow={PK} />
            </Slam>
          </div>
        </div>
        <Shockwave at={3} x={540} y={470} color={PK_L} max={460} width={18} />
        <WhiteFlash at={3} peak={0.2} />
        <Sparks at={3} x={540} y={470} n={26} seed="vj19s" speed={22} colors={["#FFFFFF", PK_L, GOLD_L]} />
        {/* «First Light» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 622, textAlign: "center" }}>
          <MaskLine delay={fFir} size={92} color={PK_L} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22 }}>
            FIRST LIGHT
          </MaskLine>
        </div>
        {/* la claqueta 3D («toma 2»): golpea en «secuela» */}
        <div
          style={{
            position: "absolute",
            left: 50,
            top: 750,
            width: 560,
            height: 320,
            background: "radial-gradient(closest-side, rgba(20,6,13,0.72), rgba(20,6,13,0))",
            opacity: frame >= fClap ? 1 : 0,
          }}
        />
        <Stage3D left={40} top={736} width={580} height={340} fov={30} camera={[0, 0.3, 10]} fade={0} accent={PK} light={PK_L}>
          {frame >= fClap ? (
            <Hero3D at={fClap} spin={0} sway={0.3} float={0.05} turn={-0.9} scale={1.25}>
              <Clapper3D at={fClap} clap={fSec + 2} accent={PK} />
            </Hero3D>
          ) : null}
          <Glow3D color={PK} size={6} position={[0, 0, -1.4]} opacity={frame >= fClap ? 0.42 : 0} />
        </Stage3D>
        <div style={{ position: "absolute", left: 520, top: 858, opacity: frame >= fSec ? 1 : 0 }}>
          <Sticker at={fSec} text="¡TENDRÁ SECUELA!" rotate={-6} size={50} />
        </div>
        <Shockwave at={fSec + 2} x={330} y={900} color={GOLD_L} max={360} width={16} />
        <Sparks at={fSec + 2} x={330} y={900} n={20} seed="vj19c" speed={20} colors={["#FFFFFF", GOLD_L, PK_L]} />
        {/* «IO Interactive confirma» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1082 }}>
          <Pill at={fIo} size={42} border="#ffffff" glow={PK}>
            ✅ IO INTERACTIVE
            <span style={{ color: PK_L, opacity: frame >= fCon ? 1 : 0.15 }}>LO CONFIRMA</span>
          </Pill>
        </div>
        {/* «que James Bond volverá en un nuevo juego» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1172 }}>
          <Pill at={fJam} size={38} border={GOLD_L} glow={GOLD}>
            🕵️ JAMES BOND
            <span style={{ color: GOLD, opacity: frame >= fVol ? 1 : 0.15 }}>VUELVE</span>
            <span style={{ opacity: frame >= fJue ? 1 : 0.15 }}>· NUEVO JUEGO</span>
          </Pill>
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
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro rosa sobre la mesa de gadgets desenfocada)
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
        <UhdPhoto dir={IMG} name="gadgets" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={PK} />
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
          <circle cx="280" cy="280" r={R + 24} fill="#1a0812" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#3a1226" strokeWidth="34" />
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
// 3. EL DATO — sello gta-fx «James Bond · CONFIRMADO · Fuente: IO Interactive · Comunicado · 18 dic. 2026»; el trofeo 3D y
//    «+5 MILLONES» metálico («de copias»); y la tarjeta «LA SECUELA, POR AHORA: SIN FECHA · NI PLATAFORMAS»
// =====================================================================
const Dato: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("dato", q, startMs, n);
  const fPri = Math.max(2, w("primero") - 2);
  const fSup = w("supera") - 2;
  const f5 = w("5") - 2;
  const fCop = w("copias") - 2;
  const fPer = w("pero") - 2;
  const fSec = w("secuela") - 2;
  const fFec = w("fecha") - 2;
  const fPla = w("plataformas") - 2;
  // el sello gta-fx entero (entra, se lee y se funde solo en ~76 fotogramas) en la mitad de abajo
  const stampFrom = 0;
  const stampLen = 76;
  const fCard = Math.max(stampFrom + stampLen + 2, fPer); // la tarjeta de la secuela, cuando el sello ya se ha ido
  const fTro = Math.max(fPri + 2, fSup - 4);
  const sh = useShake(f5 + 2, 9, 12);
  const sh2 = useShake(fPla + 2, 7, 10);
  return (
    <AbsoluteFill
      style={{
        translate: `${sh.x + sh2.x}px ${sh.y + sh2.y}px`,
        scale: String(punch(frame, fps, f5 + 2, 0.03) * punch(frame, fps, fPla + 2, 0.02)),
      }}
    >
      <UhdPhoto dir={IMG} name="coche" dur={dur} zoom={[1.12, 1.26]} par={[-24, 24]} dim={0.55} tint={PK} />
      <AiImageNote top={192} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
        <Pill at={fPri} size={42}>
          🎮 EL PRIMERO: <span style={{ color: PK_L }}>007 FIRST LIGHT</span>
        </Pill>
      </div>
      {/* el trofeo 3D: entra en «supera» */}
      <div
        style={{
          position: "absolute",
          left: 240,
          top: 310,
          width: 600,
          height: 300,
          background: "radial-gradient(closest-side, rgba(20,6,13,0.7), rgba(20,6,13,0))",
        }}
      />
      <Stage3D top={300} height={300} fov={30} camera={[0, 0.2, 10]} fade={0} accent={GOLD} light={PK_L}>
        {frame >= fTro ? (
          <Hero3D at={fTro} spin={0} sway={0.35} float={0.05} turn={-1.0} scale={1.0} flips={[f5 + 2]}>
            <Trophy3D at={fTro} accent={PK} />
          </Hero3D>
        ) : null}
        <Glow3D color={GOLD} size={5} position={[0, 0, -1.4]} opacity={frame >= fTro ? 0.4 : 0} />
      </Stage3D>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 590,
          display: "flex",
          justifyContent: "center",
          opacity: frame >= f5 ? 1 : 0,
        }}
      >
        <div style={{ position: "relative" }}>
          <Starburst at={f5 + 2} r={240} color={GOLD_L} />
          <Slam at={f5} from={2.2} dur={6}>
            <MetalText text="+5 MILLONES" size={112} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={f5 + 6} glow={PK} />
          </Slam>
        </div>
      </div>
      <Shockwave at={f5 + 2} x={540} y={650} color={GOLD_L} max={380} width={16} />
      <Sparks at={f5 + 2} x={540} y={650} n={20} seed="vj19d" speed={20} colors={["#FFFFFF", GOLD_L, PK_L]} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 726 }}>
        <Pill at={fCop} size={34} border={GOLD_L} glow={GOLD}>
          📀 DE COPIAS VENDIDAS <span style={{ color: GOLD, fontSize: 26 }}>(A 15 DIC.)</span>
        </Pill>
      </div>
      {/* sello gta-fx traducido: «James Bond · CONFIRMADO · Fuente: IO Interactive · Comunicado · 18 dic. 2026» */}
      <GtaFx
        name="vj19-sello"
        from={stampFrom}
        durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))}
        style={{
          scale: "0.7",
          transformOrigin: "66px 1413px",
          translate: "0 -118px",
        }}
      />
      {/* cuando el sello se ha ido: «pero la secuela aún no tiene fecha ni plataformas» */}
      <div
        style={{
          position: "absolute",
          left: 90,
          width: 900,
          top: 900,
          height: 300,
          borderRadius: 30,
          ...card(PK_L),
          opacity: frame >= fCard ? 1 : 0,
          scale: String(popSpring(frame, fps, fCard)),
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 26,
            textAlign: "center",
            whiteSpace: "nowrap",
            fontFamily: FONT_BODY,
            fontWeight: 900,
            fontSize: 40,
            color: "#fff",
            opacity: frame >= fSec ? 1 : 0.15,
          }}
        >
          🎬 LA SECUELA, POR AHORA:
        </div>
        {[
          { t: "❓ SIN FECHA", at: fFec, top: 96 },
          { t: "🎮 NI PLATAFORMAS", at: fPla, top: 186 },
        ].map((r) => (
          <div
            key={r.t}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: r.top,
              textAlign: "center",
              whiteSpace: "nowrap",
              fontFamily: FONT_HEAD,
              fontSize: 72,
              lineHeight: 1.0,
              color: PK_L,
              textShadow: `0 5px 0 ${C.ink}`,
              opacity: frame >= r.at ? 1 : 0.15,
              scale: String(frame >= r.at ? interpolate(frame, [r.at, r.at + 3, r.at + 8], [1, 1.08, 1], clamp) : 1),
            }}
          >
            {r.t}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — misión gta-fx «Lo útil · 007 First Light → Llega a Switch 2 el 18 de marzo.»; «YA DISPONIBLE» con los
//    logos reales de PlayStation y Xbox y «PC» (se encienden al nombrarlos); el calendario «18 MARZO 2027» con el logo
//    real de Nintendo Switch (marcado) y el mando 3D que pulsa en «18» y «marzo»
// =====================================================================
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("util", q, startMs, n);
  const fUti = Math.max(0, w("util") - 2);
  const fEst = w("esta") - 2;
  const fPs = w("ps5") - 2;
  const fXb = w("xbox") - 2;
  const fPc = w("pc") - 2;
  const fSw = w("switch") - 2;
  const f18 = w("18") - 2;
  const fMar = w("marzo") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const fxEnd = fxFrom + fxLen;
  const fPad = Math.max(fxFrom + 100, fSw); // el mando 3D, cuando la misión ya se ha recogido arriba a la izquierda
  const sh = useShake(f18 + 2, 8, 12);
  return (
    <AbsoluteFill
      style={{
        translate: `${sh.x}px ${sh.y}px`,
        scale: String(punch(frame, fps, f18 + 2, 0.03)),
      }}
    >
      <UhdPhoto dir={IMG} name="ciudad" dur={dur} zoom={[1.15, 1.3]} par={[24, -24]} dim={0.6} tint={PK} />
      <AiImageNote top={192} />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
        <Pill at={fxEnd - 4} size={44} border={GOLD_L} glow={GOLD}>
          📌 LO ÚTIL
        </Pill>
      </div>
      {/* misión gta-fx traducida: «Lo útil · 007 First Light» → «Llega a Switch 2 el 18 de marzo.» */}
      <GtaFx name="vj19-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* el mando 3D: entra en «Switch 2» y pulsa en «18» y «marzo» */}
      <div
        style={{
          position: "absolute",
          left: 240,
          top: 490,
          width: 600,
          height: 260,
          background: "radial-gradient(closest-side, rgba(20,6,13,0.7), rgba(20,6,13,0))",
          opacity: frame >= fPad ? 1 : 0,
        }}
      />
      <Stage3D top={480} height={280} fov={30} camera={[0, 0, 10]} fade={0} accent={PK} light={PK_L}>
        {frame >= fPad ? (
          <Hero3D at={fPad} spin={0} sway={0.4} float={0.05} turn={-0.7} scale={1.35}>
            <Gamepad3D at={fPad} accent={PK} press={[f18, fMar]} />
          </Hero3D>
        ) : null}
        <Glow3D color={PK} size={6} position={[0, 0, -1.4]} opacity={frame >= fPad ? 0.4 : 0} />
      </Stage3D>
      {/* ya disponible: PS5, Xbox y PC */}
      <div
        style={{
          position: "absolute",
          left: 90,
          top: 770,
          width: 420,
          height: 320,
          borderRadius: 28,
          overflow: "hidden",
          ...card(PK_L),
          opacity: frame >= fEst ? 1 : 0,
          scale: String(popSpring(frame, fps, fEst)),
          rotate: "-2deg",
        }}
      >
        <div
          style={{
            height: 78,
            background: PK,
            color: "#fff",
            fontFamily: FONT_HEAD,
            fontSize: 46,
            lineHeight: "78px",
            textAlign: "center",
            letterSpacing: "0.04em",
          }}
        >
          YA DISPONIBLE
        </div>
        {[
          { k: "ps", label: "PS5", at: fPs, logo: "playstation" },
          { k: "xb", label: "XBOX", at: fXb, logo: "xbox" },
          { k: "pc", label: "PC", at: fPc, logo: "" },
        ].map((r, i) => (
          <div
            key={r.k}
            style={{
              position: "absolute",
              left: 40,
              right: 30,
              top: 96 + i * 72,
              height: 64,
              display: "flex",
              alignItems: "center",
              gap: 20,
              fontFamily: FONT_HEAD,
              fontSize: 56,
              color: "#fff",
              textShadow: `0 4px 0 ${C.ink}`,
              opacity: frame >= r.at ? 1 : 0.15,
              scale: String(frame >= r.at ? interpolate(frame, [r.at, r.at + 3, r.at + 8], [1, 1.1, 1], clamp) : 1),
              transformOrigin: "left center",
            }}
          >
            <div style={{ width: 64, display: "flex", justifyContent: "center", fontSize: 48 }}>{r.logo ? <BrandLogo slug={r.logo} size={56} /> : "🖥️"}</div>
            {r.label}
            <span style={{ marginLeft: "auto", fontSize: 44, color: YES_L }}>{frame >= r.at ? "✓" : ""}</span>
          </div>
        ))}
      </div>
      {/* Switch 2: 18 de marzo de 2027 */}
      <div
        style={{
          position: "absolute",
          left: 570,
          top: 770,
          width: 420,
          height: 320,
          borderRadius: 28,
          overflow: "hidden",
          background: "#fff",
          border: `5px solid ${C.ink}`,
          boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${NRED}99`,
          opacity: frame >= fSw ? 1 : 0,
          scale: String(popSpring(frame, fps, fSw)),
          rotate: "2deg",
        }}
      >
        <div
          style={{
            height: 78,
            background: NRED,
            color: "#fff",
            fontFamily: FONT_HEAD,
            fontSize: 46,
            lineHeight: "78px",
            textAlign: "center",
            letterSpacing: "0.06em",
          }}
        >
          MARZO 2027
        </div>
        <div
          style={{
            fontFamily: FONT_HEAD,
            fontSize: 140,
            lineHeight: 1,
            marginTop: 10,
            textAlign: "center",
            color: C.ink,
            opacity: frame >= f18 ? 1 : 0.12,
            scale: String(frame >= f18 ? interpolate(frame, [f18, f18 + 3, f18 + 8], [1, 1.1, 1], clamp) : 1),
          }}
        >
          18
        </div>
        <div
          style={{
            marginTop: 6,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            fontFamily: FONT_BODY,
            fontWeight: 900,
            fontSize: 40,
            color: NRED,
            letterSpacing: "0.06em",
          }}
        >
          <BrandLogo slug="nintendoswitch" size={50} color={NRED} />
          SWITCH 2
        </div>
      </div>
      <TargetMark at={fMar + 2} size={400} color={GOLD} light="#ffffff" style={{ left: 780 - 200, top: 930 - 200 }} />
      <Sparks at={f18 + 2} x={780} y={930} n={18} seed="vj19u" speed={18} colors={["#FFFFFF", GOLD_L, PK_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — «que se tomen su tiempo; prefiero un Bond pulido a uno con prisas»: reloj de arena, «UN BOND» y
//    «PULIDO» metálico; «NO UNO CON PRISAS» tachado
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("opinion", q, startMs, n);
  const fTom = w("tomen") - 2;
  const fBon = w("bond") - 2;
  const fPul = w("pulido") - 2;
  const fPri = w("prisas") - 2;
  const shP = useShake(fPul + 2, 9, 12);
  const sand = frame < fTom + 10 ? 0 : lerp(frame, fTom + 10, dur, 0, 0.85, Easing.bezier(0.3, 0.1, 0.4, 1));
  const strike = interpolate(frame, [fPri + 2, fPri + 8], [0, 1], { ...clamp, easing: EASE_MOVE });
  return (
    <AbsoluteFill
      style={{
        translate: `${shP.x}px ${shP.y}px`,
        scale: String(punch(frame, fps, fPul + 2, 0.03)),
      }}
    >
      <AbsoluteFill style={{ filter: "blur(3px)", scale: "1.05" }}>
        <UhdPhoto dir={IMG} name="gadgets" dur={dur} zoom={[1.15, 1.28]} par={[0, 0]} dim={0.58} tint={PK} />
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
      {/* el reloj de arena: «que se tomen su tiempo» */}
      <div
        style={{
          position: "absolute",
          left: 240,
          top: 360,
          width: 600,
          height: 340,
          background: "radial-gradient(closest-side, rgba(20,6,13,0.72), rgba(20,6,13,0))",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 540 - 105,
          top: 366,
          scale: String(popSpring(frame, fps, 2)),
          rotate: `${interpolate(frame, [fTom, fTom + 10], [0, 180], { ...clamp, easing: EASE_MOVE }) + 180}deg`,
        }}
      >
        <Hourglass p={sand} w={210} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 700 }}>
        <Pill at={fTom} size={44} border={GOLD_L} glow={GOLD}>
          ⏳ QUE SE TOMEN <span style={{ color: GOLD }}>SU TIEMPO</span>
        </Pill>
      </div>
      {/* «prefiero un Bond pulido» */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 800,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 26,
          opacity: frame >= fBon ? 1 : 0,
        }}
      >
        <div
          style={{
            fontFamily: FONT_HEAD,
            fontSize: 84,
            color: "#fff",
            textShadow: `0 6px 0 ${C.ink}, 0 0 30px ${PK}`,
            scale: String(popSpring(frame, fps, fBon)),
          }}
        >
          ✅ UN BOND
        </div>
        <div style={{ position: "relative", opacity: frame >= fPul ? 1 : 0 }}>
          <Starburst at={fPul + 2} r={200} color={GOLD_L} />
          <Slam at={fPul} from={2.2} dur={6}>
            <MetalText text="PULIDO" size={124} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fPul + 6} glow={PK} />
          </Slam>
        </div>
      </div>
      <Shockwave at={fPul + 2} x={700} y={870} color={GOLD_L} max={360} width={16} />
      <Sparks at={fPul + 2} x={700} y={870} n={20} seed="vj19o" speed={20} colors={["#FFFFFF", GOLD_L, PK_L]} />
      {/* «a uno con prisas», tachado */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1010 }}>
        <Pill at={fPri} size={46} border={NO_L} glow={NO}>
          <span style={{ position: "relative" }}>
            ❌ UNO <span style={{ color: NO_L }}>CON PRISAS</span>
            <span
              style={{
                position: "absolute",
                left: 64,
                top: "52%",
                height: 7,
                width: `${strike * 76}%`,
                background: NO,
                borderRadius: 4,
                rotate: "-4deg",
              }}
            />
          </span>
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — «¿Te pillarías la secuela el primer día? Te leo en comentarios» (el casino), la claqueta 3D vuelve a dar el
//    golpe en «secuela», toque en SÍ y en NO
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("cierre", q, startMs, n);
  const fSec = w("secuela") - 4;
  const fPri = w("primer") - 6;
  const fDia = w("dia") - 4;
  const fTe = w("leo") - 6;
  const fCom = w("comentarios");
  const tapA = fDia + 8; // toca el SÍ
  const tapB = tapA + 12; // y el NO: no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fDia - 2, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fDia - 2, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  const line2 = Math.max(2, fPri);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="casino" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.6} tint={PK} />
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
          ¿Te pillarías la secuela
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
          el primer día?
        </MaskLine>
      </div>
      {/* la claqueta 3D: vuelve a dar el golpe en «secuela» */}
      <div
        style={{
          position: "absolute",
          left: 190,
          top: 450,
          width: 700,
          height: 420,
          background: "radial-gradient(closest-side, rgba(20,6,13,0.78), rgba(20,6,13,0))",
        }}
      />
      <Stage3D top={450} height={420} fov={30} camera={[0, 0.3, 10]} fade={0} accent={PK} light={PK_L}>
        <Hero3D at={-4} spin={0} sway={0.35} float={0.05} turn={-1.0} scale={1.1}>
          <Clapper3D at={-4} clap={fSec + 2} accent={PK} />
        </Hero3D>
        <Glow3D color={PK} size={7} position={[0, 0, -1.2]} opacity={0.45} />
      </Stage3D>
      <Shockwave at={fSec + 2} x={540} y={660} color={PK_L} max={340} width={16} />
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
      {frame >= fDia - 2 && frame < tapB + 16 ? (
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
        Fuentes: IO Interactive (comunicado, 18 dic. 2026); VGC, Gematsu, GamesRadar y Nintendo Life
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <UhdPhoto dir={IMG} name="coche" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.42} tint={PK} />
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
      <div
        style={{
          marginTop: 18,
          fontFamily: FONT_HEAD,
          fontSize: 62,
          letterSpacing: "0.04em",
          color: "#FFFFFF",
          textShadow: `0 5px 0 ${C.ink}, 0 0 34px ${PK}`,
        }}
      >
        IO INTERACTIVE CONFIRMA
      </div>
      <div style={{ marginTop: -6 }}>
        <MetalText text="007" size={250} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={-100} glow={PK} />
      </div>
      <div
        style={{
          marginTop: -10,
          fontFamily: FONT_HEAD,
          fontSize: 92,
          letterSpacing: "0.04em",
          color: PK_L,
          textShadow: `0 6px 0 ${C.ink}, 0 0 34px ${PK}`,
        }}
      >
        FIRST LIGHT
      </div>
    </div>
    <div
      style={{
        position: "absolute",
        left: 100,
        top: 800,
        width: 880,
        height: 380,
        background: "radial-gradient(closest-side, rgba(20,6,13,0.82), rgba(20,6,13,0))",
      }}
    />
    <Stage3D left={40} top={800} width={1000} height={380} fov={30} camera={[0, 0.3, 10]} fade={0} accent={PK} light={PK_L}>
      <Hero3D at={-60} spin={0} float={0} position={[-1.9, 0, 0]} rotation={[0.05, 0.35, 0]}>
        <Clapper3D at={-60} clap={-40} accent={PK} />
      </Hero3D>
      <Hero3D at={-60} spin={0} float={0} position={[2.1, -0.1, 0.2]} rotation={[0.05, -0.35, 0]}>
        <Trophy3D at={-60} accent={PK} />
      </Hero3D>
      <Glow3D color={PK} size={8} position={[0, 0, -1.4]} opacity={0.5} />
    </Stage3D>
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1200,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 40,
      }}
    >
      <div
        style={{
          fontFamily: FONT_HEAD,
          fontSize: 86,
          lineHeight: 1.1,
          color: "#fff",
          background: PK,
          padding: "0 36px 6px",
          borderRadius: 24,
          rotate: "-3deg",
          border: `6px solid ${C.ink}`,
          boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${PK}aa`,
          whiteSpace: "nowrap",
        }}
      >
        ¡TENDRÁ SECUELA!
      </div>
      <div
        style={{
          fontFamily: FONT_HEAD,
          fontSize: 58,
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
        🕵️ JAMES BOND VUELVE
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
  const cTap = at("cierre", "dia") + 4; // = tapA de la escena (fDia + 8, con fDia = dia - 4)
  const dCard = Math.max(sceneF("dato") + 78, at("dato", "pero") - 2);
  const hClap = at("hook", "secuela"); // = golpe de la claqueta (fSec + 2, con fSec = secuela - 2)
  const cClap = at("cierre", "secuela") - 2; // = golpe de la claqueta del cierre (fSec + 2, con fSec = secuela - 4)
  const uPad = Math.max(sceneF("util") + Math.max(0, at("util", "util") - sceneF("util")) + 100, at("util", "switch") - 2);
  return (
    <>
      {/* gancho: iris + golpe, «007», «First Light», la claqueta («secuela»), «IO Interactive lo confirma», «James Bond vuelve» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.iris} volume={0.42} />
      <Sfx at={2} src="impact" volume={0.42} />
      <Sfx at={4} src="pop" volume={0.24} />
      <Sfx at={at("hook", "first") - 2} src="whoosh" volume={0.26} />
      <Sfx at={hClap - 8} src="riser" volume={0.2} />
      <Sfx at={hClap} src="stamp" volume={0.44} />
      <Sfx at={hClap + 1} src="impact" volume={0.3} />
      <Sfx at={at("hook", "io") - 2} src="pop" volume={0.28} />
      <Sfx at={at("hook", "confirma") - 2} src="ding" volume={0.24} />
      <Sfx at={at("hook", "james") - 2} src="pop" volume={0.26} />
      <Sfx at={at("hook", "volvera") - 2} src="blip" volume={0.24} />
      {/* corte «iris» (diafragma) en cada cambio de escena */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("dato") + 12} src="stamp" volume={0.4} />
      <Sfx at={at("dato", "primero") - 2} src="pop" volume={0.26} />
      <Sfx at={at("dato", "supera") - 4} src="shimmer" volume={0.3} />
      <Sfx at={at("dato", "5")} src="impact" volume={0.4} />
      <Sfx at={at("dato", "5") + 2} src="cash" volume={0.26} />
      <Sfx at={at("dato", "copias") - 2} src="pop" volume={0.26} />
      <Sfx at={dCard} src="whoosh" volume={0.3} />
      <Sfx at={at("dato", "fecha") - 2} src="blip" volume={0.28} />
      <Sfx at={at("dato", "plataformas") - 2} src="stamp" volume={0.32} />
      <Sfx at={at("util", "esta") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "ps5") - 2} src="tick" volume={0.32} />
      <Sfx at={at("util", "xbox") - 2} src="tick" volume={0.32} />
      <Sfx at={at("util", "pc") - 2} src="tick" volume={0.32} />
      <Sfx at={at("util", "switch") - 2} src="pop" volume={0.32} />
      <Sfx at={uPad} src="whoosh" volume={0.22} />
      <Sfx at={at("util", "18") - 2} src="impact" volume={0.34} />
      <Sfx at={at("util", "marzo")} src="ding" volume={0.26} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "tomen") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("opinion", "tomen") + 8} src="tick" volume={0.3} />
      <Sfx at={at("opinion", "bond") - 2} src="pop" volume={0.28} />
      <Sfx at={at("opinion", "pulido") - 2} src="impact" volume={0.38} />
      <Sfx at={at("opinion", "pulido")} src="shimmer" volume={0.3} />
      <Sfx at={at("opinion", "prisas") - 2} src="pop" volume={0.28} />
      <Sfx at={at("opinion", "prisas") + 2} src="slash" volume={0.26} />
      <Sfx at={cClap} src="stamp" volume={0.36} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 12} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "leo") - 6} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
