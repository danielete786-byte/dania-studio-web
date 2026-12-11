/**
 * HISTORIA: «GTA 6 es el juego del año en The Game Awards: 8 premios en una sola noche» (videojuegos · 11 dic 2026; gala
 * del jueves 10 dic. en Los Ángeles, madrugada del viernes en España).
 * - Grand Theft Auto VI gana el juego del año y 8 premios: juego del año, dirección, narrativa, banda sonora y música,
 *   diseño de sonido, acción y aventura, el voto del público (Players' Voice) e interpretación (Manni L. Perez, Lucía).
 *   Solo perdió dirección de arte, que fue para The Legend of Zelda: Ocarina of Time. Con sus dos premios a juego más
 *   esperado (2024 y 2025) suma 10: récord histórico de la gala (Variety, Deadline, VGC, GameSpot, Yahoo, 10-11 dic. 2026).
 * - Detalle útil: otros premiados para descubrir: Phantom Blade Zero (mejor acción) y Pokémon Pokopia (mejor familiar).
 * - Opinión del canal, dicha como opinión: «merecido, aunque echo de menos más reparto».
 *
 * Estilo v2 tematizado (videojuegos → cortes «pixel» en rosa) y «publicación útil» (README): fotos UHD generadas con IA en
 * local (./img.sh: escenario de gala con el trofeo, ocho trofeos dorados y paseo marítimo con neones; parallax 2.5D) e
 * imágenes oficiales de Rockstar Games (arte clave y skyline de Vice City); 3D (models3d.tsx): logo real de Rockstar en 3D,
 * trofeo dorado (Trophy3D) que cae en «juego del año», récord con el trofeo y el logo en el cierre; los 8 premios se
 * encienden uno a uno con la voz, dirección de arte tachada (para Zelda, logo de Nintendo), 8 + 2 = 10 «récord histórico»,
 * tarjeta «MI OPINIÓN» con trofeos que se reparten, toque en SÍ y en NO (sin elegir) y dos efectos gta-fx en español
 * (sello «CONFIRMADO · The Game Awards · gala oficial · 10 dic. 2026» y misión «Lo útil · Phantom Blade Zero» →
 * «Pokémon Pokopia: mejor juego familiar»; el título largo se salía por los lados).
 * Logos reales: node src/tools/logos.mjs rockstargames nintendo (Pokémon y The Game Awards no están: se escriben).
 */
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Hero3D, Logo3D, Stage3D, Trophy3D, V3 } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, makeEnter, PixelBurst, TRANS_SFX } from "./transitions";

const IMG = "2026-12-11-videojuegos"; // fotos de ./img.sh stories/2026-12-11-videojuegos (prompts en script.json → "imagenes")

const DATE = "11 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={5} label="VIDEOJUEGOS" date={DATE} />;
const PINK = "#FF2E88"; // acento del canal en videojuegos
const PINK_L = "#FF8FC2";
const PINK_XL = "#FFD1E6";
const GOLD = "#F7B733"; // oro del trofeo
const GOLD_L = "#FFE08A";
const TEAL = "#2EE6D6"; // neón de Vice City
const YES = "#2ECC71";
const NO = "#FF4D4D";
const NO_L = "#FF9C9C";
const PINKS: [string, string, string] = ["#FFFFFF", PINK_L, PINK];
const GOLDS: [string, string, string] = ["#FFFFFF", GOLD_L, GOLD];
const GOLD_GRAD = `linear-gradient(180deg, ${GOLD_L}, ${GOLD})`;

// transiciones del tema: «pixel» (videojuegos) en rosa
const Open = makeEnter("pixel", 1, PINK, PINK_L, -3);
const pixIn = makeEnter("pixel", 1, PINK, PINK_L);
const pixOut = makeEnter("pixel", -1, PINK, PINK_L);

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

