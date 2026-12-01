/**
 * HISTORIA: «Anthropic retrasa su próximo modelo y pide leyes para frenar la carrera de la IA; OpenAI propone límites» (IA · 1 dic 2026).
 * Ensayo de Dario Amodei (30 nov): preentrenamiento aplazado de noviembre a enero (≥6 semanas); propuesta de ley con bloqueo de
 * modelos sin salvaguardas y espera de 60-90 días antes de usar un modelo para crear el siguiente. OpenAI (Altman y Brockman): límites
 * compartidos a cuánto puede superar la superinteligencia a los humanos, sin mecanismo para aplicarlos.
 * Fuentes: CNN, TechCrunch, Axios, Bloomberg, Forbes, The Next Web.
 * Logos: Anthropic y Claude (simple-icons). OpenAI no está en simple-icons: va en texto.
 */
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Chip, MaskLine, Stamp, punch, useShake } from "./components";
import { C, clamp, FONT_BODY, FONT_HEAD, popSpring, ramp, softSpring, wordF } from "./lib";
import { BrandLogo, HookBadge, Lema, NewsBar, Poll, SceneDef, SceneProps, TechBackdrop } from "./news";

const DATE = "1 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="NOTICIA IA" date={DATE} />;
const HUE = "#1f120c";

// ---------- botón de pausa (dibujo propio) ----------
const PauseButton: React.FC<{ size: number; glow: number }> = ({ size, glow }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: C.nv, display: "flex", alignItems: "center", justifyContent: "center", gap: size * 0.1, boxShadow: `0 0 ${80 * glow}px ${C.nv}` }}>
    <div style={{ width: size * 0.14, height: size * 0.42, borderRadius: 8, background: C.white }} />
    <div style={{ width: size * 0.14, height: size * 0.42, borderRadius: 8, background: C.white }} />
  </div>
);

