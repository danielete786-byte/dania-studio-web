/**
 * HISTORIA: «OpenAI contraataca y demanda a Apple por robo de secretos» (IA · 29 nov 2026; demanda presentada el 27 nov).
 * Fuentes: Financial Times/Reuters (vía Investing.com), 9to5Mac, Yahoo Finance, The Mac Observer.
 * Logos: Apple (simple-icons). OpenAI no está en simple-icons: su nombre va escrito en texto.
 */
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Chip, MaskLine, Stamp, punch, useShake } from "./components";
import { C, clamp, FONT_BODY, FONT_HEAD, popSpring, ramp, softSpring, wordF } from "./lib";
import { BrandLogo, Counter, HookBadge, Lema, NewsBar, Poll, SceneDef, SceneProps, TechBackdrop } from "./news";

const DATE = "29 NOV";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={5} label="NOTICIA IA" date={DATE} />;

// nombre de OpenAI en texto (no hay logo en simple-icons)
const OpenAIName: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: size, color: C.white, letterSpacing: "-0.02em", lineHeight: 1 }}>OpenAI</div>
);

// =====================================================================
// 1. GANCHO: OpenAI vs Apple
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fApple = w("apple");
  const fRobo = w("robo");
  const sh = useShake(fApple, 10, 16);
  const z = punch(frame, fps, fApple, 0.06);
  const left = softSpring(frame, fps, 0);
  const right = softSpring(frame, fps, fApple - 6);
  return (
    <AbsoluteFill style={{ scale: String(z), translate: `${sh.x}px ${sh.y}px` }}>
      <TechBackdrop />
      <HookBadge label="ÚLTIMA HORA" date="29 NOV 2026" />
      <div style={{ position: "absolute", left: 80, top: 230 }}>
        <MaskLine delay={-9} size={110} color={C.nvLight} shadow={C.ink}>
          OpenAI contraataca
        </MaskLine>
        <MaskLine delay={-5} size={110} shadow={C.ink}>
          y demanda a Apple
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 60, top: 600, width: 380, height: 320, borderRadius: 30, background: "rgba(5,10,20,0.9)", border: `6px solid ${C.nv}`, display: "flex", alignItems: "center", justifyContent: "center", translate: `${interpolate(left, [0, 1], [-500, 0])}px 0` }}>
        <OpenAIName size={78} />
      </div>
      <div style={{ position: "absolute", right: 60, top: 600, width: 380, height: 320, borderRadius: 30, background: "rgba(5,10,20,0.9)", border: `6px solid ${C.white}`, display: "flex", alignItems: "center", justifyContent: "center", translate: `${interpolate(right, [0, 1], [500, 0])}px 0`, opacity: frame >= fApple - 6 ? 1 : 0 }}>
        <BrandLogo slug="apple" size={190} color={C.white} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 680, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 150, color: C.yellow, textShadow: `0 0 30px ${C.yellow}, 6px 6px 0 ${C.ink}`, scale: String(popSpring(frame, fps, fApple)), opacity: frame >= fApple ? 1 : 0 }}>VS</div>
      <Stamp text="Robo de secretos" delay={fRobo - 2} color={C.red} size={96} rotate={-6} style={{ left: 170, top: 1010 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. CONTEXTO: julio → noviembre
// =====================================================================
const Contexto: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("contexto", q, startMs);
  const fJul = w("julio");
  const fDisp = w("dispositivo");
  const fAhora = w("ahora");
  const fTrib = w("tribunales");
  const card = (at: number, top: number, color: string, date: string, logo: React.ReactNode, text: string) => (
    <div
      style={{
        position: "absolute",
        left: 80,
        right: 80,
        top,
        height: 230,
        padding: "0 40px",
        borderRadius: 26,
        background: "rgba(5,10,20,0.9)",
        border: `5px solid ${color}`,
        display: "flex",
        alignItems: "center",
        gap: 34,
        scale: String(popSpring(frame, fps, at)),
        opacity: frame >= at ? 1 : 0,
      }}
    >
      <div style={{ width: 170, display: "flex", justifyContent: "center" }}>{logo}</div>
      <div>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color, letterSpacing: "0.08em" }}>{date}</div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 70, color: C.white, lineHeight: 1.05 }}>{text}</div>
      </div>
    </div>
  );
  return (
    <AbsoluteFill>
      <TechBackdrop />
      <Bar active={1} />
      {card(fJul - 8, 260, C.white, "JULIO 2026", <BrandLogo slug="apple" size={130} color={C.white} />, "Apple demanda a OpenAI")}
      <Chip text="Por su futuro dispositivo" delay={fDisp - 4} color={C.yellow} textColor={C.ink} size={40} style={{ left: 120, top: 520 }} />
      <div style={{ position: "absolute", left: 532, top: 610, width: 16, height: interpolate(frame, [fAhora - 6, fAhora + 4], [0, 120], clamp), background: C.nv, borderRadius: 8 }} />
      {card(fAhora - 2, 740, C.nv, "27 NOV 2026", <OpenAIName size={44} />, "Contrademanda a Apple")}
      <Chip text="Tribunal federal de California" delay={fTrib - 4} color={C.white} size={38} style={{ left: 120, top: 1000 }} />
    </AbsoluteFill>
  );
};

