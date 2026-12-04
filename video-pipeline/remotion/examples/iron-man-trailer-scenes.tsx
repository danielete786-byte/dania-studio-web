/**
 * HISTORIA: «Marvel's Iron Man (EA/Motive) estrena su primer tráiler: llega en 2027» (Videojuegos · 3 dic 2026).
 * Aventura para un jugador en tercera persona (Unreal Engine 5), vuelo, mundo abierto, combate aire/tierra.
 * PS5, Xbox Series X|S y PC. «Marvel's Iron Man Direct» el 20 ene 2027 (YouTube y Disney+).
 * Fuentes: The Hollywood Reporter, KitGuru, GamingBible, Notebookcheck.
 * Sin arte oficial (ea.com no está permitido en el entorno): HUD y cielo de dibujo propio, sin personaje.
 */
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Chip, MaskLine, punch, useShake } from "./components";
import { C, FONT_BODY, FONT_HEAD, popSpring, ramp, softSpring, wordF } from "./lib";
import { BrandLogo, HookBadge, Lema, NewsBar, Poll, SceneDef, SceneProps } from "./news";

const DATE = "3 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="VIDEOJUEGOS" date={DATE} />;
const GOLD = "#FFC24A";
const RED = "#C8102E";

// ---------- cielo al atardecer con estelas de vuelo y HUD (dibujo propio) ----------
const SkyHUD: React.FC<{ hud?: number; trails?: number }> = ({ hud = 1, trails = 3 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #1a0710 0%, #5a1222 40%, #c4532a 75%, #f2a541 100%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {Array.from({ length: 8 }, (_, i) => {
          const y = 300 + random(`cy${i}`) * 1200;
          const x = ((random(`cx${i}`) * 1400 - frame * (1 + random(`cs${i}`) * 2)) % 1400) + 1400;
          return <ellipse key={i} cx={(x % 1400) - 160} cy={y} rx={180 + random(`cr${i}`) * 160} ry={30 + random(`ch${i}`) * 26} fill="#fff" opacity={0.07} />;
        })}
        {Array.from({ length: trails }, (_, i) => {
          const t = ((frame * 14 + i * 500) % 2600) - 600;
          const y0 = 1500 - i * 260;
          return (
            <g key={i}>
              <path d={`M ${t - 700} ${y0 + 300} Q ${t - 300} ${y0 + 60} ${t} ${y0 - 120}`} fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={6} strokeLinecap="round" />
              <circle cx={t} cy={y0 - 120} r={12} fill={GOLD} />
              <circle cx={t} cy={y0 - 120} r={30} fill={GOLD} opacity={0.3} />
            </g>
          );
        })}
        {/* HUD */}
        <g opacity={hud} stroke="#7ff3ff" fill="none" strokeWidth={3}>
          <path d="M 60 200 L 60 140 L 120 140 M 960 140 L 1020 140 L 1020 200 M 60 1720 L 60 1780 L 120 1780 M 960 1780 L 1020 1780 L 1020 1720" strokeOpacity={0.6} />
          <circle cx={540} cy={960} r={150 + Math.sin(frame / 10) * 6} strokeOpacity={0.35} />
          <circle cx={540} cy={960} r={8} fill="#7ff3ff" fillOpacity={0.5} />
          {Array.from({ length: 12 }, (_, k) => {
            const a = (k / 12) * Math.PI * 2 + frame / 60;
            return <line key={k} x1={540 + Math.cos(a) * 170} y1={960 + Math.sin(a) * 170} x2={540 + Math.cos(a) * 190} y2={960 + Math.sin(a) * 190} strokeOpacity={0.5} />;
          })}
          {Array.from({ length: 9 }, (_, k) => {
            const y = 700 + k * 60 - ((frame * 2) % 60);
            return <line key={k} x1={70} y1={y} x2={k % 3 ? 90 : 110} y2={y} strokeOpacity={0.5} />;
          })}
        </g>
        <text x={120} y={690} fontFamily="Montserrat" fontWeight="900" fontSize="24" fill="#7ff3ff" opacity={0.7 * hud}>
          ALT {Math.round(2400 + frame * 7)} m
        </text>
        <text x={830} y={690} fontFamily="Montserrat" fontWeight="900" fontSize="24" fill="#7ff3ff" opacity={0.7 * hud}>
          VEL {Math.round(880 + Math.sin(frame / 8) * 40)}
        </text>
      </svg>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,4,8,0.65) 0%, rgba(10,4,8,0.15) 35%, rgba(10,4,8,0.15) 60%, rgba(10,4,8,0.7) 100%)" }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 1. GANCHO
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fVuela = w("vuela");
  const fEa = w("electronic");
  const fTrailer = w("trailer");
  const sh = useShake(fVuela, 10, 14);
  const z = punch(frame, fps, fVuela, 0.06);
  return (
    <AbsoluteFill style={{ scale: String(z), translate: `${sh.x}px ${sh.y}px` }}>
      <SkyHUD />
      <HookBadge label="ÚLTIMA HORA" date="3 DIC 2026" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 260, textAlign: "center" }}>
        <MaskLine delay={-9} size={230} color={GOLD} shadow={RED}>
          IRON MAN
        </MaskLine>
        <MaskLine delay={fVuela - 8} size={120} shadow={C.ink}>
          por fin vuela
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1080, display: "flex", justifyContent: "center", alignItems: "center", gap: 24, scale: String(popSpring(frame, fps, fEa - 4)), opacity: frame >= fEa - 4 ? 1 : 0 }}>
        <BrandLogo slug="ea" size={120} color={C.white} />
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 44, color: C.white }}>× MARVEL</div>
      </div>
      <Chip text="Primer tráiler oficial" delay={fTrailer - 4} color={C.nv} textColor={C.white} size={44} style={{ left: 300, top: 1200 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. QUÉ ES
// =====================================================================
const Que: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("que", q, startMs);
  const tags = [
    { t: "UN JUGADOR", at: w("jugador"), x: 80, y: 330 },
    { t: "MUNDO ABIERTO", at: w("mundo"), x: 480, y: 470 },
    { t: "VUELO", at: w("vuelo"), x: 120, y: 640 },
    { t: "COMBATE AIRE Y TIERRA", at: w("combates"), x: 230, y: 1130 },
  ];
  return (
    <AbsoluteFill>
      <SkyHUD trails={4} />
      <Bar active={1} />
      {tags.map((t) => (
        <div
          key={t.t}
          style={{
            position: "absolute",
            left: t.x,
            top: t.y,
            padding: "14px 30px",
            border: "4px solid #7ff3ff",
            background: "rgba(6,20,30,0.75)",
            borderRadius: 10,
            fontFamily: FONT_HEAD,
            fontSize: 72,
            color: C.white,
            scale: String(popSpring(frame, fps, t.at - 4)),
            opacity: frame >= t.at - 4 ? 1 : 0,
            boxShadow: "0 0 30px rgba(127,243,255,0.35)",
          }}
        >
          <span style={{ color: "#7ff3ff", fontSize: 40, marginRight: 14 }}>▸</span>
          {t.t}
        </div>
      ))}
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. CUÁNDO: 2027 · plataformas
// =====================================================================
const Cuando: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cuando", q, startMs);
  const f27 = w("2027");
  const plats = [
    { at: w("playstation"), node: <BrandLogo slug="playstation" size={110} color={C.white} />, name: "PS5" },
    { at: w("xbox"), node: <div style={{ fontFamily: FONT_HEAD, fontSize: 70, color: C.white, lineHeight: 1 }}>XBOX</div>, name: "SERIES X|S" },
    { at: w("pc"), node: <div style={{ fontFamily: FONT_HEAD, fontSize: 90, color: C.white, lineHeight: 1 }}>PC</div>, name: "" },
  ];
  return (
    <AbsoluteFill>
      <SkyHUD hud={0.4} />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 260, textAlign: "center", scale: String(popSpring(frame, fps, f27 - 4)), opacity: frame >= f27 - 4 ? 1 : 0 }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 44, color: C.white }}>LLEGARÁ EN</div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 300, lineHeight: 1, color: GOLD, textShadow: `10px 10px 0 ${RED}` }}>2027</div>
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 760, display: "flex", justifyContent: "space-between" }}>
        {plats.map((p, i) => (
          <div key={i} style={{ width: 280, height: 220, borderRadius: 24, background: "rgba(10,4,8,0.75)", border: "4px solid rgba(255,255,255,0.4)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, scale: String(popSpring(frame, fps, p.at - 3)), opacity: frame >= p.at - 3 ? 1 : 0 }}>
            {p.node}
            {p.name ? <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 28, color: GOLD }}>{p.name}</div> : null}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. DIRECTO: 20 de enero
// =====================================================================
const Direct: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("direct", q, startMs);
  const f20 = w("20");
  const items = [
    { t: "COMBATE", at: w("combate") },
    { t: "VUELO", at: w("vuelo") },
    { t: "ARMADURAS", at: w("armaduras") },
  ];
  const cal = softSpring(frame, fps, f20 - 6);
  return (
    <AbsoluteFill>
      <SkyHUD hud={0.3} trails={2} />
      <Bar active={3} />
      <div style={{ position: "absolute", left: 80, top: 260, width: 340, height: 340, borderRadius: 34, overflow: "hidden", background: C.white, scale: String(cal), opacity: cal, rotate: "-4deg", boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>
        <div style={{ height: 95, background: RED, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: 60, color: C.white }}>ENERO</div>
        <div style={{ height: 245, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: 190, color: C.ink, lineHeight: 1 }}>20</div>
      </div>
      <div style={{ position: "absolute", left: 470, top: 300, width: 540, opacity: ramp(frame, f20 - 2, 6) }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 36, color: GOLD, letterSpacing: "0.06em" }}>DIRECTO</div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 84, color: C.white, lineHeight: 1.02 }}>MARVEL'S IRON MAN DIRECT</div>
      </div>
      {items.map((it, i) => (
        <div
          key={it.t}
          style={{
            position: "absolute",
            left: 80,
            right: 80,
            top: 700 + i * 150,
            height: 120,
            borderRadius: 18,
            background: "rgba(6,20,30,0.78)",
            border: "4px solid #7ff3ff",
            display: "flex",
            alignItems: "center",
            padding: "0 30px",
            fontFamily: FONT_HEAD,
            fontSize: 72,
            color: C.white,
            scale: String(popSpring(frame, fps, it.at - 4)),
            opacity: frame >= it.at - 4 ? 1 : 0,
          }}
        >
          <span style={{ color: "#7ff3ff", marginRight: 18 }}>▸</span>
          {it.t}
        </div>
      ))}
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE
// =====================================================================
const Cierre: React.FC<SceneProps> = (p) => (
  <Poll {...p} segId="cierre" line1="¿Lo" line2="jugarás?" size1={170} size2={170} footer="Fuentes: Hollywood Reporter · KitGuru · GamingBible · Notebookcheck" bar={<Bar active={4} />} />
);

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill>
    <SkyHUD />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 44, color: C.white, background: C.red, padding: "10px 26px", borderRadius: 10, letterSpacing: "0.08em" }}>
        ● ÚLTIMA HORA
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 250, lineHeight: 1.0, color: GOLD, marginTop: 20, textShadow: `10px 10px 0 ${RED}, 0 0 50px #000` }}>IRON MAN</div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 130, lineHeight: 1.05, color: C.white, textShadow: `8px 8px 0 ${C.ink}` }}>PRIMER TRÁILER</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1130, display: "flex", justifyContent: "center", alignItems: "center", gap: 30 }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 150, color: C.ink, background: GOLD, padding: "0 36px", borderRadius: 20, rotate: "-3deg" }}>2027</div>
      <BrandLogo slug="ea" size={140} color={C.white} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1420, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 42, color: C.white, background: "rgba(10,4,8,0.8)", padding: "10px 26px", borderRadius: 999, border: "3px solid #7ff3ff" }}>PS5 · XBOX SERIES · PC</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1620, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: C.white, opacity: 0.9 }}>
      VIDEOJUEGOS · TE LO CUENTO EN 1 MINUTO
    </div>
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, flash: C.nv },
  { key: "que", firstSeg: "que", C: Que, flash: GOLD },
  { key: "cuando", firstSeg: "cuando", C: Cuando, flash: C.nv },
  { key: "direct", firstSeg: "direct", C: Direct, flash: GOLD },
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
      <Sfx at={at("hook", "vuela")} src="impact" volume={0.55} />
      <Sfx at={at("hook", "electronic") - 4} src="pop" volume={0.4} />
      <Sfx at={at("lema", "menos")} src="ding" volume={0.4} />
      <Sfx at={at("que", "jugador") - 4} src="pop" volume={0.35} />
      <Sfx at={at("que", "mundo") - 4} src="pop" volume={0.35} />
      <Sfx at={at("que", "vuelo") - 4} src="whoosh" volume={0.4} />
      <Sfx at={at("que", "combates") - 4} src="impact" volume={0.45} />
      <Sfx at={at("cuando", "2027") - 4} src="impact" volume={0.5} />
      <Sfx at={at("direct", "20") - 6} src="pop" volume={0.4} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.5} />
    </>
  );
};
