/**
 * HISTORIA: «Level-5 anuncia un nuevo Profesor Layton ambientado en Japón: Tsukiyomi no Kaguyahime» (Videojuegos · 1 dic 2026).
 * Anunciado en el directo de «El profesor Layton y el Nuevo Mundo a Vapor» (sale el 10 dic). Sin fecha ni plataformas.
 * Fuentes: Kotaku, Push Square, My Nintendo News, CGMagazine, Power Up Gaming.
 * Sin logos (Level-5 no está en simple-icons) ni arte oficial en hosts permitidos: todo el arte es dibujo propio (sin personajes).
 */
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Chip, MaskLine, punch } from "./components";
import { C, FONT_BODY, FONT_HEAD, popSpring, ramp, softSpring, wordF } from "./lib";
import { HookBadge, Lema, NewsBar, Poll, SceneDef, SceneProps } from "./news";

const DATE = "1 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="VIDEOJUEGOS" date={DATE} />;
const MOON = "#FFF3C4";

// ---------- cielo nocturno japonés: luna, estrellas, bambú (dibujo propio) ----------
const NightSky: React.FC<{ moonX?: number; moonY?: number; moonR?: number; bamboo?: boolean }> = ({ moonX = 760, moonY = 520, moonR = 170, bamboo = true }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #0a0820 0%, #1b1240 55%, #2a1440 100%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="moonglow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.55" stopColor={MOON} stopOpacity="0.35" />
            <stop offset="1" stopColor={MOON} stopOpacity="0" />
          </radialGradient>
        </defs>
        {Array.from({ length: 110 }, (_, i) => (
          <circle key={i} cx={random(`sx${i}`) * 1080} cy={random(`sy${i}`) * 1300} r={random(`sr${i}`) * 2 + 0.6} fill="#fff" opacity={0.25 + 0.6 * Math.abs(Math.sin(frame / 22 + i))} />
        ))}
        <circle cx={moonX} cy={moonY} r={moonR * 2} fill="url(#moonglow)" />
        <circle cx={moonX} cy={moonY} r={moonR} fill={MOON} />
        <circle cx={moonX - 40} cy={moonY - 40} r={moonR * 0.16} fill="#efe0a8" opacity={0.6} />
        <circle cx={moonX + 40} cy={moonY + 50} r={moonR * 0.1} fill="#efe0a8" opacity={0.6} />
        {/* montaña */}
        <path d="M 0 1560 L 300 1260 L 420 1330 L 560 1200 L 1080 1560 L 1080 1920 L 0 1920 Z" fill="#120b26" />
        {bamboo &&
          [40, 120, 960, 1030].map((x, i) => (
            <g key={x} transform={`rotate(${Math.sin(frame / 30 + i) * 1.5} ${x} 1920)`}>
              <rect x={x} y={600 + i * 60} width={30} height={1400} fill="#1f5a3a" />
              {Array.from({ length: 8 }, (_, k) => (
                <rect key={k} x={x - 2} y={680 + i * 60 + k * 160} width={34} height={8} fill="#164430" />
              ))}
              <path d={`M ${x + 30} ${760 + i * 60} q 60 -20 90 10 q -50 0 -90 -10 Z`} fill="#2d7a4f" />
            </g>
          ))}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- chistera (dibujo propio, genérica) ----------
const TopHat: React.FC<{ w: number }> = ({ w }) => (
  <svg viewBox="0 0 200 150" width={w} height={w * 0.75}>
    <ellipse cx="100" cy="128" rx="96" ry="18" fill="#2a1a12" />
    <rect x="45" y="20" width="110" height="108" rx="10" fill="#3a2418" />
    <rect x="45" y="96" width="110" height="18" fill={C.nv} />
    <ellipse cx="100" cy="20" rx="55" ry="10" fill="#4a3022" />
  </svg>
);

// =====================================================================
// 1. GANCHO
// =====================================================================
const Hook: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fPrim = w("primera");
  const fJapon = w("japon");
  const fLev = w("level-5");
  const z = punch(frame, fps, fJapon, 0.05);
  const hat = softSpring(frame, fps, fJapon - 4);
  return (
    <AbsoluteFill style={{ scale: String(z) }}>
      <NightSky moonY={980} moonR={190} />
      <HookBadge label="ÚLTIMA HORA" date="1 DIC 2026" />
      <div style={{ position: "absolute", left: 80, top: 230 }}>
        <MaskLine delay={-9} size={110} shadow={C.ink}>
          El profesor Layton
        </MaskLine>
        <MaskLine delay={-5} size={110} shadow={C.ink}>
          viaja a
        </MaskLine>
        <MaskLine delay={fJapon - 6} size={190} color={C.nvLight} shadow={C.ink}>
          JAPÓN
        </MaskLine>
      </div>
      <Chip text="Por primera vez" delay={fPrim - 4} color={C.yellow} textColor={C.ink} size={44} style={{ left: 560, top: 380 }} />
      <div style={{ position: "absolute", left: 640, top: 830, rotate: `${interpolate(hat, [0, 1], [-30, -8])}deg`, translate: `0 ${interpolate(hat, [0, 1], [-300, 0])}px`, opacity: hat }}>
        <TopHat w={240} />
      </div>
      <Chip text="Nuevo juego de Level-5" delay={fLev - 4} color={C.white} size={42} style={{ left: 80, top: 1150 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. EL TÍTULO
// =====================================================================
const Titulo: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("titulo", q, startMs);
  const fTsu = w("tsukiyomi");
  const fPrin = w("princesa");
  return (
    <AbsoluteFill>
      <NightSky moonY={640} moonR={260} bamboo />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 260, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 36, color: C.nvLight, letterSpacing: "0.1em", opacity: ramp(frame, 0, 6) }}>
        TÍTULO EN JAPONÉS
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 900, textAlign: "center", scale: String(popSpring(frame, fps, fTsu - 4)), opacity: frame >= fTsu - 4 ? 1 : 0 }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 120, lineHeight: 1.05, color: C.white, textShadow: `0 0 30px ${MOON}, 6px 6px 0 ${C.ink}` }}>TSUKIYOMI NO</div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 150, lineHeight: 1.05, color: C.nvLight, textShadow: `6px 6px 0 ${C.ink}` }}>KAGUYAHIME</div>
      </div>
      <Chip text="≈ La princesa Kaguya de la luna" delay={fPrin - 6} color={C.yellow} textColor={C.ink} size={42} style={{ left: 170, top: 1170 }} />
    </AbsoluteFill>
  );
};

