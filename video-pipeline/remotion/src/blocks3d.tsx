/**
 * MUNDO DE BLOQUES EN 3D: ladrillos de juguete, muñecos de bloques (genéricos, sin copiar los de ninguna marca), mazo de
 * juez, escudo de dos caras, burbujas de chat, cadena y arco de verificación (hecho para «Estados Unidos demanda a Roblox»,
 * 23 dic 2026; vale para juegos de construcción, denuncias, juicios, control parental, chats o cuentas).
 *
 * - Brick3D / BrickWall3D / BrickBurst3D: un ladrillo, un muro que se construye (`build` 0-1) y ladrillos que saltan con rebote.
 * - BlockBuddy3D: muñeco de bloques con brazos y piernas que giran; pies en y = 0, 1,95 de alto.
 * - Gavel3D: mazo; el giro se hace en el extremo del mango. GavelBlock3D: la base que golpea.
 * - Shield3D: escudo con una marca de visto delante y una interrogación detrás: al girarlo media vuelta, la promesa se pone en duda.
 * - Chat3D: burbuja de chat. Link3D: cadena que se cierra eslabón a eslabón. AgeGate3D: arco con una línea que escanea.
 */
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { clamp, popSpring } from "./lib";
import { Glow3D, V3 } from "./models3d";
import { Text3D } from "./print3d";

const PI = Math.PI;
/** Colores de juguete (rosa del canal primero). */
export const TOY = ["#FF2E88", "#2FA8FF", "#FFC93C", "#2ECC71", "#F4F6FB", "#8B5CF6"];
const plastic = (color: string, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.36, clearcoat: 0.8, clearcoatRoughness: 0.22, envMapIntensity: 0.6, ...extra });
const usePlastic = (color: string, glow = 0) =>
  useMemo(() => plastic(color, glow ? { emissive: new THREE.Color(color), emissiveIntensity: glow } : {}), [color, glow]);

/** Ladrillo con botones redondos arriba. */
const brickGeo = (w: number, h: number, d: number, nx: number, nz: number) => {
  const parts: THREE.BufferGeometry[] = [new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * 0.07)];
  const r = Math.min(w / nx, d / nz) * 0.3;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) parts.push(new THREE.CylinderGeometry(r, r, h * 0.24, 18).translate(((i + 0.5) / nx - 0.5) * w, h / 2 + h * 0.1, ((j + 0.5) / nz - 0.5) * d).toNonIndexed());
  return mergeGeometries(parts);
};
export const Brick3D: React.FC<{ w?: number; h?: number; d?: number; nx?: number; nz?: number; color?: string; glow?: number }> = ({ w = 1, h = 0.36, d = 0.5, nx = 4, nz = 2, color = TOY[0], glow = 0 }) => {
  const g = useMemo(() => brickGeo(w, h, d, nx, nz), [w, h, d, nx, nz]);
  return <mesh geometry={g} material={usePlastic(color, glow)} />;
};

/** Muro de `cols` × `rows` ladrillos centrado en X, con la base en y = 0. `build` 0-1: caen y encajan fila a fila. */
export const BrickWall3D: React.FC<{ w?: number; h?: number; d?: number; cols?: number; rows?: number; colors?: string[]; build?: number; seed?: string }> = ({ w = 3.2, h = 1.5, d = 0.4, cols = 6, rows = 6, colors = ["#FF2E88", "#FF4C9A", "#E3206F"], build = 1, seed = "w" }) => {
  const bw = w / cols;
  const bh = h / rows;
  const plan = useMemo(() => {
    const out: { x: number; y: number; sx: number; k: number; c: string }[] = [];
    for (let r = 0; r < rows; r++) {
      const odd = r % 2 === 1;
      const n = odd ? cols + 1 : cols;
      for (let c = 0; c < n; c++) {
        const half = odd && (c === 0 || c === cols);
        const x = odd ? (c === 0 ? -w / 2 + bw / 4 : c === cols ? w / 2 - bw / 4 : -w / 2 + c * bw) : -w / 2 + (c + 0.5) * bw;
        out.push({ x, y: (r + 0.5) * bh, sx: half ? 0.5 : 1, k: (r + (c / n) * 0.9) / rows, c: colors[Math.floor(random(`${seed}${r}-${c}`) * colors.length)] });
      }
    }
    return out;
  }, [w, h, cols, rows, seed, colors.join()]); // eslint-disable-line
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => brickGeo(bw * 0.985, bh * 0.97, d, 3, 1), [bw, bh, d]);
  const mat = useMemo(() => plastic("#ffffff"), []);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    plan.forEach((b, i) => {
      const q = Math.max(0, Math.min(1, (build - b.k * 0.78) / 0.22));
      o.position.set(b.x, b.y + (1 - q) * (1 - q) * 1.9, 0);
      o.scale.set(q > 0 ? b.sx : 0.0001, q > 0 ? 1 : 0.0001, q > 0 ? 1 : 0.0001);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, c.set(b.c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, mat, plan.length]} frustumCulled={false} />;
};

