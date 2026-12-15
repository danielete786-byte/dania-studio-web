/**
 * HISTORIA: «Nintendo anuncia un Direct solo para Metroid Ravenous» (videojuegos · 15 dic 2026).
 * - Nintendo (nintendo.com, noticia del 15 dic. 2026, 17:00 UTC): «Metroid Ravenous Direct» el 7 de enero a las 6:00 PT
 *   (15:00 hora peninsular), con unos 15 minutos de información nueva del juego. Lo recogen VGC, GamesRadar+, Game
 *   Informer, Shacknews, Insider Gaming y GamingBolt (15 dic. 2026).
 * - El juego (ficha oficial de Nintendo, también en la web europea): sale el 28 de enero de 2027 en Nintendo Switch 2;
 *   Samus, emboscada por atacantes desconocidos, queda atrapada en una luna desconocida y usa sus nuevos instintos Metroid
 *   para devorar a sus enemigos («It's eat or be eaten!»). Se anunció en el Nintendo Direct de septiembre de 2026.
 * - Detalle útil: 7 de enero a las 15:00 hora peninsular, unos 15 minutos.
 * - Opinión del canal, dicha como opinión: «dedicarle un Direct entero es muy buena señal» + consejo «ponte una alarma».
 *
 * Estilo v2 tematizado (ciencia ficción, una luna hostil y hambrienta): cortes «warp» (transitions.tsx: salto) en el rosa
 * del canal con luz verde bioluminiscente; como es un juego de acción con monstruos que se devoran, zarpazos (SlashMark)
 * en «Ravenous» y en «devorar»; fotos UHD generadas con IA en local (./img.sh: la superficie de una luna alienígena,
 * pasillos biomecánicos y un salón de noche con la tele encendida; parallax 2.5D, photo.tsx); modelos 3D (models3d.tsx):
 * símbolo real de Nintendo Switch en 3D (gancho, cierre y miniatura), la luna desconocida (Planet3D) y el mando 3D en el cierre;
 * «DIRECT» metálico con onda y píxeles, calendario «7 ENE» con reloj «15:00 · HORA PENINSULAR», barra de «≈15 MIN»,
 * medidor de señal, despertador que suena, tarjeta «MI OPINIÓN», toque en SÍ y en NO y dos efectos gta-fx en español
 * (misión «Nueva misión · 7 ene. · 15:00 → Mira el Direct de Metroid» y sello «Fecha oficial · CONFIRMADO · Fuente:
 * Nintendo · Nintendo · 15 dic. 2026 · Metroid Ravenous sale el 28 de enero»).
 * Logos reales: node src/tools/logos.mjs nintendoswitch (el «nintendo» de los paquetes es solo una «N» que se confunde con
 * la de Netflix, y Metroid no está en ninguno: los dos nombres se escriben). Las imágenes
 * oficiales de Nintendo se sirven desde un host que este entorno no permite, así que no hay capturas del juego.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, SlashMark, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Gamepad3D, Glow3D, Hero3D, Logo3D, Planet3D, Stage3D } from "./models3d";
import { AiImageNote, Glint, UhdPhoto } from "./photo";
import { CircleMark, makeEnter, PixelBurst, TargetMark, TRANS_SFX } from "./transitions";

const IMG = "2026-12-15-videojuegos"; // fotos de ./img.sh stories/2026-12-15-videojuegos (prompts en script.json → "imagenes")

const DATE = "15 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="VIDEOJUEGOS" date={DATE} />;
const PINK = "#FF2E88"; // acento del canal en videojuegos
const PINK_L = "#FF8FC2";
const ACID = "#8CFF3F"; // luz bioluminiscente de la luna
const ACID_L = "#D8FFB8";
const VIOLET = "#8A5CFF"; // cielo de la luna
const VIOLET_L = "#CBB8FF";
const NIN = "#E60012"; // rojo de Nintendo
const GOLD = "#FFC94A";
const YES = "#2ECC71";
const NO = "#FF4D4D";
const NO_L = "#FF9C9C";
const PINKS: [string, string, string] = ["#FFFFFF", PINK_L, PINK];
const ACIDS: [string, string, string] = ["#FFFFFF", ACID_L, ACID];
const VIOLETS: [string, string, string] = ["#FFFFFF", VIOLET_L, VIOLET];
const PINK_GRAD = `linear-gradient(90deg, ${PINK} 0%, #B0125C 100%)`;

// transiciones del tema: «warp» (salto de ciencia ficción) en rosa con luz bioluminiscente
const Open = makeEnter("warp", 1, PINK, ACID, -3);
const warpIn = makeEnter("warp", 1, PINK, ACID);
const warpOut = makeEnter("warp", -1, PINK, ACID);

const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(6,8,24,0.88)",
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

// ---------- piezas del tema ----------
const PinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={14} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} />
    <circle cx={16.5} cy={10.5} r={3} fill="#fff" opacity={0.8} />
    <path d="M 20 24 L 20 38" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

const CalendarIcon: React.FC<{ size: number; top: string; big: string; color: string }> = ({ size, top, big, color }) => (
  <div style={{ width: size, height: size * 1.05, flex: "none", borderRadius: size * 0.12, background: "#fff", border: `5px solid ${C.ink}`, boxShadow: `0 8px 0 ${C.ink}`, overflow: "hidden", display: "flex", flexDirection: "column" }}>
    <div style={{ height: size * 0.3, background: color, borderBottom: `4px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: size * 0.16, color: "#fff", letterSpacing: "0.08em" }}>{top}</div>
    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: size * 0.5, color: C.ink }}>{big}</div>
  </div>
);

/** Medidor de señal (5 barras) que se enciende de una en una desde `at`. */
const SignalBars: React.FC<{ at: number; size: number; color: string; light: string }> = ({ at, size, color, light }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: size * 0.05, width: size, height: size }}>
      {[0, 1, 2, 3, 4].map((i) => {
        const on = frame >= at + i * 3;
        const h = size * (0.24 + i * 0.19);
        const pop = on ? interpolate(frame, [at + i * 3, at + i * 3 + 6], [0.6, 1], { ...clamp, easing: Easing.out(Easing.back(2)) }) : 1;
        return (
          <div
            key={i}
            style={{
              flex: 1,
              height: h,
              borderRadius: size * 0.04,
              background: on ? `linear-gradient(180deg, ${light}, ${color})` : "rgba(255,255,255,0.12)",
              border: `4px solid ${on ? "#fff" : "rgba(255,255,255,0.35)"}`,
              boxShadow: on ? `0 0 26px ${color}` : undefined,
              scale: `1 ${pop}`,
              transformOrigin: "50% 100%",
            }}
          />
        );
      })}
    </div>
  );
};

