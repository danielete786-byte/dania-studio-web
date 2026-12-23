/**
 * KIT 3D «LEYES Y ADUANAS» — para noticias de votaciones, leyes, sanciones, exportaciones y bolsa.
 *   Hemi3D      hemiciclo con N escaños que se encienden según los votos (`yes` 0-N)
 *   Doc3D       documento (ley, contrato, sentencia) con título, renglones y línea de firma
 *   Pen3D       pluma estilográfica: el origen (0,0,0) es la punta
 *   Arrow3D     flecha maciza que baja (bolsa que cae) o sube
 *   GlobePins3D globo con pines y ondas de rastreo (usa Globe3D)
 *   Road3D      carril con bordes de neón que se pierde al fondo
 *   Star3D      estrella maciza de 5 puntas (mira hacia +z), para tapas de chip, medallas o banderas
 * Trucos: el resplandor de World3D quema los blancos -> papel en gris cálido (#A8A494) y sin emisivo.
 */
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Globe3D } from "./agents3d";
import { clamp } from "./lib";
import { Glow3D, makeMaterial, V3 } from "./models3d";
import { Text3D } from "./print3d";

const PI = Math.PI;

/** Escaños en arco repartidos por filas (más escaños cuanto mayor es la fila); el total es exactamente `n`. Orden: de izquierda a derecha. */
export const hemiPlan = (n: number, rows = 9, r0 = 0.62, dr = 0.112) => {
  const rs = Array.from({ length: rows }, (_, i) => r0 + i * dr);
  const sum = rs.reduce((a, b) => a + b, 0);
  const raw = rs.map((r) => (n * r) / sum);
  const cnt = raw.map(Math.floor);
  let left = n - cnt.reduce((a, b) => a + b, 0);
  raw
    .map((v, i) => ({ i, k: v - Math.floor(v) }))
    .sort((a, b) => b.k - a.k)
    .forEach(({ i }) => {
      if (left > 0) {
        cnt[i]++;
        left--;
      }
    });
  const out: { p: V3; a: number }[] = [];
  rs.forEach((r, i) => {
    for (let j = 0; j < cnt[i]; j++) {
      const a = PI - (j / (cnt[i] - 1)) * PI;
      out.push({ p: [Math.cos(a) * r, 0.05 + i * 0.078, -Math.sin(a) * r], a });
    }
  });
  return out.sort((a, b) => b.a - a.a || a.p[1] - b.p[1]);
};
export const Hemi3D: React.FC<{ n: number; yes: number; color?: string; off?: string; pop?: number }> = ({ n, yes, color = "#76E03A", off = "#26332a", pop = 0 }) => {
  const plan = useMemo(() => hemiPlan(n), [n]);
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new RoundedBoxGeometry(0.074, 0.074, 0.05, 2, 0.02), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const cOn = new THREE.Color(color);
    const cOff = new THREE.Color(off);
    const c = new THREE.Color();
    plan.forEach((s, i) => {
      const d = yes - i; // > 0: ya ha votado
      const hot = d > 0 ? Math.max(0, 1 - d / 26) : 0;
      o.position.set(s.p[0], s.p[1] + 0.05 * hot + 0.03 * pop, s.p[2]);
      o.rotation.set(0, Math.atan2(-s.p[0], -s.p[2]) + PI, 0);
      o.scale.setScalar(d > 0 ? 1 + 0.75 * hot + 0.12 * pop : 0.86);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      if (d > 0) c.copy(cOn).multiplyScalar(0.82 + 0.9 * hot + 0.25 * pop);
      else c.copy(cOff);
      m.setColorAt(i, c);
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  const deck = useMemo(() => makeMaterial("dark", "#0b120d"), []);
  return (
    <group>
      {Array.from({ length: 9 }, (_, i) => {
        const r = 0.62 + i * 0.112;
        return (
          <mesh key={i} position={[0, i * 0.078 - 0.02, 0]} rotation={[-PI / 2, 0, 0]} material={deck}>
            <ringGeometry args={[r - 0.056, r + 0.056, 64, 1, 0, PI]} />
          </mesh>
        );
      })}
      <instancedMesh ref={ref} args={[geo, mat, n]} frustumCulled={false} />
    </group>
  );
};

const paper = () => new THREE.MeshPhysicalMaterial({ color: "#A8A494", roughness: 0.95, envMapIntensity: 0.35 });
/** Documento de 2,1 × 2,75 con la base en y = 0. `sign` 0-1 dibuja la línea de firma; `lines` renglones de relleno. */
export const Doc3D: React.FC<{ title: string[]; accent?: string; sign?: number; mark?: number; lines?: number; size?: number }> = ({ title, accent = "#4F7F00", sign = 1, mark = 0, lines = 6, size = 0.158 }) => {
  const g = useMemo(() => new RoundedBoxGeometry(2.1, 2.75, 0.06, 3, 0.03), []);
  const m = useMemo(paper, []);
  const ink = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#10150f", roughness: 0.6 }), []);
  const grey = useMemo(() => new THREE.MeshBasicMaterial({ color: "#6f6d62" }), []);
  const red = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#E0281F", roughness: 0.4, emissive: "#C01810", emissiveIntensity: 0.5 }), []);
  const band = useMemo(() => new THREE.MeshPhysicalMaterial({ color: accent, roughness: 0.4, clearcoat: 0.6 }), [accent]);
  return (
    <group position={[0, 1.375, 0]}>
      <mesh geometry={g} material={m} />
      <mesh position={[0, 1.2, 0.035]} material={band}>
        <boxGeometry args={[1.86, 0.14, 0.02]} />
      </mesh>
      {title.map((t, i) => (
        <Text3D key={t} text={t} material={ink} size={size} depth={0.03} bevel={0.006} mode="none" position={[0, 0.92 - i * size * 1.45, 0.05]} />
      ))}
      {Array.from({ length: lines }, (_, i) => {
        const w = i === lines - 1 ? 1.05 : 1.62 - 0.14 * ((i * 7) % 3);
        return (
          <mesh key={i} position={[-0.86 + w / 2, 0.38 - i * 0.145, 0.035]} material={grey}>
            <boxGeometry args={[w, 0.045, 0.01]} />
          </mesh>
        );
      })}
      <mesh position={[-0.1 - 0.76 * (1 - sign), -0.98, 0.04]} material={ink} scale={[Math.max(0.001, sign), 1, 1]}>
        <boxGeometry args={[1.52, 0.03, 0.02]} />
      </mesh>
      <group position={[-0.76, -0.84, 0.05]} rotation={[0, 0, PI / 4]} scale={sign}>
        {[0, PI / 2].map((r) => (
          <mesh key={r} rotation={[0, 0, r]} material={red}>
            <boxGeometry args={[0.24, 0.05, 0.04]} />
          </mesh>
        ))}
      </group>
      {mark > 0 ? (
        <group position={[0.2, -0.72, 0.1]} scale={mark}>
          <Text3D text="?" material={red} size={0.5} depth={0.1} bevel={0.02} mode="none" />
        </group>
      ) : null}
    </group>
  );
};

/** Pluma: la punta está en el origen y el cuerpo sube por +y (largo ≈ 2). */
export const Pen3D: React.FC<{ accent?: string }> = ({ accent = "#76B900" }) => {
  const body = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#11160f", metalness: 0.3, roughness: 0.18, clearcoat: 1 }), []);
  const gold = useMemo(() => makeMaterial("gold"), []);
  const col = useMemo(() => new THREE.MeshPhysicalMaterial({ color: accent, roughness: 0.25, clearcoat: 1 }), [accent]);
  return (
    <group>
      <mesh position={[0, 0.15, 0]} rotation={[PI, 0, 0]} material={gold}>
        <coneGeometry args={[0.07, 0.3, 28]} />
      </mesh>
      <mesh position={[0, 0.36, 0]} material={body}>
        <cylinderGeometry args={[0.1, 0.07, 0.14, 32]} />
      </mesh>
      <mesh position={[0, 0.45, 0]} material={gold}>
        <cylinderGeometry args={[0.108, 0.108, 0.05, 32]} />
      </mesh>
      <mesh position={[0, 0.98, 0]} material={body}>
        <cylinderGeometry args={[0.115, 0.108, 1.02, 32]} />
      </mesh>
      <mesh position={[0, 1.52, 0]} material={gold}>
        <cylinderGeometry args={[0.122, 0.122, 0.07, 32]} />
      </mesh>
      <mesh position={[0, 1.78, 0]} material={col}>
        <cylinderGeometry args={[0.085, 0.115, 0.46, 32]} />
      </mesh>
      <mesh position={[0, 2.01, 0]} material={gold}>
        <sphereGeometry args={[0.085, 24, 16, 0, PI * 2, 0, PI / 2]} />
      </mesh>
    </group>
  );
};

/** Flecha maciza de 2 de alto centrada en el origen; `down` la pone boca abajo. */
export const Arrow3D: React.FC<{ color?: string; down?: boolean }> = ({ color = "#FF3B30", down = true }) => {
  const g = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.24, 1);
    s.lineTo(0.24, 1);
    s.lineTo(0.24, -0.12);
    s.lineTo(0.62, -0.12);
    s.lineTo(0, -1);
    s.lineTo(-0.62, -0.12);
    s.lineTo(-0.24, -0.12);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.26, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4 }).translate(0, 0, -0.13);
  }, []);
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 1, emissive: color, emissiveIntensity: 0.35 }), [color]);
  return <mesh geometry={g} material={m} rotation={[0, 0, down ? 0 : PI]} />;
};