// ---------- fábrica (dibujo propio) ----------
const Factory: React.FC<{ w: number; night: number }> = ({ w, night }) => {
  const frame = useCurrentFrame();
  return (
    <svg viewBox="0 0 600 420" width={w} height={(w * 420) / 600}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night > 0.5 ? "#050a1e" : "#5aa9ff"} />
          <stop offset="1" stopColor={night > 0.5 ? "#13204a" : "#bfe0ff"} />
        </linearGradient>
      </defs>
      <rect width="600" height="420" rx="26" fill="url(#sky)" />
      {night > 0.5 ? (
        <g opacity={night}>
          <circle cx="480" cy="90" r="46" fill="#fff6d5" />
          <circle cx="500" cy="76" r="44" fill="#050a1e" />
          {Array.from({ length: 14 }, (_, i) => (
            <circle key={i} cx={random(`fx${i}`) * 600} cy={random(`fy${i}`) * 170} r={2} fill="#fff" opacity={0.7} />
          ))}
        </g>
      ) : (
        <circle cx="480" cy="90" r="44" fill="#ffd23f" />
      )}
      <path d="M 40 380 L 40 230 L 150 170 L 150 230 L 260 170 L 260 230 L 370 170 L 370 380 Z" fill="#2a3142" />
      <rect x="400" y="200" width="160" height="180" fill="#323a4e" />
      <rect x="430" y="120" width="34" height="90" fill="#3b4459" />
      {[0, 1, 2].map((k) => (
        <circle key={k} cx={447 + Math.sin(frame / 10 + k) * 6} cy={100 - k * 30 - ((frame * 1.2) % 30)} r={16 + k * 6} fill="#cfd6e4" opacity={0.5 - k * 0.12} />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={70 + i * 50} y={290} width={30} height={40} rx={4} fill={night > 0.5 ? C.yellow : "#7f8aa3"} />
      ))}
      <rect x="0" y="380" width="600" height="40" rx="0" fill="#1a1f2b" />
    </svg>
  );
};

// =====================================================================
// 4. FÁBRICAS: encargos solo de noche
// =====================================================================
const Fabricas: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("fabricas", q, startMs);
  const fPres = w("presiono");
  const fNoche = w("noche");
  const night = ramp(frame, fNoche - 4, 8);
  return (
    <AbsoluteFill>
      <TechBackdrop />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 80, top: 240 }}>
        <MaskLine delay={0} size={92} shadow={C.ink}>
          Según OpenAI, Apple...
        </MaskLine>
      </div>
      <Stamp text="Presionó a fábricas" delay={fPres - 2} color={C.red} size={84} rotate={-5} style={{ left: 100, top: 380 }} />
      <div style={{ position: "absolute", left: 540 - 380, top: 540, scale: String(softSpring(frame, fps, 2)) }}>
        <Factory w={760} night={night} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1110, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, fNoche - 2)), opacity: frame >= fNoche - 2 ? 1 : 0 }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 80, color: C.ink, background: C.yellow, padding: "4px 34px", borderRadius: 16, rotate: "-3deg" }}>SOLO DE NOCHE</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- carpeta (dibujo propio) ----------
const Folder: React.FC<{ w: number }> = ({ w }) => (
  <svg viewBox="0 0 120 96" width={w} height={w * 0.8}>
    <path d="M 4 16 L 44 16 L 54 6 L 116 6 L 116 92 L 4 92 Z" fill="#f2c14e" />
    <rect x="4" y="24" width="112" height="68" rx="6" fill="#ffd86b" />
    <rect x="22" y="48" width="76" height="20" rx="4" fill={C.red} />
    <text x="60" y="63" textAnchor="middle" fontFamily="Montserrat" fontWeight="900" fontSize="12" fill="#fff">
      CONFIDENCIAL
    </text>
  </svg>
);