// ---------- fondos e iconos ----------
/** Imagen oficial de Rockstar Games (arte de prensa) con zoom lento y su crédito. */
const OfficialBg: React.FC<{ src: string; dur: number; dim?: number; zoom?: [number, number]; y?: [number, number]; pos?: string; credit?: number }> = ({
  src,
  dur,
  dim = 0.55,
  zoom = [1.06, 1.18],
  y = [0, -30],
  pos = "center",
  credit = 192,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#0a0410" }}>
      <Img src={staticFile(src)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, scale: String(lerp(frame, 0, dur, zoom[0], zoom[1])), translate: `0 ${lerp(frame, 0, dur, y[0], y[1])}px` }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(10,3,16,${dim}) 0%, rgba(10,3,16,${Math.min(0.92, dim + 0.12)}) 100%)` }} />
      <div style={{ position: "absolute", right: 40, top: credit, fontFamily: FONT_BODY, fontWeight: 800, fontSize: 20, letterSpacing: "0.06em", color: "rgba(255,255,255,0.75)" }}>IMAGEN OFICIAL · ROCKSTAR GAMES</div>
    </AbsoluteFill>
  );
};

const PinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={14} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} />
    <circle cx={16.5} cy={10.5} r={3} fill="#fff" opacity={0.8} />
    <path d="M 20 24 L 20 38" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

/** Trofeo (icono plano). */
const TrophyIcon: React.FC<{ size: number; color?: string; off?: boolean }> = ({ size, color = GOLD, off }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none", overflow: "visible", opacity: off ? 0.3 : 1 }}>
    <path d="M 12 9 H 7 Q 7 17 13.5 18 M 28 9 H 33 Q 33 17 26.5 18" fill="none" stroke={C.ink} strokeWidth={3} strokeLinecap="round" />
    <path d="M 11 5 H 29 V 13 Q 29 23 20 24 Q 11 23 11 13 Z" fill={off ? "#6b6475" : color} stroke={C.ink} strokeWidth={2.6} strokeLinejoin="round" />
    <path d="M 17.5 24 H 22.5 V 29.5 H 17.5 Z" fill={off ? "#6b6475" : color} stroke={C.ink} strokeWidth={2.2} />
    <rect x={11.5} y={29.5} width={17} height={6.5} rx={2} fill={off ? "#6b6475" : color} stroke={C.ink} strokeWidth={2.6} />
    <path d="M 15 8.5 Q 15 16 19 19.5" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" opacity={off ? 0.2 : 0.75} />
  </svg>
);

const CheckIcon: React.FC<{ size: number; color?: string }> = ({ size, color = YES }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <circle cx={20} cy={20} r={17} fill={color} stroke={C.ink} strokeWidth={3} />
    <path d="M 11 20.5 L 17.5 27 L 29.5 13.5" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CrossIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <circle cx={20} cy={20} r={17} fill={NO} stroke={C.ink} strokeWidth={3} />
    <path d="M 13 13 L 27 27 M 27 13 L 13 27" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
  </svg>
);

// cursor de toque (círculo blanco)
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <div style={{ position: "absolute", left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: 38, background: "rgba(255,255,255,0.28)", border: "6px solid #fff", boxShadow: `0 0 0 4px ${C.ink}`, scale: String(down ? 0.8 : 1), opacity }} />
);

const mixV = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// =====================================================================
// 1. GANCHO — se abre con los píxeles rosas: «GTA 6» cae con el logo real de Rockstar en 3D; en «juego del año» el trofeo
//    dorado cae en el centro y el logo se aparta; «8 PREMIOS EN UNA SOLA NOCHE»
// =====================================================================
const HookModels: React.FC<{ fJue: number }> = ({ fJue }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [fJue - 2, fJue + 10], [0, 1], { ...clamp, easing: EASE_MOVE });
  return (
    <>
      <Hero3D at={-4} spin={0} sway={0.45} float={0.05} turn={-1.6} position={mixV([0, 0, 0], [-2.35, -0.25, -0.4], k)} scale={1 - 0.38 * k}>
        <Logo3D slug="rockstargames" size={2.8} />
      </Hero3D>
      {frame >= fJue - 2 ? (
        <Hero3D at={fJue - 2} spin={0.02} float={0.06} turn={-1.8} position={[0.55, -0.08, 0.6]} scale={0.98}>
          <Trophy3D at={fJue - 2} accent={GOLD} />
        </Hero3D>
      ) : null}
    </>
  );
};

const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fGta = Math.max(0, w("gta") - 2);
  const fJue = w("juego") - 2;
  const fGam = w("the") - 2;
  const fOch = w("8") - 2;
  const fNoc = w("noche") - 2;
  const shA = useShake(fJue + 4, 10, 16);
  const shB = useShake(fOch + 2, 8, 12);
  const z = punch(frame, fps, fJue + 4, 0.05) * punch(frame, fps, fOch + 2, 0.04);
  const STAGE_TOP = 476;
  return (
    <AbsoluteFill style={{ background: "#0a0410" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="escenario" dur={dur} zoom={[1.08, 1.22]} par={[-30, 28]} dim={0.48} tint={PINK} />
          <Embers n={34} seed="vjh" size={0.85} opacity={0.65} speed={0.9} palette={GOLDS} />
          <Glint at={fJue + 2} color={GOLD_L} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* «GTA 6» cae desde el primer fotograma */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 214, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <MetalText text="GTA 6" size={176} top="#FFFFFF" mid={PINK_L} bot={PINK} shineAt={fGta + 4} glow={PINK} />
          </Slam>
        </div>
        {/* «EN THE GAME AWARDS 2026» (no hay logo de la gala en los paquetes: se escribe) */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 404 }}>
          <Pill at={fGam} size={36} border={GOLD_L} glow={GOLD}>
            <TrophyIcon size={40} /> THE GAME AWARDS 2026
          </Pill>
        </div>
        {/* logo real de Rockstar en 3D y el trofeo que cae en «juego del año» */}
        <Stage3D top={STAGE_TOP} height={486} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={GOLD_L}>
          <HookModels fJue={fJue} />
        </Stage3D>
        <Shockwave at={fGta + 2} x={540} y={STAGE_TOP + 270} color={PINK_L} max={340} width={16} />
        <Shockwave at={fJue + 4} x={600} y={STAGE_TOP + 270} color={GOLD_L} max={540} />
        <Sparks at={fJue + 4} x={600} y={STAGE_TOP + 270} n={34} seed="vjs" speed={28} colors={["#FFFFFF", GOLD_L, GOLD, PINK_L]} />
        {/* «JUEGO DEL AÑO» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 962, display: "flex", justifyContent: "center", opacity: frame >= fJue ? 1 : 0 }}>
          <div style={{ position: "relative" }}>
            <Starburst at={fJue + 2} r={320} color={GOLD_L} />
            <Slam at={fJue} from={2.6} dur={5} rotate={-6}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 112, lineHeight: 1.12, color: C.ink, background: GOLD_GRAD, padding: "0 42px 6px", borderRadius: 22, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px ${GOLD}aa`, whiteSpace: "nowrap" }}>
                JUEGO DEL AÑO
              </div>
            </Slam>
          </div>
        </div>
        {/* «8 PREMIOS EN UNA SOLA NOCHE» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1112, display: "flex", justifyContent: "center", opacity: frame >= fOch ? 1 : 0 }}>
          <Slam at={fOch} from={2.2} dur={5} rotate={4}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT_HEAD, fontSize: 66, lineHeight: 1.15, color: "#fff", background: PINK, padding: "0 32px 4px 20px", borderRadius: 16, rotate: "2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${PINK}aa`, whiteSpace: "nowrap" }}>
              <span style={{ fontSize: 86, color: GOLD_L }}>8</span> PREMIOS
              <span style={{ opacity: frame >= fNoc ? 1 : 0.3 }}>· EN UNA NOCHE</span>
            </div>
          </Slam>
        </div>
        <PixelBurst at={fOch + 2} x={540} y={1160} seed="vjp" n={30} colors={[PINK, PINK_L, GOLD_L, "#FFFFFF"]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="10 DIC 2026" />
      </div>
      <WhiteFlash at={fJue + 4} peak={0.28} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro rosa sobre el paseo de neones desenfocado)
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
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fMenos - 2, 0.05)) }}>
      <AbsoluteFill style={{ filter: "blur(5px)", scale: "1.08" }}>
        <UhdPhoto dir={IMG} name="boulevard" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={PINK} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#12051c" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#3a1230" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={PINK} strokeWidth="34" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${PINK})` }} />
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
      <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <MaskLine delay={0} size={104} shadow={C.ink}>
          Te lo cuento en
        </MaskLine>
        <Slam at={fMenos - 2} from={2.3} dur={5} rotate={6}>
          <div style={{ marginTop: 12, fontFamily: FONT_HEAD, fontSize: 118, color: "#fff", background: PINK, padding: "0 30px 10px", rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 60px ${PINK}` }}>MENOS DE 1 MINUTO</div>
        </Slam>
      </div>
      <CircleMark at={fMenos + 2} w={530} h={248} color={GOLD_L} width={10} style={{ left: 528, top: 1036 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. LOS 8 PREMIOS — sello gta-fx «CONFIRMADO · The Game Awards · gala oficial · 10 dic. 2026» sobre el arte oficial; los
//    ocho premios se encienden uno a uno con la voz (interpretación: Manni L. Perez, Lucía)
// =====================================================================
const AWARDS: { t: string; q: string | null }[] = [
  { t: "JUEGO DEL AÑO", q: null },
  { t: "DIRECCIÓN", q: "direccion" },
  { t: "NARRATIVA", q: "narrativa" },
  { t: "MÚSICA", q: "musica" },
  { t: "SONIDO", q: "sonido" },
  { t: "ACCIÓN Y AVENTURA", q: "accion" },
  { t: "VOTO DEL PÚBLICO", q: "voto" },
  { t: "INTERPRETACIÓN", q: "interpretacion" },
];

const Premios: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("premios", q, startMs);
  const fLuc = w("lucia") - 2;
  const stampFrom = 2;
  const stampLen = 76;
  const ats = AWARDS.map((a) => (a.q ? w(a.q) - 2 : 4));
  const lit = ats.filter((a) => frame >= a).length;
  const fLast = ats[ats.length - 1];
  const sh = useShake(fLast + 2, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fLast + 2, 0.03)) }}>
      <OfficialBg src="img/keyart.jpg" dur={dur} dim={0.62} zoom={[1.08, 1.2]} y={[0, -40]} pos="center 30%" />
      <Embers n={18} seed="vjk" size={0.6} opacity={0.5} speed={0.6} palette={GOLDS} />
      <Bar active={1} />
      {/* contador de premios */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", alignItems: "center", gap: 22 }}>
        <Slam at={0} from={2} dur={6} rotate={-4}>
          <MetalText text={`${lit}/8`} size={118} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fLast + 2} glow={GOLD} />
        </Slam>
        <MaskLine delay={2} size={64} shadow={C.ink}>
          PREMIOS
        </MaskLine>
      </div>
      {/* los 8 premios */}
      {AWARDS.map((a, i) => {
        const at = ats[i];
        const on = frame >= at;
        const col = i % 2;
        const row = Math.floor(i / 2);
        return (
          <div
            key={a.t}
            style={{
              position: "absolute",
              left: col === 0 ? 60 : 550,
              top: 410 + row * 132,
              width: 470,
              height: 112,
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "0 18px",
              borderRadius: 22,
              background: on ? `linear-gradient(90deg, ${PINK} 0%, #B0125E 100%)` : "rgba(20,8,28,0.82)",
              border: `3px solid ${on ? GOLD_L : "rgba(255,143,194,0.45)"}`,
              boxShadow: on ? `0 8px 0 ${C.ink}, 0 0 30px ${PINK}99` : `0 8px 0 ${C.ink}`,
              scale: String(on ? popSpring(frame, fps, at) : 0.96),
              opacity: frame >= 2 + i * 2 ? 1 : 0,
            }}
          >
            <div style={{ scale: String(on ? popSpring(frame, fps, at + 1) : 1), rotate: on ? `${Math.sin((frame - at) / 5) * 6}deg` : "0deg" }}>
              <TrophyIcon size={64} off={!on} />
            </div>
            <div style={{ fontFamily: FONT_HEAD, fontSize: a.t.length > 14 ? 40 : 48, lineHeight: 1, color: on ? "#fff" : "rgba(255,255,255,0.55)", whiteSpace: "nowrap" }}>{a.t}</div>
          </div>
        );
      })}
      {/* interpretación: Lucía */}
      <div style={{ position: "absolute", left: 550, width: 470, top: 410 + 3 * 132 + 124, display: "flex", justifyContent: "center", opacity: frame >= fLuc ? 1 : 0, scale: String(popSpring(frame, fps, fLuc)) }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, color: C.ink, background: GOLD_GRAD, padding: "6px 18px", borderRadius: 12, boxShadow: `0 6px 0 ${C.ink}`, whiteSpace: "nowrap" }}>Manni L. Perez · LUCÍA</div>
      </div>
      {ats.slice(1).map((at, i) => (
        <PixelBurst key={i} at={at + 1} x={(i + 1) % 2 === 0 ? 295 : 785} y={466 + Math.floor((i + 1) / 2) * 132} seed={`vja${i}`} n={14} size={14} speed={18} colors={[PINK_L, GOLD_L, "#FFFFFF"]} />
      ))}
      <CircleMark at={fLast + 3} w={520} h={150} color={GOLD_L} width={8} style={{ left: 525, top: 380 + 3 * 132 }} />
      {/* sello gta-fx traducido: «CONFIRMADO · Fuente: The Game Awards · gala oficial · Gala 10 dic. 2026» */}
      <GtaFx name="vj11-sello" from={stampFrom} durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))} style={{ scale: "0.7", transformOrigin: "66px 1413px", translate: "0 -118px" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. RÉCORD — solo perdió dirección de arte (para Zelda: Ocarina of Time, logo de Nintendo); con sus dos premios a juego
//    más esperado (2024 y 2025) suma 10: «RÉCORD HISTÓRICO» con el trofeo en 3D
// =====================================================================
const RecordScene: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("record", q, startMs);
  const fPer = Math.max(0, w("perdio") - 2);
  const fArt = w("arte") - 2;
  const fZel = w("zelda") - 2;
  const fDos = w("2") - 2;
  const fEsp = w("esperado") - 2;
  const fSum = w("suma") - 2;
  const fDie = w("10") - 2;
  const fRec = w("record") - 2;
  const outA = interpolate(frame, [fDos - 8, fDos - 2], [0, 1], { ...clamp, easing: EASE_MOVE });
  const sh = useShake(fDie + 2, 10, 16);
  const shR = useShake(fRec + 2, 8, 12);
  const strike = interpolate(frame, [fArt + 2, fArt + 8], [0, 1], { ...clamp, easing: EASE_MOVE });
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shR.x}px ${sh.y + shR.y}px`, scale: String(punch(frame, fps, fDie + 2, 0.05) * punch(frame, fps, fRec + 2, 0.03)) }}>
      <OfficialBg src="img/skyline.jpg" dur={dur} dim={0.58} zoom={[1.05, 1.16]} y={[20, -30]} />
      <Embers n={16} seed="vjr" size={0.6} opacity={0.5} speed={0.6} palette={PINKS} />
      <Bar active={2} />
      {/* fase A: «solo perdió dirección de arte, ante Zelda» */}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - outA, translate: `0 ${-50 * outA}px` }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 250 }}>
          <Pill at={fPer} size={46} border={NO_L} glow={NO}>
            SOLO PERDIÓ UNO
          </Pill>
        </div>
        <div style={{ position: "absolute", left: 110, right: 110, top: 420, height: 170, borderRadius: 28, background: "rgba(20,8,28,0.9)", border: `3px solid ${NO_L}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 34px ${NO}66`, display: "flex", alignItems: "center", gap: 22, padding: "0 30px", opacity: frame >= fArt - 4 ? 1 : 0, scale: String(popSpring(frame, fps, fArt - 4)) }}>
          <TrophyIcon size={96} off />
          <div style={{ position: "relative", fontFamily: FONT_HEAD, fontSize: 70, lineHeight: 1, color: "#fff", whiteSpace: "nowrap" }}>
            DIRECCIÓN DE ARTE
            <svg width={560} height={60} viewBox="0 0 560 60" style={{ position: "absolute", left: -10, top: 6, overflow: "visible" }}>
              <path d="M 0 40 L 560 18" stroke={NO} strokeWidth={12} strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - strike)} style={{ filter: `drop-shadow(0 0 8px ${NO})` }} />
            </svg>
          </div>
          <div style={{ marginLeft: "auto", scale: String(frame >= fArt + 6 ? popSpring(frame, fps, fArt + 6) : 0) }}>
            <CrossIcon size={84} />
          </div>
        </div>
        {/* → Zelda: Ocarina of Time (Nintendo) */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: frame >= fZel ? 1 : 0, scale: String(popSpring(frame, fps, fZel)) }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 64, color: GOLD_L, lineHeight: 1 }}>▼ PARA</div>
          <div style={{ display: "flex", alignItems: "center", gap: 22, background: "#E60012", padding: "16px 34px", borderRadius: 22, border: "4px solid #fff", boxShadow: `0 10px 0 ${C.ink}, 0 0 40px #E6001288` }}>
            <BrandLogo slug="nintendo" size={84} color="#ffffff" />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 76, lineHeight: 1, color: "#fff" }}>ZELDA</div>
              <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, color: "#fff", opacity: 0.9 }}>OCARINA OF TIME</div>
            </div>
          </div>
        </div>
      </div>
      {/* fase B: 8 + 2 = 10, récord histórico */}
      <Stage3D top={262} height={410} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={GOLD_L}>
        {frame >= fDos - 4 ? (
          <Hero3D at={fDos - 4} spin={0.025} float={0.06} turn={-1.6} scale={0.92} position={[0, -0.1, 0]} flips={[fRec]}>
            <Trophy3D at={fDos - 4} accent={GOLD} />
          </Hero3D>
        ) : null}
      </Stage3D>
      <div style={{ position: "absolute", left: 0, right: 0, top: 676, display: "flex", justifyContent: "center", gap: 24, opacity: frame >= fDos ? 1 : 0 }}>
        {["2024", "2025"].map((y, i) => (
          <div key={y} style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: FONT_HEAD, fontSize: 50, color: "#fff", background: "rgba(20,8,28,0.88)", border: `3px solid ${GOLD_L}`, padding: "4px 22px 6px 12px", borderRadius: 16, boxShadow: `0 8px 0 ${C.ink}`, scale: String(popSpring(frame, fps, fDos + i * 4)) }}>
            <TrophyIcon size={52} /> {y}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 772, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: GOLD_L, opacity: frame >= fEsp ? 1 : 0, scale: String(popSpring(frame, fps, fEsp)) }}>
        JUEGO MÁS ESPERADO
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 832, display: "flex", justifyContent: "center", alignItems: "center", gap: 20, opacity: frame >= fSum ? 1 : 0 }}>
        <MaskLine delay={fSum} size={84} shadow={C.ink}>
          8 + 2 =
        </MaskLine>
        <div style={{ position: "relative" }}>
          <Starburst at={fDie + 2} r={240} color={GOLD_L} />
          <Slam at={fDie} from={2.8} dur={5} rotate={-6}>
            <MetalText text="10" size={170} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fDie + 6} glow={GOLD} />
          </Slam>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1040, display: "flex", justifyContent: "center", opacity: frame >= fRec ? 1 : 0 }}>
        <Slam at={fRec} from={2.4} dur={5} rotate={5}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 92, lineHeight: 1.12, color: "#fff", background: PINK, padding: "0 36px 4px", borderRadius: 18, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 60px ${PINK}`, whiteSpace: "nowrap" }}>
            RÉCORD HISTÓRICO
          </div>
        </Slam>
      </div>
      <Shockwave at={fDie + 2} x={540} y={900} color={GOLD_L} max={460} />
      <Sparks at={fDie + 2} x={540} y={900} n={30} seed="vjd" speed={26} colors={["#FFFFFF", GOLD_L, PINK_L]} />
      <PixelBurst at={fRec + 2} x={540} y={1090} seed="vjq" n={30} colors={[PINK, PINK_L, GOLD_L, "#FFFFFF"]} />
      <Shockwave at={fArt + 6} x={880} y={505} color={NO_L} max={260} width={14} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. LO ÚTIL — misión gta-fx «Lo útil · Phantom Blade Zero» → «Pokémon Pokopia: mejor juego familiar»; dos
//    tarjetas de premiados para descubrir otros juegos (sobre los ocho trofeos dorados)
// =====================================================================
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("util", q, startMs);
  const fUti = Math.max(0, w("util") - 2);
  const fPha = w("phantom") - 2;
  const fAcc = w("accion") - 2;
  const fPok = w("pokemon") - 2;
  const fFam = w("familiar") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const sh = useShake(fAcc + 2, 8, 12);
  const cards = [
    { at: fPha, win: fAcc, name: "PHANTOM BLADE ZERO", cat: "MEJOR JUEGO DE ACCIÓN", c: NO, cl: NO_L },
    { at: fPok, win: fFam, name: "POKÉMON POKOPIA", cat: "MEJOR JUEGO FAMILIAR", c: TEAL, cl: "#A8FFF6" },
  ];
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fAcc + 2, 0.03)) }}>
      <UhdPhoto dir={IMG} name="trofeos" dur={dur} zoom={[1.12, 1.24]} par={[-24, 24]} dim={0.6} tint={PINK} />
      <Embers n={14} seed="vju" size={0.55} opacity={0.45} speed={0.5} palette={GOLDS} />
      <AiImageNote top={192} />
      <Bar active={3} />
      {/* etiqueta «LO ÚTIL» (consejo de TikTok: detalles útiles) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* misión gta-fx traducida */}
      <GtaFx name="vj11-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* otros premiados para descubrir */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 736, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, letterSpacing: "0.06em", color: PINK_XL, opacity: frame >= fPha - 6 ? 1 : 0 }}>
        OTROS PREMIADOS PARA DESCUBRIR
      </div>
      {cards.map((k, i) => (
        <div key={k.name} style={{ position: "absolute", left: 80, right: 80, top: 796 + i * 196, height: 172, borderRadius: 26, background: "rgba(16,6,24,0.9)", border: `3px solid ${k.cl}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 34px ${k.c}66`, display: "flex", alignItems: "center", gap: 22, padding: "0 28px", opacity: frame >= k.at ? 1 : 0, scale: String(popSpring(frame, fps, k.at)) }}>
          <div style={{ scale: String(frame >= k.win ? popSpring(frame, fps, k.win) : 0.0001), rotate: `${Math.sin(frame / 6 + i) * 6}deg`, filter: `drop-shadow(0 0 14px ${GOLD})` }}>
            <TrophyIcon size={104} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 58, lineHeight: 1, color: "#fff", whiteSpace: "nowrap" }}>{k.name}</div>
            <div style={{ alignSelf: "flex-start", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, color: C.ink, background: k.cl, padding: "4px 14px", borderRadius: 8, opacity: frame >= k.win ? 1 : 0 }}>{k.cat}</div>
          </div>
        </div>
      ))}
      <Shockwave at={fAcc + 2} x={190} y={836} color={GOLD_L} max={260} width={14} />
      <Shockwave at={fFam + 2} x={190} y={1032} color={GOLD_L} max={260} width={14} />
      <PixelBurst at={fFam + 2} x={190} y={1032} seed="vjf" n={18} colors={[TEAL, GOLD_L, "#FFFFFF"]} />
      {/* degradado inferior: deja leer los subtítulos sobre la foto */}
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(10,3,16,0) 64%, rgba(10,3,16,0.7) 74%, rgba(10,3,16,0.85) 100%)" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. MI OPINIÓN — merecido (trofeo en 3D + check), aunque echo de menos más reparto (los trofeos se reparten)
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("opinion", q, startMs);
  const fMer = Math.max(0, w("merecido") - 2);
  const fAun = w("aunque") - 2;
  const fRep = w("reparto") - 2;
  const sh = useShake(fMer + 2, 10, 16);
  const spread = interpolate(frame, [fRep, fRep + 12], [0, 1], { ...clamp, easing: EASE_MOVE });
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fMer + 2, 0.05)) }}>
      <AbsoluteFill style={{ filter: "blur(4px)", scale: "1.06" }}>
        <UhdPhoto dir={IMG} name="escenario" dur={dur} zoom={[1.25, 1.35]} par={[0, 0]} dim={0.6} tint={PINK} />
      </AbsoluteFill>
      <AiImageNote top={192} />
      <Bar active={4} />
      {/* tarjeta «MI OPINIÓN» (consejo de TikTok: da tu opinión sincera) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_HEAD, fontSize: 62, color: "#fff", background: PINK, padding: "0 32px 4px 14px", borderRadius: 16, rotate: "2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 44px ${PINK}` }}>
          <div style={{ width: 70, height: 70, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CommentBubble w={64} />
          </div>
          MI OPINIÓN
        </div>
      </div>
      {/* el trofeo en 3D */}
      <Stage3D top={356} height={420} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={GOLD_L}>
        <Hero3D at={-4} spin={0.02} float={0.06} turn={-1.4} scale={0.98} position={[0, -0.08, 0]} flips={[fMer]}>
          <Trophy3D at={-4} accent={GOLD} />
        </Hero3D>
      </Stage3D>
      {/* «MERECIDO» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 790, display: "flex", justifyContent: "center", opacity: frame >= fMer ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fMer + 2} r={320} color={GOLD_L} />
          <Slam at={fMer} from={2.4} dur={6} rotate={-5}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div style={{ scale: String(popSpring(frame, fps, fMer + 3)) }}>
                <CheckIcon size={110} />
              </div>
              <MetalText text="MERECIDO" size={124} top="#FFFFFF" mid={GOLD_L} bot={GOLD} shineAt={fMer + 6} glow={GOLD} />
            </div>
          </Slam>
        </div>
      </div>
      {/* «aunque echo de menos más reparto»: los trofeos se reparten */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 968, display: "flex", justifyContent: "center" }}>
        <MaskLine delay={fAun} size={62} shadow={C.ink}>
          AUNQUE ECHO DE MENOS
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1062, display: "flex", justifyContent: "center", opacity: frame >= fRep - 4 ? 1 : 0 }}>
        <Slam at={fRep - 4} from={2.2} dur={5} rotate={4}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 84, lineHeight: 1.12, color: "#fff", background: PINK, padding: "0 34px 4px", borderRadius: 16, rotate: "2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${PINK}aa`, whiteSpace: "nowrap" }}>MÁS REPARTO</div>
        </Slam>
      </div>
      {[-2, -1, 1, 2].map((d, i) => (
        <div key={d} style={{ position: "absolute", left: 540 - 46 + d * 205 * spread, top: 1176 + Math.abs(d) * 14 * spread, opacity: spread, rotate: `${d * 8 * spread}deg`, filter: `drop-shadow(0 0 12px ${GOLD})` }}>
          <TrophyIcon size={92} color={i % 2 ? GOLD : GOLD_L} />
        </div>
      ))}
      <Shockwave at={fMer + 2} x={540} y={860} color={GOLD_L} max={480} />
      <Sparks at={fMer + 2} x={540} y={860} n={30} seed="vjo" speed={26} colors={["#FFFFFF", GOLD_L, PINK_L]} />
      <PixelBurst at={fRep + 2} x={540} y={1110} seed="vjx" n={26} colors={[PINK, PINK_L, GOLD_L, "#FFFFFF"]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. CIERRE — ¿Merecía GTA 6 el juego del año? logo de Rockstar y trofeo en 3D + toque en SÍ y en NO (la decisión es tuya)
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fJue = w("juego") - 2;
  const fAno = w("ano") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const tapA = fAno + 6; // toca el SÍ
  const tapB = tapA + 14; // y el NO: no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fAno - 6, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fAno - 6, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="boulevard" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.55} tint={PINK} />
      <Embers n={16} seed="vjz" size={0.55} opacity={0.45} speed={0.5} palette={PINKS} />
      <AiImageNote top={192} />
      <Bar active={5} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center" }}>
        <MaskLine delay={0} size={84} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22 }}>
          ¿Merecía GTA 6
        </MaskLine>
        <MaskLine delay={Math.max(2, fJue - 4)} size={84} color={GOLD_L} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22, opacity: frame > Math.max(2, fJue - 4) ? 1 : 0 }}>
          el juego del año?
        </MaskLine>
      </div>
      {/* logo real de Rockstar y el trofeo en 3D */}
      <Stage3D top={450} height={440} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={GOLD_L}>
        <Hero3D at={-6} spin={0} sway={0.5} float={0.06} turn={-1.4} flips={[fAno]} position={[-1.7, 0, 0]}>
          <Logo3D slug="rockstargames" size={2.5} />
        </Hero3D>
        <Hero3D at={-2} spin={0.02} float={0.06} turn={-1.6} position={[1.9, -0.05, 0]} scale={1.05}>
          <Trophy3D at={-2} accent={GOLD} />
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
      {frame >= fAno - 6 && frame < tapB + 16 ? <Tap x={tx} y={ty} down={(frame >= tapA - 2 && frame < tapA + 4) || (frame >= tapB - 2 && frame < tapB + 4)} opacity={interpolate(frame, [tapB + 8, tapB + 16], [1, 0], clamp)} /> : null}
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
        Fuentes: The Game Awards (gala del 10 dic. 2026) según Variety, Deadline, VGC y GameSpot · Imágenes oficiales: Rockstar Games
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#0a0410" }}>
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img src={staticFile("img/keyart.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 30%", scale: "1.12" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,3,16,0.55) 0%, rgba(10,3,16,0.45) 40%, rgba(10,3,16,0.75) 100%)" }} />
    </AbsoluteFill>
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 22 }}>
        <MetalText text="GTA 6" size={200} top="#FFFFFF" mid={PINK_L} bot={PINK} shineAt={-100} glow={PINK} />
      </div>
    </div>
    <Stage3D left={40} top={590} width={1000} height={440} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light={GOLD_L}>
      <Hero3D at={-60} spin={0} float={0} position={[-1.9, -0.1, 0]} rotation={[0.05, 0.42, 0]}>
        <Logo3D slug="rockstargames" size={2.6} />
      </Hero3D>
      <Hero3D at={-60} spin={0} float={0} position={[1.9, -0.1, 0.3]} rotation={[0.05, -0.3, 0]} scale={1.2}>
        <Trophy3D at={-60} accent={GOLD} />
      </Hero3D>
    </Stage3D>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1050, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 136, lineHeight: 1.1, color: C.ink, background: GOLD_GRAD, padding: "0 48px 6px", borderRadius: 24, rotate: "-3deg", boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${GOLD}aa`, whiteSpace: "nowrap" }}>JUEGO DEL AÑO</div>
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT_HEAD, fontSize: 76, lineHeight: 1.12, color: "#fff", background: PINK, padding: "0 34px 4px 22px", borderRadius: 16, rotate: "2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${PINK}aa`, whiteSpace: "nowrap" }}>
        <TrophyIcon size={80} />8 PREMIOS EN UNA NOCHE
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 60, lineHeight: 1, color: "#fff", WebkitTextStroke: `4px ${C.ink}`, paintOrder: "stroke", textShadow: `0 6px 0 ${C.ink}` }}>THE GAME AWARDS 2026</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", opacity: 0.85 }}>
      VIDEOJUEGOS · EN MENOS DE 1 MINUTO
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1662, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 24, letterSpacing: "0.06em", color: "rgba(255,255,255,0.75)" }}>
      IMAGEN OFICIAL · ROCKSTAR GAMES
    </div>
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, Enter: pixIn, overlap: TEAR, sfx: null },
  { key: "premios", firstSeg: "premios", C: Premios, Enter: pixOut, overlap: TEAR, sfx: null },
  { key: "record", firstSeg: "record", C: RecordScene, Enter: pixIn, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: pixOut, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: pixIn, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: pixOut, overlap: TEAR, sfx: null },
];

