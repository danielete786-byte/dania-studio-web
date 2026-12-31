/**
 * KIT 3D «OREJAS DE BURRO» — audios filtrados, declaraciones polémicas, disculpas, personas contra máquinas, ajustes de privacidad.
 *   Human3D      persona articulada (mismas poses que Europa3D: idlePose, runPose…) · `mood` ok | happy | sad | shock | angry,
 *                `look` [giro, cabeceo], `hat` = lo que lleva en la cabeza (Ears3D, Crown3D…), CAST = seis vecinos distintos   pies en y = 0, ~2 de alto, mira a +z
 *   Ears3D       diadema con orejas de burro (`wob` rad: tiemblan al caer)                    apoyada en y = 0 (coronilla)
 *   Rec3D        móvil gigante grabando: onda de voz (`talk` 0-1), crono en segundos (`secs`)  centrado, 1,9 × 3,3
 *   Tape3D       tira larga de audio de la que se separa un trozo (`gap` 0-1)                  centrada, eje X, 6,6 de largo
 *   Scissors3D   tijeras con la punta hacia −y (`open` rad)                                    centradas en el tornillo, ~2,6 de alto
 *   Post3D       publicación de red social sin marca (`kind` 0-5)                              centrada, 0,92 × 1,2
 *   Sky3D        rascacielos que crece planta a planta (`n` 0-14)                              base en y = 0, 1,3 de ancho, ~3,4 de alto
 *   Settings3D   móvil con tres filas de ajustes que se marcan en orden (`step` 0-3)           centrado, 1,9 × 3,1
 *   Tie3D        corbata para el robot jefe · Case3D maletín                                   cuelga desde el nudo / asa en el origen
 *   Block3D      bocadillo de texto con relieve (disculpas, mensajes)                          centrado
 */
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { EuPose, idlePose } from "./europa3d";
import type { V3 } from "./models3d";
import { Text3D, textGeo } from "./print3d";
import { BrandLogo3D } from "./props3d";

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
const V = (p: V3) => new THREE.Vector3(p[0], p[1], p[2]);
const UP = new THREE.Vector3(0, 1, 0);
const cl01 = (x: number) => Math.max(0, Math.min(1, x));
/** Pinta una geometría entera de un color (para fundir piezas de varios colores en una sola malla). */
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
const vcMat = once(() => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, clearcoat: 0.5, envMapIntensity: 0.55 }));

// ---------------------------------------------------------------- huesos
const tube = once(() => new THREE.CylinderGeometry(1, 1, 1, 22));
const ball = once(() => new THREE.SphereGeometry(1, 26, 18));
const joint = (a: THREE.Vector3, b: THREE.Vector3, L: number, pole: THREE.Vector3) => {
  const d = b.clone().sub(a);
  const n = Math.max(1e-4, d.length());
  const l = Math.max(L, n / 2 + 1e-4);
  d.multiplyScalar(1 / n);
  const side = pole.clone().addScaledVector(d, -pole.dot(d));
  if (side.lengthSq() < 1e-6) side.set(0, 0, 1);
  side.normalize();
  return a
    .clone()
    .addScaledVector(d, n / 2)
    .addScaledVector(side, Math.sqrt(Math.max(0, l * l - (n / 2) ** 2)));
};
const Limb: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r: number; mat: THREE.Material }> = ({ a, b, r, mat }) => {
  const d = b.clone().sub(a);
  const n = Math.max(1e-4, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.multiplyScalar(1 / n));
  return <mesh geometry={tube()} material={mat} position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q} scale={[r, n, r]} />;
};
const Ball: React.FC<{ p: THREE.Vector3; r: number; mat: THREE.Material }> = ({ p, r, mat }) => <mesh geometry={ball()} material={mat} position={p} scale={r} />;

