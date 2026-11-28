/**
 * HISTORIA: «GTA 6 funciona en Xbox One gracias a la nube: Digital Foundry lo prueba» (Videojuegos · 28 nov 2026).
 * Fondos: arte oficial de rockstargames.com. Efectos GTA: public/fx/v4-*.webm (gta-fx).
 * Fuentes: Xbox Wire (disponible desde el 19 nov), Digital Foundry vía Pure Xbox, VGTimes, GameGPU, 3DJuegos.
 */
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Bg, Chip, MaskLine, Stamp, punch } from "./components";
import { C, clamp, FONT_BODY, FONT_HEAD, popSpring, ramp, softSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, Lema, NewsBar, Poll, SceneDef, SceneProps, TechBackdrop } from "./news";

const DATE = "28 NOV";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="VIDEOJUEGOS" date={DATE} />;
const FX_Y = { confirmado: -150, ms: -90 };

// ---------- consola + nube (dibujo propio, sin logos) ----------
const CloudConsole: React.FC<{ w: number; beam: number }> = ({ w, beam }) => {
  const frame = useCurrentFrame();
  return (
    <svg viewBox="0 0 500 460" width={w} height={(w * 460) / 500}>
      {/* nube */}
      <g transform={`translate(0 ${Math.sin(frame / 14) * 6})`}>
        <path d="M 150 150 A 60 60 0 0 1 230 80 A 80 80 0 0 1 370 100 A 55 55 0 0 1 380 210 L 150 210 A 30 30 0 0 1 150 150 Z" fill="#eaf2ff" />
        <path d="M 150 150 A 60 60 0 0 1 230 80 A 80 80 0 0 1 370 100 A 55 55 0 0 1 380 210 L 150 210 A 30 30 0 0 1 150 150 Z" fill="none" stroke={C.nvLight} strokeWidth="6" />
      </g>
      {/* señal */}
      {[0, 1, 2].map((k) => {
        const y = 230 + ((frame * 3 + k * 30) % 90);
        return <rect key={k} x={255} y={y} width={10} height={26} rx={5} fill={C.nv} opacity={beam * (1 - (y - 230) / 110)} />;
      })}
      {/* consola genérica */}
      <rect x="90" y="330" width="320" height="100" rx="16" fill="#111214" stroke="#3b3d42" strokeWidth="5" />
      <rect x="110" y="350" width="170" height="8" rx="4" fill="#2a2c31" />
      <circle cx="370" cy="380" r="12" fill={beam > 0.5 ? C.nvLight : "#555"} />
      <text x="250" y="415" textAnchor="middle" fontFamily="Montserrat" fontWeight="900" fontSize="22" fill="#8b8f98" letterSpacing="4">
        2013
      </text>
    </svg>
  );
};

