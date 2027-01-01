/**
 * KIT 3D «JUGUETES CON IA» — peluches con chatbot, prohibiciones, micrófonos y cámaras escondidos, regalos, seguridad infantil.
 *   Plush3D      peluche sentado con pelo (mechones de verdad): `kind` panda | oso | conejo; ojos LED (`eyes` 0-1, `eye` color; 0 = botones apagados),
 *                altavoz con ecualizador en la barriga (`talk` 0-1), `arms` [izda, dcha] = [giro lateral, giro al frente], `look`, `tilt`   base en y = 0, ~2,05 de alto, mira a +z
 *   KnifeBlock3D taco de madera con cinco cuchillos (`out` 0-1: el del medio salta y brilla)        base en y = 0, ~1,25 de alto
 *   Knife3D      cuchillo de cocina suelto                                                         mango en el origen, hoja hacia +y, 1,15 de largo
 *   Ban3D        señal de prohibido (aro y barra, sin fondo)                                       centrada, radio 1
 *   Cali3D       silueta de California con relieve (`on` 0-1 la enciende)                          centrada, ~2 de alto
 *   Mic3D · Cam3D  micrófono de mesa y cámara diminuta con su piloto (`on` 0-1)                    centrados, ~0,62 de alto
 *   Ten3D        pantalla con diez pistas numeradas y tapadas (`n` 0-10 encendidas)                 centrada, 1,5 × 1,9
 *   Belt3D       cinta de fábrica (`run` avanza)                                                   superficie en y = 0,5; eje X, 5,4 de largo
 *   Gate3D       arco escáner de laboratorio (`on` 0-1, `p` 0-1 recorre la luz)                     base en y = 0, 1,7 × 2,3
 */
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { V3 } from "./models3d";
import { Text3D } from "./print3d";

const PI = Math.PI;
const once = <T,>(f: () => T) => {
  let v: T | null = null;
  return () => (v ??= f());
};
const usePhys = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => {
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ roughness: 0.46, clearcoat: 0.5, envMapIntensity: 0.7, ...o }), []);
  m.color.set(color);
  return m;
};
const useLit = (color: string, k = 1) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide }), []);
  m.color.set(color).multiplyScalar(k);
  return m;
};
const cl01 = (x: number) => Math.max(0, Math.min(1, x));
const paint = (g0: THREE.BufferGeometry, c: string, k = 1) => {
  const g = g0.index ? g0.toNonIndexed() : g0;
  g.deleteAttribute("uv");
  const n = g.getAttribute("position").count;
  const col = new THREE.Color(c).multiplyScalar(k);
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([col.r, col.g, col.b], i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(a, 3));
  return g;
};
const fuse = (l: THREE.BufferGeometry[]) => mergeGeometries(l, false)!;
const box = (w: number, h: number, d: number, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2));
const vcMat = once(() => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.45, clearcoat: 0.5, envMapIntensity: 0.6 }));

