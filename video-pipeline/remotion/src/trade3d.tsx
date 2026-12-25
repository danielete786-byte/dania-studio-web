/**
 * KIT 3D «GUERRA COMERCIAL» — para noticias de aranceles, minerales, chips entre países, plazos y negociaciones.
 *   Magnet3D     imán de herradura con polos N y S (`on` 0-1: arcos de fuerza)   centrado, 2 de ancho, abierto hacia −y
 *   Ore3D        roca oscura con cristales de colores (tierras raras)             base en y = 0, ~1,7 de ancho
 *   ECar3D       coche eléctrico pequeño                                          ruedas en y = 0, mira a +x, 2,5 de largo
 *   Calendar3D   calendario de taco: las hojas saltan hasta la última              base en y = 0, 1,7 × 2
 *   King3D       rey de ajedrez                                                    base en y = 0, ~2,2 de alto
 *   Board3D      trozo de tablero de ajedrez                                       cara de arriba en y = 0
 *   Seal3D       sello oficial con cintas y estrella                              centrado, radio 1, mira a +z
 *   Call3D       móvil en plena llamada, con ondas de voz (Waves3D: arcos)          centrado, 1,1 × 2,1
 *   Mobile3D     móvil con apps de colores (sin marca)                             centrado, 1,1 × 2,1
 *   Warn3D       señal triangular de aviso                                         centrada, ~1 de alto
 *   Shop3D       puesto de tienda con toldo; `children` va en el mostrador         base en y = 0, 2,6 de ancho y ~2,3 de alto
 */
import React, { useMemo } from "react";
import { Easing, interpolate, random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Star3D } from "./gov3d";
import { Text3D } from "./print3d";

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

// ---------------------------------------------------------------- imán
const RO = 1; // radio de fuera
const RI = 0.5; // radio de dentro
const LEG = 0.62; // largo de las patas de color
const TIP = 0.34; // puntas de acero
const archGeo = once(() => {
  const s = new THREE.Shape();
  s.moveTo(-RO, -LEG);
  s.lineTo(-RO, 0);
  s.absarc(0, 0, RO, PI, 0, true);
  s.lineTo(RO, -LEG);
  s.lineTo(RI, -LEG);
  s.lineTo(RI, 0);
  s.absarc(0, 0, RI, 0, PI, false);
  s.lineTo(-RI, -LEG);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 5, curveSegments: 48 });
  g.translate(0, 0, -0.2);
  return g;
});
const tipGeo = once(() => new RoundedBoxGeometry(RO - RI + 0.1, TIP, 0.52, 4, 0.05));
/** Curvas de fuerza entre los dos polos (y hacia abajo). */
const fieldGeo = once(() =>
  [0.16, 0.42, 0.74].map((d) => {
    const y0 = -LEG - TIP - 0.05;
    const c = new THREE.CubicBezierCurve3(new THREE.Vector3(-0.75, y0, 0), new THREE.Vector3(-0.72, y0 - d * 1.5, 0), new THREE.Vector3(0.72, y0 - d * 1.5, 0), new THREE.Vector3(0.75, y0, 0));
    return { c, g: new THREE.TubeGeometry(c, 40, 0.018, 8) };
  }),
);
export const Magnet3D: React.FC<{ on?: number; color?: string; blue?: string; light?: string; letters?: boolean }> = ({ on = 1, color = "#D8231D", blue, light = "#FFB9A8", letters = true }) => {
  const f = useCurrentFrame();
  const body = usePhys(color, { roughness: 0.26, clearcoat: 1 });
  const steel = useMemo(() => phys("#9AA6B8", { metalness: 0.85, roughness: 0.24 }), []);
  const ink = useMemo(() => phys("#C9C4C4", { roughness: 0.5 }), []);
  const other = usePhys(blue ?? color, { roughness: 0.26, clearcoat: 1 });
  return (
    <group>
      <mesh geometry={archGeo()} material={body} />
      {blue ? (
        <mesh position={[(RO + RI) / 2, -LEG / 2 - 0.02, 0]} material={other}>
          <boxGeometry args={[RO - RI + 0.13, LEG, 0.54]} />
        </mesh>
      ) : null}
      {[-1, 1].map((s) => (
        <group key={s} position={[(s * (RO + RI)) / 2, 0, 0]}>
          <mesh geometry={tipGeo()} material={steel} position={[0, -LEG - TIP / 2 - 0.03, 0]} />
          {letters ? <Text3D text={s < 0 ? "N" : "S"} material={ink} mode="none" size={0.3} depth={0.05} bevel={0.008} position={[0, -LEG / 2 + 0.04, 0.29]} /> : null}
        </group>
      ))}
      {on > 0.01
        ? fieldGeo().map(({ c, g }, i) => {
            const p = (f / 16 + i * 0.31) % 1;
            const q = c.getPoint(p);
            const q2 = c.getPoint(1 - ((p + 0.4) % 1));
            return (
              <group key={i}>
                <mesh geometry={g} renderOrder={3}>
                  <meshBasicMaterial color={light} transparent opacity={on * (0.75 - i * 0.17) * (0.7 + 0.3 * Math.sin(f / 3 + i))} toneMapped={false} depthWrite={false} />
                </mesh>
                {[q, q2].map((v, k) => (
                  <mesh key={k} position={v} scale={on} renderOrder={4}>
                    <sphereGeometry args={[0.042, 12, 10]} />
                    <meshBasicMaterial color="#FFF3EC" toneMapped={false} transparent />
                  </mesh>
                ))}
              </group>
            );
          })
        : null}
    </group>
  );
};

