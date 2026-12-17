/**
 * HISTORIA: «Arabia Saudí junta EA con la empresa de Pokémon GO en un nuevo gigante de los videojuegos» (videojuegos ·
 * 17 dic 2026).
 * - Comunicado oficial del PIF (fondo soberano de Arabia Saudí, 16 dic. 2026): relanza Savvy Games Group como Savvy
 *   Entertainment e integra en él a Electronic Arts, junto a Scopely (Monopoly GO!, Pokémon GO) y ESL FACEIT Group.
 *   Andrew Wilson, consejero delegado de EA, dirigirá el grupo sin dejar EA. Falta la aprobación de los reguladores y,
 *   según lo publicado, EA y Scopely seguirán funcionando como empresas separadas que mantienen su identidad.
 *   Cobertura: TheWrap, Insider Gaming, GamesHub, TalkEsport y US News (16 dic. 2026).
 * - Detalle útil (qué cambia para el jugador): falta el visto bueno de los reguladores y cada empresa seguirá por separado,
 *   así que tus juegos no cambian de momento.
 * - Opinión del canal, dicha como opinión: «tanto poder en un solo dueño no suele traer juegos más baratos».
 *
 * Estilo v2 tematizado (negocio y concentración: cortes «bars» que suben, en rosa videojuegos) y «publicación útil»:
 * fotos UHD generadas con IA en local (./img.sh: ciudad del desierto al atardecer, sala de juntas en lo alto de una torre,
 * mando y móvil junto a monedas y estadio de esports vacío; parallax 2.5D, photo.tsx); modelos 3D (models3d.tsx): el logo
 * real de EA en 3D (gancho, cierre y miniatura), mando 3D («tus juegos no cambian») y monedas 3D («tanto poder»);
 * organigrama del nuevo grupo con los logos reales de EA, ESL y FACEIT (Scopely escrito: ningún paquete tiene su logo),
 * tarjeta «MI OPINIÓN», toque en SÍ y en NO y dos efectos gta-fx en español (sello «Comunicado oficial · CONFIRMADO ·
 * Fuente: PIF, fondo de Arabia Saudí · 16 dic. 2026» y misión «Lo útil · Sin cambios → Falta el visto bueno de los
 * reguladores»).
 * Logos reales: node src/tools/logos.mjs ea faceit eslgaming.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Coins3D, Gamepad3D, Glow3D, Hero3D, Logo3D, Stage3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, makeEnter, PixelBurst, TRANS_SFX } from "./transitions";

const IMG = "2026-12-17-videojuegos"; // fotos de ./img.sh stories/2026-12-17-videojuegos (prompts en script.json → "imagenes")

const DATE = "17 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="VIDEOJUEGOS" date={DATE} />;
const PINK = "#FF2E88";
const PINK_L = "#FF8FC2";
const GOLD = "#FFD23F";
const GOLD_L = "#FFE99A";
const RED = "#FF3B5C";
const YES = "#2ECC71";
const YES_L = "#9BE7A9";
const NO = "#FF4D4D";
const NO_L = "#FF9C9C";
const INK_GRAD = "linear-gradient(90deg, #2A0A1C 0%, #4A1033 100%)";
const GOLD_GRAD = `linear-gradient(180deg, #FFF6C9, ${GOLD})`;

// transiciones del tema: velas de bolsa «bars» que suben (nace un gigante), en rosa videojuegos
const Open = makeEnter("bars", 1, PINK, PINK_L, -3);
const barsUp = makeEnter("bars", 1, PINK, PINK_L);
const barsDown = makeEnter("bars", -1, PINK, PINK_L);

const Pill: React.FC<{
  children: React.ReactNode;
  at: number;
  style?: React.CSSProperties;
  bg?: string;
  border?: string;
  size?: number;
  glow?: string;
  color?: string;
}> = ({ children, at, style, bg = "rgba(26,8,18,0.9)", border = PINK_L, size = 40, glow = PINK, color = "#fff" }) => {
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

const PinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={14} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} />
    <circle cx={16.5} cy={10.5} r={3} fill="#fff" opacity={0.8} />
    <path d="M 20 24 L 20 38" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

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
  background: "linear-gradient(180deg, rgba(40,10,28,0.95), rgba(18,6,14,0.95))",
  border: `4px solid ${c}`,
  boxShadow: `0 10px 0 ${C.ink}, 0 0 40px ${c}55`,
});

/** «Junta»: dos flechas que entran desde los lados y se encuentran en el centro. */
const JoinArrows: React.FC<{ at: number; until: number; y: number }> = ({ at, until, y }) => {
  const frame = useCurrentFrame();
  if (frame < at || frame > until + 8) return null;
  const p = interpolate(frame, [at, at + 8], [0, 1], {
    ...clamp,
    easing: EASE_MOVE,
  });
  const op = interpolate(frame, [until, until + 8], [1, 0], clamp);
  const arrow = (flip: boolean) => (
    <svg
      width={190}
      height={110}
      viewBox="0 0 190 110"
      style={{
        scale: flip ? "-1 1" : undefined,
        filter: `drop-shadow(0 0 18px ${PINK})`,
      }}
    >
      <path d="M 0 32 L 110 32 L 110 6 L 186 55 L 110 104 L 110 78 L 0 78 Z" fill={PINK} stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
    </svg>
  );
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: y - 55,
        height: 110,
        opacity: op,
        pointerEvents: "none",
      }}
    >
      <div style={{ position: "absolute", left: lerp(p, 0, 1, -200, 330), top: 0 }}>{arrow(false)}</div>
      <div style={{ position: "absolute", left: lerp(p, 0, 1, 1090, 560), top: 0 }}>{arrow(true)}</div>
    </div>
  );
};