/** Ladrillos que saltan desde `origin` en `at`, con gravedad y rebote en y = 0. */
export const BrickBurst3D: React.FC<{ at: number; n?: number; origin?: V3; power?: number; size?: number; colors?: string[]; seed?: string }> = ({ at, n = 46, origin = [0, 0.5, 0.4], power = 1, size = 1, colors = TOY, seed = "bb" }) => {
  const f = useCurrentFrame();
  const t = f - at;
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => brickGeo(0.3 * size, 0.13 * size, 0.17 * size, 3, 2), [size]);
  const mat = useMemo(() => plastic("#ffffff"), []);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const r = (k: string) => random(`${seed}${k}${i}`);
      const a = r("a") * PI * 2;
      const sp = (0.03 + 0.085 * r("s")) * power;
      let x = origin[0];
      let y = origin[1];
      let z = origin[2];
      let vx = Math.cos(a) * sp;
      let vz = Math.sin(a) * sp * 0.7 + 0.03 * power;
      let vy = (0.07 + 0.13 * r("u")) * power;
      let ang = 0;
      let va = (r("w") - 0.5) * 0.7;
      const rest = 0.065 * size;
      for (let s = 0; s < t; s++) {
        x += vx;
        z += vz;
        vy -= 0.0085;
        y += vy;
        ang += va;
        if (y < rest) {
          y = rest;
          vy = Math.abs(vy) > 0.03 ? -vy * 0.42 : 0;
          vx *= 0.66;
          vz *= 0.66;
          va *= 0.5;
        }
      }
      const flat = y <= rest + 0.001 && Math.abs(va) < 0.06;
      o.position.set(x, y, z);
      o.rotation.set(flat ? 0 : ang, ang * 0.7 + i, flat ? 0 : ang * 0.5);
      o.scale.setScalar(t < 0 ? 0.0001 : 1);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, c.set(colors[i % colors.length]));
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  if (t < 0) return null;
  return <instancedMesh ref={ref} args={[geo, mat, n]} frustumCulled={false} />;
};

