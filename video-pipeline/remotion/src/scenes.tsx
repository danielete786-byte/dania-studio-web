/**
 * HISTORIA: «Jensen Huang admite ante el Senado que se pasan de contrabando ordenadores con chips de Nvidia» (IA · 4 dic 2026).
 * Audiencia del Comité de Banca del Senado (3 dic). Giro respecto a sus negaciones previas; «cadena de suministro compleja y vasta,
 * con fugas». Warren le acusó de engañar al público y a los inversores. Sobre Alice Huang (Megaspeed): dice que nunca le dio
 * información confidencial.
 * Fuentes: The Washington Post, NPR, CNBC, CBS News.
 * Logos: Nvidia (simple-icons). Todo lo demás es dibujo propio.
 */
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Chip, MaskLine, Stamp, punch, useShake } from "./components";
import { C, FONT_BODY, FONT_HEAD, popSpring, ramp, softSpring, wordF } from "./lib";
import { BrandLogo, HookBadge, Lema, NewsBar, Poll, SceneDef, SceneProps, TechBackdrop } from "./news";

const DATE = "4 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="NOTICIA IA" date={DATE} />;
const HUE = "#0B1A06";

// ---------- cúpula del Capitolio (silueta propia) ----------
const Dome: React.FC<{ w: number; color?: string }> = ({ w, color = "#e8efe0" }) => (
  <svg viewBox="0 0 400 260" width={w} height={(w * 260) / 400}>
    <rect x="188" y="52" width="24" height="34" fill={color} />
    <path d="M 120 140 Q 200 20 280 140 Z" fill={color} />
    <rect x="110" y="140" width="180" height="18" fill={color} />
    {Array.from({ length: 9 }, (_, i) => (
      <rect key={i} x={120 + i * 20} y={160} width="10" height="50" fill={color} />
    ))}
    <rect x="20" y="210" width="360" height="22" fill={color} />
    <rect x="0" y="232" width="400" height="22" fill={color} opacity={0.8} />
  </svg>
);

// ---------- caja de contrabando con chips (dibujo propio) ----------
const Crate: React.FC<{ w: number; open: number }> = ({ w, open }) => (
  <svg viewBox="0 0 300 220" width={w} height={(w * 220) / 300}>
    {[0, 1, 2].map((k) => (
      <g key={k} transform={`translate(${60 + k * 60} ${80 - open * (40 + k * 12)})`} opacity={open}>
        <rect width="50" height="50" rx="6" fill="#1b2116" stroke={C.nvLight} strokeWidth="4" />
        <rect x="14" y="14" width="22" height="22" rx="3" fill={C.nv} />
      </g>
    ))}
    <rect x="20" y="100" width="260" height="110" rx="8" fill="#6b4a2a" stroke="#3d2a17" strokeWidth="6" />
    <line x1="20" y1="140" x2="280" y2="140" stroke="#3d2a17" strokeWidth="5" />
    <line x1="20" y1="175" x2="280" y2="175" stroke="#3d2a17" strokeWidth="5" />
  </svg>
);