// =====================================================================
// 1. GANCHO — se abre con las velas «bars»: el fondo de Arabia Saudí; en «junta» dos flechas se encuentran; el logo real
//    de EA en 3D a la izquierda y la empresa de Pokémon GO (Scopely) a la derecha; en «gigante» se juntan en un solo
//    bloque y cae «GIGANTE» metálico con onda, chispas y destello; «DE LOS VIDEOJUEGOS»
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const fJun = w("junta") - 2;
  const fEa = w("ea") - 2;
  const fEmp = w("empresa") - 2;
  const fPok = w("pokemon") - 2;
  const fNue = w("nuevo") - 2;
  const fGig = w("gigante") - 2;
  const fVid = w("videojuegos") - 2;
  const shA = useShake(fGig + 2, 10, 14);
  const z = punch(frame, fps, fGig + 2, 0.045) * punch(frame, fps, fEa + 2, 0.02);
  // en «gigante» EA y la empresa de Pokémon GO se acercan y quedan dentro del mismo marco
  const join = interpolate(frame, [fGig - 4, fGig + 6], [0, 1], {
    ...clamp,
    easing: EASE_MOVE,
  });
  const lift = interpolate(frame, [fNue - 8, fNue + 3], [250, 0], {
    ...clamp,
    easing: EASE_MOVE,
  });
  return (
    <AbsoluteFill style={{ background: "#12040C" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x}px ${shA.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="desierto" dur={dur} zoom={[1.08, 1.24]} par={[-30, 28]} dim={0.5} tint={PINK} />
          <Glint at={fGig + 2} color={GOLD_L} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* quién: el fondo de Arabia Saudí */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
          <Pill at={2} size={40} border={GOLD_L} glow={GOLD}>
            🏦 FONDO DE ARABIA SAUDÍ (PIF)
          </Pill>
        </div>
        {/* EA y la empresa de Pokémon GO empiezan en el centro y suben en «nuevo gigante» para dejar sitio al titular */}
        <AbsoluteFill style={{ translate: `0 ${lift}px` }}>
          {/* «junta» */}
          <JoinArrows at={fJun} until={fEa + 2} y={540} />
          {/* marco del nuevo gigante */}
          <div
            style={{
              position: "absolute",
              left: 40,
              top: 318,
              width: 1000,
              height: 444,
              borderRadius: 34,
              border: `6px solid ${PINK_L}`,
              background: `${PINK}14`,
              boxShadow: `0 0 60px ${PINK}, inset 0 0 60px ${PINK}55`,
              opacity: join,
              scale: String(
                interpolate(frame, [fGig - 4, fGig + 6], [1.14, 1], {
                  ...clamp,
                  easing: EASE_MOVE,
                }),
              ),
            }}
          />
          {/* EA: logo real en 3D */}
          <Stage3D left={30 + join * 36} top={330} width={520} height={420} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={PINK_L}>
            {frame >= fEa - 4 ? (
              <Hero3D at={fEa - 4} spin={0} sway={0.35} float={0.05} turn={-1.4} flips={[fGig + 2]}>
                <Logo3D slug="ea" size={3.6} />
              </Hero3D>
            ) : null}
            <Glow3D color={PINK} size={7} position={[0, 0, -1.4]} opacity={frame >= fEa ? 0.45 : 0} />
          </Stage3D>
          {/* «+» */}
          <div
            style={{
              position: "absolute",
              left: 505 - 50,
              top: 470,
              width: 100,
              textAlign: "center",
              fontFamily: FONT_HEAD,
              fontSize: 120,
              lineHeight: 1,
              color: "#fff",
              textShadow: `0 6px 0 ${C.ink}, 0 0 30px ${PINK}`,
              opacity: frame >= fEmp ? 1 : 0,
              scale: String(popSpring(frame, fps, fEmp)),
            }}
          >
            +
          </div>
          {/* la empresa de Pokémon GO (Scopely) */}
          <div
            style={{
              position: "absolute",
              left: 590 - join * 36,
              top: 378,
              width: 420,
              height: 324,
              borderRadius: 28,
              ...card(PINK_L),
              padding: "20px 26px",
              display: "flex",
              flexDirection: "column",
              gap: 12,
              opacity: frame >= fEmp ? 1 : 0,
              scale: String(popSpring(frame, fps, fEmp)),
            }}
          >
            <div
              style={{
                fontFamily: FONT_BODY,
                fontWeight: 900,
                fontSize: 30,
                letterSpacing: "0.12em",
                color: PINK_L,
              }}
            >
              📱 SCOPELY
            </div>
            <div style={{ height: 3, background: `${PINK_L}55`, borderRadius: 2 }} />
            <div
              style={{
                fontFamily: FONT_HEAD,
                fontSize: 86,
                lineHeight: 0.98,
                color: "#fff",
                opacity: frame >= fPok ? 1 : 0.18,
                scale: String(frame >= fPok ? interpolate(frame, [fPok, fPok + 3, fPok + 8], [1, 1.06, 1], clamp) : 1),
                transformOrigin: "0 50%",
              }}
            >
              POKÉMON
              <br />
              <span style={{ color: GOLD }}>GO</span>
            </div>
            <div
              style={{
                fontFamily: FONT_BODY,
                fontWeight: 800,
                fontSize: 26,
                letterSpacing: "0.06em",
                color: "#fff",
                opacity: 0.75,
              }}
            >
              JUEGOS PARA MÓVIL
            </div>
          </div>
        </AbsoluteFill>
        {/* «NUEVO» */}
        <div
          style={{
            position: "absolute",
            left: 96,
            top: 742,
            opacity: frame >= fNue ? 1 : 0,
          }}
        >
          <Slam at={fNue} from={2.4} dur={5} rotate={-10}>
            <div
              style={{
                fontFamily: FONT_HEAD,
                fontSize: 52,
                lineHeight: 1.15,
                color: C.ink,
                background: GOLD_GRAD,
                padding: "0 22px 4px",
                borderRadius: 12,
                rotate: "-8deg",
                border: `4px solid ${C.ink}`,
                boxShadow: `0 8px 0 ${C.ink}, 0 0 34px ${GOLD}aa`,
              }}
            >
              NUEVO
            </div>
          </Slam>
        </div>
        {/* «GIGANTE» cae */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 790,
            display: "flex",
            justifyContent: "center",
            opacity: frame >= fGig ? 1 : 0,
          }}
        >
          <div style={{ position: "relative" }}>
            <Starburst at={fGig + 2} r={300} color={GOLD_L} />
            <Slam at={fGig} from={2.2} dur={6}>
              <MetalText text="GIGANTE" size={176} top="#FFFFFF" mid={PINK_L} bot={PINK} shineAt={fGig + 6} glow={PINK} />
            </Slam>
          </div>
        </div>
        <Shockwave at={fGig + 2} x={540} y={890} color={PINK_L} max={440} width={18} />
        <WhiteFlash at={fGig + 2} peak={0.22} />
        <Sparks at={fGig + 2} x={540} y={890} n={26} seed="v17s" speed={22} colors={["#FFFFFF", PINK_L, GOLD_L]} />
        {/* «DE LOS VIDEOJUEGOS» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1030 }}>
          <Pill at={fVid} size={50} border="#ffffff" glow={PINK}>
            🎮 DE LOS VIDEOJUEGOS
          </Pill>
        </div>
        <PixelBurst at={fVid + 2} x={840} y={1070} seed="v17p" n={20} colors={["#FFFFFF", PINK_L, GOLD_L]} />
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          inset: 0,
          translate: `${lerp(frame, -2, 6, -60, 0)}px 0`,
        }}
      >
        <HookBadge label="ÚLTIMA HORA" date="16 DIC 2026" />
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro rosa sobre la sala de juntas desenfocada)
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
        <UhdPhoto dir={IMG} name="torre" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={PINK} />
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
          <circle cx="280" cy="280" r={R} fill="none" stroke="#3a1428" strokeWidth="34" />
          <circle
            cx="280"
            cy="280"
            r={R}
            fill="none"
            stroke={PINK}
            strokeWidth="34"
            strokeDasharray={L}
            strokeDashoffset={L * (1 - sweep * 0.92)}
            transform="rotate(-90 280 280)"
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 14px ${PINK})` }}
          />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          {[5, 4, 3, 2, 1].map((k) => (
            <line key={k} x1="280" y1="280" x2="280" y2="112" stroke={PINK_L} strokeWidth="10" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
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
              background: PINK,
              padding: "0 30px 10px",
              rotate: "-2deg",
              boxShadow: `0 10px 0 ${C.ink}, 0 0 60px ${PINK}`,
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
// 3. EL NUEVO GRUPO — sello gta-fx «CONFIRMADO · Fuente: PIF, fondo de Arabia Saudí · 16 dic. 2026»; organigrama de
//    Savvy Entertainment (EA, Scopely y ESL FACEIT con sus logos reales), tarjeta del CEO (Andrew Wilson, jefe de EA) y
//    «+ MONOPOLY GO»
// =====================================================================
const COMPANIES = [
  { k: "ea", name: "EA", sub: "FC · BATTLEFIELD · LOS SIMS", logos: ["ea"] },
  { k: "scopely", name: "SCOPELY", sub: "POKÉMON GO", logos: [] as string[] },
  {
    k: "eslfaceit",
    name: "ESL FACEIT",
    sub: "ESPORTS",
    logos: ["eslgaming", "faceit"],
  },
];

const Dato: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("dato", q, startMs, n);
  const fSav = Math.max(4, w("savvy") - 2);
  const fEnt = fSav + 16; // «Savvy Entertainment» es una sola palabra en la línea de tiempo
  const fWil = w("andrew") - 2;
  const fJef = w("jefe") - 2;
  const fEa = w("ea") - 2;
  const fMon = w("monopoly") - 2;
  // el sello gta-fx entero (entra, se lee y se funde solo en ~76 fotogramas); la tarjeta del CEO cae cuando ya se ha ido
  const stampFrom = 0;
  const stampLen = 76;
  const fCeo = Math.max(fWil, stampFrom + stampLen - 2);
  const chipAt = (i: number) => fEnt + 2 + i * 5;
  const sh = useShake(fMon + 2, 8, 12);
  return (
    <AbsoluteFill
      style={{
        translate: `${sh.x}px ${sh.y}px`,
        scale: String(punch(frame, fps, fMon + 2, 0.03)),
      }}
    >
      <UhdPhoto dir={IMG} name="torre" dur={dur} zoom={[1.12, 1.26]} par={[-24, 24]} dim={0.58} tint={PINK} />
      <AiImageNote top={192} />
      <Bar active={1} />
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
            gap: 12,
            fontFamily: FONT_HEAD,
            fontSize: 56,
            color: "#fff",
            background: INK_GRAD,
            border: `4px solid ${PINK_L}`,
            padding: "0 30px 4px 20px",
            borderRadius: 14,
            rotate: "-2deg",
            boxShadow: `0 8px 0 ${C.ink}, 0 0 40px ${PINK}88`,
          }}
        >
          🏢 EL NUEVO GRUPO SE LLAMA
        </div>
      </div>
      {/* nombre del grupo */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 336,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          opacity: frame >= fSav ? 1 : 0,
        }}
      >
        <div style={{ position: "relative" }}>
          <Starburst at={fSav + 2} r={240} color={GOLD_L} />
          <Slam at={fSav} from={2.2} dur={6}>
            <MetalText text="SAVVY" size={128} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fSav + 6} glow={GOLD} />
          </Slam>
        </div>
        <div
          style={{
            marginTop: -6,
            fontFamily: FONT_HEAD,
            fontSize: 60,
            letterSpacing: "0.08em",
            color: "#fff",
            textShadow: `0 5px 0 ${C.ink}, 0 0 30px ${PINK}`,
            opacity: frame >= fEnt ? 1 : 0,
            scale: String(popSpring(frame, fps, fEnt)),
          }}
        >
          ENTERTAINMENT
        </div>
      </div>
      {/* líneas del organigrama */}
      <svg width={1080} height={70} style={{ position: "absolute", left: 0, top: 540, overflow: "visible" }}>
        {[0, 1, 2].map((i) => {
          const p = interpolate(frame, [chipAt(i) - 4, chipAt(i) + 2], [0, 1], clamp);
          const x = 210 + i * 330;
          return (
            <path
              key={i}
              d={`M 540 0 L 540 22 L ${x} 22 L ${x} 56`}
              fill="none"
              stroke={PINK_L}
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={600}
              strokeDashoffset={600 * (1 - p)}
              style={{ filter: `drop-shadow(0 0 8px ${PINK})` }}
            />
          );
        })}
      </svg>
      {/* las tres empresas */}
      <div
        style={{
          position: "absolute",
          left: 50,
          right: 50,
          top: 600,
          display: "flex",
          gap: 30,
        }}
      >
        {COMPANIES.map((co, i) => {
          const hot = (co.k === "ea" && frame >= fJef && frame < fEa + 24) || (co.k === "scopely" && frame >= fMon);
          return (
            <div
              key={co.k}
              style={{
                flex: 1,
                height: 200,
                borderRadius: 24,
                ...card(hot ? GOLD : PINK_L),
                padding: "14px 10px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                opacity: frame >= chipAt(i) ? 1 : 0,
                scale: String(popSpring(frame, fps, chipAt(i)) * (hot ? interpolate(frame, [fJef, fJef + 3, fJef + 8], [1, 1.06, 1], clamp) : 1)),
              }}
            >
              <div
                style={{
                  display: "flex",
                  gap: 16,
                  alignItems: "center",
                  height: 74,
                }}
              >
                {co.logos.length ? (
                  co.logos.map((s) => <BrandLogo key={s} slug={s} size={co.logos.length > 1 ? 58 : 74} color="#FFFFFF" />)
                ) : (
                  <div
                    style={{
                      fontFamily: FONT_HEAD,
                      fontSize: 30,
                      color: PINK_L,
                      letterSpacing: "0.1em",
                    }}
                  >
                    📱 MÓVIL
                  </div>
                )}
              </div>
              <div
                style={{
                  fontFamily: FONT_HEAD,
                  fontSize: 48,
                  lineHeight: 1,
                  color: "#fff",
                  whiteSpace: "nowrap",
                }}
              >
                {co.name}
              </div>
              <div
                style={{
                  fontFamily: FONT_BODY,
                  fontWeight: 900,
                  fontSize: 20,
                  letterSpacing: "0.04em",
                  color: hot ? GOLD : PINK_L,
                  whiteSpace: "nowrap",
                }}
              >
                {co.sub}
              </div>
            </div>
          );
        })}
      </div>
      {/* sello gta-fx traducido: «Comunicado oficial · CONFIRMADO · Fuente: PIF, fondo de Arabia Saudí · 16 dic. 2026» */}
      <GtaFx
        name="vj17-sello"
        from={stampFrom}
        durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))}
        style={{
          scale: "0.7",
          transformOrigin: "66px 1413px",
          translate: "0 -118px",
        }}
      />
      {/* cuando se va el sello: el CEO */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 846,
          display: "flex",
          justifyContent: "center",
          opacity: frame >= fCeo ? 1 : 0,
        }}
      >
        <Slam at={fCeo} from={2.3} dur={5} rotate={-4}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              fontFamily: FONT_HEAD,
              fontSize: 66,
              lineHeight: 1.12,
              color: "#fff",
              background: INK_GRAD,
              border: `5px solid ${PINK_L}`,
              padding: "4px 30px 8px 22px",
              borderRadius: 18,
              rotate: "-2deg",
              boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${PINK}88`,
              whiteSpace: "nowrap",
            }}
          >
            <span
              style={{
                fontSize: 34,
                color: C.ink,
                background: GOLD,
                padding: "2px 12px",
                borderRadius: 10,
              }}
            >
              CEO
            </span>
            ANDREW WILSON
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 966 }}>
        <Pill at={Math.max(fJef, fCeo + 4)} size={38} border={PINK_L} glow={PINK}>
          👔 EL JEFE DE <BrandLogo slug="ea" size={46} color="#FFFFFF" />
        </Pill>
      </div>
      {/* «y también suma Monopoly GO» */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1090,
          display: "flex",
          justifyContent: "center",
          opacity: frame >= fMon ? 1 : 0,
        }}
      >
        <div style={{ position: "relative" }}>
          <Starburst at={fMon + 2} r={240} color={GOLD_L} />
          <Slam at={fMon} from={2.4} dur={5} rotate={5}>
            <div
              style={{
                fontFamily: FONT_HEAD,
                fontSize: 70,
                lineHeight: 1.12,
                color: C.ink,
                background: GOLD_GRAD,
                padding: "0 30px 6px",
                borderRadius: 18,
                rotate: "-2deg",
                border: `6px solid ${C.ink}`,
                boxShadow: `0 12px 0 ${C.ink}, 0 0 50px ${GOLD}aa`,
                whiteSpace: "nowrap",
              }}
            >
              🎲 + MONOPOLY GO
            </div>
          </Slam>
        </div>
      </div>
      <AbsoluteFill
        style={{
          background: "linear-gradient(to bottom, rgba(18,4,12,0) 66%, rgba(18,4,12,0.6) 78%, rgba(18,4,12,0.85) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — misión gta-fx «Sin cambios → Falta el visto bueno de los reguladores»; reguladores pendientes, cada empresa
//    por separado y «TUS JUEGOS: SIN CAMBIOS (de momento)»; mando 3D cuando termina la misión
// =====================================================================
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("util", q, startMs, n);
  const fUti = Math.max(0, w("util") - 2);
  const fReg = w("reguladores") - 2;
  const fCad = w("cada") - 2;
  const fSep = w("separado") - 2;
  const fJue = w("juegos") - 2;
  const fCam = w("cambian") - 2;
  const fMom = w("momento") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const fxEnd = fxFrom + fxLen;
  const split = interpolate(frame, [fSep - 2, fSep + 8], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.34, 1.56, 0.64, 1),
  });
  const sh = useShake(fCam + 2, 8, 12);
  return (
    <AbsoluteFill
      style={{
        translate: `${sh.x}px ${sh.y}px`,
        scale: String(punch(frame, fps, fCam + 2, 0.03)),
      }}
    >
      <UhdPhoto dir={IMG} name="mandos" dur={dur} zoom={[1.12, 1.26]} par={[-24, 24]} dim={0.55} tint={PINK} />
      <AiImageNote top={192} />
      <Bar active={2} />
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
            gap: 12,
            fontFamily: FONT_HEAD,
            fontSize: 60,
            color: C.ink,
            background: C.yellow,
            padding: "0 30px 4px 18px",
            borderRadius: 14,
            rotate: "-2deg",
            boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)`,
          }}
        >
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* misión gta-fx traducida: «Lo útil · Sin cambios» → «Falta el visto bueno de los reguladores» */}
      <GtaFx name="vj17-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* cuando termina la misión: el mando 3D (tus juegos) */}
      <Stage3D top={330} height={440} fov={30} camera={[0, 0, 10]} fade={0} accent={YES} light={PINK_L}>
        {frame >= fxEnd - 6 ? (
          <Hero3D at={fxEnd - 6} spin={0} sway={0.35} float={0.05} turn={-1.1} scale={1.15} rotation={[0.25, 0, 0]}>
            <Gamepad3D at={fxEnd - 6} accent={frame >= fCam ? YES : PINK} press={[fCam]} />
          </Hero3D>
        ) : null}
        {frame >= fxEnd - 6 ? <Glow3D color={frame >= fCam ? YES : PINK} size={7} position={[0, 0, -1.4]} opacity={0.4} /> : null}
      </Stage3D>
      {/* reguladores: pendiente */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 800 }}>
        <Pill at={fReg} size={44} border={GOLD_L} glow={GOLD}>
          ⚖️ REGULADORES: <span style={{ color: GOLD }}>FALTA SU OK</span>
        </Pill>
      </div>
      {/* cada empresa, por separado */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 916,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
          opacity: frame >= fCad ? 1 : 0,
          scale: String(popSpring(frame, fps, fCad)),
        }}
      >
        <div style={{ display: "flex", gap: 10 + split * 34 }}>
          {[
            { t: "EA", logo: "ea" },
            { t: "SCOPELY", logo: "" },
            { t: "ESL FACEIT", logo: "faceit" },
          ].map((b, i) => (
            <div
              key={b.t}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontFamily: FONT_HEAD,
                fontSize: 44,
                lineHeight: 1,
                color: "#fff",
                background: "rgba(26,8,18,0.92)",
                border: `4px solid ${PINK_L}`,
                borderRadius: 16,
                padding: "10px 20px 12px",
                rotate: `${(i - 1) * split * 4}deg`,
                boxShadow: `0 8px 0 ${C.ink}, 0 0 30px ${PINK}66`,
                whiteSpace: "nowrap",
              }}
            >
              {b.logo ? <BrandLogo slug={b.logo} size={40} color="#FFFFFF" /> : null}
              {b.t}
            </div>
          ))}
        </div>
        <div
          style={{
            fontFamily: FONT_BODY,
            fontWeight: 900,
            fontSize: 30,
            letterSpacing: "0.08em",
            color: "#fff",
            background: PINK,
            padding: "4px 18px",
            borderRadius: 10,
            opacity: frame >= fSep ? 1 : 0,
          }}
        >
          CADA UNA, POR SEPARADO
        </div>
      </div>
      {/* tus juegos, sin cambios (de momento) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1100,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 16,
          opacity: frame >= fJue ? 1 : 0,
        }}
      >
        <Slam at={fJue} from={2.3} dur={5} rotate={-4}>
          <div
            style={{
              fontFamily: FONT_HEAD,
              fontSize: 64,
              lineHeight: 1.12,
              color: "#fff",
              background: `linear-gradient(90deg, ${YES} 0%, #1FAF5C 100%)`,
              padding: "0 28px 6px",
              borderRadius: 18,
              rotate: "-2deg",
              border: `6px solid ${C.ink}`,
              boxShadow: `0 12px 0 ${C.ink}, 0 0 50px ${YES}aa`,
              whiteSpace: "nowrap",
            }}
          >
            🎮 TUS JUEGOS: <span style={{ opacity: frame >= fCam ? 1 : 0.2 }}>IGUAL</span>
          </div>
        </Slam>
        <div
          style={{
            fontFamily: FONT_HEAD,
            fontSize: 38,
            lineHeight: 1.15,
            color: C.ink,
            background: GOLD_GRAD,
            padding: "2px 16px 4px",
            borderRadius: 10,
            rotate: "4deg",
            opacity: frame >= fMom ? 1 : 0,
            scale: String(frame >= fMom ? popSpring(frame, fps, fMom) : 0),
            whiteSpace: "nowrap",
          }}
        >
          DE MOMENTO
        </div>
      </div>
      <AbsoluteFill
        style={{
          background: "linear-gradient(to bottom, rgba(18,4,12,0) 68%, rgba(18,4,12,0.55) 78%, rgba(18,4,12,0.8) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — «tanto poder en un solo dueño no suele traer juegos más baratos»: monedas 3D que crecen, «TANTO PODER»,
//    «EN 1 SOLO DUEÑO» y «JUEGOS MÁS BARATOS» tachado
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("opinion", q, startMs, n);
  const fTan = w("tanto") - 2;
  const fPod = w("poder") - 2;
  const fSol = w("solo") - 2;
  const fDue = w("dueno") - 2;
  const fSue = w("suele") - 2;
  const fBar = w("baratos") - 2;
  const strike = interpolate(frame, [fBar + 2, fBar + 10], [0, 1], {
    ...clamp,
    easing: EASE_MOVE,
  });
  const shP = useShake(fPod + 2, 9, 12);
  return (
    <AbsoluteFill
      style={{
        translate: `${shP.x}px ${shP.y}px`,
        scale: String(punch(frame, fps, fPod + 2, 0.03)),
      }}
    >
      <AbsoluteFill style={{ filter: "blur(3px)", scale: "1.05" }}>
        <UhdPhoto dir={IMG} name="arena" dur={dur} zoom={[1.15, 1.28]} par={[0, 0]} dim={0.6} tint={PINK} />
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
            background: PINK,
            padding: "0 32px 4px 14px",
            borderRadius: 16,
            rotate: "2deg",
            boxShadow: `0 8px 0 ${C.ink}, 0 0 44px ${PINK}`,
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
      {/* monedas 3D: el poder que se acumula */}
      <Stage3D top={350} height={440} fov={30} camera={[0, 0.4, 10]} fade={0} accent={GOLD} light={PINK_L}>
        {frame >= fTan - 4 ? (
          <Hero3D at={fTan - 4} spin={0} sway={0.3} float={0.04} turn={-0.8} position={[0, -0.45, 0]} rotation={[0.42, 0, 0]} scale={1.55}>
            <Coins3D stacks={[3, 5, 8]} at={fTan - 2} stagger={3} symbol="€" spacing={1.4} />
          </Hero3D>
        ) : null}
        <Glow3D color={GOLD} size={6} position={[0, 0, -1.2]} opacity={frame >= fPod ? 0.45 : 0.2} />
      </Stage3D>
      <Shockwave at={fPod + 4} x={540} y={580} color={GOLD_L} max={420} width={18} />
      <Sparks at={fPod + 4} x={540} y={580} n={22} seed="v17o" speed={20} colors={["#FFFFFF", GOLD_L, PINK_L]} />
      {/* «TANTO PODER» */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 800,
          display: "flex",
          justifyContent: "center",
          opacity: frame >= fPod ? 1 : 0,
        }}
      >
        <Slam at={fPod} from={2.2} dur={6}>
          <MetalText text="TANTO PODER" size={130} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fPod + 6} glow={GOLD} />
        </Slam>
      </div>
      {/* «EN 1 SOLO DUEÑO» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 962 }}>
        <Pill at={Math.min(fSol, fDue)} size={46} border={PINK_L} glow={PINK}>
          👑 EN <span style={{ color: GOLD }}>1</span> SOLO DUEÑO
        </Pill>
      </div>
      {/* «juegos más baratos», tachado */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1090,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 18,
          opacity: frame >= fSue ? 1 : 0,
        }}
      >
        <div
          style={{
            fontFamily: FONT_HEAD,
            fontSize: 40,
            lineHeight: 1.1,
            color: "#fff",
            background: RED,
            padding: "4px 16px 6px",
            borderRadius: 12,
            rotate: "-4deg",
            border: `4px solid ${C.ink}`,
            scale: String(popSpring(frame, fps, fSue)),
            whiteSpace: "nowrap",
          }}
        >
          NO SUELE TRAER
        </div>
        <div style={{ position: "relative", opacity: frame >= fBar - 6 ? 1 : 0 }}>
          <Slam at={fBar - 6} from={2.2} dur={5} rotate={3}>
            <div
              style={{
                position: "relative",
                fontFamily: FONT_HEAD,
                fontSize: 58,
                lineHeight: 1.12,
                color: C.ink,
                background: "#FFFFFF",
                padding: "0 24px 6px",
                borderRadius: 16,
                rotate: "-2deg",
                border: `5px solid ${C.ink}`,
                boxShadow: `0 10px 0 ${C.ink}`,
                whiteSpace: "nowrap",
              }}
            >
              🏷️ JUEGOS MÁS BARATOS
              <div
                style={{
                  position: "absolute",
                  left: 14,
                  top: "50%",
                  height: 10,
                  width: `calc(${strike * 100}% - 28px)`,
                  background: RED,
                  borderRadius: 5,
                  rotate: "-3deg",
                  boxShadow: `0 0 16px ${RED}`,
                }}
              />
            </div>
          </Slam>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿Te preocupa que un mismo dueño tenga tantos juegos? logo 3D de EA + toque en SÍ y en NO
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("cierre", q, startMs, n);
  const fDue = w("dueno") - 2;
  const fJue = w("juegos") - 2;
  const fTe = w("leo") - 6;
  const fCom = w("comentarios");
  const tapA = fJue + 6; // toca el SÍ
  const tapB = tapA + 12; // y el NO: no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fJue - 4, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fJue - 4, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  const line2 = Math.max(2, fDue - 2);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="desierto" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.6} tint={PINK} />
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
          ¿Te preocupa que un mismo
        </MaskLine>
        <MaskLine
          delay={line2}
          size={76}
          color={PINK_L}
          shadow={C.ink}
          style={{
            paddingTop: 22,
            marginTop: -22,
            opacity: frame > line2 ? 1 : 0,
          }}
        >
          dueño tenga tantos juegos?
        </MaskLine>
      </div>
      {/* el logo real de EA en 3D */}
      <div style={{ position: "absolute", left: 170, top: 420, width: 740, height: 470, background: "radial-gradient(closest-side, rgba(18,4,12,0.78), rgba(18,4,12,0))" }} />
      <Stage3D top={440} height={430} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={PINK_L}>
        <Hero3D at={-4} spin={0} sway={0.35} float={0.05} turn={-1.2}>
          <Logo3D slug="ea" size={3.4} />
        </Hero3D>
        <Glow3D color={PINK} size={7} position={[0, 0, -1.2]} opacity={0.45} />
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
      {frame >= fJue - 4 && frame < tapB + 16 ? (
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
              background: PINK,
              padding: "0 30px 4px",
              borderRadius: 16,
              rotate: "-2deg",
              boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${PINK}`,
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
        Fuentes: comunicado del PIF; TheWrap, Insider Gaming, GamesHub y US News (16 dic. 2026)
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#12040C" }}>
    <UhdPhoto dir={IMG} name="desierto" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.42} tint={PINK} />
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
        <MetalText text="NUEVO GIGANTE" size={150} top="#FFFFFF" mid={PINK_L} bot={PINK} shineAt={-100} glow={PINK} />
      </div>
      <div
        style={{
          marginTop: -2,
          fontFamily: FONT_HEAD,
          fontSize: 60,
          letterSpacing: "0.04em",
          color: "#FFFFFF",
          textShadow: `0 5px 0 ${C.ink}, 0 0 34px ${PINK}`,
        }}
      >
        DE LOS VIDEOJUEGOS
      </div>
    </div>
    <div style={{ position: "absolute", left: 120, top: 630, width: 840, height: 520, background: "radial-gradient(closest-side, rgba(18,4,12,0.82), rgba(18,4,12,0))" }} />
    <Stage3D left={40} top={660} width={1000} height={460} fov={30} camera={[0, 0.2, 10]} fade={0} accent={PINK} light={PINK_L}>
      <Hero3D at={-60} spin={0} float={0} rotation={[0.05, -0.3, 0]}>
        <Logo3D slug="ea" size={3.4} />
      </Hero3D>
      <Glow3D color={PINK} size={8} position={[0, 0, -1.4]} opacity={0.5} />
    </Stage3D>
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1150,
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
          background: PINK,
          padding: "0 40px 6px",
          borderRadius: 24,
          rotate: "-3deg",
          border: `6px solid ${C.ink}`,
          boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${PINK}aa`,
          whiteSpace: "nowrap",
        }}
      >
        EA + POKÉMON GO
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
        SAVVY ENTERTAINMENT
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
    Enter: barsUp,
    overlap: TEAR,
    sfx: null,
  },
  {
    key: "dato",
    firstSeg: "dato",
    C: Dato,
    Enter: barsUp,
    overlap: TEAR,
    sfx: null,
  },
  {
    key: "util",
    firstSeg: "util",
    C: Util,
    Enter: barsUp,
    overlap: TEAR,
    sfx: null,
  },
  {
    key: "opinion",
    firstSeg: "opinion",
    C: Opinion,
    Enter: barsDown,
    overlap: TEAR,
    sfx: null,
  },
  {
    key: "cierre",
    firstSeg: "cierre",
    C: Cierre,
    Enter: barsUp,
    overlap: TEAR,
    sfx: null,
  },
];

