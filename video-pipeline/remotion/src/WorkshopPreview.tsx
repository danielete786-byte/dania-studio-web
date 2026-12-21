/** Muestrario del taller 3D (print3d.tsx + props3d.tsx): composición «Taller3D», 60 fotogramas por pieza. */
import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { clamp } from "./lib";
import { V3 } from "./models3d";
import { Bed3D, Printer3D, PrintSparks, Reflect3D, Text3D, usePrint, World3D } from "./print3d";
import { Barrier3D, BrandLogo3D, Confetti3D, Crown3D, DetourSign3D, Gift3D, Jigsaw3D, LedCase3D, Pedestal3D, Snow3D } from "./props3d";

export const WORKSHOP_FRAMES = 360;
const CLAY = "#D97757";

const LogoPrint: React.FC = () => {
  const f = useCurrentFrame();
  const h = interpolate(f, [0, 34], [0.6, 3.0], clamp);
  const hot = interpolate(f, [34, 44], [1, 0], clamp);
  const u = usePrint(h, hot);
  const um = usePrint(h, hot, { mirror: true });
  const tip = (g: number): V3 => [Math.sin(g * 1.15) * 1.05, interpolate(g, [0, 34], [0.6, 3.0], clamp), 0];
  const a = interpolate(f, [0, 60], [-0.35, 0.3]);
  return (
    <World3D cam={[Math.sin(a) * 9.5, 3.3, Math.cos(a) * 9.5]} look={[0, 1.7, 0]} fov={36}>
      <Reflect3D y={0}>
        {(m) => (
          <group>
            <group position={[0, 1.62, 0]}>
              <BrandLogo3D slug="claude" size={2.7} depth={0.6} u={m ? um : u} holo="#8FE6FF" t={f} />
            </group>
            <Printer3D h={h} x={tip(f)[0]} on={hot} />
          </group>
        )}
      </Reflect3D>
      <Bed3D />
      <PrintSparks from={0} to={34} tip={tip} />
    </World3D>
  );
};
const CaseShow: React.FC = () => {
  const f = useCurrentFrame();
  const h = interpolate(f, [0, 26], [0.1, 3.3], clamp);
  const u = usePrint(h, interpolate(f, [26, 34], [1, 0], clamp));
  const e = interpolate(f, [36, 50], [0, 1], clamp);
  return (
    <World3D cam={[2.6, 3.0, 8.4]} look={[0, 1.55, 0]} fov={34}>
      <LedCase3D u={u} t={f} explode={e} led={interpolate(f, [28, 33], [0, 1], clamp)} glass={f > 28 ? 1 : 0} />
      <Bed3D />
    </World3D>
  );
};
const Puzzle: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <World3D cam={[0.5, -0.8, 7.2]} look={[0, 0, 0]} fov={36}>
      <Jigsaw3D src="img/test/foto.jpg" land={(i) => 4 + i * 1.6} fall={44} gray={interpolate(f, [38, 44], [0, 1], clamp)} />
    </World3D>
  );
};
const Road: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <World3D cam={[0, 1.6, 8]} look={[0, 1.7, 0]} fov={36}>
      <group position={[-1.7, 0, 0]}>
        <Barrier3D down={interpolate(f, [4, 16], [0, 1], clamp)} blink={f % 10 < 5} />
      </group>
      <group position={[0, 3.1, -0.4]} rotation={[0, -0.2, 0]}>
        <DetourSign3D sub="OPUS 5.5" />
      </group>
    </World3D>
  );
};
const GiftShow: React.FC = () => {
  const f = useCurrentFrame();
  const gold = React.useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#FFC94A", metalness: 1, roughness: 0.2, clearcoat: 0.6 }), []);
  return (
    <World3D cam={[1.4, 3.6, 8.6]} look={[0, 1.7, 0]} fov={34}>
      <Reflect3D y={0}>{() => <Gift3D open={interpolate(f, [8, 22], [0, 1], clamp)} />}</Reflect3D>
      {f > 16 ? <Text3D text="×2" size={1.3} depth={0.4} material={gold} mode="none" position={[0, interpolate(f, [16, 28], [1.2, 3.1], clamp), 0.2]} rotation={[0, Math.sin(f / 12) * 0.4, 0]} /> : null}
      <Confetti3D at={16} />
      <Snow3D />
    </World3D>
  );
};
const Crowns: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <World3D cam={[0, 2.6, 9]} look={[0, 1.6, 0]} fov={34}>
      <Reflect3D y={0}>
        {() => (
          <>
            {(
              [
                ["claude", CLAY, undefined, 1.0],
                ["openai", "#F4EFE8", "#F4EFE8", 1.0],
                ["gemini", "#4E8BFF", undefined, 1.0],
              ] as const
            ).map(([s, c, col, h], i) => (
              <group key={s} position={[(i - 1) * 1.5, 0, 0]}>
                <Pedestal3D h={h} color={c} r={0.6} />
                <group position={[0, h + 0.62, 0]} rotation={[0, Math.sin(f / 14 + i) * 0.5, 0]}>
                  <BrandLogo3D slug={s} size={1.05} color={col} />
                </group>
              </group>
            ))}
          </>
        )}
      </Reflect3D>
      <group position={[0, 2.5, 0]} rotation={[0.2, f / 20, 0]}>
        <Crown3D glow={1} />
      </group>
    </World3D>
  );
};
export const WorkshopPreview: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #3a2015, #0b0706 70%)" }}>
    {[LogoPrint, CaseShow, Puzzle, Road, GiftShow, Crowns].map((K, i) => (
      <Sequence key={i} from={i * 60} durationInFrames={60}>
        <K />
      </Sequence>
    ))}
  </AbsoluteFill>
);
