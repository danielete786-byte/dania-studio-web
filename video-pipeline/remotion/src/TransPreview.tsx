/**
 * Muestrario de las transiciones tematizadas (transitions.tsx): cada familia ocupa 40 fotogramas;
 * la escena B entra en el fotograma 20 de su bloque. Vista: COMP=Transiciones node stills.js … 22 25 28 31 62 65 …
 */
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { TEAR } from "./fx";
import { C, FONT_BODY, FONT_HEAD } from "./lib";
import { ArrowMark, CircleMark, Glitchy, makeEnter, PixelBurst, TargetMark, TransKind } from "./transitions";

export const PREVIEW_KINDS: TransKind[] = ["glitch", "bars", "pixel", "scan", "iris", "warp", "slash", "print", "portal", "tape", "curtain"];
const ENTERS = PREVIEW_KINDS.map((k, i) => makeEnter(k, i % 2 ? -1 : 1));
export const PREVIEW_FRAMES = PREVIEW_KINDS.length * 40;

const Card: React.FC<{ label: string; sub: string; bg: string }> = ({ label, sub, bg }) => (
  <AbsoluteFill style={{ background: bg, alignItems: "center", justifyContent: "center" }}>
    <AbsoluteFill style={{ background: "repeating-linear-gradient(90deg, rgba(255,255,255,0.06) 0 2px, transparent 2px 120px), repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0 2px, transparent 2px 120px)" }} />
    <div style={{ fontFamily: FONT_HEAD, fontSize: 260, color: "#fff", lineHeight: 1 }}>{label}</div>
    <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 64, color: "#fff", marginTop: 20 }}>{sub}</div>
  </AbsoluteFill>
);

const Marks: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 540, top: 1300 }}>
        <ArrowMark at={4} size={260} style={{ left: -130, top: -130 }} />
      </div>
      <TargetMark at={4} size={300} style={{ left: 390, top: 620 }} />
      <CircleMark at={6} w={620} h={200} style={{ left: 230, top: 1000 }} />
      <PixelBurst at={6} x={540} y={760} seed="pv" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, textAlign: "center" }}>
        <Glitchy at={2} dur={14}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 120, color: C.yellow }}>GLITCHY {f}</div>
        </Glitchy>
      </div>
    </AbsoluteFill>
  );
};

export const TransPreview: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {PREVIEW_KINDS.map((k, i) => {
      const Enter = ENTERS[i];
      return (
        <React.Fragment key={k}>
          <Sequence from={i * 40} durationInFrames={20 + TEAR}>
            <Card label="A" sub={k.toUpperCase()} bg="linear-gradient(160deg, #0b1a44, #241048)" />
          </Sequence>
          <Sequence from={i * 40 + 20} durationInFrames={20}>
            <Enter>
              <Card label="B" sub={`${k.toUpperCase()} · dir ${i % 2 ? -1 : 1}`} bg="linear-gradient(160deg, #0B84F3, #00B37A)" />
              <Marks />
            </Enter>
          </Sequence>
        </React.Fragment>
      );
    })}
  </AbsoluteFill>
);