// =====================================================================
// 1. GANCHO
// =====================================================================
const Hook: React.FC<SceneProps> = ({ dur, startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const f13 = w("13");
  const fNube = w("nube");
  const z = punch(frame, fps, fNube, 0.05);
  return (
    <AbsoluteFill style={{ scale: String(z) }}>
      <Bg src="img/keyart.jpg" dur={dur} dim={0.5} from={1.1} to={1.25} y={[0, -40]} />
      <HookBadge label="ÚLTIMA HORA" date="28 NOV 2026" />
      <div style={{ position: "absolute", left: 80, top: 230 }}>
        <MaskLine delay={-9} size={200} color={C.nvLight} shadow={C.ink}>
          GTA 6
        </MaskLine>
        <MaskLine delay={-5} size={110} shadow={C.ink}>
          en una Xbox One
        </MaskLine>
        <MaskLine delay={f13 - 6} size={110} shadow={C.ink}>
          de hace <span style={{ color: C.yellow }}>13 años</span>
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 540 - 230, top: 760, scale: String(softSpring(frame, fps, f13 - 2)), opacity: frame >= f13 - 2 ? 1 : 0 }}>
        <CloudConsole w={460} beam={ramp(frame, fNube - 6, 8)} />
      </div>
      <Chip text="☁ Gracias a la nube" delay={fNube - 4} color={C.nv} textColor={C.white} size={46} style={{ left: 290, top: 1180 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. CÓMO: Xbox Cloud Gaming con la versión de Series S
// =====================================================================
const Como: React.FC<SceneProps> = ({ dur, startMs }) => {
  const w = (q: string) => wordF("como", q, startMs);
  const fSer = w("series");
  const fDf = w("digital");
  return (
    <AbsoluteFill>
      <Bg src="img/skyline.jpg" dur={dur} dim={0.6} from={1.05} to={1.18} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 80, top: 240 }}>
        <MaskLine delay={0} size={100} shadow={C.ink}>
          Desde la nube
        </MaskLine>
      </div>
      <Chip text="Versión de Series S" delay={fSer - 4} color={C.white} size={42} style={{ left: 80, top: 380 }} />
      <Chip text="Probado por Digital Foundry" delay={fDf - 4} color={C.yellow} textColor={C.ink} size={42} style={{ left: 80, top: 480 }} />
      <GtaFx name="v4-confirmado" from={0} style={{ translate: `0 ${FX_Y.confirmado}px` }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. DATOS: solo 9 ms más de retraso
// =====================================================================
const Datos: React.FC<SceneProps> = ({ dur, startMs }) => {
  const w = (q: string) => wordF("datos", q, startMs);
  const f9 = w("9");
  return (
    <AbsoluteFill>
      <Bg src="img/poster.jpg" dur={dur} dim={0.65} from={1.1} to={1.22} />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 80, top: 240 }}>
        <MaskLine delay={0} size={100} shadow={C.ink}>
          El retraso
        </MaskLine>
      </div>
      <Chip text="Casi como en la consola" delay={w("casi") - 4} color={C.white} size={40} style={{ left: 480, top: 262 }} />
      <GtaFx name="v4-ms" from={Math.max(0, f9 - 24)} style={{ translate: `0 ${FX_Y.ms}px` }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. LA PEGA: fotogramas irregulares
// =====================================================================
const BARS = [33, 33, 17, 50, 33, 17, 50, 33, 33, 50, 17, 33];
const Pega: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("pega", q, startMs);
  const fTrom = w("trompicones");
  const fMs = w("microsoft");
  return (
    <AbsoluteFill>
      <TechBackdrop hue="#2a0618" />
      <Bar active={3} />
      <Stamp text="La pega" delay={0} color={C.red} size={110} rotate={-6} style={{ left: 80, top: 250 }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 470, height: 520, borderRadius: 26, background: "rgba(5,8,14,0.85)", border: `4px solid ${C.nv}`, padding: "26px 34px" }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 32, color: C.nvLight, letterSpacing: "0.08em" }}>TIEMPO POR FOTOGRAMA</div>
        <div style={{ position: "absolute", left: 34, right: 34, bottom: 40, height: 360, display: "flex", alignItems: "flex-end", gap: 14 }}>
          {BARS.map((v, i) => {
            const at = fTrom - 10 + i * 2;
            const h = interpolate(frame, [at, at + 6], [0, v * 6.4], clamp);
            return <div key={i} style={{ flex: 1, height: h, borderRadius: 8, background: v === 33 ? C.green : v === 50 ? C.red : C.yellow }} />;
          })}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 33 * 6.4, height: 4, background: "#fff", opacity: 0.6 }} />
        </div>
        <div style={{ position: "absolute", right: 34, top: 80, fontFamily: FONT_BODY, fontWeight: 900, fontSize: 28, color: "#cfd6e4", textAlign: "right", lineHeight: 1.4, opacity: ramp(frame, fTrom, 8) }}>
          <span style={{ color: C.yellow }}>16,7</span> · <span style={{ color: C.green }}>33,3</span> · <span style={{ color: C.red }}>50</span> ms
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1040, display: "flex", justifyContent: "center", scale: String(popSpring(frame, fps, fMs - 6)), opacity: frame >= fMs - 6 ? 1 : 0 }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: C.ink, background: C.white, padding: "12px 30px", borderRadius: 999 }}>✓ REPORTADO A MICROSOFT</div>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE
// =====================================================================
const Cierre: React.FC<SceneProps> = (p) => (
  <Poll {...p} segId="cierre" line1="¿Jugarías" line2="en la nube?" size1={150} size2={150} footer="Fuentes: Xbox Wire · Digital Foundry · Pure Xbox · VGTimes" bar={<Bar active={4} />} />
);

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    <Img src={staticFile("img/keyart.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", scale: "1.15" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,8,20,0.85) 0%, rgba(5,8,20,0.45) 40%, rgba(5,8,20,0.85) 66%, rgba(5,8,20,0.95) 100%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 44, color: C.white, background: C.red, padding: "10px 26px", borderRadius: 10, letterSpacing: "0.08em" }}>
        ● ÚLTIMA HORA
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 300, lineHeight: 1.0, color: C.nvLight, marginTop: 20, textShadow: `0 0 50px ${C.nv}, 10px 10px 0 ${C.ink}` }}>GTA 6</div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 150, lineHeight: 1.05, color: C.white, textShadow: `8px 8px 0 ${C.ink}` }}>EN XBOX ONE</div>
      <div style={{ display: "inline-block", marginTop: 20, fontFamily: FONT_HEAD, fontSize: 96, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 34px", borderRadius: 18, rotate: "-4deg" }}>¡LA DE 2013!</div>
    </div>
    <div style={{ position: "absolute", left: 540 - 210, top: 1080 }}>
      <CloudConsole w={420} beam={1} />
    </div>
    <div style={{ position: "absolute", right: 70, top: 1100 }}>
      <BrandLogo slug="rockstargames" size={130} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1500, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: C.white, background: C.nv, padding: "10px 28px", borderRadius: 999 }}>GRACIAS A LA NUBE</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1620, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: C.white, opacity: 0.9 }}>
      VIDEOJUEGOS · TE LO CUENTO EN 1 MINUTO
    </div>
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, flash: C.nv },
  { key: "como", firstSeg: "como", C: Como, flash: C.nvLight },
  { key: "datos", firstSeg: "datos", C: Datos, flash: C.nv },
  { key: "pega", firstSeg: "pega", C: Pega, flash: C.red },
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
      <Sfx at={at("hook", "13") - 2} src="pop" volume={0.4} />
      <Sfx at={at("hook", "nube") - 4} src="whoosh" volume={0.4} />
      <Sfx at={at("lema", "menos")} src="ding" volume={0.4} />
      <Sfx at={at("como", "series") - 4} src="pop" volume={0.35} />
      <Sfx at={at("como", "digital") - 4} src="pop" volume={0.35} />
      <Sfx at={at("datos", "9") - 24} src="riser" volume={0.3} />
      <Sfx at={at("pega", "pega")} src="impact" volume={0.45} />
      <Sfx at={at("pega", "trompicones") - 4} src="glitch" volume={0.4} />
      <Sfx at={at("pega", "microsoft") - 6} src="ding" volume={0.4} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.5} />
    </>
  );
};
