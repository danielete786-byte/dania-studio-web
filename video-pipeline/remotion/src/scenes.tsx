/**
 * HISTORIA: «Japón prepara multas de hasta 100 millones de yenes para las empresas de IA» (IA · 30 nov 2026).
 * Borrador de reforma de la Ley de Promoción de la IA (grupo de trabajo del Gobierno, 27 nov). Cifra de la multa: Nikkei (26 nov).
 * Fuentes: Nikkei y Yomiuri, vía MLQ.ai, FourWeekMBA, Chip Dispatch, i10X.
 * Logos: Google, Anthropic, DeepSeek (simple-icons). OpenAI no está en simple-icons: va en texto.
 */
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Chip, MaskLine, Stamp, punch, useShake } from "./components";
import { C, FONT_BODY, FONT_HEAD, popSpring, ramp, softSpring, wordF } from "./lib";
import { BrandLogo, Counter, HookBadge, Lema, NewsBar, Poll, SceneDef, SceneProps, TechBackdrop } from "./news";

const DATE = "30 NOV";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="NOTICIA IA" date={DATE} />;
const JP_RED = "#D7263D";

// ---------- bandera de Japón ondeando (dibujo propio) ----------
const JapanFlag: React.FC<{ w: number }> = ({ w }) => {
  const frame = useCurrentFrame();
  const h = (w * 2) / 3;
  const pts = Array.from({ length: 11 }, (_, i) => i / 10);
  const wave = (x: number) => Math.sin(x * 6 + frame / 6) * 6 * x;
  const top = pts.map((x) => `${x * w},${wave(x)}`).join(" ");
  const bottom = pts
    .slice()
    .reverse()
    .map((x) => `${x * w},${h + wave(x)}`)
    .join(" ");
  return (
    <svg width={w + 4} height={h + 16} viewBox={`-2 -8 ${w + 4} ${h + 16}`} style={{ filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.5))" }}>
      <polygon points={`${top} ${bottom}`} fill="#fff" />
      <circle cx={w / 2} cy={h / 2 + wave(0.5)} r={h * 0.3} fill={JP_RED} />
    </svg>
  );
};

// =====================================================================
// 1. GANCHO
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fMul = w("multas");
  const f100 = w("100");
  const fEmp = w("empresas");
  const sh = useShake(f100 + 12, 8, 14);
  const z = punch(frame, fps, f100 + 12, 0.05);
  return (
    <AbsoluteFill style={{ scale: String(z), translate: `${sh.x}px ${sh.y}px` }}>
      <TechBackdrop />
      <HookBadge label="ÚLTIMA HORA" date="30 NOV 2026" />
      <div style={{ position: "absolute", left: 80, top: 240, display: "flex", alignItems: "center", gap: 30 }}>
        <div style={{ scale: String(popSpring(frame, fps, -6)) }}>
          <JapanFlag w={210} />
        </div>
        <MaskLine delay={-9} size={170} shadow={C.ink}>
          Japón
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 80, top: 450 }}>
        <MaskLine delay={fMul - 6} size={110} shadow={C.ink}>
          prepara multas de
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 80, top: 600, display: "flex", alignItems: "baseline", gap: 20 }}>
        <Counter from={0} to={100} start={f100 - 2} dur={14} format={(v) => String(Math.round(v))} color={C.yellow} size={260} style={{ position: "relative" }} />
        <div style={{ fontFamily: FONT_HEAD, fontSize: 100, color: C.white, lineHeight: 1, opacity: frame >= f100 ? 1 : 0, textShadow: `6px 6px 0 ${C.ink}` }}>
          MILLONES
          <br />
          DE YENES
        </div>
      </div>
      <Chip text="≈ 630.000 dólares" delay={f100 + 14} color={C.white} size={40} style={{ left: 80, top: 910 }} />
      <Stamp text="Para las empresas de IA" delay={fEmp - 2} color={JP_RED} size={84} rotate={-5} style={{ left: 110, top: 1030 }} />
    </AbsoluteFill>
  );
};