/** Muñeco de bloques genérico. Brazos `[x, z]` en radianes (x negativo: hacia delante y arriba); `legs`: zancada. */
export const BlockBuddy3D: React.FC<{ shirt?: string; pants?: string; skin?: string; hair?: string; cap?: string; armL?: [number, number]; armR?: [number, number]; legs?: number; head?: V3; hold?: React.ReactNode }> = ({
  shirt = TOY[0],
  pants = "#2B3558",
  skin = "#FFCF9E",
  hair = "#3A2418",
  cap,
  armL = [0, 0],
  armR = [0, 0],
  legs = 0,
  head = [0, 0, 0],
  hold,
}) => {
  const g = useMemo(
    () => ({
      head: new RoundedBoxGeometry(0.58, 0.54, 0.54, 4, 0.13),
      torso: new RoundedBoxGeometry(0.76, 0.76, 0.4, 3, 0.05),
      arm: new RoundedBoxGeometry(0.25, 0.56, 0.3, 3, 0.05).translate(0, -0.24, 0),
      hand: new RoundedBoxGeometry(0.24, 0.16, 0.28, 3, 0.05).translate(0, -0.6, 0),
      leg: new RoundedBoxGeometry(0.355, 0.68, 0.36, 3, 0.05).translate(0, -0.33, 0),
      eye: new THREE.CapsuleGeometry(0.034, 0.06, 6, 14),
      smile: new THREE.TorusGeometry(0.12, 0.018, 10, 24, PI * 0.8).rotateZ(PI * 1.1),
      hair: new RoundedBoxGeometry(0.64, 0.2, 0.6, 3, 0.07),
      fringe: new RoundedBoxGeometry(0.62, 0.12, 0.1, 3, 0.04),
      visor: new RoundedBoxGeometry(0.5, 0.05, 0.3, 3, 0.02),
    }),
    [],
  );
  const mShirt = usePlastic(shirt);
  const mPants = usePlastic(pants);
  const mSkin = usePlastic(skin);
  const mHair = usePlastic(cap ?? hair);
  const ink = useMemo(() => new THREE.MeshBasicMaterial({ color: "#1b1020" }), []);
  const arm = (side: 1 | -1, r: [number, number]) => (
    <group position={[side * 0.515, 1.34, 0]} rotation={[r[0], 0, side * r[1]]}>
      <mesh geometry={g.arm} material={mShirt} />
      <mesh geometry={g.hand} material={mSkin} />
    </group>
  );
  return (
    <group>
      {([1, -1] as const).map((s) => (
        <mesh key={s} geometry={g.leg} material={mPants} position={[s * 0.19, 0.67, 0]} rotation={[s * legs, 0, 0]} />
      ))}
      <mesh geometry={g.torso} material={mShirt} position={[0, 1.04, 0]} />
      {arm(-1, armL)}
      {arm(1, armR)}
      <group position={[0, 1.43, 0]} rotation={head}>
        <mesh geometry={g.head} material={mSkin} position={[0, 0.28, 0]} />
        <mesh geometry={g.eye} material={ink} position={[-0.115, 0.33, 0.268]} />
        <mesh geometry={g.eye} material={ink} position={[0.115, 0.33, 0.268]} />
        <mesh geometry={g.smile} material={ink} position={[0, 0.24, 0.268]} />
        <mesh geometry={g.hair} material={mHair} position={[0, 0.52, -0.01]} />
        {cap ? <mesh geometry={g.visor} material={mHair} position={[0, 0.47, 0.38]} /> : <mesh geometry={g.fringe} material={mHair} position={[0, 0.47, 0.27]} />}
      </group>
      {hold ? <group position={[0, 1.02, 0.6]}>{hold}</group> : null}
    </group>
  );
};

/** Mazo de juez: el extremo del mango está en el origen y la cabeza en x = 2; con giro 0 golpea en y = -0.56. */
export const Gavel3D: React.FC<{ wood?: string; band?: string }> = ({ wood = "#8E4A22", band = "#F7B733" }) => {
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ color: wood, roughness: 0.38, clearcoat: 0.9, clearcoatRoughness: 0.2, envMapIntensity: 0.7 }), [wood]);
  const gold = useMemo(() => new THREE.MeshPhysicalMaterial({ color: band, roughness: 0.25, metalness: 0.75, clearcoat: 1, envMapIntensity: 1 }), [band]);
  const cyl = (r: number, h: number, y: number, mat: THREE.Material, key: string) => (
    <mesh key={key} position={[2, y, 0]} material={mat}>
      <cylinderGeometry args={[r, r, h, 48]} />
    </mesh>
  );
  return (
    <group>
      <mesh position={[0.92, 0, 0]} rotation={[0, 0, PI / 2]} material={m}>
        <cylinderGeometry args={[0.075, 0.1, 1.84, 28]} />
      </mesh>
      <mesh position={[0.02, 0, 0]} material={gold}>
        <sphereGeometry args={[0.125, 28, 20]} />
      </mesh>
      {cyl(0.31, 0.78, 0, m, "a")}
      {cyl(0.345, 0.09, 0.3, gold, "b")}
      {cyl(0.345, 0.09, -0.3, gold, "c")}
      {cyl(0.37, 0.18, 0.46, m, "d")}
      {cyl(0.37, 0.18, -0.46, m, "e")}
    </group>
  );
};
export const GavelBlock3D: React.FC<{ wood?: string }> = ({ wood = "#6E3517" }) => {
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ color: wood, roughness: 0.4, clearcoat: 0.8, envMapIntensity: 0.6 }), [wood]);
  return (
    <group>
      <mesh position={[0, 0.06, 0]} material={m}>
        <cylinderGeometry args={[0.66, 0.72, 0.12, 56]} />
      </mesh>
      <mesh position={[0, 0.16, 0]} material={m}>
        <cylinderGeometry args={[0.54, 0.6, 0.1, 56]} />
      </mesh>
    </group>
  );
};

