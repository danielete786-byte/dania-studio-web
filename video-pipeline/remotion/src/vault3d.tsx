/**
 * KIT 3D «CAJA FUERTE» — para noticias de cifrado, contraseñas, privacidad, bancos y mensajería segura.
 *   SafeLock3D    candado grande con disco de letras: `open` 0-1 (salta el arco), `crack` 0-1 (grietas al rojo), `dial` (giro del disco), `eye` (luz del ojo)
 *                 base en y = 0, 1,7 de ancho y ~2,55 de alto, mira a +z
 *   CipherRing3D  aro de letras que gira alrededor de algo; `p` 0-1 las descifra (de símbolos al azar al texto)      centrado, radio `r`
 *   Key3D         llave (la punta mira a +x)                                                                          centrada, ~1,9 de largo
 *   Pick3D        ganzúa (la punta mira a +x); `snap` 0-1 la parte en dos                                             centrada, ~1,7 de largo
 *   Card3D        tarjeta de banco con chip                                                                           centrada, 1,5 × 0,95
 *   Plate3D       escudo de luz hexagonal que para un golpe (`on` 0-1, `hit` 0-1)                                     centrado, radio 1
 */
import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Text3D } from "./print3d";

const PI = Math.PI;
const once = <T,>(f: () => T) => {
  let v: T | null = null;
  return () => (v ??= f());
};
const usePhys = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => useMemo(() => new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.6, envMapIntensity: 0.75, ...o }), [color]);
const useLit = (color: string, k = 1) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  m.color.set(color).multiplyScalar(k);
  return m;
};
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- candado
const shackleGeo = once(() => {
  const pts: THREE.Vector3[] = [V(-0.5, -0.12, 0), V(-0.5, 0.3, 0)];
  for (let i = 0; i <= 16; i++) {
    const a = PI - (i / 16) * PI;
    pts.push(V(Math.cos(a) * 0.5, 0.52 + Math.sin(a) * 0.5, 0));
  }
  pts.push(V(0.5, 0.3, 0), V(0.5, -0.12, 0));
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.2), 90, 0.125, 20);
});
const holeShape = once(() => {
  const s = new THREE.Shape();
  s.absarc(0, 0.07, 0.115, -PI * 0.28, PI * 1.28, false);
  s.lineTo(-0.105, -0.24);
  s.lineTo(0.105, -0.24);
  s.closePath();
  return s;
});
/** Grietas en zigzag sobre la cara (x, y relativos al centro de la cara). */
const CRACKS: [number, number][][] = [
  [[0.5, 0.18], [0.6, 0.3], [0.57, 0.42], [0.69, 0.5], [0.67, 0.62]],
  [[-0.46, -0.24], [-0.55, -0.36], [-0.52, -0.46], [-0.64, -0.53], [-0.63, -0.64]],
  [[0.42, -0.32], [0.5, -0.4], [0.62, -0.38], [0.7, -0.48], [0.79, -0.45]],
  [[-0.5, 0.2], [-0.62, 0.26], [-0.66, 0.38], [-0.77, 0.42]],
];
const SEGS = CRACKS.flatMap((c, k) =>
  c.slice(1).map((b, i) => {
    const a = c[i];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    return { k, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, L: Math.hypot(dx, dy) + 0.02, r: Math.atan2(dy, dx), t: (i + 0.4 * k) / 5.2, w: 0.052 - 0.008 * i };
  }),
);
const DIAL = "K7ZQX3MRW9AF";
export const SafeLock3D: React.FC<{ open?: number; crack?: number; dial?: number; eye?: number; color?: string; eyeColor?: string; hot?: string; letters?: boolean }> = ({ open = 0, crack = 0, dial = 0, eye = 0.7, color = "#E59A14", eyeColor = "#5FB0FF", hot = "#FF3B28", letters = true }) => {
  const g = useMemo(
    () => ({
      body: new RoundedBoxGeometry(1.7, 1.42, 0.62, 6, 0.2),
      band: new RoundedBoxGeometry(1.74, 0.13, 0.66, 4, 0.06),
      hole: new THREE.ShapeGeometry(holeShape(), 24),
      rim: new THREE.TorusGeometry(0.56, 0.05, 18, 72),
      cup: new THREE.TorusGeometry(0.27, 0.035, 16, 56),
    }),
    [],
  );
  const body = usePhys(color, { metalness: 0.38, roughness: 0.32, clearcoat: 0.9, envMapIntensity: 0.9 });
  const edge = usePhys("#8A5206", { metalness: 0.4, roughness: 0.4 });
  const steel = usePhys("#AEBBD2", { metalness: 0.62, roughness: 0.26, envMapIntensity: 1 });
  const face = usePhys("#101B34", { metalness: 0.35, roughness: 0.4 });
  const ink = usePhys("#E9F1FF", { roughness: 0.6, clearcoat: 0.1 });
  const lit = useLit(eyeColor, 0.35 + 0.95 * eye);
  const red = useLit(hot, 1.15);
  const up = 0.36 * open;
  return (
    <group>
      <group position={[0.5, 1.4 + up, 0]} rotation={[0, -0.75 * open, 0]}>
        <mesh geometry={shackleGeo()} material={steel} position={[-0.5, 0, 0]} />
      </group>
      {[-0.5, 0.5].map((x) => (
        <mesh key={x} position={[x, 1.42, 0]} material={edge}>
          <cylinderGeometry args={[0.18, 0.2, 0.08, 28]} />
        </mesh>
      ))}
      <group position={[0, 0.71, 0]}>
        <mesh geometry={g.body} material={body} />
        <mesh geometry={g.band} material={edge} position={[0, -0.56, 0]} />
        {/* disco de letras */}
        <mesh position={[0, 0.06, 0.3]} rotation={[PI / 2, 0, 0]} material={face}>
          <cylinderGeometry args={[0.55, 0.55, 0.07, 64]} />
        </mesh>
        <mesh geometry={g.rim} material={steel} position={[0, 0.06, 0.33]} />
        <mesh geometry={g.cup} material={steel} position={[0, 0.06, 0.345]} />
        {letters
          ? DIAL.split("").map((ch, i) => {
              const a = PI / 2 - (i / DIAL.length) * PI * 2 + dial;
              return <Text3D key={i} text={ch} material={ink} mode="none" size={0.125} depth={0.02} bevel={0.003} position={[Math.cos(a) * 0.405, 0.06 + Math.sin(a) * 0.405, 0.35]} rotation={[0, 0, a - PI / 2]} />;
            })
          : null}
        <mesh geometry={g.hole} material={lit} position={[0, 0.08, 0.352]} scale={0.86} />
        {/* grietas */}
        {SEGS.map((s, i) => {
          const q = Math.max(0, Math.min(1, (crack - s.t) * 5));
          if (q <= 0) return null;
          return (
            <mesh key={i} position={[s.x, s.y + 0.04, 0.313]} rotation={[0, 0, s.r]} scale={[q, 1, 1]} material={red}>
              <boxGeometry args={[s.L, s.w, 0.02]} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- aro de letras cifradas
const NOISE = "X7K#Q9Z4W&M2R8V5";
export const CipherRing3D: React.FC<{ text: string; r?: number; size?: number; spin?: number; p?: number; color?: string; lit?: string; tilt?: number; seed?: string }> = ({ text, r = 1.35, size = 0.24, spin = 0, p = 0, color = "#6FAEF5", lit = "#FFC94F", tilt = 0.3, seed = "cr" }) => {
  const f = useCurrentFrame();
  const cold = useLit(color, 0.78);
  const ok = useLit(lit, 0.84); // por debajo del umbral del resplandor: si no, las letras se queman
  const n = text.length;
  return (
    <group rotation={[tilt, 0, 0]}>
      {text.split("").map((ch, i) => {
        const a = spin + (i / n) * PI * 2;
        const done = p >= (i + 1) / n;
        const noisy = NOISE[Math.floor(random(`${seed}${i}-${Math.floor((f + i * 3) / 5)}`) * NOISE.length)];
        if (ch === " " && done) return null;
        return <Text3D key={i} text={done ? ch : noisy} material={done ? ok : cold} mode="none" size={size} depth={0.01} bevel={0.0015} position={[Math.sin(a) * r, 0, Math.cos(a) * r]} rotation={[0, a, 0]} />;
      })}
    </group>
  );
};

// ---------------------------------------------------------------- llave
export const Key3D: React.FC<{ color?: string }> = ({ color = "#F0AE28" }) => {
  const m = usePhys(color, { metalness: 0.45, roughness: 0.26, clearcoat: 1, envMapIntensity: 1 });
  const d = usePhys("#8A5206", { metalness: 0.4, roughness: 0.4 });
  const tooth = (x: number, h: number, w = 0.1) => (
    <mesh key={x} position={[x, -0.07 - h / 2, 0]} material={m}>
      <boxGeometry args={[w, h, 0.1]} />
    </mesh>
  );
  return (
    <group>
      <mesh position={[-0.62, 0, 0]} material={m}>
        <torusGeometry args={[0.27, 0.085, 20, 60]} />
      </mesh>
      {[0, 1, 2].map((i) => {
        const a = PI + (i - 1) * 1.25;
        return (
          <mesh key={i} position={[-0.62 + Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0]} material={m}>
            <sphereGeometry args={[0.1, 24, 18]} />
          </mesh>
        );
      })}
      <mesh position={[0.28, 0, 0]} rotation={[0, 0, PI / 2]} material={m}>
        <cylinderGeometry args={[0.078, 0.078, 1.24, 28]} />
      </mesh>
      {[-0.27, -0.16].map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, PI / 2, 0]} material={d}>
          <torusGeometry args={[0.095, 0.034, 14, 36]} />
        </mesh>
      ))}
      <mesh position={[0.9, 0, 0]} material={m}>
        <sphereGeometry args={[0.08, 22, 16]} />
      </mesh>
      {[tooth(0.52, 0.2), tooth(0.66, 0.13, 0.08), tooth(0.81, 0.25)]}
    </group>
  );
};

// ---------------------------------------------------------------- ganzúa
const pickGeo = once(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.4, 0, 0), V(0.62, 0.01, 0), V(0.74, 0.06, 0), V(0.8, 0.15, 0)]), 50, 0.034, 12));
export const Pick3D: React.FC<{ snap?: number; color?: string }> = ({ snap = 0, color = "#2E62D9" }) => {
  const steel = usePhys("#C6D1E4", { metalness: 0.6, roughness: 0.24, envMapIntensity: 1 });
  const grip = usePhys(color, { roughness: 0.4 });
  return (
    <group>
      <mesh position={[-0.5, 0, 0]} rotation={[0, 0, PI / 2]} material={grip}>
        <capsuleGeometry args={[0.095, 0.5, 8, 24]} />
      </mesh>
      <mesh position={[-0.1, 0, 0]} rotation={[0, 0, PI / 2]} material={steel}>
        <cylinderGeometry args={[0.034, 0.034, 0.3, 14]} />
      </mesh>
      <group position={[0.6 * snap, -1.1 * snap * snap + 0.5 * snap, 0.3 * snap]} rotation={[0, 0, -3.2 * snap]}>
        <mesh geometry={pickGeo()} material={steel} />
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- tarjeta de banco
const cardTex = once(() => {
  const cv = document.createElement("canvas");
  cv.width = 768;
  cv.height = 488;
  const g = cv.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 768, 488);
  gr.addColorStop(0, "#123C9C");
  gr.addColorStop(0.55, "#1D6BE8");
  gr.addColorStop(1, "#0B2A78");
  g.fillStyle = gr;
  g.fillRect(0, 0, 768, 488);
  g.strokeStyle = "rgba(255,255,255,0.13)";
  g.lineWidth = 22;
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.arc(700, 40, 120 + i * 74, 0, PI * 2);
    g.stroke();
  }
  g.fillStyle = "rgba(235,244,255,0.92)";
  for (let b = 0; b < 4; b++)
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.arc(74 + b * 168 + i * 30, 330, 9.5, 0, PI * 2);
      g.fill();
    }
  g.fillStyle = "rgba(235,244,255,0.6)";
  g.fillRect(64, 392, 260, 18);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
});
export const Card3D: React.FC = () => {
  const g = useMemo(() => ({ body: new RoundedBoxGeometry(1.5, 0.95, 0.06, 6, 0.028), chip: new RoundedBoxGeometry(0.24, 0.19, 0.03, 4, 0.03) }), []);
  const edge = usePhys("#0B2A78", { roughness: 0.35 });
  const face = useMemo(() => new THREE.MeshPhysicalMaterial({ map: cardTex(), roughness: 0.34, clearcoat: 0.9, envMapIntensity: 0.7 }), []);
  const gold = usePhys("#E9A92A", { metalness: 0.4, roughness: 0.3 });
  const line = usePhys("#7A4C08", { roughness: 0.5 });
  const pale = usePhys("#EAF2FF", { roughness: 0.6 });
  return (
    <group>
      <mesh geometry={g.body} material={edge} />
      <mesh position={[0, 0, 0.032]} material={face}>
        <planeGeometry args={[1.44, 0.89]} />
      </mesh>
      <mesh geometry={g.chip} material={gold} position={[-0.5, 0.08, 0.04]} />
      {[-0.045, 0, 0.045].map((y) => (
        <mesh key={y} position={[-0.5, 0.08 + y, 0.057]} material={line}>
          <boxGeometry args={[0.2, 0.008, 0.004]} />
        </mesh>
      ))}
      <Text3D text="TU BANCO" material={pale} mode="none" size={0.15} depth={0.006} bevel={0.001} position={[-0.25, 0.29, 0.045]} />
    </group>
  );
};

