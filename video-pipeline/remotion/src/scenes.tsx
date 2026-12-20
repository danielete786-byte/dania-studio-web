/**
 * HISTORIA: «GTA 6 ya es el mayor lanzamiento de la historia en Estados Unidos, según los datos de Circana»
 * (Videojuegos · 20 dic 2026; el informe de Circana es del 17 dic.: en las últimas 24 h, domingo, no hubo nada más sólido).
 * - Circana, informe de noviembre de 2026 (EE. UU.), publicado el 17 dic. por su analista Mat Piscatella y recogido por
 *   GamesBeat, Inven Global, TweakTown y Video Games Chronicle: GTA VI es el mayor lanzamiento de videojuegos de la historia
 *   de EE. UU. en ventas en dólares, con solo 10 días a la venta en el periodo medido (del 1 al 28 nov.; salió el 19 nov.),
 *   y el más vendido de noviembre y de lo que va de 2026. El gasto total en videojuegos de EE. UU. (juegos, consolas y
 *   accesorios) fue de 7.140 millones de dólares, un 31 % más que en noviembre de 2025: el mejor noviembre registrado (el
 *   anterior, 6.970 millones en 2020). Circana no publica las copias vendidas ni la cifra en dólares del propio GTA VI.
 * - Detalle útil: en PC sigue sin fecha: Rockstar y Take-Two no han anunciado versión de PC; solo está en PS5 y Xbox Series.
 * - Opinión del canal, dicha como opinión: «con estas cifras, llegar a PC es cuestión de tiempo».
 *
 * Estilo v2 tematizado (ventas: cortes «bars» de gráfico; videojuegos: cortes «pixel»; en rosa videojuegos) y «publicación
 * útil»: fotos UHD generadas con IA en local (./img.sh: avenida tropical con neones al atardecer, playa de una ciudad
 * tropical desde el aire, gráfico holográfico que sube y un mando sobre monedas de oro; parallax 2.5D, photo.tsx); modelos
 * 3D (models3d.tsx): logo 3D de Rockstar Games (gancho y miniatura), gráfico de barras 3D noviembre 2025 frente a noviembre
 * 2026 (+31 %), monedas 3D con el monitor 3D del PC (opinión) y mando 3D (cierre); calendario de noviembre con los 10 días a
 * la venta, contador «7.140 M$», tarjetas de plataformas (PC sin fecha, PS5 y Xbox Series), tarjeta «MI OPINIÓN», toque en
 * SÍ y en NO y dos efectos gta-fx en español (sello «Récord de ventas · CONFIRMADO · Fuente: Circana (EE. UU.) · Datos
 * 1-28 nov. 2026 · GTA 6: el mayor lanzamiento de la historia en EE. UU.», variante 1, y misión «Lo útil · ¿Juegas en
 * PC? → GTA 6 sigue sin fecha: solo PS5 y Xbox Series»). Ojo: renderizar los gta-fx con
 * --variables '{"variant": "1", "bg": "none"}'.
 * Sin garras ni arañazos (no es una noticia de acción ni de monstruos).
 * Logos: node src/tools/logos.mjs rockstargames playstation xbox pc=mdi:desktop-tower-monitor
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Bars3D, Coins3D, Gamepad3D, Glow3D, Hero3D, Logo3D, Stage3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, makeEnter, PixelBurst, TargetMark, TRANS_SFX } from "./transitions";

const IMG = "2026-12-20-videojuegos"; // fotos de ./img.sh stories/2026-12-20-videojuegos (prompts en script.json → "imagenes")

const DATE = "20 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="VIDEOJUEGOS" date={DATE} />;
const PINK = "#FF2E88"; // rosa videojuegos
const PINK_L = "#FF8FC2";
const SUN_L = "#FFE3A3";
const R_YEL = "#FCAF17"; // amarillo de Rockstar Games
const STEEL = "#8A93A6";
const GOLD = "#FFD23F";
const GOLD_L = "#FFE99A";
const YES = "#2ECC71";
const YES_L = "#9BE7A9";
const NO = "#FF4D4D";
const NO_L = "#FF9C9C";
const GOLD_GRAD = `linear-gradient(180deg, #FFF6C9, ${GOLD})`;
const BG = "#12060e";

// transiciones del tema: «bars» (ventas, gráfico) y «pixel» (videojuegos), en rosa; alterna el sentido
const Open = makeEnter("bars", 1, PINK, PINK_L, -3);
const pixelIn = makeEnter("pixel", 1, PINK, PINK_L);
const barsUp = makeEnter("bars", 1, PINK, PINK_L);
const pixelBack = makeEnter("pixel", -1, PINK, PINK_L);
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
}> = ({ children, at, style, bg = "rgba(30,8,24,0.9)", border = PINK_L, size = 40, glow = PINK, color = "#fff" }) => {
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
  background: "linear-gradient(180deg, rgba(44,12,34,0.95), rgba(18,6,14,0.95))",
  border: `4px solid ${c}`,
  boxShadow: `0 10px 0 ${C.ink}, 0 0 40px ${c}55`,
});

const Sticker: React.FC<{ at: number; text: string; rotate?: number; size?: number; bg?: string; color?: string }> = ({
  at,
  text,
  rotate = 6,
  size = 44,
  bg = GOLD_GRAD,
  color = C.ink,
}) => (
  <Slam at={at} from={2.4} dur={5} rotate={10}>
    <div
      style={{
        fontFamily: FONT_HEAD,
        fontSize: size,
        lineHeight: 1.15,
        color,
        background: bg,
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

// cifra con separador de miles a la española (7140 → «7.140»)
const miles = (n: number) => (n >= 1000 ? `${Math.floor(n / 1000)}.${String(n % 1000).padStart(3, "0")}` : String(n));

// calendario de noviembre de 2026 (periodo que mide Circana: del 1 al 28); en «diez» se encienden los 10 días de GTA 6
const CW = 96; // ancho de celda
const CH = 58; // alto de celda
const CG = 8; // separación
const Calendar: React.FC<{ at: number; lit: number; left: number; top: number }> = ({ at, lit, left, top }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width: 7 * CW + 6 * CG + 44,
        borderRadius: 26,
        overflow: "hidden",
        ...card(PINK_L),
        opacity: frame >= at ? 1 : 0,
        scale: String(popSpring(frame, fps, at)),
      }}
    >
      <div
        style={{
          height: 66,
          background: PINK,
          color: "#fff",
          fontFamily: FONT_HEAD,
          fontSize: 44,
          lineHeight: "66px",
          textAlign: "center",
          letterSpacing: "0.05em",
        }}
      >
        📅 NOVIEMBRE 2026
      </div>
      <div style={{ padding: 22, display: "flex", flexWrap: "wrap", gap: CG, width: 7 * CW + 6 * CG + 44 }}>
        {Array.from({ length: 28 }, (_, i) => {
          const d = i + 1;
          const on = d >= 19 && frame >= lit + (d - 19) * 1.5;
          const pop = on ? interpolate(frame, [lit + (d - 19) * 1.5, lit + (d - 19) * 1.5 + 6], [1.25, 1], { ...clamp, easing: EASE_MOVE }) : 1;
          return (
            <div
              key={d}
              style={{
                position: "relative",
                zIndex: d === 19 ? 3 : 1,
                width: CW,
                height: CH,
                borderRadius: 12,
                background: on ? PINK : "rgba(255,255,255,0.08)",
                boxShadow: on ? `0 0 22px ${PINK}` : "none",
                color: on ? "#fff" : "rgba(255,255,255,0.55)",
                fontFamily: FONT_BODY,
                fontWeight: 900,
                fontSize: 28,
                lineHeight: `${CH}px`,
                textAlign: "center",
                scale: String(pop),
              }}
            >
              {d}
              {d === 19 && on ? (
                <div
                  style={{
                    position: "absolute",
                    left: 50,
                    top: -16,
                    fontFamily: FONT_HEAD,
                    fontSize: 22,
                    lineHeight: 1.1,
                    color: C.ink,
                    background: GOLD_GRAD,
                    padding: "1px 8px 2px",
                    borderRadius: 8,
                    rotate: "8deg",
                    whiteSpace: "nowrap",
                    border: `2px solid ${C.ink}`,
                  }}
                >
                  SALE GTA 6
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// tarjeta de plataforma (lo útil): logo, nombre y sello «SIN FECHA» o «YA ESTÁ»
const Platform: React.FC<{ at: number; stampAt: number; left: number; slug: string; name: string; ok: boolean; rotate: number }> = ({
  at,
  stampAt,
  left,
  slug,
  name,
  ok,
  rotate,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = ok ? YES : NO;
  return (
    <div
      style={{
        position: "absolute",
        left,
        top: 772,
        width: 264,
        height: 310,
        borderRadius: 28,
        ...card(ok ? YES_L : NO_L),
        opacity: frame >= at ? 1 : 0,
        scale: String(popSpring(frame, fps, at)),
        rotate: `${rotate}deg`,
      }}
    >
      <div style={{ display: "flex", justifyContent: "center", marginTop: 30, height: 100, alignItems: "center" }}>
        <BrandLogo slug={slug} size={92} color="#FFFFFF" />
      </div>
      <div
        style={{
          marginTop: 10,
          textAlign: "center",
          fontFamily: FONT_HEAD,
          fontSize: 50,
          color: "#fff",
          whiteSpace: "nowrap",
          textShadow: `0 4px 0 ${C.ink}`,
        }}
      >
        {name}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 26, display: "flex", justifyContent: "center", opacity: frame >= stampAt ? 1 : 0 }}>
        <Slam at={stampAt} from={2.4} dur={5} rotate={ok ? 6 : -10}>
          <div
            style={{
              fontFamily: FONT_HEAD,
              fontSize: 38,
              whiteSpace: "nowrap",
              color: c,
              background: "rgba(255,255,255,0.94)",
              border: `5px solid ${c}`,
              borderRadius: 12,
              padding: "0 12px 2px",
              rotate: ok ? "-3deg" : "-7deg",
              boxShadow: `0 6px 0 ${C.ink}, 0 0 26px ${c}`,
            }}
          >
            {ok ? "✅ YA ESTÁ" : "❌ SIN FECHA"}
          </div>
        </Slam>
      </div>
    </div>
  );
};

// =====================================================================
// 1. GANCHO — se abre con las barras «bars» rosas sobre la avenida tropical: el logo 3D de Rockstar Games; cae «GTA 6»
//    metálico (atardecer) desde el primer fotograma; en «mayor» onda y destello; «EL MAYOR LANZAMIENTO», «DE LA HISTORIA
//    EN 🇺🇸 EE. UU.» y la pegatina «📊 DATOS DE CIRCANA»
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const fMay = Math.max(6, w("mayor") - 2);
  const fLan = w("lanzamiento") - 2;
  const fHis = w("historia") - 2;
  const fEst = w("estados") - 2;
  const fCir = w("circana") - 2;
  const shA = useShake(fMay + 2, 10, 14);
  const z = punch(frame, fps, fMay + 2, 0.045) * punch(frame, fps, fCir + 2, 0.02);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x}px ${shA.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="avenida" dur={dur} zoom={[1.08, 1.24]} par={[-30, 28]} dim={0.5} tint={PINK} />
          <Glint at={fMay + 2} color={PINK_L} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* qué: ventas de videojuegos en EE. UU. */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
          <Pill at={2} size={40} border="#ffffff" glow={PINK}>
            📊 VENTAS · <span style={{ color: PINK_L }}>🇺🇸 EE. UU.</span>
          </Pill>
        </div>
        {/* logo 3D de Rockstar Games (da una vuelta en «mayor») */}
        <Stage3D top={318} height={400} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={SUN_L}>
          <Hero3D at={-4} spin={0} sway={0.4} float={0.06} turn={-1.4} flips={[fMay + 2]}>
            <Logo3D slug="rockstargames" size={3.3} color={R_YEL} />
          </Hero3D>
          <Glow3D color={PINK} size={6} position={[0, 0, -1.4]} opacity={0.45} />
        </Stage3D>
        {/* «GTA 6» cae (es la primera palabra) */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 700,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div style={{ position: "relative" }}>
            <Starburst at={fMay + 2} r={280} color={SUN_L} />
            <Slam at={1} from={2.2} dur={6}>
              <MetalText text="GTA 6" size={200} top={SUN_L} mid={PINK_L} bot={PINK} shineAt={fMay + 4} glow={PINK} />
            </Slam>
          </div>
        </div>
        <Shockwave at={fMay + 2} x={540} y={815} color={PINK_L} max={460} width={18} />
        <WhiteFlash at={fMay + 2} peak={0.22} />
        <Sparks at={fMay + 2} x={540} y={815} n={24} seed="vj20s" speed={22} colors={["#FFFFFF", PINK_L, SUN_L]} />
        {/* «el mayor lanzamiento» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 960 }}>
          <Pill at={fMay} size={50} border={GOLD_L} glow={GOLD}>
            🏆 EL MAYOR
            <span style={{ color: GOLD, opacity: frame >= fLan ? 1 : 0.12 }}>LANZAMIENTO</span>
          </Pill>
        </div>
        {/* «de la historia en Estados Unidos» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1074 }}>
          <Pill at={fHis} size={42} border="#ffffff" glow={PINK}>
            📜 DE LA HISTORIA
            <span style={{ color: PINK_L, opacity: frame >= fEst ? 1 : 0.12 }}>EN 🇺🇸 EE. UU.</span>
          </Pill>
        </div>
        <div style={{ position: "absolute", left: 96, top: 612, opacity: frame >= fCir ? 1 : 0 }}>
          <Sticker at={fCir} text="📊 DATOS DE CIRCANA" rotate={-7} />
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
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro rosa sobre la playa desenfocada)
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
        <UhdPhoto dir={IMG} name="playa" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={PINK} />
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
          <circle cx="280" cy="280" r={R + 24} fill="#1e0716" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#3a1230" strokeWidth="34" />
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
// 3. EL DATO — calendario de noviembre: en «diez» se encienden los 10 días de GTA 6 (del 19 al 28; Circana mide del 1 al
//    28); sello gta-fx «Récord de ventas · CONFIRMADO · Circana»; luego «EL MEJOR NOVIEMBRE REGISTRADO»: barras 3D
//    noviembre 2025 frente a noviembre 2026 con flecha que sube, contador «7.140 M$» y «▲ +31 %»
// =====================================================================
const Dato: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("dato", q, startMs, n);
  const fDiez = Math.max(4, w("10") - 2);
  const fVen = w("venta") - 2;
  const fMej = w("mejor") - 2;
  const fNov = w("noviembre") - 2;
  const fCifra = w("7140") - 2;
  const f31 = w("31") - 2;
  // el sello gta-fx entero (entra, se lee y se funde solo en ~76 fotogramas), al empezar el dato: confirma el titular
  const stampFrom = 4;
  const stampLen = Math.max(1, Math.min(76, dur - stampFrom));
  const out1 = interpolate(frame, [fMej - 6, fMej + 2], [1, 0], { ...clamp, easing: EASE_MOVE }); // fase 1 se va en «mejor»
  const sh = useShake(fDiez + 2, 8, 12);
  const sh2 = useShake(fCifra + 16, 8, 10);
  const n = Math.round(interpolate(frame, [fCifra, fCifra + 18], [0, 7140], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const bars = [
    { x: 540 - 165, name: "NOV. 2025", c: STEEL, at: fNov + 2 },
    { x: 540 + 165, name: "NOV. 2026", c: PINK, at: fNov + 10 },
  ];
  return (
    <AbsoluteFill
      style={{
        translate: `${sh.x + sh2.x}px ${sh.y + sh2.y}px`,
        scale: String(punch(frame, fps, fDiez + 2, 0.03) * punch(frame, fps, fCifra + 16, 0.025)),
      }}
    >
      <UhdPhoto dir={IMG} name="grafica" dur={dur} zoom={[1.12, 1.26]} par={[-24, 24]} dim={0.55} tint={PINK} />
      <AiImageNote top={192} />
      <Bar active={1} />
      {/* fase 1: 10 días a la venta */}
      {out1 > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: out1, translate: `0 ${(1 - out1) * -60}px` }}>
          <Calendar at={0} lit={fDiez} left={160} top={268} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 688 }}>
            <Pill at={fDiez + 4} size={44} border={GOLD_L} glow={GOLD}>
              🎮 SOLO <span style={{ color: GOLD }}>10 DÍAS</span>
              <span style={{ opacity: frame >= fVen ? 1 : 0.12 }}>A LA VENTA</span>
            </Pill>
          </div>
        </div>
      ) : null}
      {/* sello gta-fx traducido: «Récord de ventas · CONFIRMADO · Fuente: Circana (EE. UU.) · Datos 1-28 nov. 2026» */}
      <GtaFx
        name="vj20-sello"
        from={stampFrom}
        durationInFrames={stampLen}
        style={{
          scale: "0.7",
          transformOrigin: "66px 1413px",
          translate: "0 -118px",
        }}
      />
      {/* fase 2: el mejor noviembre registrado */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
        <Pill at={fMej} size={44} border={GOLD_L} glow={GOLD}>
          🏆 EL MEJOR <span style={{ color: GOLD, opacity: frame >= fNov ? 1 : 0.12 }}>NOVIEMBRE REGISTRADO</span>
        </Pill>
      </div>
      {frame >= fNov ? (
        <Stage3D top={300} height={500} fov={30} camera={[0, 1.9, 8.5]} lookAt={[0, 1.5, 0]} fade={0} accent={PINK} light={PINK_L}>
          <Hero3D at={fNov} spin={0} float={0} turn={0} sway={0.12}>
            <Bars3D at={fNov + 2} stagger={8} values={[1 / 1.31, 1]} colors={[STEEL, PINK]} maxH={2.6} gap={3} barW={1.3} arrow="up" />
          </Hero3D>
        </Stage3D>
      ) : null}
      {bars.map((b) => (
        <div
          key={b.name}
          style={{
            position: "absolute",
            left: b.x - 150,
            width: 300,
            top: 790,
            textAlign: "center",
            fontFamily: FONT_HEAD,
            fontSize: 46,
            color: b.c === PINK ? PINK_L : "#D5DAE4",
            textShadow: `0 4px 0 ${C.ink}`,
            opacity: frame >= b.at ? 1 : 0,
            scale: String(popSpring(frame, fps, b.at)),
          }}
        >
          {b.name}
        </div>
      ))}
      {/* «▲ +31 %» junto a la barra de 2026 */}
      <div style={{ position: "absolute", left: 770, top: 380, opacity: frame >= f31 ? 1 : 0 }}>
        <Sticker at={f31} text="▲ +31 %" rotate={8} size={58} bg={`linear-gradient(180deg, ${YES_L}, ${YES})`} />
      </div>
      {/* contador «7.140 M$» */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 862,
          display: "flex",
          justifyContent: "center",
          opacity: frame >= fCifra ? 1 : 0,
        }}
      >
        <div style={{ position: "relative" }}>
          <Starburst at={fCifra + 16} r={260} color={GOLD_L} />
          <MetalText text={`${miles(n)} M$`} size={150} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fCifra + 18} glow={PINK} />
        </div>
      </div>
      <Sparks at={fCifra + 16} x={540} y={940} n={26} seed="vj20c" speed={22} colors={["#FFFFFF", GOLD_L, PINK_L]} />
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 1050,
          textAlign: "center",
          fontFamily: FONT_BODY,
          fontWeight: 800,
          fontSize: 27,
          lineHeight: 1.3,
          color: "rgba(255,255,255,0.88)",
          textShadow: `0 2px 0 ${C.ink}`,
          opacity: frame >= fCifra + 4 ? 1 : 0,
        }}
      >
        Gasto en videojuegos en EE. UU. en noviembre (juegos, consolas y accesorios) · Circana
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — misión gta-fx «Lo útil · ¿Juegas en PC? → GTA 6 sigue sin fecha: solo PS5 y Xbox Series»; tarjetas de
//    plataforma: PC «❌ SIN FECHA» (con diana), PS5 y Xbox Series «✅ YA ESTÁ»
// =====================================================================
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("util", q, startMs, n);
  const fUti = Math.max(0, w("util") - 2);
  const fPc = w("pc") - 2;
  const fSin = w("sin") - 2;
  const fPs = w("ps5") - 2;
  const fXb = w("xbox") - 2;
  const fSer = w("series") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const fxEnd = fxFrom + fxLen;
  const sh = useShake(fSin + 4, 8, 12);
  return (
    <AbsoluteFill
      style={{
        translate: `${sh.x}px ${sh.y}px`,
        scale: String(punch(frame, fps, fSin + 4, 0.03)),
      }}
    >
      <UhdPhoto dir={IMG} name="playa" dur={dur} zoom={[1.15, 1.3]} par={[24, -24]} dim={0.6} tint={PINK} />
      <AiImageNote top={192} />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
        <Pill at={fxEnd - 4} size={44} border={GOLD_L} glow={GOLD}>
          📌 LO ÚTIL
        </Pill>
      </div>
      {/* misión gta-fx traducida: «Lo útil · ¿Juegas en PC?» → «GTA 6 sigue sin fecha: solo PS5 y Xbox Series» */}
      <GtaFx name="vj20-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      <Platform at={fPc} stampAt={fSin} left={110} slug="pc" name="PC" ok={false} rotate={-3} />
      <Platform at={fPs} stampAt={fPs + 6} left={394} slug="playstation" name="PS5" ok rotate={1} />
      <Platform at={fXb} stampAt={fSer + 2} left={678} slug="xbox" name="XBOX SERIES" ok rotate={3} />
      <TargetMark at={fSin + 2} size={370} color={NO} light="#ffffff" style={{ left: 242 - 185, top: 927 - 185 }} />
      <PixelBurst at={fSer + 4} x={810} y={930} seed="vj20p" n={20} colors={["#FFFFFF", PINK_L, YES_L]} />
      {/* cuando se va la misión gta-fx, el resumen ocupa su sitio */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 640 }}>
        <Pill at={Math.max(fSer + 8, fxEnd - 6)} size={36} border="#ffffff" glow={PINK}>
          🗓️ PC: <span style={{ color: PINK_L }}>SIN FECHA OFICIAL, POR AHORA</span>
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — «con estas cifras, llegar a PC es cuestión de tiempo»: monedas 3D que caen («CON ESTAS CIFRAS»), el
//    monitor 3D del PC que da una vuelta («LLEGAR A PC») y «CUESTIÓN DE TIEMPO» metálico con reloj de arena
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("opinion", q, startMs, n);
  const fCif = w("cifras") - 2;
  const fLle = w("llegar") - 2;
  const fCue = w("cuestion") - 2;
  const shP = useShake(fCue + 2, 9, 12);
  const sand = interpolate(frame, [fCue + 4, fCue + 16], [0, 180], { ...clamp, easing: EASE_MOVE });
  return (
    <AbsoluteFill
      style={{
        translate: `${shP.x}px ${shP.y}px`,
        scale: String(punch(frame, fps, fCue + 2, 0.03)),
      }}
    >
      <AbsoluteFill style={{ filter: "blur(3px)", scale: "1.05" }}>
        <UhdPhoto dir={IMG} name="mando" dur={dur} zoom={[1.15, 1.28]} par={[0, 0]} dim={0.58} tint={PINK} />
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
      {/* monedas 3D (las cifras) y el monitor 3D del PC */}
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 350,
          width: 800,
          height: 420,
          background: "radial-gradient(closest-side, rgba(18,6,14,0.7), rgba(18,6,14,0))",
        }}
      />
      <Stage3D top={340} height={430} fov={30} camera={[0, 0.5, 8]} lookAt={[0, 0, 0]} fade={0} accent={PINK} light={PINK_L}>
        {frame >= fCif - 2 ? (
          <Hero3D at={fCif - 2} spin={0} float={0} turn={-0.5} sway={0.15} scale={1.15} position={[-2.1, -1.5, 0]} rotation={[0.25, 0, 0]}>
            <Coins3D stacks={[4, 6, 8]} at={fCif - 2} stagger={1} symbol="$" spacing={1.25} />
          </Hero3D>
        ) : null}
        {frame >= fLle - 4 ? (
          <Hero3D at={fLle - 4} spin={0} sway={0.35} float={0.05} turn={-1.2} flips={[fCue + 2]} position={[2.1, 0.25, 0]}>
            <Logo3D slug="pc" size={3.4} color={PINK_L} />
          </Hero3D>
        ) : null}
        <Glow3D color={PINK} size={7} position={[0, 0, -1.4]} opacity={0.4} />
      </Stage3D>
      <div style={{ position: "absolute", left: 0, right: 0, top: 790 }}>
        <Pill at={fCif} size={46} border={GOLD_L} glow={GOLD}>
          💰 CON <span style={{ color: GOLD }}>ESTAS CIFRAS</span>
        </Pill>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 890 }}>
        <Pill at={fLle} size={46} border={PINK_L} glow={PINK}>
          🖥️ LLEGAR A <span style={{ color: PINK_L }}>PC</span>
        </Pill>
      </div>
      {/* «es cuestión de tiempo» */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 990,
          display: "flex",
          justifyContent: "center",
          opacity: frame >= fCue ? 1 : 0,
        }}
      >
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 10 }}>
          <Starburst at={fCue + 2} r={240} color={GOLD_L} />
          <div style={{ fontSize: 86, rotate: `${sand}deg` }}>⏳</div>
          <Slam at={fCue} from={2.2} dur={6}>
            <MetalText text="CUESTIÓN DE TIEMPO" size={96} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fCue + 6} glow={PINK} />
          </Slam>
        </div>
      </div>
      <Shockwave at={fCue + 2} x={540} y={1050} color={GOLD_L} max={420} width={18} />
      <Sparks at={fCue + 2} x={540} y={1050} n={22} seed="vj20o" speed={20} colors={["#FFFFFF", GOLD_L, PINK_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — «¿Ya te has comprado GTA 6? Te leo en comentarios» (la avenida tropical), el mando 3D que pulsa sus
//    botones en cada toque, toque en SÍ y en NO
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("cierre", q, startMs, n);
  const fCom0 = w("comprado") - 4;
  const fG = w("gta") - 4;
  const fTe = w("leo") - 6;
  const fCom = w("comentarios");
  const tapA = fG + 8; // toca el SÍ
  const tapB = tapA + 12; // y el NO: no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fG - 2, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fG - 2, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  const line2 = Math.max(2, Math.min(fCom0 + 6, fG));
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="avenida" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.6} tint={PINK} />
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
          ¿Ya te has comprado
        </MaskLine>
        <MaskLine
          delay={line2}
          size={96}
          color={PINK_L}
          shadow={C.ink}
          style={{
            paddingTop: 22,
            marginTop: -22,
            opacity: frame > line2 ? 1 : 0,
          }}
        >
          GTA 6?
        </MaskLine>
      </div>
      {/* el mando 3D pulsa sus botones en cada toque */}
      <Stage3D top={478} height={400} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={PINK_L}>
        <Hero3D at={-4} spin={0} sway={0.4} float={0.05} turn={-0.9} scale={1.3} rotation={[0.25, 0, 0]}>
          <Gamepad3D at={-4} accent={PINK} press={[tapA, tapB]} />
        </Hero3D>
        <Glow3D color={PINK} size={6} position={[0, 0, -1.4]} opacity={0.4} />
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
      {frame >= fG - 2 && frame < tapB + 16 ? (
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
        Fuentes: Circana (EE. UU., noviembre de 2026; Mat Piscatella, 17 dic. 2026) vía GamesBeat, Inven Global y TweakTown; plataformas: Rockstar Games
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <UhdPhoto dir={IMG} name="avenida" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.42} tint={PINK} />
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
          fontSize: 66,
          letterSpacing: "0.04em",
          color: "#FFFFFF",
          textShadow: `0 5px 0 ${C.ink}, 0 0 34px ${PINK}`,
        }}
      >
        RÉCORD HISTÓRICO
      </div>
      <div style={{ marginTop: -4 }}>
        <MetalText text="GTA 6" size={210} top={SUN_L} mid={PINK_L} bot={PINK} shineAt={-100} glow={PINK} />
      </div>
    </div>
    <Stage3D left={40} top={720} width={1000} height={430} fov={30} camera={[0, 0.2, 10]} fade={0} accent={PINK} light={SUN_L}>
      <Hero3D at={-60} spin={0} float={0} tilt={-0.15} rotation={[0, 0.35, 0]}>
        <Logo3D slug="rockstargames" size={3.4} color={R_YEL} />
      </Hero3D>
      <Glow3D color={PINK} size={7} position={[0, 0, -1.4]} opacity={0.45} />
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
          background: PINK,
          padding: "0 36px 6px",
          borderRadius: 24,
          rotate: "-3deg",
          border: `6px solid ${C.ink}`,
          boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${PINK}aa`,
          whiteSpace: "nowrap",
        }}
      >
        EL MAYOR LANZAMIENTO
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
        DE LA HISTORIA EN 🇺🇸 EE. UU.
      </div>
    </div>
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1440,
        textAlign: "center",
        fontFamily: FONT_BODY,
        fontWeight: 900,
        fontSize: 40,
        color: "#fff",
        textShadow: `0 3px 0 ${C.ink}`,
      }}
    >
      📊 SEGÚN LOS DATOS DE CIRCANA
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
    Enter: pixelIn,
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
    Enter: pixelBack,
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
    Enter: pixelIn,
    overlap: TEAR,
    sfx: null,
  },
];

const CUT_SFX: Record<string, string> = {
  lema: TRANS_SFX.pixel,
  dato: TRANS_SFX.bars,
  util: TRANS_SFX.pixel,
  opinion: TRANS_SFX.bars,
  cierre: TRANS_SFX.pixel,
};

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const cTap = at("cierre", "gta") + 4; // = tapA de la escena (fG + 8, con fG = gta - 4)
  const dStamp = sceneF("dato") + 4; // = stampFrom de la escena
  return (
    <>
      {/* gancho: barras + golpe, «GTA 6», «EL MAYOR LANZAMIENTO», «DE LA HISTORIA EN EE. UU.», «DATOS DE CIRCANA» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.bars} volume={0.42} />
      <Sfx at={2} src="pop" volume={0.26} />
      <Sfx at={at("hook", "mayor") - 8} src="riser" volume={0.2} />
      <Sfx at={at("hook", "mayor")} src="impact" volume={0.44} />
      <Sfx at={at("hook", "lanzamiento") - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("hook", "historia") - 2} src="pop" volume={0.28} />
      <Sfx at={at("hook", "estados") - 2} src="blip" volume={0.24} />
      <Sfx at={at("hook", "circana") - 2} src="stamp" volume={0.34} />
      {/* cortes «pixel» y «bars» en cada cambio de escena */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={at("dato", "10") - 2} src="tick" volume={0.32} />
      <Sfx at={at("dato", "10") + 2} src="pop" volume={0.26} />
      <Sfx at={at("dato", "venta") - 2} src="pop" volume={0.26} />
      <Sfx at={dStamp + 12} src="stamp" volume={0.42} />
      <Sfx at={at("dato", "mejor") - 2} src="pop" volume={0.3} />
      <Sfx at={at("dato", "noviembre")} src="riser" volume={0.22} />
      <Sfx at={at("dato", "7140") - 2} src="tick" volume={0.26} />
      <Sfx at={at("dato", "7140") + 14} src="cash" volume={0.4} />
      <Sfx at={at("dato", "31") - 2} src="ding" volume={0.3} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "pc") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "sin") - 2} src="stamp" volume={0.36} />
      <Sfx at={at("util", "ps5") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "xbox") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "series") + 2} src="blip" volume={0.28} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "cifras") - 2} src="cash" volume={0.34} />
      <Sfx at={at("opinion", "llegar") - 4} src="whoosh" volume={0.28} />
      <Sfx at={at("opinion", "cuestion") - 2} src="impact" volume={0.38} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 12} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "leo") - 6} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
