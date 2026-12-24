/**
 * LÍMITE 3D — medidor de inteligencia y compañía, para noticias sobre regular, medir o frenar la IA.
 *   Brain3D      cerebro estilizado (la IA)                          centrado, ~1,7 de ancho con escala 1
 *   Gauge3D      tubo de cristal con nivel luminoso y aro rojo       base en y = 0, alto `h`
 *   Person3D     pictograma de persona                               pies en y = 0, 2 de alto
 *   Pillar3D     columna que crece                                   base en y = 0, alto `h`
 *   Capitol3D    edificio de gobierno con cúpula                     base en y = 0, ~2 de alto y 2,6 de ancho
 *   Tower3D      torre de servidores                                 base en y = 0, 1,7 de alto
 *   Magnifier3D  lupa                                                centro del cristal en el origen, mango hacia −y
 *   Dial3D       esfera de ritmo con aguja (v 0-1)                   centrada, radio 1,1
 *   Phone3D      móvil con un chat                                   centrado, 1,1 × 2,1
 */
import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { V3 } from "./models3d";
import { Text3D } from "./print3d";
import { BrandLogo3D } from "./props3d";

const PI = Math.PI;
const once = <T,>(f: () => T) => {
  let v: T | null = null;
  return () => (v ??= f());
};
const phys = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.7, envMapIntensity: 0.75, ...o });
const usePhys = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => useMemo(() => phys(color, o), [color]);
const useLit = (color: string, k = 1) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  m.color.set(color).multiplyScalar(k);
  return m;
};
const dark = once(() => phys("#1B2436", { metalness: 0.6, roughness: 0.32 }));
const steel = once(() => phys("#8E9BB3", { metalness: 0.75, roughness: 0.28 }));