// ---------------------------------------------------------------- roca con cristales
const rockGeo = once(() => {
  const g = new THREE.IcosahedronGeometry(1, 6).toNonIndexed();
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = Math.sin(v.x * 3.1 + 1.3) * Math.cos(v.y * 2.7) * 0.15 + Math.sin(v.z * 5.3 + v.x * 2) * 0.07 + Math.cos(v.y * 6.1 - v.z * 3) * 0.05 + Math.sin(v.x * 11 + v.y * 9) * Math.cos(v.z * 12) * 0.035;
    v.multiplyScalar(1 + n);
    v.y = v.y < -0.42 ? -0.42 : v.y * 0.78;
    p.setXYZ(i, v.x * 0.86, v.y + 0.42, v.z * 0.7);
  }
  g.computeVertexNormals();
  return g;
});
const crystalGeo = once(() => {
  const g = new THREE.LatheGeometry([new THREE.Vector2(0.001, 0), new THREE.Vector2(0.13, 0), new THREE.Vector2(0.15, 0.62), new THREE.Vector2(0.001, 0.92)], 6).toNonIndexed();
  g.computeVertexNormals();
  return g;
});
const CRYS: [number, number, number, number, number, number, number][] = [
  // x, y, z, inclinación x, inclinación z, tamaño, color — un penacho arriba y dos racimos delante
  [0.0, 0.66, 0.02, 0.05, 0.02, 1.16, 0],
  [-0.17, 0.62, 0.1, 0.16, 0.34, 1.0, 1],
  [0.18, 0.61, 0.08, 0.12, -0.36, 1.04, 2],
  [0.04, 0.56, 0.26, 0.55, -0.06, 0.86, 1],
  [-0.34, 0.52, 0.14, 0.25, 0.74, 0.86, 0],
  [0.37, 0.5, 0.1, 0.2, -0.78, 0.88, 0],
  [-0.44, 0.3, 0.38, 0.9, 0.5, 0.8, 2],
  [-0.3, 0.26, 0.47, 1.12, 0.2, 0.64, 1],
  [-0.56, 0.27, 0.28, 0.75, 0.95, 0.62, 0],
  [0.43, 0.3, 0.36, 0.9, -0.5, 0.84, 1],
  [0.28, 0.25, 0.48, 1.15, -0.16, 0.64, 0],
  [0.57, 0.26, 0.24, 0.65, -1.0, 0.64, 2],
];
export const Ore3D: React.FC<{ colors?: [string, string, string]; glow?: number }> = ({ colors = ["#C41E16", "#0E9488", "#D9820E"], glow = 0.6 }) => {
  const f = useCurrentFrame();
  const rock = useMemo(() => phys("#39302F", { roughness: 0.85, clearcoat: 0.1, envMapIntensity: 0.5, flatShading: true }), []);
  const cs = useMemo(() => colors.map((c) => phys(c, { roughness: 0.26, clearcoat: 0.7, emissive: new THREE.Color(c), envMapIntensity: 0.6, flatShading: true })), [colors.join()]);
  cs.forEach((m, i) => (m.emissiveIntensity = glow * (0.55 + 0.25 * Math.sin(f / 7 + i * 2))));
  return (
    <group>
      <mesh geometry={rockGeo()} material={rock} />
      {CRYS.map(([x, y, z, rx, rz, s, c], i) => (
        <mesh key={i} geometry={crystalGeo()} material={cs[c]} position={[x, y - 0.08, z]} rotation={[rx, i, rz]} scale={s} />
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- coche eléctrico
const carGeo = once(() => {
  const s = new THREE.Shape();
  s.moveTo(-1.18, 0.24);
  s.quadraticCurveTo(-1.26, 0.5, -1.16, 0.66);
  s.quadraticCurveTo(-0.96, 0.74, -0.82, 0.78);
  s.bezierCurveTo(-0.56, 1.1, -0.3, 1.16, 0.02, 1.15);
  s.bezierCurveTo(0.34, 1.13, 0.5, 0.9, 0.72, 0.74);
  s.quadraticCurveTo(1.1, 0.68, 1.2, 0.52);
  s.quadraticCurveTo(1.27, 0.36, 1.18, 0.24);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.86, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.07, bevelSegments: 7, curveSegments: 24 });
  g.translate(0, 0, -0.43);
  return g;
});
const glassGeo = once(() => {
  const s = new THREE.Shape();
  s.moveTo(-0.72, 0.8);
  s.bezierCurveTo(-0.5, 1.06, -0.28, 1.1, 0.02, 1.09);
  s.bezierCurveTo(0.28, 1.07, 0.42, 0.92, 0.58, 0.79);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 1.13, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.02, bevelSegments: 2, curveSegments: 20 });
  g.translate(0, 0, -0.565);
  return g;
});
const boltGeo = (d: number) => {
  const s = new THREE.Shape();
  ([[0.08, 0.5], [-0.26, -0.06], [-0.03, -0.06], [-0.1, -0.5], [0.26, 0.1], [0.03, 0.1]] as [number, number][]).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2 });
};
const carBolt = once(() => boltGeo(0.03));
export const ECar3D: React.FC<{ color?: string; spin?: number }> = ({ color = "#1450B8", spin = 0 }) => {
  const paint = usePhys(color, { roughness: 0.22, clearcoat: 1 });
  const glass = useMemo(() => phys("#0A111C", { roughness: 0.2, clearcoat: 0.6, envMapIntensity: 0.45 }), []);
  const tyre = useMemo(() => phys("#14161B", { roughness: 0.8, clearcoat: 0 }), []);
  const rim = useMemo(() => phys("#AEB8C8", { metalness: 0.8, roughness: 0.25 }), []);
  const lamp = useLit("#FFF1C9", 1.05);
  const back = useLit("#FF3B30", 0.9);
  const bolt = useMemo(() => phys("#F2B52E", { roughness: 0.3, emissive: new THREE.Color("#8A5200"), emissiveIntensity: 0.5 }), []);
  return (
    <group>
      <mesh geometry={carGeo()} material={paint} />
      <mesh geometry={glassGeo()} material={glass} />
      <mesh position={[-0.06, 0.94, 0]} material={paint}>
        <boxGeometry args={[0.07, 0.36, 1.17]} />
      </mesh>
      {[-0.72, 0.72].flatMap((x) =>
        [-1, 1].map((s) => (
          <group key={`${x}${s}`} position={[x, 0.25, s * 0.47]} rotation={[PI / 2, 0, 0]}>
            <mesh material={tyre}>
              <cylinderGeometry args={[0.25, 0.25, 0.2, 32]} />
            </mesh>
            <mesh material={rim} position={[0, s * 0.06, 0]}>
              <cylinderGeometry args={[0.16, 0.16, 0.12, 24]} />
            </mesh>
            {[0, 1, 2].map((k) => (
              <mesh key={k} material={tyre} position={[0, s * 0.121, 0]} rotation={[0, (k * PI) / 3 + spin, 0]}>
                <boxGeometry args={[0.27, 0.01, 0.034]} />
              </mesh>
            ))}
          </group>
        )),
      )}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh material={lamp} position={[1.2, 0.54, s * 0.34]} rotation={[0, 0, -0.35]}>
            <boxGeometry args={[0.08, 0.1, 0.22]} />
          </mesh>
          <mesh material={back} position={[-1.22, 0.56, s * 0.34]}>
            <boxGeometry args={[0.06, 0.09, 0.2]} />
          </mesh>
          <mesh geometry={carBolt()} material={bolt} position={[-0.02, 0.52, s * 0.56 - (s < 0 ? 0.03 : 0)]} scale={0.42} />
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- calendario
const pageGeo = once(() => new RoundedBoxGeometry(1.6, 1.5, 0.018, 2, 0.008));
const sheet = once(() => phys("#B4AFA2", { roughness: 0.9, clearcoat: 0, envMapIntensity: 0.35, side: THREE.DoubleSide }));
const sheetInk = once(() => phys("#1B2130", { roughness: 0.6 }));
/** `days`: [mes, día] de cada hoja; `at`: fotograma en que salta cada hoja (una menos que hojas). La última queda y late. */
export const Calendar3D: React.FC<{ days: [string, string][]; at: number[]; color?: string; last?: string }> = ({ days, at, color = "#1F5FD0", last = "#D8231D" }) => {
  const f = useCurrentFrame();
  const head = usePhys(color, { roughness: 0.3 });
  const red = usePhys(last, { roughness: 0.32, clearcoat: 1 });
  const steel = useMemo(() => phys("#9AA6B8", { metalness: 0.85, roughness: 0.24 }), []);
  const base = useMemo(() => phys("#2A3040", { roughness: 0.5 }), []);
  const pale = useMemo(() => phys("#C6C9D2", { roughness: 0.6 }), []);
  const k = at.filter((t) => f >= t).length; // hojas ya arrancadas
  const page = (i: number) => {
    const end = i === days.length - 1;
    return (
      <>
        <mesh geometry={pageGeo()} material={sheet()} />
        <Text3D text={days[i][0]} material={end ? red : sheetInk()} mode="none" size={0.24} depth={0.03} bevel={0.005} position={[0, 0.5, 0.02]} />
        <Text3D text={days[i][1]} material={end ? red : sheetInk()} mode="none" size={0.72} depth={0.05} bevel={0.01} position={[0, -0.16, 0.025]} />
      </>
    );
  };
  return (
    <group>
      <mesh position={[0, 0.06, 0]} material={base}>
        <boxGeometry args={[1.84, 0.12, 0.7]} />
      </mesh>
      <group position={[0, 0.1, 0]} rotation={[-0.12, 0, 0]}>
        <mesh position={[0, 0.98, -0.1]} material={base}>
          <boxGeometry args={[1.72, 1.96, 0.1]} />
        </mesh>
        <mesh position={[0, 0.8, -0.01]} material={sheet()}>
          <boxGeometry args={[1.6, 1.5, 0.1]} />
        </mesh>
        <mesh position={[0, 1.74, 0.02]} material={head}>
          <boxGeometry args={[1.72, 0.4, 0.22]} />
        </mesh>
        <Text3D text="PLAZO" material={pale} mode="none" size={0.2} depth={0.03} bevel={0.005} position={[0, 1.72, 0.14]} />
        {[-0.5, 0.5].map((x) => (
          <mesh key={x} position={[x, 1.96, 0.02]} rotation={[0, PI / 2, 0]} material={steel}>
            <torusGeometry args={[0.12, 0.028, 12, 28]} />
          </mesh>
        ))}
        {/* la hoja de debajo */}
        {k < days.length ? <group position={[0, 0.8, 0.055]}>{page(k)}</group> : null}
        {/* las hojas que salen volando */}
        {at.map((t, i) => {
          const q = interpolate(f, [t, t + 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          if (f < t || q >= 1) return null;
          const lift = Easing.out(Easing.quad)(Math.min(1, q * 1.7));
          const side = random(`cal${i}`) - 0.5;
          return (
            <group key={i} position={[side * 3.4 * q, 1.52 + 1.3 * q, 0.17 + 1.5 * q]} rotation={[-lift * 1.9, side * 1.8 * q, side * 2.2 * q]}>
              <group position={[0, -0.72, 0]} scale={1 - 0.35 * q}>
                {page(i)}
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- ajedrez
const kingGeo = once(() => {
  const P: [number, number][] = [[0.001, 0], [0.56, 0], [0.58, 0.06], [0.58, 0.14], [0.5, 0.2], [0.46, 0.27], [0.49, 0.32], [0.46, 0.38], [0.33, 0.48], [0.25, 0.68], [0.21, 0.95], [0.2, 1.16], [0.24, 1.26], [0.36, 1.31], [0.36, 1.37], [0.25, 1.41], [0.25, 1.47], [0.31, 1.62], [0.37, 1.8], [0.36, 1.86], [0.26, 1.9], [0.12, 1.97], [0.001, 1.99]];
  const c = new THREE.SplineCurve(P.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.LatheGeometry(c.getPoints(150).map((p) => new THREE.Vector2(Math.max(0.001, p.x), p.y)), 64);
});
export const King3D: React.FC<{ color?: string; band?: string; children?: React.ReactNode }> = ({ color = "#1F5FD0", band = "#D7A036", children }) => {
  const m = usePhys(color, { roughness: 0.24, clearcoat: 1 });
  const gold = usePhys(band, { metalness: 0.75, roughness: 0.28 });
  return (
    <group>
      <mesh geometry={kingGeo()} material={m} />
      {[[0.5, 0.29], [0.335, 1.34]].map(([r, y]) => (
        <mesh key={y} position={[0, y, 0]} rotation={[PI / 2, 0, 0]} material={gold}>
          <torusGeometry args={[r, 0.035, 12, 56]} />
        </mesh>
      ))}
      <mesh position={[0, 2.16, 0]} material={gold}>
        <boxGeometry args={[0.11, 0.38, 0.1]} />
      </mesh>
      <mesh position={[0, 2.2, 0]} material={gold}>
        <boxGeometry args={[0.32, 0.11, 0.1]} />
      </mesh>
      {children}
    </group>
  );
};
export const Board3D: React.FC<{ n?: number; m?: number; size?: number; dark?: string; light?: string }> = ({ n = 8, m = 5, size = 0.62, dark = "#0E1730", light = "#3A4C78" }) => {
  const [a, b] = [usePhys(dark, { roughness: 0.3 }), usePhys(light, { roughness: 0.3 })];
  const g = useMemo(() => new RoundedBoxGeometry(size * 0.985, 0.1, size * 0.985, 2, 0.02), [size]);
  return (
    <group>
      {Array.from({ length: n * m }, (_, i) => {
        const [x, z] = [i % n, Math.floor(i / n)];
        return <mesh key={i} geometry={g} material={(x + z) % 2 ? a : b} position={[(x - (n - 1) / 2) * size, -0.05, (z - (m - 1) / 2) * size]} />;
      })}
    </group>
  );
};

// ---------------------------------------------------------------- sello oficial
const sealGeo = once(() => {
  const s = new THREE.Shape();
  const N = 28;
  for (let i = 0; i <= N * 8; i++) {
    const a = (i / (N * 8)) * PI * 2;
    const r = 0.955 + 0.045 * Math.cos(a * N);
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 });
});
const tailGeo = once(() => {
  const s = new THREE.Shape();
  ([[-0.26, 0], [0.26, 0], [0.26, -1.35], [0, -1.12], [-0.26, -1.35]] as [number, number][]).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false });
});
export const Seal3D: React.FC<{ color?: string; ribbon?: string }> = ({ color = "#B07A1E", ribbon = "#1F5FD0" }) => {
  const gold = usePhys(color, { metalness: 0.4, roughness: 0.4, clearcoat: 0.4 });
  const rib = useMemo(() => phys(ribbon, { roughness: 0.55, clearcoat: 0.3, side: THREE.DoubleSide }), [ribbon]);
  return (
    <group>
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={tailGeo()} material={rib} position={[s * 0.3, -0.45, -0.06]} rotation={[0, 0, s * 0.3]} />
      ))}
      <mesh geometry={sealGeo()} material={gold} />
      <mesh position={[0, 0, 0.18]} material={rib}>
        <torusGeometry args={[0.72, 0.03, 10, 64]} />
      </mesh>
      <group position={[0, 0, 0.18]} scale={0.5}>
        <Star3D color="#D9992C" depth={0.16} />
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- móvil en llamada
const handset = once(() => {
  // auricular: arco grueso con dos cabezas
  const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.19, 0.03, 0), new THREE.Vector3(0, 0.2, 0), new THREE.Vector3(0.19, 0.03, 0));
  return new THREE.TubeGeometry(c, 24, 0.045, 12);
});
export const Call3D: React.FC<{ title?: string; sub?: string; talk?: number; color?: string }> = ({ title = "NBC NEWS", sub = "EN LLAMADA", talk = 1, color = "#1F7BFF" }) => {
  const f = useCurrentFrame();
  const g = useMemo(() => ({ body: new RoundedBoxGeometry(1.12, 2.16, 0.13, 6, 0.09), screen: new RoundedBoxGeometry(1.0, 2.02, 0.02, 5, 0.07) }), []);
  const body = useMemo(() => phys("#8D98AC", { metalness: 0.6, roughness: 0.24 }), []);
  const scr = useMemo(() => phys("#0B1222", { roughness: 0.25, emissive: new THREE.Color("#0A1730"), emissiveIntensity: 0.8 }), []);
  const pale = useMemo(() => phys("#C9D6EE", { roughness: 0.6 }), []);
  const dim = useMemo(() => new THREE.MeshBasicMaterial({ color: "#7F96C2", toneMapped: false }), []);
  const bar = useLit(color, 1);
  const green = useMemo(() => phys("#1FA85A", { roughness: 0.35, emissive: new THREE.Color("#0B6B35"), emissiveIntensity: 0.6 }), []);
  const N = 15;
  return (
    <group>
      <mesh geometry={g.body} material={body} />
      <mesh geometry={g.screen} material={scr} position={[0, 0, 0.062]} />
      <Text3D text={title} material={pale} mode="none" size={0.155} depth={0.02} bevel={0.004} position={[0, 0.72, 0.09]} />
      <Text3D text={sub} material={dim} mode="none" size={0.085} depth={0.01} bevel={0} position={[0, 0.52, 0.085]} />
      {Array.from({ length: N }, (_, i) => {
        const u = i - (N - 1) / 2;
        const env = Math.exp(-(u * u) / 22);
        const h = 0.04 + talk * env * 0.62 * (0.35 + 0.65 * Math.abs(Math.sin(f * 0.55 + i * 1.7) * Math.cos(f * 0.23 + i * 0.6)));
        return (
          <mesh key={i} position={[u * 0.056, 0.05, 0.085]} material={bar}>
            <boxGeometry args={[0.032, h, 0.02]} />
          </mesh>
        );
      })}
      <group position={[0, -0.66, 0.1]} scale={1 + 0.05 * Math.sin(f / 3) * talk}>
        <mesh rotation={[PI / 2, 0, 0]} material={green}>
          <cylinderGeometry args={[0.24, 0.24, 0.05, 40]} />
        </mesh>
        <group position={[0, -0.03, 0.05]} rotation={[0, 0, -0.6]}>
          <mesh geometry={handset()} material={pale} />
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.18, 0, 0]} rotation={[0, 0, s * 0.5]} material={pale}>
              <boxGeometry args={[0.09, 0.12, 0.08]} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};
/** Ondas de sonido (arcos) que salen hacia los lados desde el origen. */
export const Waves3D: React.FC<{ on?: number; color?: string; n?: number; r?: number }> = ({ on = 1, color = "#8FC4FF", n = 3, r = 0.75 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[-1, 1].flatMap((s) =>
        Array.from({ length: n }, (_, i) => {
          const q = (f / 26 + i / n) % 1;
          return (
            <mesh key={`${s}${i}`} rotation={[0, 0, s > 0 ? -0.62 : PI - 0.62]} scale={r + q * 0.72} renderOrder={3}>
              <torusGeometry args={[1, 0.02, 8, 40, 1.24]} />
              <meshBasicMaterial color={color} transparent opacity={on * Math.sin(q * PI) * 0.85} toneMapped={false} depthWrite={false} />
            </mesh>
          );
        }),
      )}
    </>
  );
};

// ---------------------------------------------------------------- móvil sin marca
const APPS = ["#E5432F", "#F0A92C", "#1FA85A", "#2A7BE8", "#7A4BE0", "#18B5A4", "#D83A7A", "#5C7AA8", "#E07B2A", "#3AA0E0", "#8CBF2A", "#C94BD0"];
export const Mobile3D: React.FC<{ body?: string }> = ({ body = "#39445C" }) => {
  const g = useMemo(() => ({ body: new RoundedBoxGeometry(1.12, 2.16, 0.15, 6, 0.09), screen: new RoundedBoxGeometry(1.0, 2.02, 0.02, 5, 0.07), app: new RoundedBoxGeometry(0.24, 0.24, 0.05, 4, 0.05) }), []);
  const mb = usePhys(body, { metalness: 0.6, roughness: 0.24 });
  const scr = useMemo(() => phys("#0E2A66", { roughness: 0.25, emissive: new THREE.Color("#0C2E7A"), emissiveIntensity: 0.8 }), []);
  const apps = useMemo(() => APPS.map((c) => phys(c, { roughness: 0.4, emissive: new THREE.Color(c), emissiveIntensity: 0.3 })), []);
  const notch = useMemo(() => phys("#05070C", { roughness: 0.3 }), []);
  return (
    <group>
      <mesh geometry={g.body} material={mb} />
      <mesh geometry={g.screen} material={scr} position={[0, 0, 0.072]} />
      <mesh position={[0, 0.9, 0.09]} material={notch}>
        <boxGeometry args={[0.3, 0.07, 0.02]} />
      </mesh>
      {apps.map((m, i) => (
        <mesh key={i} geometry={g.app} material={m} position={[((i % 3) - 1) * 0.3, 0.62 - Math.floor(i / 3) * 0.34, 0.1]} />
      ))}
      <mesh position={[0, -0.78, 0.09]} material={mb}>
        <boxGeometry args={[0.84, 0.24, 0.02]} />
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------- señal de aviso
const warnGeo = once(() => {
  const mk = (r: number, d: number) => {
    const s = new THREE.Shape();
    const P = [PI / 2, PI / 2 + (2 * PI) / 3, PI / 2 + (4 * PI) / 3].map((a) => [Math.cos(a) * r, Math.sin(a) * r]);
    const mix = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    P.forEach((q, i) => {
      const [prev, next] = [P[(i + 2) % 3], P[(i + 1) % 3]];
      const [a, b] = [mix(q, prev, 0.16), mix(q, next, 0.16)];
      if (i) s.lineTo(a[0], a[1]);
      else s.moveTo(a[0], a[1]);
      s.quadraticCurveTo(q[0], q[1], b[0], b[1]);
    });
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4 });
  };
  return [mk(0.66, 0.12), mk(0.5, 0.16)];
});
export const Warn3D: React.FC<{ color?: string }> = ({ color = "#E5261F" }) => {
  const edge = usePhys(color, { roughness: 0.28, clearcoat: 1 });
  const face = useMemo(() => phys("#D8A12A", { roughness: 0.4 }), []);
  const ink = useMemo(() => phys("#1A1208", { roughness: 0.5 }), []);
  const [a, b] = warnGeo();
  return (
    <group>
      <mesh geometry={a} material={edge} />
      <mesh geometry={b} material={face} />
      <Text3D text="!" material={ink} mode="none" size={0.48} depth={0.06} bevel={0.01} position={[0, -0.02, 0.22]} />
    </group>
  );
};

// ---------------------------------------------------------------- tienda
export const Shop3D: React.FC<{ title?: string; a?: string; b?: string; children?: React.ReactNode }> = ({ title = "TIENDA", a = "#C3211C", b = "#B4AC9C", children }) => {
  const wood = usePhys("#6B4124", { roughness: 0.55, clearcoat: 0.3 });
  const dark = usePhys("#2A1A12", { roughness: 0.7, clearcoat: 0.1 });
  const [ra, rb] = [usePhys(a, { roughness: 0.6, clearcoat: 0.2 }), usePhys(b, { roughness: 0.7, clearcoat: 0.1, envMapIntensity: 0.45 })];
  const gold = useMemo(() => phys("#E0A73A", { metalness: 0.6, roughness: 0.3 }), []);
  const lamp = useLit("#FFD08A", 0.95);
  const N = 9;
  const w = 2.6 / N;
  return (
    <group>
      <mesh position={[0, 0.95, -0.5]} material={dark}>
        <boxGeometry args={[2.36, 1.9, 0.08]} />
      </mesh>
      <mesh position={[0, 0.3, 0]} material={wood}>
        <boxGeometry args={[2.46, 0.6, 0.66]} />
      </mesh>
      {[-0.8, 0, 0.8].map((x) => (
        <mesh key={x} position={[x, 0.3, 0.335]} material={dark}>
          <boxGeometry args={[0.66, 0.4, 0.02]} />
        </mesh>
      ))}
      <mesh position={[0, 0.63, 0.03]} material={gold}>
        <boxGeometry args={[2.56, 0.06, 0.76]} />
      </mesh>
      {[-1.17, 1.17].map((x) => (
        <mesh key={x} position={[x, 1.1, 0.24]} material={wood}>
          <boxGeometry args={[0.08, 1.0, 0.08]} />
        </mesh>
      ))}
      {/* toldo */}
      {Array.from({ length: N }, (_, i) => {
        const x = (i - (N - 1) / 2) * w;
        return (
          <group key={i} position={[x, 1.78, 0.0]} rotation={[0.5, 0, 0]}>
            <mesh material={i % 2 ? rb : ra}>
              <boxGeometry args={[w * 0.995, 0.05, 1.16]} />
            </mesh>
            <group position={[0, 0, 0.58]} rotation={[-0.5, 0, 0]}>
              <mesh material={i % 2 ? rb : ra} position={[0, -0.04, 0]} rotation={[PI / 2, 0, 0]}>
                <cylinderGeometry args={[w * 0.497, w * 0.497, 0.05, 28]} />
              </mesh>
            </group>
          </group>
        );
      })}
      {/* bombillas */}
      {[-0.9, -0.45, 0, 0.45, 0.9].map((x) => (
        <mesh key={x} position={[x, 1.42, 0.05]} material={lamp}>
          <sphereGeometry args={[0.045, 14, 10]} />
        </mesh>
      ))}
      {/* rótulo */}
      <group position={[0, 2.24, -0.2]}>
        <mesh material={dark}>
          <boxGeometry args={[1.7, 0.42, 0.1]} />
        </mesh>
        <Text3D text={title} material={gold} mode="none" size={0.24} depth={0.05} bevel={0.008} position={[0, 0, 0.08]} />
      </group>
      <group position={[0, 0.66, 0.06]}>{children}</group>
    </group>
  );
};
