/**
 * KIT 3D «EUROPA» — Unión Europea, IA propia, «entrenar» un modelo (gimnasio), idiomas, cables que se desenchufan, carreras.
 *   Europa3D     robot atleta con brazos y piernas articulados (cinemática inversa): `hands`/`feet` [izq, dcha] son puntos del espacio del robot;
 *                `squat` 0-1, `mood` on | happy | wide | effort | off, `shell`, `band` (cinta), `eye`, `bib` (dorsal)   pies en y = 0, ~1,95 de alto, mira a +z
 *                poses hechas: idlePose(t) · runPose(fase) · liftPose(k) (k 0 = barra en el suelo, 0,5 = al pecho, 1 = arriba)
 *   Barbell3D    barra con discos azules y estrella dorada (`plates` 0-3 por lado)                       centrada, eje X, 3 de largo
 *   StarRing3D   las 12 estrellas de la bandera en círculo: `p` 0-12 (salen una a una), `spin`, `zero` 0-12 (se vuelven ceros)   centrado, radio `r`
 *   Flag3D       bandera que ondea con su mástil: eu | it | de | us | cn | es                              base del mástil en y = 0
 *   Jupiter3D    planeta Júpiter con sus bandas y la Gran Mancha Roja                                     centrado, radio 1
 *   LangDisc3D   ficha con el código de un idioma (`gold` 0-1) · LANGS: las 24 lenguas oficiales de la UE   centrada, radio 0,27
 *   Plug3D       enchufe con dos patillas (mira a +x)                                                     centrado, ~0,5 de largo
 *   Popup3D      ventana emergente con botón (descargas falsas)                                           centrada, 2,2 × 1,7
 */
import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V3 } from "./models3d";
import { Text3D } from "./print3d";

const PI = Math.PI;
const once = <T,>(f: () => T) => {
  let v: T | null = null;
  return () => (v ??= f());
};
const usePhys = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => {
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.6, envMapIntensity: 0.75, ...o }), []);
  m.color.set(color);
  return m;
};
const useLit = (color: string, k = 1) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide }), []);
  m.color.set(color).multiplyScalar(k);
  return m;
};
const useGold = (k = 1) => {
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#F5B71C", metalness: 0.35, roughness: 0.26, clearcoat: 1, envMapIntensity: 0.9, emissive: "#A35E00" }), []);
  m.emissiveIntensity = 0.55 * k;
  return m;
};
const V = (p: V3) => new THREE.Vector3(p[0], p[1], p[2]);
const UP = new THREE.Vector3(0, 1, 0);
export const EU = { blue: "#1B4FD0", deep: "#0B2C8A", gold: "#F5B71C", light: "#FFD75E" };

// ---------------------------------------------------------------- estrella
const starShape = (r: number, k = 0.4) => {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = PI / 2 + (i * PI) / 5;
    const q = i % 2 ? r * k : r;
    if (i) s.lineTo(Math.cos(a) * q, Math.sin(a) * q);
    else s.moveTo(Math.cos(a) * q, Math.sin(a) * q);
  }
  s.closePath();
  return s;
};
const starGeo = once(() => new THREE.ExtrudeGeometry(starShape(1), { depth: 0.24, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.07, bevelSegments: 4 }).translate(0, 0, -0.12));

export const StarRing3D: React.FC<{ r?: number; size?: number; p?: number; spin?: number; zero?: number; glow?: number; beat?: number; flip?: number }> = ({ r = 1.3, size = 0.2, p = 12, spin = 0, zero = 0, glow = 1, beat = 0, flip = 0 }) => {
  const gold = useGold(glow);
  return (
    <>
      {Array.from({ length: 12 }, (_, i) => {
        const q = Math.max(0, Math.min(1, p - i));
        if (q <= 0) return null;
        const a = PI / 2 - (i / 12) * PI * 2 + spin;
        const pop = q < 1 ? 1 + 0.9 * Math.sin(PI * q) * (1 - q) : 1;
        const z = Math.max(0, Math.min(1, zero - i));
        const s = size * q * pop * (1 + 0.16 * beat);
        const turn = z * PI + flip;
        return (
          <group key={i} position={[Math.cos(a) * r, Math.sin(a) * r, 0]} rotation={[0, turn, 0]}>
            {z < 0.5 ? <mesh geometry={starGeo()} material={gold} scale={s} /> : <Text3D text="0" material={gold} mode="none" size={size * 2.5 * (1 + 0.5 * Math.sin(PI * z))} depth={0.12} bevel={0.02} rotation={[0, PI, 0]} />}
          </group>
        );
      })}
    </>
  );
};
export const StarMesh: React.FC<{ r?: number; glow?: number }> = ({ r = 1, glow = 1 }) => {
  const gold = useGold(glow);
  return <mesh geometry={starGeo()} material={gold} scale={r} />;
};