// =====================================================================
// 1. GANCHO
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fClaude = w("claude");
  const fRetrasa = w("retrasa");
  const fLeyes = w("leyes");
  const sh = useShake(fRetrasa, 8, 12);
  const z = punch(frame, fps, fRetrasa, 0.05);
  return (
    <AbsoluteFill style={{ scale: String(z), translate: `${sh.x}px ${sh.y}px` }}>
      <TechBackdrop hue={HUE} />
      <HookBadge label="ÚLTIMA HORA" date="1 DIC 2026" />
      <div style={{ position: "absolute", left: 80, top: 240, display: "flex", alignItems: "center", gap: 28 }}>
        <BrandLogo slug="anthropic" size={120} color={C.white} />
        <MaskLine delay={-9} size={140} shadow={C.ink}>
          Anthropic
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 80, top: 420, display: "flex", alignItems: "center", gap: 16, opacity: ramp(frame, fClaude - 4, 6) }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 38, color: "#cfc6bf" }}>la creadora de</div>
        <BrandLogo slug="claude" size={56} />
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 38, color: C.white }}>Claude</div>
      </div>
      <div style={{ position: "absolute", left: 80, top: 520 }}>
        <MaskLine delay={fRetrasa - 6} size={100} color={C.nvLight} shadow={C.ink}>
          retrasa su próxima IA
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 540 - 140, top: 720, scale: String(popSpring(frame, fps, fRetrasa)), opacity: frame >= fRetrasa ? 1 : 0 }}>
        <PauseButton size={280} glow={ramp(frame, fRetrasa, 10)} />
      </div>
      <Stamp text="Y pide leyes" delay={fLeyes - 2} color={C.red} size={100} rotate={-6} style={{ left: 280, top: 1060 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. QUÉ: ≥6 semanas, de noviembre a enero
// =====================================================================
const Que: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("que", q, startMs);
  const fDario = w("dario");
  const f6 = w("6");
  const fSeg = w("seguridad");
  const move = ramp(frame, f6 - 4, 14);
  const card = (label: string, color: string, crossed: number) => (
    <div style={{ width: 360, height: 260, borderRadius: 26, overflow: "hidden", background: C.white, position: "relative" }}>
      <div style={{ height: 80, background: color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: 52, color: C.white }}>{label}</div>
      <div style={{ height: 180, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: C.ink, textAlign: "center", padding: "0 20px" }}>Entrenamiento del próximo modelo</div>
      <div style={{ position: "absolute", left: -10, right: -10, top: "52%", height: 16, background: C.red, rotate: "-12deg", scale: `${crossed} 1`, transformOrigin: "left center" }} />
    </div>
  );
  return (
    <AbsoluteFill>
      <TechBackdrop hue={HUE} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 80, top: 240, opacity: ramp(frame, fDario - 4, 6) }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 36, color: C.nvLight, letterSpacing: "0.06em" }}>DARIO AMODEI · CEO DE ANTHROPIC</div>
      </div>
      <div style={{ position: "absolute", left: 80, top: 330, scale: String(softSpring(frame, fps, 0)) }}>{card("NOVIEMBRE", "#555", move)}</div>
      <svg width={160} height={80} style={{ position: "absolute", left: 460, top: 420, opacity: move }}>
        <path d="M 10 40 L 130 40 M 100 12 L 140 40 L 100 68" fill="none" stroke={C.nvLight} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", left: 640, top: 330, scale: String(interpolate(move, [0, 1], [0.6, 1])), opacity: move }}>{card("ENERO", C.nv, 0)}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 660, textAlign: "center", scale: String(popSpring(frame, fps, f6 - 2)), opacity: frame >= f6 - 2 ? 1 : 0 }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 44, color: C.white }}>AL MENOS</div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 180, lineHeight: 1, color: C.yellow, textShadow: `10px 10px 0 ${C.ink}`, whiteSpace: "nowrap" }}>+6 SEMANAS</div>
      </div>
      <Chip text="Para reforzar la seguridad" delay={fSeg - 6} color={C.green} textColor={C.ink} size={44} style={{ left: 220, top: 1010 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. LEYES: bloquear modelos inseguros · esperar meses
// =====================================================================
const Leyes: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("leyes", q, startMs);
  const fBloq = w("bloquear");
  const fEsp = w("esperar");
  const sand = interpolate(frame, [fEsp, fEsp + 60], [0, 1], clamp);
  const box = (at: number, top: number, color: string, icon: React.ReactNode, title: string, sub: string) => (
    <div
      style={{
        position: "absolute",
        left: 80,
        right: 80,
        top,
        height: 300,
        borderRadius: 28,
        background: "rgba(20,12,8,0.9)",
        border: `5px solid ${color}`,
        display: "flex",
        alignItems: "center",
        gap: 34,
        padding: "0 40px",
        scale: String(popSpring(frame, fps, at - 4)),
        opacity: frame >= at - 4 ? 1 : 0,
      }}
    >
      {icon}
      <div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 78, color: C.white, lineHeight: 1.02 }}>{title}</div>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 32, color, marginTop: 10 }}>{sub}</div>
      </div>
    </div>
  );
  return (
    <AbsoluteFill>
      <TechBackdrop hue={HUE} />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 80, top: 240 }}>
        <MaskLine delay={0} size={92} shadow={C.ink}>
          Lo que pide a EE. UU.
        </MaskLine>
      </div>
      {box(
        fBloq,
        400,
        C.red,
        <svg viewBox="0 0 100 100" width={150} height={150}>
          <circle cx="50" cy="50" r="40" fill="none" stroke={C.red} strokeWidth="12" />
          <line x1="22" y1="78" x2="78" y2="22" stroke={C.red} strokeWidth="12" strokeLinecap="round" />
        </svg>,
        "BLOQUEAR MODELOS INSEGUROS",
        "con agencias del gobierno",
      )}
      {box(
        fEsp,
        740,
        C.yellow,
        <svg viewBox="0 0 100 140" width={110} height={154}>
          <rect x="10" y="4" width="80" height="10" rx="4" fill={C.yellow} />
          <rect x="10" y="126" width="80" height="10" rx="4" fill={C.yellow} />
          <path d="M 18 14 L 82 14 L 56 70 L 82 126 L 18 126 L 44 70 Z" fill="none" stroke="#f3e9d8" strokeWidth="5" />
          <path d={`M ${26 + 22 * sand} ${16 + 50 * sand} L ${74 - 22 * sand} ${16 + 50 * sand} L 50 68 Z`} fill={C.yellow} />
          <path d={`M 50 72 L ${50 + 28 * sand} 124 L ${50 - 28 * sand} 124 Z`} fill={C.yellow} />
        </svg>,
        "ESPERAR 60-90 DÍAS",
        "antes de que una IA cree la siguiente",
      )}
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. OPENAI: límites a la superinteligencia
// =====================================================================
const OpenAIScene: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("openai", q, startMs);
  const fOai = w("openai");
  const fLim = w("limites");
  const fHum = w("humanos");
  const ai = interpolate(frame, [fLim - 4, fHum], [0.25, 0.78], clamp);
  return (
    <AbsoluteFill>
      <TechBackdrop hue={HUE} />
      <Bar active={3} />
      <Chip text="Horas después" delay={0} color={C.white} size={42} style={{ left: 80, top: 250 }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 360, height: 200, borderRadius: 28, background: "rgba(20,12,8,0.9)", border: `5px solid ${C.white}`, display: "flex", alignItems: "center", justifyContent: "center", scale: String(popSpring(frame, fps, fOai - 4)), opacity: frame >= fOai - 4 ? 1 : 0 }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 110, color: C.white, letterSpacing: "-0.02em" }}>OpenAI</div>
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 600, fontFamily: FONT_HEAD, fontSize: 76, lineHeight: 1.05, color: C.white, opacity: ramp(frame, fLim - 4, 6) }}>LÍMITES A LA SUPERINTELIGENCIA</div>
      {/* barras IA vs humanos con tope (dibujo propio) */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 810, height: 320, opacity: ramp(frame, fLim - 2, 6) }}>
        {[
          { t: "HUMANOS", v: 0.5, c: "#8fa3bf" },
          { t: "IA", v: ai, c: C.nv },
        ].map((b, i) => (
          <div key={b.t} style={{ position: "absolute", left: 0, top: i * 150, width: "100%" }}>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: C.white, marginBottom: 10 }}>{b.t}</div>
            <div style={{ height: 70, borderRadius: 14, background: "rgba(255,255,255,0.08)" }}>
              <div style={{ width: `${b.v * 100}%`, height: "100%", borderRadius: 14, background: b.c }} />
            </div>
          </div>
        ))}
        <div style={{ position: "absolute", left: "80%", top: 30, width: 8, height: 290, background: C.red, borderRadius: 4 }} />
        <div style={{ position: "absolute", left: "70%", top: -14, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, color: C.red }}>TOPE</div>
      </div>
      <Chip text="Sin decir cómo aplicarlos" delay={fHum + 4} color={C.yellow} textColor={C.ink} size={40} style={{ left: 220, top: 1150 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE
// =====================================================================
const Cierre: React.FC<SceneProps> = (p) => (
  <Poll {...p} segId="cierre" line1="¿Hay que" line2="frenar la IA?" size1={170} size2={140} footer="Fuentes: CNN · TechCrunch · Axios · Bloomberg" bar={<Bar active={4} />} />
);

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill>
    <TechBackdrop hue={HUE} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 44, color: C.white, background: C.red, padding: "10px 26px", borderRadius: 10, letterSpacing: "0.08em" }}>
        ● ÚLTIMA HORA
      </div>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 26, marginTop: 26 }}>
        <BrandLogo slug="anthropic" size={150} color={C.white} />
        <div style={{ fontFamily: FONT_HEAD, fontSize: 170, lineHeight: 1, color: C.white, textShadow: `8px 8px 0 ${C.ink}` }}>ANTHROPIC</div>
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 200, lineHeight: 1.0, color: C.nvLight, marginTop: 20, textShadow: `0 0 50px ${C.nv}, 10px 10px 0 ${C.ink}` }}>FRENA</div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 110, lineHeight: 1.05, color: C.white, textShadow: `6px 6px 0 ${C.ink}` }}>SU PRÓXIMA IA</div>
    </div>
    <div style={{ position: "absolute", left: 540 - 130, top: 1010 }}>
      <PauseButton size={260} glow={1} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1320, display: "flex", justifyContent: "center", rotate: "-4deg" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 96, color: C.ink, background: C.yellow, padding: "4px 36px", borderRadius: 16 }}>Y PIDE LEYES</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1490, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: C.white }}>
      + OPENAI PROPONE LÍMITES
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1620, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: C.white, opacity: 0.9 }}>
      NOTICIA IA · TE LO CUENTO EN 1 MINUTO
    </div>
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, flash: C.nv },
  { key: "que", firstSeg: "que", C: Que, flash: C.nvLight },
  { key: "leyes", firstSeg: "leyes", C: Leyes, flash: C.red },
  { key: "openai", firstSeg: "openai", C: OpenAIScene, flash: C.white },
  { key: "cierre", firstSeg: "cierre", C: Cierre, flash: C.nv },
];

// sfx: impact, whoosh, whoosh_down, riser, pop, ding, glitch, shutter, cash
const Sfx: React.FC<{ at: number; src: string; volume?: number }> = ({ at, src, volume = 0.5 }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90} layout="none">
    <Audio src={staticFile(`sfx/${src}.wav`)} volume={volume} />
  </Sequence>
);
export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  return (
    <>
      <Sfx at={0} src="whoosh" volume={0.45} />
      <Sfx at={at("hook", "retrasa")} src="impact" volume={0.55} />
      <Sfx at={at("hook", "leyes") - 2} src="impact" volume={0.45} />
      <Sfx at={at("lema", "menos")} src="ding" volume={0.4} />
      <Sfx at={at("que", "6") - 4} src="whoosh" volume={0.35} />
      <Sfx at={at("que", "6") - 2} src="pop" volume={0.45} />
      <Sfx at={at("leyes", "bloquear") - 4} src="pop" volume={0.4} />
      <Sfx at={at("leyes", "esperar") - 4} src="pop" volume={0.4} />
      <Sfx at={at("openai", "openai") - 4} src="whoosh" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.5} />
    </>
  );
};