// =====================================================================
// 5. ARCHIVOS: +100 confidenciales
// =====================================================================
const Archivos: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const w = (q: string) => wordF("archivos", q, startMs);
  const fEmp = w("empleado");
  const fVol = w("volvio");
  const f100 = w("100");
  const walk = ramp(frame, fVol - 4, 14);
  return (
    <AbsoluteFill>
      <TechBackdrop />
      <Bar active={3} />
      <Chip text="Un empleado que volvió a Apple" delay={fEmp - 4} color={C.white} size={42} style={{ left: 80, top: 250 }} />
      {/* persona (dibujo propio) que vuelve a Apple */}
      <div style={{ position: "absolute", left: 120 + 380 * walk, top: 360, opacity: ramp(frame, fEmp - 2, 6) * (1 - ramp(frame, f100 - 16, 6)) }}>
        <svg viewBox="0 0 100 160" width={110} height={176}>
          <circle cx="50" cy="28" r="22" fill={C.nvLight} />
          <path d="M 18 150 L 26 70 Q 50 56 74 70 L 82 150 Z" fill={C.nvLight} />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 760, top: 380, opacity: ramp(frame, fEmp - 2, 6) * (1 - ramp(frame, f100 - 16, 6)) }}>
        <BrandLogo slug="apple" size={150} color={C.white} />
      </div>
      {Array.from({ length: 12 }, (_, i) => {
        const at = f100 - 14 + i * 2;
        const t = interpolate(frame, [at, at + 24], [0, 1], clamp);
        const x = 540 + (random(`ax${i}`) - 0.5) * 820 * t - 70;
        const y = 760 + (random(`ay${i}`) - 0.5) * 520 * t - 60;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, rotate: `${(random(`ar${i}`) - 0.5) * 60 * t}deg`, opacity: frame >= at ? 1 : 0 }}>
            <Folder w={140} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 20 }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 120, color: C.white, opacity: frame >= f100 - 4 ? 1 : 0 }}>+</div>
        <Counter from={0} to={100} start={f100 - 4} dur={14} format={(v) => String(Math.round(v))} color={C.nvLight} size={280} style={{ position: "relative" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 880, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 80, color: C.white, opacity: ramp(frame, f100 + 6, 6), textShadow: `6px 6px 0 ${C.ink}` }}>
        ARCHIVOS CONFIDENCIALES
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 990, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 36, color: C.yellow, opacity: ramp(frame, f100 + 12, 6) }}>
        sobre un dispositivo de OpenAI sin anunciar
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. APPLE LO NIEGA
// =====================================================================
const AppleResp: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("apple", q, startMs);
  const fNiega = w("niega");
  const fDis = w("distraccion");
  return (
    <AbsoluteFill>
      <TechBackdrop />
      <Bar active={4} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, 0)) }}>
        <BrandLogo slug="apple" size={340} color={C.white} />
      </div>
      <Stamp text="Lo niega" delay={fNiega - 2} color={C.red} size={140} rotate={-8} style={{ left: 260, top: 720 }} />
      <Chip text="Una distracción" delay={fDis - 4} color={C.white} size={52} style={{ left: 300, top: 1000 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 7. CIERRE
// =====================================================================
const Cierre: React.FC<SceneProps> = (p) => (
  <Poll {...p} segId="cierre" line1="¿OpenAI tiene" line2="razón?" size1={130} size2={180} footer="Fuentes: Financial Times · Reuters · 9to5Mac · Yahoo Finance" bar={<Bar active={5} />} />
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
      <div style={{ fontFamily: FONT_HEAD, fontSize: 190, lineHeight: 1.0, color: C.nvLight, marginTop: 24, textShadow: `0 0 50px ${C.nv}, 10px 10px 0 ${C.ink}` }}>CONTRAATACA</div>
    </div>
    <div style={{ position: "absolute", left: 50, top: 640, width: 380, height: 360, borderRadius: 34, background: "rgba(5,10,20,0.92)", border: `8px solid ${C.nv}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <OpenAIName size={80} />
    </div>
    <div style={{ position: "absolute", right: 50, top: 640, width: 380, height: 360, borderRadius: 34, background: "rgba(5,10,20,0.92)", border: `8px solid ${C.white}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <BrandLogo slug="apple" size={210} color={C.white} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 720, textAlign: "center", fontFamily: FONT_HEAD, fontSize: 170, color: C.yellow, textShadow: `0 0 30px ${C.yellow}, 8px 8px 0 ${C.ink}` }}>VS</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1090, display: "flex", justifyContent: "center", rotate: "-4deg" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 120, color: C.white, background: C.red, padding: "4px 40px", borderRadius: 16, border: "6px solid #fff" }}>ROBO DE SECRETOS</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1330, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: C.ink, background: C.yellow, padding: "10px 28px", borderRadius: 999 }}>+100 ARCHIVOS · TURNOS DE NOCHE</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1620, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: C.white, opacity: 0.9 }}>
      NOTICIA IA · TE LO CUENTO EN 1 MINUTO
    </div>
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, flash: C.nv },
  { key: "contexto", firstSeg: "contexto", C: Contexto, flash: C.nvLight },
  { key: "fabricas", firstSeg: "fabricas", C: Fabricas, flash: C.nv },
  { key: "archivos", firstSeg: "archivos", C: Archivos, flash: C.yellow },
  { key: "apple", firstSeg: "apple", C: AppleResp, flash: C.red },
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
      <Sfx at={at("hook", "apple")} src="impact" volume={0.6} />
      <Sfx at={at("hook", "robo") - 2} src="impact" volume={0.45} />
      <Sfx at={at("lema", "menos")} src="ding" volume={0.4} />
      <Sfx at={at("contexto", "ahora") - 2} src="whoosh" volume={0.35} />
      <Sfx at={at("fabricas", "presiono") - 2} src="impact" volume={0.45} />
      <Sfx at={at("fabricas", "noche") - 4} src="whoosh_down" volume={0.35} />
      <Sfx at={at("archivos", "100") - 14} src="shutter" volume={0.4} />
      <Sfx at={at("apple", "niega") - 2} src="impact" volume={0.5} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.5} />
    </>
  );
};