// ---------------------------------------------------------------- barra con discos
const plateGeo = once(() => {
  const pts: [number, number][] = [[0.045, -0.05], [0.12, -0.075], [0.16, -0.075], [0.17, -0.045], [0.34, -0.045], [0.36, -0.08], [0.45, -0.08], [0.47, -0.06], [0.47, 0.06], [0.45, 0.08], [0.36, 0.08], [0.34, 0.045], [0.17, 0.045], [0.16, 0.075], [0.12, 0.075], [0.045, 0.05]];
  return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 64).rotateZ(PI / 2);
});
const barGeo = once(() => new THREE.CylinderGeometry(0.034, 0.034, 3, 20).rotateZ(PI / 2));
const sleeveGeo = once(() => new THREE.CylinderGeometry(0.052, 0.052, 0.62, 24).rotateZ(PI / 2));
const collarGeo = once(() => new THREE.CylinderGeometry(0.085, 0.085, 0.06, 28).rotateZ(PI / 2));
const PL = [
  { x: 0, k: 1, c: 0 },
  { x: 0.17, k: 0.84, c: 1 },
  { x: 0.32, k: 0.64, c: 2 },
];
export const Barbell3D: React.FC<{ plates?: number; color?: string; second?: string; third?: string; roll?: number; pop?: number[] }> = ({ plates = 3, color = EU.blue, second = "#E2A41A", third = "#93A5C8", roll = 0, pop }) => {
  const steel = usePhys("#AEB9CC", { metalness: 0.85, roughness: 0.24, envMapIntensity: 1.1 });
  const m0 = usePhys(color, { roughness: 0.36 });
  const m1 = usePhys(second, { roughness: 0.34, metalness: 0.2 });
  const m2 = usePhys(third, { roughness: 0.4 });
  const mats = [m0, m1, m2];
  const gold = useGold(1);
  return (
    <group>
      <mesh geometry={barGeo()} material={steel} />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.98, 0, 0]} scale={[s, 1, 1]}>
          <mesh geometry={collarGeo()} material={steel} position={[-0.1, 0, 0]} />
          <mesh geometry={sleeveGeo()} material={steel} position={[0.25, 0, 0]} />
          {PL.map((d, i) => {
            const q = pop ? pop[i] : plates > i ? 1 : 0;
            if (q <= 0) return null;
            return (
              <group key={i} position={[d.x + (1 - q) * 1.3, 0, 0]} rotation={[roll, 0, 0]} scale={d.k}>
                <mesh geometry={plateGeo()} material={mats[d.c]} />
                {Array.from({ length: 6 }, (_, j) => {
                  const a = (j / 6) * PI * 2;
                  return i === 0 ? <mesh key={j} geometry={starGeo()} material={gold} position={[0.06, Math.cos(a) * 0.26, Math.sin(a) * 0.26]} rotation={[0, PI / 2, 0]} scale={0.055} /> : null;
                })}
              </group>
            );
          })}
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- robot atleta
const tube = once(() => new THREE.CylinderGeometry(1, 1, 1, 22));
const ball = once(() => new THREE.SphereGeometry(1, 26, 20));
const torsoG = once(() => {
  const g = new THREE.LatheGeometry(
    new THREE.SplineCurve([[0.0001, -0.34], [0.17, -0.33], [0.24, -0.24], [0.235, -0.1], [0.29, 0.08], [0.33, 0.2], [0.27, 0.31], [0.12, 0.36], [0.0001, 0.365]].map(([a, b]) => new THREE.Vector2(a, b))).getPoints(40),
    44,
  );
  g.scale(1.06, 1, 0.82);
  return g;
});
const headG = once(() => new RoundedBoxGeometry(0.86, 0.62, 0.58, 6, 0.23));
const faceG = once(() => new RoundedBoxGeometry(0.68, 0.42, 0.1, 5, 0.05));
const bandG = once(() => new RoundedBoxGeometry(0.885, 0.115, 0.605, 6, 0.055));
const shoeG = once(() => new RoundedBoxGeometry(0.23, 0.15, 0.42, 5, 0.07).translate(0, 0, 0.07));
const soleG = once(() => new RoundedBoxGeometry(0.25, 0.05, 0.45, 4, 0.022).translate(0, -0.065, 0.07));
const beltG = once(() => new THREE.TorusGeometry(0.235, 0.045, 12, 44).rotateX(PI / 2).scale(1.08, 1.4, 0.86));
const eyeG = once(() => new RoundedBoxGeometry(0.105, 0.19, 0.02, 4, 0.01));
const arcG = once(() => new THREE.TorusGeometry(0.078, 0.025, 10, 22, PI));
const wideG = once(() => new THREE.RingGeometry(0.06, 0.1, 32));
const dotG = once(() => new THREE.CircleGeometry(0.032, 20));
const barG = once(() => new RoundedBoxGeometry(0.15, 0.036, 0.02, 3, 0.01));
const smileG = once(() => new THREE.TorusGeometry(0.075, 0.017, 8, 22, PI));
const teethG = once(() => new RoundedBoxGeometry(0.2, 0.07, 0.02, 3, 0.01));
const earG = once(() => new THREE.CylinderGeometry(0.115, 0.115, 0.08, 28).rotateZ(PI / 2));
const earL = once(() => new THREE.TorusGeometry(0.08, 0.015, 8, 28).rotateY(PI / 2));
const bibG = once(() => new RoundedBoxGeometry(0.36, 0.26, 0.02, 4, 0.01));

