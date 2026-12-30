/**
 * Piezas comunes del formato "noticia en menos de un minuto".
 * Úsalas en scenes.tsx: TechBackdrop, NewsBar, HookBadge, FixedLine, MidPoll, Poll, Counter, CodeWindow.
 * Desde el 30 dic 2026 (README → Estructura «retención») el lema va escrito con FixedLine, no dicho: `Lema` queda para vídeos antiguos.
 */
import React from "react";
import * as SI from "simple-icons";
import { AbsoluteFill, Img, interpolate, OffthreadVideo, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import LOGOS from "./data/logos.json";
import { CommentBubble } from "./art";
import { MaskLine, TopBar } from "./components";
import { C, clamp, EASE_IN, EASE_MOVE, FONT_BODY, FONT_HEAD, popSpring, ramp, wordF } from "./lib";

export type SceneProps = { dur: number; startMs: number };
export type SceneDef = {
  key: string;
  firstSeg: string;
  /** Si existe, la escena empieza en esta palabra de `firstSeg` (a mitad de frase) en vez de al principio del bloque. */
  startWord?: string;
  C: React.FC<SceneProps>;
  flash?: string;
  /** Entrada propia (p. ej. un zarpazo). Si existe, sustituye al zoom + desenfoque por defecto. */
  Enter?: React.FC<{ children: React.ReactNode }>;
  /** Fotogramas que la escena ANTERIOR sigue viva por debajo mientras entra esta (transición con solape). */
  overlap?: number;
  /** Sonido de la transición (sfx/<nombre>.wav); null = ninguno (p. ej. si lo pone SfxCues). Por defecto whoosh alterno. */
  sfx?: string | null;
};
export const MONO = "'DejaVu Sans Mono', 'Liberation Mono', monospace";

// ---------- fondo tecnológico: rejilla + pistas de circuito con pulsos ----------
export const TechBackdrop: React.FC<{ glow?: string; hue?: string }> = ({ glow = C.nv, hue = "#071A2E" }) => {
  const frame = useCurrentFrame();
  const traces = Array.from({ length: 9 }, (_, i) => {
    const y = 160 + i * 205 + random(`ty${i}`) * 60;
    const x1 = random(`tx${i}`) * 300;
    const x2 = x1 + 260 + random(`tw${i}`) * 300;
    const yy = y + (random(`td${i}`) > 0.5 ? 90 : -90);
    return { d: `M ${x1} ${y} H ${x2} L ${x2 + 90} ${yy} H 1100`, len: x2 - x1 + 130 + 1100 - x2 - 90, phase: random(`tp${i}`) };
  });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 38%, ${hue} 0%, ${C.ink} 70%)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke={glow} strokeOpacity="0.08" strokeWidth="1.5" />
          </pattern>
        </defs>
        <rect width="1080" height="1920" fill="url(#grid)" />
        {traces.map((t, i) => {
          const p = ((frame / 70 + t.phase) % 1) * t.len;
          return (
            <g key={i}>
              <path d={t.d} fill="none" stroke={glow} strokeOpacity={0.14} strokeWidth={3} />
              <path d={t.d} fill="none" stroke={glow} strokeOpacity={0.9} strokeWidth={4} strokeDasharray={`60 ${t.len}`} strokeDashoffset={-p} />
            </g>
          );
        })}
      </svg>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, ${glow}22 0%, transparent 55%)` }} />
    </AbsoluteFill>
  );
};

// ---------- barra superior (categoría + fecha + progreso) ----------
export const NewsBar: React.FC<{ active: number; total: number; label: string; date: string }> = ({ active, total, label, date }) => (
  <TopBar
    active={active}
    total={total}
    color={C.nv}
    label={
      <>
        {label} · <span style={{ color: C.nvLight }}>{date}</span>
      </>
    }
  />
);

// ---------- etiqueta del gancho (p. ej. "ÚLTIMA HORA") ----------
export const HookBadge: React.FC<{ label: string; date: string; color?: string; blink?: boolean }> = ({ label, date, color = C.red, blink = true }) => {
  const frame = useCurrentFrame();
  const on = !blink || Math.floor(frame / 8) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: 80, top: 120, display: "flex", gap: 16, alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: C.white, background: color, padding: "8px 18px", borderRadius: 8, letterSpacing: "0.1em" }}>
        {blink ? <span style={{ opacity: on ? 1 : 0.35 }}>● </span> : null}
        {label}
      </div>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 800, fontSize: 30, color: C.white, opacity: 0.85 }}>{date}</div>
    </div>
  );
};

/** El lema del canal, escrito y pequeño en el gancho: la voz ya no lo dice (30 dic 2026: ahí se iba la gente). Encima de los subtítulos (y ≤ 1275). */
export const FixedLine: React.FC<{ top?: number; hand?: string; bg?: string }> = ({ top = 1226, hand = "#F7B733", bg = "rgba(4,12,34,0.82)" }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 32, lineHeight: 1.2, color: "#fff", background: bg, border: "2px solid rgba(255,255,255,0.45)", borderRadius: 999, padding: "7px 26px 7px 18px", whiteSpace: "nowrap" }}>
      <svg width={36} height={38} viewBox="0 0 36 38">
        <rect x={14} y={0} width={8} height={6} rx={2} fill="#fff" />
        <circle cx={18} cy={21} r={14} fill="none" stroke="#fff" strokeWidth={4} />
        <path d="M 18 21 V 12 M 18 21 L 24 24" stroke={hand} strokeWidth={4} strokeLinecap="round" />
      </svg>
      Te lo cuento en menos de 1 minuto
    </div>
  </div>
);

/** La pregunta del cierre, ya a mitad del vídeo (s 10-20), con dos botones que laten: contestar cuesta un segundo. Sin porcentajes: no hay votos reales.
 *  En la escena siguiente se repite con `at` negativo para que no vuelva a entrar. Sitio: sube el suelo del mundo 3D (`orbit(…, 1112)`) y ponla en y 1146-1262. */
export const MidPoll: React.FC<{ at: number; question: string; yes?: string; no?: string; top?: number; color?: string; light?: string; size?: number }> = ({
  at,
  question,
  yes = "SÍ",
  no = "NO",
  top = 1146,
  color = C.nv,
  light = C.nvLight,
  size = 66,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return null;
  const beat = (k: number) => 1 + 0.07 * Math.max(0, Math.sin((f - at) / 5.5 + k * Math.PI));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", scale: String(popSpring(f, fps, at)) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: "rgba(4,12,34,0.95)", border: `4px solid ${light}`, borderRadius: 28, padding: "9px 12px 9px 30px", boxShadow: `0 10px 0 ${C.ink}, 0 0 44px ${color}88` }}>
        <span style={{ fontFamily: FONT_HEAD, fontSize: size, lineHeight: 1.16, color: "#fff", whiteSpace: "nowrap", marginRight: 8 }}>{question}</span>
        {([[yes, "#1D9C55", "#9CF0BD"], [no, "#D9361E", "#FF9C7C"]] as const).map(([t, c, l], i) => (
          <span key={t} style={{ minWidth: 146, padding: "0 12px", textAlign: "center", fontFamily: FONT_HEAD, fontSize: size - 4, lineHeight: "82px", color: "#fff", borderRadius: 20, background: `linear-gradient(180deg, ${l}, ${c} 46%)`, border: "3px solid rgba(255,255,255,0.7)", textShadow: "0 4px 0 rgba(0,0,0,0.35)", whiteSpace: "nowrap", scale: String(beat(i)) }}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
};

// ---------- escena del lema: cronómetro + "TE LO CUENTO EN MENOS DE 1 MINUTO" ----------
export const Lema: React.FC<SceneProps> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sweep = interpolate(frame, [0, dur], [0, 1], { ...clamp, easing: EASE_MOVE });
  const R = 230;
  const L = 2 * Math.PI * R;
  return (
    <AbsoluteFill>
      <TechBackdrop hue={C.ink} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 560, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600">
          <rect x="250" y="-38" width="60" height="40" rx="8" fill={C.white} />
          <circle cx="280" cy="280" r={R + 24} fill="#0a0f18" stroke={C.white} strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#222a33" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={C.nv} strokeWidth="34" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke={C.white} strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          <line x1="280" y1="280" x2="280" y2="110" stroke={C.red} strokeWidth="10" strokeLinecap="round" transform={`rotate(${sweep * 330} 280 280)`} />
          <circle cx="280" cy="280" r="18" fill={C.red} />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 920, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <MaskLine delay={0} size={104} shadow={C.ink}>
          Te lo cuento en
        </MaskLine>
        <div style={{ marginTop: 10, fontFamily: FONT_HEAD, fontSize: 120, color: C.ink, background: C.nv, padding: "0 30px 10px", rotate: "-2deg", scale: String(popSpring(frame, fps, 6)), boxShadow: `0 0 50px ${C.nv}` }}>
          MENOS DE 1 MINUTO
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- cierre con encuesta Sí/No + burbuja de comentario ----------
export const Poll: React.FC<SceneProps & { line1: string; line2: string; segId: string; commentWord?: string; footer?: string; bar?: React.ReactNode; size1?: number; size2?: number }> = ({
  startMs,
  line1,
  line2,
  segId,
  commentWord = "comentarios",
  footer,
  bar,
  size1 = 170,
  size2 = 180,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fCom = wordF(segId, commentWord, startMs);
  return (
    <AbsoluteFill>
      <TechBackdrop />
      {bar}
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center" }}>
        <MaskLine delay={0} size={size1} shadow={C.ink}>
          {line1}
        </MaskLine>
        <MaskLine delay={4} size={size2} color={C.nvLight} shadow={C.ink}>
          {line2}
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 120, right: 120, top: 760, display: "flex", gap: 40, justifyContent: "center" }}>
        {[
          { t: "SÍ", c: C.nv },
          { t: "NO", c: C.red },
        ].map((b, i) => (
          <div
            key={b.t}
            style={{
              width: 360,
              height: 200,
              borderRadius: 30,
              background: b.c,
              color: C.white,
              fontFamily: FONT_HEAD,
              fontSize: 120,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              scale: String(popSpring(frame, fps, 8 + i * 4) * (1 + 0.03 * Math.sin((frame + i * 10) / 5))),
              boxShadow: `0 0 40px ${b.c}`,
            }}
          >
            {b.t}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 540 - 110, top: 1010, scale: String(popSpring(frame, fps, fCom - 2)), rotate: `${Math.sin(frame / 5) * 5}deg` }}>
        <CommentBubble w={220} />
      </div>
      {footer ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1225, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 28, color: C.white, opacity: ramp(frame, 10, 10) * 0.75 }}>
          {footer}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- contador animado (−23 %, +10 %, 75.000…) ----------
export const Counter: React.FC<{
  from: number;
  to: number;
  start: number;
  dur: number;
  prefix?: string;
  suffix?: string;
  color: string;
  size: number;
  format?: (v: number) => string;
  style?: React.CSSProperties;
}> = ({ from, to, start, dur, prefix = "", suffix = "", color, size, format, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < start) return null;
  const v = interpolate(frame, [start, start + dur], [from, to], { ...clamp, easing: EASE_IN });
  const s = popSpring(frame, fps, start);
  return (
    <div style={{ position: "absolute", fontFamily: FONT_HEAD, fontSize: size, color, textShadow: `6px 6px 0 ${C.ink}`, scale: String(interpolate(s, [0, 1], [0.5, 1])), ...style }}>
      {prefix}
      {format ? format(v) : Math.round(v).toLocaleString("es-ES").replace(/\s/g, ".")}
      {suffix}
    </div>
  );
};

// ---------- ventana de código que se escribe sola ----------
export const CodeWindow: React.FC<{ lines: { t: string; c?: string }[]; start: number; cps?: number; width: number; title?: string; size?: number }> = ({
  lines,
  start,
  cps = 2.2,
  width,
  title = "Video.tsx",
  size = 34,
}) => {
  const frame = useCurrentFrame();
  let budget = Math.max(0, (frame - start) * cps);
  return (
    <div style={{ width, background: "#0B1220", borderRadius: 22, border: `3px solid ${C.nv}`, boxShadow: `0 0 50px ${C.nv}55, 0 30px 60px rgba(0,0,0,0.6)`, overflow: "hidden" }}>
      <div style={{ display: "flex", gap: 10, alignItems: "center", padding: "14px 20px", background: "#111b2e" }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />
        ))}
        <div style={{ marginLeft: 14, fontFamily: MONO, fontSize: 24, color: "#8aa0c0" }}>{title}</div>
      </div>
      <div style={{ padding: "18px 26px 24px", fontFamily: MONO, fontSize: size, lineHeight: 1.45, color: "#d6e2ff", whiteSpace: "pre" }}>
        {lines.map((l, i) => {
          const n = Math.min(l.t.length, Math.floor(budget));
          budget -= l.t.length;
          return (
            <div key={i} style={{ color: l.c ?? "#d6e2ff", minHeight: size * 1.45 }}>
              {l.t.slice(0, n)}
              {n > 0 && n < l.t.length ? <span style={{ background: C.nvLight, color: C.nvLight }}>▌</span> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- logos reales de marcas (las marcas son de sus dueños) ----------
// Úsalos solo para IDENTIFICAR a la empresa de la noticia: sin deformarlos, recolorearlos de forma rara
// ni sugerir patrocinio. Antes de usar una marca, búscala con `node src/tools/logos.mjs <slug…>` (desde remotion/):
// la guarda en src/data/logos.json desde iconify «logos» (a color), simple-icons, lobehub, CoreUI Brands o MDI.
// Orden en BrandLogo: logos.json → simple-icons → nombre escrito (solo si no existe en ningún paquete).
type LogoEntry = { svg: string; w: number; h: number; mono: boolean; hex?: string; source: string };
const LOGO_DB = LOGOS as unknown as Record<string, LogoEntry>;
const svgUri = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
/** Ancho/alto del logo (los logos a color no siempre son cuadrados). */
export const logoAspect = (slug: string) => (LOGO_DB[slug] ? LOGO_DB[slug].w / LOGO_DB[slug].h : 1);
type SiIcon = { slug: string; title: string; hex: string; path: string };
const ICONS: SiIcon[] = (Object.values(SI) as unknown[]).filter((x): x is SiIcon => !!x && typeof x === "object" && "slug" in (x as object) && "path" in (x as object));
export const brandIcon = (slug: string) => ICONS.find((i) => i.slug === slug);
const isDark = (hex: string) => {
  const n = parseInt(hex, 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 60;
};
/**
 * Logo real de la marca, `size` = alto en px. Los logos a color se pintan tal cual; los de una tinta (o si pasas
 * `color` / `mono`) se pintan con `color`, con el color de la marca si es claro, o en blanco.
 */
export const BrandLogo: React.FC<{ slug: string; size: number; color?: string; mono?: boolean; style?: React.CSSProperties }> = ({ slug, size, color, mono, style }) => {
  const e = LOGO_DB[slug];
  if (e) {
    const width = (size * e.w) / e.h;
    const uri = svgUri(e.svg);
    if (e.mono || mono || color) {
      const fill = color ?? (e.hex && !isDark(e.hex) ? `#${e.hex}` : "#FFFFFF");
      const mask = `url("${uri}") center / contain no-repeat`;
      return <div role="img" aria-label={slug} style={{ width, height: size, flex: "none", background: fill, WebkitMask: mask, mask, ...style }} />;
    }
    return <Img src={uri} alt={slug} style={{ width, height: size, flex: "none", ...style }} />;
  }
  const icon = brandIcon(slug);
  if (!icon)
    return <div style={{ fontFamily: FONT_HEAD, fontSize: size * 0.5, color: color ?? C.white, lineHeight: 1, ...style }}>{slug.toUpperCase()}</div>;
  const fill = color ?? (isDark(icon.hex) ? "#FFFFFF" : `#${icon.hex}`);
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} style={style} role="img" aria-label={icon.title}>
      <path d={icon.path} fill={fill} />
    </svg>
  );
};

// ---------- efectos estilo GTA (gta-fx/, librería echris6/gta-components) ----------
// Se renderizan aparte con ./gta-fx.sh a remotion/public/fx/<nombre>.webm (VP9 con transparencia) y aquí se ponen encima.
export const GtaFx: React.FC<{ name: string; from: number; durationInFrames?: number; style?: React.CSSProperties }> = ({ name, from, durationInFrames, style }) => (
  <Sequence from={from} durationInFrames={durationInFrames} layout="none">
    <AbsoluteFill style={{ pointerEvents: "none", ...style }}>
      <OffthreadVideo src={staticFile(`fx/${name}.webm`)} transparent muted style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  </Sequence>
);