// =====================================================================
// 1. GANCHO
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fSen = w("senado");
  const fCon = w("contrabando");
  const fChips = w("chips");
  const sh = useShake(fCon, 10, 14);
  const z = punch(frame, fps, fCon, 0.06);
  return (
    <AbsoluteFill style={{ scale: String(z), translate: `${sh.x}px ${sh.y}px` }}>
      <TechBackdrop hue={HUE} />
      <HookBadge label="ÚLTIMA HORA" date="4 DIC 2026" />
      <div style={{ position: "absolute", left: 80, top: 240, display: "flex", alignItems: "center", gap: 24 }}>
        <BrandLogo slug="nvidia" size={110} />
        <MaskLine delay={-9} size={120} color={C.nvLight} shadow={C.ink}>
          Jensen Huang
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 80, top: 410 }}>
        <MaskLine delay={-5} size={130} shadow={C.ink}>
          admite que hay
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 540 - 230, top: 620, opacity: ramp(frame, fSen - 6, 8), scale: String(softSpring(frame, fps, fSen - 6)) }}>
        <Dome w={460} />
        <div style={{ textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 36, color: C.white, marginTop: 8 }}>ANTE EL SENADO DE EE. UU.</div>
      </div>
      <Stamp text="Contrabando" delay={fCon - 2} color={C.red} size={120} rotate={-7} style={{ left: 180, top: 980 }} />
      <div style={{ position: "absolute", right: 60, top: 1110, opacity: ramp(frame, fChips - 6, 6) }}>
        <Crate w={260} open={ramp(frame, fChips - 4, 12)} />
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. EL GIRO: antes lo negaba, ahora habla de fugas
// =====================================================================
const Giro: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("giro", q, startMs);
  const fNeg = w("negaba");
  const fAhora = w("ahora");
  const fFug = w("fugas");
  const cross = ramp(frame, fNeg + 4, 8);
  return (
    <AbsoluteFill>
      <TechBackdrop hue={HUE} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 80, top: 240 }}>
        <MaskLine delay={0} size={110} shadow={C.ink}>
          Es un giro
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 400, height: 180, borderRadius: 24, background: "rgba(10,14,10,0.9)", border: "4px solid #555", display: "flex", alignItems: "center", gap: 24, padding: "0 34px", scale: String(popSpring(frame, fps, fNeg - 6)), opacity: frame >= fNeg - 6 ? 1 : 0 }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: "#9aa39a" }}>ANTES</div>
        <div style={{ position: "relative", fontFamily: FONT_HEAD, fontSize: 90, color: C.white }}>
          LO NEGABA
          <div style={{ position: "absolute", left: -10, right: -10, top: "52%", height: 14, background: C.red, scale: `${cross} 1`, transformOrigin: "left center" }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 620, padding: "26px 34px", borderRadius: 24, background: "rgba(10,14,10,0.9)", border: `5px solid ${C.nv}`, scale: String(popSpring(frame, fps, fAhora - 4)), opacity: frame >= fAhora - 4 ? 1 : 0 }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: C.nvLight }}>AHORA DICE QUE LA CADENA DE SUMINISTRO...</div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 96, color: C.white, lineHeight: 1.05, marginTop: 10 }}>
          ES ENORME Y <span style={{ color: C.yellow, opacity: frame >= fFug - 2 ? 1 : 0.25 }}>TIENE FUGAS</span>
        </div>
      </div>
      {/* tubería con gotas (dibujo propio) */}
      <svg width={1080} height={300} style={{ position: "absolute", left: 0, top: 960, opacity: ramp(frame, fFug - 6, 6) }}>
        <rect x="80" y="40" width="920" height="50" rx="25" fill="#2d3a2a" stroke={C.nv} strokeWidth="4" />
        {[260, 540, 820].map((x, i) => {
          const y = 100 + ((frame * 4 + i * 40) % 140);
          return <ellipse key={x} cx={x} cy={y} rx={14} ry={20} fill={C.nvLight} opacity={1 - (y - 100) / 160} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. WARREN
// =====================================================================
const Warren: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("warren", q, startMs);
  const fEl = w("elizabeth");
  const fEng = w("enganar");
  const fInv = w("inversores");
  return (
    <AbsoluteFill>
      <TechBackdrop hue={HUE} />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 540 - 180, top: 250, opacity: 0.9 }}>
        <Dome w={360} color="#cfd8c8" />
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 540, padding: "30px 36px", borderRadius: 26, background: "rgba(10,14,10,0.9)", borderLeft: `14px solid ${C.red}`, scale: String(popSpring(frame, fps, fEl - 6)), opacity: frame >= fEl - 6 ? 1 : 0 }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: C.red, letterSpacing: "0.06em" }}>SENADORA ELIZABETH WARREN</div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 86, color: C.white, lineHeight: 1.06, marginTop: 12 }}>
          Le acusó de <span style={{ color: C.yellow, opacity: frame >= fEng - 2 ? 1 : 0.25 }}>engañar</span> una y otra vez
        </div>
      </div>
      <Chip text="Al público" delay={w("publico") - 4} color={C.white} size={46} style={{ left: 120, top: 960 }} />
      <Chip text="A los inversores" delay={fInv - 4} color={C.yellow} textColor={C.ink} size={46} style={{ left: 440, top: 960 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. ALICE HUANG / MEGASPEED
// =====================================================================
const Alice: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("alice", q, startMs);
  const fAl = w("alice");
  const fMeg = w("megaspeed");
  const fNunca = w("nunca");
  const card = softSpring(frame, fps, fAl - 6);
  return (
    <AbsoluteFill>
      <TechBackdrop hue={HUE} />
      <Bar active={3} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 260, padding: "26px 34px", borderRadius: 24, background: "rgba(10,14,10,0.9)", border: `5px solid ${C.yellow}`, translate: `0 ${interpolate(card, [0, 1], [60, 0])}px`, opacity: card }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 100, color: C.white, lineHeight: 1 }}>ALICE HUANG</div>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 36, color: C.yellow, marginTop: 10, opacity: ramp(frame, fMeg - 4, 6) }}>FUNDADORA DE MEGASPEED</div>
      </div>
      <Chip text="Megaspeed: en la lista negra de EE. UU." delay={fMeg + 6} color={C.red} textColor={C.white} size={36} style={{ left: 100, top: 530 }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 680, padding: "30px 36px", borderRadius: 26, background: "rgba(10,14,10,0.9)", borderLeft: `14px solid ${C.nv}`, scale: String(popSpring(frame, fps, fNunca - 6)), opacity: frame >= fNunca - 6 ? 1 : 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <BrandLogo slug="nvidia" size={60} />
          <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 32, color: C.nvLight }}>JENSEN HUANG ASEGURA QUE</div>
        </div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 84, color: C.white, lineHeight: 1.06, marginTop: 12 }}>Nunca le dio información confidencial</div>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE
// =====================================================================
const Cierre: React.FC<SceneProps> = (p) => (
  <Poll {...p} segId="cierre" line1="¿Le" line2="crees?" size1={190} size2={190} footer="Fuentes: Washington Post · NPR · CNBC · CBS News" bar={<Bar active={4} />} />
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
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 24, marginTop: 26 }}>
        <BrandLogo slug="nvidia" size={130} />
        <div style={{ fontFamily: FONT_HEAD, fontSize: 150, lineHeight: 1, color: C.nvLight, textShadow: `0 0 40px ${C.nv}, 8px 8px 0 ${C.ink}` }}>JENSEN HUANG</div>
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 160, lineHeight: 1.0, color: C.white, marginTop: 16, textShadow: `10px 10px 0 ${C.ink}` }}>ADMITE QUE HAY</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 820, display: "flex", justifyContent: "center", rotate: "-5deg" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 140, color: C.white, background: C.red, padding: "4px 40px", borderRadius: 18, border: "6px solid #fff" }}>CONTRABANDO</div>
    </div>
    <div style={{ position: "absolute", left: 540 - 220, top: 1080 }}>
      <Dome w={440} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1420, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 44, color: C.ink, background: C.yellow, padding: "10px 28px", borderRadius: 999 }}>DE CHIPS DE NVIDIA · ANTE EL SENADO</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1620, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: C.white, opacity: 0.9 }}>
      NOTICIA IA · TE LO CUENTO EN 1 MINUTO
    </div>
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, flash: C.nv },
  { key: "giro", firstSeg: "giro", C: Giro, flash: C.nvLight },
  { key: "warren", firstSeg: "warren", C: Warren, flash: C.red },
  { key: "alice", firstSeg: "alice", C: Alice, flash: C.yellow },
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
      <Sfx at={0} src="impact" volume={0.5} />
      <Sfx at={at("hook", "senado") - 6} src="whoosh" volume={0.35} />
      <Sfx at={at("hook", "contrabando") - 2} src="impact" volume={0.6} />
      <Sfx at={at("lema", "menos")} src="ding" volume={0.4} />
      <Sfx at={at("giro", "negaba") + 4} src="glitch" volume={0.35} />
      <Sfx at={at("giro", "ahora") - 4} src="whoosh" volume={0.35} />
      <Sfx at={at("warren", "elizabeth") - 6} src="impact" volume={0.45} />
      <Sfx at={at("alice", "alice") - 6} src="pop" volume={0.4} />
      <Sfx at={at("alice", "nunca") - 6} src="pop" volume={0.4} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.5} />
    </>
  );
};
