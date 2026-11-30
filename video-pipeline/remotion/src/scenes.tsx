/**
 * HISTORIA: «GTA 6 recibe su segundo parche: más de 100 arreglos y fin del truco de los 60 fps en Xbox» (Videojuegos · 30 nov 2026).
 * Fondos: arte oficial de rockstargames.com. Efectos GTA: public/fx/v6-*.webm (gta-fx).
 * Fuentes: notas oficiales de Rockstar, vía Vice, GGRecon, GTABoom; el fin del truco de Quick Resume lo atribuyen los medios.
 */
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Bg, Chip, MaskLine, punch, useShake } from "./components";
import { C, clamp, FONT_BODY, FONT_HEAD, popSpring, ramp, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, Lema, NewsBar, Poll, SceneDef, SceneProps, TechBackdrop } from "./news";

const DATE = "30 NOV";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={3} label="VIDEOJUEGOS" date={DATE} />;
const FX_Y = { arreglos: 60, wasted: 0 };

// =====================================================================
// 1. GANCHO: segundo parche · +100 arreglos
// =====================================================================
const Hook: React.FC<SceneProps> = ({ dur, startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const f100 = w("100");
  const fTruco = w("truco");
  const z = punch(frame, fps, f100, 0.04);
  return (
    <AbsoluteFill style={{ scale: String(z) }}>
      <Bg src="img/keyart.jpg" dur={dur} dim={0.55} from={1.1} to={1.25} y={[0, -40]} />
      <HookBadge label="ÚLTIMA HORA" date="30 NOV 2026" />
      <div style={{ position: "absolute", left: 80, top: 230, display: "flex", alignItems: "flex-end", gap: 30 }}>
        <MaskLine delay={-9} size={190} color={C.nvLight} shadow={C.ink}>
          GTA 6
        </MaskLine>
        <div style={{ paddingBottom: 26, scale: String(popSpring(frame, fps, -4)) }}>
          <BrandLogo slug="rockstargames" size={120} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 80, top: 450 }}>
        <MaskLine delay={-5} size={110} shadow={C.ink}>
          recibe su 2º parche
        </MaskLine>
      </div>
      <GtaFx name="v6-arreglos" from={Math.max(0, f100 - 24)} style={{ translate: `0 ${FX_Y.arreglos}px`, opacity: 1 - ramp(frame, fTruco - 10, 6) }} />
      {frame >= fTruco - 4 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 680, display: "flex", flexDirection: "column", alignItems: "center", gap: 30, scale: String(popSpring(frame, fps, fTruco - 4)) }}>
          <div style={{ position: "relative", fontFamily: FONT_HEAD, fontSize: 240, lineHeight: 1, color: C.white, textShadow: `10px 10px 0 ${C.ink}` }}>
            60 FPS
            <div style={{ position: "absolute", left: -20, right: -20, top: "50%", height: 22, background: C.red, rotate: "-8deg", borderRadius: 11, scale: `${ramp(frame, fTruco + 4, 8)} 1`, transformOrigin: "left center" }} />
          </div>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: C.white, background: C.red, padding: "10px 28px", borderRadius: 999 }}>¿FIN DEL TRUCO EN XBOX?</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. LO QUE ARREGLA