const shieldShape = (k: number) => {
  const s = new THREE.Shape();
  s.moveTo(0, 1.12 * k);
  s.bezierCurveTo(0.3 * k, 0.94 * k, 0.62 * k, 0.86 * k, 0.94 * k, 0.86 * k);
  s.lineTo(0.94 * k, 0.05 * k);
  s.bezierCurveTo(0.94 * k, -0.56 * k, 0.5 * k, -0.96 * k, 0, -1.22 * k);
  s.bezierCurveTo(-0.5 * k, -0.96 * k, -0.94 * k, -0.56 * k, -0.94 * k, 0.05 * k);
  s.lineTo(-0.94 * k, 0.86 * k);
  s.bezierCurveTo(-0.62 * k, 0.86 * k, -0.3 * k, 0.94 * k, 0, 1.12 * k);
  return s;
};
/** Marca de visto en 3D, centrada. */
export const Check3D: React.FC<{ color?: string; s?: number }> = ({ color = "#ffffff", s = 1 }) => {
  const m = useMemo(() => plastic(color, { emissive: new THREE.Color(color), emissiveIntensity: 0.35 }), [color]);
  const [a, b] = useMemo(() => [new RoundedBoxGeometry(0.2, 0.62, 0.14, 3, 0.05), new RoundedBoxGeometry(0.2, 1.12, 0.14, 3, 0.05)], []);
  return (
    <group scale={s}>
      <mesh geometry={a} material={m} position={[-0.32, -0.12, 0]} rotation={[0, 0, 0.78]} />
      <mesh geometry={b} material={m} position={[0.2, 0.08, 0]} rotation={[0, 0, -0.62]} />
    </group>
  );
};
/** Escudo de 2 × 2,3 centrado: delante, marca de visto sobre `color`; detrás, «?» sobre `back`. */
export const Shield3D: React.FC<{ color?: string; back?: string; rim?: string }> = ({ color = "#2ECC71", back = "#E3263A", rim = "#F4F6FB" }) => {
  const [outer, inner] = useMemo(
    () => [
      new THREE.ExtrudeGeometry(shieldShape(1), { depth: 0.16, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4, curveSegments: 24 }).translate(0, 0, -0.08),
      new THREE.ExtrudeGeometry(shieldShape(0.83), { depth: 0.03, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 24 }),
    ],
    [],
  );
  const mRim = usePlastic(rim);
  const mF = usePlastic(color, 0.25);
  const mB = usePlastic(back, 0.3);
  const white = useMemo(() => plastic("#ffffff", { emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.3 }), []);
  return (
    <group>
      <mesh geometry={outer} material={mRim} />
      <mesh geometry={inner} material={mF} position={[0, 0, 0.13]} />
      <group position={[0, 0, 0.25]}>
        <Check3D />
      </group>
      <group rotation={[0, PI, 0]}>
        <mesh geometry={inner} material={mB} position={[0, 0, 0.13]} />
        <Text3D text="?" material={white} mode="none" size={1.25} depth={0.12} bevel={0.02} position={[0, 0.02, 0.24]} />
      </group>
    </group>
  );
};

/** Burbuja de chat de 1,5 × 1 centrada, con tres puntos. */
export const Chat3D: React.FC<{ color?: string; dots?: string; glow?: number }> = ({ color = "#F4F6FB", dots = "#FF2E88", glow = 0 }) => {
  const g = useMemo(() => {
    const s = new THREE.Shape();
    const [w, h, r] = [0.75, 0.42, 0.24];
    s.moveTo(-w + r, h);
    s.lineTo(w - r, h);
    s.quadraticCurveTo(w, h, w, h - r);
    s.lineTo(w, -h + r);
    s.quadraticCurveTo(w, -h, w - r, -h);
    s.lineTo(-0.1, -h);
    s.lineTo(-0.44, -h - 0.3);
    s.lineTo(-0.42, -h);
    s.lineTo(-w + r, -h);
    s.quadraticCurveTo(-w, -h, -w, -h + r);
    s.lineTo(-w, h - r);
    s.quadraticCurveTo(-w, h, -w + r, h);
    return new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4, curveSegments: 14 }).translate(0, 0, -0.07);
  }, []);
  const mD = useMemo(() => plastic(dots, { emissive: new THREE.Color(dots), emissiveIntensity: 0.35 }), [dots]);
  return (
    <group>
      <mesh geometry={g} material={usePlastic(color, glow)} />
      {[-0.34, 0, 0.34].map((x) => (
        <mesh key={x} position={[x, 0, 0.14]} material={mD}>
          <sphereGeometry args={[0.095, 20, 14]} />
        </mesh>
      ))}
    </group>
  );
};

