/**
 * HISTORIA: «Monster Hunter Wilds sale hoy en Nintendo Switch 2, con juego cruzado y juego local» (Videojuegos · 4 dic 2026).
 * Fecha oficial de Capcom (nota a inversores de sept. 2026): 4 dic 2026; primer título de la saga con juego cruzado;
 * parte de la estrategia multiplataforma de Capcom, que también lleva 3 remakes de Resident Evil a Switch 2.
 * Fuentes: Capcom (IR), Nintendo Life, VGC.
 * Sin logos (Capcom y Nintendo no están en simple-icons; PlayStation sí) ni arte oficial (hosts de Capcom no permitidos):
 * todo el arte es dibujo propio, sin monstruos ni personajes del juego.
 */
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Chip, MaskLine, punch, useShake } from "./components";
import { C, clamp, FONT_BODY, FONT_HEAD, popSpring, ramp, softSpring, wordF } from "./lib";
import { BrandLogo, HookBadge, Lema, NewsBar, Poll, SceneDef, SceneProps } from "./news";

const DATE = "4 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="VIDEOJUEGOS" date={DATE} />;
const AMBER = "#FFB547";

// ---------- paisaje salvaje al atardecer (dibujo propio) ----------
const Wilds: React.FC<{ dark?: number }> = ({ dark = 0.35 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #2a1028 0%, #7a2e2a 38%, #d0702e 62%, #f2b14a 78%, #3b1d12 100%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <circle cx={760} cy={1060} r={200} fill="#ffd27a" opacity={0.55} />
        <path d="M 0 1250 Q 270 1120 540 1220 T 1080 1180 L 1080 1920 L 0 1920 Z" fill="#5a2a1a" />
        <path d="M 0 1360 Q 300 1260 620 1340 T 1080 1310 L 1080 1920 L 0 1920 Z" fill="#3b1a10" />
        {Array.from({ length: 30 }, (_, i) => {
          const x = random(`gx${i}`) * 1080;
          const h = 40 + random(`gh${i}`) * 70;
          const sway = Math.sin(frame / 14 + i) * 10;
          return <path key={i} d={`M ${x} 1400 Q ${x + sway} ${1400 - h / 2} ${x + sway * 1.6} ${1400 - h}`} stroke="#2a120a" strokeWidth={5} fill="none" />;
        })}
        {Array.from({ length: 40 }, (_, i) => {
          const x = ((random(`dx${i}`) * 1200 + frame * (2 + random(`ds${i}`) * 3)) % 1200) - 60;
          const y = 300 + random(`dy${i}`) * 1200;
          return <circle key={i} cx={x} cy={y} r={1.5 + random(`dr${i}`) * 3} fill="#ffe2a8" opacity={0.35} />;
        })}
      </svg>
      <AbsoluteFill style={{ background: `rgba(10,4,8,${dark})` }} />
    </AbsoluteFill>
  );
};

// ---------- zarpazo (dibujo propio) ----------
const Claws: React.FC<{ w: number; t: number }> = ({ w, t }) => (
  <svg viewBox="0 0 300 300" width={w} height={w} style={{ rotate: "-28deg" }}>
    {[0, 1, 2].map((k) => (
      <path
        key={k}
        d={`M ${60 + k * 60} 30 Q ${110 + k * 60} 150 ${90 + k * 60} 270`}
        fill="none"
        stroke={C.nv}
        strokeWidth={22 - k * 2}
        strokeLinecap="round"
        strokeDasharray="300"
        strokeDashoffset={300 * (1 - interpolate(t, [k * 0.15, 0.55 + k * 0.15], [0, 1], clamp))}
      />
    ))}
  </svg>
);

