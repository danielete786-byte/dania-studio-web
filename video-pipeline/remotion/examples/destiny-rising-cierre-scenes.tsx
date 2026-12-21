/**
 * HISTORIA: «NetEase cierra Destiny: Rising, el Destiny para móviles» (videojuegos · 21 dic 2026).
 * - NetEase lo anunció con un aviso dentro del juego (21 dic. 2026): ya ha quitado el juego de la App Store y de Google
 *   Play, ha desactivado los registros nuevos y las compras dentro del juego, y apagará los servidores el 21 de febrero de
 *   2027 a las 23:00 hora del Pacífico (22 feb. a las 7:00 UTC, las 8:00 en España). La temporada 7, «Season of
 *   Afterglow», es la última y empieza tras el mantenimiento del 24 dic. El aviso no da motivos ni habla de reembolsos.
 *   Destiny: Rising es el juego para móviles del universo Destiny de Bungie, desarrollado por NetEase; salió en 2025 y
 *   cierra menos de dos años después (Notebookcheck, Gamereactor, GameSpot, mobilegamer.biz, gagadget).
 * - Detalle útil: si lo juegas, la última temporada llega el 24 dic. y el cierre en España es el 22 feb. a las 8:00.
 * - Opinión del canal, dicha como opinión: «otro aviso de que, en los juegos como servicio, nada es para siempre».
 *
 * Estilo v2 tematizado (un cierre: cortes «bars» de velas que caen, en rosa videojuegos) y «publicación útil»: fotos UHD
 * generadas con IA en local (./img.sh: un móvil apagado y agrietado bajo la lluvia, una sala de servidores que se apaga y
 * una ciudad de ciencia ficción abandonada; parallax 2.5D, photo.tsx); modelos 3D (models3d.tsx): el logo real de Bungie
 * en 3D (gancho y miniatura; NetEase no está en ningún paquete de logos, va escrito), los servidores 3D que se apagan
 * (dato), el mando 3D de los juegos como servicio (opinión) y las monedas 3D del dinero gastado (cierre); las tres cosas
 * que ya han cambiado (fuera de las tiendas con los logos reales de App Store y Google Play, sin compras, servidores), el
 * calendario útil (24 dic. y 22 feb. a las 8:00), tarjeta «MI OPINIÓN», toque en SÍ y en NO y dos efectos gta-fx en
 * español (sello «Fuente · NetEase (aviso en el juego) · Anuncio oficial · 21 dic. 2026 · Confirmado», variante 1, y
 * misión «Lo útil · Cuenta atrás → Cierre: 22 feb., 8:00 (hora de España)»). Ojo: renderizar los gta-fx con
 * --variables '{"variant": "1", "bg": "none"}'.
 * Sin garras ni arañazos (no es una noticia de acción ni de monstruos).
 * Logos: node src/tools/logos.mjs bungie appstore googleplay
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Coins3D, Gamepad3D, Glow3D, Hero3D, Logo3D, Server3D, Stage3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { ArrowMark, CircleMark, makeEnter, TargetMark, TRANS_SFX } from "./transitions";

const IMG = "2026-12-21-videojuegos";

const DATE = "21 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="VIDEOJUEGOS" date={DATE} />;
const PK = "#FF2E88"; // rosa videojuegos
const PK_L = "#FF8FC2";
const GOLD = "#FFD23F";
const GOLD_L = "#FFE99A";
const YES = "#2ECC71";
const YES_L = "#9BE7A9";
const NO = "#FF4D4D";
const NO_L = "#FF9C9C";
const GOLD_GRAD = `linear-gradient(180deg, #FFF6C9, ${GOLD})`;
const BG = "#0d0610";

// transiciones del tema: «bars» (un cierre) en rosa; casi siempre caen (-1)
const Open = makeEnter("bars", 1, PK, PK_L, -3);
const barsDown = makeEnter("bars", -1, PK, PK_L);
const barsUp = makeEnter("bars", 1, PK, PK_L);

const Pill: React.FC<{
  children: React.ReactNode;
  at: number;
  style?: React.CSSProperties;
  bg?: string;
  border?: string;
  size?: number;
  glow?: string;
  color?: string;
}> = ({ children, at, style, bg = "rgba(24,8,22,0.9)", border = PK_L, size = 40, glow = PK, color = "#fff" }) => {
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
  background: "linear-gradient(180deg, rgba(40,12,36,0.95), rgba(13,6,16,0.95))",
  border: `4px solid ${c}`,
  boxShadow: `0 10px 0 ${C.ink}, 0 0 40px ${c}55`,
});

// sello rojo «✖» / «⏻» que cae sobre una fila
const RedStamp: React.FC<{ at: number; text: string; size?: number; rotate?: number }> = ({ at, text, size = 44, rotate = -8 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ opacity: frame >= at ? 1 : 0 }}>
      <Slam at={at} from={2.4} dur={5} rotate={-12}>
        <div
          style={{
            fontFamily: FONT_HEAD,
            fontSize: size,
            whiteSpace: "nowrap",
            color: NO,
            border: `5px solid ${NO}`,
            borderRadius: 12,
            padding: "0 14px 2px",
            rotate: `${rotate}deg`,
            background: "rgba(255,255,255,0.94)",
            boxShadow: `0 0 30px ${NO}88`,
          }}
        >
          {text}
        </div>
      </Slam>
    </div>
  );
};

// =====================================================================
// 1. GANCHO — se abre con las barras rosas sobre el móvil apagado: «🎮 NETEASE», el sello «⛔ CIERRA», el logo real de
//    Bungie en 3D (el universo Destiny), cae «DESTINY: RISING» metálico con onda, chispas y destello, «📱 EL DESTINY PARA
//    MÓVILES» y «⏳ MENOS DE 2 AÑOS DESPUÉS DE SALIR»
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const fCie = Math.max(3, w("cierra") - 2);
  const fDes = w("destiny") - 2;
  const fDes2 = w("destiny", 1) - 2;
  const fMov = w("moviles") - 2;
  const fMen = w("menos") - 2;
  const fSal = w("salir") - 2;
  const shA = useShake(fDes + 2, 10, 14);
  const z = punch(frame, fps, fCie + 2, 0.03) * punch(frame, fps, fDes + 2, 0.05);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x}px ${shA.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="movil" dur={dur} zoom={[1.08, 1.24]} par={[-30, 28]} dim={0.5} tint={PK} />
          <Glint at={fDes + 2} color={PK_L} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* quién lo cierra: NetEase (sin logo en ningún paquete: va escrito) */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
          <Pill at={0} size={42} border="#ffffff" glow={PK}>
            🎮 <span style={{ color: PK_L }}>NETEASE</span>
          </Pill>
        </div>
        {/* el logo real de Bungie en 3D: el universo Destiny */}
        <div
          style={{
            position: "absolute",
            left: 240,
            top: 330,
            width: 600,
            height: 360,
            background: "radial-gradient(closest-side, rgba(13,6,16,0.6), rgba(13,6,16,0))",
          }}
        />
        <Stage3D top={318} height={360} fov={30} camera={[0, 0, 10]} fade={0} accent={PK} light={PK_L}>
          <Hero3D at={-4} spin={0} sway={0.4} float={0.06} turn={-1.2} flips={[fDes + 2]}>
            <Logo3D slug="bungie" size={3.0} material="chrome" />
          </Hero3D>
          <Glow3D color={PK} size={6} position={[0, 0, -1.4]} opacity={0.45} />
        </Stage3D>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 676,
            textAlign: "center",
            fontFamily: FONT_BODY,
            fontWeight: 900,
            fontSize: 26,
            letterSpacing: "0.12em",
            color: "#ffffffcc",
            textShadow: `0 2px 0 ${C.ink}`,
            opacity: interpolate(frame, [6, 14], [0, 1], clamp),
          }}
        >
          UNIVERSO DESTINY · BUNGIE
        </div>
        {/* «cierra»: sello rojo */}
        <div style={{ position: "absolute", left: 690, top: 420 }}>
          <RedStamp at={fCie} text="⛔ CIERRA" size={62} rotate={8} />
        </div>
        {/* «DESTINY: RISING» cae */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 730,
            display: "flex",
            justifyContent: "center",
            opacity: frame >= fDes ? 1 : 0,
          }}
        >
          <div style={{ position: "relative" }}>
            <Starburst at={fDes + 2} r={300} color={PK_L} />
            <Slam at={fDes} from={2.2} dur={6}>
              <MetalText text="DESTINY: RISING" size={124} top="#FFFFFF" mid={PK_L} bot={PK} shineAt={fDes + 6} glow={PK} />
            </Slam>
          </div>
        </div>
        <Shockwave at={fDes + 2} x={540} y={810} color={PK_L} max={480} width={18} />
        <WhiteFlash at={fDes + 2} peak={0.22} />
        <Sparks at={fDes + 2} x={540} y={810} n={26} seed="vj21s" speed={22} colors={["#FFFFFF", PK_L, GOLD_L]} />
        {/* «el Destiny para móviles» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 962 }}>
          <Pill at={fDes2} size={46} border={PK_L} glow={PK}>
            📱 EL DESTINY PARA
            <span style={{ color: PK_L, opacity: frame >= fMov ? 1 : 0.12 }}>MÓVILES</span>
          </Pill>
        </div>
        {/* «menos de dos años después de salir» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1074 }}>
          <Pill at={fMen} size={40} border={GOLD_L} glow={GOLD}>
            ⏳ MENOS DE 2 AÑOS
            <span style={{ color: GOLD, opacity: frame >= fSal ? 1 : 0.12 }}>DESPUÉS DE SALIR</span>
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
        <HookBadge label="ÚLTIMA HORA" date="21 DIC 2026" />
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro rosa sobre los servidores desenfocados)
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
        <UhdPhoto dir={IMG} name="servidores" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={PK} />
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
          <circle cx="280" cy="280" r={R + 24} fill="#1a0a1a" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#3a1236" strokeWidth="34" />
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
// 3. EL DATO — sobre la ciudad abandonada, las tres cosas que ya han cambiado: «🛒 FUERA DE LAS TIENDAS» (logos reales
//    de App Store y Google Play) ✖, «💳 SIN COMPRAS DENTRO» ✖ y «🖥️ SERVIDORES» ⏻ FEBRERO; sello gta-fx «Fuente · NetEase
//    (aviso en el juego) · 21 dic. 2026 · Confirmado»; después, los servidores 3D que se apagan con «⏻ SE APAGAN EN FEBRERO»
// =====================================================================
const Dato: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("dato", q, startMs, n);
  const fQui = Math.max(2, w("quitado") - 2);
  const fTie = w("tiendas") - 2;
  const fCom = w("comprar") - 2;
  const fDen = w("dentro") - 2;
  const fSer = w("servidores") - 2;
  const fApa = w("apagan") - 2;
  const fFeb = w("febrero") - 2;
  // el sello gta-fx (se lee y se funde solo) desde «tiendas» y antes de que entren los servidores 3D
  const stampFrom = fTie + 2;
  const stampLen = Math.max(30, Math.min(76, fSer - 4 - stampFrom));
  // fase 2: los servidores 3D (desde «servidores»)
  const in2 = interpolate(frame, [fSer - 2, fSer + 6], [0, 1], clamp);
  const off = frame >= fApa + 4; // las luces se apagan
  const sh = useShake(fTie + 4, 8, 12);
  const sh2 = useShake(fApa + 4, 9, 12);
  const ROWS: { at: number; mark: number; icon: string; t: React.ReactNode; stamp: string }[] = [
    {
      at: fQui,
      mark: fTie + 4,
      icon: "🛒",
      t: (
        <>
          FUERA DE LAS TIENDAS
          <BrandLogo slug="appstore" size={42} color="#ffffff" />
          <BrandLogo slug="googleplay" size={40} color="#ffffff" />
        </>
      ),
      stamp: "✖",
    },
    { at: fCom, mark: fDen + 2, icon: "💳", t: "SIN COMPRAS DENTRO", stamp: "✖" },
    { at: fSer, mark: fFeb + 2, icon: "🖥️", t: "SERVIDORES", stamp: "⏻ FEBRERO" },
  ];
  return (
    <AbsoluteFill
      style={{
        translate: `${sh.x + sh2.x}px ${sh.y + sh2.y}px`,
        scale: String(punch(frame, fps, fTie + 4, 0.03) * punch(frame, fps, fApa + 4, 0.03)),
      }}
    >
      <UhdPhoto dir={IMG} name="ciudad" dur={dur} zoom={[1.16, 1.3]} par={[-24, 24]} dim={0.6} tint={PK} />
      <AbsoluteFill style={{ opacity: in2 }}>
        <UhdPhoto dir={IMG} name="servidores" dur={dur} zoom={[1.12, 1.22]} par={[24, -24]} dim={off ? 0.78 : 0.58} tint={PK} />
      </AbsoluteFill>
      <AiImageNote top={192} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236 }}>
        <Pill at={2} size={42} border="#ffffff" glow={PK}>
          📱 DESTINY: RISING <span style={{ color: PK_L }}>YA</span>
        </Pill>
      </div>
      {/* las tres cosas que ya han cambiado */}
      <div style={{ position: "absolute", left: 70, top: 330, width: 940, display: "flex", flexDirection: "column", gap: 22 }}>
        {ROWS.map((r, i) => {
          const on = frame >= r.at;
          const marked = frame >= r.mark;
          return (
            <div
              key={i}
              style={{
                position: "relative",
                height: 100,
                borderRadius: 24,
                ...card(marked ? NO_L : PK_L),
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: "0 26px",
                fontFamily: FONT_HEAD,
                fontSize: 50,
                color: "#fff",
                whiteSpace: "nowrap",
                opacity: on ? 1 : 0,
                scale: String(popSpring(frame, fps, r.at)),
              }}
            >
              <span style={{ fontSize: 48 }}>{r.icon}</span>
              <span style={{ display: "flex", alignItems: "center", gap: 16, opacity: marked ? 0.75 : 1 }}>{r.t}</span>
              <div style={{ position: "absolute", right: 22, top: 14 }}>
                <RedStamp at={r.mark} text={r.stamp} size={50} rotate={-6} />
              </div>
            </div>
          );
        })}
      </div>
      {/* sello gta-fx traducido: «Fuente · NetEase (aviso en el juego) · Anuncio oficial · 21 dic. 2026 · Confirmado» */}
      <GtaFx
        name="vj21-sello"
        from={stampFrom}
        durationInFrames={stampLen}
        style={{
          scale: "0.7",
          transformOrigin: "66px 1413px",
          translate: "0 -118px",
        }}
      />
      {/* ---------- fase 2: los servidores 3D que se apagan ---------- */}
      <AbsoluteFill style={{ opacity: in2 }}>
        <div
          style={{
            position: "absolute",
            left: 140,
            top: 720,
            width: 800,
            height: 420,
            background: "radial-gradient(closest-side, rgba(13,6,16,0.7), rgba(13,6,16,0))",
          }}
        />
        <Stage3D top={700} height={440} fov={30} camera={[0, 1.6, 10]} lookAt={[0, 0.8, 0]} fade={0} accent={off ? "#3a1236" : PK} light={off ? "#5a2a50" : PK_L}>
          {frame >= fSer - 2 ? (
            <Hero3D at={fSer - 2} spin={0} sway={0.25} float={0.03} turn={-0.7} scale={2.3}>
              <Server3D at={fSer - 2} accent={off ? "#2a0d26" : PK} racks={5} />
            </Hero3D>
          ) : null}
        </Stage3D>
        <TargetMark at={fApa + 2} size={300} color={NO_L} light="#ffffff" style={{ left: 540 - 150, top: 930 - 150 }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1150, display: "flex", justifyContent: "center", opacity: frame >= fApa ? 1 : 0 }}>
          <Slam at={fApa} from={2.4} dur={5} rotate={-8}>
            <div
              style={{
                fontFamily: FONT_HEAD,
                fontSize: 64,
                whiteSpace: "nowrap",
                color: "#fff",
                background: NO,
                border: `5px solid ${C.ink}`,
                borderRadius: 16,
                padding: "0 26px 4px",
                rotate: "-3deg",
                boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${NO}`,
              }}
            >
              ⏻ SE APAGAN EN <span style={{ color: GOLD_L, opacity: frame >= fFeb ? 1 : 0.2 }}>FEBRERO</span>
            </div>
          </Slam>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — sobre el móvil: «📅 ÚLTIMA TEMPORADA · 24 DIC · TEMPORADA 7» y «⏻ CIERRE · 22 FEB · 8:00 · HORA DE ESPAÑA»;
//    misión gta-fx «Lo útil · Cuenta atrás → Cierre: 22 feb., 8:00 (hora de España)»
// =====================================================================
const DateCard: React.FC<{
  at: number;
  bigAt: number;
  subAt: number;
  left: number;
  head: string;
  big: string;
  sub: string;
  color: string;
}> = ({ at, bigAt, subAt, left, head, big, sub, color }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        left,
        top: 770,
        width: 460,
        height: 330,
        borderRadius: 28,
        ...card(frame >= bigAt ? color : "#ffffff44"),
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        opacity: frame >= at ? 1 : 0,
        scale: String(popSpring(frame, fps, at)),
      }}
    >
      <div style={{ marginTop: 18, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 32, color: "#fff", whiteSpace: "nowrap" }}>{head}</div>
      <div style={{ marginTop: 4, opacity: frame >= bigAt ? 1 : 0 }}>
        <Slam at={bigAt} from={2.2} dur={5}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 132, lineHeight: 1.05, color, textShadow: `0 6px 0 ${C.ink}, 0 0 40px ${color}88`, whiteSpace: "nowrap" }}>
            {big}
          </div>
        </Slam>
      </div>
      <div
        style={{
          marginTop: 6,
          fontFamily: FONT_HEAD,
          fontSize: 40,
          color: C.ink,
          background: GOLD_GRAD,
          padding: "0 16px 2px",
          borderRadius: 10,
          whiteSpace: "nowrap",
          opacity: frame >= subAt ? 1 : 0,
          scale: String(popSpring(frame, fps, subAt)),
        }}
      >
        {sub}
      </div>
    </div>
  );
};

const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("util", q, startMs, n);
  const fUlt = Math.max(2, w("ultima") - 2);
  const fTem = w("temporada") - 2;
  const f24 = w("24") - 2;
  const fCie = w("cierre") - 2;
  const f22 = w("22") - 2;
  const f8 = w("800") - 2;
  const fEsp = w("espana") - 2;
  // la misión gta-fx entra en «y el cierre» y se lee hasta el final
  const fxFrom = Math.max(0, fCie - 6);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const fxEnd = fxFrom + fxLen;
  const pillOn = frame < fxFrom - 2 || frame >= fxEnd - 4;
  const sh = useShake(f22 + 4, 8, 12);
  return (
    <AbsoluteFill
      style={{
        translate: `${sh.x}px ${sh.y}px`,
        scale: String(punch(frame, fps, f22 + 4, 0.03)),
      }}
    >
      <UhdPhoto dir={IMG} name="movil" dur={dur} zoom={[1.2, 1.34]} par={[24, -24]} dim={0.6} tint={PK} />
      <AiImageNote top={192} />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, opacity: pillOn ? 1 : 0 }}>
        <Pill at={0} size={44} border={GOLD_L} glow={GOLD}>
          📌 LO ÚTIL: SI LO JUEGAS
        </Pill>
      </div>
      {/* antes de la misión: «la última temporada» en grande */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 420,
          display: "flex",
          justifyContent: "center",
          opacity: interpolate(frame, [fUlt, fUlt + 4, fxFrom - 4, fxFrom], [0, 1, 1, 0], clamp),
        }}
      >
        <Slam at={fUlt} from={2.2} dur={6}>
          <MetalText text="ÚLTIMA TEMPORADA" size={120} top="#FFFFFF" mid={PK_L} bot={PK} shineAt={fUlt + 6} glow={PK} />
        </Slam>
      </div>
      {/* misión gta-fx traducida: «Lo útil · Cuenta atrás» → «Cierre: 22 feb., 8:00 (hora de España)» */}
      <GtaFx name="vj21-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      <DateCard at={fTem} bigAt={f24} subAt={f24 + 8} left={50} head="📅 ÚLTIMA TEMPORADA" big="24 DIC" sub="TEMPORADA 7" color={PK_L} />
      <DateCard at={fCie} bigAt={f22} subAt={f8} left={570} head="⏻ CIERRE" big="22 FEB" sub="8:00 · HORA DE ESPAÑA" color={NO_L} />
      <ArrowMark at={f24 + 10} size={90} dir="down" color={PK} light={PK_L} style={{ left: 500, top: 880 }} />
      <TargetMark at={f22 + 2} size={260} color={NO_L} light="#ffffff" style={{ left: 800 - 130, top: 935 - 130 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1130 }}>
        <Pill at={fEsp} size={36} border="#ffffff" glow={PK}>
          🇪🇸 22 DE FEBRERO DE 2027, A LAS 8:00
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — «otro aviso de que, en los juegos como servicio, nada es para siempre»: el mando 3D, «⚠️ OTRO AVISO»,
//    «🎮 JUEGOS COMO SERVICIO» y «NADA ES PARA SIEMPRE» metálico
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("opinion", q, startMs, n);
  const fAvi = w("aviso") - 2;
  const fJue = w("juegos") - 2;
  const fSer = w("servicio") - 2;
  const fNad = w("nada") - 2;
  const fSie = w("siempre") - 2;
  const shP = useShake(fAvi + 2, 8, 10);
  const shQ = useShake(fNad + 2, 9, 12);
  return (
    <AbsoluteFill
      style={{
        translate: `${shP.x + shQ.x}px ${shP.y + shQ.y}px`,
        scale: String(punch(frame, fps, fAvi + 2, 0.02) * punch(frame, fps, fNad + 2, 0.04)),
      }}
    >
      <AbsoluteFill style={{ filter: "blur(3px)", scale: "1.05" }}>
        <UhdPhoto dir={IMG} name="servidores" dur={dur} zoom={[1.15, 1.28]} par={[0, 0]} dim={0.6} tint={PK} />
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
      {/* el mando 3D: los juegos como servicio */}
      <div
        style={{
          position: "absolute",
          left: 240,
          top: 350,
          width: 600,
          height: 400,
          background: "radial-gradient(closest-side, rgba(13,6,16,0.7), rgba(13,6,16,0))",
        }}
      />
      <Stage3D top={340} height={420} fov={30} camera={[0, 0.2, 10]} fade={0} accent={PK} light={PK_L}>
        <Hero3D at={-4} spin={0} sway={0.35} float={0.05} turn={-1.0} scale={1.35} flips={[fNad + 2]}>
          <Gamepad3D at={-4} accent={PK} press={[fAvi + 2, fSer + 2]} />
        </Hero3D>
        <Glow3D color={PK} size={5} position={[0, 0, -1.4]} opacity={0.4} />
      </Stage3D>
      {/* «otro aviso» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 770, display: "flex", justifyContent: "center", opacity: frame >= fAvi ? 1 : 0 }}>
        <Slam at={fAvi} from={2.4} dur={5} rotate={-8}>
          <div
            style={{
              fontFamily: FONT_HEAD,
              fontSize: 72,
              lineHeight: 1.12,
              color: C.ink,
              background: GOLD_GRAD,
              padding: "0 30px 4px",
              borderRadius: 18,
              rotate: "-3deg",
              border: `5px solid ${C.ink}`,
              boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${GOLD}aa`,
              whiteSpace: "nowrap",
            }}
          >
            ⚠️ OTRO AVISO
          </div>
        </Slam>
      </div>
      {/* «en los juegos como servicio» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 902 }}>
        <Pill at={fJue} size={44} border={PK_L} glow={PK}>
          🎮 JUEGOS COMO
          <span style={{ color: PK_L, opacity: frame >= fSer ? 1 : 0.12 }}>SERVICIO</span>
        </Pill>
      </div>
      {/* «nada es para siempre» */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1010,
          display: "flex",
          justifyContent: "center",
          opacity: frame >= fNad ? 1 : 0,
        }}
      >
        <div style={{ position: "relative" }}>
          <Starburst at={fSie + 2} r={260} color={PK_L} />
          <Slam at={fNad} from={2.2} dur={6}>
            <MetalText text="NADA ES PARA SIEMPRE" size={100} top="#FFFFFF" mid={PK_L} bot={PK} shineAt={fSie + 4} glow={PK} />
          </Slam>
        </div>
      </div>
      <Shockwave at={fSie + 2} x={540} y={1060} color={PK_L} max={420} width={18} />
      <Sparks at={fSie + 2} x={540} y={1060} n={22} seed="vj21o" speed={20} colors={["#FFFFFF", PK_L, GOLD_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — «¿Te gastarías dinero en un juego que puede cerrar? Te leo en comentarios» (la ciudad abandonada), las
//    monedas 3D, toque en SÍ y en NO
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("cierre", q, startMs, n);
  const fDin = w("dinero") - 4;
  const fJue = w("juego") - 4;
  const fPue = w("puede") - 4;
  const fCer = w("cerrar") - 4;
  const fTe = w("leo") - 6;
  const fCom = w("comentarios");
  const tapA = fCer + 8; // toca el SÍ
  const tapB = tapA + 12; // y el NO: no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fCer - 2, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fCer - 2, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  const line2 = Math.max(2, fJue);
  const line3 = Math.max(4, fPue);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="ciudad" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.64} tint={PK} />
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
          ¿Te gastarías dinero
        </MaskLine>
        <MaskLine delay={line2} size={80} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22, opacity: frame > line2 ? 1 : 0 }}>
          en un juego
        </MaskLine>
        <MaskLine
          delay={line3}
          size={80}
          color={PK_L}
          shadow={C.ink}
          style={{
            paddingTop: 22,
            marginTop: -22,
            opacity: frame > line3 ? 1 : 0,
          }}
        >
          que puede cerrar?
        </MaskLine>
      </div>
      {/* las monedas 3D: el dinero que gastas dentro */}
      <div
        style={{
          position: "absolute",
          left: 290,
          top: 560,
          width: 500,
          height: 340,
          background: "radial-gradient(closest-side, rgba(13,6,16,0.7), rgba(13,6,16,0))",
        }}
      />
      <Stage3D top={540} height={360} fov={30} camera={[0, 1.4, 9]} lookAt={[0, 0.7, 0]} fade={0} accent={GOLD} light={GOLD_L}>
        <Hero3D at={-4} spin={0.012} float={0.04} turn={-0.8} scale={1.9} flips={[fCer + 2]}>
          <Coins3D stacks={[3, 5, 7]} at={Math.max(0, fDin)} stagger={1} symbol="€" spacing={1.3} />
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
      {frame >= fCer - 2 && frame < tapB + 16 ? (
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
        Fuentes: aviso de NetEase dentro del juego (21 dic. 2026); Notebookcheck, Gamereactor, GameSpot y mobilegamer.biz.
        Destiny es una marca de Bungie
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <UhdPhoto dir={IMG} name="ciudad" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.42} tint={PK} />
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
          marginTop: 22,
          fontFamily: FONT_HEAD,
          fontSize: 66,
          letterSpacing: "0.03em",
          color: "#FFFFFF",
          textShadow: `0 5px 0 ${C.ink}, 0 0 34px ${PK}`,
          whiteSpace: "nowrap",
        }}
      >
        🎮 NETEASE CIERRA
      </div>
      <div style={{ marginTop: 10, position: "relative" }}>
        <MetalText text="DESTINY: RISING" size={136} top="#FFFFFF" mid={PK_L} bot={PK} shineAt={-100} glow={PK} />
      </div>
      <div
        style={{
          marginTop: 14,
          fontFamily: FONT_HEAD,
          fontSize: 72,
          lineHeight: 1.08,
          color: "#fff",
          background: NO,
          padding: "2px 32px 8px",
          borderRadius: 22,
          rotate: "-3deg",
          border: `6px solid ${C.ink}`,
          boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${NO}aa`,
          whiteSpace: "nowrap",
        }}
      >
        ⏻ SERVIDORES OFF: 22 FEB
      </div>
    </div>
    <Stage3D left={40} top={800} width={1000} height={480} fov={30} camera={[0, 0, 10]} fade={0} accent={PK} light={PK_L}>
      <Hero3D at={-60} spin={0} float={0} tilt={-0.1} rotation={[0, 0.35, 0]}>
        <Logo3D slug="bungie" size={4.2} material="chrome" />
      </Hero3D>
      <Glow3D color={PK} size={8} position={[0, 0, -1.4]} opacity={0.5} />
    </Stage3D>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1300, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          fontFamily: FONT_HEAD,
          fontSize: 56,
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
        📱 EL DESTINY PARA MÓVILES
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1420, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          fontFamily: FONT_BODY,
          fontWeight: 900,
          fontSize: 38,
          color: "#fff",
          background: "rgba(24,8,22,0.9)",
          border: `3px solid ${PK_L}`,
          borderRadius: 999,
          padding: "8px 26px",
          boxShadow: `0 0 30px ${PK}88`,
          whiteSpace: "nowrap",
        }}
      >
        📅 ÚLTIMA TEMPORADA: 24 DIC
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
    Enter: barsDown,
    overlap: TEAR,
    sfx: null,
  },
  {
    key: "dato",
    firstSeg: "dato",
    C: Dato,
    Enter: barsDown,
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
  const cTap = at("cierre", "cerrar") + 4; // = tapA de la escena (fCer + 8, con fCer = cerrar - 4)
  const dStamp = at("dato", "tiendas"); // = stampFrom de la escena (fTie + 2, con fTie = tiendas - 2)
  return (
    <>
      {/* gancho: barras + golpe, «NETEASE», «⛔ CIERRA», «DESTINY: RISING», «MÓVILES», «MENOS DE 2 AÑOS» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.bars} volume={0.42} />
      <Sfx at={2} src="pop" volume={0.26} />
      <Sfx at={at("hook", "cierra") - 2} src="stamp" volume={0.4} />
      <Sfx at={at("hook", "destiny") - 10} src="riser" volume={0.2} />
      <Sfx at={at("hook", "destiny")} src="impact" volume={0.46} />
      <Sfx at={at("hook", "destiny", 1) - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("hook", "menos") - 2} src="pop" volume={0.28} />
      {/* cortes «bars» en cada cambio de escena */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={at("dato", "quitado") - 2} src="pop" volume={0.28} />
      <Sfx at={at("dato", "tiendas") + 2} src="stamp" volume={0.36} />
      <Sfx at={dStamp + 12} src="stamp" volume={0.4} />
      <Sfx at={at("dato", "comprar") - 2} src="pop" volume={0.28} />
      <Sfx at={at("dato", "dentro")} src="stamp" volume={0.36} />
      <Sfx at={at("dato", "servidores") - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("dato", "apagan") - 2} src="impact" volume={0.4} />
      <Sfx at={at("dato", "febrero")} src="stamp" volume={0.34} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "ultima") - 2} src="impact" volume={0.32} />
      <Sfx at={at("util", "24") - 2} src="ding" volume={0.3} />
      <Sfx at={at("util", "cierre") - 4} src="whoosh" volume={0.26} />
      <Sfx at={at("util", "22") - 2} src="impact" volume={0.34} />
      <Sfx at={at("util", "800") - 2} src="blip" volume={0.3} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "aviso") - 2} src="stamp" volume={0.36} />
      <Sfx at={at("opinion", "juegos") - 2} src="pop" volume={0.28} />
      <Sfx at={at("opinion", "nada") - 2} src="riser" volume={0.18} />
      <Sfx at={at("opinion", "siempre")} src="impact" volume={0.4} />
      <Sfx at={at("cierre", "dinero") - 4} src="pop" volume={0.3} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 12} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "leo") - 6} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