/** Cadena horizontal de `n` eslabones centrada: aparecen desde los extremos y el del centro cierra en `at`. */
export const Link3D: React.FC<{ at: number; n?: number; r?: number; color?: string }> = ({ at, n = 5, r = 0.17, color = "#FFC93C" }) => {
  const f = useCurrentFrame();
  const geo = useMemo(() => new THREE.TorusGeometry(r, r * 0.3, 14, 40).scale(1.45, 1, 1), [r]);
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ color, roughness: 0.22, metalness: 0.7, clearcoat: 1, emissive: new THREE.Color(color), envMapIntensity: 1 }), [color]);
  m.emissiveIntensity = 0.12 + (f >= at ? 0.9 * Math.exp(-(f - at) / 9) + 0.2 : 0);
  const mid = (n - 1) / 2;
  const step = r * 2.05;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const far = Math.abs(i - mid) / mid; // 1 en los extremos, 0 en el centro
        const t0 = at - 3 - Math.round((far * mid + 0) * 4);
        const s = popSpring(f, 30, t0);
        if (f < t0) return null;
        const drop = i === mid ? interpolate(f, [at - 4, at], [0.5, 0], clamp) : 0;
        return <mesh key={i} geometry={geo} material={m} position={[(i - mid) * step, drop, 0]} rotation={[i % 2 ? PI / 2.2 : 0.2, 0, 0]} scale={s} />;
      })}
      {f >= at ? <Glow3D color={color} size={2.2} position={[0, 0, 0.1]} opacity={0.75 * Math.exp(-(f - at) / 16) + 0.15} /> : null}
    </group>
  );
};

/** Arco de ladrillos de 2,5 de ancho; `scan` 0-1 baja la línea de luz; `ok` 0-1 lo pasa del color de aviso al verde. */
export const AgeGate3D: React.FC<{ scan?: number; ok?: number; color?: string; good?: string; h?: number }> = ({ scan = 0, ok = 0, color = "#FF2E88", good = "#2ECC71", h = 2.7 }) => {
  const [post, beam, foot] = useMemo(() => [brickGeo(0.36, h / 6, 0.5, 1, 1), brickGeo(2.86, 0.42, 0.56, 9, 2), brickGeo(0.62, 0.16, 0.8, 2, 2)], [h]);
  const white = usePlastic("#E9ECF5");
  const dark = usePlastic("#39304A");
  const lit = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  lit.color.set(color).lerp(new THREE.Color(good), ok).multiplyScalar(1.5);
  const y = h - 0.12 - scan * (h - 0.35);
  return (
    <group>
      {[-1.18, 1.18].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh geometry={foot} material={dark} position={[0, 0.08, 0]} />
          {Array.from({ length: 6 }, (_, i) => (
            <mesh key={i} geometry={post} material={i % 2 ? dark : white} position={[0, 0.16 + (i + 0.5) * (h / 6), 0]} />
          ))}
          <mesh position={[x > 0 ? -0.2 : 0.2, h / 2 + 0.16, 0.12]} material={lit}>
            <boxGeometry args={[0.03, h * 0.92, 0.06]} />
          </mesh>
        </group>
      ))}
      <mesh geometry={beam} material={white} position={[0, h + 0.37, 0]} />
      <mesh position={[0, h + 0.36, 0.3]} material={lit}>
        <boxGeometry args={[2.3, 0.05, 0.03]} />
      </mesh>
      {scan > 0 && scan < 1 ? (
        <group position={[0, y + 0.16, 0.42]}>
          <mesh material={lit}>
            <boxGeometry args={[1.98, 0.035, 0.03]} />
          </mesh>
          <Glow3D color={color} size={2.6} position={[0, 0, 0.05]} opacity={0.55} />
        </group>
      ) : null}
    </group>
  );
};