/** Despertador que suena (tiembla y lanza ondas) desde `ring`. */
const AlarmClock: React.FC<{ size: number; ring: number; color: string }> = ({ size, ring, color }) => {
  const frame = useCurrentFrame();
  const t = frame - ring;
  const wob = t >= 0 && t < 40 ? Math.sin(t * 1.9) * 12 * (1 - t / 40) : 0;
  return (
    <div style={{ position: "relative", width: size, height: size, rotate: `${wob}deg` }}>
      <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
        <circle cx={28} cy={18} r={11} fill={color} stroke={C.ink} strokeWidth={4} />
        <circle cx={72} cy={18} r={11} fill={color} stroke={C.ink} strokeWidth={4} />
        <path d="M 26 88 L 18 97 M 74 88 L 82 97" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <circle cx={50} cy={56} r={38} fill="#fff" stroke={C.ink} strokeWidth={6} />
        <circle cx={50} cy={56} r={30} fill="none" stroke={color} strokeWidth={4} opacity={0.5} />
        <path d="M 50 56 L 50 34 M 50 56 L 64 64" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <circle cx={50} cy={56} r={4} fill={color} />
      </svg>
      {t >= 0 && t < 36
        ? [0, 1].map((k) => {
            const p = interpolate(t - k * 8, [0, 18], [0, 1], clamp);
            const d = size * (0.6 + p);
            return p > 0 && p < 1 ? <div key={k} style={{ position: "absolute", left: size / 2 - d / 2, top: size * 0.56 - d / 2, width: d, height: d, borderRadius: "50%", border: `${8 * (1 - p) + 2}px solid ${color}`, opacity: 1 - p }} /> : null;
          })
        : null}
    </div>
  );
};

// cursor de toque (círculo blanco)
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <div style={{ position: "absolute", left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: 38, background: "rgba(255,255,255,0.28)", border: "6px solid #fff", boxShadow: `0 0 0 4px ${C.ink}`, scale: String(down ? 0.8 : 1), opacity }} />
);

const card = (c: string): React.CSSProperties => ({
  background: "linear-gradient(180deg, rgba(10,14,36,0.94), rgba(5,6,20,0.94))",
  border: `4px solid ${c}`,
  boxShadow: `0 10px 0 ${C.ink}, 0 0 40px ${c}55`,
});

