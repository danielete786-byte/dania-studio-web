/**
 * HISTORIA: «Nvidia y SpaceX presentan Kyber Galaxy, el ordenador de IA para los centros de datos en órbita» (IA · 2 dic 2026).
 * Presentado el 1 dic en la GTC de Washington: versión espacial del rack Vera Rubin NVL72 (72 GPU Rubin + 36 CPU Vera),
 * un tercio del tamaño, resistente a la radiación, refrigeración líquida con radiadores desplegables. Para los satélites Starmind.
 * Lanzamientos previstos en 2027 según la prensa (Nvidia no dio fecha en su anuncio escrito).
 * Fuentes: Space.com, TechRepublic, Yahoo Finance, MLQ.ai.
 */
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Chip, MaskLine, punch, useShake } from "./components";
import { C, clamp, FONT_BODY, FONT_HEAD, popSpring, ramp, softSpring, wordF } from "./lib";
import { BrandLogo, Counter, HookBadge, Lema, NewsBar, Poll, SceneDef, SceneProps } from "./news";

const DATE = "2 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="NOTICIA IA" date={DATE} />;

// ---------- espacio: estrellas + Tierra + órbitas con satélites (dibujo propio) ----------
const Space: React.FC<{ sats?: number; earthY?: number; density?: number }> = ({ sats = 60, earthY = 1750, density = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 100%, #0a2a55 0%, #030712 60%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="earth" cx="0.5" cy="0.35" r="0.65">
            <stop offset="0" stopColor="#2f7fd8" />
            <stop offset="0.6" stopColor="#0d3b7a" />
            <stop offset="1" stopColor="#04152e" />
          </radialGradient>
        </defs>
        {Array.from({ length: 140 }, (_, i) => (
          <circle key={i} cx={random(`sx${i}`) * 1080} cy={random(`sy${i}`) * 1920} r={random(`sr${i}`) * 2 + 0.5} fill="#fff" opacity={0.3 + 0.6 * Math.abs(Math.sin(frame / 20 + i))} />
        ))}
        {/* atmósfera + Tierra */}
        <circle cx={540} cy={earthY + 900} r={1260} fill="#3aa0ff" opacity={0.18} />
        <circle cx={540} cy={earthY + 900} r={1220} fill="url(#earth)" />
        {/* órbitas */}
        {[0, 1, 2].map((k) => (
          <ellipse key={k} cx={540} cy={earthY - 120 + k * 40} rx={620 + k * 120} ry={260 + k * 60} fill="none" stroke="#5CC2FF" strokeOpacity={0.18} strokeWidth={2} />
        ))}
        {Array.from({ length: Math.round(sats * density) }, (_, i) => {
          const k = i % 3;
          const a = random(`a${i}`) * Math.PI * 2 + frame * (0.006 + k * 0.002) * (i % 2 ? 1 : -1);
          const x = 540 + Math.cos(a) * (620 + k * 120);
          const y = earthY - 120 + k * 40 + Math.sin(a) * (260 + k * 60);
          const front = Math.sin(a) > -0.2;
          return <circle key={i} cx={x} cy={y} r={front ? 5 : 3} fill={front ? C.nvLight : "#9ccfff"} opacity={front ? 1 : 0.5} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- logo real de SpaceX + nombre ----------
const SpacexMark: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => (
  <div style={{ display: "flex", alignItems: "center", gap: size * -0.04, ...style }}>
    <BrandLogo slug="spacex" size={size} color={C.white} />
    <div style={{ fontFamily: FONT_HEAD, fontSize: size * 0.46, color: C.white, letterSpacing: "0.04em", lineHeight: 1 }}>SPACEX</div>
  </div>
);

// ---------- satélite (dibujo propio) ----------
const Satellite: React.FC<{ w: number; glow?: number }> = ({ w, glow = 0 }) => (
  <svg viewBox="0 0 400 200" width={w} height={w / 2} style={{ filter: glow ? `drop-shadow(0 0 ${30 * glow}px ${C.nv})` : undefined }}>
    {[0, 1].map((s) => (
      <g key={s} transform={`translate(${s ? 250 : 10} 50)`}>
        <rect width="140" height="100" rx="6" fill="#123a6b" stroke="#5CC2FF" strokeWidth="4" />
        {Array.from({ length: 4 }, (_, i) => (
          <line key={i} x1={28 * (i + 1)} y1="0" x2={28 * (i + 1)} y2="100" stroke="#5CC2FF" strokeOpacity="0.6" strokeWidth="2" />
        ))}
        <line x1="0" y1="50" x2="140" y2="50" stroke="#5CC2FF" strokeOpacity="0.6" strokeWidth="2" />
      </g>
    ))}
    <rect x="150" y="62" width="100" height="76" rx="12" fill="#e6eefc" />
    <rect x="172" y="80" width="56" height="40" rx="6" fill="#0b1530" />
    <text x="200" y="108" textAnchor="middle" fontFamily="Anton" fontSize="24" fill={C.nvLight}>
      IA
    </text>
    <line x1="200" y1="62" x2="200" y2="30" stroke="#e6eefc" strokeWidth="6" />
    <circle cx="200" cy="26" r="8" fill={C.yellow} />
  </svg>
);
const Rack72: React.FC<{ w: number; lit: number }> = ({ w, lit }) => (
  <svg viewBox="0 0 300 600" width={w} height={w * 2}>
    <rect x="10" y="6" width="280" height="588" rx="18" fill="#101410" stroke={C.nv} strokeWidth="6" />
    {Array.from({ length: 18 }, (_, r) => (
      <g key={r} transform={`translate(30 ${26 + r * 31})`}>
        <rect width="240" height="24" rx="5" fill="#1a1f19" />
        {[0, 1, 2, 3].map((k) => {
          const n = r * 4 + k;
          return <rect key={k} x={14 + k * 56} y="5" width="44" height="14" rx="3" fill={n < lit ? C.nvLight : "#2c3529"} />;
        })}
      </g>
    ))}
  </svg>
);

// ---------- radiador desplegable (dibujo propio) ----------
const Radiator: React.FC<{ w: number; open: number }> = ({ w, open }) => (
  <svg viewBox="0 0 400 220" width={w} height={(w * 220) / 400}>
    <rect x="150" y="60" width="100" height="100" rx="14" fill="#e6eefc" />
    <rect x="168" y="80" width="64" height="60" rx="6" fill="#0b1530" />
    {[-1, 1].map((s) => (
      <g key={s} transform={`translate(${s < 0 ? 150 : 250} 110) scale(${s * open} 1)`}>
        {[0, 1, 2].map((k) => (
          <rect key={k} x={6 + k * 46} y={-70} width={40} height={140} rx="4" fill="#cfd8e6" stroke="#8fa3bf" strokeWidth="3" />
        ))}
      </g>
    ))}
  </svg>
);

// =====================================================================
// 1. GANCHO
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fSpx = w("spacex");
  const fCer = w("cerebro");
  const fEsp = w("espacio");
  const z = punch(frame, fps, fEsp, 0.05);
  return (
    <AbsoluteFill style={{ scale: String(z) }}>
      <Space sats={80} earthY={1800} />
      <HookBadge label="ÚLTIMA HORA" date="2 DIC 2026" />
      <div style={{ position: "absolute", left: 80, top: 240, display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ scale: String(popSpring(frame, fps, -6)) }}>
          <BrandLogo slug="nvidia" size={120} />
        </div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 90, color: C.white, opacity: ramp(frame, fSpx - 6, 6) }}>×</div>
        <div style={{ scale: String(popSpring(frame, fps, fSpx - 4)), opacity: frame >= fSpx - 4 ? 1 : 0 }}>
          <SpacexMark size={150} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 80, top: 420 }}>
        <MaskLine delay={-6} size={100} shadow={C.ink}>
          presentan el cerebro
        </MaskLine>
        <MaskLine delay={fCer} size={100} shadow={C.ink}>
          de la IA en el
        </MaskLine>
        <MaskLine delay={fEsp - 6} size={170} color={C.nvLight} shadow={C.ink}>
          ESPACIO
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 540 - 260, top: 950, rotate: `${Math.sin(frame / 20) * 4}deg`, scale: String(softSpring(frame, fps, fEsp - 8)) }}>
        <Satellite w={520} glow={ramp(frame, fEsp, 10)} />
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. KYBER GALAXY: 72 GPU Rubin · un tercio del tamaño
// =====================================================================
const Que: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("que", q, startMs);
  const fKy = w("kyber");
  const f72 = w("72");
  const fPeq = w("pequeno");
  const lit = Math.round(interpolate(frame, [f72 - 6, f72 + 14], [0, 72], clamp));
  const shrink = ramp(frame, fPeq - 6, 14);
  return (
    <AbsoluteFill>
      <Space sats={40} earthY={2000} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 240, textAlign: "center", scale: String(popSpring(frame, fps, fKy - 4)), opacity: frame >= fKy - 4 ? 1 : 0 }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 150, lineHeight: 1, color: C.nvLight, textShadow: `0 0 40px ${C.nv}, 8px 8px 0 ${C.ink}` }}>KYBER GALAXY</div>
      </div>
      {/* rack terrestre (fantasma) vs rack espacial */}
      <div style={{ position: "absolute", left: 90, top: 440, opacity: 0.35 * shrink }}>
        <Rack72 w={260} lit={0} />
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 28, color: "#9fb3cc", textAlign: "center", marginTop: 6 }}>EN TIERRA</div>
      </div>
      <div style={{ position: "absolute", left: interpolate(shrink, [0, 1], [90, 390]), top: interpolate(shrink, [0, 1], [440, 700]), scale: String(interpolate(shrink, [0, 1], [1, 0.58])), transformOrigin: "left top" }}>
        <Rack72 w={260} lit={lit} />
      </div>
      <div style={{ position: "absolute", left: 600, top: 470, opacity: frame >= f72 - 6 ? 1 : 0 }}>
        <Counter from={0} to={72} start={f72 - 6} dur={20} format={(v) => String(Math.round(v))} color={C.white} size={200} style={{ position: "relative" }} />
        <div style={{ fontFamily: FONT_HEAD, fontSize: 64, color: C.nvLight, lineHeight: 1 }}>GPU RUBIN</div>
      </div>
      <Chip text="1/3 del tamaño" delay={fPeq - 2} color={C.yellow} textColor={C.ink} size={48} style={{ left: 620, top: 860 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. RETOS: radiación y radiadores
// =====================================================================
const Retos: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("retos", q, startMs);
  const fRad = w("radiacion");
  const fRadi = w("radiadores");
  const fProb = w("problemas");
  const open = ramp(frame, fRadi - 2, 16);
  const sh = useShake(fRad, 8, 10);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <Space sats={30} earthY={2000} />
      <Bar active={2} />
      {[
        { at: fRad, t: "AGUANTA LA RADIACIÓN", s: "y se recupera de errores", c: C.yellow, icon: "☢" },
        { at: fRadi, t: "RADIADORES DESPLEGABLES", s: "refrigeración líquida", c: C.cyan, icon: "❄" },
      ].map((b, i) => (
        <div
          key={b.t}
          style={{
            position: "absolute",
            left: 80,
            right: 80,
            top: 260 + i * 230,
            height: 200,
            borderRadius: 26,
            border: `5px solid ${b.c}`,
            background: "rgba(3,7,18,0.88)",
            display: "flex",
            alignItems: "center",
            gap: 30,
            padding: "0 36px",
            scale: String(popSpring(frame, fps, b.at - 3)),
            opacity: frame >= b.at - 3 ? 1 : 0,
          }}
        >
          <div style={{ width: 120, height: 120, borderRadius: 60, background: b.c, color: C.ink, fontSize: 76, display: "flex", alignItems: "center", justifyContent: "center" }}>{b.icon}</div>
          <div>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 66, color: C.white, lineHeight: 1 }}>{b.t}</div>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 32, color: b.c, marginTop: 8 }}>{b.s}</div>
          </div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 540 - 300, top: 760, opacity: ramp(frame, fRadi - 6, 6) }}>
        <Radiator w={600} open={open} />
      </div>
      <Chip text="Los 2 grandes retos en órbita" delay={fProb - 4} color={C.white} size={40} style={{ left: 220, top: 1130 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. CUÁNDO: satélites Starmind · 2027
// =====================================================================
const Cuando: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cuando", q, startMs);
  const fStar = w("starmind");
  const f27 = w("2027");
  return (
    <AbsoluteFill>
      <Space sats={110} earthY={1650} density={interpolate(frame, [0, fStar + 20], [0.3, 1], clamp)} />
      <Bar active={3} />
      <div style={{ position: "absolute", left: 80, top: 240 }}>
        <MaskLine delay={0} size={92} shadow={C.ink}>
          Irá en los satélites
        </MaskLine>
        <MaskLine delay={fStar - 6} size={160} color={C.nvLight} shadow={C.ink}>
          STARMIND
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 80, top: 640, scale: String(popSpring(frame, fps, f27 - 6)), opacity: frame >= f27 - 6 ? 1 : 0, transformOrigin: "left center" }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: C.white }}>PRIMEROS LANZAMIENTOS</div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 220, lineHeight: 1, color: C.yellow, textShadow: `10px 10px 0 ${C.ink}` }}>2027</div>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, color: "#9fb3cc" }}>previstos, según la prensa</div>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE
// =====================================================================
const Cierre: React.FC<SceneProps> = (p) => (
  <Poll {...p} segId="cierre" line1="¿Crees que" line2="funcionará?" size1={150} size2={150} footer="Fuentes: Space.com · TechRepublic · Yahoo Finance · MLQ.ai" bar={<Bar active={4} />} />
);

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill>
    <Space sats={120} earthY={1700} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 44, color: C.white, background: C.red, padding: "10px 26px", borderRadius: 10, letterSpacing: "0.08em" }}>
        ● ÚLTIMA HORA
      </div>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 24, marginTop: 30 }}>
        <BrandLogo slug="nvidia" size={130} />
        <div style={{ fontFamily: FONT_HEAD, fontSize: 90, color: C.white }}>×</div>
        <SpacexMark size={160} />
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 180, lineHeight: 1.0, color: C.nvLight, marginTop: 20, textShadow: `0 0 50px ${C.nv}, 10px 10px 0 ${C.ink}` }}>IA EN ÓRBITA</div>
      <div style={{ display: "inline-block", marginTop: 20, fontFamily: FONT_HEAD, fontSize: 96, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 30px", borderRadius: 16, rotate: "-3deg" }}>KYBER GALAXY</div>
    </div>
    <div style={{ position: "absolute", left: 540 - 270, top: 1010, rotate: "-6deg" }}>
      <Satellite w={540} glow={1} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1330, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: C.white, background: C.nv, padding: "10px 28px", borderRadius: 999 }}>72 GPU · PARA STARMIND</div>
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
  { key: "retos", firstSeg: "retos", C: Retos, flash: C.nv },
  { key: "cuando", firstSeg: "cuando", C: Cuando, flash: C.nvLight },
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
      <Sfx at={at("hook", "spacex") - 4} src="pop" volume={0.4} />
      <Sfx at={at("hook", "espacio") - 4} src="impact" volume={0.5} />
      <Sfx at={at("lema", "menos")} src="ding" volume={0.4} />
      <Sfx at={at("que", "kyber") - 4} src="impact" volume={0.45} />
      <Sfx at={at("que", "72") - 6} src="riser" volume={0.3} />
      <Sfx at={at("que", "pequeno") - 4} src="whoosh_down" volume={0.35} />
      <Sfx at={at("retos", "radiacion") - 2} src="glitch" volume={0.35} />
      <Sfx at={at("retos", "radiadores") - 2} src="whoosh" volume={0.35} />
      <Sfx at={at("cuando", "2027") - 6} src="ding" volume={0.4} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.5} />
    </>
  );
};