// ---------------------------------------------------------------- pelo
const furMat = once(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: 0.5, side: THREE.DoubleSide }));
type Tint = (x: number, y: number, z: number) => string;
/** Elipsoide de radios `r` en `c` cubierto de mechones: color más oscuro en la raíz y más claro en la punta. */
const furry = (c: V3, r: V3, n: number, len: number, tint: Tint, seed: string, tilt = 0) => {
  const pos = new Float32Array(n * 27);
  const nor = new Float32Array(n * 27);
  const col = new Float32Array(n * 27);
  const rot = new THREE.Matrix4().makeRotationZ(tilt);
  const C0 = new THREE.Vector3(...c);
  const cache: Record<string, THREE.Color> = {};
  const colOf = (s: string) => (cache[s] ??= new THREE.Color(s));
  let o = 0;
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n;
    const q = Math.sqrt(1 - y * y);
    const a = i * 2.399963;
    const [dx, dz] = [Math.cos(a) * q, Math.sin(a) * q];
    const p = new THREE.Vector3(dx * r[0], y * r[1], dz * r[2]);
    const nn = new THREE.Vector3(dx / r[0], y / r[1], dz / r[2]).normalize();
    const R = (k: string) => random(`${seed}${k}${i}`) - 0.5;
    const dir = nn.clone().add(new THREE.Vector3(R("x") * 1.1, -0.3 + R("y") * 0.9, R("z") * 1.1)).normalize();
    const t1 = new THREE.Vector3(-nn.y, nn.x, 0.0001).normalize();
    const t2 = nn.clone().cross(t1);
    const w = len * 0.42;
    const tip = p.clone().addScaledVector(dir, len * (0.85 + R("l") * 0.7));
    const b = [0, 1, 2].map((k) => p.clone().addScaledVector(t1, Math.cos((k * 2 * PI) / 3) * w).addScaledVector(t2, Math.sin((k * 2 * PI) / 3) * w).addScaledVector(nn, -0.01));
    const base = colOf(tint(dx, y, dz));
    const v = 1 + R("c") * 0.16;
    for (let k = 0; k < 3; k++) {
      [b[k], b[(k + 1) % 3], tip].forEach((u, j) => {
        const P = u.clone().applyMatrix4(rot).add(C0);
        const N = (j === 2 ? nn.clone().lerp(dir, 0.35).normalize() : nn.clone()).applyMatrix4(rot);
        const s = (j === 2 ? 1.12 : 0.62) * v;
        pos.set([P.x, P.y, P.z], o);
        nor.set([N.x, N.y, N.z], o);
        col.set([base.r * s, base.g * s, base.b * s], o);
        o += 3;
      });
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  // cuerpo liso por debajo, para que no haya huecos
  const core = new THREE.SphereGeometry(1, 34, 24).scale(...r).toNonIndexed();
  const cp = core.getAttribute("position");
  const cc = new Float32Array(cp.count * 3);
  for (let i = 0; i < cp.count; i++) {
    const b = colOf(tint(cp.getX(i) / r[0], cp.getY(i) / r[1], cp.getZ(i) / r[2]));
    cc.set([b.r * 0.66, b.g * 0.66, b.b * 0.66], i * 3);
  }
  core.setAttribute("color", new THREE.BufferAttribute(cc, 3));
  core.deleteAttribute("uv");
  core.applyMatrix4(rot).translate(...c);
  return fuse([g, core]);
};

// ---------------------------------------------------------------- peluches
export type PlushKind = "panda" | "oso" | "conejo";
const SKIN: Record<PlushKind, { a: string; b: string; muz: string; pad: string }> = {
  panda: { a: "#D2CEC8", b: "#17181D", muz: "#DAD6D0", pad: "#3A3D48" },
  oso: { a: "#A9682F", b: "#A9682F", muz: "#DDB587", pad: "#DDB587" },
  conejo: { a: "#D98CA6", b: "#D98CA6", muz: "#EBD3DA", pad: "#F0D7DE" },
};
const plushG = (k: PlushKind) => {
  const s = SKIN[k];
  const torso: Tint = (_x, y, z) => (k === "panda" ? (y > 0.52 ? s.b : s.a) : z > 0.55 && y < 0.55 && y > -0.75 ? s.muz : s.a);
  const all = (c: string): Tint => () => c;
  const ears =
    k === "conejo"
      ? [-1, 1].flatMap((d) => [furry([d * 0.2, 1.12, -0.04], [0.11, 0.42, 0.075], 520, 0.05, (_x, _y, z) => (z > 0.5 ? "#F2C4D2" : s.a), `ce${d}`, -d * 0.16)])
      : [-1, 1].map((d) => furry([d * 0.4, 0.77, -0.03], [0.18, 0.18, 0.1], 420, 0.055, (_x, _y, z) => (k === "oso" && z > 0.62 ? s.muz : s.b), `e${k}${d}`));
  return {
    torso: furry([0, 0.62, 0], [0.49, 0.56, 0.42], 2600, 0.07, torso, `t${k}`),
    head: fuse([
      furry([0, 0.4, 0.02], [0.54, 0.47, 0.45], 3000, 0.066, all(s.a), `h${k}`),
      furry([0, 0.26, 0.41], [0.19, 0.14, 0.12], 620, 0.03, all(s.muz), `m${k}`),
      ...(k === "panda" ? [-1, 1].map((d) => furry([d * 0.215, 0.43, 0.375], [0.135, 0.165, 0.085], 460, 0.032, all(s.b), `p${d}`, d * 0.45)) : []),
      ...ears,
    ]),
    arm: furry([0, -0.26, 0], [0.155, 0.35, 0.155], 760, 0.055, all(s.b), `a${k}`),
    leg: furry([0, 0, 0.25], [0.19, 0.185, 0.36], 860, 0.055, all(s.b), `l${k}`),
  };
};
const PL: Partial<Record<PlushKind, ReturnType<typeof plushG>>> = {};
const plushP = once(() => ({
  eye: new THREE.SphereGeometry(0.078, 30, 22),
  ring: new THREE.TorusGeometry(0.083, 0.014, 12, 40),
  hi: new THREE.SphereGeometry(0.02, 14, 10),
  nose: new THREE.SphereGeometry(0.066, 26, 18).scale(1.1, 0.74, 0.7),
  smile: new THREE.TorusGeometry(0.066, 0.013, 8, 24, PI * 0.9).rotateZ(PI * 1.05),
  stem: box(0.018, 0.07, 0.02, 0.008),
  pad: new THREE.SphereGeometry(1, 28, 18).scale(0.13, 0.13, 0.04),
  plate: new THREE.CylinderGeometry(0.235, 0.235, 0.06, 48).rotateX(PI / 2),
  rim: new THREE.TorusGeometry(0.235, 0.03, 14, 56),
  bar: box(0.036, 1, 0.02, 0.012),
  dot: new THREE.CylinderGeometry(0.012, 0.012, 0.012, 10).rotateX(PI / 2),
}));
export type Arms = [[number, number], [number, number]];
export const REST: Arms = [[0.35, -0.5], [0.35, -0.5]];
export const Plush3D: React.FC<{ t: number; kind?: PlushKind; eyes?: number; eye?: string; talk?: number; arms?: Arms; look?: [number, number]; tilt?: number; bad?: number; seed?: number; ai?: boolean; hat?: React.ReactNode }> = ({ t, kind = "panda", eyes = 0, eye = "#38B6FF", talk = 0, arms = REST, look = [0, 0], tilt = 0, bad = 0, seed = 0, ai = true, hat }) => {
  const g = (PL[kind] ??= plushG(kind));
  const q = plushP();
  const s = SKIN[kind];
  const ink = usePhys("#08090D", { roughness: 0.14, clearcoat: 1, envMapIntensity: 1 });
  const dark = usePhys("#12151F", { roughness: 0.35, clearcoat: 0.9 });
  const rim = usePhys("#C9D3E6", { metalness: 0.5, roughness: 0.28 });
  const pad = usePhys(s.pad, { roughness: 0.85, clearcoat: 0 });
  const led = useLit(eye, 0.25 + 1.75 * eyes);
  const spk = useLit(eye, 0.32 + 1.5 * Math.max(talk, 0.25 * eyes));
  const white = useLit("#FFFFFF", 1);
  const breathe = 1 + 0.008 * Math.sin(t / 11 + seed);
  const nod = talk * 0.035 * Math.sin(t * 0.9 + seed);
  const bl = (t + seed * 31) % 84 < 4 ? 0.12 : 1;
  return (
    <group>
      <mesh geometry={g.torso} material={furMat()} scale={[1, breathe, 1]} />
      {[-1, 1].map((d, i) => (
        <React.Fragment key={d}>
          <group position={[d * 0.4, 0.93, 0.05]} rotation={[arms[i][1], 0, d * arms[i][0]]}>
            <mesh geometry={g.arm} material={furMat()} />
          </group>
          <group position={[d * 0.29, 0.2, 0.16]} rotation={[0, d * 0.24, 0]}>
            <mesh geometry={g.leg} material={furMat()} />
            <mesh geometry={q.pad} material={pad} position={[0, 0.005, 0.635]} />
          </group>
        </React.Fragment>
      ))}
      {ai ? (
        <group position={[0, 0.6, 0.445]} rotation={[-0.03, 0, 0]}>
          <mesh geometry={q.plate} material={dark} />
          <mesh geometry={q.rim} material={rim} position={[0, 0, 0.025]} />
          {talk > 0.02
            ? [-3, -2, -1, 0, 1, 2, 3].map((i) => <mesh key={i} geometry={q.bar} material={spk} position={[i * 0.055, 0, 0.04]} scale={[1, 0.05 + talk * (0.27 - 0.05 * Math.abs(i)) * (0.45 + 0.55 * Math.abs(Math.sin(t * 0.55 + i * 1.9 + seed))), 1]} />)
            : Array.from({ length: 19 }, (_, i) => {
                const ring = i === 0 ? 0 : i < 7 ? 1 : 2;
                const k = ring === 0 ? 0 : ring === 1 ? ((i - 1) / 6) * 2 * PI : ((i - 7) / 12) * 2 * PI;
                return <mesh key={i} geometry={q.dot} material={spk} position={[Math.cos(k) * ring * 0.075, Math.sin(k) * ring * 0.075, 0.034]} />;
              })}
        </group>
      ) : null}
      <group position={[0, 1.06, 0.02]} rotation={[look[1] + nod, look[0], tilt + 0.012 * Math.sin(t / 13 + seed)]}>
        <mesh geometry={g.head} material={furMat()} />
        <mesh geometry={q.nose} material={ink} position={[0, 0.335, 0.52]} />
        <mesh geometry={q.stem} material={ink} position={[0, 0.265, 0.535]} />
        {[-1, 1].map((d) => (
          <React.Fragment key={d}>
            <mesh geometry={q.smile} material={ink} position={[d * 0.064, 0.235, 0.52]} rotation={[0, d * 0.16, 0]} />
            <group position={[d * 0.2, 0.445, kind === "panda" ? 0.455 : 0.445]} rotation={[0, d * 0.26, -d * 0.42 * bad]} scale={[1.06, (1.06 - 0.42 * bad) * (eyes > 0.3 ? bl : 1), 1]}>
              <mesh geometry={q.eye} material={ink} scale={[1, 1, 0.7]} />
              {eyes > 0.02 ? (
                <mesh geometry={q.eye} material={led} position={[0, 0, 0.022]} scale={[0.74, 0.74, 0.62]} />
              ) : null}
              {eyes > 0.02 ? <mesh geometry={q.ring} material={rim} position={[0, 0, 0.018]} /> : null}
              <mesh geometry={q.hi} material={white} position={[-0.026, 0.03, 0.062]} scale={eyes > 0.3 ? 0.9 : 1} />
            </group>
          </React.Fragment>
        ))}
        <group position={[0, 0.87, 0]}>{hat}</group>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- cuchillos
const bladeShape = once(() => {
  const s = new THREE.Shape();
  s.moveTo(-0.075, 0);
  s.lineTo(-0.085, 0.46);
  s.quadraticCurveTo(-0.07, 0.66, 0.075, 0.8);
  s.lineTo(0.075, 0);
  s.closePath();
  return s;
});
const knifeG = once(() => ({
  blade: new THREE.ExtrudeGeometry(bladeShape(), { depth: 0.014, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 1 }).translate(0, 0.02, -0.007),
  grip: fuse([
    paint(box(0.13, 0.36, 0.085, 0.035).translate(0, -0.17, 0), "#1B1D26"),
    paint(box(0.14, 0.05, 0.092, 0.012).translate(0, 0.02, 0), "#AEB8CC"),
    ...[-0.07, -0.17, -0.27].map((y) => paint(new THREE.CylinderGeometry(0.016, 0.016, 0.1, 14).rotateX(PI / 2).translate(0, y, 0), "#D9E0EE")),
  ]),
}));
export const Knife3D: React.FC<{ glow?: number }> = ({ glow = 0 }) => {
  const g = knifeG();
  const steel = usePhys("#AEBBD0", { metalness: 0.9, roughness: 0.2, clearcoat: 1, envMapIntensity: 1.5, emissive: new THREE.Color("#BFE0FF") });
  steel.emissiveIntensity = 0.02 + 0.34 * glow;
  return (
    <group>
      <mesh geometry={g.blade} material={steel} />
      <mesh geometry={g.grip} material={vcMat()} />
    </group>
  );
};
const blockG = once(() =>
  fuse([
    paint(box(0.86, 0.84, 0.5, 0.05).translate(0, 0.44, 0), "#6A3A18"),
    paint(box(0.87, 0.06, 0.51, 0.02).translate(0, 0.12, 0), "#3F210C"),
    paint(box(0.94, 0.06, 0.58, 0.02).translate(0, 0.03, 0), "#2C1607"),
    ...[-0.32, -0.16, 0, 0.16, 0.32].map((x) => paint(box(0.115, 0.012, 0.05, 0.004).translate(x, 0.862, 0), "#150A03")),
  ]),
);
/** `out` 0-1 por cuchillo (izda → dcha) o un número para todos. */
export const KnifeBlock3D: React.FC<{ out?: number | number[]; glow?: number }> = ({ out = 0, glow = 0 }) => (
  <group>
    <mesh geometry={blockG()} material={vcMat()} />
    {[-0.32, -0.16, 0, 0.16, 0.32].map((x, i) => {
      const o = Array.isArray(out) ? (out[i] ?? 0) : out;
      return (
        // la hoja va hacia abajo, dentro del taco; al salir se ve el acero
        <group key={x} position={[x * (1 + 0.16 * o), 0.88 + (0.52 + 0.12 * (2 - Math.abs(i - 2))) * o, 0]} rotation={[PI, 0, (i - 2) * 0.075 * o]} scale={[0.66, 1, 0.8]}>
          <Knife3D glow={glow * o} />
        </group>
      );
    })}
  </group>
);

// ---------------------------------------------------------------- prohibido
const banG = once(() => fuse([paint(new THREE.TorusGeometry(0.88, 0.13, 26, 90), "#FFFFFF"), paint(box(1.66, 0.235, 0.2, 0.06).rotateZ(-PI / 4), "#FFFFFF")]));
export const Ban3D: React.FC<{ glow?: number; color?: string }> = ({ glow = 0, color = "#E4121F" }) => {
  const m = usePhys(color, { roughness: 0.24, clearcoat: 1, envMapIntensity: 0.8 });
  m.emissive.set(color);
  m.emissiveIntensity = 0.28 + 0.7 * glow;
  return <mesh geometry={banG()} material={m} />;
};

// ---------------------------------------------------------------- California
const CA: [number, number][] = [
  [-124.21, 42.0], [-122.3, 42.0], [-120.0, 42.0], [-120.0, 40.4], [-120.0, 39.0], [-118.2, 37.72], [-116.3, 36.34], [-114.63, 35.0], [-114.57, 34.8], [-114.38, 34.45], [-114.14, 34.3], [-114.43, 34.08], [-114.53, 33.9], [-114.5, 33.55], [-114.72, 33.4], [-114.52, 33.03], [-114.72, 32.72], [-117.12, 32.53],
  [-117.25, 32.85], [-117.33, 33.12], [-117.6, 33.39], [-118.0, 33.65], [-118.4, 33.74], [-118.43, 33.95], [-118.8, 34.02], [-119.22, 34.15], [-119.6, 34.4], [-120.47, 34.45], [-120.65, 34.58], [-120.62, 35.1], [-120.88, 35.28], [-121.3, 35.7], [-121.9, 36.3], [-121.95, 36.6], [-121.8, 36.82], [-122.05, 36.95],
  [-122.4, 37.2], [-122.51, 37.55], [-122.5, 37.82], [-123.0, 38.0], [-123.4, 38.55], [-123.73, 38.92], [-123.82, 39.4], [-123.9, 39.85], [-124.35, 40.3], [-124.4, 40.45], [-124.1, 40.9], [-124.14, 41.3], [-124.07, 41.55], [-124.25, 41.8],
];
const caliG = once(() => {
  const k = 0.212;
  const pts = CA.map(([lo, la]) => new THREE.Vector2((lo + 119.3) * Math.cos((37.2 * PI) / 180) * k, (la - 37.26) * k));
  const s = new THREE.Shape(pts);
  return new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.02, bevelSegments: 3 }).translate(0, 0, -0.08);
});
export const Cali3D: React.FC<{ on?: number; color?: string; light?: string }> = ({ on = 1, color = "#C07A12", light = "#FFB02E" }) => {
  const m = usePhys(color, { metalness: 0.45, roughness: 0.3, clearcoat: 0.9, envMapIntensity: 0.9 });
  m.emissive.set(light);
  m.emissiveIntensity = 0.03 + 0.26 * on;
  return <mesh geometry={caliG()} material={m} />;
};

// ---------------------------------------------------------------- micrófono y cámara
const micG = once(() => ({
  head: new THREE.CapsuleGeometry(0.135, 0.14, 12, 32).translate(0, 0.17, 0),
  grid: fuse([...[-0.08, -0.02, 0.04, 0.1, 0.16].map((y) => new THREE.TorusGeometry(0.137, 0.006, 8, 40).rotateX(PI / 2).translate(0, 0.14 + y, 0)), ...[0, 1, 2, 3].map((i) => new THREE.TorusGeometry(0.139, 0.005, 8, 40, PI).rotateY((i * PI) / 4).translate(0, 0.24, 0))].map((g) => g.toNonIndexed())),
  body: fuse([
    paint(new THREE.TorusGeometry(0.2, 0.026, 14, 40, PI).rotateZ(PI).translate(0, 0.13, 0), "#DDE5F3"),
    paint(new THREE.CylinderGeometry(0.024, 0.024, 0.17, 18).translate(0, -0.14, 0), "#DDE5F3"),
    paint(new THREE.CylinderGeometry(0.15, 0.17, 0.045, 36).translate(0, -0.24, 0), "#DDE5F3"),
  ]),
}));
export const Mic3D: React.FC<{ on?: number; color?: string }> = ({ on = 1, color = "#38B6FF" }) => {
  const g = micG();
  const m = usePhys("#2C3A5C", { metalness: 0.5, roughness: 0.3 });
  m.emissive.set(color);
  m.emissiveIntensity = 0.9 * on;
  const wire = usePhys("#E8EEF9", { metalness: 0.7, roughness: 0.25 });
  return (
    <group>
      <mesh geometry={g.head} material={m} />
      <mesh geometry={g.grid} material={wire} />
      <mesh geometry={g.body} material={vcMat()} />
    </group>
  );
};
const camG = once(() => ({
  body: fuse([paint(box(0.5, 0.42, 0.26, 0.09), "#E3E9F5"), paint(new THREE.TorusGeometry(0.15, 0.026, 14, 48).translate(0, 0, 0.14), "#39445E"), paint(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 18).translate(0, -0.25, 0), "#AEB8CC"), paint(box(0.3, 0.04, 0.22, 0.016).translate(0, -0.31, 0), "#AEB8CC")]),
  lens: new THREE.SphereGeometry(0.14, 34, 24).scale(1, 1, 0.5),
  pupil: new THREE.CircleGeometry(0.058, 32),
  led: new THREE.SphereGeometry(0.026, 16, 12),
}));
export const Cam3D: React.FC<{ on?: number; color?: string }> = ({ on = 1, color = "#38B6FF" }) => {
  const g = camG();
  const glass = usePhys("#0A1020", { roughness: 0.06, clearcoat: 1, envMapIntensity: 1.5 });
  const pup = useLit(color, 0.2 + 1.5 * on);
  const rec = useLit("#FF2D20", 0.15 + 1.6 * on);
  return (
    <group>
      <mesh geometry={g.body} material={vcMat()} />
      <mesh geometry={g.lens} material={glass} position={[0, 0, 0.13]} />
      <mesh geometry={g.pupil} material={pup} position={[0, 0, 0.203]} />
      <mesh geometry={g.led} material={rec} position={[0.19, 0.15, 0.13]} />
    </group>
  );
};