// ---------------------------------------------------------------- persona
export type HuMood = "ok" | "happy" | "sad" | "shock" | "angry";
export type HuLook = { skin: string; hair: string; shirt: string; pants: string; style: 0 | 1 | 2 | 3 | 4; glasses?: boolean };
export const CAST: HuLook[] = [
  { skin: "#E3AE86", hair: "#3A2418", shirt: "#E4572E", pants: "#2B3A67", style: 0 },
  { skin: "#8A5A3C", hair: "#17120F", shirt: "#F2B632", pants: "#3B2F5B", style: 3 },
  { skin: "#EFC3A0", hair: "#B5642A", shirt: "#22A565", pants: "#27364F", style: 1 },
  { skin: "#C98B5E", hair: "#221712", shirt: "#8E5BD8", pants: "#1F2C44", style: 2 },
  { skin: "#EBC09B", hair: "#D3D7DE", shirt: "#2F8FE0", pants: "#4A3B33", style: 4, glasses: true },
  { skin: "#D9A077", hair: "#5B3A21", shirt: "#E8508A", pants: "#26344F", style: 2, glasses: true },
];
const HR = 0.37; // radio de la cabeza
const headG = once(() => new THREE.SphereGeometry(HR, 48, 34).scale(1, 1.05, 0.95));
const lobeG = once(() => new THREE.SphereGeometry(0.075, 18, 14).scale(0.55, 1, 0.8));
const noseG = once(() => new THREE.SphereGeometry(0.046, 18, 14).scale(1, 0.95, 1.1));
const eyeG = once(() => new THREE.SphereGeometry(0.083, 24, 18).scale(1, 1.16, 0.5));
const pupG = once(() => new THREE.SphereGeometry(0.047, 20, 14).scale(1, 1.05, 0.5));
const browG = once(() => new RoundedBoxGeometry(0.16, 0.036, 0.04, 3, 0.016));
const smileG = once(() => new THREE.TorusGeometry(0.092, 0.018, 8, 26, PI * 0.86).rotateZ(PI * 1.07));
const frownG = once(() => new THREE.TorusGeometry(0.08, 0.018, 8, 26, PI * 0.8).rotateZ(PI * 0.1));
const flatG = once(() => new RoundedBoxGeometry(0.15, 0.03, 0.03, 3, 0.012));
const ohG = once(() => new THREE.SphereGeometry(0.062, 22, 16).scale(0.92, 1.25, 0.35));
const torsoG = once(() => new RoundedBoxGeometry(0.58, 0.64, 0.36, 7, 0.16));
const collarG = once(() => new THREE.TorusGeometry(0.125, 0.034, 10, 30).rotateX(PI / 2));
const beltG = once(() => new RoundedBoxGeometry(0.53, 0.17, 0.345, 5, 0.08));
const shoeG = once(() => new RoundedBoxGeometry(0.19, 0.14, 0.34, 5, 0.06).translate(0, 0, 0.06));
const glassG = once(() => flat([-1, 1].map((k): THREE.BufferGeometry => new THREE.TorusGeometry(0.108, 0.016, 8, 30).translate(k * 0.142, 0, 0)).concat([new THREE.BoxGeometry(0.07, 0.018, 0.018)])));
const back = (r: number, sy: number, th: number) => new THREE.SphereGeometry(r, 40, 24, PI, PI, 0, PI * th).scale(1, sy, 1);
const cap = (r: number, th: number, tilt: number) => new THREE.SphereGeometry(r, 44, 20, 0, PI * 2, 0, PI * th).scale(1, 1.05, 0.98).rotateX(tilt);
const flat = (l: THREE.BufferGeometry[]) => fuse(l.map((g) => (g.index ? g.toNonIndexed() : g)));
const hairG = [
  // 0 corto con flequillo · 1 moño · 2 melena · 3 rizos · 4 canoso con bigote
  once(() => flat([cap(HR * 1.07, 0.43, -0.3), back(HR * 1.06, 1.02, 0.62), new THREE.SphereGeometry(0.13, 18, 12).scale(1.5, 0.62, 0.9).translate(-0.12, 0.3, 0.2), new THREE.SphereGeometry(0.1, 18, 12).scale(1.4, 0.6, 0.9).translate(0.12, 0.31, 0.2)])),
  once(() => flat([cap(HR * 1.07, 0.42, -0.34), back(HR * 1.06, 1.02, 0.62), new THREE.SphereGeometry(0.17, 26, 18).translate(0, 0.44, -0.12)])),
  once(() => flat([cap(HR * 1.08, 0.44, -0.32), back(HR * 1.12, 1.5, 0.72).translate(0, -0.1, 0.03), new THREE.SphereGeometry(0.12, 18, 12).scale(0.55, 1.9, 0.7).translate(-0.345, -0.14, 0.05), new THREE.SphereGeometry(0.12, 18, 12).scale(0.55, 1.9, 0.7).translate(0.345, -0.14, 0.05)])),
  once(() =>
    flat(
      Array.from({ length: 30 }, (_, i) => {
        const a = i * 2.39996;
        const y = 1 - (i / 29) * 0.98;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const z = Math.sin(a) * r;
        const low = y < 0.42 && z > 0.05; // la cara queda libre
        return new THREE.SphereGeometry(low ? 0.001 : 0.125, 14, 10).translate(Math.cos(a) * r * HR * 1.02, y * HR * 1.06, z * HR * 0.98);
      }),
    ),
  ),
  once(() => flat([back(HR * 1.06, 1.0, 0.6), new THREE.SphereGeometry(0.1, 18, 12).scale(0.5, 1.2, 1.1).translate(-0.355, 0.06, -0.02), new THREE.SphereGeometry(0.1, 18, 12).scale(0.5, 1.2, 1.1).translate(0.355, 0.06, -0.02), new THREE.SphereGeometry(0.07, 18, 12).scale(1.25, 0.5, 0.6).rotateZ(0.25).translate(-0.07, -0.135, 0.335), new THREE.SphereGeometry(0.07, 18, 12).scale(1.25, 0.5, 0.6).rotateZ(-0.25).translate(0.07, -0.135, 0.335)])),
];
/** Altura de la coronilla con la pose de reposo (para colocar cosas que caen encima). */
export const CROWN_Y = 1.98;
export const Human3D: React.FC<{ t: number; who?: HuLook; pose?: EuPose; mood?: HuMood; look?: [number, number]; hat?: React.ReactNode; seed?: number }> = ({ t, who = CAST[0], pose, mood = "ok", look = [0, 0], hat, seed = 0 }) => {
  const skin = usePhys(who.skin, { roughness: 0.55, clearcoat: 0.25 });
  const hair = usePhys(who.hair, { roughness: 0.62, clearcoat: 0.3 });
  const shirt = usePhys(who.shirt, { roughness: 0.6, clearcoat: 0.2 });
  const pants = usePhys(who.pants, { roughness: 0.7, clearcoat: 0.1 });
  const shoe = usePhys("#20242E", { roughness: 0.4 });
  const white = usePhys("#F2F4F7", { roughness: 0.25, clearcoat: 1, envMapIntensity: 0.5 });
  const ink = usePhys("#0C0E13", { roughness: 0.2, clearcoat: 1, envMapIntensity: 0.6 });
  const lip = usePhys("#6E231F", { roughness: 0.6 });
  const p = pose ?? idlePose(t);
  const sq = p.squat ?? 0;
  const hip = 0.66 - 0.3 * sq + (p.hop ?? 0);
  const lean = p.lean ?? 0;
  const up = (x: number, y: number, z: number) => new THREE.Vector3(x, hip + y * Math.cos(lean) - z * Math.sin(lean), y * Math.sin(lean) + z * Math.cos(lean));
  const feet = (p.feet ?? [[-0.16, 0.07, 0], [0.16, 0.07, 0]]).map((q) => V(q as V3));
  const elb = p.elbows ?? [0.7, -0.5, -0.8];
  const bl = (t + Math.floor(random(`hb${seed}`) * 80)) % 76 < 4 ? 0.1 : 1;
  const big = mood === "shock" ? 1.24 : 1;
  const brow = mood === "angry" ? [-0.42, 0.115] : mood === "sad" ? [0.4, 0.155] : mood === "shock" ? [0.1, 0.2] : [0.06, 0.15];
  const py = Math.max(-0.035, Math.min(0.035, -look[1] * 0.14));
  const px = Math.max(-0.035, Math.min(0.035, look[0] * 0.09));
  return (
    <group>
      {[-1, 1].map((s, i) => {
        const h = up(s * 0.13, -0.02, 0);
        const f = feet[i].clone();
        const ank = f.clone().add(new THREE.Vector3(0, 0.05, -0.02));
        const kn = joint(h, ank, 0.31, new THREE.Vector3(s * 0.22, 0, 1));
        const sh = up(s * 0.31, 0.54, 0);
        const ha = V(p.hands[i]);
        const el = joint(sh, ha, 0.34, new THREE.Vector3(s * elb[0], elb[1], elb[2]));
        const cuff = el.clone().lerp(ha, 0.28);
        const tip = p.feet ? Math.min(0.9, Math.max(0, (f.y - 0.07) * 2.4)) : 0;
        return (
          <React.Fragment key={s}>
            <Limb a={h} b={kn} r={0.115} mat={pants} />
            <Ball p={kn} r={0.115} mat={pants} />
            <Limb a={kn} b={ank} r={0.1} mat={pants} />
            <mesh geometry={shoeG()} material={shoe} position={f} rotation={[tip, s * 0.1, 0]} />
            <Ball p={sh} r={0.125} mat={shirt} />
            <Limb a={sh} b={el} r={0.098} mat={shirt} />
            <Ball p={el} r={0.098} mat={shirt} />
            <Limb a={el} b={cuff} r={0.096} mat={shirt} />
            <Limb a={cuff} b={ha} r={0.066} mat={skin} />
            <Ball p={ha} r={0.1} mat={skin} />
          </React.Fragment>
        );
      })}
      <group position={[0, hip, 0]} rotation={[lean, 0, 0]}>
        <mesh geometry={beltG()} material={pants} position={[0, 0.02, 0]} />
        <mesh geometry={torsoG()} material={shirt} position={[0, 0.34, 0]} />
        <mesh geometry={collarG()} material={shirt} position={[0, 0.655, 0.01]} />
        <mesh geometry={tube()} material={skin} position={[0, 0.69, 0]} scale={[0.1, 0.16, 0.1]} />
        <group position={[0, 0.72, 0]} rotation={[look[1] - lean * 0.8, look[0], 0]}>
          <group position={[0, 0.29, 0.02]}>
            <mesh geometry={headG()} material={skin} />
            <mesh geometry={hairG[who.style]()} material={hair} />
            {[-1, 1].map((s) => (
              <React.Fragment key={s}>
                <mesh geometry={lobeG()} material={skin} position={[s * (HR + 0.015), -0.02, 0]} />
                <group position={[s * 0.142, 0.02, 0.325]} rotation={[0, s * 0.24, 0]} scale={[big, big * (mood === "sad" ? 0.86 : 1) * bl, 1]}>
                  <mesh geometry={eyeG()} material={white} />
                  <mesh geometry={pupG()} material={ink} position={[px - s * 0.012, py, 0.032]} scale={mood === "shock" ? 0.72 : 1} />
                </group>
                <mesh geometry={browG()} material={hair} position={[s * 0.146, brow[1], 0.335]} rotation={[0, s * 0.3, s * brow[0]]} />
              </React.Fragment>
            ))}
            <mesh geometry={noseG()} material={skin} position={[0, -0.055, 0.365]} />
            {mood === "ok" ? <mesh geometry={smileG()} material={lip} position={[0, -0.105, 0.335]} scale={[0.7, 0.55, 1]} /> : null}
            {mood === "happy" ? <mesh geometry={smileG()} material={lip} position={[0, -0.095, 0.335]} scale={[1.15, 1.15, 1]} /> : null}
            {mood === "sad" ? <mesh geometry={frownG()} material={lip} position={[0, -0.235, 0.315]} scale={[0.95, 0.8, 1]} /> : null}
            {mood === "angry" ? <mesh geometry={flatG()} material={lip} position={[0, -0.185, 0.33]} rotation={[0, 0, 0.08]} /> : null}
            {mood === "shock" ? <mesh geometry={ohG()} material={lip} position={[0, -0.2, 0.325]} /> : null}
            {who.glasses ? <mesh geometry={glassG()} material={ink} position={[0, 0.02, 0.385]} /> : null}
            <group position={[0, HR * 1.05, -0.02]}>{hat}</group>
          </group>
        </group>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- orejas de burro
const EAR = 0.86; // largo
const earLeaf = (k: number, zs: number) => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 22; i++) {
    const q = i / 22;
    // base estrecha, panza a media altura y punta afilada
    const r = 0.066 + 0.128 * Math.sin(Math.min(1, q * 1.12) * PI) ** 0.85 * (1 - 0.35 * q);
    const tip = q > 0.8 ? ((1 - q) / 0.2) ** 0.62 : 1;
    pts.push(new THREE.Vector2(Math.max(0.002, r * tip * k), EAR * (q * (0.22 + 0.78 * k) + (1 - k) * 0.12)));
  }
  const g = new THREE.LatheGeometry(pts, 30).scale(1, 1, zs);
  // la punta cae un poco hacia delante
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const y = Math.max(0, p.getY(i));
    p.setZ(i, p.getZ(i) + 0.13 * (y / EAR) ** 2.4);
  }
  g.computeVertexNormals();
  return g;
};
const earOut = once(() => {
  // gris con la punta oscura: el color cambia por vértice
  const g = paint(earLeaf(1, 0.42), "#857D78");
  const p = g.getAttribute("position");
  const c = g.getAttribute("color") as THREE.BufferAttribute;
  const [a, b] = [new THREE.Color("#857D78"), new THREE.Color("#241E1C")];
  for (let i = 0; i < p.count; i++) {
    const k = cl01((p.getY(i) / EAR - 0.74) / 0.16);
    const m = a.clone().lerp(b, k);
    c.setXYZ(i, m.r, m.g, m.b);
  }
  return g;
});
const earIn = once(() => paint(earLeaf(0.56, 0.24).translate(0, 0.02, 0.066), "#D9AE98"));
const maneG = once(() => fuse(Array.from({ length: 13 }, (_, i) => paint(new THREE.ConeGeometry(0.06, 0.3, 10).translate(0, 0.14, 0).rotateZ((random(`mn${i}`) - 0.5) * 1.0).rotateX(0.55 - i * 0.1).translate((random(`mx${i}`) - 0.5) * 0.16, -0.03, 0.2 - i * 0.032), i % 3 ? "#2A2220" : "#453833"))));
const bandG = once(() => paint(new THREE.TorusGeometry(0.395, 0.03, 12, 44, PI).translate(0, -0.385, 0), "#4B3B31"));
export const Ears3D: React.FC<{ wob?: number; scale?: number }> = ({ wob = 0, scale = 1 }) => {
  const m = vcMat();
  return (
    <group scale={scale}>
      <mesh geometry={bandG()} material={m} />
      <mesh geometry={maneG()} material={m} position={[0, 0.0, 0]} />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.2, -0.05, 0]} rotation={[0.06 + 0.5 * wob * s, -s * 0.12, -s * 0.54 + wob]}>
          <mesh geometry={earOut()} material={m} />
          <mesh geometry={earIn()} material={m} />
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- móvil grabadora
const recG = once(() => ({
  body: new RoundedBoxGeometry(1.9, 3.3, 0.24, 8, 0.12),
  side: new RoundedBoxGeometry(0.05, 0.42, 0.1, 3, 0.02),
  screen: new RoundedBoxGeometry(1.72, 3.1, 0.03, 6, 0.014),
  bar: new RoundedBoxGeometry(0.036, 1, 0.03, 3, 0.014),
  dot: new THREE.CircleGeometry(0.066, 32),
  ring: new THREE.RingGeometry(0.2, 0.235, 48),
  disc: new THREE.CircleGeometry(0.165, 40),
  stop: new RoundedBoxGeometry(0.14, 0.14, 0.03, 4, 0.014),
  isle: new RoundedBoxGeometry(0.5, 0.12, 0.03, 4, 0.014),
}));
const DIG = (n: number) => String(Math.floor(n)).padStart(2, "0");
export const Rec3D: React.FC<{ t: number; talk?: number; secs?: number; label?: string; accent?: string }> = ({ t, talk = 1, secs = 0, label = "AUDIO FILTRADO", accent = "#4DA3FF" }) => {
  const g = recG();
  const metal = usePhys("#3E495F", { metalness: 0.75, roughness: 0.26, clearcoat: 0.8 });
  const scr = usePhys("#070B16", { roughness: 0.32, clearcoat: 0.25, specularIntensity: 0.35, envMapIntensity: 0.12, emissive: new THREE.Color("#0A1430"), emissiveIntensity: 0.9 });
  const red = useLit("#FF2E3E", 1.05);
  const blue = useLit(accent, 1);
  const dim = useLit("#39486B", 0.8);
  const white = useLit("#F4F8FF", 0.95);
  const N = 27;
  const amp = (i: number) => {
    const a = Math.abs(Math.sin(i * 0.83 + t * 0.55) * 0.6 + Math.sin(i * 2.1 - t * 0.9) * 0.4);
    const env = 1 - 0.55 * Math.abs((i - (N - 1) / 2) / ((N - 1) / 2));
    return 0.05 + (0.12 + 1.0 * a) * env * (0.12 + 0.88 * talk);
  };
  const clock = `${DIG(secs / 60)}:${DIG(secs % 60)}`;
  const on = Math.floor(t / 9) % 2 === 0;
  return (
    <group>
      <mesh geometry={g.body} material={metal} />
      <mesh geometry={g.side} material={metal} position={[0.96, 0.7, 0]} />
      <mesh geometry={g.screen} material={scr} position={[0, 0, 0.112]} />
      <group position={[0, 0, 0.135]}>
        <mesh geometry={g.isle} material={dim} position={[0, 1.41, 0]} scale={[1, 1, 0.4]} />
        <mesh geometry={g.dot} material={on ? red : dim} position={[-0.6, 1.16, 0.01]} />
        <Text3D text="REC" material={red} mode="none" size={0.17} depth={0.012} bevel={0} position={[-0.36, 1.16, 0]} />
        {clock.split("").map((c, i) => (
          <Text3D key={i} text={c} material={white} mode="none" size={0.2} depth={0.012} bevel={0} position={[0.16 + i * 0.128 + (i > 2 ? -0.03 : 0) + (i === 2 ? -0.015 : 0), 1.16, 0]} />
        ))}
        <Text3D text={label} material={white} mode="none" size={0.215} depth={0.014} bevel={0} position={[0, 0.8, 0]} />
        {Array.from({ length: N }, (_, i) => (
          <mesh key={i} geometry={g.bar} material={i < N * 0.62 ? blue : dim} position={[(i - (N - 1) / 2) * 0.059, -0.08, 0.004]} scale={[1, amp(i), 1]} />
        ))}
        <mesh material={red} position={[(N * 0.62 - 0.5 - (N - 1) / 2) * 0.059, -0.08, 0.02]}>
          <planeGeometry args={[0.018, 1.36]} />
        </mesh>
        <mesh geometry={g.ring} material={white} position={[0, -1.16, 0.004]} />
        <mesh geometry={g.disc} material={red} position={[0, -1.16, 0.004]} scale={1 + 0.06 * Math.sin(t / 4)} />
        <mesh geometry={g.stop} material={white} position={[0, -1.16, 0.012]} scale={[1, 1, 0.4]} />
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- tira de audio
const tapeBars = (x0: number, x1: number, h: number, seed: string) => {
  const l: THREE.BufferGeometry[] = [];
  for (let x = x0 + 0.07; x < x1 - 0.04; x += 0.088) {
    const a = 0.12 + 0.88 * random(`${seed}${x.toFixed(2)}`) * (0.55 + 0.45 * Math.abs(Math.sin(x * 1.7)));
    l.push(new RoundedBoxGeometry(0.044, h * 0.8 * a, 0.03, 2, 0.012).translate(x, 0, 0.055));
  }
  return flat(l);
};
export const TAPE = { cut0: -0.86, cut1: 0.86, h: 1.0 };
export const Tape3D: React.FC<{ gap?: number; t?: number; hot?: number }> = ({ gap = 0, t = 0, hot = 0 }) => {
  const [c0, c1, h, L] = [TAPE.cut0, TAPE.cut1, TAPE.h, 3.3];
  const g = useMemo(
    () => ({
      l: new RoundedBoxGeometry(L + c0, h, 0.07, 4, 0.03).translate((-L + c0) / 2, 0, 0),
      m: new RoundedBoxGeometry(c1 - c0, h, 0.07, 4, 0.03).translate((c0 + c1) / 2, 0, 0),
      r: new RoundedBoxGeometry(L - c1, h, 0.07, 4, 0.03).translate((L + c1) / 2, 0, 0),
      bl: tapeBars(-L, c0, h, "tl"),
      bm: tapeBars(c0, c1, h, "tm"),
      br: tapeBars(c1, L, h, "tr"),
    }),
    [],
  );
  const film = usePhys("#101A36", { roughness: 0.3, clearcoat: 0.8, emissive: new THREE.Color("#0C1838"), emissiveIntensity: 0.6 });
  const film2 = usePhys("#3A0D18", { roughness: 0.3, clearcoat: 0.8, emissive: new THREE.Color("#4A0E1C"), emissiveIntensity: 0.4 + 0.5 * hot });
  const blue = useLit("#6FB4FF", 0.9);
  const red = useLit("#FF4B5A", 0.75 + 0.35 * hot);
  const s = 0.34 * gap;
  return (
    <group>
      <group position={[-s, 0, 0]}>
        <mesh geometry={g.l} material={film} />
        <mesh geometry={g.bl} material={blue} />
      </group>
      <group position={[s, 0, 0]}>
        <mesh geometry={g.r} material={film} />
        <mesh geometry={g.br} material={blue} />
      </group>
      <group position={[0, 0.74 * gap, 0.62 * gap]} rotation={[-0.06 * gap, 0.12 * gap * Math.sin(t / 13), 0.05 * gap * Math.sin(t / 9)]} scale={1 + 0.14 * gap}>
        <mesh geometry={g.m} material={film2} />
        <mesh geometry={g.bm} material={red} />
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- tijeras
const bladeG = once(() => {
  const s = new THREE.Shape();
  s.moveTo(-0.075, 0.3);
  s.lineTo(0.12, 0.22);
  s.quadraticCurveTo(0.17, -0.5, 0.012, -1.5);
  s.lineTo(-0.045, -1.46);
  s.quadraticCurveTo(-0.1, -0.5, -0.075, 0.3);
  return new THREE.ExtrudeGeometry(s, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.012, bevelSegments: 2, curveSegments: 16 });
});
const shankG = once(() => {
  const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0.02, 0.2, 0.02), new THREE.Vector3(-0.05, 0.46, 0.02), new THREE.Vector3(-0.2, 0.68, 0.02)]);
  return new THREE.TubeGeometry(c, 20, 0.075, 12);
});
const gripG = once(() => new THREE.TorusGeometry(0.235, 0.078, 16, 44).scale(0.92, 1.2, 1).rotateZ(0.32).translate(-0.33, 0.93, 0.02));
export const Scissors3D: React.FC<{ open?: number }> = ({ open = 0.3 }) => {
  const steel = usePhys("#C6CFDF", { metalness: 0.85, roughness: 0.2, clearcoat: 1 });
  const red = usePhys("#E2202E", { roughness: 0.32, clearcoat: 1, emissive: new THREE.Color("#7A0410"), emissiveIntensity: 0.4 });
  return (
    <group>
      {[1, -1].map((s) => (
        <group key={s} position={[0, 0, s * 0.028]} rotation={[0, 0, s * open]} scale={[s, 1, 1]}>
          <mesh geometry={bladeG()} material={steel} />
          <mesh geometry={shankG()} material={red} />
          <mesh geometry={gripG()} material={red} />
        </group>
      ))}
      <mesh material={steel} position={[0, 0.02, 0.06]} rotation={[PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.1, 28]} />
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------- publicaciones
const PW = 0.92;
const PH = 1.2;
const circ = (r: number, x: number, y: number, z: number, c: string, sx = 1, sy = 1) => paint(new THREE.CircleGeometry(r, 36).scale(sx, sy, 1).translate(x, y, z), c);
const rect = (w: number, h: number, x: number, y: number, z: number, c: string) => paint(new THREE.PlaneGeometry(w, h).translate(x, y, z), c);
const tri = (p: [number, number][], z: number, c: string) => paint(new THREE.ShapeGeometry(new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(x, y)))).translate(0, 0, z), c);
const heart = (r: number, x: number, y: number, z: number, c: string) => {
  const s = new THREE.Shape();
  s.moveTo(0, -r);
  s.bezierCurveTo(-r * 1.6, 0.1 * r, -r * 0.9, r * 1.2, 0, r * 0.45);
  s.bezierCurveTo(r * 0.9, r * 1.2, r * 1.6, 0.1 * r, 0, -r);
  return paint(new THREE.ShapeGeometry(s, 16).translate(x, y, z), c);
};
/** Dibujo de cada publicación: playa, comida, perro, selfie, montaña, fiesta. Marco útil: x ±0,41, y −0,30 … 0,40 */
const PICS: (() => THREE.BufferGeometry[])[] = [
  () => [rect(0.82, 0.7, 0, 0.05, 0.036, "#57C7F5"), circ(0.12, 0.2, 0.24, 0.038, "#FFE27A"), rect(0.82, 0.24, 0, -0.1, 0.039, "#1E7FD6"), rect(0.82, 0.14, 0, -0.23, 0.041, "#F2D59A"), tri([[-0.3, -0.18], [-0.02, -0.18], [-0.16, 0.12]], 0.043, "#FF5A5F")],
  () => [rect(0.82, 0.7, 0, 0.05, 0.036, "#F4A64A"), circ(0.29, 0, 0.05, 0.038, "#FBE3B0"), circ(0.25, 0, 0.05, 0.04, "#E8452C"), circ(0.05, -0.1, 0.14, 0.042, "#FFF2D0"), circ(0.05, 0.12, 0.08, 0.042, "#FFF2D0"), circ(0.05, -0.02, -0.08, 0.042, "#FFF2D0"), circ(0.035, 0.05, 0.2, 0.043, "#3E9B4F"), circ(0.035, -0.14, -0.02, 0.043, "#3E9B4F")],
  () => [rect(0.82, 0.7, 0, 0.05, 0.036, "#8FD694"), circ(0.1, -0.2, 0.16, 0.037, "#7A4A2B", 0.8, 1.7), circ(0.1, 0.2, 0.16, 0.037, "#7A4A2B", 0.8, 1.7), circ(0.22, 0, 0.04, 0.039, "#C58B57"), circ(0.12, 0, -0.05, 0.041, "#F2DDC2", 1, 0.8), circ(0.035, -0.08, 0.09, 0.043, "#1A1411"), circ(0.035, 0.08, 0.09, 0.043, "#1A1411"), circ(0.042, 0, -0.01, 0.043, "#1A1411", 1.2, 0.85)],
  () => [rect(0.82, 0.7, 0, 0.05, 0.036, "#B79BFF"), circ(0.3, 0, -0.3, 0.038, "#E4572E", 1, 0.9), rect(0.82, 0.16, 0, -0.38, 0.039, "#FFFFFF"), circ(0.17, 0, 0.13, 0.041, "#3A2418", 1.08, 1.12), circ(0.14, 0, 0.09, 0.043, "#E3AE86", 1, 1.12), circ(0.018, -0.05, 0.11, 0.045, "#1A1411"), circ(0.018, 0.05, 0.11, 0.045, "#1A1411")],
  () => [rect(0.82, 0.7, 0, 0.05, 0.036, "#FF9E7A"), circ(0.1, -0.18, 0.24, 0.037, "#FFE9B8"), tri([[-0.41, -0.3], [0.12, -0.3], [-0.14, 0.2]], 0.039, "#5B4B8A"), tri([[-0.08, -0.3], [0.41, -0.3], [0.2, 0.1]], 0.041, "#3E3568"), tri([[-0.2, 0.085], [-0.08, 0.085], [-0.14, 0.2]], 0.042, "#FFFFFF")],
  () => [rect(0.82, 0.7, 0, 0.05, 0.036, "#241B52"), ...["#FF4D8D", "#FFD23F", "#37D6C0", "#6FB4FF", "#FF8A3D", "#9BE15D"].flatMap((c, i) => [circ(0.085, -0.28 + (i % 3) * 0.28, 0.24 - Math.floor(i / 3) * 0.24, 0.038, c, 0.9, 1.1), rect(0.008, 0.12, -0.28 + (i % 3) * 0.28, 0.1 - Math.floor(i / 3) * 0.24, 0.037, "#D7DDF0")])],
];
const postG = PICS.map((pic, k) =>
  once(() =>
    fuse([
      paint(new RoundedBoxGeometry(PW, PH, 0.06, 4, 0.028), "#F3F5FA"),
      circ(0.055, -0.34, 0.5, 0.036, "#D9327A"),
      circ(0.043, -0.34, 0.5, 0.038, ["#E3AE86", "#8A5A3C", "#EFC3A0", "#C98B5E", "#EBC09B", "#D9A077"][k]),
      rect(0.3, 0.034, -0.1, 0.515, 0.036, "#3A4256"),
      rect(0.2, 0.024, -0.15, 0.472, 0.036, "#A9B1C4"),
      ...pic(),
      rect(0.92, 0.0001, 0, -0.3, 0.036, "#F3F5FA"),
      heart(0.055, -0.33, -0.41, 0.046, "#FF2E5B"),
      circ(0.05, -0.18, -0.405, 0.046, "#3A4256"),
      circ(0.034, -0.18, -0.405, 0.047, "#F3F5FA"),
      rect(0.5, 0.028, -0.13, -0.5, 0.046, "#3A4256"),
      rect(0.32, 0.024, -0.22, -0.545, 0.046, "#A9B1C4"),
    ]),
  ),
);
const postM = once(() => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, clearcoat: 0.35, envMapIntensity: 0.3, side: THREE.DoubleSide }));
export const Post3D: React.FC<{ kind?: number }> = ({ kind = 0 }) => <mesh geometry={postG[((kind % 6) + 6) % 6]()} material={postM()} />;

