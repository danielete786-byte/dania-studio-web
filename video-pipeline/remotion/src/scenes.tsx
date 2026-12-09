/**
 * HISTORIA: «Google lanza Nano Banana 3, su nuevo modelo de imágenes, y ya edita tus fotos por capas» (IA · 9 dic 2026).
 * - Google presentó Nano Banana 3 el 8 de diciembre (blog oficial de Google; Android Authority, Android Central, Quartz,
 *   TestingCatalog): separa una imagen plana en capas de fondo, objetos y texto y reconstruye lo que había detrás para
 *   moverlos o quitarlos; fondos transparentes (PNG); salida nativa 1K/2K con ampliación a 4K y 8K; se está desplegando en
 *   la app de Gemini, el buscador de Google y Flow (y llega a Adobe y Figma); cada imagen lleva la marca invisible SynthID y
 *   credenciales C2PA.
 * - Detalle útil: dónde probarlo (app de Gemini y buscador), fondos transparentes y hasta 8K.
 * - Opinión del canal, dicha como opinión: «es un editor profesional en el bolsillo, y menos mal que cada imagen lleva una
 *   marca invisible de IA».
 *
 * Estilo v2 tematizado (imagen generativa) y «publicación útil» (README): apertura y cortes «iris» (obturador de cámara) en
 * azul Google; fotos UHD generadas con IA en local (./img.sh: banana, paisaje, capas; parallax 2.5D); 3D (models3d.tsx):
 * logo real de Google en 3D en el gancho y la miniatura, logos de Gemini y Google en 3D en «lo útil» y la foto en una
 * tarjeta 3D (PhotoCard3D) en la opinión; la foto que se separa en tres capas en 3D (fondo, objetos, texto), selección
 * del objeto (TargetMark), relleno de lo que había detrás, mover y borrar; escalera 1K-2K-4K-8K; escáner que revela la
 * marca invisible; tarjeta «MI OPINIÓN», toque en SÍ/NO y dos efectos gta-fx en español (sello «CONFIRMADO · Blog de
 * Google · Android Authority · 8 dic. 2026» y misión «Lo útil · Pruébalo ya»).
 * Logos reales: node src/tools/logos.mjs google gemini
 */
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { Embers, lerp, MetalText, sceneF, Sfx, Shockwave, Slam, Sparks, SpeedLines, Starburst, TEAR, WhiteFlash } from "./fx";
import { C, clamp, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, wordF } from "./lib";
import { GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";
import { Hero3D, Logo3D, PhotoCard3D, Stage3D } from "./models3d";
import { AiImageNote, Glint, photoSrc, UhdPhoto } from "./photo";
import { CircleMark, makeEnter, PixelBurst, TargetMark, TRANS_SFX } from "./transitions";

const IMG = "2026-12-09-ia"; // fotos de ./img.sh stories/2026-12-09-ia (prompts en script.json → "imagenes")

const DATE = "9 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="NOTICIA IA" date={DATE} />;
const BLUE = "#4285F4"; // azul de Google
const BLUE_L = "#8AB4F8";
const BLUE_XL = "#D2E3FC";
const YEL = "#FBBC05"; // amarillo de Google (y del plátano)
const YEL_L = "#FFE08A";
const GREEN = "#34A853";
const GREEN_L = "#81E6A0";
const RED = "#EA4335";
const BLUES: [string, string, string] = ["#FFFFFF", BLUE_L, BLUE];
const YELS: [string, string, string] = ["#FFFFFF", YEL_L, YEL];

// transiciones del tema: obturador de cámara («iris») en azul Google, la de la imagen generativa
const Open = makeEnter("iris", 1, BLUE, BLUE_L, -3);
const irisIn = makeEnter("iris", 1, BLUE, BLUE_L);
const irisOut = makeEnter("iris", -1, BLUE, BLUE_L);

const Pill: React.FC<{ children: React.ReactNode; at: number; style?: React.CSSProperties; bg?: string; border?: string; size?: number; glow?: string; color?: string }> = ({
  children,
  at,
  style,
  bg = "rgba(4,10,28,0.88)",
  border = BLUE_L,
  size = 40,
  glow = BLUE,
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

// ---------- iconos ----------
const CheckIcon: React.FC<{ size: number; color?: string }> = ({ size, color = C.ink }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <path d="M 8 21 L 17 30 L 33 11" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx={20} cy={14} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} />
    <circle cx={16.5} cy={10.5} r={3} fill="#fff" opacity={0.8} />
    <path d="M 20 24 L 20 38" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
  </svg>
);

/** Tres planos apilados: el icono de «capas». */
const LayersIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <path d="M 20 25 L 36 30 L 20 36 L 4 30 Z" fill={BLUE} stroke={C.ink} strokeWidth={2.4} strokeLinejoin="round" />
    <path d="M 20 15 L 36 20 L 20 26 L 4 20 Z" fill={YEL} stroke={C.ink} strokeWidth={2.4} strokeLinejoin="round" />
    <path d="M 20 5 L 36 10 L 20 16 L 4 10 Z" fill={GREEN} stroke={C.ink} strokeWidth={2.4} strokeLinejoin="round" />
  </svg>
);

const HandIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <path d="M 12 22 V 9 C 12 6 16 6 16 9 V 19 V 6 C 16 3 20 3 20 6 V 19 V 8 C 20 5 24 5 24 8 V 20 V 12 C 24 9 28 9 28 12 V 25 C 28 32 24 36 18 36 C 13 36 10 33 7 28 L 4 22 C 3 19 7 17 9 20 Z" fill="#fff" stroke={C.ink} strokeWidth={2.4} strokeLinejoin="round" />
  </svg>
);

const BinIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <path d="M 9 12 H 31 L 29 36 H 11 Z" fill={RED} stroke={C.ink} strokeWidth={2.4} strokeLinejoin="round" />
    <path d="M 6 11 H 34 M 16 11 V 7 H 24 V 11" fill="none" stroke={C.ink} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 16 17 V 31 M 24 17 V 31" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
  </svg>
);

const ThumbIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
    <path d="M 6 18 H 12 V 36 H 6 Z" fill={BLUE_L} stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M 12 18 L 19 5 C 23 5 24 8 23 12 L 22 16 H 32 C 35 16 36 19 35 21 L 32 33 C 31 35 30 36 28 36 H 12 Z" fill="#fff" stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
  </svg>
);

/** Plátano vectorial: el «objeto» de la foto (y guiño al nombre del modelo). */
const Banana: React.FC<{ size: number }> = ({ size }) => {
  const id = "bn" + React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF6B0" />
          <stop offset="0.45" stopColor="#FFD83A" />
          <stop offset="1" stopColor="#E3A200" />
        </linearGradient>
      </defs>
      <ellipse cx={108} cy={182} rx={70} ry={10} fill="rgba(0,0,0,0.35)" />
      <path d="M 34 58 C 42 142 112 182 178 150 C 186 146 188 137 179 135 C 122 150 72 120 56 50 C 54 41 35 43 34 58 Z" fill={`url(#${id})`} stroke="#2A1A00" strokeWidth={6} strokeLinejoin="round" />
      <path d="M 50 70 C 66 120 112 146 160 142" fill="none" stroke="#FFF9D6" strokeWidth={7} strokeLinecap="round" opacity={0.85} />
      <path d="M 70 64 C 84 104 116 128 160 132" fill="none" stroke="#C98A00" strokeWidth={3} strokeLinecap="round" opacity={0.5} />
      <path d="M 34 58 L 30 36 C 29 29 39 28 41 35 L 45 52" fill="#6B4A12" stroke="#2A1A00" strokeWidth={5} strokeLinejoin="round" />
      <path d="M 178 150 C 186 146 188 137 179 135 L 172 140 Z" fill="#4A3008" stroke="#2A1A00" strokeWidth={3} strokeLinejoin="round" />
    </svg>
  );
};

// cursor de toque (círculo blanco)
const Tap: React.FC<{ x: number; y: number; down: boolean; opacity: number }> = ({ x, y, down, opacity }) => (
  <div style={{ position: "absolute", left: x - 38, top: y - 38, width: 76, height: 76, borderRadius: 38, background: "rgba(255,255,255,0.28)", border: "6px solid #fff", boxShadow: `0 0 0 4px ${C.ink}`, scale: String(down ? 0.8 : 1), opacity }} />
);

// =====================================================================
// LA FOTO EN CAPAS (CSS 3D): fondo (foto UHD), objetos (el plátano) y texto, que se separan en profundidad
// =====================================================================
type LayerStackProps = {
  left: number;
  top: number;
  w: number;
  h: number;
  explode: number; // 0 = foto plana · 1 = capas separadas
  rx: number; // giro en grados
  ry: number;
  photo: string;
  tags?: [number, number, number]; // opacidad de las etiquetas FONDO / OBJETOS / TEXTO
  obj?: { x: number; y: number; o: number; s: number }; // plátano en su capa (x, y relativos 0..1)
  hole?: { x: number; y: number }; // hueco que deja el objeto en el fondo
  fill?: number; // 0 = hueco vacío · 1 = rellenado por la IA
  holeOn?: number; // opacidad del hueco (aparece al separar)
  sel?: number; // 0..1 selección del objeto
  text?: string;
};