// ---------- pieza de puzle (dibujo propio) ----------
const Piece: React.FC<{ color: string; motif: string }> = ({ color, motif }) => (
  <svg viewBox="0 0 200 200" width={230} height={230}>
    <path d="M 20 40 L 80 40 Q 80 10 100 10 Q 120 10 120 40 L 180 40 L 180 90 Q 210 90 210 110 Q 210 130 180 130 L 180 190 L 20 190 Z" fill={color} stroke="#fff" strokeWidth="5" />
    {motif === "torii" && (
      <g fill="#b3242c">
        <rect x="55" y="80" width="90" height="12" rx="4" />
        <rect x="62" y="100" width="76" height="8" />
        <rect x="70" y="92" width="10" height="80" />
        <rect x="120" y="92" width="10" height="80" />
      </g>
    )}
    {motif === "abanico" && <path d="M 100 170 L 45 95 A 70 70 0 0 1 155 95 Z" fill="#b3242c" stroke="#fff" strokeWidth="3" />}
    {motif === "ola" && <path d="M 40 150 Q 70 80 110 110 Q 90 120 100 135 Q 130 100 160 150 Z" fill="#1c4d8c" />}
    {motif === "luna" && <circle cx="100" cy="115" r="42" fill={MOON} />}
  </svg>
);