// ---------------------------------------------------------------- rascacielos
const floorG = once(() => new RoundedBoxGeometry(1.3, 0.07, 1.3, 3, 0.02));
const glassF = once(() => new THREE.BoxGeometry(1.2, 0.16, 1.2));
const winG = once(() => {
  const l: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 5; i++) {
    const w = new THREE.PlaneGeometry(0.17, 0.105);
    l.push(w.clone().translate(-0.46 + i * 0.23, 0, 0.606), w.clone().rotateY(PI / 2).translate(0.606, 0, -0.46 + i * 0.23), w.clone().rotateY(-PI / 2).translate(-0.606, 0, -0.46 + i * 0.23));
  }
  return flat(l);
});
const signG = once(() => new RoundedBoxGeometry(1.62, 0.56, 0.08, 5, 0.035));
export const Sky3D: React.FC<{ n: number; sign?: string; color?: string; lit?: string }> = ({ n, sign = "IA, S. A.", color = "#25407E", lit = "#8FD0FF" }) => {
  const slab = usePhys("#B9C6DE", { metalness: 0.4, roughness: 0.3 });
  const glass = usePhys(color, { metalness: 0.3, roughness: 0.14, clearcoat: 1 });
  const win = useLit(lit, 1);
  const win2 = useLit("#FFD98A", 1);
  const red = useLit("#FF4B4B", 1.1);
  const signM = usePhys("#0B1738", { roughness: 0.4, clearcoat: 0.8 });
  const signT = useLit("#F3F8FF", 0.4);
  const M = 14;
  const H = 0.235;
  const top = Math.min(M, n) * H;
  return (
    <group>
      <mesh geometry={floorG()} material={slab} position={[0, 0.035, 0]} scale={[1.14, 1, 1.14]} />
      {Array.from({ length: M }, (_, i) => {
        const q = cl01(n - i);
        if (q <= 0) return null;
        const y = 0.07 + i * H + (1 - q) * (1 - q) * 1.4;
        const s = 1 + 0.16 * Math.sin(PI * q) * (q < 1 ? 1 : 0);
        return (
          <group key={i} position={[0, y, 0]} scale={[s, 1, s]}>
            <mesh geometry={glassF()} material={glass} position={[0, 0.085, 0]} />
            <mesh geometry={winG()} material={random(`w${i}`) > 0.42 ? win : win2} position={[0, 0.085, 0]} />
            <mesh geometry={floorG()} material={slab} position={[0, 0.2, 0]} />
          </group>
        );
      })}
      {n >= M ? (
        <group position={[0, top + 0.07, 0]}>
          <mesh material={slab} position={[0, 0.36, -0.3]}>
            <cylinderGeometry args={[0.018, 0.03, 0.72, 12]} />
          </mesh>
          <mesh geometry={ball()} material={red} position={[0, 0.74, -0.3]} scale={0.045} />
          <mesh geometry={signG()} material={signM} position={[0, 0.3, 0.44]} />
          <Text3D text={sign} material={signT} mode="none" size={0.36} depth={0.05} bevel={0.008} position={[0, 0.3, 0.5]} />
        </group>
      ) : null}
    </group>
  );
};