const LayerStack: React.FC<LayerStackProps> = ({ left, top, w, h, explode, rx, ry, photo, tags = [0, 0, 0], obj = { x: 0.55, y: 0.62, o: 1, s: 1 }, hole = { x: 0.55, y: 0.62 }, fill = 0, holeOn = 0, sel = 0, text = "¡HOLA!" }) => {
  const frame = useCurrentFrame();
  const gap = 150 * explode;
  const tagStyle = (bg: string, fg: string, o: number, pos: React.CSSProperties = {}): React.CSSProperties => ({
    position: "absolute",
    left: -18,
    top: -26,
    fontFamily: FONT_HEAD,
    fontSize: Math.max(26, w * 0.08),
    lineHeight: 1.15,
    color: fg,
    background: bg,
    padding: "0 18px 2px",
    borderRadius: 10,
    boxShadow: `0 6px 0 ${C.ink}`,
    opacity: o,
    scale: String(0.6 + 0.4 * o),
    transformOrigin: "0 100%",
    whiteSpace: "nowrap",
    ...pos,
  });
  const bw = 0.42 * w * obj.s; // tamaño del plátano
  const hw = 0.38 * w;
  const hh = 0.26 * w;
  const sweep = interpolate(fill, [0, 1], [-30, 130]);
  return (
    <div style={{ position: "absolute", left, top, width: w, height: h, perspective: 1500, perspectiveOrigin: "50% 45%" }}>
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateX(${rx}deg) rotateY(${ry}deg)` }}>
        {/* FONDO: la foto UHD */}
        <div style={{ position: "absolute", inset: 0, transform: `translateZ(${-gap}px)` }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 22, border: "4px solid rgba(255,255,255,0.9)", boxShadow: `0 0 ${30 + 30 * explode}px ${BLUE}aa`, overflow: "hidden", background: "#0a1020" }}>
            <Img src={photoSrc(IMG, photo)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            {/* hueco que deja el objeto y relleno de la IA */}
            {holeOn > 0.01 ? (
              <div style={{ position: "absolute", left: hole.x * w - hw / 2, top: hole.y * h - hh / 2, width: hw, height: hh, borderRadius: "50%", opacity: holeOn }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "repeating-conic-gradient(#2a3346 0% 25%, #1a2132 0% 50%) 50% / 26px 26px", opacity: 1 - fill }} />
                <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `linear-gradient(100deg, rgba(255,255,255,0) ${sweep - 30}%, rgba(210,227,252,0.85) ${sweep}%, rgba(255,255,255,0) ${sweep + 30}%)`, opacity: fill > 0 && fill < 1 ? 1 : 0 }} />
                <div style={{ position: "absolute", inset: -4, borderRadius: "50%", border: `4px dashed ${fill >= 1 ? GREEN_L : YEL_L}`, opacity: fill >= 1 ? interpolate(frame % 30, [0, 15, 30], [1, 0.4, 1]) : 1 }} />
              </div>
            ) : null}
          </div>
          <div style={tagStyle(BLUE, "#fff", tags[0], { left: "auto", right: -18, transformOrigin: "100% 100%" })}>FONDO</div>
        </div>
        {/* OBJETOS: el plátano */}
        <div style={{ position: "absolute", inset: 0, transform: "translateZ(0px)", borderRadius: 22, border: `3px dashed rgba(255,224,138,${0.9 * explode})`, background: `rgba(251,188,5,${0.06 * explode})` }}>
          <div style={{ position: "absolute", left: obj.x * w - bw / 2, top: obj.y * h - bw / 2, width: bw, height: bw, opacity: obj.o, scale: String(0.4 + 0.6 * obj.o) }}>
            <Banana size={bw} />
            {sel > 0.01 ? <div style={{ position: "absolute", inset: -12, borderRadius: 18, border: `4px solid ${YEL}`, boxShadow: `0 0 24px ${YEL}`, opacity: sel }} /> : null}
          </div>
          <div style={tagStyle(YEL, C.ink, tags[1], { top: "40%" })}>OBJETOS</div>
        </div>
        {/* TEXTO */}
        <div style={{ position: "absolute", inset: 0, transform: `translateZ(${gap}px)`, borderRadius: 22, border: `3px dashed rgba(129,230,160,${0.9 * explode})`, background: `rgba(52,168,83,${0.05 * explode})` }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.08, textAlign: "center", fontFamily: FONT_HEAD, fontSize: w * 0.2, lineHeight: 1, color: "#fff", WebkitTextStroke: `4px ${C.ink}`, paintOrder: "stroke", textShadow: `0 6px 0 ${C.ink}` }}>{text}</div>
          <div style={tagStyle(GREEN, "#fff", tags[2])}>TEXTO</div>
        </div>
      </div>
    </div>
  );
};

// =====================================================================
// 1. GANCHO — se abre con el obturador azul: «NANO BANANA 3» cae, el logo de Google en 3D, «NUEVO MODELO DE IMÁGENES»
//    y «EDITA POR CAPAS» con las capas que se abren
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fGoo = Math.max(0, w("google") - 2);
  const fLan = w("lanza") - 2;
  const fNano = w("nano") - 2;
  const f3 = w("nano") + 12; // «Nano Banana 3» es una sola palabra en la línea de tiempo: el «tres» suena ~0,4 s después
  const fImg = w("imagenes") - 2;
  const fEdi = w("edita") - 2;
  const fCap = w("capas") - 2;
  const shA = useShake(f3, 10, 16);
  const shB = useShake(fCap, 9, 14);
  const z = punch(frame, fps, f3, 0.05) * punch(frame, fps, fCap, 0.04);
  const open = interpolate(frame, [fEdi, fCap + 6], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (
    <AbsoluteFill style={{ background: "#030714" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <Open>
          <UhdPhoto dir={IMG} name="banana" dur={dur} zoom={[1.08, 1.22]} par={[-30, 28]} dim={0.5} tint={BLUE} />
          <Embers n={30} seed="nbh" size={0.8} opacity={0.6} speed={0.9} palette={YELS} />
          <Glint at={f3 + 2} color={BLUE_XL} />
        </Open>
        <AiImageNote top={118} align="right" />
        {/* «NANO BANANA 3» cae desde el primer fotograma */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 226, display: "flex", justifyContent: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <MetalText text="NANO BANANA" size={128} top="#FFFFFF" mid={YEL_L} bot={YEL} shineAt={fNano + 4} glow={YEL} />
          </Slam>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 372, display: "flex", justifyContent: "center", opacity: frame >= f3 ? 1 : 0 }}>
          <div style={{ position: "relative" }}>
            <Starburst at={f3} r={240} color={YEL_L} />
            <Slam at={f3} from={3} dur={5} rotate={-10}>
              <div style={{ fontFamily: FONT_HEAD, fontSize: 150, lineHeight: 1, color: "#fff", background: BLUE, padding: "0 34px 6px", borderRadius: 22, rotate: "-4deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px ${BLUE}` }}>3</div>
            </Slam>
          </div>
        </div>
        {/* logo real de Google en 3D */}
        <Stage3D top={540} height={470} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={BLUE_XL}>
          <Hero3D at={fGoo} spin={0} sway={0.5} float={0.05} turn={-1.6} flips={[fLan + 2, fCap]}>
            <Logo3D slug="google" size={2.5} />
          </Hero3D>
        </Stage3D>
        <Shockwave at={fGoo + 2} x={540} y={775} color={BLUE_L} max={340} width={16} />
        {/* «NUEVO MODELO DE IMÁGENES» */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1010 }}>
          <Pill at={fImg} size={38}>
            NUEVO MODELO DE IMÁGENES
          </Pill>
        </div>
        {/* «EDITA POR CAPAS» con las tres capas que se abren */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1104, display: "flex", justifyContent: "center", alignItems: "center", gap: 22, opacity: frame >= fEdi ? 1 : 0 }}>
          <div style={{ position: "relative", width: 150, height: 120, scale: String(popSpring(frame, fps, fEdi)) }}>
            {[GREEN, YEL, BLUE].map((c, i) => (
              <div key={c} style={{ position: "absolute", left: 18, top: 40 + (i - 1) * 26 * open, width: 114, height: 54, background: c, border: `4px solid ${C.ink}`, borderRadius: 10, transform: "perspective(400px) rotateX(58deg) rotateZ(-30deg)", boxShadow: `0 0 18px ${c}` }} />
            ))}
          </div>
          <Slam at={fCap} from={2.6} dur={5} rotate={-6}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 92, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 34px 4px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)`, whiteSpace: "nowrap" }}>
              EDITA POR CAPAS
            </div>
          </Slam>
        </div>
        <Shockwave at={f3} x={540} y={450} color={YEL_L} max={460} />
        <Sparks at={f3} x={540} y={450} n={30} seed="nbs" speed={26} colors={["#FFFFFF", YEL_L, YEL, BLUE_L]} />
        <Sparks at={fCap} x={720} y={1160} n={26} seed="nbc" speed={22} colors={["#FFFFFF", YEL_L, GREEN_L, BLUE_L]} />
      </AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="9 DIC 2026" />
      </div>
      <WhiteFlash at={f3} peak={0.3} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto» (cronómetro azul sobre las capas de cristal desenfocadas)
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
        <UhdPhoto dir={IMG} name="capas" dur={dur} zoom={[1.2, 1.3]} par={[0, 0]} dim={0.5} tint={BLUE} />
      </AbsoluteFill>
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#05102a" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#10284f" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={BLUE} strokeWidth="34" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${BLUE})` }} />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          {[5, 4, 3, 2, 1].map((k) => (
            <line key={k} x1="280" y1="280" x2="280" y2="112" stroke={BLUE_L} strokeWidth="10" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
          ))}
          <line x1="280" y1="280" x2="280" y2="110" stroke={C.yellow} strokeWidth="10" strokeLinecap="round" transform={`rotate(${ang} 280 280)`} />
          <circle cx="280" cy="280" r="18" fill={C.yellow} />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <MaskLine delay={0} size={104} shadow={C.ink}>
          Te lo cuento en
        </MaskLine>
        <Slam at={fMenos - 2} from={2.3} dur={5} rotate={6}>
          <div style={{ marginTop: 12, fontFamily: FONT_HEAD, fontSize: 118, color: "#fff", background: BLUE, padding: "0 30px 10px", rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 60px ${BLUE}` }}>MENOS DE 1 MINUTO</div>
        </Slam>
      </div>
      <CircleMark at={fMenos + 2} w={530} h={248} color={YEL_L} width={10} style={{ left: 528, top: 1036 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. LAS CAPAS — sello gta-fx «CONFIRMADO · Blog de Google · Android Authority»; la foto se separa en fondo, objetos y
//    texto; la IA rellena el hueco de detrás y el plátano se mueve y se borra
// =====================================================================
const ST_L = 300;
const ST_T = 330;
const ST_W = 480;
const ST_H = 620;

const Capas: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("capas", q, startMs);
  const fSep = Math.max(0, w("separa") - 2);
  const fFon = w("fondo") - 2;
  const fObj = w("objetos") - 2;
  const fTex = w("texto") - 2;
  const fRel = w("rellena") - 2;
  const fDet = w("detras") - 2;
  const fMov = w("moverlos") - 2;
  const fBor = w("borrarlos") - 2;
  const stampFrom = 2;
  const stampLen = 76;
  const sh = useShake(fBor + 4, 9, 14);
  const explode = interpolate(frame, [fSep, fSep + 16], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const rx = 12 * explode;
  const ry = -34 * explode + 5 * Math.sin(frame / 30) * explode;
  const tagIn = (f: number) => interpolate(frame, [f, f + 6], [0, 1], clamp);
  const fill = interpolate(frame, [fRel + 2, fDet + 10], [0, 1], clamp);
  const mv = interpolate(frame, [fMov, fMov + 12], [0, 1], { ...clamp, easing: Easing.bezier(0.45, 0, 0.2, 1) });
  const del = interpolate(frame, [fBor + 2, fBor + 10], [1, 0], clamp);
  const obj = { x: 0.55 - 0.28 * mv, y: 0.66 - 0.06 * Math.sin(mv * Math.PI), o: del, s: 1 };
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fObj, 0.02) * punch(frame, fps, fBor + 4, 0.03)) }}>
      <UhdPhoto dir={IMG} name="capas" dur={dur} zoom={[1.05, 1.2]} par={[24, -22]} dim={0.55} tint={BLUE} />
      <Embers n={18} seed="nbk" size={0.6} opacity={0.5} speed={0.6} palette={BLUES} />
      <AiImageNote top={192} />
      <Bar active={1} />
      <LayerStack
        left={ST_L}
        top={ST_T}
        w={ST_W}
        h={ST_H}
        explode={explode}
        rx={rx}
        ry={ry}
        photo="paisaje"
        tags={[tagIn(fFon), tagIn(fObj), tagIn(fTex)]}
        obj={obj}
        hole={{ x: 0.55, y: 0.66 }}
        holeOn={explode}
        fill={fill}
        sel={interpolate(frame, [fObj, fObj + 4, fMov + 14, fMov + 20], [0, 1, 1, 0], clamp)}
      />
      {/* selección del objeto: mira de enfoque */}
      <TargetMark at={fObj} size={220} color={YEL} light={YEL_L} style={{ left: 540 - 110, top: ST_T + ST_H * 0.66 - 110 }} />
      {/* sello gta-fx traducido: «CONFIRMADO · Fuente: Blog de Google · Android Authority · Lanzamiento 8 dic. 2026» */}
      <GtaFx name="ia9-sello" from={stampFrom} durationInFrames={Math.max(1, Math.min(stampLen, dur - stampFrom))} style={{ scale: "0.7", transformOrigin: "66px 1413px", translate: "0 -138px" }} />
      {/* «LA IA RELLENA LO DE DETRÁS» */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000 }}>
        <Pill at={fRel} size={36} border={GREEN_L} glow={GREEN}>
          LA IA RELLENA <span style={{ color: GREEN_L }}>LO DE DETRÁS</span>
        </Pill>
      </div>
      {/* acciones: mover y borrar */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1110, display: "flex", justifyContent: "center", gap: 26 }}>
        {[
          { t: "MOVER", at: fMov, Icon: HandIcon, c: YEL },
          { t: "BORRAR", at: fBor, Icon: BinIcon, c: RED },
        ].map((b) => (
          <div key={b.t} style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 64, lineHeight: 1.1, color: frame >= b.at && b.c === YEL ? C.ink : "#fff", background: frame >= b.at ? b.c : "rgba(4,10,28,0.85)", border: `4px solid ${frame >= b.at ? "#fff" : "rgba(255,255,255,0.35)"}`, padding: "4px 28px 8px 18px", borderRadius: 18, boxShadow: `0 10px 0 ${C.ink}${frame >= b.at ? `, 0 0 40px ${b.c}` : ""}`, opacity: frame >= fMov - 8 ? 1 : 0, scale: String(popSpring(frame, fps, fMov - 8) * (frame >= b.at ? punch(frame, fps, b.at, 0.1) : 1)) }}>
            <b.Icon size={58} />
            {b.t}
          </div>
        ))}
      </div>
      <PixelBurst at={fBor + 4} x={470} y={ST_T + ST_H * 0.62} seed="nbp" n={28} colors={["#FFFFFF", YEL_L, YEL, BLUE_L]} />
      <Shockwave at={fSep + 2} x={540} y={ST_T + ST_H / 2} color={BLUE_L} max={520} />
      <Sparks at={fDet + 8} x={600} y={ST_T + ST_H * 0.66} n={22} seed="nbr" speed={20} colors={["#FFFFFF", GREEN_L, BLUE_XL]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LO ÚTIL — misión gta-fx «Lo útil · Pruébalo ya»; app de Gemini y buscador (logos en 3D), fondo transparente y
//    escalera de resolución 1K-2K-4K-8K
// =====================================================================
const RES = [
  { t: "1K", h: 54 },
  { t: "2K", h: 92 },
  { t: "4K", h: 140 },
  { t: "8K", h: 200 },
];

const Util: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("util", q, startMs);
  const fUti = Math.max(0, w("util") - 2);
  const fGem = w("gemini") - 2;
  const fBus = w("buscador") - 2;
  const fTra = w("transparentes") - 2;
  const fAmp = w("amplia") - 2;
  const f8k = w("8k") - 2;
  const fxFrom = Math.max(0, fUti + 2);
  const fxLen = Math.max(1, Math.min(147, dur - fxFrom));
  const sh = useShake(f8k, 10, 16);
  const tiles = [
    { slug: "gemini", name: "APP GEMINI", at: fGem },
    { slug: "google", name: "BUSCADOR", at: fBus },
  ];
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, f8k, 0.04)) }}>
      <UhdPhoto dir={IMG} name="paisaje" dur={dur} zoom={[1.15, 1.25]} par={[-24, 24]} dim={0.62} tint={BLUE} />
      <Embers n={14} seed="nbu" size={0.55} opacity={0.45} speed={0.5} palette={BLUES} />
      <AiImageNote top={192} />
      <Bar active={2} />
      {/* etiqueta «LO ÚTIL» (consejo de TikTok: detalles útiles) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT_HEAD, fontSize: 60, color: C.ink, background: C.yellow, padding: "0 30px 4px 18px", borderRadius: 14, rotate: "-2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 40px rgba(255,210,63,0.5)` }}>
          <PinIcon size={54} />
          LO ÚTIL
        </div>
      </div>
      {/* misión gta-fx traducida: «Lo útil · Pruébalo ya» → «Llega a la app de Gemini y al buscador» */}
      <GtaFx name="ia9-objetivo" from={fxFrom} durationInFrames={fxLen} style={{ translate: "0 20px" }} />
      {/* dónde: app de Gemini y buscador de Google (logos reales en 3D) */}
      {tiles.map((t, i) => (
        <div
          key={t.slug}
          style={{
            position: "absolute",
            left: 90 + i * 470,
            top: 640,
            width: 430,
            height: 220,
            borderRadius: 26,
            background: "rgba(4,10,28,0.86)",
            border: `3px solid ${BLUE_L}`,
            boxShadow: `0 10px 0 ${C.ink}, 0 0 30px ${BLUE}88`,
            opacity: frame >= t.at ? 1 : 0,
            scale: String(popSpring(frame, fps, t.at)),
          }}
        >
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 18, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 46, color: "#fff" }}>{t.name}</div>
        </div>
      ))}
      <Stage3D left={90} top={630} width={430} height={170} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={BLUE_XL}>
        <Hero3D at={fGem} spin={0} sway={0.5} float={0.04} turn={-1.6}>
          <Logo3D slug="gemini" size={2.1} />
        </Hero3D>
      </Stage3D>
      <Stage3D left={560} top={630} width={430} height={170} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={BLUE_XL}>
        <Hero3D at={fBus} spin={0} sway={0.5} float={0.04} turn={-1.6}>
          <Logo3D slug="google" size={2.0} />
        </Hero3D>
      </Stage3D>
      {/* fondo transparente (PNG) */}
      <div style={{ position: "absolute", left: 90, top: 900, width: 430, height: 330, borderRadius: 26, overflow: "hidden", border: `3px solid ${YEL_L}`, boxShadow: `0 10px 0 ${C.ink}, 0 0 30px ${YEL}66`, opacity: frame >= fTra ? 1 : 0, scale: String(popSpring(frame, fps, fTra)) }}>
        <div style={{ position: "absolute", inset: 0, background: "repeating-conic-gradient(#e9edf5 0% 25%, #b9c2d3 0% 50%) 50% / 40px 40px" }} />
        <div style={{ position: "absolute", left: 215 - 95, top: 36, width: 190, height: 190, rotate: `${Math.sin((frame - fTra) / 8) * 6}deg` }}>
          <Banana size={190} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "8px 0 12px", textAlign: "center", fontFamily: FONT_HEAD, fontSize: 40, lineHeight: 1.05, color: "#fff", background: "rgba(4,10,28,0.88)" }}>
          FONDO TRANSPARENTE
        </div>
      </div>
      {/* escalera de resolución: hasta 8K */}
      <div style={{ position: "absolute", left: 560, top: 900, width: 430, height: 330, borderRadius: 26, background: "rgba(4,10,28,0.86)", border: `3px solid ${BLUE_L}`, boxShadow: `0 10px 0 ${C.ink}`, opacity: frame >= fAmp - 4 ? 1 : 0, scale: String(popSpring(frame, fps, fAmp - 4)) }}>
        <div style={{ position: "absolute", left: 30, right: 30, bottom: 88, height: 210, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          {RES.map((r, k) => {
            const at = fAmp + k * 4;
            const g = interpolate(frame, [at, at + 8], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
            const top = k === 3;
            return (
              <div key={r.t} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <div style={{ fontFamily: FONT_HEAD, fontSize: top ? 46 : 32, color: top ? YEL : "#fff", opacity: g }}>{r.t}</div>
                <div style={{ width: 70, height: r.h * g, borderRadius: 10, background: top ? `linear-gradient(180deg, ${YEL_L}, ${YEL})` : `linear-gradient(180deg, ${BLUE_L}, ${BLUE})`, border: `3px solid ${C.ink}`, boxShadow: top ? `0 0 30px ${YEL}` : "none" }} />
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 52, color: "#fff", opacity: frame >= f8k ? 1 : 0 }}>
          HASTA <span style={{ color: YEL }}>8K</span>
        </div>
      </div>
      <CircleMark at={f8k + 2} w={170} h={110} color={YEL_L} width={8} style={{ left: 845, top: 926 }} />
      <Shockwave at={f8k} x={880} y={1000} color={YEL_L} max={300} />
      <Sparks at={f8k} x={880} y={1000} n={24} seed="nb8" speed={22} colors={["#FFFFFF", YEL_L, YEL, BLUE_L]} />
      <Sparks at={fTra + 4} x={305} y={1030} n={18} seed="nbt" speed={18} colors={["#FFFFFF", YEL_L, BLUE_XL]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. MI OPINIÓN — un editor profesional en el bolsillo; un escáner revela la marca invisible de IA (SynthID)
// =====================================================================
const CARD_CX = 540;
const CARD_CY = 760;

const Opinion: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("opinion", q, startMs);
  const fEdi = Math.max(0, w("editor") - 2);
  const fBol = w("bolsillo") - 2;
  const fMen = w("menos") - 2;
  const fMar = w("marca") - 2;
  const fInv = w("invisible") - 2;
  const fIA = w("ia") - 2;
  const sh = useShake(fMen, 10, 16);
  const scan = interpolate(frame, [fMar, fIA + 8], [0, 1], { ...clamp, easing: EASE_MOVE });
  const scanOn = frame >= fMar;
  // zona aproximada de la tarjeta 3D en pantalla
  const cw = 300;
  const ch = 530;
  const cl = CARD_CX - cw / 2;
  const ct = CARD_CY - ch / 2;
  const marks = Array.from({ length: 7 * 12 }, (_, i) => ({ x: (i % 7) / 6, y: Math.floor(i / 7) / 11 }));
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fMen, 0.05)) }}>
      <AbsoluteFill style={{ filter: "blur(4px)", scale: "1.06" }}>
        <UhdPhoto dir={IMG} name="capas" dur={dur} zoom={[1.25, 1.35]} par={[0, 0]} dim={0.58} tint={BLUE} />
      </AbsoluteFill>
      <AiImageNote top={192} />
      <Bar active={3} />
      {/* tarjeta «MI OPINIÓN» (consejo de TikTok: da tu opinión sincera) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_HEAD, fontSize: 62, color: "#fff", background: BLUE, padding: "0 32px 4px 14px", borderRadius: 16, rotate: "2deg", boxShadow: `0 8px 0 ${C.ink}, 0 0 44px ${BLUE}` }}>
          <div style={{ width: 70, height: 70, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CommentBubble w={64} />
          </div>
          MI OPINIÓN
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 350, display: "flex", justifyContent: "center", alignItems: "center", gap: 18 }}>
        <MaskLine delay={fEdi - 2} size={74} shadow={C.ink}>
          Un editor pro
        </MaskLine>
        <MaskLine delay={fBol - 2} size={74} color={YEL_L} shadow={C.ink}>
          en el bolsillo
        </MaskLine>
        <div style={{ opacity: frame >= fBol ? 1 : 0, scale: String(popSpring(frame, fps, fBol)), rotate: `${Math.sin(frame / 6) * 6}deg` }}>
          <ThumbIcon size={70} />
        </div>
      </div>
      {/* la foto en una tarjeta 3D */}
      <Stage3D top={460} height={600} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={BLUE_XL}>
        <Hero3D at={-4} spin={0} sway={0.18} float={0.03} turn={-1.2} flips={[fBol]}>
          <PhotoCard3D dir={IMG} name="paisaje" width={2.55} accent={BLUE} />
        </Hero3D>
      </Stage3D>
      {/* escáner: revela la marca invisible */}
      {scanOn ? (
        <div style={{ position: "absolute", left: cl, top: ct, width: cw, height: ch, overflow: "hidden", borderRadius: 14 }}>
          {marks.map((m, i) => {
            const vis = interpolate(scan, [m.y - 0.02, m.y + 0.06], [0, 1], clamp);
            return (
              <div key={i} style={{ position: "absolute", left: 18 + m.x * (cw - 60), top: 14 + m.y * (ch - 44), fontFamily: FONT_BODY, fontWeight: 900, fontSize: 18, color: BLUE_XL, opacity: 0.75 * vis, textShadow: `0 0 8px ${BLUE}` }}>
                ◆IA
              </div>
            );
          })}
          <div style={{ position: "absolute", left: 0, right: 0, top: scan * ch - 6, height: 12, background: `linear-gradient(90deg, rgba(0,0,0,0), ${BLUE_XL}, rgba(0,0,0,0))`, boxShadow: `0 0 30px ${BLUE_L}`, opacity: scan < 1 ? 1 : 0 }} />
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000, display: "flex", justifyContent: "center", opacity: frame >= fMen ? 1 : 0 }}>
        <div style={{ position: "relative" }}>
          <Starburst at={fMen} r={300} color={YEL_L} />
          <Slam at={fMen} from={2.4} dur={6} rotate={-5}>
            <MetalText text="MENOS MAL" size={120} top="#FFFFFF" mid={YEL_L} bot={YEL} shineAt={fMen + 8} glow={YEL} />
          </Slam>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1150 }}>
        <Pill at={fInv} size={36} border={BLUE_XL}>
          MARCA INVISIBLE <span style={{ color: BLUE_L }}>SYNTHID</span> EN CADA IMAGEN
        </Pill>
      </div>
      <Shockwave at={fMen} x={540} y={1060} color={YEL_L} max={460} />
      <Sparks at={fMen} x={540} y={1060} n={30} seed="nbo" speed={26} colors={["#FFFFFF", YEL_L, YEL, BLUE_L]} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — ¿Lo usarías para editar tus fotos? las capas girando + toque en SÍ/NO
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fEdi = w("editar") - 2;
  const fFot = w("fotos") - 2;
  const fTe = w("te") - 2;
  const fCom = w("comentarios");
  const fTap = fFot + 12;
  const tx = lerp(frame, fFot - 2, fTap - 2, 960, 300, EASE_MOVE);
  const ty = lerp(frame, fFot - 2, fTap - 2, 1250, 1000, EASE_MOVE);
  const press = interpolate(frame, [fTap - 2, fTap, fTap + 3, fTap + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe, 8, 12);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <UhdPhoto dir={IMG} name="banana" dur={dur} zoom={[1.1, 1.22]} par={[22, -22]} dim={0.55} tint={BLUE} />
      <Embers n={16} seed="nbz" size={0.55} opacity={0.45} speed={0.5} palette={YELS} />
      <AiImageNote top={192} />
      <Bar active={4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center" }}>
        <MaskLine delay={0} size={84} shadow={C.ink}>
          ¿Lo usarías
        </MaskLine>
        <MaskLine delay={fEdi - 6} size={84} color={YEL_L} shadow={C.ink}>
          para editar tus fotos?
        </MaskLine>
      </div>
      {/* las capas, girando */}
      <LayerStack left={400} top={470} w={280} h={360} explode={1} rx={12} ry={-30 + 16 * Math.sin(frame / 14)} photo="paisaje" obj={{ x: 0.55, y: 0.66, o: 1, s: 1 }} />
      <div style={{ position: "absolute", left: 70, right: 70, top: 915, display: "flex", gap: 30, justifyContent: "center" }}>
        {[
          { t: "SÍ", c: GREEN },
          { t: "NO", c: RED },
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
              scale: String(popSpring(frame, fps, 6 + i * 4) * (i === 0 ? press : 1 + 0.03 * Math.sin((frame + 10) / 5))),
              boxShadow: `0 10px 0 ${C.ink}, 0 0 ${i === 0 && frame >= fTap ? 70 : 36}px ${b.c}`,
            }}
          >
            {b.t}
            {i === 0 && frame >= fTap ? (
              <div style={{ position: "absolute", right: -18, top: -18, width: 66, height: 66, borderRadius: 33, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", scale: String(popSpring(frame, fps, fTap)), boxShadow: `0 4px 0 ${C.ink}` }}>
                <CheckIcon size={40} color={GREEN} />
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <Shockwave at={fTap} x={300} y={995} color={GREEN_L} max={300} width={20} />
      <Sparks at={fTap} x={300} y={995} n={22} seed="nbt2" speed={20} dur={16} colors={["#FFFFFF", GREEN_L, YEL_L]} />
      {frame >= fFot - 2 && frame < fTap + 16 ? <Tap x={tx} y={ty} down={frame >= fTap - 2 && frame < fTap + 4} opacity={interpolate(frame, [fTap + 8, fTap + 16], [1, 0], clamp)} /> : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1112, display: "flex", justifyContent: "center" }}>
        <Slam at={fTe} from={2.4} dur={5} rotate={-8}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 76, lineHeight: 1.15, color: "#fff", background: BLUE, padding: "0 30px 4px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${BLUE}` }}>
            TE LEO EN COMENTARIOS
          </div>
        </Slam>
      </div>
      <div style={{ position: "absolute", left: 930, top: 1100, scale: String(frame >= fCom - 2 ? popSpring(frame, fps, fCom - 2) : 0), rotate: `${Math.sin(frame / 5) * 5}deg` }}>
        <CommentBubble w={130} />
      </div>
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
      <div style={{ position: "absolute", left: 50, right: 50, top: 1226, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 19, lineHeight: 1.3, color: "#fff", opacity: lerp(frame, 10, 20, 0, 0.8) }}>
        Fuentes: blog oficial de Google, Android Authority y Android Central (8 dic. 2026)
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#030714" }}>
    <UhdPhoto dir={IMG} name="banana" dur={1} zoom={[1.12, 1.12]} par={[0, 0]} dim={0.42} tint={BLUE} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: C.red, padding: "10px 28px", borderRadius: 10, letterSpacing: "0.08em", boxShadow: `0 0 40px ${C.red}` }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 22 }}>
        <MetalText text="NANO BANANA" size={150} top="#FFFFFF" mid={YEL_L} bot={YEL} shineAt={-100} glow={YEL} />
      </div>
      <div style={{ marginTop: 8, fontFamily: FONT_HEAD, fontSize: 150, lineHeight: 1, color: "#fff", background: BLUE, padding: "0 40px 6px", borderRadius: 24, rotate: "-4deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px ${BLUE}` }}>3</div>
    </div>
    <LayerStack left={330} top={760} w={420} h={540} explode={1} rx={12} ry={-30} photo="paisaje" tags={[1, 1, 1]} obj={{ x: 0.55, y: 0.66, o: 1, s: 1 }} />
    <Stage3D left={40} top={700} width={360} height={360} fov={30} camera={[0, 0, 10]} fade={0} accent={BLUE} light={BLUE_XL}>
      <Hero3D at={-60} spin={0} float={0} rotation={[0.08, 0.45, 0]}>
        <Logo3D slug="google" size={3.4} />
      </Hero3D>
    </Stage3D>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1380, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: FONT_HEAD, fontSize: 112, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 44px 4px 26px", borderRadius: 18, rotate: "-3deg", boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)`, whiteSpace: "nowrap" }}>
        <LayersIcon size={100} />
        EDITA POR CAPAS
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1600, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#fff", opacity: 0.8 }}>
      NOTICIA IA · EN MENOS DE 1 MINUTO
    </div>
    <AiImageNote top={1662} text="IMAGEN DE FONDO GENERADA CON IA" />
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, Enter: irisIn, overlap: TEAR, sfx: null },
  { key: "capas", firstSeg: "capas", C: Capas, Enter: irisOut, overlap: TEAR, sfx: null },
  { key: "util", firstSeg: "util", C: Util, Enter: irisIn, overlap: TEAR, sfx: null },
  { key: "opinion", firstSeg: "opinion", C: Opinion, Enter: irisOut, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: irisIn, overlap: TEAR, sfx: null },
];

const CUT_SFX: Record<string, string> = { lema: TRANS_SFX.iris, capas: TRANS_SFX.iris, util: TRANS_SFX.iris, opinion: TRANS_SFX.iris, cierre: TRANS_SFX.iris };

export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  const f3 = at("hook", "nano") + 14; // el «tres» de «Nano Banana 3»
  return (
    <>
      {/* gancho: obturador + golpe, el logo, el «3» y «edita por capas» */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src={TRANS_SFX.iris} volume={0.42} />
      <Sfx at={Math.max(1, at("hook", "google"))} src="pop" volume={0.3} />
      <Sfx at={f3 - 6} src="riser" volume={0.2} />
      <Sfx at={f3 - 2} src="impact" volume={0.42} />
      <Sfx at={at("hook", "imagenes") - 2} src="blip" volume={0.26} />
      <Sfx at={at("hook", "edita") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("hook", "capas") - 2} src="stamp" volume={0.4} />
      {/* corte en cada cambio de escena: obturador */}
      {Object.entries(CUT_SFX).map(([id, src]) => (
        <Sfx key={id} at={sceneF(id) - 1} src={src} volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={sceneF("capas") + 14} src="stamp" volume={0.4} />
      <Sfx at={at("capas", "separa") - 2} src="whoosh" volume={0.3} />
      <Sfx at={at("capas", "fondo") - 2} src="pop" volume={0.28} />
      <Sfx at={at("capas", "objetos") - 2} src="blip" volume={0.3} />
      <Sfx at={at("capas", "texto") - 2} src="pop" volume={0.28} />
      <Sfx at={at("capas", "rellena") - 2} src="riser" volume={0.2} />
      <Sfx at={at("capas", "moverlos") - 2} src="whoosh" volume={0.28} />
      <Sfx at={at("capas", "borrarlos") + 2} src="impact" volume={0.36} />
      <Sfx at={at("util", "util") - 2} src="pop" volume={0.28} />
      <Sfx at={at("util", "gemini") - 2} src="pop" volume={0.3} />
      <Sfx at={at("util", "buscador") - 2} src="pop" volume={0.3} />
      <Sfx at={at("util", "transparentes") - 2} src="blip" volume={0.28} />
      <Sfx at={at("util", "amplia") - 2} src="riser" volume={0.2} />
      <Sfx at={at("util", "8k") - 2} src="impact" volume={0.4} />
      <Sfx at={at("opinion", "opinion") - 2} src="pop" volume={0.3} />
      <Sfx at={at("opinion", "bolsillo") - 2} src="whoosh" volume={0.26} />
      <Sfx at={at("opinion", "menos") - 2} src="impact" volume={0.4} />
      <Sfx at={at("opinion", "marca") - 2} src="scan" volume={0.3} />
      <Sfx at={at("opinion", "invisible") - 2} src="blip" volume={0.28} />
      <Sfx at={at("cierre", "fotos") + 10} src="pop" volume={0.38} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};
