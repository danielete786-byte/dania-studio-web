/**
 * HISTORIA: «Jeff Dean (ex jefe científico de Google) levanta 1.200 M$ para Discovery Loop» (IA · 3 dic 2026; anuncio del 2 dic).
 * Ronda semilla liderada por Radical Ventures y Khosla Ventures, con Lightspeed, Kleiner Perkins, Doerr Capital y Alphabet,
 * y más de 200 inversores individuales (Hinton, LeCun, Fei-Fei Li...). Objetivo: automatizar el ciclo de investigación con agentes.
 * Fuentes: TechCrunch, SiliconANGLE, The Next Web, Quartz.
 * Logos: Google (simple-icons). Alphabet / Discovery Loop no están en simple-icons: van en texto.
 */
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Chip, MaskLine, Stamp, punch } from "./components";
import { C, FONT_BODY, FONT_HEAD, popSpring, ramp, softSpring, wordF } from "./lib";
import { BrandLogo, Counter, HookBadge, Lema, NewsBar, Poll, SceneDef, SceneProps, TechBackdrop } from "./news";

const DATE = "3 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="NOTICIA IA" date={DATE} />;

// ---------- ciclo de investigación con agentes (dibujo propio) ----------
const LOOP = ["HIPÓTESIS", "EXPERIMENTO", "RESULTADO", "MEJORA"];
const Loop: React.FC<{ size: number; reveal: number }> = ({ size, reveal }) => {
  const frame = useCurrentFrame();
  const r = size * 0.32;
  const c = size / 2;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
      <circle cx={c} cy={c} r={r} fill="none" stroke={C.nv} strokeWidth="10" strokeDasharray={`${2 * Math.PI * r * reveal} ${2 * Math.PI * r}`} transform={`rotate(-90 ${c} ${c})`} />
      {[0, 1, 2].map((k) => {
        const a = frame / 18 + (k * Math.PI * 2) / 3;
        return <circle key={k} cx={c + Math.cos(a) * r} cy={c + Math.sin(a) * r} r={size * 0.021} fill={C.yellow} opacity={reveal} />;
      })}
      {LOOP.map((t, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 2;
        const x = c + Math.cos(a) * r;
        const y = c + Math.sin(a) * r;
        const on = reveal > (i + 0.5) / 4 ? 1 : 0;
        return (
          <g key={t} opacity={on}>
            <rect x={x - size * 0.17} y={y - size * 0.045} width={size * 0.34} height={size * 0.09} rx={size * 0.045} fill="#0a1426" stroke={C.nvLight} strokeWidth="4" />
            <text x={x} y={y + size * 0.016} textAnchor="middle" fontFamily="Anton" fontSize={size * 0.047} fill="#fff">
              {t}
            </text>
          </g>
        );
      })}
      <text x={c} y={c + size * 0.02} textAnchor="middle" fontFamily="Anton" fontSize={size * 0.058} fill={C.nvLight} opacity={reveal}>
        AGENTES IA
      </text>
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
  const fJeff = w("jeff");
  const fMoney = w("1.200");
  const fRonda = w("primera");
  const fEmp = w("empresa");
  const z = punch(frame, fps, fMoney + 14, 0.05);
  return (
    <AbsoluteFill style={{ scale: String(z) }}>
      <TechBackdrop />
      <HookBadge label="ÚLTIMA HORA" date="3 DIC 2026" />
      <div style={{ position: "absolute", left: 80, top: 240, display: "flex", alignItems: "center", gap: 20, opacity: ramp(frame, -6, 6) }}>
        <BrandLogo slug="google" size={80} />
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 38, color: C.white, letterSpacing: "0.04em" }}>EX JEFE CIENTÍFICO DE GOOGLE</div>
      </div>
      <div style={{ position: "absolute", left: 80, top: 350 }}>
        <MaskLine delay={Math.min(-4, fJeff - 6)} size={190} color={C.nvLight} shadow={C.ink}>
          Jeff Dean
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 80, top: 600, display: "flex", alignItems: "baseline", gap: 16 }}>
        <Counter from={0} to={1200} start={fMoney - 2} dur={16} format={(v) => Math.round(v).toLocaleString("de-DE")} color={C.yellow} size={220} style={{ position: "relative" }} />
        <div style={{ fontFamily: FONT_HEAD, fontSize: 110, color: C.white, opacity: frame >= fMoney ? 1 : 0, textShadow: `6px 6px 0 ${C.ink}` }}>M$</div>
      </div>
      <Chip text="En su primera ronda" delay={fRonda - 4} color={C.white} size={42} style={{ left: 80, top: 880 }} />
      <Stamp text="Nueva empresa de IA" delay={fEmp - 4} color={C.red} size={86} rotate={-5} style={{ left: 140, top: 1010 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. QUÉ: Discovery Loop · agentes que investigan
// =====================================================================
const Que: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("que", q, startMs);
  const fName = w("discovery");
  const fAg = w("agentes");
  const fInv = w("investigacion");
  return (
    <AbsoluteFill>
      <TechBackdrop />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 240, textAlign: "center", scale: String(popSpring(frame, fps, fName - 4)), opacity: frame >= fName - 4 ? 1 : 0 }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 140, lineHeight: 1, color: C.white, textShadow: `0 0 40px ${C.nv}, 8px 8px 0 ${C.ink}` }}>DISCOVERY LOOP</div>
      </div>
      <div style={{ position: "absolute", left: 540 - 380, top: 410 }}>
        <Loop size={760} reveal={ramp(frame, fAg - 6, 30)} />
      </div>
      <Chip text="Investigación científica automática" delay={fInv - 4} color={C.yellow} textColor={C.ink} size={40} style={{ left: 170, top: 1180 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. QUIÉN INVIERTE
// =====================================================================
const Quien: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("quien", q, startMs);
  const fAlph = w("alphabet");
  const fKho = w("khosla");
  const f200 = w("200");
  const fHin = w("geoffrey");
  const fLec = w("yann");
  const card = (at: number, top: number, left: number, width: number, title: string, sub: string, color: string) => (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width,
        height: 190,
        borderRadius: 24,
        background: "rgba(5,10,20,0.9)",
        border: `5px solid ${color}`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        scale: String(popSpring(frame, fps, at - 3)),
        opacity: frame >= at - 3 ? 1 : 0,
      }}
    >
      <div style={{ fontFamily: FONT_HEAD, fontSize: 70, color: C.white, lineHeight: 1 }}>{title}</div>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 28, color, marginTop: 8 }}>{sub}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <TechBackdrop />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 80, top: 240 }}>
        <MaskLine delay={0} size={100} shadow={C.ink}>
          Quién pone el dinero
        </MaskLine>
      </div>
      {card(fAlph, 400, 80, 440, "ALPHABET", "matriz de Google", C.nvLight)}
      {card(fKho, 400, 560, 440, "KHOSLA", "colidera la ronda", C.yellow)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", scale: String(popSpring(frame, fps, f200 - 4)), opacity: frame >= f200 - 4 ? 1 : 0 }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 130, color: C.white, lineHeight: 1 }}>
          +200 <span style={{ fontSize: 70 }}>NOMBRES</span>
        </div>
      </div>
      <Chip text="Geoffrey Hinton" delay={fHin - 4} color={C.nv} textColor={C.white} size={46} style={{ left: 110, top: 820 }} />
      <Chip text="Yann LeCun" delay={fLec - 4} color={C.nv} textColor={C.white} size={46} style={{ left: 560, top: 820 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 930, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, color: "#9fb3cc", opacity: ramp(frame, fLec + 6, 6) }}>
        dos "padrinos" de la IA
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. EL PLAN
// =====================================================================
const Plan: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("plan", q, startMs);
  const fProp = w("propia");
  const items = [
    { t: "ENERGÍA LIMPIA", c: C.green, at: w("energia") },
    { t: "FÁRMACOS", c: C.red, at: w("farmacos") },
    { t: "NUEVOS MATERIALES", c: C.yellow, at: w("materiales") },
  ];
  return (
    <AbsoluteFill>
      <TechBackdrop />
      <Bar active={3} />
      <div style={{ position: "absolute", left: 80, top: 240 }}>
        <MaskLine delay={0} size={100} shadow={C.ink}>
          El plan
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 390, height: 170, borderRadius: 24, background: C.nv, display: "flex", alignItems: "center", gap: 24, padding: "0 34px", scale: String(softSpring(frame, fps, fProp - 8)), opacity: frame >= fProp - 8 ? 1 : 0 }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 110, color: C.white }}>1</div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 68, color: C.white, lineHeight: 1 }}>MEJORAR SU PROPIA IA</div>
      </div>
      {items.map((it, i) => (
        <div
          key={it.t}
          style={{
            position: "absolute",
            left: 80,
            right: 80,
            top: 610 + i * 170,
            height: 140,
            borderRadius: 22,
            background: "rgba(5,10,20,0.9)",
            border: `5px solid ${it.c}`,
            display: "flex",
            alignItems: "center",
            gap: 24,
            padding: "0 34px",
            scale: String(popSpring(frame, fps, it.at - 4)),
            opacity: frame >= it.at - 4 ? 1 : 0,
          }}
        >
          <div style={{ fontFamily: FONT_HEAD, fontSize: 80, color: it.c }}>{i + 2}</div>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 70, color: C.white, lineHeight: 1 }}>{it.t}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE
// =====================================================================
const Cierre: React.FC<SceneProps> = (p) => (
  <Poll {...p} segId="cierre" line1="¿La IA hará" line2="ciencia sola?" size1={150} size2={150} footer="Fuentes: TechCrunch · SiliconANGLE · The Next Web · Quartz" bar={<Bar active={4} />} />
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
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 18, marginTop: 30 }}>
        <BrandLogo slug="google" size={70} />
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: C.white }}>EX JEFE CIENTÍFICO DE GOOGLE</div>
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 220, lineHeight: 1.0, color: C.nvLight, marginTop: 10, textShadow: `0 0 50px ${C.nv}, 10px 10px 0 ${C.ink}` }}>JEFF DEAN</div>
      <div style={{ display: "inline-block", marginTop: 20, fontFamily: FONT_HEAD, fontSize: 170, lineHeight: 1.05, color: C.ink, background: C.yellow, padding: "0 40px", borderRadius: 20, rotate: "-3deg" }}>1.200 M$</div>
    </div>
    <div style={{ position: "absolute", left: 540 - 230, top: 1060 }}>
      <Loop size={460} reveal={1} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1530, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: C.white, background: C.nv, padding: "10px 26px", borderRadius: 999 }}>PARA QUE LA IA INVESTIGUE SOLA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1630, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 36, color: C.white, opacity: 0.9 }}>
      NOTICIA IA · TE LO CUENTO EN 1 MINUTO
    </div>
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, flash: C.nv },
  { key: "que", firstSeg: "que", C: Que, flash: C.nvLight },
  { key: "quien", firstSeg: "quien", C: Quien, flash: C.nv },
  { key: "plan", firstSeg: "plan", C: Plan, flash: C.nvLight },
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
      <Sfx at={at("hook", "1.200") - 2} src="riser" volume={0.3} />
      <Sfx at={at("hook", "1.200") + 14} src="cash" volume={0.5} />
      <Sfx at={at("hook", "empresa") - 4} src="impact" volume={0.45} />
      <Sfx at={at("lema", "menos")} src="ding" volume={0.4} />
      <Sfx at={at("que", "discovery") - 4} src="impact" volume={0.45} />
      <Sfx at={at("quien", "alphabet") - 3} src="pop" volume={0.35} />
      <Sfx at={at("quien", "khosla") - 3} src="pop" volume={0.35} />
      <Sfx at={at("quien", "200") - 4} src="impact" volume={0.4} />
      <Sfx at={at("plan", "energia") - 4} src="pop" volume={0.35} />
      <Sfx at={at("plan", "farmacos") - 4} src="pop" volume={0.35} />
      <Sfx at={at("plan", "materiales") - 4} src="pop" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.5} />
    </>
  );
};
