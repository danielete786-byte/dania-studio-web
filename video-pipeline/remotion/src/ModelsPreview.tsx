/**
 * Muestrario de los modelos 3D tematizados (models3d.tsx): cada modelo ocupa 45 fotogramas y entra en el fotograma 0 de
 * su bloque. Vista: COMP=Modelos3D ./still.sh 30 75 120 … (fotograma 30 de cada bloque = modelo ya asentado).
 */
import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { C, FONT_BODY, FONT_HEAD } from "./lib";
import {
  Bars3D,
  Bubble3D,
  Chip3D,
  Clapper3D,
  Coins3D,
  Gamepad3D,
  Hero3D,
  Logo3D,
  NeuralCore3D,
  Padlock3D,
  PhotoCard3D,
  Planet3D,
  Rocket3D,
  Server3D,
  Stage3D,
  Trophy3D,
} from "./models3d";

const BLUE = "#0B84F3";
const ICE = "#5CC2FF";
const PINK = "#FF2E88";

type Item = { name: string; theme: string; accent: string; light: string; camera?: [number, number, number]; lookAt?: [number, number, number]; fov?: number; node: React.ReactNode };
const ITEMS: Item[] = [
  { name: "Logo3D · openai", theme: "marca real (cromo)", accent: BLUE, light: ICE, node: <Hero3D spin={0.03}><Logo3D slug="openai" size={3.4} /></Hero3D> },
  { name: "Logo3D · nvidia", theme: "marca real (color)", accent: "#76B900", light: "#A6F23A", node: <Hero3D spin={0.03}><Logo3D slug="nvidia" size={3.4} /></Hero3D> },
  { name: "Chip3D", theme: "IA · chips", accent: BLUE, light: ICE, camera: [0, 4.2, 8.5], lookAt: [0, 0, 0], node: <Hero3D spin={0.01} float={0.05}><Chip3D at={6} accent={ICE} logo="nvidia" /></Hero3D> },
  { name: "NeuralCore3D", theme: "IA · modelos", accent: BLUE, light: ICE, node: <Hero3D spin={0.015}><NeuralCore3D at={4} accent={BLUE} light={ICE} /></Hero3D> },
  { name: "Server3D", theme: "IA · centros de datos", accent: BLUE, light: ICE, camera: [0, 0.6, 7], lookAt: [0, 0, -3], fov: 50, node: <Server3D at={0} accent={ICE} /> },
  { name: "Coins3D", theme: "dinero · ingresos", accent: BLUE, light: ICE, camera: [0, 2.2, 9], lookAt: [0, 0.8, 0], node: <Hero3D spin={0} float={0}><Coins3D at={0} stacks={[9, 9, 10]} ghost={[0, 0, 13]} stagger={0.6} /></Hero3D> },
  { name: "Bars3D", theme: "bolsa · caída", accent: BLUE, light: ICE, camera: [0, 2.5, 10], lookAt: [0, 1.2, 0], node: <Hero3D spin={0} float={0} rotation={[0, -0.35, 0]}><Bars3D at={0} values={[0.85, 0.7, 0.45, 0.25]} color="#FF3B5C" arrow="down" target={0.9} /></Hero3D> },
  { name: "Gamepad3D", theme: "videojuegos", accent: PINK, light: "#FF8FC2", node: <Hero3D spin={0.012} tilt={0.35}><Gamepad3D at={4} accent={PINK} press={[20]} /></Hero3D> },
  { name: "Trophy3D", theme: "premios · récords", accent: PINK, light: "#FF8FC2", node: <Hero3D spin={0.02}><Trophy3D at={4} accent={PINK} /></Hero3D> },
  { name: "Padlock3D", theme: "filtraciones · seguridad", accent: BLUE, light: ICE, node: <Hero3D spin={0.01}><Padlock3D at={0} open={18} accent={ICE} /></Hero3D> },
  { name: "Clapper3D", theme: "cine · tráileres", accent: PINK, light: "#FF8FC2", node: <Hero3D spin={0.01} rotation={[0.1, -0.3, 0]}><Clapper3D at={0} clap={20} accent={PINK} /></Hero3D> },
  { name: "Rocket3D", theme: "espacio", accent: BLUE, light: ICE, node: <Hero3D spin={0.02} float={0}><Rocket3D at={0} launch={24} accent="#FF3B5C" /></Hero3D> },
  { name: "Planet3D", theme: "espacio · ciencia", accent: BLUE, light: ICE, node: <Hero3D spin={0}><Planet3D at={0} /></Hero3D> },
  { name: "PhotoCard3D", theme: "foto UHD en 3D", accent: BLUE, light: ICE, node: <Hero3D spin={0.02} float={0.06}><PhotoCard3D dir="gemini5" name="datacenter" accent={ICE} /></Hero3D> },
  { name: "Bubble3D", theme: "burbujas", accent: BLUE, light: ICE, node: <Hero3D spin={0}><Bubble3D at={0} tension={0.6} accent={ICE} /></Hero3D> },
];
export const MODELS_FRAMES = ITEMS.length * 45;

export const ModelsPreview: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #1b2a55 0%, #070a16 70%)" }}>
    {ITEMS.map((it, i) => (
      <Sequence key={it.name} from={i * 45} durationInFrames={45}>
        <AbsoluteFill>
          <div style={{ position: "absolute", top: 200, width: "100%", textAlign: "center", fontFamily: FONT_HEAD, fontSize: 110, color: "#fff" }}>{it.name}</div>
          <div style={{ position: "absolute", top: 340, width: "100%", textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 54, color: C.yellow }}>{it.theme}</div>
          <Stage3D top={480} height={1080} accent={it.accent} light={it.light} camera={it.camera} lookAt={it.lookAt} fov={it.fov}>
            {it.node}
          </Stage3D>
        </AbsoluteFill>
      </Sequence>
    ))}
  </AbsoluteFill>
);
