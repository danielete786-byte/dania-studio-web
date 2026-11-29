/**
 * HISTORIA: «Red Dead Redemption 2 bate su récord de jugadores en Steam (105.033), 8 años después» (Videojuegos · 29 nov 2026).
 * Fondos: portada oficial de RDR2 (rockstargames.com) y arte oficial de GTA VI. Efecto GTA: public/fx/v5-jugadores.webm.
 * Fuentes: SteamDB (vía KitGuru, Game Rant, TheGamer, VGTimes).
 */
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Bg, Chip, MaskLine, punch } from "./components";
import { C, FONT_BODY, FONT_HEAD, popSpring, ramp, softSpring, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, Lema, NewsBar, Poll, SceneDef, SceneProps } from "./news";

const DATE = "29 NOV";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={3} label="VIDEOJUEGOS" date={DATE} />;

// =====================================================================
// 1. GANCHO
// =====================================================================
const Hook: React.FC<SceneProps> = ({ dur, startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fRec = w("record");
  const fSteam = w("steam");
  const f8 = w("8");
  const z = punch(frame, fps, fRec, 0.05);
  return (
    <AbsoluteFill style={{ scale: String(z) }}>
      <Bg src="img/rdr2.jpg" dur={dur} dim={0.45} from={1.25} to={1.35} y={[220, 180]} />
      <HookBadge label="ÚLTIMA HORA" date="29 NOV 2026" />
      <div style={{ position: "absolute", left: 80, top: 230 }}>
        <MaskLine delay={-9} size={104} shadow={C.ink}>
          Red Dead Redemption 2
        </MaskLine>
        <MaskLine delay={-5} size={150} color={C.yellow} shadow={C.ink}>
          bate su récord
        </MaskLine>
      </div>
      <div style={{ position: "absolute", left: 80, top: 520, display: "flex", alignItems: "center", gap: 22, scale: String(popSpring(frame, fps, fSteam - 4)), opacity: frame >= fSteam - 4 ? 1 : 0, transformOrigin: "left center" }}>
        <BrandLogo slug="steam" size={110} color={C.white} />
        <div style={{ fontFamily: FONT_HEAD, fontSize: 110, color: C.white, textShadow: `6px 6px 0 ${C.ink}` }}>EN STEAM</div>
      </div>
      <Chip text="8 años después de salir" delay={f8 - 4} color={C.nv} textColor={C.white} size={46} style={{ left: 80, top: 690 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. EL RÉCORD: 105.033 (antes 99.993)
// =====================================================================
const Record: React.FC<SceneProps> = ({ dur, startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("record", q, startMs);
  const fNum = w("105");
  const fFeb = w("febrero");
  const fPuertas = w("puertas");
  return (
    <AbsoluteFill>
      <Bg src="img/rdr2.jpg" dur={dur} dim={0.72} from={1.35} to={1.45} y={[60, 20]} />
      <Bar active={1} />
      <div style={{ position: "absolute", left: 80, top: 240, display: "flex", alignItems: "center", gap: 20, opacity: ramp(frame, 0, 6) }}>
        <BrandLogo slug="steam" size={80} color={C.white} />
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: C.white, letterSpacing: "0.06em" }}>JUGADORES SIMULTÁNEOS</div>
      </div>
      <GtaFx name="v5-jugadores" from={Math.max(0, fNum - 18)} />
      <div
        style={{
          position: "absolute",
          left: 80,
          right: 80,
          top: 1060,
          padding: "20px 30px",
          borderRadius: 20,
          background: "rgba(5,8,7,0.85)",
          borderLeft: `10px solid ${C.nv}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          scale: String(popSpring(frame, fps, fFeb - 4)),
          opacity: frame >= fFeb - 4 ? 1 : 0,
        }}
      >
        <div>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 30, color: C.nvLight, letterSpacing: "0.06em" }}>RÉCORD ANTERIOR · FEB 2025</div>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 84, color: C.white, lineHeight: 1.05 }}>99.993</div>
        </div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 56, color: C.yellow, opacity: ramp(frame, fPuertas - 4, 6), textAlign: "right", lineHeight: 1.05 }}>
          ¡A 7 DE
          <br />
          LOS 100.000!
        </div>
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. EL MOTIVO: rebaja del 75% + tirón de GTA 6
// =====================================================================
const Motivo: React.FC<SceneProps> = ({ startMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("motivo", q, startMs);
  const f75 = w("75");
  const fGta = w("gta");
  const tag = softSpring(frame, fps, f75 - 6);
  return (
    <AbsoluteFill style={{ backgroundColor: "#12060a" }}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 30%, #4a0f22 0%, #12060a 70%)" }} />
      <Bar active={2} />
      <div style={{ position: "absolute", left: 80, top: 240 }}>
        <MaskLine delay={0} size={110} shadow={C.ink}>
          ¿El motivo?
        </MaskLine>
      </div>
      {/* etiqueta de rebaja (dibujo propio) */}
      <div style={{ position: "absolute", left: 80, top: 420, rotate: `${interpolate(tag, [0, 1], [-25, -8])}deg`, opacity: tag, scale: String(interpolate(tag, [0, 1], [0.6, 1])) }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 170, color: C.white, background: C.red, padding: "0 40px", borderRadius: 24, border: "8px solid #fff", lineHeight: 1.15 }}>-75%</div>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 36, color: C.white, marginTop: 10, textAlign: "center" }}>REBAJA EN STEAM</div>
      </div>
      <div
        style={{
          position: "absolute",
          right: 70,
          top: 640,
          width: 520,
          height: 400,
          borderRadius: 26,
          overflow: "hidden",
          border: `6px solid ${C.nvLight}`,
          boxShadow: `0 0 50px ${C.nv}88`,
          scale: String(popSpring(frame, fps, fGta - 6)),
          opacity: frame >= fGta - 6 ? 1 : 0,
          rotate: "3deg",
        }}
      >
        <Img src={staticFile("img/keyart.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "14px 20px", background: "linear-gradient(0deg, rgba(0,0,0,0.85), transparent)", display: "flex", alignItems: "center", gap: 14 }}>
          <BrandLogo slug="rockstargames" size={70} />
          <div style={{ fontFamily: FONT_HEAD, fontSize: 64, color: C.white }}>EFECTO GTA 6</div>
        </div>
      </div>
      <Chip text="Según la prensa" delay={fGta} color={C.white} size={36} style={{ left: 420, top: 1080 }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. CIERRE
// =====================================================================
const Cierre: React.FC<SceneProps> = (p) => (
  <Poll {...p} segId="cierre" line1="¿Has vuelto" line2="a jugarlo?" size1={150} size2={150} footer="Fuentes: SteamDB · KitGuru · Game Rant · TheGamer" bar={<Bar active={3} />} />
);

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    <Img src={staticFile("img/rdr2.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,4,4,0.85) 0%, rgba(10,4,4,0.35) 38%, rgba(10,4,4,0.55) 60%, rgba(10,4,4,0.92) 100%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 44, color: C.white, background: C.red, padding: "10px 26px", borderRadius: 10, letterSpacing: "0.08em" }}>
        ● ÚLTIMA HORA
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 150, lineHeight: 1.05, color: C.white, marginTop: 24, textShadow: `8px 8px 0 ${C.ink}` }}>RÉCORD HISTÓRICO</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1000, textAlign: "center" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 250, lineHeight: 1, color: C.yellow, textShadow: `0 0 40px #000, 10px 10px 0 ${C.ink}` }}>105.033</div>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 54, color: C.white, textShadow: `4px 4px 0 ${C.ink}` }}>JUGADORES A LA VEZ</div>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 30, marginTop: 30 }}>
        <BrandLogo slug="steam" size={110} color={C.white} />
        <BrandLogo slug="rockstargames" size={110} />
        <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 44, color: C.ink, background: C.nvLight, padding: "10px 26px", borderRadius: 999 }}>8 AÑOS DESPUÉS</div>
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1620, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: C.white, opacity: 0.9 }}>
      VIDEOJUEGOS · TE LO CUENTO EN 1 MINUTO
    </div>
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: Lema, flash: C.nv },
  { key: "record", firstSeg: "record", C: Record, flash: C.yellow },
  { key: "motivo", firstSeg: "motivo", C: Motivo, flash: C.nv },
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
      <Sfx at={at("hook", "steam") - 4} src="pop" volume={0.4} />
      <Sfx at={at("hook", "8") - 4} src="pop" volume={0.35} />
      <Sfx at={at("lema", "menos")} src="ding" volume={0.4} />
      <Sfx at={at("record", "105") - 18} src="riser" volume={0.3} />
      <Sfx at={at("record", "febrero") - 4} src="whoosh" volume={0.35} />
      <Sfx at={at("motivo", "75") - 6} src="cash" volume={0.4} />
      <Sfx at={at("motivo", "gta") - 6} src="impact" volume={0.5} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.5} />
    </>
  );
};