// ---------- iconos (dibujo propio) ----------
const Icon: React.FC<{ kind: string; color: string }> = ({ kind, color }) => (
  <svg viewBox="0 0 100 100" width={120} height={120}>
    {kind === "lupa" && (
      <g fill="none" stroke={color} strokeWidth="10" strokeLinecap="round">
        <circle cx="42" cy="42" r="26" />
        <line x1="62" y1="62" x2="88" y2="88" />
      </g>
    )}
    {kind === "escudo" && (
      <g>
        <path d="M 50 8 L 86 22 L 82 58 Q 76 82 50 94 Q 24 82 18 58 L 14 22 Z" fill={color} />
        <path d="M 34 52 L 46 64 L 68 38" fill="none" stroke={C.ink} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    )}
    {kind === "alerta" && (
      <g>
        <path d="M 50 8 L 94 88 L 6 88 Z" fill={color} />
        <rect x="45" y="36" width="10" height="30" rx="4" fill={C.ink} />
        <circle cx="50" cy="76" r="6" fill={C.ink} />
      </g>
    )}
  </svg>
);

// =====================================================================
// 3. QUÉ EXIGIRÍA
// =====================================================================
const Que: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("que", q, startMs);
  const items = [
    { k: "lupa", t: "INSPECCIONES", s: "a las IA más avanzadas", c: C.nvLight, at: w("inspeccionar") },
    { k: "escudo", t: "FRENAR CIBERATAQUES", s: "obligación de seguridad", c: C.green, at: w("ciberataques") },
    { k: "alerta", t: "REPORTAR INCIDENTES", s: "deber de informar", c: C.yellow, at: w("reportar") },
  ];
  return (
    <AbsoluteFill>
      <TechBackdrop />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 80, top: 240 }}>
        <MaskLine delay={0} size={96} shadow={C.ink}>
          El Gobierno quiere...
        </MaskLine>
      </div>
      {items.map((it, i) => (
        <div
          key={it.k}
          style={{
            position: "absolute",
            left: 80,
            right: 80,
            top: 400 + i * 260,
            height: 220,
            borderRadius: 26,
            background: "rgba(5,10,20,0.9)",
            border: `5px solid ${it.c}`,
            display: "flex",
            alignItems: "center",
            gap: 30,
            padding: "0 36px",
            scale: String(popSpring(frame, fps, it.at - 4)),
            opacity: frame >= it.at - 4 ? 1 : 0,
          }}
        >
          <Icon kind={it.k} color={it.c} />
          <div>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 74, color: C.white, lineHeight: 1 }}>{it.t}</div>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 32, color: it.c, marginTop: 8 }}>{it.s}</div>
          </div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. QUIÉN: también las extranjeras
// =====================================================================
const Quien: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("quien", q, startMs);
  const fExt = w("extranjeras");
  const logos: { at: number; node: React.ReactNode; name: string }[] = [
    { at: w("openai"), node: <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 66, color: C.white }}>OpenAI</div>, name: "" },
    { at: w("google"), node: <BrandLogo slug="google" size={130} />, name: "Google" },
    { at: w("anthropic"), node: <BrandLogo slug="anthropic" size={130} color={C.white} />, name: "Anthropic" },
    { at: w("deepseek"), node: <BrandLogo slug="deepseek" size={130} />, name: "DeepSeek" },
  ];
  return (
    <AbsoluteFill>
      <TechBackdrop />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 80, top: 240 }}>
        <MaskLine delay={0} size={96} shadow={C.ink}>
          También a las
        </MaskLine>
        <MaskLine delay={fExt - 4} size={120} color={C.nvLight} shadow={C.ink}>
          extranjeras
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 560, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26 }}>
        {logos.map((l, i) => (
          <div
            key={i}
            style={{
              height: 250,
              borderRadius: 26,
              background: "rgba(5,10,20,0.9)",
              border: `4px solid ${C.nv}`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              scale: String(popSpring(frame, fps, l.at - 4)),
              opacity: frame >= l.at - 4 ? 1 : 0,
            }}
          >
            {l.node}
            {l.name ? <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: C.white }}>{l.name}</div> : null}
          </div>
        ))}
      </div>
      <Chip text="Si dan servicio en Japón" delay={w("deepseek") + 8} color={C.white} size={40} style={{ left: 260, top: 1140 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. CUÁNDO: borrador · 2027
// =====================================================================
const Cuando: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cuando", q, startMs);
  const fBor = w("borrador");
  const f27 = w("2027");
  const doc = softSpring(frame, fps, 2);
  return (
    <AbsoluteFill>
      <TechBackdrop />
      <Bar active={3} />
      {/* documento (dibujo propio) */}
      <div style={{ position: "absolute", left: 540 - 260, top: 280, width: 520, height: 640, borderRadius: 20, background: "#F4F1E8", rotate: "-3deg", translate: `0 ${interpolate(doc, [0, 1], [80, 0])}px`, opacity: doc, padding: "40px 44px", boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <svg width={60} height={40} viewBox="0 0 60 40">
            <rect width="60" height="40" fill="#fff" stroke="#ccc" />
            <circle cx="30" cy="20" r="12" fill={JP_RED} />
          </svg>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 26, color: "#555", letterSpacing: "0.06em" }}>LEY DE IA · REFORMA</div>
        </div>
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} style={{ height: 16, borderRadius: 8, background: "#d8d3c6", marginTop: 30, width: `${[92, 80, 88, 70, 95, 60, 85, 78, 50][i]}%` }} />
        ))}
      </div>
      <Stamp text="Borrador" delay={fBor - 2} color={JP_RED} size={130} rotate={-12} style={{ left: 250, top: 520 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 980, display: "flex", justifyContent: "center", alignItems: "center", gap: 24, scale: String(popSpring(frame, fps, f27 - 4)), opacity: frame >= f27 - 4 ? 1 : 0 }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: C.white }}>SE DEBATIRÍA EN</div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 150, color: C.nvLight, lineHeight: 1 }}>2027</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1170, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: C.yellow, opacity: ramp(frame, f27 + 8, 6) }}>Aún no está en vigor</div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE
// =====================================================================
const Cierre: React.FC<SceneProps> = (p) => (
  <Poll {...p} segId="cierre" line1="¿Multar" line2="a las IA?" size1={170} size2={170} footer="Fuentes: Nikkei · Yomiuri · MLQ.ai · FourWeekMBA" bar={<Bar active={4} />} />
);

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill>
    <TechBackdrop />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 44, color: C.white, background: C.red, padding: "10px 26px", borderRadius: 10, letterSpacing: "0.08em" }}>
        ● ÚLTIMA HORA
      </div>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 30, marginTop: 26 }}>
        <JapanFlag w={240} />
        <div style={{ fontFamily: FONT_HEAD, fontSize: 200, lineHeight: 1, color: C.white, textShadow: `10px 10px 0 ${C.ink}` }}>JAPÓN</div>
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 140, lineHeight: 1.05, color: C.nvLight, marginTop: 20, textShadow: `0 0 40px ${C.nv}, 8px 8px 0 ${C.ink}` }}>MULTAS A LA IA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 870, display: "flex", justifyContent: "center", rotate: "-4deg" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 120, color: C.ink, background: C.yellow, padding: "4px 40px", borderRadius: 18 }}>HASTA 100 M ¥</div>
    </div>
    <div style={{ position: "absolute", left: 80, right: 80, top: 1130, display: "flex", justifyContent: "space-around", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 64, color: C.white }}>OpenAI</div>
      <BrandLogo slug="google" size={120} />
      <BrandLogo slug="anthropic" size={120} color={C.white} />
      <BrandLogo slug="deepseek" size={120} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1330, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 44, color: C.white, background: JP_RED, padding: "10px 28px", borderRadius: 999 }}>TAMBIÉN A LAS EXTRANJERAS</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1450, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 38, color: C.ink, background: C.white, padding: "8px 24px", borderRadius: 10, letterSpacing: "0.08em" }}>BORRADOR DE LEY</div>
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
  { key: "quien", firstSeg: "quien", C: Quien, flash: C.nv },
  { key: "cuando", firstSeg: "cuando", C: Cuando, flash: JP_RED },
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
      <Sfx at={at("hook", "100") - 2} src="riser" volume={0.3} />
      <Sfx at={at("hook", "100") + 12} src="cash" volume={0.45} />
      <Sfx at={at("hook", "empresas") - 2} src="impact" volume={0.5} />
      <Sfx at={at("lema", "menos")} src="ding" volume={0.4} />
      <Sfx at={at("que", "inspeccionar") - 4} src="pop" volume={0.35} />
      <Sfx at={at("que", "ciberataques") - 4} src="pop" volume={0.35} />
      <Sfx at={at("que", "reportar") - 4} src="pop" volume={0.35} />
      <Sfx at={at("quien", "openai") - 4} src="pop" volume={0.3} />
      <Sfx at={at("quien", "google") - 4} src="pop" volume={0.3} />
      <Sfx at={at("quien", "anthropic") - 4} src="pop" volume={0.3} />
      <Sfx at={at("quien", "deepseek") - 4} src="pop" volume={0.3} />
      <Sfx at={at("cuando", "borrador") - 2} src="impact" volume={0.45} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.5} />
    </>
  );
};