// ---------------------------------------------------------------- cerebro
const brainGeo = once(() => {
  const g0 = new THREE.IcosahedronGeometry(1, 46);
  g0.deleteAttribute("uv");
  g0.deleteAttribute("normal");
  const g = mergeVertices(g0, 1e-4);
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  const col = new Float32Array(p.count * 3);
  const lo = new THREE.Color("#0A2473");
  const hi = new THREE.Color("#5E97EE");
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const n = Math.hypot(p.getX(i), p.getY(i), p.getZ(i));
    const [x, y, z] = [p.getX(i) / n, p.getY(i) / n, p.getZ(i) / n];
    const a = Math.abs(x) + 0.03 * Math.sign(x);
    // pliegues: líneas donde un campo ondulado cruza el cero
    const wx = a + 0.42 * Math.sin(3.1 * y + 1.3) + 0.3 * Math.sin(4.1 * z + 0.4);
    const wy = y + 0.4 * Math.sin(3.6 * z + 0.6) + 0.26 * Math.sin(4.9 * a + 1.1);
    const wz = z + 0.42 * Math.sin(3.2 * a + 2.1) + 0.26 * Math.sin(4.2 * y);
    const fold = Math.sin(5.6 * wx) * Math.cos(5 * wy + 0.7) + Math.sin(5.4 * wz + 1.7) * 0.9;
    const groove = Math.exp(-(fold * fold) / 0.09);
    const fissure = Math.exp(-(x * x) / 0.0052) * Math.min(1, Math.max(0, (y + 0.45) / 0.5));
    const r = 1 - 0.1 * groove - 0.25 * fissure + 0.02 * Math.sin(2.4 * fold);
    p.setXYZ(i, x * r * 0.84, y * r * (y < 0 ? 0.66 : 0.8), z * r * 1.02);
    c.copy(hi).lerp(lo, Math.min(1, groove * 0.85 + fissure));
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
});
/** `heat` 0-1 lo lleva de azul a rojo; `glow` sube su luz propia. */
export const Brain3D: React.FC<{ glow?: number; heat?: number; color?: string }> = ({ glow = 0.4, heat = 0, color = "#7DBBFF" }) => {
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3, envMapIntensity: 0.45 }), []);
  m.color.set("#DCEBFF").lerp(new THREE.Color("#FF7D70"), heat);
  m.emissive.set(color).lerp(new THREE.Color("#FF3B30"), heat).multiplyScalar(0.26);
  m.emissiveIntensity = glow;
  return (
    <group>
      <mesh geometry={brainGeo()} material={m} />
      <mesh position={[0, -0.62, -0.24]} rotation={[0.35, 0, 0]} material={m}>
        <cylinderGeometry args={[0.15, 0.1, 0.42, 20]} />
        {/* tronco: sin colores por vértice, toma el tono del material */}
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------- medidor
const fillTex = once(() => {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 128;
  const x = c.getContext("2d")!;
  const g = x.createLinearGradient(0, 128, 0, 0);
  g.addColorStop(0, "#3a3a3a");
  g.addColorStop(0.75, "#a8a8a8");
  g.addColorStop(1, "#ffffff");
  x.fillStyle = g;
  x.fillRect(0, 0, 4, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
});
export const Gauge3D: React.FC<{ level: number; h?: number; r?: number; color?: string; light?: string; limit?: number; ring?: number; ringGlow?: number; open?: boolean; seed?: string }> = ({
  level,
  h = 2.1,
  r = 0.5,
  color = "#1F7BFF",
  light = "#A9DBFF",
  limit = 0.7,
  ring = 0,
  ringGlow = 0,
  open = false,
  seed = "ga",
}) => {
  const f = useCurrentFrame();
  const L = Math.max(0.001, level * h);
  const g = useMemo(
    () => ({
      glass: new THREE.CylinderGeometry(r, r, h, 56, 1, true).translate(0, h / 2, 0),
      fill: new THREE.CylinderGeometry(r * 0.88, r * 0.88, 1, 48, 1, true).translate(0, 0.5, 0),
      cap: new THREE.CylinderGeometry(r * 1.2, r * 1.28, 0.14, 56),
      torus: new THREE.TorusGeometry(r * 1.12, 0.05, 18, 72).rotateX(PI / 2),
      thin: new THREE.TorusGeometry(r * 1.2, 0.018, 12, 72).rotateX(PI / 2),
      block: new RoundedBoxGeometry(0.2, 0.2, 0.24, 3, 0.04),
    }),
    [h, r],
  );
  const glass = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#CFE8FF", roughness: 0.04, transparent: true, opacity: 0.16, clearcoat: 1, envMapIntensity: 1.8, depthWrite: false, side: THREE.DoubleSide }), []);
  const fill = useMemo(() => new THREE.MeshBasicMaterial({ map: fillTex(), transparent: true, opacity: 0.86, toneMapped: false, depthWrite: false }), []);
  fill.color.set(color);
  const top = useLit(light, 1);
  const lit = useLit(color, 1.3);
  const red = useLit("#FF3B30", 0.9 + 0.9 * ringGlow);
  const redBody = useMemo(() => phys("#E2261E", { emissive: new THREE.Color("#FF3B30"), emissiveIntensity: 0.5, roughness: 0.3 }), []);
  const lid = useMemo(() => new THREE.MeshBasicMaterial({ color: "#FF3B30", transparent: true, opacity: 0.32, toneMapped: false, depthWrite: false, side: THREE.DoubleSide }), []);
  const tickOff = useMemo(() => new THREE.MeshBasicMaterial({ color: "#3A4A68", toneMapped: false }), []);
  return (
    <group>
      <mesh geometry={g.cap} material={dark()} position={[0, 0.03, 0]} />
      <mesh geometry={g.thin} material={lit} position={[0, 0.115, 0]} />
      {open ? null : <mesh geometry={g.cap} material={dark()} position={[0, h + 0.09, 0]} rotation={[PI, 0, 0]} />}
      <mesh geometry={g.thin} material={lit} position={[0, h + 0.01, 0]} />
      <group position={[0, 0.1, 0]}>
        <mesh geometry={g.fill} material={fill} scale={[1, L, 1]} renderOrder={4} />
        <mesh position={[0, L, 0]} rotation={[-PI / 2, 0, 0]} material={top} renderOrder={5}>
          <circleGeometry args={[r * 0.88, 48]} />
        </mesh>
        {Array.from({ length: 12 }, (_, i) => {
          const y = (random(`${seed}y${i}`) + f * (0.006 + 0.008 * random(`${seed}v${i}`))) % 1;
          const a = random(`${seed}a${i}`) * PI * 2;
          const q = r * 0.62 * Math.sqrt(random(`${seed}q${i}`));
          return (
            <mesh key={i} position={[Math.cos(a) * q, y * L, Math.abs(Math.sin(a)) * q + r * 0.2]} material={top} renderOrder={6}>
              <sphereGeometry args={[0.014 + 0.022 * random(`${seed}s${i}`), 10, 8]} />
            </mesh>
          );
        })}
        {Array.from({ length: 11 }, (_, i) => {
          const k = i / 10;
          const big = i % 5 === 0;
          return (
            <mesh key={`t${i}`} position={[-(r + 0.02) * Math.cos(0.5), k * (h - 0.12), (r + 0.02) * Math.sin(0.5)]} rotation={[0, -0.95, 0]} material={level >= k ? lit : tickOff}>
              <boxGeometry args={[big ? 0.2 : 0.12, 0.022, 0.02]} />
            </mesh>
          );
        })}
      </group>
      <mesh geometry={g.glass} material={glass} renderOrder={8} />
      {ring > 0.001 ? (
        <group position={[0, 0.1 + limit * h, 0]} scale={[1 + 1.1 * (1 - ring), 1, 1 + 1.1 * (1 - ring)]}>
          <mesh geometry={g.torus} material={red} renderOrder={9} />
          <mesh rotation={[-PI / 2, 0, 0]} material={lid} renderOrder={7}>
            <circleGeometry args={[r * 0.98, 48]} />
          </mesh>
          {[0, 1, 2, 3].map((i) => (
            <group key={i} rotation={[0, PI / 4 + (i * PI) / 2, 0]}>
              <mesh geometry={g.block} material={redBody} position={[r * 1.2, 0, 0]} />
            </group>
          ))}
        </group>
      ) : null}
    </group>
  );
};

// ---------------------------------------------------------------- persona y columna
export const Person3D: React.FC<{ color?: string; wave?: number; look?: number }> = ({ color = "#C99B6B", wave = 0, look = 0 }) => {
  const m = usePhys(color, { roughness: 0.5, clearcoat: 0.4 });
  const g = useMemo(
    () => ({
      head: new THREE.SphereGeometry(0.27, 36, 26),
      body: new RoundedBoxGeometry(0.66, 0.86, 0.36, 6, 0.17),
      arm: new THREE.CapsuleGeometry(0.095, 0.56, 8, 18).translate(0, -0.28, 0),
      leg: new THREE.CapsuleGeometry(0.13, 0.52, 8, 18).translate(0, -0.26, 0),
    }),
    [],
  );
  return (
    <group>
      <mesh geometry={g.head} material={m} position={[0, 1.73 + 0.03 * Math.abs(look), 0]} rotation={[0, look, 0]} />
      <mesh geometry={g.body} material={m} position={[0, 0.98, 0]} />
      <mesh geometry={g.arm} material={m} position={[-0.43, 1.28, 0]} rotation={[0, 0, -0.1]} />
      <mesh geometry={g.arm} material={m} position={[0.43, 1.28, 0]} rotation={[0, 0, 0.1 + wave]} />
      <mesh geometry={g.leg} material={m} position={[-0.17, 0.66, 0]} />
      <mesh geometry={g.leg} material={m} position={[0.17, 0.66, 0]} />
    </group>
  );
};
export const Pillar3D: React.FC<{ h: number; r?: number; color?: string; body?: string; on?: number }> = ({ h, r = 0.52, color = "#1F7BFF", body = "#7D8CA8", on = 1 }) => {
  const m = usePhys(body, { roughness: 0.4 });
  const lit = useLit(color, 0.35 + 1.1 * on);
  const g = useMemo(() => ({ shaft: new THREE.CylinderGeometry(r * 0.92, r * 0.92, 1, 60).translate(0, 0.5, 0), cap: new THREE.CylinderGeometry(r * 1.06, r * 1.06, 0.1, 60), ring: new THREE.TorusGeometry(r * 0.96, 0.028, 12, 72).rotateX(PI / 2) }), [r]);
  return (
    <group>
      <mesh geometry={g.shaft} material={m} scale={[1, Math.max(0.01, h), 1]} />
      <mesh geometry={g.cap} material={m} position={[0, 0.05, 0]} />
      <mesh geometry={g.cap} material={m} position={[0, h, 0]} />
      <mesh geometry={g.ring} material={lit} position={[0, h - 0.09, 0]} />
      {Array.from({ length: 4 }, (_, i) => (h > 0.35 + i * 0.3 ? <mesh key={i} geometry={g.ring} material={lit} position={[0, 0.2 + i * 0.3, 0]} scale={[0.985, 0.5, 0.985]} /> : null))}
    </group>
  );
};

// ---------------------------------------------------------------- edificio de gobierno
const dome = once(() => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 20; i++) {
    const a = (i / 20) * (PI / 2);
    pts.push(new THREE.Vector2(0.43 * Math.cos(a) + 0.0001, 0.52 * Math.sin(a)));
  }
  return new THREE.LatheGeometry(pts, 48);
});
const pediment = once(() => {
  const s = new THREE.Shape();
  s.moveTo(-0.5, 0);
  s.lineTo(0.5, 0);
  s.lineTo(0, 0.22);
  return new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 });
});
export const Capitol3D: React.FC<{ color?: string; light?: string; on?: number }> = ({ color = "#7E8FB0", light = "#FFC766", on = 1 }) => {
  const m = usePhys(color, { roughness: 0.75, clearcoat: 0, envMapIntensity: 0.45 });
  const win = useLit(light, 0.25 + 1 * on);
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, k: string) => (
    <mesh key={k} position={[x, y + h / 2, z]} material={m}>
      <boxGeometry args={[w, h, d]} />
    </mesh>
  );
  const colAt = (x: number, z: number, y: number, h: number, q: number, k: string) => (
    <mesh key={k} position={[x, y + h / 2, z]} material={m}>
      <cylinderGeometry args={[q * 0.86, q, h, 14]} />
    </mesh>
  );
  return (
    <group>
      {[0, 1, 2].map((i) => box(2.7 - i * 0.14, 0.07, 1.3 - i * 0.12, 0, i * 0.07, 0, `s${i}`))}
      {[-1, 1].map((s) => box(0.72, 0.5, 0.72, s * 0.86, 0.21, -0.06, `w${s}`))}
      {box(1.04, 0.56, 0.86, 0, 0.21, 0, "c")}
      {[-1, 1].map((s) => box(0.8, 0.06, 0.8, s * 0.86, 0.71, -0.06, `e${s}`))}
      {box(1.12, 0.07, 1.02, 0, 0.77, 0.04, "e")}
      {[-0.42, -0.25, -0.085, 0.085, 0.25, 0.42].map((x) => colAt(x, 0.5, 0.21, 0.56, 0.042, `p${x}`))}
      {[-1, 1].flatMap((s) => [-0.24, 0, 0.24].map((x) => colAt(s * 0.86 + x, 0.33, 0.21, 0.5, 0.034, `q${s}${x}`)))}
      <mesh geometry={pediment()} material={m} position={[0, 0.84, 0.42]} />
      {/* ventanas encendidas entre las columnas */}
      {[-0.335, -0.168, 0, 0.168, 0.335].map((x) => (
        <mesh key={x} position={[x, 0.46, 0.436]} material={win}>
          <planeGeometry args={[0.07, 0.3]} />
        </mesh>
      ))}
      {[-1, 1].flatMap((s) =>
        [-0.12, 0.12].map((x) => (
          <mesh key={`${s}${x}`} position={[s * 0.86 + x, 0.45, 0.305]} material={win}>
            <planeGeometry args={[0.08, 0.26]} />
          </mesh>
        )),
      )}
      <mesh position={[0, 0.96, -0.02]} material={m}>
        <cylinderGeometry args={[0.5, 0.52, 0.24, 48]} />
      </mesh>
      <mesh position={[0, 1.2, -0.02]} material={win}>
        <cylinderGeometry args={[0.36, 0.36, 0.26, 40]} />
      </mesh>
      {Array.from({ length: 16 }, (_, i) => colAt(0.42 * Math.cos((i / 16) * PI * 2), 0.42 * Math.sin((i / 16) * PI * 2) - 0.02, 1.08, 0.24, 0.028, `d${i}`))}
      <mesh position={[0, 1.34, -0.02]} material={m}>
        <cylinderGeometry args={[0.47, 0.47, 0.06, 48]} />
      </mesh>
      <mesh geometry={dome()} material={m} position={[0, 1.36, -0.02]} />
      <mesh position={[0, 1.93, -0.02]} material={win}>
        <cylinderGeometry args={[0.07, 0.08, 0.13, 20]} />
      </mesh>
      <mesh position={[0, 2.07, -0.02]} material={m}>
        <coneGeometry args={[0.09, 0.17, 20]} />
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------- torre de servidores y lupa
export const Tower3D: React.FC<{ on?: number; color?: string; ok?: string; seed?: string }> = ({ on = 0, color = "#3D9BFF", ok = "#2ECC71", seed = "tw" }) => {
  const f = useCurrentFrame();
  const g = useMemo(() => ({ box: new RoundedBoxGeometry(0.66, 1.7, 0.66, 4, 0.05).translate(0, 0.85, 0), row: new RoundedBoxGeometry(0.54, 0.105, 0.03, 2, 0.012) }), []);
  const body = useMemo(() => phys("#22304E", { metalness: 0.45, roughness: 0.36 }), []);
  const row = useMemo(() => phys("#3A4C72", { metalness: 0.35, roughness: 0.4 }), []);
  const c = new THREE.Color(color).lerp(new THREE.Color(ok), on);
  const lit = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  const dim = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  lit.color.copy(c).multiplyScalar(1.15);
  dim.color.copy(c).multiplyScalar(0.3);
  const k = Math.floor(f / 4);
  return (
    <group>
      <mesh geometry={g.box} material={body} />
      {Array.from({ length: 10 }, (_, i) => (
        <group key={i} position={[0, 0.17 + i * 0.152, 0.335]}>
          <mesh geometry={g.row} material={row} />
          <mesh position={[-0.12, 0, 0.02]} material={random(`${seed}${i}${k}`) > 0.3 ? lit : dim}>
            <planeGeometry args={[0.2, 0.026]} />
          </mesh>
          <mesh position={[0.18, 0, 0.02]} material={random(`${seed}b${i}${k}`) > 0.45 ? lit : dim}>
            <circleGeometry args={[0.02, 12]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.705, 0]} rotation={[-PI / 2, 0, 0]} material={lit}>
        <ringGeometry args={[0.2, 0.23, 40]} />
      </mesh>
    </group>
  );
};
export const Magnifier3D: React.FC<{ color?: string }> = ({ color = "#8FD0FF" }) => {
  const rim = useMemo(() => phys("#E6ECF7", { metalness: 0.5, roughness: 0.2 }), []);
  const grip = useMemo(() => phys("#1E5BFF", { roughness: 0.3 }), []);
  const lens = useMemo(() => new THREE.MeshPhysicalMaterial({ color, transparent: true, opacity: 0.2, roughness: 0.02, clearcoat: 1, envMapIntensity: 2.2, depthWrite: false, side: THREE.DoubleSide }), [color]);
  const halo = useLit(color, 1.1);
  return (
    <group>
      <mesh material={rim}>
        <torusGeometry args={[0.56, 0.065, 20, 72]} />
      </mesh>
      <mesh material={halo} position={[0, 0, 0.03]}>
        <torusGeometry args={[0.495, 0.012, 10, 72]} />
      </mesh>
      <mesh material={lens} renderOrder={9}>
        <circleGeometry args={[0.5, 56]} />
      </mesh>
      <mesh position={[0, -0.72, 0]} material={rim}>
        <cylinderGeometry args={[0.06, 0.06, 0.22, 24]} />
      </mesh>
      <mesh position={[0, -1.18, 0]} material={grip}>
        <capsuleGeometry args={[0.1, 0.62, 8, 24]} />
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------- esfera de ritmo
export const DIAL_A = (v: number) => PI * 1.2 - v * PI * 1.4; // ángulo de la aguja para v 0-1
export const Dial3D: React.FC<{ v: number; label?: string; color?: string; hot?: string; needle?: string }> = ({ v, label, color = "#39C6FF", hot = "#FF4A3D", needle = "#FFFFFF" }) => {
  const face = useMemo(() => phys("#0F1727", { metalness: 0.35, roughness: 0.4 }), []);
  const mN = usePhys(needle, { emissive: new THREE.Color(needle), emissiveIntensity: 0.35, roughness: 0.3 });
  const pale = useMemo(() => phys("#C9D6EC", { roughness: 0.6, clearcoat: 0.2 }), []);
  const N = 25;
  const ticks = useMemo(() => Array.from({ length: N }, () => new THREE.MeshBasicMaterial({ toneMapped: false })), []);
  const a = new THREE.Color(color);
  const b = new THREE.Color(hot);
  ticks.forEach((m, i) => m.color.copy(a).lerp(b, Math.max(0, (i / (N - 1) - 0.45) / 0.55)).multiplyScalar(i / (N - 1) <= v + 0.01 ? 1.25 : 0.2));
  const ang = DIAL_A(v);
  return (
    <group>
      <mesh rotation={[PI / 2, 0, 0]} material={face}>
        <cylinderGeometry args={[1.08, 1.08, 0.14, 72]} />
      </mesh>
      <mesh material={steel()} position={[0, 0, 0.04]}>
        <torusGeometry args={[1.1, 0.06, 18, 90]} />
      </mesh>
      {ticks.map((m, i) => {
        const t = DIAL_A(i / (N - 1));
        const big = i % 6 === 0;
        return (
          <mesh key={i} position={[Math.cos(t) * 0.87, Math.sin(t) * 0.87, 0.09]} rotation={[0, 0, t]} material={m}>
            <boxGeometry args={[big ? 0.24 : 0.15, big ? 0.06 : 0.04, 0.03]} />
          </mesh>
        );
      })}
      <group rotation={[0, 0, ang]} position={[0, 0, 0.15]}>
        <mesh position={[0.32, 0, 0]} rotation={[0, 0, -PI / 2]} material={mN}>
          <coneGeometry args={[0.055, 0.86, 20]} />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.15]} rotation={[PI / 2, 0, 0]} material={steel()}>
        <cylinderGeometry args={[0.13, 0.15, 0.12, 36]} />
      </mesh>
      {label ? <Text3D text={label} material={pale} mode="none" size={0.2} depth={0.03} bevel={0.006} position={[0, -0.64, 0.1]} /> : null}
    </group>
  );
};

// ---------------------------------------------------------------- móvil con un chat
export const Phone3D: React.FC<{ slug?: string; title?: string; color?: string; lines?: number }> = ({ slug = "openai", title = "CHATGPT", color = "#1F7BFF", lines = 3 }) => {
  const f = useCurrentFrame();
  const g = useMemo(() => ({ body: new RoundedBoxGeometry(1.12, 2.16, 0.13, 6, 0.09), screen: new RoundedBoxGeometry(1.0, 2.02, 0.02, 5, 0.07), me: new RoundedBoxGeometry(0.62, 0.2, 0.03, 4, 0.08), it: new RoundedBoxGeometry(0.74, 0.34, 0.03, 4, 0.08) }), []);
  const body = useMemo(() => phys("#D7DFED", { metalness: 0.55, roughness: 0.24 }), []);
  const scr = useMemo(() => phys("#0B1222", { roughness: 0.25, emissive: new THREE.Color("#0A1730"), emissiveIntensity: 0.8 }), []);
  const mine = useLit(color, 0.85);
  const bub = useMemo(() => new THREE.MeshBasicMaterial({ color: "#26344F", toneMapped: false }), []);
  const ink = useMemo(() => new THREE.MeshBasicMaterial({ color: "#9FB6DC", toneMapped: false }), []);
  const pale = useMemo(() => phys("#DDE8FA", { roughness: 0.6 }), []);
  return (
    <group>
      <mesh geometry={g.body} material={body} />
      <mesh geometry={g.screen} material={scr} position={[0, 0, 0.062]} />
      <group position={[-0.3, 0.8, 0.1]}>
        <BrandLogo3D slug={slug} size={0.22} depth={0.03} color="#F4F8FF" metal={0.1} rough={0.4} />
      </group>
      <Text3D text={title} material={pale} mode="none" size={0.13} depth={0.02} bevel={0.004} position={[0.12, 0.8, 0.09]} />
      {Array.from({ length: lines }, (_, i) => {
        const y = 0.46 - i * 0.62;
        return (
          <group key={i}>
            <mesh geometry={g.me} material={mine} position={[0.15, y, 0.085]} />
            <mesh geometry={g.it} material={bub} position={[-0.09, y - 0.32, 0.085]} />
            {[0, 1].map((j) => (
              <mesh key={j} position={[-0.09 - (j ? 0.1 : 0), y - 0.27 - j * 0.1, 0.104]} material={ink}>
                <planeGeometry args={[(j ? 0.36 : 0.56) * Math.min(1, Math.max(0.05, (f - i * 5) / 12)), 0.035]} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};
export type { V3 };