/** Estrella de 5 puntas de radio `r`, mirando hacia +z. */
export const Star3D: React.FC<{ r?: number; color?: string; depth?: number }> = ({ r = 1, color = "#FFDE00", depth = 0.12 }) => {
  const g = useMemo(() => {
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = PI / 2 + (i * PI) / 5;
      const q = i % 2 ? r * 0.4 : r;
      if (i) s.lineTo(Math.cos(a) * q, Math.sin(a) * q);
      else s.moveTo(Math.cos(a) * q, Math.sin(a) * q);
    }
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3 });
  }, [r, depth]);
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 0.8, emissive: color, emissiveIntensity: 0.25 }), [color]);
  return <mesh geometry={g} material={m} />;
};

/** Pines (latitud, longitud en radianes) sobre Globe3D, con ondas que laten desde su fotograma `at`. */
export const GlobePins3D: React.FC<{ t: number; pins: { lat: number; lon: number; at: number; color?: string }[]; color?: string; on?: number }> = ({ t, pins, color = "#76E03A", on = 1 }) => {
  const frame = useCurrentFrame();
  const list = useMemo(
    () =>
      pins.map((p) => {
        const n = new THREE.Vector3(Math.cos(p.lat) * Math.sin(p.lon), Math.sin(p.lat), Math.cos(p.lat) * Math.cos(p.lon));
        return { ...p, n, q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n) };
      }),
    [pins],
  );
  return (
    <group>
      <Globe3D on={on} color={color} t={t} />
      <group rotation={[0.3, t / 40, 0.12]}>
        {list.map((p, i) => {
          const g = frame - p.at;
          if (g < 0) return null;
          const s = interpolate(g, [0, 5, 9], [0, 1.35, 1], clamp);
          const c = p.color ?? color;
          return (
            <group key={i} position={p.n} quaternion={p.q}>
              <mesh position={[0, 0, 0.13 * s]} rotation={[-PI / 2, 0, 0]} scale={s}>
                <coneGeometry args={[0.055, 0.2, 20]} />
                <meshBasicMaterial color={new THREE.Color(c).multiplyScalar(1.1)} toneMapped={false} />
              </mesh>
              <mesh position={[0, 0, 0.27 * s]} scale={s}>
                <sphereGeometry args={[0.085, 24, 16]} />
                <meshBasicMaterial color={new THREE.Color(c).multiplyScalar(1.25)} toneMapped={false} />
              </mesh>
              {[0, 1].map((k) => {
                const q = (((g - k * 9) % 18) + 18) % 18;
                if (g < k * 9) return null;
                const e = q / 18;
                return (
                  <mesh key={k} position={[0, 0, 0.03]} scale={0.08 + 0.36 * e}>
                    <ringGeometry args={[0.82, 1, 48]} />
                    <meshBasicMaterial color={c} transparent opacity={0.9 * (1 - e)} side={THREE.DoubleSide} toneMapped={false} depthWrite={false} />
                  </mesh>
                );
              })}
            </group>
          );
        })}
      </group>
    </group>
  );
};

/** Carril con bordes de neón y rayas centrales, del fondo hacia la cámara. */
export const Road3D: React.FC<{ w?: number; color?: string; from?: number; to?: number }> = ({ w = 1.35, color = "#76B900", from = -26, to = 3 }) => {
  const L = to - from;
  return (
    <group>
      {[-w, w].map((x) => (
        <mesh key={x} position={[x, 0.02, from + L / 2]}>
          <boxGeometry args={[0.045, 0.03, L]} />
          <meshBasicMaterial color={new THREE.Color(color).multiplyScalar(1.15)} toneMapped={false} />
        </mesh>
      ))}
      {Array.from({ length: Math.floor(L / 1.6) }, (_, i) => (
        <mesh key={i} position={[0, 0.012, to - 0.6 - i * 1.6]}>
          <boxGeometry args={[0.06, 0.012, 0.7]} />
          <meshBasicMaterial color="#8d958c" transparent opacity={0.75} />
        </mesh>
      ))}
      <Glow3D color={color} size={3} position={[0, 0.1, from + 2]} opacity={0.4} />
    </group>
  );
};