// =====================================================================
const Fixes: React.FC<SceneProps> = ({ dur, startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("fixes", q, startMs);
  const items = [
    { t: "Misiones bloqueadas", at: w("misiones") },
    { t: "Clima atascado", at: w("clima") },
    { t: "Pantallas en negro", at: w("pantallas") },
    { t: "Cuelgues", at: w("cuelgues") },
  ];
  return (
    <AbsoluteFill>
      <Bg src="img/skyline.jpg" dur={dur} dim={0.68} from={1.05} to={1.18} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 80, top: 240 }}>
        <MaskLine delay={0} size={100} shadow={C.ink}>
          Lo que arregla
        </MaskLine>
      </div>
      {items.map((it, i) => {
        const sp = popSpring(frame, fps, it.at - 3);
        const tick = ramp(frame, it.at + 4, 6);
        return (
          <div
            key={it.t}
            style={{
              position: "absolute",
              left: 80,
              right: 80,
              top: 400 + i * 190,
              height: 160,
              borderRadius: 24,
              background: "rgba(10,6,14,0.88)",
              border: `4px solid ${tick > 0.5 ? C.green : C.nv}`,
              display: "flex",
              alignItems: "center",
              gap: 30,
              padding: "0 34px",
              scale: String(interpolate(sp, [0, 1], [0.6, 1])),
              opacity: frame >= it.at - 3 ? 1 : 0,
            }}
          >
            <div style={{ width: 96, height: 96, borderRadius: 48, background: tick > 0.5 ? C.green : "#3a2a3a", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg viewBox="0 0 40 40" width={60} height={60} style={{ opacity: tick }}>
                <path d="M 8 21 L 17 30 L 33 11" fill="none" stroke={C.ink} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 80, color: C.white, lineHeight: 1 }}>{it.t}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. XBOX: el truco de Quick Resume, WASTED
// =====================================================================
const Xbox: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const w = (q: string) => wordF("xbox", q, startMs);
  const fTasa = w("tasa");
  const fFallo = w("fallo");
  const hit = fFallo;
  const wastedFrom = Math.max(0, hit - 36);
  const climb = interpolate(frame, [fTasa, hit - 8], [30, 60], clamp);
  const fpsNow = frame >= hit ? 30 : Math.round(climb);
  const sh = useShake(hit, 10, 16);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <TechBackdrop hue="#2a0618" />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 80, top: 240 }}>
        <MaskLine delay={0} size={110} shadow={C.ink}>
          En Xbox Series
        </MaskLine>
      </div>
      <Chip text="Tasa de fotogramas al reanudar" delay={fTasa - 4} color={C.white} size={40} style={{ left: 80, top: 390 }} />
      {/* medidor de fps (dibujo propio) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 20, opacity: ramp(frame, fTasa - 2, 6) }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 330, lineHeight: 1, color: frame >= hit ? C.red : C.yellow, textShadow: `0 0 40px ${frame >= hit ? C.red : C.yellow}88, 10px 10px 0 ${C.ink}` }}>{fpsNow}</div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 120, color: C.white }}>FPS</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 930, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 38, color: "#cfd6e4", opacity: ramp(frame, fTasa + 6, 6) }}>
        {frame >= hit ? "VUELVE AL LÍMITE DE 30" : "TRUCO DE QUICK RESUME"}
      </div>
      <GtaFx name="v6-wasted" from={wastedFrom} style={{ translate: `0 ${FX_Y.wasted}px` }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. CIERRE
// =====================================================================
const Cierre: React.FC<SceneProps> = (p) => (
  <Poll {...p} segId="cierre" line1="¿Has notado" line2="la mejora?" size1={150} size2={150} footer="Fuentes: Rockstar Games · Vice · GGRecon · GTABoom" bar={<Bar active={3} />} />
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
      <div style={{ fontFamily: FONT_HEAD, fontSize: 280, lineHeight: 1.0, color: C.nvLight, marginTop: 20, textShadow: `0 0 50px ${C.nv}, 10px 10px 0 ${C.ink}` }}>GTA 6</div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 140, lineHeight: 1.05, color: C.white, textShadow: `8px 8px 0 ${C.ink}` }}>2º PARCHE</div>
      <div style={{ display: "inline-block", marginTop: 20, fontFamily: FONT_HEAD, fontSize: 110, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 34px", borderRadius: 18, rotate: "-3deg" }}>+100 ARREGLOS</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1150, display: "flex", justifyContent: "center", rotate: "4deg" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 74, color: C.white, background: C.red, padding: "4px 30px", borderRadius: 16, border: "6px solid #fff", whiteSpace: "nowrap" }}>¿ADIÓS AL TRUCO DE 60 FPS?</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1390, display: "flex", justifyContent: "center" }}>
      <BrandLogo slug="rockstargames" size={130} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1620, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: C.white, opacity: 0.9 }}>
      VIDEOJUEGOS · TE LO CUENTO EN 1 MINUTO
    </div>
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, flash: C.nv },
  { key: "fixes", firstSeg: "fixes", C: Fixes, flash: C.green },
  { key: "xbox", firstSeg: "xbox", C: Xbox, flash: C.nv },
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
      <Sfx at={at("hook", "100") - 24} src="riser" volume={0.3} />
      <Sfx at={at("hook", "truco") - 4} src="pop" volume={0.4} />
      <Sfx at={at("lema", "menos")} src="ding" volume={0.4} />
      <Sfx at={at("fixes", "misiones") + 4} src="ding" volume={0.3} />
      <Sfx at={at("fixes", "clima") + 4} src="ding" volume={0.3} />
      <Sfx at={at("fixes", "pantallas") + 4} src="ding" volume={0.3} />
      <Sfx at={at("fixes", "cuelgues") + 4} src="ding" volume={0.3} />
      <Sfx at={at("xbox", "tasa") - 4} src="whoosh" volume={0.35} />
      <Sfx at={at("xbox", "fallo")} src="impact" volume={0.6} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.5} />
    </>
  );
};
