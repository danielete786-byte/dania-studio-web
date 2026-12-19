/**
 * HISTORIA: «Google acepta pagar 1.000 millones de dólares: Estados Unidos le acusa de abrir Gemini a niños sin permiso
 * de sus padres» (IA · 19 dic 2026; el acuerdo se anunció el 16 dic.: en las últimas 24 h no hubo nada sólido).
 * - Acuerdo propuesto con la FTC (presentado el 16 dic. 2026 en un tribunal federal de California; Reuters, AP, Fortune,
 *   BleepingComputer, TechTimes): 1.000 millones de dólares por la ley COPPA, la mayor sanción por privacidad infantil en
 *   EE. UU.; la FTC dice que Gemini se activó para menores de 13 años sin avisar ni pedir permiso a los padres. Google no
 *   admite las acusaciones, borrará los datos de niños recogidos con Gemini sin permiso, añadirá controles para padres
 *   (Family Link) y para colegios (quitar la IA del buscador) en los próximos meses. Falta que lo apruebe un juez.
 * - Detalle útil: con Family Link los padres ya pueden apagar Gemini; los colegios podrán quitar la IA del buscador.
 * - Opinión del canal, dicha como opinión: «la IA para niños debería venir apagada de serie, no al revés».
 *
 * Estilo v2 tematizado (regulador y tribunales: cortes «scan» de escáner, en azul Google) y «publicación útil»: fotos UHD
 * generadas con IA en local (./img.sh: habitación infantil de noche con una tableta encendida, sala de tribunal vacía,
 * aula con portátiles y túnel de datos con candados; parallax 2.5D, photo.tsx); modelos 3D (models3d.tsx): el logo real de
 * Google en 3D (gancho y miniatura), monedas 3D («récord»), un candado 3D («borrará sus datos») y la estrella real de
 * Gemini en 3D que se apaga («apagada de serie») y vuelve en el cierre; logos reales de Google y Gemini; interruptor de
 * Family Link que se apaga y buscador del colegio sin IA; tarjeta «MI OPINIÓN», toque en SÍ y en NO y dos efectos gta-fx en
 * español (sello «Privacidad infantil · ACUERDO · Fuente: FTC (EE. UU.) · Propuesto · 16 dic. 2026 · Google pagará
 * 1.000 millones de dólares», variante 1, y misión «Lo útil · Family Link → Los padres ya pueden apagar Gemini»).
 * Ojo: renderizar el sello con --variables '{"variant": "1", "bg": "none"}' (la variante 0 es la plantilla en inglés).
 * Sin garras ni arañazos (no es una noticia de acción ni de monstruos).
 * Logos reales: node src/tools/logos.mjs google gemini (ya estaban en logos.json).
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Coins3D, Glow3D, Hero3D, Logo3D, Padlock3D, Stage3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, makeEnter, TargetMark, TRANS_SFX } from "./transitions";

const IMG = "2026-12-19-ia"; // fotos de ./img.sh stories/2026-12-19-ia (prompts en script.json → "imagenes")

const DATE = "19 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="NOTICIA IA" date={DATE} />;
const GB = "#4285F4"; // azul Google
const GB_L = "#8AB4F8";
const GEM = "#3186FF"; // la estrella de Gemini en 3D, de un solo color (Logo3D no pinta su degradado)
const OFF = "#5B6478"; // Gemini «apagado»
const GOLD = "#FFD23F";
const GOLD_L = "#FFE99A";
const YES = "#2ECC71";
const YES_L = "#9BE7A9";
const NO = "#FF4D4D";
const NO_L = "#FF9C9C";
const GOLD_GRAD = `linear-gradient(180deg, #FFF6C9, ${GOLD})`;
const BG = "#060b18";

// transiciones del tema: «scan» (regulador, tribunales), en azul Google; alterna el sentido en cada corte
const Open = makeEnter("scan", 1, GB, GB_L, -3);
const scanIn = makeEnter("scan", 1, GB, GB_L);
const scanBack = makeEnter("scan", -1, GB, GB_L);

const Pill: React.FC<{
  children: React.ReactNode;
  at: number;
  style?: React.CSSProperties;
  bg?: string;
  border?: string;
  size?: number;
  glow?: string;
  color?: string;
}> = ({ children, at, style, bg = "rgba(8,16,34,0.9)", border = GB_L, size = 40, glow = GB, color = "#fff" }) => {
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

// interruptor ON/OFF (Family Link y la opinión): se apaga en `off`
const Toggle: React.FC<{ off: number; w?: number }> = ({ off, w = 150 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [off, off + 6], [0, 1], { ...clamp, easing: EASE_MOVE });
  const h = w * 0.54;
  const knob = h - 14;
  return (
    <div
      style={{
        position: "relative",
        width: w,
        height: h,
        borderRadius: h / 2,
        background: p < 0.5 ? GB : "#3a4152",
        boxShadow: `inset 0 0 0 4px ${C.ink}, 0 0 ${p < 0.5 ? 24 : 0}px ${GB}`,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 7,
          left: 7 + (1 - p) * (w - knob - 14),
          width: knob,
          height: knob,
          borderRadius: knob / 2,
          background: "#fff",
          boxShadow: `0 3px 0 ${C.ink}`,
        }}
      />
    </div>
  );
};

// =====================================================================
// 1. GANCHO — se abre con el escáner «scan» azul sobre la habitación infantil: el logo real de Google en 3D (sube en «mil
//    millones»); cae «1.000» metálico con onda, chispas y destello; «MILLONES DE DÓLARES»; «ACUSACIÓN: GEMINI A NIÑOS» y
//    «¡SIN PERMISO!»
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const fMil = w("1000") - 2;
  const fDol = w("dolares") - 2;
  const fAcu = w("acusa") - 2;
  const fGem = w("gemini") - 2;
  const fNin = w("ninos") - 2;
  const fPer = w("permiso") - 2;
  const shA = useShake(fMil + 2, 10, 14);
  const z = punch(frame, fps, fMil + 2, 0.045) * punch(frame, fps, fPer + 2, 0.02);
  const lift = interpolate(frame, [fMil - 8, fMil + 3], [200, 0], {
    ...clamp,
    easing: EASE_MOVE,
  });
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x}px ${shA.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="habitacion" dur={dur} zoom={[1.08, 1.24]} par={[-30, 28]} dim={0.5} tint={GB} />
          <Glint at={fMil + 2} color={GB_L} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* quién: Google, acuerdo con EE. UU. */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
          <Pill at={2} size={40} border="#ffffff" glow={GB}>
            <BrandLogo slug="google" size={52} />
            GOOGLE · <span style={{ color: GB_L }}>ACUERDO CON EE. UU.</span>
          </Pill>
        </div>
        {/* el logo real de Google en 3D: empieza en el centro y sube en «mil millones» para dejar sitio a la cifra */}
        <AbsoluteFill style={{ translate: `0 ${lift}px` }}>
          <div
            style={{
              position: "absolute",
              left: 170,
              top: 330,
              width: 740,
              height: 400,
              background: "radial-gradient(closest-side, rgba(6,11,24,0.72), rgba(6,11,24,0))",
            }}
          />
          <Stage3D top={320} height={420} fov={30} camera={[0, 0, 10]} fade={0} accent={GB} light={GB_L}>
            <Hero3D at={-4} spin={0} sway={0.35} float={0.05} turn={-1.4} flips={[fMil + 2]}>
              <Logo3D slug="google" size={3.0} />
            </Hero3D>
            <Glow3D color={GB} size={7} position={[0, 0, -1.4]} opacity={0.45} />
          </Stage3D>
        </AbsoluteFill>
        {/* «1.000» cae */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 712,
            display: "flex",
            justifyContent: "center",
            opacity: frame >= fMil ? 1 : 0,
          }}
        >
          <div style={{ position: "relative" }}>
            <Starburst at={fMil + 2} r={300} color={GOLD_L} />
            <Slam at={fMil} from={2.2} dur={6}>
              <MetalText text="1.000" size={200} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fMil + 6} glow={GB} />
            </Slam>
          </div>
        </div>
        <Shockwave at={fMil + 2} x={540} y={820} color={GB_L} max={440} width={18} />
        <WhiteFlash at={fMil + 2} peak={0.22} />
        <Sparks at={fMil + 2} x={540} y={820} n={26} seed="ia19s" speed={22} colors={["#FFFFFF", GB_L, GOLD_L]} />
        {/* «millones de dólares» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 955 }}>
          <Pill at={fMil + 4} size={48} border={GOLD_L} glow={GOLD}>
            💵 MILLONES
            {frame >= fDol ? (
              <span
                style={{
                  color: GOLD,
                  overflow: "hidden",
                  maxWidth: interpolate(frame, [fDol, fDol + 6], [0, 420], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_MOVE }),
                }}
              >
                DE DÓLARES
              </span>
            ) : null}
          </Pill>
        </div>
        {/* «Estados Unidos le acusa de abrir Gemini a niños» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1068 }}>
          <Pill at={fAcu} size={42} border={NO_L} glow={NO}>
            ⚖️ ACUSACIÓN:
            <span style={{ display: "flex", alignItems: "center", gap: 10, opacity: frame >= fGem ? 1 : 0.12 }}>
              <BrandLogo slug="gemini" size={46} />
              <span style={{ color: GB_L }}>GEMINI</span>
            </span>
            <span style={{ opacity: frame >= fNin ? 1 : 0.12 }}>A NIÑOS</span>
          </Pill>
        </div>
        <div style={{ position: "absolute", left: 92, top: 598, opacity: frame >= fPer ? 1 : 0 }}>
          <Sticker at={fPer} text="¡SIN PERMISO!" rotate={-7} />
        </div>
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
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro azul sobre el túnel de datos desenfocado)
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
        <UhdPhoto dir={IMG} name="datos" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={GB} />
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
            stroke={GB}
            strokeWidth="34"
            strokeDasharray={L}
            strokeDashoffset={L * (1 - sweep * 0.92)}
            transform="rotate(-90 280 280)"
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 14px ${GB})` }}
          />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          {[5, 4, 3, 2, 1].map((k) => (
            <line key={k} x1="280" y1="280" x2="280" y2="112" stroke={GB_L} strokeWidth="10" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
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
              background: GB,
              padding: "0 30px 10px",
              rotate: "-2deg",
              boxShadow: `0 10px 0 ${C.ink}, 0 0 60px ${GB}`,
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
// 3. EL DATO — sello gta-fx «ACUERDO · Fuente: FTC (EE. UU.) · Acuerdo propuesto · 16 dic. 2026»; «MENORES DE 13 AÑOS»;
//    monedas 3D y «RÉCORD» metálico («la mayor sanción por privacidad infantil del país»); candado 3D: «NO ADMITE CULPA»
//    y «BORRARÁ SUS DATOS»
// =====================================================================
const Dato: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("dato", q, startMs, n);
  const fMen = Math.max(2, w("menores") - 2);
  const fMay = w("mayor") - 2;
  const fPri = w("privacidad") - 2;
  const fGoo = w("google") - 2;
  const fAdm = w("admite") - 2;
  const fBor = w("borrara") - 2;
  const fDat = w("datos") - 2;
  // el sello gta-fx entero (entra, se lee y se funde solo en ~76 fotogramas) en la mitad de abajo
  const stampFrom = 0;
  const stampLen = 76;
  const fCard = Math.max(stampFrom + stampLen + 2, fGoo); // la tarjeta del candado, cuando el sello ya se ha ido
  const sh = useShake(fMay + 2, 9, 12);
  const sh2 = useShake(fBor + 2, 7, 10);
  return (
    <AbsoluteFill
      style={{
        translate: `${sh.x + sh2.x}px ${sh.y + sh2.y}px`,
        scale: String(punch(frame, fps, fMay + 2, 0.03) * punch(frame, fps, fBor + 2, 0.02)),
      }}
    >
      <UhdPhoto dir={IMG} name="tribunal" dur={dur} zoom={[1.12, 1.26]} par={[-24, 24]} dim={0.55} tint={GB} />
      <AiImageNote top={192} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
        <Pill at={fMen} size={46}>
          👶 MENORES DE <span style={{ color: GOLD }}>13 AÑOS</span>
        </Pill>
      </div>
      {/* las monedas 3D: caen en «mayor» */}
      <div
        style={{
          position: "absolute",
          left: 190,
          top: 320,
          width: 700,
          height: 340,
          background: "radial-gradient(closest-side, rgba(6,11,24,0.7), rgba(6,11,24,0))",
        }}
      />
      <Stage3D top={300} height={360} fov={30} camera={[0, 1.4, 9]} lookAt={[0, 0.6, 0]} fade={0} accent={GOLD} light={GB_L}>
        {frame >= fMay - 6 ? (
          <Hero3D at={fMay - 6} spin={0.02} float={0.04} turn={-0.8} scale={1.45}>
            <Coins3D stacks={[4, 6, 8]} at={fMay - 4} stagger={1.1} symbol="$" spacing={1.5} />
          </Hero3D>
        ) : null}
      </Stage3D>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 640,
          display: "flex",
          justifyContent: "center",
          opacity: frame >= fMay ? 1 : 0,
        }}
      >
        <div style={{ position: "relative" }}>
          <Starburst at={fMay + 2} r={240} color={GOLD_L} />
          <Slam at={fMay} from={2.2} dur={6}>
            <MetalText text="RÉCORD" size={150} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fMay + 6} glow={GB} />
          </Slam>
        </div>
      </div>
      <Shockwave at={fMay + 2} x={540} y={720} color={GOLD_L} max={380} width={16} />
      <Sparks at={fMay + 2} x={540} y={720} n={20} seed="ia19d" speed={20} colors={["#FFFFFF", GOLD_L, GB_L]} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 800 }}>
        <Pill at={fPri} size={36}>
          🧒 EN PRIVACIDAD INFANTIL · <span style={{ color: GB_L }}>EE. UU.</span>
        </Pill>
      </div>
      {/* sello gta-fx traducido: «Privacidad infantil · ACUERDO · Fuente: FTC (EE. UU.) · Propuesto · 16 dic. 2026» */}
      <GtaFx
        name="ia19-sello"
        from={stampFrom}
        durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))}
        style={{
          scale: "0.7",
          transformOrigin: "66px 1413px",
          translate: "0 -118px",
        }}
      />
      {/* cuando el sello se ha ido: el candado 3D, «NO ADMITE CULPA» y «BORRARÁ SUS DATOS» */}
      <div
        style={{
          position: "absolute",
          left: 90,
          width: 900,
          top: 975,
          height: 260,
          borderRadius: 30,
          ...card(GB_L),
          opacity: frame >= fCard ? 1 : 0,
          scale: String(popSpring(frame, fps, fCard)),
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 330,
            right: 20,
            top: 30,
            whiteSpace: "nowrap",
            fontFamily: FONT_BODY,
            fontWeight: 900,
            fontSize: 40,
            color: "#fff",
            opacity: frame >= fAdm ? 1 : 0.15,
          }}
        >
          🙅 NO ADMITE CULPA
        </div>
        <div
          style={{
            position: "absolute",
            left: 330,
            right: 20,
            top: 92,
            fontFamily: FONT_HEAD,
            fontSize: 66,
            lineHeight: 1.0,
            color: GB_L,
            opacity: frame >= fBor ? 1 : 0.15,
            scale: String(frame >= fDat ? interpolate(frame, [fDat, fDat + 3, fDat + 8], [1, 1.08, 1], clamp) : 1),
            transformOrigin: "left center",
          }}
        >
          🗑️ BORRARÁ
          <br />
          SUS DATOS
        </div>
      </div>
      <Stage3D left={95} top={985} width={330} height={240} fov={26} camera={[0, 0, 10]} fade={0} accent={GB} light={GB_L}>
        {frame >= fCard ? (
          <Hero3D at={fCard} spin={0} sway={0.35} float={0.05} turn={-1.6} scale={1.05}>
            <Padlock3D at={fCard} color={GOLD} accent={GB_L} />
          </Hero3D>
        ) : null}
      </Stage3D>
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — misión gta-fx «Lo útil · Family Link → Los padres ya pueden apagar Gemini»; la tarjeta de Family Link con el
//    interruptor de Gemini que se apaga (marcado) y el buscador del colegio al que se le quita la IA; «FALTA QUE LO APRUEBE
//    UN JUEZ»
// =====================================================================
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("util", q, startMs, n);
  const fUti = Math.max(0, w("util") - 2);
  const fFam = w("family") - 2;
  const fApa = w("apagar") - 2;
  const fCol = w("colegios") - 2;
  const fQui = w("quitar") - 2;
  const fBus = w("buscador") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const fxEnd = fxFrom + fxLen;
  const sh = useShake(fApa + 4, 8, 12);
  const strike = interpolate(frame, [fQui + 2, fQui + 8], [0, 1], { ...clamp, easing: EASE_MOVE });
  return (
    <AbsoluteFill
      style={{
        translate: `${sh.x}px ${sh.y}px`,
        scale: String(punch(frame, fps, fApa + 4, 0.03)),
      }}
    >
      <UhdPhoto dir={IMG} name="aula" dur={dur} zoom={[1.15, 1.3]} par={[24, -24]} dim={0.6} tint={GB} />
      <AiImageNote top={192} />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
        <Pill at={fxEnd - 4} size={44} border={GOLD_L} glow={GOLD}>
          📌 LO ÚTIL
        </Pill>
      </div>
      {/* misión gta-fx traducida: «Lo útil · Family Link» → «Los padres ya pueden apagar Gemini» */}
      <GtaFx name="ia19-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* Family Link: el interruptor de Gemini se apaga en «apagar» */}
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
          boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${GB}99`,
          opacity: frame >= fFam ? 1 : 0,
          scale: String(popSpring(frame, fps, fFam)),
          rotate: "-3deg",
        }}
      >
        <div
          style={{
            height: 84,
            background: GB,
            color: "#fff",
            fontFamily: FONT_HEAD,
            fontSize: 50,
            lineHeight: "84px",
            textAlign: "center",
            letterSpacing: "0.04em",
          }}
        >
          FAMILY LINK
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 22, marginTop: 40 }}>
          <div style={{ filter: frame >= fApa + 4 ? "grayscale(1)" : "none", opacity: frame >= fApa + 4 ? 0.55 : 1 }}>
            <BrandLogo slug="gemini" size={74} />
          </div>
          <Toggle off={fApa + 2} w={150} />
        </div>
        <div
          style={{
            marginTop: 26,
            textAlign: "center",
            fontFamily: FONT_BODY,
            fontWeight: 900,
            fontSize: 38,
            color: frame >= fApa + 4 ? NO : C.ink,
            letterSpacing: "0.06em",
          }}
        >
          {frame >= fApa + 4 ? "GEMINI: OFF" : "GEMINI: ON"}
        </div>
      </div>
      <CircleMark at={fApa + 6} w={300} h={150} color={GOLD} width={9} style={{ left: 160, top: 860 }} />
      {/* el buscador del colegio: se le quita la IA en «quitar» */}
      <div
        style={{
          position: "absolute",
          left: 570,
          top: 760,
          width: 400,
          height: 320,
          borderRadius: 28,
          ...card(GB_L),
          opacity: frame >= fCol ? 1 : 0,
          scale: String(popSpring(frame, fps, fCol)),
          rotate: "2deg",
        }}
      >
        <div style={{ textAlign: "center", marginTop: 22, fontFamily: FONT_HEAD, fontSize: 56, color: "#fff", textShadow: `0 5px 0 ${C.ink}` }}>
          🏫 COLEGIOS
        </div>
        <div
          style={{
            margin: "22px 26px 0",
            height: 74,
            borderRadius: 37,
            background: "#fff",
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "0 18px",
            fontFamily: FONT_BODY,
            fontWeight: 800,
            fontSize: 28,
            color: "#5f6368",
          }}
        >
          🔍 Buscar
          <div
            style={{
              position: "relative",
              marginLeft: "auto",
              padding: "4px 14px",
              borderRadius: 18,
              background: frame >= fQui + 8 ? "#e8eaed" : GB,
              color: frame >= fQui + 8 ? "#9aa0a6" : "#fff",
              fontWeight: 900,
            }}
          >
            ✨ IA
            <div
              style={{
                position: "absolute",
                left: -4,
                top: "50%",
                height: 6,
                width: `${strike * 110}%`,
                background: NO,
                borderRadius: 3,
                rotate: "-12deg",
              }}
            />
          </div>
        </div>
        <div
          style={{
            marginTop: 22,
            textAlign: "center",
            fontFamily: FONT_BODY,
            fontWeight: 900,
            fontSize: 26,
            color: GOLD,
            opacity: frame >= fQui + 6 ? 1 : 0,
          }}
        >
          EE. UU. · EN LOS PRÓXIMOS MESES
        </div>
      </div>
      <TargetMark at={fQui + 4} size={360} color={GOLD} light="#ffffff" style={{ left: 770 - 180, top: 920 - 180 }} />
      {/* contexto: el acuerdo todavía no es firme */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1112 }}>
        <Pill at={fBus} size={34} border="#ffffff" glow={GB}>
          ⚖️ FALTA QUE LO APRUEBE <span style={{ color: GOLD }}>UN JUEZ</span>
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — «la IA para niños debería venir apagada de serie, no al revés»: la estrella real de Gemini en 3D se
//    apaga (gris) y gira en «apagada»; interruptor en OFF, «APAGADA» metálico, «DE SERIE» y «NO AL REVÉS»
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("opinion", q, startMs, n);
  const fNin = w("ninos") - 2;
  const fApa = w("apagada") - 2;
  const fSer = w("serie") - 2;
  const fRev = w("reves") - 2;
  const shP = useShake(fApa + 2, 9, 12);
  return (
    <AbsoluteFill
      style={{
        translate: `${shP.x}px ${shP.y}px`,
        scale: String(punch(frame, fps, fApa + 2, 0.03)),
      }}
    >
      <AbsoluteFill style={{ filter: "blur(3px)", scale: "1.05" }}>
        <UhdPhoto dir={IMG} name="datos" dur={dur} zoom={[1.15, 1.28]} par={[0, 0]} dim={0.58} tint={GB} />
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
            background: GB,
            padding: "0 32px 4px 14px",
            borderRadius: 16,
            rotate: "2deg",
            boxShadow: `0 8px 0 ${C.ink}, 0 0 44px ${GB}`,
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
      {/* la estrella de Gemini en 3D: azul, y gris («apagada») desde «apagada» */}
      <div
        style={{
          position: "absolute",
          left: 190,
          top: 350,
          width: 700,
          height: 440,
          background: "radial-gradient(closest-side, rgba(6,11,24,0.7), rgba(6,11,24,0))",
        }}
      />
      <Stage3D top={340} height={460} fov={30} camera={[0, 0, 10]} fade={0} accent={frame >= fApa ? OFF : GB} light={GB_L}>
        <Hero3D at={-4} spin={0} sway={0.3} float={0.05} turn={-1.0} flips={[fApa + 2]}>
          <Logo3D slug="gemini" size={3.0} color={frame >= fApa + 2 ? OFF : GEM} />
        </Hero3D>
        <Glow3D color={GB} size={6} position={[0, 0, -1.2]} opacity={frame >= fApa + 2 ? 0.12 : 0.45} />
      </Stage3D>
      <Shockwave at={fApa + 4} x={540} y={900} color={GB_L} max={420} width={18} />
      <Sparks at={fApa + 4} x={540} y={900} n={22} seed="ia19o" speed={20} colors={["#FFFFFF", GB_L, GOLD_L]} />
      {/* «la IA para niños…» → «APAGADA» */}
      {frame < fApa ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 850 }}>
          <Pill at={fNin} size={52} border={GOLD_L} glow={GOLD}>
            🧒 LA IA PARA NIÑOS…
          </Pill>
        </div>
      ) : null}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 820,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 30,
          opacity: frame >= fApa ? 1 : 0,
        }}
      >
        <Slam at={fApa} from={2.2} dur={6}>
          <MetalText text="APAGADA" size={128} top="#FFFFFF" mid={GB_L} bot={GB} shineAt={fApa + 6} glow={GB} />
        </Slam>
        <div style={{ scale: String(popSpring(frame, fps, fApa + 2)) }}>
          <Toggle off={fApa + 4} w={150} />
        </div>
      </div>
      {/* «de serie, no al revés» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000 }}>
        <Pill at={fSer} size={46} border={YES_L} glow={YES}>
          ✅ <span style={{ color: YES_L }}>DE SERIE</span>
        </Pill>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1100 }}>
        <Pill at={fRev} size={42} border={NO_L} glow={NO}>
          🔁 NO <span style={{ color: NO_L }}>AL REVÉS</span>
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — «¿Dejarías a tus hijos usar Gemini? Te leo en comentarios» (la habitación infantil), la estrella de Gemini en
//    3D, toque en SÍ y en NO
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("cierre", q, startMs, n);
  const fUsa = w("usar") - 4;
  const fGem = w("gemini") - 4;
  const fTe = w("leo") - 6;
  const fCom = w("comentarios");
  const tapA = fGem + 8; // toca el SÍ
  const tapB = tapA + 12; // y el NO: no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fGem - 2, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fGem - 2, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  const line2 = Math.max(2, fUsa);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="habitacion" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.6} tint={GB} />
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
          ¿Dejarías a tus hijos
        </MaskLine>
        <MaskLine
          delay={line2}
          size={84}
          color={GB_L}
          shadow={C.ink}
          style={{
            paddingTop: 22,
            marginTop: -22,
            opacity: frame > line2 ? 1 : 0,
          }}
        >
          usar Gemini?
        </MaskLine>
      </div>
      {/* la estrella real de Gemini en 3D */}
      <div
        style={{
          position: "absolute",
          left: 150,
          top: 440,
          width: 780,
          height: 440,
          background: "radial-gradient(closest-side, rgba(6,11,24,0.78), rgba(6,11,24,0))",
        }}
      />
      <Stage3D top={450} height={420} fov={30} camera={[0, 0, 10]} fade={0} accent={GB} light={GB_L}>
        <Hero3D at={-4} spin={0} sway={0.35} float={0.05} turn={-1.2}>
          <Logo3D slug="gemini" size={2.9} color={GEM} />
        </Hero3D>
        <Glow3D color={GB} size={7} position={[0, 0, -1.2]} opacity={0.45} />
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
      {frame >= fGem - 2 && frame < tapB + 16 ? (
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
              background: GB,
              padding: "0 30px 4px",
              borderRadius: 16,
              rotate: "-2deg",
              boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${GB}`,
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
        Fuentes: FTC (acuerdo propuesto, 16 dic. 2026); Reuters, AP, Fortune y BleepingComputer
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <UhdPhoto dir={IMG} name="habitacion" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.42} tint={GB} />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 260px 60px rgba(66,133,244,0.28)" }} />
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
          textShadow: `0 5px 0 ${C.ink}, 0 0 34px ${GB}`,
        }}
      >
        GOOGLE ACEPTA PAGAR
      </div>
      <div style={{ marginTop: -4 }}>
        <MetalText text="1.000 M$" size={190} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={-100} glow={GB} />
      </div>
    </div>
    <div
      style={{
        position: "absolute",
        left: 100,
        top: 720,
        width: 880,
        height: 440,
        background: "radial-gradient(closest-side, rgba(6,11,24,0.82), rgba(6,11,24,0))",
      }}
    />
    <Stage3D left={40} top={730} width={1000} height={420} fov={30} camera={[0, 0.2, 10]} fade={0} accent={GB} light={GB_L}>
      <Hero3D at={-60} spin={0} float={0} position={[-1.9, 0, 0]} rotation={[0.05, 0.3, 0]}>
        <Logo3D slug="google" size={2.8} />
      </Hero3D>
      <Hero3D at={-60} spin={0} float={0} position={[2.0, 0, 0.2]} rotation={[0.05, -0.3, 0]}>
        <Logo3D slug="gemini" size={2.7} color={GEM} />
      </Hero3D>
      <Glow3D color={GB} size={8} position={[0, 0, -1.4]} opacity={0.5} />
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
          background: GB,
          padding: "0 36px 6px",
          borderRadius: 24,
          rotate: "-3deg",
          border: `6px solid ${C.ink}`,
          boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${GB}aa`,
          whiteSpace: "nowrap",
        }}
      >
        ¿GEMINI A NIÑOS?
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
        👶 MENORES DE 13 · RÉCORD EN EE. UU.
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
    Enter: scanBack,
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
    Enter: scanBack,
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
  dato: TRANS_SFX.scan,
  util: TRANS_SFX.scan,
  opinion: TRANS_SFX.scan,
  cierre: TRANS_SFX.scan,
};

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const cTap = at("cierre", "gemini") + 4; // = tapA de la escena (fGem + 8, con fGem = gemini - 4)
  const dCard = Math.max(sceneF("dato") + 78, at("dato", "google") - 2);
  return (
    <>
      {/* gancho: escáner + golpe, logo de Google, «1.000», «DE DÓLARES», «ACUSACIÓN», «GEMINI A NIÑOS», «¡SIN PERMISO!» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.scan} volume={0.42} />
      <Sfx at={2} src="pop" volume={0.26} />
      <Sfx at={at("hook", "1000") - 8} src="riser" volume={0.2} />
      <Sfx at={at("hook", "1000")} src="impact" volume={0.44} />
      <Sfx at={at("hook", "dolares") - 2} src="cash" volume={0.32} />
      <Sfx at={at("hook", "acusa") - 2} src="stamp" volume={0.32} />
      <Sfx at={at("hook", "gemini") - 2} src="blip" volume={0.26} />
      <Sfx at={at("hook", "permiso") - 2} src="stamp" volume={0.34} />
      {/* corte «scan» (escáner) en cada cambio de escena */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("dato") + 12} src="stamp" volume={0.4} />
      <Sfx at={at("dato", "menores") - 2} src="pop" volume={0.28} />
      <Sfx at={at("dato", "mayor") - 4} src="cash" volume={0.3} />
      <Sfx at={at("dato", "mayor")} src="impact" volume={0.4} />
      <Sfx at={at("dato", "privacidad") - 2} src="blip" volume={0.26} />
      <Sfx at={dCard} src="lock" volume={0.34} />
      <Sfx at={at("dato", "admite") - 2} src="pop" volume={0.28} />
      <Sfx at={at("dato", "borrara") - 2} src="whoosh_down" volume={0.32} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "family") - 2} src="pop" volume={0.3} />
      <Sfx at={at("util", "apagar")} src="tick" volume={0.4} />
      <Sfx at={at("util", "colegios") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "quitar") + 2} src="stamp" volume={0.32} />
      <Sfx at={at("util", "buscador") - 2} src="blip" volume={0.26} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "ninos") - 2} src="pop" volume={0.26} />
      <Sfx at={at("opinion", "apagada") - 2} src="impact" volume={0.38} />
      <Sfx at={at("opinion", "apagada") + 2} src="tick" volume={0.36} />
      <Sfx at={at("opinion", "serie") - 2} src="pop" volume={0.28} />
      <Sfx at={at("opinion", "reves") - 2} src="pop" volume={0.28} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 12} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "leo") - 6} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