// ---------------------------------------------------------------- escudo de luz
export const Plate3D: React.FC<{ on?: number; hit?: number; color?: string; light?: string }> = ({ on = 1, hit = 0, color = "#2E8BFF", light = "#CFE6FF" }) => {
  const f = useCurrentFrame();
  const g = useMemo(() => {
    const cells: { x: number; y: number; d: number }[] = [];
    const s = 0.185;
    for (let q = -4; q <= 4; q++)
      for (let r = -4; r <= 4; r++) {
        const x = s * 1.5 * q;
        const y = s * Math.sqrt(3) * (r + q / 2);
        const d = Math.hypot(x, y);
        if (d < 0.98) cells.push({ x, y, d });
      }
    return { cells, hex: new THREE.CircleGeometry(s * 0.93, 6), line: new THREE.RingGeometry(s * 0.84, s * 0.95, 6) };
  }, []);
  return (
    <group>
      {g.cells.map((c, i) => {
        const wave = Math.max(0, 1 - Math.abs(c.d - hit * 1.4) * 3.2) * (hit > 0 && hit < 1 ? 1 : 0);
        const a = Math.max(0, Math.min(1, on * 2.2 - c.d));
        if (a <= 0) return null;
        return (
          <group key={i} position={[c.x, c.y, 0.05 * wave]}>
            <mesh geometry={g.hex} renderOrder={6}>
              <meshBasicMaterial color={color} transparent opacity={a * (0.24 + 0.06 * Math.sin(f / 6 + i) + 0.55 * wave)} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
            </mesh>
            <mesh geometry={g.line} position={[0, 0, 0.004]} renderOrder={7}>
              <meshBasicMaterial color={light} transparent opacity={a * (0.62 + 0.38 * wave) * (1 - 0.35 * c.d)} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