/** Codo o rodilla: dos huesos iguales de largo L entre a y b; si no llegan, se estiran (brazos telescópicos). */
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
  const m = a.clone().add(b).multiplyScalar(0.5);
  return <mesh geometry={tube()} material={mat} position={m} quaternion={q} scale={[r, n, r]} />;
};
const Ball: React.FC<{ p: THREE.Vector3; r: number; mat: THREE.Material }> = ({ p, r, mat }) => <mesh geometry={ball()} material={mat} position={p} scale={r} />;

export type EuMood = "on" | "happy" | "wide" | "effort" | "off";
export type EuPose = { hands: [V3, V3]; feet?: [V3, V3]; squat?: number; lean?: number; hop?: number; elbows?: V3 };
export const idlePose = (t: number): EuPose => ({ hands: [[-0.52, 0.74 + 0.02 * Math.sin(t / 9), 0.16], [0.52, 0.74 + 0.02 * Math.sin(t / 9 + 0.6), 0.16]], squat: 0.05 + 0.03 * Math.sin(t / 9) });
/** Carrera: `ph` avanza ~0,62 rad por fotograma para un trote rápido; `k` = amplitud. */
export const runPose = (ph: number, k = 1): EuPose => {
  const foot = (s: number): V3 => {
    const p = ph + (s > 0 ? 0 : PI);
    return [s * 0.15, 0.08 + 0.34 * k * Math.max(0, Math.cos(p)), 0.46 * k * Math.sin(p)];
  };
  const hand = (s: number): V3 => {
    const p = ph + (s > 0 ? PI : 0);
    return [s * 0.42, 0.98 + 0.14 * k * Math.sin(p), 0.16 + 0.36 * k * Math.sin(p)];
  };
  return { hands: [hand(-1), hand(1)], feet: [foot(-1), foot(1)], squat: 0.12, lean: 0.16 * k, hop: 0.07 * k * Math.abs(Math.sin(ph)), elbows: [0.5, -0.4, -1] };
};
/** Altura de la barra en cada fase del levantamiento (para colocar Barbell3D donde están las manos). */
export const barY = (k: number) => (k < 0.5 ? 0.47 + (1.2 - 0.47) * (k / 0.5) : 1.2 + (2.2 - 1.2) * ((k - 0.5) / 0.5));
export const barZ = (k: number) => 0.42 - 0.34 * k;
export const liftPose = (k: number, grip = 0.62): EuPose => {
  const y = barY(k);
  const z = barZ(k);
  const sq = k < 0.5 ? 1 - k * 1.7 : 0.15 + 0.35 * Math.max(0, 1 - Math.abs(k - 0.6) / 0.12);
  return { hands: [[-grip, y, z], [grip, y, z]], squat: Math.max(0, sq), lean: k < 0.5 ? 0.32 * (1 - k * 2) : 0, feet: [[-0.3, 0.08, 0], [0.3, 0.08, 0]], elbows: [0.9, -0.5, -0.35] };
};
export const Europa3D: React.FC<{
  t: number;
  pose?: EuPose;
  mood?: EuMood;
  look?: [number, number];
  shell?: string;
  trim?: string;
  band?: string;
  eye?: string;
  power?: number;
  bib?: string;
  star?: boolean;
  seed?: number;
}> = ({ t, pose, mood = "on", look = [0, 0], shell = EU.blue, trim = "#B9C6DE", band = "#E8AC1E", eye = "#FFD03A", power = 1, bib, star = true, seed = 0 }) => {
  const body = usePhys(shell, { roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.16 });
  const soft = usePhys(trim, { roughness: 0.45 });
  const dark = usePhys("#131C33", { roughness: 0.4, metalness: 0.4 });
  const face = usePhys("#04070F", { roughness: 0.4, clearcoat: 0.25, specularIntensity: 0.35, envMapIntensity: 0.16 });
  const cloth = usePhys(band, { roughness: 0.62, clearcoat: 0.2, sheen: 1, sheenColor: new THREE.Color("#FFE7A8") });
  const lit = useLit(eye, 0.2 + 1.0 * power);
  const p = pose ?? idlePose(t);
  const sq = p.squat ?? 0;
  const hip = 0.7 - 0.3 * sq + (p.hop ?? 0);
  const lean = p.lean ?? 0;
  // el tronco se inclina desde la cadera: hombros y cabeza en el sistema del robot
  const up = (x: number, y: number, z: number) => new THREE.Vector3(x, hip + y * Math.cos(lean) - z * Math.sin(lean), y * Math.sin(lean) + z * Math.cos(lean));
  const feet = (p.feet ?? [[-0.17, 0.08, 0], [0.17, 0.08, 0]]).map((q) => V(q as V3));
  const elb = p.elbows ?? [0.7, -0.5, -0.8];
  const bl = (t + Math.floor(random(`eb${seed}`) * 80)) % 88 < 4 ? 0.12 : 1;
  const md: EuMood = power < 0.25 ? "off" : mood;
  const ez = 0.302;
  return (
    <group>
      {[-1, 1].map((s, i) => {
        const h = up(s * 0.14, -0.04, 0);
        const f = feet[i].clone();
        const ank = f.clone().add(new THREE.Vector3(0, 0.06, -0.02));
        const kn = joint(h, ank, 0.34, new THREE.Vector3(s * 0.25, 0, 1));
        const sh = up(s * 0.335, 0.53, 0);
        const ha = V(p.hands[i]);
        const el = joint(sh, ha, 0.36, new THREE.Vector3(s * elb[0], elb[1], elb[2]));
        const tip = p.feet ? Math.min(0.9, Math.max(0, (f.y - 0.08) * 2.4)) : 0;
        return (
          <React.Fragment key={s}>
            <Limb a={h} b={kn} r={0.095} mat={body} />
            <Ball p={kn} r={0.108} mat={dark} />
            <Limb a={kn} b={ank} r={0.078} mat={soft} />
            <group position={f} rotation={[tip, s * 0.08, 0]}>
              <mesh geometry={shoeG()} material={cloth} />
              <mesh geometry={soleG()} material={soft} />
            </group>
            <Ball p={sh} r={0.125} mat={body} />
            <Limb a={sh} b={el} r={0.078} mat={body} />
            <Ball p={el} r={0.09} mat={dark} />
            <Limb a={el} b={ha} r={0.066} mat={soft} />
            <Ball p={ha.clone().lerp(el, 0.16)} r={0.088} mat={cloth} />
            <Ball p={ha} r={0.108} mat={dark} />
          </React.Fragment>
        );
      })}
      <group position={[0, hip, 0]} rotation={[lean, 0, 0]}>
        <mesh geometry={torsoG()} material={body} position={[0, 0.31, 0]} />
        <mesh geometry={beltG()} material={dark} position={[0, 0.1, 0]} />
        {bib ? (
          <group position={[0, 0.4, 0.275]} rotation={[-0.06, 0, 0]}>
            <mesh geometry={bibG()} material={soft} />
            <Text3D text={bib} material={dark} mode="none" size={0.17} depth={0.02} bevel={0.004} position={[0, 0, 0.018]} />
          </group>
        ) : star ? (
          <group position={[0, 0.42, 0.262]} rotation={[-0.08, 0, 0]}>
            <StarMesh r={0.125} glow={1.2} />
          </group>
        ) : null}
        <group position={[0, 0.67, 0]} rotation={[look[1] - lean * 0.8 + (1 - power) * 0.4, look[0], 0]}>
          <group position={[0, 0.34, 0.02]}>
            <mesh geometry={headG()} material={body} />
            <mesh geometry={faceG()} material={face} position={[0, -0.035, 0.252]} />
            <mesh geometry={bandG()} material={cloth} position={[0, 0.2, 0]} />
            {[-1, 1].map((s) => (
              <React.Fragment key={s}>
                <mesh geometry={earG()} material={dark} position={[s * 0.45, -0.02, 0]} />
                <mesh geometry={earL()} material={lit} position={[s * 0.492, -0.02, 0]} />
                <group position={[s * 0.165, -0.015, ez + 0.006]} scale={[1, md === "on" || md === "wide" ? bl : 1, 1]}>
                  {md === "on" ? <mesh geometry={eyeG()} material={lit} /> : null}
                  {md === "happy" ? <mesh geometry={arcG()} material={lit} position={[0, -0.03, 0]} /> : null}
                  {md === "off" ? <mesh geometry={barG()} material={soft} /> : null}
                  {md === "wide" ? (
                    <>
                      <mesh geometry={wideG()} material={lit} />
                      <mesh geometry={dotG()} material={lit} />
                    </>
                  ) : null}
                  {md === "effort" ? (
                    <>
                      <mesh geometry={barG()} material={lit} position={[0, 0.038, 0]} rotation={[0, 0, -s * 0.52]} />
                      <mesh geometry={barG()} material={lit} position={[0, -0.034, 0]} rotation={[0, 0, s * 0.52]} />
                    </>
                  ) : null}
                </group>
              </React.Fragment>
            ))}
            {md === "happy" ? <mesh geometry={smileG()} material={lit} position={[0, -0.135, ez + 0.006]} rotation={[0, 0, PI]} /> : null}
            {md === "effort" ? <mesh geometry={teethG()} material={lit} position={[0, -0.165, ez + 0.006]} /> : null}
            {md === "wide" ? <mesh geometry={dotG()} material={lit} position={[0, -0.165, ez + 0.01]} scale={1.2} /> : null}
          </group>
        </group>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- banderas
export type FlagKind = "eu" | "it" | "de" | "us" | "cn" | "es";
const FLAGS: Partial<Record<FlagKind, THREE.CanvasTexture>> = {};
const WHITE = "#B9C2D0";
const star2 = (c: CanvasRenderingContext2D, x: number, y: number, r: number, rot = 0) => {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -PI / 2 + rot + (i * PI) / 5;
    const q = i % 2 ? r * 0.382 : r;
    c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  c.closePath();
  c.fill();
};
const flagTex = (k: FlagKind) => {
  const hit = FLAGS[k];
  if (hit) return hit;
  const W = 600;
  const H = 400;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const c = cv.getContext("2d")!;
  const rect = (col: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  if (k === "eu") {
    rect("#12379E", 0, 0, W, H);
    c.fillStyle = "#F2B91D";
    for (let i = 0; i < 12; i++) star2(c, W / 2 + Math.sin((i * PI) / 6) * 133, H / 2 - Math.cos((i * PI) / 6) * 133, 23);
  } else if (k === "it") {
    rect("#0B7F40", 0, 0, 200, H);
    rect(WHITE, 200, 0, 200, H);
    rect("#B7232E", 400, 0, 200, H);
  } else if (k === "de") {
    rect("#0C0C10", 0, 0, W, 134);
    rect("#B3161B", 0, 133, W, 134);
    rect("#E3A90E", 0, 266, W, 134);
  } else if (k === "es") {
    rect("#A8161C", 0, 0, W, H);
    rect("#E8B012", 0, 100, W, 200);
  } else if (k === "cn") {
    rect("#C01F1B", 0, 0, W, H);
    c.fillStyle = "#F0C11C";
    star2(c, 100, 100, 60);
    [[200, 40, 0.4], [240, 80, 0.12], [240, 140, -0.1], [200, 180, 0.3]].forEach(([x, y, r]) => star2(c, x, y, 20, r));
  } else {
    for (let i = 0; i < 13; i++) rect(i % 2 ? WHITE : "#A71E2F", 0, (i * H) / 13, W, H / 13 + 1);
    rect("#24305E", 0, 0, 240, (H * 7) / 13);
    c.fillStyle = WHITE;
    for (let r = 0; r < 9; r++) for (let q = 0; q < (r % 2 ? 5 : 6); q++) star2(c, 20 + q * 40 + (r % 2 ? 20 : 0), 21 + r * 21.6, 8.5);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  FLAGS[k] = t;
  return t;
};
const poleG = once(() => new THREE.CylinderGeometry(0.032, 0.038, 1, 18).translate(0, 0.5, 0));
const footG = once(() => new THREE.CylinderGeometry(0.17, 0.22, 0.07, 36).translate(0, 0.035, 0));
export const Flag3D: React.FC<{ kind: FlagKind; w?: number; pole?: number; wave?: number; seed?: number; left?: boolean }> = ({ kind, w = 1.2, pole = 2.2, wave = 1, seed = 0, left = false }) => {
  const f = useCurrentFrame();
  const h = (w * 2) / 3;
  const g = useMemo(() => new THREE.PlaneGeometry(w, h, 30, 10).translate(w / 2, 0, 0), [w, h]);
  const base = useMemo(() => Float32Array.from(g.getAttribute("position").array), [g]);
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = base[i * 3];
    const y = base[i * 3 + 1];
    const k = x / w;
    p.setXYZ(i, x * (1 - 0.04 * k), y - 0.09 * w * k * k + 0.03 * w * k * Math.sin(k * 6 - f * 0.24 + seed), 0.12 * w * wave * k * Math.sin(k * 7.2 + y * 0.8 - f * 0.27 + seed));
  }
  p.needsUpdate = true;
  g.computeVertexNormals();
  const cloth = useMemo(() => new THREE.MeshPhysicalMaterial({ map: flagTex(kind), roughness: 0.72, clearcoat: 0.12, side: THREE.DoubleSide, envMapIntensity: 0.55 }), [kind]);
  const steel = usePhys("#9FACC4", { metalness: 0.8, roughness: 0.28 });
  const gold = useGold(0.8);
  return (
    <group>
      <mesh geometry={poleG()} material={steel} scale={[1, pole, 1]} />
      <mesh geometry={footG()} material={steel} />
      <mesh geometry={ball()} material={gold} position={[0, pole + 0.05, 0]} scale={0.07} />
      <group position={[0, pole - h / 2 - 0.04, 0]} rotation={[0, left ? PI : 0, 0]}>
        <mesh geometry={g} material={cloth} />
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- Júpiter
const JUP: [number, string][] = [[0, "#57493C"], [0.1, "#7E6B55"], [0.18, "#A58A67"], [0.255, "#BDA47E"], [0.32, "#9B5D36"], [0.4, "#7C4225"], [0.45, "#BF9C72"], [0.52, "#C7B08C"], [0.57, "#A5663D"], [0.63, "#874828"], [0.69, "#B79871"], [0.8, "#95795A"], [0.9, "#6E5C4A"], [1, "#4F443A"]];
const jupTex = once(() => {
  const W = 1024;
  const H = 512;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const c = cv.getContext("2d")!;
  const im = c.createImageData(W, H);
  const cols = JUP.map(([k, h]) => [k, parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const u = (x / W) * PI * 2;
      const v0 = y / H;
      const sx = ((x / W - 0.3 + 1.5) % 1) - 0.5;
      const sy = v0 - 0.62;
      const spot = Math.sqrt((sx / 0.075) ** 2 + (sy / 0.062) ** 2);
      const swirl = Math.exp(-((spot - 1.1) ** 2) * 6) * 0.03 * Math.sign(sy || 1);
      const w = 0.011 * Math.sin(u * 5 + v0 * 46) + 0.008 * Math.sin(u * 12 - v0 * 80 + 1.3) + 0.006 * Math.sin(u * 23 + v0 * 130 + Math.sin(u * 7) * 2) + 0.004 * Math.sin(u * 47 - v0 * 210);
      const v = Math.max(0, Math.min(0.9999, v0 + w + swirl));
      let i = 0;
      while (i < cols.length - 2 && v > cols[i + 1][0]) i++;
      const k = (v - cols[i][0]) / (cols[i + 1][0] - cols[i][0]);
      const e = k * k * (3 - 2 * k);
      const grain = 0.94 + 0.1 * Math.sin(u * 31 + v0 * 300 + 3 * Math.sin(u * 9 + v0 * 40));
      const red = spot < 1 ? 1 - spot ** 3 : 0;
      const rim = Math.exp(-((spot - 1.12) ** 2) * 60) * 0.5;
      const mixc = (a: number, r: number, l: number) => (a * grain * (1 - red) + r * red) * (1 - rim) + l * rim;
      const o = (y * W + x) * 4;
      im.data[o] = mixc(cols[i][1] + (cols[i + 1][1] - cols[i][1]) * e, 176, 205);
      im.data[o + 1] = mixc(cols[i][2] + (cols[i + 1][2] - cols[i][2]) * e, 66, 180);
      im.data[o + 2] = mixc(cols[i][3] + (cols[i + 1][3] - cols[i][3]) * e, 38, 145);
      im.data[o + 3] = 255;
    }
  c.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
});
const jupG = once(() => new THREE.SphereGeometry(1, 72, 52));
export const Jupiter3D: React.FC<{ spin?: number; glow?: number }> = ({ spin = 0, glow = 0.35 }) => {
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ map: jupTex(), emissiveMap: jupTex(), emissive: "#ffffff", roughness: 0.75, clearcoat: 0.15, envMapIntensity: 0.4 }), []);
  m.emissiveIntensity = glow;
  const halo = useMemo(() => new THREE.MeshBasicMaterial({ color: "#FFB877", transparent: true, opacity: 0.14, side: THREE.BackSide, depthWrite: false }), []);
  return (
    <group rotation={[0.08, 0, 0.09]}>
      <mesh geometry={jupG()} material={m} rotation={[0, spin, 0]} />
      <mesh geometry={jupG()} material={halo} scale={1.07} />
    </group>
  );
};

// ---------------------------------------------------------------- idiomas
/** Códigos de las 24 lenguas oficiales de la UE. */
export const LANGS = ["ES", "BG", "CS", "DA", "DE", "ET", "EL", "EN", "FR", "GA", "HR", "IT", "LV", "LT", "HU", "MT", "NL", "PL", "PT", "RO", "SK", "SL", "FI", "SV"];
const discG = once(() => new THREE.CylinderGeometry(0.25, 0.25, 0.09, 48).rotateX(PI / 2));
const rimG = once(() => new THREE.TorusGeometry(0.25, 0.032, 12, 52));
export const LangDisc3D: React.FC<{ code: string; gold?: number }> = ({ code, gold = 0 }) => {
  const blue = useMemo(() => new THREE.Color("#163FB0"), []);
  const warm = useMemo(() => new THREE.Color("#E0A01A"), []);
  const m = usePhys("#163FB0", { roughness: 0.34, clearcoat: 0.9 });
  m.color.copy(blue).lerp(warm, gold);
  const rim = useGold(1);
  const ink = usePhys("#C6D3EA", { roughness: 0.4 });
  ink.color.set("#C6D3EA").lerp(new THREE.Color("#0B1E55"), gold);
  return (
    <group>
      <mesh geometry={discG()} material={m} />
      <mesh geometry={rimG()} material={rim} />
      <Text3D text={code} material={ink} mode="none" size={0.23} depth={0.05} bevel={0.008} position={[0, 0, 0.06]} />
    </group>
  );
};

// ---------------------------------------------------------------- enchufe
const plugB = once(() => new RoundedBoxGeometry(0.34, 0.26, 0.24, 5, 0.09));
const plugN = once(() => new THREE.CylinderGeometry(0.05, 0.085, 0.16, 20).rotateZ(PI / 2));
const pin = once(() => new RoundedBoxGeometry(0.2, 0.035, 0.05, 3, 0.012));
export const Plug3D: React.FC<{ color?: string; live?: number }> = ({ color = "#A71E2F", live = 1 }) => {
  const m = usePhys(color, { roughness: 0.35, clearcoat: 0.9 });
  const steel = usePhys("#C3CCDC", { metalness: 0.85, roughness: 0.22 });
  const led = useLit("#7CFFB0", 0.12 + 0.95 * live);
  return (
    <group>
      <mesh geometry={plugB()} material={m} />
      <mesh geometry={plugN()} material={m} position={[-0.23, 0, 0]} />
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={pin()} material={steel} position={[0.25, s * 0.065, 0]} />
      ))}
      <mesh geometry={ball()} material={led} position={[-0.04, 0, 0.12]} scale={0.032} />
    </group>
  );
};