// =====================================================================
// 1. GANCHO — se abre con el salto «warp»: «METROID» metálico cae sobre la luna alienígena, el logo real de Nintendo en
//    3D (Switch) da una vuelta en «Direct», que cae con onda, destello y píxeles; «SOLO PARA ÉL», zarpazo en «Ravenous» y
//    «NUEVO JUEGO DE SAMUS · SWITCH 2»
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("hook", q, startMs, n);
  const fAnu = w("anuncia") - 2;
  const fDir = w("direct") - 2;
  const fSol = w("solo") - 2;
  const fMet = w("metroid") - 2;
  const fRav = w("metroid") + 13; // «Metroid Ravenous» es una sola palabra en pantalla: «Ravenous» suena ~0,45 s después
  const fNue = w("nuevo") - 2;
  const fSam = w("samus") - 2;
  const fSwi = w("switch") - 2;
  const shA = useShake(fDir + 2, 10, 14);
  const shB = useShake(fRav + 2, 7, 10);
  const z = punch(frame, fps, fDir + 2, 0.05);
  return (
    <AbsoluteFill style={{ background: "#03040d" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="luna" dur={dur} zoom={[1.08, 1.22]} par={[-30, 26]} dim={0.5} tint={VIOLET} />
          <Embers n={28} seed="mrh" size={0.7} opacity={0.5} speed={1} palette={frame >= fRav ? PINKS : ACIDS} />
          <Glint at={fDir + 2} color="rgba(255,143,194,0.3)" />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* «METROID» cae desde el primer fotograma (no hay logo de Metroid en ningún paquete: se escribe) */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 196, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Slam at={-5} from={1.8} dur={8}>
            <MetalText text="METROID" size={180} top="#FFFFFF" mid={ACID_L} bot={ACID} shineAt={fMet + 4} glow={ACID} />
          </Slam>
          <div style={{ marginTop: 2, fontFamily: FONT_HEAD, fontSize: 66, letterSpacing: "0.3em", paddingLeft: "0.3em", color: frame >= fRav ? PINK_L : "#fff", textShadow: `0 5px 0 ${C.ink}, 0 0 30px ${frame >= fRav ? PINK : ACID}`, opacity: lerp(frame, 4, 10, 0, 1), translate: `0 ${lerp(frame, 4, 12, 24, 0, EASE_MOVE)}px` }}>
            RAVENOUS
          </div>
        </div>
        {/* zarpazo en «Ravenous» (voraz) */}
        <SlashMark at={fRav + 1} size={250} color={PINK} light={PINK_L} rest={0.35} style={{ left: 790, top: 250 }} />
        {/* logo real de Nintendo Switch en 3D: da una vuelta en «Direct» */}
        <Stage3D top={470} height={360} fov={28} camera={[0, 0, 10]} fade={0} accent={NIN} light="#FFFFFF">
          <Hero3D at={-4} spin={0} sway={0.4} float={0.06} turn={-1.6} flips={[fDir + 2]}>
            <Logo3D slug="nintendoswitch" size={3.4} depth={0.32} material="plastic" color={NIN} />
          </Hero3D>
          <Glow3D color={NIN} size={6} position={[0, 0, -1]} opacity={0.45} />
        </Stage3D>
        {/* «NINTENDO ANUNCIA» (el nombre se escribe: los paquetes de logos no traen el logotipo de Nintendo) */}
        <div style={{ position: "absolute", left: 58, top: 540, scale: String(popSpring(frame, fps, -6)) }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", fontFamily: FONT_HEAD, fontSize: 50, lineHeight: 1.08, color: C.ink, background: "#fff", padding: "12px 18px 4px", borderRadius: 12, rotate: "-7deg", border: `5px solid ${C.ink}`, boxShadow: `0 8px 0 ${C.ink}`, whiteSpace: "nowrap" }}>
            <span style={{ color: NIN }}>NINTENDO</span>
            <span style={{ opacity: frame >= fAnu ? 1 : 0, scale: String(popSpring(frame, fps, fAnu)), transformOrigin: "0 50%" }}>ANUNCIA</span>
          </div>
        </div>
        {/* «DIRECT» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 846, display: "flex", justifyContent: "center", opacity: frame >= fDir ? 1 : 0 }}>
          <Slam at={fDir} from={2.6} dur={5} rotate={-4}>
            <MetalText text="DIRECT" size={160} top="#FFFFFF" mid={PINK_L} bot={PINK} shineAt={fDir + 6} glow={PINK} />
          </Slam>
        </div>
        <Shockwave at={fDir + 2} x={540} y={930} color={PINK_L} max={440} />
        <WhiteFlash at={fDir + 2} peak={0.22} />
        <PixelBurst at={fDir + 2} x={540} y={920} seed="mrp" n={30} colors={["#FFFFFF", PINK_L, PINK, ACID_L]} />
        {/* «SOLO PARA ÉL» */}
        <div style={{ position: "absolute", right: 56, top: 770, opacity: frame >= fSol ? 1 : 0 }}>
          <Slam at={fSol} from={2.4} dur={5} rotate={10}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 52, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, #FFF6C9, ${GOLD})`, padding: "14px 20px 4px", borderRadius: 14, rotate: "8deg", border: `5px solid ${C.ink}`, boxShadow: `0 8px 0 ${C.ink}, 0 0 40px ${GOLD}99`, whiteSpace: "nowrap" }}>SOLO PARA ÉL</div>
          </Slam>
        </div>
        <Sparks at={fSol + 2} x={880} y={810} n={18} seed="mrs" speed={18} colors={["#FFFFFF", "#FFF0B0", GOLD]} />
        {/* «NUEVO JUEGO DE SAMUS · SWITCH 2» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1066, display: "flex", justifyContent: "center" }}>
          <Pill at={fNue} size={40} border={ACID_L} glow={ACID}>
            <span>NUEVO JUEGO</span>
            <span style={{ opacity: frame >= fSam ? 1 : 0.3, color: ACID_L }}>DE SAMUS</span>
            <span style={{ opacity: frame >= fSwi ? 1 : 0.3, color: PINK_L }}>· SWITCH 2</span>
          </Pill>
        </div>
        <Sparks at={fSwi + 4} x={800} y={1100} n={20} seed="mr2" speed={20} colors={["#FFFFFF", PINK_L, ACID_L]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, fAnu - 8, fAnu, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="15 DIC 2026" />
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro sobre los pasillos desenfocados)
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
        <UhdPhoto dir={IMG} name="pasillos" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={PINK} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#05061a" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#141a3a" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={PINK} strokeWidth="34" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${PINK})` }} />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          {[5, 4, 3, 2, 1].map((k) => (
            <line key={k} x1="280" y1="280" x2="280" y2="112" stroke={ACID_L} strokeWidth="10" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
          ))}
          <line x1="280" y1="280" x2="280" y2="110" stroke={ACID} strokeWidth="10" strokeLinecap="round" transform={`rotate(${ang} 280 280)`} />
          <circle cx="280" cy="280" r="18" fill={ACID} />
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
      <CircleMark at={fMenos + 2} w={530} h={248} color={ACID} width={10} style={{ left: 528, top: 1036 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. LO ÚTIL — misión gta-fx «Nueva misión · 7 ene. · 15:00 → Mira el Direct de Metroid»; calendario «7 ENE», reloj
//    «15:00 · HORA PENINSULAR» y la duración «≈15 MIN» que se llena
// =====================================================================
const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("util", q, startMs, n);
  const fUti = Math.max(0, w("util") - 2);
  const f7 = w("7") - 2;
  const fEne = w("enero") - 2;
  const f15h = w("15") - 2; // «15:00»
  const fPen = w("peninsular") - 2;
  const fDur = w("durara") - 2;
  const f15m = w("15", 1) - 2; // «15 minutos»
  const fMin = w("minutos") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const sh = useShake(f15h + 2, 8, 12);
  const blink = Math.floor(frame / 15) % 2 === 0;
  const fill = interpolate(frame, [f15m, f15m + 22], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const nMin = Math.round(fill * 15);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, f15h + 2, 0.03)) }}>
      <UhdPhoto dir={IMG} name="sala" dur={dur} zoom={[1.12, 1.26]} par={[-24, 24]} dim={0.56} tint={PINK} />
      <Embers n={14} seed="mru" size={0.55} opacity={0.45} speed={0.5} palette={PINKS} />
      <AiImageNote top={192} />
      <Bar active={1} />
      {/* etiqueta «LO ÚTIL» (consejo de TikTok: detalles útiles) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* misión gta-fx traducida: «Nueva misión · 7 ene. · 15:00» → «Mira el Direct de Metroid» */}
      <GtaFx name="vj15-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* fecha y hora de España */}
      <div style={{ position: "absolute", left: 90, right: 90, top: 790, display: "flex", alignItems: "center", gap: 34 }}>
        <div style={{ opacity: frame >= f7 - 2 ? 1 : 0, scale: String(popSpring(frame, fps, f7 - 2)) }}>
          <CalendarIcon size={170} top={frame >= fEne ? "ENE" : "···"} big="7" color={PINK} />
        </div>
        <div style={{ position: "relative", flex: 1, height: 186, borderRadius: 26, ...card(ACID_L), opacity: frame >= f15h - 2 ? 1 : 0, scale: String(popSpring(frame, fps, f15h - 2)), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 120, lineHeight: 1, color: "#fff", textShadow: `0 0 30px ${ACID}` }}>
            15<span style={{ opacity: blink ? 1 : 0.25 }}>:</span>00
          </div>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, letterSpacing: "0.08em", color: ACID_L, opacity: frame >= fPen ? 1 : 0.2 }}>HORA PENINSULAR</div>
        </div>
      </div>
      <TargetMark at={f15h + 6} size={260} color={ACID} light={ACID_L} style={{ left: 530, top: 753 }} />
      {/* duración: unos 15 minutos */}
      <div style={{ position: "absolute", left: 90, right: 90, top: 1012, height: 200, borderRadius: 28, ...card(PINK_L), opacity: frame >= fDur ? 1 : 0, scale: String(popSpring(frame, fps, fDur)), display: "flex", alignItems: "center", gap: 30, padding: "0 40px" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, letterSpacing: "0.1em", color: PINK_L }}>DURACIÓN</div>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 104, lineHeight: 1, color: "#fff", textShadow: `0 6px 0 ${C.ink}, 0 0 30px ${PINK}`, whiteSpace: "nowrap" }}>
            ≈{nMin} <span style={{ fontSize: 64, opacity: frame >= fMin ? 1 : 0.25 }}>MIN</span>
          </div>
        </div>
        <div style={{ flex: 1, height: 44, borderRadius: 22, background: "rgba(255,255,255,0.12)", border: "4px solid #ffffff66", overflow: "hidden" }}>
          <div style={{ width: `${fill * 100}%`, height: "100%", background: `linear-gradient(90deg, ${PINK}, ${PINK_L})`, boxShadow: `0 0 24px ${PINK}` }} />
        </div>
      </div>
      <Sparks at={f15m + 22} x={900} y={1112} n={18} seed="mrm" speed={18} colors={["#FFFFFF", PINK_L, GOLD]} />
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(3,4,13,0) 66%, rgba(3,4,13,0.65) 76%, rgba(3,4,13,0.85) 100%)" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. EL JUEGO — sello gta-fx «Fecha oficial · CONFIRMADO · Fuente: Nintendo · sale el 28 de enero»; la luna desconocida
//    en 3D, «ATRAPADA» y, en «devorar», zarpazos y «¡COMER O SER COMIDO!»
// =====================================================================
const Juego: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("juego", q, startMs, n);
  const fSal = Math.max(0, w("sale") - 2);
  const f28 = w("28") - 2;
  const fAtr = w("atrapada") - 2;
  const fLun = w("luna") - 2;
  const fDes = w("desconocida") - 2;
  const fDev = w("devorar") - 2;
  const fEne = w("enemigos") - 2;
  const stampFrom = 2;
  const stampLen = Math.min(76, Math.max(50, fDev - 6 - stampFrom));
  const sh = useShake(fDev + 2, 10, 14);
  const shE = useShake(fEne + 2, 6, 10);
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shE.x}px ${sh.y + shE.y}px`, scale: String(punch(frame, fps, fDev + 2, 0.04)) }}>
      <UhdPhoto dir={IMG} name="luna" dur={dur} zoom={[1.15, 1.3]} par={[24, -22]} dim={0.58} tint={VIOLET} />
      <Embers n={16} seed="mrj" size={0.55} opacity={0.45} speed={0.5} palette={frame >= fDev ? PINKS : VIOLETS} />
      <AiImageNote top={192} />
      <Bar active={2} />
      {/* «SALE EL 28 DE ENERO» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", justifyContent: "center" }}>
        <Pill at={fSal} size={42} border={PINK_L} glow={PINK}>
          <span>📅 SALE EL</span>
          <span style={{ fontFamily: FONT_HEAD, fontWeight: 400, fontSize: 56, lineHeight: 1, color: PINK_L, opacity: frame >= f28 ? 1 : 0.3 }}>28 DE ENERO</span>
        </Pill>
      </div>
      {/* la luna desconocida en 3D */}
      <Stage3D top={340} height={470} fov={30} camera={[0, 0.6, 10]} fade={0} accent={VIOLET} light={ACID_L}>
        <Hero3D at={-2} spin={0.012} sway={0.2} float={0.05} turn={-0.6} rotation={[0.3, 0, -0.12]} scale={0.95}>
          <Planet3D at={-2} color="#7A6A9A" ring="#3B2F57" />
        </Hero3D>
        <Glow3D color={frame >= fDev ? PINK : VIOLET} size={7} position={[0, 0, -1.5]} opacity={0.45} />
      </Stage3D>
      {/* «ATRAPADA» */}
      <div style={{ position: "absolute", left: 66, top: 470, opacity: frame >= fAtr ? 1 : 0 }}>
        <Slam at={fAtr} from={2.2} dur={5} rotate={-8}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 56, lineHeight: 1.12, color: C.ink, background: "#fff", padding: "12px 20px 2px", borderRadius: 12, rotate: "-7deg", border: `5px solid ${C.ink}`, whiteSpace: "nowrap" }}>ATRAPADA</div>
        </Slam>
      </div>
      {/* «LUNA DESCONOCIDA» */}
      <TargetMark at={fLun + 2} size={340} color={ACID} light={ACID_L} style={{ left: 370, top: 405 }} />
      <div style={{ position: "absolute", right: 70, top: 690, opacity: frame >= fLun ? 1 : 0, scale: String(popSpring(frame, fps, fLun)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: FONT_HEAD, fontSize: 48, lineHeight: 1.1, color: "#fff", background: "rgba(6,8,24,0.9)", border: `4px solid ${ACID_L}`, padding: "6px 22px 2px", borderRadius: 14, boxShadow: `0 0 30px ${ACID}88`, whiteSpace: "nowrap" }}>
          LUNA <span style={{ color: ACID_L, opacity: frame >= fDes ? 1 : 0.25 }}>DESCONOCIDA</span>
        </div>
      </div>
      {/* sello gta-fx traducido: «Fecha oficial · CONFIRMADO · Fuente: Nintendo · Nintendo · 15 dic. 2026» */}
      <GtaFx name="vj15-sello" from={stampFrom} durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))} style={{ scale: "0.7", transformOrigin: "66px 1413px", translate: "0 -118px" }} />
      {/* «devorar»: zarpazos sobre la luna y «¡COMER O SER COMIDO!» */}
      <SlashMark at={fDev + 1} size={420} color={PINK} light={PINK_L} rest={0.4} style={{ left: 330, top: 360 }} />
      <WhiteFlash at={fDev + 2} peak={0.2} />
      <Shockwave at={fDev + 2} x={540} y={580} color={PINK_L} max={520} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", justifyContent: "center", opacity: frame >= fDev ? 1 : 0 }}>
        <Slam at={fDev} from={2.6} dur={5} rotate={-5}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 92, lineHeight: 1.12, color: "#fff", background: PINK_GRAD, padding: "0 32px 6px", borderRadius: 18, rotate: "-3deg", border: `6px solid ${C.ink}`, boxShadow: `0 12px 0 ${C.ink}, 0 0 60px ${PINK}aa`, whiteSpace: "nowrap" }}>
            ¡COMER O SER COMIDO!
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1090, display: "flex", justifyContent: "center" }}>
        <Pill at={fEne} size={36} border={ACID_L} glow={ACID}>
          🦷 DEVORA A SUS ENEMIGOS
        </Pill>
      </div>
      <PixelBurst at={fEne + 2} x={540} y={1120} seed="mre" n={26} colors={["#FFFFFF", PINK_L, PINK, ACID_L]} />
      <Sparks at={fDev + 4} x={540} y={980} n={22} seed="mrd" speed={22} colors={["#FFFFFF", PINK_L, GOLD]} />
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(3,4,13,0) 66%, rgba(3,4,13,0.65) 76%, rgba(3,4,13,0.85) 100%)" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — «dedicarle un Direct entero es muy buena señal» (el medidor de señal se llena) y el consejo «yo me
//    pondría una alarma» (despertador que suena con «7 ENE · 15:00»)
// =====================================================================
const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string, n = 0) => wordF("opinion", q, startMs, n);
  const fDed = Math.max(0, w("dedicarle") - 2);
  const fEnt = w("entero") - 2;
  const fBue = w("buena") - 2;
  const fSen = w("senal") - 2;
  const fYo = w("yo") - 2;
  const fAla = w("alarma") - 2;
  const sh = useShake(fSen + 2, 8, 12);
  const shA = useShake(fAla + 2, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x + shA.x}px ${sh.y + shA.y}px`, scale: String(punch(frame, fps, fSen + 2, 0.03) * punch(frame, fps, fAla + 2, 0.03)) }}>
      <AbsoluteFill style={{ filter: "blur(3px)", scale: "1.05" }}>
        <UhdPhoto dir={IMG} name="sala" dur={dur} zoom={[1.15, 1.28]} par={[0, 0]} dim={0.62} tint={PINK} />
      </AbsoluteFill>
      <Embers n={14} seed="mro" size={0.5} opacity={0.4} speed={0.5} palette={PINKS} />
      <AiImageNote top={192} />
      <Bar active={3} />
      {/* tarjeta «MI OPINIÓN» (consejo de TikTok: da tu opinión sincera) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_HEAD, fontSize: 62, color: "#fff", background: PINK, padding: "0 32px 4px 14px", borderRadius: 16, rotate: "2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 44px ${PINK}` }}>
          <div style={{ width: 70, height: 70, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CommentBubble w={64} />
          </div>
          MI OPINIÓN
        </div>
      </div>
      {/* medidor de señal */}
      <div style={{ position: "absolute", left: 96, top: 400, padding: 26, borderRadius: 28, ...card(ACID_L), opacity: frame >= 2 ? 1 : 0, scale: String(popSpring(frame, fps, 2)) }}>
        <SignalBars at={fBue} size={250} color={ACID} light={ACID_L} />
      </div>
      <Starburst at={fSen + 2} r={260} color={ACID} />
      <div style={{ position: "absolute", left: 450, top: 420, width: 560, display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 66, lineHeight: 1.04, color: "#fff", textShadow: `0 6px 0 ${C.ink}`, opacity: frame >= fDed - 2 ? 1 : 0, scale: String(popSpring(frame, fps, fDed - 2)), transformOrigin: "0 50%" }}>
          UN DIRECT <span style={{ color: frame >= fEnt ? PINK_L : "#fff" }}>ENTERO</span>
        </div>
        <div style={{ alignSelf: "flex-start", fontFamily: FONT_HEAD, fontSize: 56, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, #FFFFFF, ${ACID_L})`, padding: "0 22px 4px", borderRadius: 14, border: `5px solid ${C.ink}`, rotate: "-3deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px ${ACID}88`, opacity: frame >= fBue ? 1 : 0, scale: String(popSpring(frame, fps, fBue)), whiteSpace: "nowrap" }}>
          ✓ MUY BUENA SEÑAL
        </div>
      </div>
      {/* el consejo */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 790, display: "flex", justifyContent: "center" }}>
        <Pill at={fYo - 4} size={36} border={GOLD} glow={GOLD}>
          💡 CONSEJO
        </Pill>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 880, display: "flex", justifyContent: "center", opacity: frame >= fYo ? 1 : 0 }}>
        <Slam at={fYo} from={2.4} dur={5} rotate={5}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 80, lineHeight: 1.12, color: "#fff", background: PINK_GRAD, padding: "0 30px 4px", borderRadius: 16, rotate: "-2deg", border: `6px solid ${C.ink}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${PINK}aa`, whiteSpace: "nowrap" }}>
            PONTE UNA ALARMA
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1020, display: "flex", justifyContent: "center", alignItems: "center", gap: 30, opacity: frame >= fYo + 4 ? 1 : 0, scale: String(popSpring(frame, fps, fYo + 4)) }}>
        <AlarmClock size={190} ring={fAla} color={PINK} />
        <div style={{ fontFamily: FONT_HEAD, fontSize: 70, lineHeight: 1.1, color: "#fff", background: "rgba(6,8,24,0.9)", border: `4px solid ${PINK_L}`, padding: "8px 26px 4px", borderRadius: 18, boxShadow: `0 0 30px ${PINK}88`, whiteSpace: "nowrap" }}>
          7 ENE · 15:00
        </div>
      </div>
      <Sparks at={fAla + 4} x={330} y={1110} n={20} seed="mra" speed={20} colors={["#FFFFFF", PINK_L, GOLD]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿Lo verás en directo? logo de Nintendo Switch y mando en 3D + toque en SÍ y en NO
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fEn = w("en") - 2;
  const fDto = w("directo") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const tapA = fDto + 4; // toca el SÍ
  const tapB = tapA + 12; // y el NO: no elegimos por ti
  const tx = frame < tapA ? lerp(frame, fDto - 6, tapA - 2, 960, 300, EASE_MOVE) : lerp(frame, tapA + 4, tapB - 2, 300, 780, EASE_MOVE);
  const ty = frame < tapA ? lerp(frame, fDto - 6, tapA - 2, 1250, 1000, EASE_MOVE) : 1000;
  const press = (t: number) => interpolate(frame, [t - 2, t, t + 3, t + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  const line2 = Math.max(2, fEn - 2);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="pasillos" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.56} tint={PINK} />
      <Embers n={18} seed="mrz" size={0.55} opacity={0.45} speed={0.7} palette={ACIDS} />
      <AiImageNote top={192} />
      <Bar active={4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center" }}>
        <MaskLine delay={0} size={92} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22 }}>
          ¿Lo verás
        </MaskLine>
        <MaskLine delay={line2} size={92} color={PINK_L} shadow={C.ink} style={{ paddingTop: 22, marginTop: -22, opacity: frame > line2 ? 1 : 0 }}>
          en directo?
        </MaskLine>
      </div>
      {/* logo de Nintendo Switch y el mando en 3D */}
      <Stage3D top={460} height={430} fov={30} camera={[0, 0, 10]} fade={0} accent={PINK} light="#FFFFFF">
        <Hero3D at={-6} spin={0} sway={0.4} float={0.06} turn={-1.4} position={[-2.1, 0, 0]}>
          <Logo3D slug="nintendoswitch" size={2.8} depth={0.3} material="plastic" color={NIN} />
        </Hero3D>
        <Hero3D at={-2} spin={0} sway={0.45} float={0.06} turn={-1.6} position={[2.1, -0.1, 0]} scale={0.95}>
          <Gamepad3D at={-2} accent={PINK} press={[tapA, fTe + 2]} />
        </Hero3D>
        <Glow3D color={PINK} size={6} position={[0, 0, -1]} opacity={0.45} />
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
      {frame >= fDto - 6 && frame < tapB + 16 ? <Tap x={tx} y={ty} down={(frame >= tapA - 2 && frame < tapA + 4) || (frame >= tapB - 2 && frame < tapB + 4)} opacity={interpolate(frame, [tapB + 8, tapB + 16], [1, 0], clamp)} /> : null}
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
        Fuentes: Nintendo (15 dic. 2026); VGC, GamesRadar+ y Game Informer (15 dic. 2026)
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#03040d" }}>
    <UhdPhoto dir={IMG} name="luna" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.42} tint={VIOLET} />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 260px 60px rgba(255,46,136,0.35)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 240, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 14 }}>
        <MetalText text="METROID" size={196} top="#FFFFFF" mid={ACID_L} bot={ACID} shineAt={-100} glow={ACID} />
      </div>
      <div style={{ marginTop: -4, fontFamily: FONT_HEAD, fontSize: 70, letterSpacing: "0.3em", paddingLeft: "0.3em", color: PINK_L, textShadow: `0 5px 0 ${C.ink}, 0 0 30px ${PINK}` }}>RAVENOUS</div>
    </div>
    <SlashMark at={-100} size={250} color={PINK} light={PINK_L} rest={0.6} style={{ left: 800, top: 300 }} />
    <Stage3D left={40} top={690} width={1000} height={420} fov={30} camera={[0, 0.3, 10]} fade={0} accent={PINK} light="#FFFFFF">
      <Hero3D at={-60} spin={0} float={0} position={[-2.0, 0.1, 0.3]} rotation={[0.05, 0.3, 0]}>
        <Logo3D slug="nintendoswitch" size={3.4} depth={0.32} material="plastic" color={NIN} />
      </Hero3D>
      <Hero3D at={-60} spin={0} float={0} position={[2.4, -0.05, 0]} rotation={[0.3, 0, -0.12]} scale={0.8}>
        <Planet3D at={-60} color="#7A6A9A" ring="#3B2F57" />
      </Hero3D>
      <Glow3D color={PINK} size={6} position={[0, 0, -1]} opacity={0.5} />
    </Stage3D>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1130, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 112, lineHeight: 1.1, color: "#fff", background: PINK_GRAD, padding: "0 38px 6px", borderRadius: 24, rotate: "-3deg", boxShadow: `0 14px 0 ${C.ink}, 0 0 80px ${PINK}aa`, whiteSpace: "nowrap" }}>
        SU PROPIO DIRECT
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 62, lineHeight: 1.12, color: C.ink, background: `linear-gradient(180deg, #FFFFFF, ${ACID_L})`, padding: "0 34px 4px", borderRadius: 16, rotate: "2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${ACID}aa`, whiteSpace: "nowrap" }}>
        7 ENE · 15:00 · ≈15 MIN
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", opacity: 0.8 }}>VIDEOJUEGOS · EN MENOS DE 1 MINUTO</div>
    <AiImageNote top={1662} text="IMAGEN DE FONDO GENERADA CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, Enter: warpOut, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: warpIn, overlap: TEAR, sfx: null },
  { key: "juego", firstSeg: "juego", C: Juego, Enter: warpOut, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: warpIn, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: warpOut, overlap: TEAR, sfx: null },
];