// =====================================================================
// 4. PUZLES CON CULTURA JAPONESA
// =====================================================================
const Puzles: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("puzles", q, startMs);
  const fHino = w("akihiro");
  const fPuz = w("puzles");
  const fCult = w("cultura");
  const pieces = [
    { m: "torii", c: "#f3e3c3" },
    { m: "abanico", c: "#f6d1dc" },
    { m: "ola", c: "#d6e6f5" },
    { m: "luna", c: "#2b2250" },
  ];
  return (
    <AbsoluteFill>
      <NightSky moonX={900} moonY={1215} moonR={70} bamboo={false} />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 80, top: 240, opacity: ramp(frame, fHino - 4, 6) }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: C.nvLight, letterSpacing: "0.06em" }}>AKIHIRO HINO · JEFE DE LEVEL-5</div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 100, color: C.white, lineHeight: 1.05, marginTop: 8 }}>PROMETE...</div>
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 480, display: "grid", gridTemplateColumns: "1fr 1fr", justifyItems: "center", rowGap: 20 }}>
        {pieces.map((p, i) => {
          const at = Math.min(fPuz - 4, fHino + 12) + i * 8;
          const sp = popSpring(frame, fps, at);
          return (
            <div key={p.m} style={{ scale: String(interpolate(sp, [0, 1], [0.3, 1])), rotate: `${interpolate(sp, [0, 1], [30 - i * 15, 0])}deg`, opacity: frame >= at ? 1 : 0 }}>
              <Piece color={p.c} motif={p.m} />
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, fCult - 4)), opacity: frame >= fCult - 4 ? 1 : 0 }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 76, color: C.ink, background: C.yellow, padding: "4px 30px", borderRadius: 16, rotate: "-3deg" }}>PUZLES CON CULTURA JAPONESA</div>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. TRILOGÍA · sin fecha ni plataformas
// =====================================================================
const Trilogia: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("trilogia", q, startMs);
  const fTri = w("trilogia");
  const f10 = w("10");
  const fFecha = w("fecha");
  const cards = [
    { t: "NUEVO MUNDO A VAPOR", s: "10 DIC 2026", c: C.nv, at: f10 - 4 },
    { t: "PRINCESA KAGUYA", s: "SIN FECHA", c: C.yellow, at: fTri },
    { t: "???", s: "", c: "#6a5f8a", at: fTri + 6 },
  ];
  return (
    <AbsoluteFill>
      <NightSky moonX={900} moonY={1215} moonR={70} bamboo={false} />
      <Bar active={3} />
      <div style={{ position: "absolute", left: 80, top: 240 }}>
        <MaskLine delay={0} size={100} shadow={C.ink}>
          Nueva trilogía
        </MaskLine>
      </div>
      {cards.map((c, i) => (
        <div
          key={c.t}
          style={{
            position: "absolute",
            left: 80,
            right: 80,
            top: 420 + i * 200,
            height: 170,
            borderRadius: 24,
            background: "rgba(10,8,30,0.9)",
            border: `5px solid ${c.c}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 36px",
            scale: String(popSpring(frame, fps, c.at)),
            opacity: frame >= c.at ? 1 : 0,
          }}
        >
          <div style={{ fontFamily: FONT_HEAD, fontSize: 70, color: C.white }}>{c.t}</div>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: c.c }}>{c.s}</div>
        </div>
      ))}
      <Chip text="Sin fecha ni plataformas" delay={fFecha - 4} color={C.red} textColor={C.white} size={46} style={{ left: 220, top: 1060 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE
// =====================================================================
const Cierre: React.FC<SceneProps> = (p) => (
  <Poll {...p} segId="cierre" line1="¿Lo" line2="jugarías?" size1={170} size2={170} footer="Fuentes: Kotaku · Push Square · My Nintendo News · CGMagazine" bar={<Bar active={4} />} />
);

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill>
    <NightSky moonY={1080} moonR={240} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 44, color: C.white, background: C.red, padding: "10px 26px", borderRadius: 10, letterSpacing: "0.08em" }}>
        ● ÚLTIMA HORA
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 130, lineHeight: 1.05, color: C.white, marginTop: 26, textShadow: `8px 8px 0 ${C.ink}` }}>PROFESOR LAYTON</div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 250, lineHeight: 1.0, color: C.nvLight, textShadow: `0 0 50px ${C.nv}, 10px 10px 0 ${C.ink}` }}>EN JAPÓN</div>
      <div style={{ display: "inline-block", marginTop: 20, fontFamily: FONT_HEAD, fontSize: 90, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 30px", borderRadius: 16, rotate: "-3deg" }}>NUEVO JUEGO</div>
    </div>
    <div style={{ position: "absolute", left: 120, top: 1000, rotate: "-10deg" }}>
      <TopHat w={300} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1440, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 42, color: C.white, background: "rgba(10,8,30,0.85)", padding: "10px 26px", borderRadius: 999, border: `3px solid ${MOON}` }}>LA PRINCESA KAGUYA DE LA LUNA</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1620, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: C.white, opacity: 0.9 }}>
      VIDEOJUEGOS · TE LO CUENTO EN 1 MINUTO
    </div>
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, flash: C.nv },
  { key: "titulo", firstSeg: "titulo", C: Titulo, flash: MOON },
  { key: "puzles", firstSeg: "puzles", C: Puzles, flash: C.nv },
  { key: "trilogia", firstSeg: "trilogia", C: Trilogia, flash: C.nvLight },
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
      <Sfx at={at("hook", "japon") - 4} src="impact" volume={0.5} />
      <Sfx at={at("lema", "menos")} src="ding" volume={0.4} />
      <Sfx at={at("titulo", "tsukiyomi") - 4} src="riser" volume={0.3} />
      <Sfx at={at("puzles", "puzles") - 4} src="pop" volume={0.35} />
      <Sfx at={at("puzles", "puzles") + 6} src="pop" volume={0.35} />
      <Sfx at={at("puzles", "puzles") + 16} src="pop" volume={0.35} />
      <Sfx at={at("trilogia", "10") - 4} src="ding" volume={0.4} />
      <Sfx at={at("trilogia", "fecha") - 4} src="impact" volume={0.4} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.5} />
    </>
  );
};