// ---------- consola portátil genérica (dibujo propio) ----------
const Handheld: React.FC<{ w: number; screen?: React.ReactNode }> = ({ w, screen }) => (
  <div style={{ position: "relative", width: w, height: w * 0.45 }}>
    <svg viewBox="0 0 400 180" width={w} height={w * 0.45} style={{ position: "absolute" }}>
      <rect x="0" y="0" width="70" height="180" rx="34" fill="#2c2c34" />
      <rect x="330" y="0" width="70" height="180" rx="34" fill="#2c2c34" />
      <rect x="62" y="0" width="276" height="180" rx="10" fill="#15151b" />
      <rect x="76" y="14" width="248" height="152" rx="6" fill="#0b0b10" />
      <circle cx="35" cy="60" r="14" fill="#55555f" />
      <circle cx="365" cy="110" r="14" fill="#55555f" />
      {[0, 1, 2, 3].map((k) => (
        <circle key={k} cx={365 + [0, 14, 0, -14][k]} cy={44 + [0, 14, 28, 14][k]} r="6" fill="#77778a" />
      ))}
    </svg>
    <div style={{ position: "absolute", left: w * 0.19, top: w * 0.035, width: w * 0.62, height: w * 0.38, overflow: "hidden", borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center" }}>{screen}</div>
  </div>
);

// =====================================================================
// 1. GANCHO
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fSw = w("switch");
  const fHoy = w("hoy");
  const sh = useShake(fHoy, 10, 14);
  const z = punch(frame, fps, fHoy, 0.06);
  return (
    <AbsoluteFill style={{ scale: String(z), translate: `${sh.x}px ${sh.y}px` }}>
      <Wilds />
      <HookBadge label="ÚLTIMA HORA" date="4 DIC 2026" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center" }}>
        <MaskLine delay={-9} size={140} color={AMBER} shadow={C.ink}>
          MONSTER HUNTER
        </MaskLine>
        <MaskLine delay={-5} size={190} shadow={C.ink}>
          WILDS
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 540 - 300, top: 700, scale: String(softSpring(frame, fps, fSw - 6)), opacity: frame >= fSw - 6 ? 1 : 0 }}>
        <Handheld w={600} screen={<Claws w={200} t={ramp(frame, fSw, 20)} />} />
        <div style={{ textAlign: "center", fontFamily: FONT_HEAD, fontSize: 90, color: C.white, marginTop: 10, textShadow: `6px 6px 0 ${C.ink}` }}>EN SWITCH 2</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1140, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, fHoy - 2)), opacity: frame >= fHoy - 2 ? 1 : 0 }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 90, color: C.ink, background: C.yellow, padding: "0 40px", borderRadius: 16, rotate: "-4deg" }}>¡SALE HOY!</div>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. JUEGO CRUZADO