const CUT_SFX: Record<string, string> = {
  lema: TRANS_SFX.pixel,
  premios: TRANS_SFX.pixel,
  record: TRANS_SFX.pixel,
  util: TRANS_SFX.pixel,
  opinion: TRANS_SFX.pixel,
  cierre: TRANS_SFX.pixel,
};

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const cTap = at("cierre", "ano") + 4;
  return (
    <>
      {/* gancho: píxeles + golpe, «GTA 6», la gala, el trofeo de «juego del año» y los 8 premios */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.pixel} volume={0.42} />
      <Sfx at={Math.max(1, at("hook", "gta"))} src="pop" volume={0.3} />
      <Sfx at={at("hook", "juego") - 6} src="riser" volume={0.2} />
      <Sfx at={at("hook", "juego") + 2} src="impact" volume={0.45} />
      <Sfx at={at("hook", "juego") + 4} src="shimmer" volume={0.26} />
      <Sfx at={at("hook", "the") - 2} src="blip" volume={0.24} />
      <Sfx at={at("hook", "8") - 2} src="stamp" volume={0.4} />
      <Sfx at={at("hook", "noche") - 2} src="whoosh" volume={0.24} />
      {/* corte «pixel» en cada cambio de escena */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("premios") + 14} src="stamp" volume={0.4} />
      {["direccion", "narrativa", "musica", "sonido", "accion", "voto", "interpretacion"].map((q) => (
        <Sfx key={q} at={at("premios", q) - 1} src="pop" volume={0.26} />
      ))}
      <Sfx at={at("premios", "lucia") - 2} src="ding" volume={0.3} />
      <Sfx at={at("record", "arte") + 2} src="whoosh_down" volume={0.32} />
      <Sfx at={at("record", "zelda") - 2} src="blip" volume={0.28} />
      <Sfx at={at("record", "2") - 4} src="whoosh" volume={0.26} />
      <Sfx at={at("record", "esperado") - 2} src="pop" volume={0.26} />
      <Sfx at={at("record", "10") - 4} src="riser" volume={0.2} />
      <Sfx at={at("record", "10") + 2} src="impact" volume={0.45} />
      <Sfx at={at("record", "record") - 2} src="cash" volume={0.3} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "accion") - 1} src="ding" volume={0.28} />
      <Sfx at={at("util", "familiar") - 1} src="ding" volume={0.28} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "merecido") - 2} src="impact" volume={0.42} />
      <Sfx at={at("opinion", "merecido") + 2} src="shimmer" volume={0.22} />
      <Sfx at={at("opinion", "reparto") - 2} src="whoosh" volume={0.28} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 14} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