// ---------------------------------------------------------------- móvil con ajustes
const setG = once(() => ({
  body: new RoundedBoxGeometry(1.94, 3.1, 0.22, 8, 0.11),
  screen: new RoundedBoxGeometry(1.78, 2.92, 0.03, 6, 0.014),
  head: new RoundedBoxGeometry(1.78, 0.5, 0.03, 4, 0.014),
  row: new RoundedBoxGeometry(1.62, 0.52, 0.06, 5, 0.028),
  knob: new THREE.CylinderGeometry(0.135, 0.135, 0.06, 36).rotateX(PI / 2),
}));
export type SetRow = { a: string; b?: string };
/** `head` = [color, brillo] de la cabecera (por defecto, los de Instagram); `ts` = tamaño del título. */
export const Settings3D: React.FC<{ step?: number; rows: SetRow[]; title?: string; slug?: string; accent?: string; head?: [string, string]; ts?: number }> = ({ step = 0, rows, title = "INSTAGRAM", slug = "instagram", accent = "#0B6CFF", head = ["#7A1FC4", "#B0206F"], ts = 0.215 }) => {
  const g = setG();
  const metal = usePhys("#D5DCEA", { metalness: 0.6, roughness: 0.24 });
  const scr = usePhys("#0B1020", { roughness: 0.35, clearcoat: 0.2, specularIntensity: 0.4, envMapIntensity: 0.12, emissive: new THREE.Color("#0D1630"), emissiveIntensity: 0.8 });
  const bar = usePhys(head[0], { roughness: 0.45, envMapIntensity: 0.3, emissive: new THREE.Color(head[1]), emissiveIntensity: 0.55 });
  const ink = useLit("#FFFFFF", 0.98);
  const soft = useLit("#9FB0D4", 0.95);
  const off = usePhys("#1C2743", { roughness: 0.5, envMapIntensity: 0.25, emissive: new THREE.Color("#141E3A"), emissiveIntensity: 0.6 });
  const on = usePhys(accent, { roughness: 0.4, envMapIntensity: 0.35, emissive: new THREE.Color(accent), emissiveIntensity: 0.6 });
  const done = usePhys("#12904C", { roughness: 0.4, envMapIntensity: 0.35, emissive: new THREE.Color("#0E8444"), emissiveIntensity: 0.6 });
  return (
    <group>
      <mesh geometry={g.body} material={metal} />
      <mesh geometry={g.screen} material={scr} position={[0, 0, 0.102]} />
      <mesh geometry={g.head} material={bar} position={[0, 1.2, 0.116]} />
      <group position={[-0.62, 1.19, 0.15]}>
        <BrandLogo3D slug={slug} size={0.3} depth={0.03} color="#FFFFFF" metal={0.05} rough={0.5} glow={0.4} />
      </group>
      <Text3D text={title} material={ink} mode="none" size={ts} depth={0.014} bevel={0} position={[0.16, 1.19, 0.14]} />
      {rows.map((r, i) => {
        const q = cl01(step - i); // 0 apagada · 1 marcada
        const now = step > i && step <= i + 1.001;
        const y = 0.58 - i * 0.66;
        const k = Math.sin(PI * Math.min(1, q * 1.2)) * (q < 0.9 ? 1 : 0);
        return (
          <group key={i} position={[0, y, 0.15 + 0.12 * k + (now ? 0.05 : 0)]} scale={1 + 0.07 * k + (now ? 0.05 : 0)}>
            <mesh geometry={g.row} material={q <= 0.02 ? off : now ? on : done} />
            <mesh geometry={g.knob} material={metal} position={[-0.62, 0, 0.03]} />
            <Text3D text={String(i + 1)} material={off} mode="none" size={0.17} depth={0.012} bevel={0} position={[-0.62, 0, 0.066]} />
            <Text3D text={r.a} material={ink} mode="none" size={(r.b ? 0.158 : 0.18) * Math.min(1, 13 / r.a.length)} depth={0.012} bevel={0} position={[0.15, r.b ? 0.1 : 0, 0.036]} />
            {r.b ? <Text3D text={r.b} material={q > 0.02 ? ink : soft} mode="none" size={0.158 * Math.min(1, 13 / r.b.length)} depth={0.012} bevel={0} position={[0.15, -0.11, 0.036]} /> : null}
          </group>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- jefe: corbata y maletín
const tieG = once(() => {
  const o = { depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2 };
  const a = new THREE.Shape([new THREE.Vector2(-0.052, 0.03), new THREE.Vector2(0.052, 0.03), new THREE.Vector2(0.034, -0.065), new THREE.Vector2(-0.034, -0.065)]);
  const b = new THREE.Shape([new THREE.Vector2(-0.03, -0.075), new THREE.Vector2(0.03, -0.075), new THREE.Vector2(0.07, -0.38), new THREE.Vector2(0, -0.455), new THREE.Vector2(-0.07, -0.38)]);
  return flat([new THREE.ExtrudeGeometry(a, o).translate(0, 0, 0.008), new THREE.ExtrudeGeometry(b, o)]);
});
export const Tie3D: React.FC<{ color?: string }> = ({ color = "#E2202E" }) => <mesh geometry={tieG()} material={usePhys(color, { roughness: 0.5, clearcoat: 0.3 })} />;
export const Case3D: React.FC<{ color?: string }> = ({ color = "#5A3620" }) => {
  const m = usePhys(color, { roughness: 0.5 });
  const gold = usePhys("#E0A73A", { metalness: 0.7, roughness: 0.28 });
  const g = useMemo(() => ({ box: new RoundedBoxGeometry(0.62, 0.42, 0.17, 4, 0.045).translate(0, -0.3, 0), h: new THREE.TorusGeometry(0.1, 0.022, 10, 24, PI).translate(0, -0.095, 0), l: new RoundedBoxGeometry(0.07, 0.07, 0.03, 2, 0.01) }), []);
  return (
    <group>
      <mesh geometry={g.box} material={m} />
      <mesh geometry={g.h} material={gold} />
      {[-0.16, 0.16].map((x) => (
        <mesh key={x} geometry={g.l} material={gold} position={[x, -0.18, 0.09]} />
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- bocadillo
export const Block3D: React.FC<{ lines: string[]; size?: number; color?: string; ink?: string; w?: number; tail?: -1 | 0 | 1 }> = ({ lines, size = 0.4, color = "#F4F7FD", ink = "#0A1430", w: minW = 0, tail = -1 }) => {
  const w = useMemo(() => Math.max(minW, ...lines.map((x) => textGeo(x, { size, depth: 0.04, bevel: 0.006 }).w)) + 0.5, [minW, size, lines.join("|")]);
  const h = 0.42 + lines.length * size * 1.28;
  const g = useMemo(() => {
    const l: THREE.BufferGeometry[] = [new RoundedBoxGeometry(w, h, 0.2, 7, 0.095)];
    if (tail) l.push(new THREE.ConeGeometry(0.2, 0.5, 4).rotateY(PI / 4).scale(1, 1, 0.42).rotateZ(PI + tail * 0.35).translate(tail * (w / 2 - 0.55), -h / 2 - 0.15, 0));
    return flat(l);
  }, [w, h, tail]);
  const m = usePhys(color, { roughness: 0.42, clearcoat: 0.7, envMapIntensity: 0.4 });
  const t = usePhys(ink, { roughness: 0.5, envMapIntensity: 0.4 });
  return (
    <group>
      <mesh geometry={g} material={m} />
      {lines.map((x, i) => (
        <Text3D key={i} text={x} material={t} mode="none" size={size} depth={0.04} bevel={0.006} position={[0, ((lines.length - 1) / 2 - i) * size * 1.28, 0.115]} />
      ))}
    </group>
  );
};