// ---------------------------------------------------------------- diez pistas
const tenG = once(() => ({ frame: box(1.56, 1.96, 0.1, 0.09), scr: box(1.44, 1.84, 0.02, 0.06), chip: box(0.2, 0.2, 0.03, 0.05), bar: new THREE.BoxGeometry(1, 0.045, 0.012).translate(0.5, 0, 0), head: box(1.3, 0.012, 0.01, 0.004) }));
/** Las pistas salen como barras tapadas: no se lee ninguna. */
export const Ten3D: React.FC<{ n?: number; color?: string; title?: string; beat?: number }> = ({ n = 10, color = "#FF3B4E", title = "10 PISTAS", beat = 0 }) => {
  const g = tenG();
  const metal = usePhys("#D5DCEA", { metalness: 0.6, roughness: 0.24 });
  const scr = usePhys("#0B1020", { roughness: 0.35, clearcoat: 0.2, envMapIntensity: 0.14, emissive: new THREE.Color("#0D1630"), emissiveIntensity: 0.8 });
  const on = useLit(color, 1.25);
  const off = useLit("#2A3658", 1);
  const txt = useLit("#FFFFFF", 0.95 + 0.5 * beat);
  const line = useLit("#AFC4EE", 0.85);
  return (
    <group>
      <mesh geometry={g.frame} material={metal} />
      <mesh geometry={g.scr} material={scr} position={[0, 0, 0.047]} />
      <Text3D text={title} material={txt} mode="none" size={0.235} depth={0.02} bevel={0.003} position={[0, 0.69, 0.07]} scale={1 + 0.08 * beat} />
      <mesh geometry={g.head} material={line} position={[0, 0.52, 0.06]} />
      {Array.from({ length: 10 }, (_, i) => {
        const k = cl01(n - i);
        const [c, r] = [i % 2, Math.floor(i / 2)];
        const [x, y] = [-0.51 + c * 0.69, 0.335 - r * 0.262];
        const w = 0.34 - 0.1 * random(`tw${i}`);
        return (
          <group key={i} position={[x, y, 0.07]}>
            <mesh geometry={g.chip} material={k > 0.5 ? on : off} scale={k > 0 && k < 1 ? 1 + 0.5 * Math.sin(k * PI) : 1} />
            <Text3D text={String(i + 1)} material={txt} mode="none" size={0.125} depth={0.01} bevel={0} position={[0, 0, 0.02]} />
            {k > 0.05 ? (
              <>
                <mesh geometry={g.bar} material={line} position={[0.14, 0.04, 0]} scale={[w * k, 1, 1]} />
                <mesh geometry={g.bar} material={line} position={[0.14, -0.045, 0]} scale={[w * 0.66 * k, 1, 1]} />
              </>
            ) : null}
          </group>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- fábrica y escáner
const beltG = once(() => {
  const l = [paint(box(5.4, 0.16, 0.06, 0.02).translate(0, 0.42, 0.46), "#E39A2E"), paint(box(5.4, 0.16, 0.06, 0.02).translate(0, 0.42, -0.46), "#E39A2E"), paint(box(5.3, 0.1, 0.86, 0.02).translate(0, 0.42, 0), "#171C2A")];
  for (const x of [-2.3, -0.8, 0.8, 2.3]) for (const z of [-0.38, 0.38]) l.push(paint(box(0.1, 0.36, 0.1, 0.02).translate(x, 0.18, z), "#5B6785"));
  for (let i = 0; i < 12; i++) l.push(paint(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 20).rotateX(PI / 2).translate(-2.5 + i * 0.455, 0.42, 0.495), "#2A3348"));
  return { body: fuse(l), slat: box(0.045, 0.016, 0.84, 0.006) };
});
export const Belt3D: React.FC<{ run?: number }> = ({ run = 0 }) => {
  const g = beltG();
  const m = usePhys("#3B4664", { roughness: 0.5 });
  const off = ((run % 0.36) + 0.36) % 0.36;
  return (
    <group>
      <mesh geometry={g.body} material={vcMat()} />
      {Array.from({ length: 15 }, (_, i) => (
        <mesh key={i} geometry={g.slat} material={m} position={[-2.6 + i * 0.36 + off, 0.478, 0]} />
      ))}
    </group>
  );
};
const gateG = once(() => ({
  arch: fuse([paint(box(0.2, 2.3, 0.44, 0.06).translate(-0.86, 1.15, 0), "#DCE4F2"), paint(box(0.2, 2.3, 0.44, 0.06).translate(0.86, 1.15, 0), "#DCE4F2"), paint(box(1.92, 0.24, 0.44, 0.06).translate(0, 2.24, 0), "#DCE4F2")]),
  tube: fuse([new THREE.BoxGeometry(0.03, 1.9, 0.05).translate(-0.745, 1.1, 0.1), new THREE.BoxGeometry(0.03, 1.9, 0.05).translate(0.745, 1.1, 0.1), new THREE.BoxGeometry(1.5, 0.03, 0.05).translate(0, 2.105, 0.1)]),
  beam: new THREE.BoxGeometry(1.46, 0.022, 0.03),
  veil: new THREE.PlaneGeometry(1.46, 0.5),
}));
export const Gate3D: React.FC<{ on?: number; p?: number; color?: string }> = ({ on = 1, p = 0, color = "#35E0C0" }) => {
  const g = gateG();
  const lit = useLit(color, 0.3 + 1.3 * on);
  const veil = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false }), []);
  veil.color.set(color);
  veil.opacity = 0.26 * on;
  const y = 0.55 + 1.45 * p;
  return (
    <group>
      <mesh geometry={g.arch} material={vcMat()} />
      <mesh geometry={g.tube} material={lit} />
      {on > 0.05 ? (
        <>
          <mesh geometry={g.beam} material={lit} position={[0, y, 0.5]} />
          <mesh geometry={g.veil} material={veil} position={[0, y - 0.25, 0.49]} />
        </>
      ) : null}
    </group>
  );
};