const CUT_SFX: Record<string, string> = {
  lema: TRANS_SFX.bars,
  dato: TRANS_SFX.bars,
  util: TRANS_SFX.bars,
  opinion: TRANS_SFX.bars,
  cierre: TRANS_SFX.bars,
};

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const cTap = at("cierre", "juegos") + 4; // = tapA de la escena (fJue + 6)
  return (
    <>
      {/* gancho: velas + golpe, fondo saudí, «junta», EA, Pokémon GO, «NUEVO», «GIGANTE», «DE LOS VIDEOJUEGOS» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.bars} volume={0.42} />
      <Sfx at={at("hook", "junta") - 2} src="whoosh" volume={0.3} />
      <Sfx at={at("hook", "ea") - 2} src="pop" volume={0.26} />
      <Sfx at={at("hook", "empresa") - 2} src="pop" volume={0.26} />
      <Sfx at={at("hook", "nuevo") - 2} src="stamp" volume={0.34} />
      <Sfx at={at("hook", "gigante") - 6} src="riser" volume={0.2} />
      <Sfx at={at("hook", "gigante")} src="impact" volume={0.44} />
      <Sfx at={at("hook", "videojuegos") - 2} src="blip" volume={0.3} />
      {/* corte «bars» en cada cambio de escena */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("dato") + 12} src="stamp" volume={0.4} />
      <Sfx at={Math.max(4, at("dato", "savvy") - 2)} src="impact" volume={0.34} />
      <Sfx at={Math.max(4, at("dato", "savvy") - 2) + 18} src="pop" volume={0.24} />
      <Sfx at={Math.max(4, at("dato", "savvy") - 2) + 23} src="pop" volume={0.24} />
      <Sfx at={Math.max(4, at("dato", "savvy") - 2) + 28} src="pop" volume={0.24} />
      <Sfx at={Math.max(at("dato", "andrew") - 2, sceneF("dato") + 74)} src="whoosh" volume={0.3} />
      <Sfx at={at("dato", "monopoly") - 2} src="impact" volume={0.36} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "reguladores") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "separado") - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("util", "juegos") - 2} src="stamp" volume={0.38} />
      <Sfx at={at("util", "momento") - 2} src="ding" volume={0.3} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "poder") - 2} src="impact" volume={0.38} />
      <Sfx at={at("opinion", "dueno") - 2} src="pop" volume={0.28} />
      <Sfx at={at("opinion", "baratos")} src="whoosh" volume={0.3} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 12} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "leo") - 6} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