// ---------------------------------------------------------------- ventana emergente
const popG = once(() => new RoundedBoxGeometry(2.2, 1.7, 0.12, 6, 0.06));
const popBar = once(() => new RoundedBoxGeometry(2.2, 0.36, 0.14, 6, 0.06));
const popBtn = once(() => new RoundedBoxGeometry(1.7, 0.46, 0.14, 6, 0.07));
const popRow = once(() => new RoundedBoxGeometry(1, 0.09, 0.03, 3, 0.014));
export const Popup3D: React.FC<{ title?: string; button?: string; bad?: number; press?: number; color?: string }> = ({ title = "EUROPA GRATIS", button = "DESCARGAR", bad = 0, press = 0, color = "#1FA35B" }) => {
  const paper = usePhys("#8F9BB5", { roughness: 0.6, clearcoat: 0.3 });
  const bar = usePhys("#1C2C5C", { roughness: 0.4 });
  bar.color.set("#1C2C5C").lerp(new THREE.Color("#8F1A1A"), bad);
  const btn = usePhys(color, { roughness: 0.35, clearcoat: 0.9 });
  btn.color.set(color).lerp(new THREE.Color("#5C6478"), bad);
  const ink = usePhys("#D8E2F4", { roughness: 0.5 });
  const row = usePhys("#63708E", { roughness: 0.6 });
  return (
    <group>
      <mesh geometry={popG()} material={paper} />
      <mesh geometry={popBar()} material={bar} position={[0, 0.67, 0.01]} />
      <Text3D text={title} material={ink} mode="none" size={0.21} depth={0.03} bevel={0.005} position={[-0.12, 0.67, 0.09]} />
      <Text3D text="X" material={ink} mode="none" size={0.2} depth={0.03} bevel={0.005} position={[0.94, 0.67, 0.09]} />
      {[1.7, 1.45].map((w, i) => (
        <mesh key={i} geometry={popRow()} material={row} position={[-(1.7 - w) / 2, 0.3 - i * 0.19, 0.07]} scale={[w, 1, 1]} />
      ))}
      <group position={[0, -0.4, 0.09 - 0.05 * press]}>
        <mesh geometry={popBtn()} material={btn} />
        <Text3D text={button} material={ink} mode="none" size={0.28} depth={0.04} bevel={0.006} position={[0, 0, 0.09]} />
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- cinta de correr
const deckG = once(() => new RoundedBoxGeometry(1.24, 0.2, 2.3, 5, 0.08).translate(0, 0.1, 0));
const beltPG = once(() => new THREE.PlaneGeometry(0.92, 2.16).rotateX(-PI / 2));
const slatG = once(() => new THREE.PlaneGeometry(0.9, 0.05).rotateX(-PI / 2));
const consG = once(() => new RoundedBoxGeometry(0.92, 0.44, 0.1, 5, 0.05));
const scrG = once(() => new THREE.PlaneGeometry(0.76, 0.28));
/** Cinta de correr vista de frente (la consola queda detrás del corredor si `back`): suelo útil en y = 0,21; `run` = distancia recorrida; `on` 0-1. */
export const Treadmill3D: React.FC<{ run?: number; on?: number; label?: string; color?: string }> = ({ run = 0, on = 1, label = "IA", color = EU.gold }) => {
  const body = usePhys("#22335F", { roughness: 0.34, clearcoat: 0.9 });
  const belt = usePhys("#0B1226", { roughness: 0.8, clearcoat: 0.1 });
  const steel = usePhys("#9FACC4", { metalness: 0.8, roughness: 0.28 });
  const slat = useLit("#3C62C8", 0.7);
  const edge = useLit(color, 0.25 + 0.85 * on);
  const scr = useLit("#0E2D86", 0.9);
  const ink = useLit(color, 0.95);
  return (
    <group>
      <mesh geometry={deckG()} material={body} />
      <mesh geometry={beltPG()} material={belt} position={[0, 0.205, 0]} />
      {Array.from({ length: 8 }, (_, i) => {
        const z = ((((i * 0.27 - run) % 2.16) + 2.16) % 2.16) - 1.08;
        return <mesh key={i} geometry={slatG()} material={slat} position={[0, 0.209, z]} />;
      })}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh material={edge} position={[s * 0.555, 0.212, 0]}>
            <boxGeometry args={[0.035, 0.02, 2.1]} />
          </mesh>
          <mesh material={steel} position={[s * 0.62, 0.86, -1.0]} rotation={[-0.08, 0, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 1.5, 16]} />
          </mesh>
          <mesh material={steel} position={[s * 0.62, 1.12, -0.7]} rotation={[PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.62, 16]} />
          </mesh>
        </group>
      ))}
      <group position={[0, 1.62, -1.06]}>
        <mesh geometry={consG()} material={body} />
        <mesh geometry={scrG()} material={scr} position={[0, 0, 0.056]} />
        {label ? <Text3D text={label} material={ink} mode="none" size={0.17} depth={0.02} bevel={0.004} position={[0, 0, 0.075]} /> : null}
      </group>
    </group>
  );
};