// =====================================================================
const Cross: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cross", q, startMs);
  const fCru = w("cruzado");
  const nodes = [
    { at: w("playstation"), x: 140, y: 980, node: <BrandLogo slug="playstation" size={110} color={C.white} />, label: "PS5" },
    { at: w("xbox"), x: 540, y: 1060, node: <div style={{ fontFamily: FONT_HEAD, fontSize: 70, color: C.white }}>XBOX</div>, label: "SERIES" },
    { at: w("pc"), x: 940, y: 980, node: <div style={{ fontFamily: FONT_HEAD, fontSize: 90, color: C.white }}>PC</div>, label: "" },
  ];
  return (
    <AbsoluteFill>
      <Wilds dark={0.55} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 240, textAlign: "center", scale: String(popSpring(frame, fps, fCru - 6)), opacity: frame >= fCru - 6 ? 1 : 0 }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 140, color: C.white, lineHeight: 1, textShadow: `8px 8px 0 ${C.ink}` }}>JUEGO CRUZADO</div>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 36, color: AMBER, marginTop: 10 }}>EL PRIMERO DE LA SAGA</div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {nodes.map((n, i) => {
          const t = ramp(frame, n.at - 6, 10);
          return <line key={i} x1={540} y1={700} x2={540 + (n.x - 540) * t} y2={700 + (n.y - 700) * t} stroke={C.nvLight} strokeWidth={8} strokeDasharray="20 14" strokeDashoffset={-frame * 2} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 540 - 180, top: 600, scale: String(softSpring(frame, fps, 0)) }}>
        <Handheld w={360} screen={<div style={{ fontFamily: FONT_HEAD, fontSize: 40, color: C.white }}>SWITCH 2</div>} />
      </div>
      {nodes.map((n, i) => (
        <div key={i} style={{ position: "absolute", left: n.x - 120, top: n.y - 90, width: 240, height: 180, borderRadius: 24, background: "rgba(10,4,8,0.85)", border: `4px solid ${C.nv}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, scale: String(popSpring(frame, fps, n.at - 3)), opacity: frame >= n.at - 3 ? 1 : 0 }}>
          {n.node}
          {n.label ? <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 26, color: AMBER }}>{n.label}</div> : null}
        </div>
      ))}
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. JUEGO LOCAL
// =====================================================================
const Local: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("local", q, startMs);
  const fLoc = w("local");
  return (
    <AbsoluteFill>
      <Wilds dark={0.5} />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 260, textAlign: "center" }}>
        <MaskLine delay={0} size={120} shadow={C.ink}>
          Y en local
        </MaskLine>
      </div>
      {[0, 1].map((k) => (
        <div key={k} style={{ position: "absolute", left: k ? 600 : 60, top: 640, rotate: `${k ? 6 : -6}deg`, scale: String(popSpring(frame, fps, k * 6)) }}>
          <Handheld w={420} screen={<Claws w={140} t={ramp(frame, 10 + k * 8, 20)} />} />
        </div>
      ))}
      <svg width={1080} height={400} style={{ position: "absolute", left: 0, top: 640, opacity: ramp(frame, fLoc - 6, 6) }}>
        {[0, 1, 2].map((k) => {
          const r = 30 + ((frame * 2 + k * 30) % 90);
          return <path key={k} d={`M ${540 - r * 0.7} ${100 - r * 0.7} A ${r} ${r} 0 0 1 ${540 + r * 0.7} ${100 - r * 0.7}`} fill="none" stroke={C.yellow} strokeWidth={8} opacity={1 - r / 120} />;
        })}
      </svg>
      <Chip text="Con otras consolas cerca" delay={fLoc + 2} color={C.yellow} textColor={C.ink} size={46} style={{ left: 260, top: 1020 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. EL PLAN DE CAPCOM
// =====================================================================
const Capcom: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("capcom", q, startMs);
  const fCap = w("capcom");
  const fRe = w("resident");
  return (
    <AbsoluteFill>
      <Wilds dark={0.65} />
      <Bar active={3} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", scale: String(popSpring(frame, fps, fCap - 4)), opacity: frame >= fCap - 4 ? 1 : 0 }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 130, color: C.white, lineHeight: 1, textShadow: `8px 8px 0 ${C.ink}` }}>EL PLAN DE CAPCOM</div>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: AMBER, marginTop: 16 }}>MÁS JUEGOS PARA SWITCH 2</div>
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 620, display: "flex", justifyContent: "space-between" }}>
        {[0, 1, 2].map((k) => (
          <div key={k} style={{ width: 280, height: 380, borderRadius: 22, background: "linear-gradient(180deg, #2a0a0a, #0b0b0b)", border: "4px solid #8a1010", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, scale: String(popSpring(frame, fps, fRe - 4 + k * 5)), opacity: frame >= fRe - 4 + k * 5 ? 1 : 0, rotate: `${(k - 1) * 4}deg` }}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 56, color: C.white, lineHeight: 1.05, textAlign: "center" }}>RESIDENT<br />EVIL</div>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, color: AMBER }}>REMAKE</div>
          </div>
        ))}
      </div>
      <Chip text="3 remakes de Resident Evil" delay={fRe + 8} color={C.white} size={44} style={{ left: 220, top: 1060 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE
// =====================================================================
const Cierre: React.FC<SceneProps> = (p) => (
  <Poll {...p} segId="cierre" line1="¿Lo jugarás" line2="en Switch 2?" size1={150} size2={150} footer="Fuentes: Capcom · Nintendo Life · VGC" bar={<Bar active={4} />} />
);

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill>
    <Wilds dark={0.3} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 44, color: C.white, background: C.red, padding: "10px 26px", borderRadius: 10, letterSpacing: "0.08em" }}>
        ● ÚLTIMA HORA
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 140, lineHeight: 1.0, color: AMBER, marginTop: 20, textShadow: `8px 8px 0 ${C.ink}` }}>MONSTER HUNTER</div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 220, lineHeight: 1.0, color: C.white, textShadow: `10px 10px 0 ${C.ink}` }}>WILDS</div>
    </div>
    <div style={{ position: "absolute", left: 540 - 300, top: 760 }}>
      <Handheld w={600} screen={<Claws w={200} t={1} />} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center", rotate: "-4deg" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 130, color: C.ink, background: C.yellow, padding: "0 40px", borderRadius: 18 }}>YA EN SWITCH 2</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1330, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: C.white, background: C.nv, padding: "10px 28px", borderRadius: 999 }}>CON JUEGO CRUZADO</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1620, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: C.white, opacity: 0.9 }}>
      VIDEOJUEGOS · TE LO CUENTO EN 1 MINUTO
    </div>
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, flash: C.nv },
  { key: "cross", firstSeg: "cross", C: Cross, flash: AMBER },
  { key: "local", firstSeg: "local", C: Local, flash: C.nv },
  { key: "capcom", firstSeg: "capcom", C: Capcom, flash: C.red },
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
      <Sfx at={0} src="whoosh" volume={0.5} />
      <Sfx at={at("hook", "switch")} src="whoosh" volume={0.4} />
      <Sfx at={at("hook", "hoy") - 2} src="impact" volume={0.55} />
      <Sfx at={at("lema", "menos")} src="ding" volume={0.4} />
      <Sfx at={at("cross", "cruzado") - 6} src="impact" volume={0.45} />
      <Sfx at={at("cross", "playstation") - 3} src="pop" volume={0.35} />
      <Sfx at={at("cross", "xbox") - 3} src="pop" volume={0.35} />
      <Sfx at={at("cross", "pc") - 3} src="pop" volume={0.35} />
      <Sfx at={at("local", "local") - 6} src="ding" volume={0.35} />
      <Sfx at={at("capcom", "capcom") - 4} src="impact" volume={0.45} />
      <Sfx at={at("capcom", "resident") - 4} src="pop" volume={0.4} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.5} />
    </>
  );
};