const CUT_SFX: Record<string, string> = {
  lema: TRANS_SFX.warp,
  util: TRANS_SFX.warp,
  juego: TRANS_SFX.warp,
  opinion: TRANS_SFX.warp,
  cierre: TRANS_SFX.warp,
};

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const cTap = at("cierre", "directo") + 2; // = tapA de la escena (fDto + 4)
  return (
    <>
      {/* gancho: salto «warp» + golpe, «ANUNCIA», «DIRECT», «SOLO PARA ÉL», el zarpazo de «Ravenous» y «SWITCH 2» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.warp} volume={0.42} />
      <Sfx at={at("hook", "anuncia") - 2} src="pop" volume={0.26} />
      <Sfx at={at("hook", "direct") - 6} src="riser" volume={0.2} />
      <Sfx at={at("hook", "direct")} src="impact" volume={0.42} />
      <Sfx at={at("hook", "solo") - 2} src="stamp" volume={0.36} />
      <Sfx at={at("hook", "metroid") + 14} src="slash" volume={0.32} />
      <Sfx at={at("hook", "nuevo") - 2} src="pop" volume={0.24} />
      <Sfx at={at("hook", "switch") - 2} src="blip" volume={0.28} />
      {/* corte «warp» en cada cambio de escena */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "7") - 2} src="blip" volume={0.28} />
      <Sfx at={at("util", "15") - 2} src="stamp" volume={0.38} />
      <Sfx at={at("util", "durara") - 2} src="pop" volume={0.26} />
      <Sfx at={at("util", "15", 1) - 2} src="tick" volume={0.3} />
      <Sfx at={at("util", "15", 1) + 20} src="ding" volume={0.24} />
      <Sfx at={sceneF("juego") + 14} src="stamp" volume={0.4} />
      <Sfx at={at("juego", "28") - 2} src="pop" volume={0.28} />
      <Sfx at={at("juego", "atrapada") - 2} src="impact" volume={0.3} />
      <Sfx at={at("juego", "luna")} src="whoosh" volume={0.26} />
      <Sfx at={at("juego", "devorar") - 1} src="slash" volume={0.4} />
      <Sfx at={at("juego", "devorar")} src="impact" volume={0.4} />
      <Sfx at={at("juego", "enemigos")} src="blip" volume={0.3} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "buena") - 2} src="tick" volume={0.3} />
      <Sfx at={at("opinion", "senal")} src="shimmer" volume={0.3} />
      <Sfx at={at("opinion", "yo") - 2} src="stamp" volume={0.36} />
      <Sfx at={at("opinion", "alarma")} src="ding" volume={0.34} />
      <Sfx at={cTap} src="pop" volume={0.36} />
      <Sfx at={cTap + 12} src="pop" volume={0.36} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
