/**
 * KIT 3D «ROBO EN EL LABORATORIO» — hackeos, robos de datos o de código, filtraciones, intrusos, «lo que no cuentan».
 *   Thief3D      ladrón de dibujos con pasamontañas, ojos de luz y gorro de Navidad (`hat`); `walk` (fase del paso, rad), `amp` (zancada), `look`/`nod`,
 *                `armL`/`armR` [adelante, hacia fuera] en rad, `sack` 0-1 (saco a la espalda), `lean`, `eyes` 0-1     pies en y = 0, ~2,3 de alto, mira a +z
 *   Sack3D       saco con «</>» cosido (`open` = boca abierta)                                                     base en y = 0, ~1,1 de alto
 *   Atom3D       átomo de `n` electrones (1 = hidrógeno, 6 = carbono); el núcleo son los hijos; `holo` = copia de luz    centrado, radio ~1,05
 *   GlassCase3D  campana de cristal sobre peana con rótulo: `lift` (sube la campana), `label`, `on` 0-1               base en y = 0, suelo útil en y = `h` + 0,16
 *   KeyCard3D    credencial de empleado con cinta; `bad` 0-1 (grieta roja)                                            centrada, 1,15 × 1,65
 *   Reader3D     lector de tarjetas con candado: `ok` 0-1 (rojo → verde)                                              centrado, 0,86 × 1,2
 *   LabDoor3D    fachada con puerta doble corredera: `open` 0-1, rótulo `sign`, `alarm` 0-1                          base en y = 0, hueco de 2,3 × 2,75
 *   Lasers3D     rejilla de rayos rojos entre dos postes (`on` 0-1)                                                   base en y = 0
 *   Iceberg3D    lo poco que se ve y lo mucho que hay debajo: agua en y = 0                                          1 de alto por arriba, ~2,3 por debajo
 *   Checkup3D    tableta con una lista que se va marcando: `rows` [{ text, at }]                                      centrada, 2,1 × 2,3
 *   Bauble3D     bola de Navidad colgada (`swing` rad)                                                               cuelga de y = 0
 */
import React, { useMemo } from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Check3D } from "./blocks3d";
import { clamp } from "./lib";
import { V3 } from "./models3d";
import { Text3D } from "./print3d";
import { BrandLogo3D } from "./props3d";

const PI = Math.PI;
const once = <T,>(f: () => T) => {
  let v: T | null = null;
  return () => (v ??= f());
};
const usePhys = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => {
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ roughness: 0.45, clearcoat: 0.5, envMapIntensity: 0.75, ...o }), []);
  m.color.set(color);
  return m;
};
const useLit = (color: string, k = 1, o: Partial<THREE.MeshBasicMaterialParameters> = {}) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false, ...o }), []);
  m.color.set(color).multiplyScalar(k);
  return m;
};
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const mixC = (a: string, b: string, t: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, t))).getHexString()}`;
export const GOO = { blue: "#4285F4", red: "#EA4335", yellow: "#FBBC05", green: "#34A853" };

/** Tubo con el radio que cambia a lo largo de la curva. */
const taper = (pts: V3[], radii: number[], N = 40, M = 28) => {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), false, "catmullrom", 0.5);
  const fr = c.computeFrenetFrames(N, false);
  const r = (t: number) => {
    const x = t * (radii.length - 1);
    const i = Math.min(radii.length - 2, Math.floor(x));
    const k = x - i;
    const e = k * k * (3 - 2 * k);
    return radii[i] + (radii[i + 1] - radii[i]) * e;
  };
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const p = c.getPointAt(i / N);
    for (let j = 0; j <= M; j++) {
      const a = (j / M) * PI * 2;
      const q = fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i], Math.sin(a)).multiplyScalar(r(i / N)).add(p);
      pos.push(q.x, q.y, q.z);
    }
  }
  for (let i = 0; i < N; i++)
    for (let j = 0; j < M; j++) {
      const a = i * (M + 1) + j;
      const b = a + M + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};
/** Pelusa: la superficie se llena de bultitos suaves. */
const fluff = (g: THREE.BufferGeometry, k: number, q = 26) => {
  g.computeVertexNormals();
  const p = g.getAttribute("position");
  const n = g.getAttribute("normal");
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const d = k * (Math.sin(x * q + 1.2) * Math.sin(y * q * 1.1 + 0.4) + Math.sin(z * q * 0.9 + x * 7) * 0.7);
    p.setXYZ(i, x + n.getX(i) * d, y + n.getY(i) * d, z + n.getZ(i) * d);
  }
  g.computeVertexNormals();
  return g;
};
const lathe = (pts: [number, number][], seg = 56) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(48), seg);

// ---------------------------------------------------------------- saco
const sackGeo = (open: boolean) => {
  const pts: [number, number][] = open
    ? [[0.0001, 0], [0.3, 0.01], [0.48, 0.14], [0.54, 0.36], [0.5, 0.62], [0.42, 0.82], [0.4, 0.94], [0.46, 1.02], [0.47, 1.04]]
    : [[0.0001, 0], [0.3, 0.01], [0.47, 0.14], [0.54, 0.36], [0.5, 0.6], [0.35, 0.8], [0.19, 0.92], [0.14, 0.98], [0.2, 1.06], [0.27, 1.13]];
  const g = lathe(pts, 72);
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const a = Math.atan2(z, x);
    const up = Math.max(0, Math.min(1, (y - 0.45) / 0.5));
    const k = 1 + up * 0.09 * Math.sin(a * 11 + 0.8) + 0.025 * Math.sin(a * 3 + y * 6) + 0.018 * Math.sin(a * 5 - y * 9);
    p.setXYZ(i, x * k, y + 0.02 * Math.sin(a * 4) * up, z * k);
  }
  g.computeVertexNormals();
  return g;
};
const SACK = { shut: once(() => sackGeo(false)), open: once(() => sackGeo(true)) };
const ropeGeo = once(() => new THREE.TorusGeometry(0.165, 0.032, 12, 44).rotateX(PI / 2));
const ropeTail = once(() => taper([[0.16, 0.97, 0.1], [0.26, 0.86, 0.26], [0.22, 0.68, 0.44], [0.27, 0.55, 0.5]], [0.022, 0.022, 0.02, 0.026], 24, 10));
export const Sack3D: React.FC<{ open?: boolean; color?: string; tag?: string; inner?: string }> = ({ open = false, color = "#8C5B2E", tag = "</>", inner = "#3FA2FF" }) => {
  const m = usePhys(color, { roughness: 0.86, clearcoat: 0.05, side: THREE.DoubleSide, sheen: 0.6, sheenRoughness: 0.6, sheenColor: new THREE.Color("#E0A868") });
  const rope = usePhys("#D9A24A", { roughness: 0.6, clearcoat: 0.2 });
  const ink = usePhys("#F1C98A", { roughness: 0.6, clearcoat: 0.1 });
  const lit = useLit(inner, 0.95);
  return (
    <group>
      <mesh geometry={open ? SACK.open() : SACK.shut()} material={m} />
      {open ? (
        <mesh position={[0, 0.8, 0]} rotation={[-PI / 2, 0, 0]} material={lit}>
          <circleGeometry args={[0.4, 40]} />
        </mesh>
      ) : (
        <>
          <mesh geometry={ropeGeo()} material={rope} position={[0, 0.965, 0]} />
          <mesh geometry={ropeTail()} material={rope} />
        </>
      )}
      <group position={[0, 0.38, 0.535]} rotation={[-0.06, 0, 0]}>
        <Text3D text={tag} material={ink} mode="none" size={0.26} depth={0.05} bevel={0.01} />
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- ladrón
const torsoGeo = once(() => lathe([[0.0001, 0.46], [0.24, 0.47], [0.37, 0.57], [0.425, 0.76], [0.41, 0.94], [0.33, 1.11], [0.235, 1.23], [0.2, 1.34]]));
const legGeo = once(() => new THREE.CapsuleGeometry(0.13, 0.24, 8, 24).translate(0, -0.2, 0));
const bootGeo = once(() => new RoundedBoxGeometry(0.24, 0.17, 0.4, 6, 0.075).translate(0, -0.475, 0.06));
const armGeo = once(() => new THREE.CapsuleGeometry(0.098, 0.36, 8, 24).translate(0, -0.24, 0));
const cuffGeo = once(() => fluff(new THREE.TorusGeometry(0.095, 0.045, 18, 48).rotateX(PI / 2).translate(0, -0.42, 0), 0.008, 40));
const handGeo = once(() => new THREE.SphereGeometry(0.125, 28, 20).translate(0, -0.53, 0));
const headGeo = once(() => new THREE.SphereGeometry(0.42, 56, 40).scale(1.05, 0.97, 1));
const hatGeo = once(() => taper([[0, 0.18, 0], [0.01, 0.4, -0.03], [0.07, 0.62, -0.05], [0.24, 0.74, -0.03], [0.42, 0.66, 0.05], [0.51, 0.48, 0.1]], [0.37, 0.31, 0.225, 0.15, 0.09, 0.035], 48, 36));
const brimGeo = once(() => fluff(new THREE.TorusGeometry(0.375, 0.088, 28, 120).rotateX(PI / 2), 0.011, 30));
const pomGeo = once(() => fluff(new THREE.SphereGeometry(0.115, 48, 32), 0.009, 44));
const unit = once(() => new THREE.SphereGeometry(1, 36, 26));
const beltGeo = once(() => new THREE.TorusGeometry(0.418, 0.042, 14, 72).rotateX(PI / 2).scale(1, 1.25, 1));
const buckleGeo = once(() => new RoundedBoxGeometry(0.2, 0.15, 0.05, 4, 0.03));
const smileGeo = once(() => new THREE.TorusGeometry(0.1, 0.014, 10, 28, PI * 0.8).rotateZ(PI * 1.1));

export const Thief3D: React.FC<{
  walk?: number;
  amp?: number;
  look?: number;
  nod?: number;
  tilt?: number;
  eyes?: number;
  eyeColor?: string;
  wide?: number;
  armL?: [number, number];
  armR?: [number, number];
  sack?: number;
  lean?: number;
  hat?: boolean;
  cloth?: string;
  hold?: React.ReactNode;
}> = ({ walk = 0, amp = 0, look = 0, nod = 0, tilt = 0, eyes = 1, eyeColor = "#7FD4FF", wide = 1, armL = [0, 0.25], armR = [0, 0.25], sack = 0, lean = 0, hat = true, cloth = "#2C3F6E", hold }) => {
  const f = useCurrentFrame();
  const suit = usePhys(cloth, { roughness: 0.78, clearcoat: 0.1, sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color("#6F92DA"), envMapIntensity: 0.9 });
  const skin = usePhys("#223258", { roughness: 0.72, clearcoat: 0.12, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color("#6F92DA"), envMapIntensity: 0.9 });
  const boot = usePhys("#141B30", { roughness: 0.35, clearcoat: 0.9 });
  const glove = usePhys("#141B30", { roughness: 0.6, clearcoat: 0.3 });
  const red = usePhys("#D3202B", { roughness: 0.7, clearcoat: 0.1, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color("#FF8A80") });
  const wool = usePhys("#AEBBD6", { roughness: 0.95, clearcoat: 0, envMapIntensity: 0.6 });
  const gold = usePhys("#E5A52B", { metalness: 0.5, roughness: 0.28, clearcoat: 0.9 });
  const slit = useLit("#03050C");
  const lit = useLit(eyeColor, 0.25 + 0.95 * eyes);
  const blink = f % 77 > 73 ? 0.14 : 1;
  const s0 = Math.sin(walk);
  const bob = amp ? 0.045 * Math.abs(Math.cos(walk)) : 0.012 * Math.sin(f / 9);
  const sway = hat ? 0.05 * Math.sin(f / 7) + 0.12 * amp * Math.sin(walk + 0.7) : 0;
  return (
    <group rotation={[lean, 0, 0]}>
      {[-1, 1].map((s) => {
        const p = s * s0;
        return (
          <group key={s} position={[s * 0.18, 0.56 + (amp ? 0.09 * Math.max(0, s * Math.cos(walk)) : 0), 0]} rotation={[-amp * p, 0, 0]}>
            <mesh geometry={legGeo()} material={suit} />
            <mesh geometry={bootGeo()} material={boot} rotation={[amp * p * 0.6, 0, 0]} />
          </group>
        );
      })}
      <group position={[0, bob, 0]} rotation={[0, amp * 0.18 * s0, 0]}>
        <mesh geometry={torsoGeo()} material={suit} />
        <mesh geometry={beltGeo()} material={boot} position={[0, 0.72, 0]} />
        <mesh geometry={buckleGeo()} material={gold} position={[0, 0.72, 0.455]} />
        {[[-1, armL] as const, [1, armR] as const].map(([s, a]) => (
          <group key={s} position={[s * 0.33, 1.14, 0.02]} rotation={[-a[0], 0, s * a[1]]}>
            <mesh geometry={armGeo()} material={suit} />
            <mesh geometry={cuffGeo()} material={wool} />
            <mesh geometry={handGeo()} material={glove} />
            {s === 1 && hold ? <group position={[0, -0.6, 0]}>{hold}</group> : null}
          </group>
        ))}
        {sack > 0 ? (
          <group position={[0.34, 0.62, -0.62]} rotation={[-0.16, 0.42, -0.2 + 0.05 * s0 * amp]} scale={0.72 + 0.42 * sack}>
            <Sack3D />
          </group>
        ) : null}
        <group position={[0, 1.6, 0.03]} rotation={[nod, look, tilt]}>
          <mesh geometry={headGeo()} material={skin} />
          <mesh geometry={unit()} material={slit} position={[0, 0.0, 0.2]} scale={[0.355, 0.155, 0.25]} />
          {[-1, 1].map((s) => (
            <mesh key={s} geometry={unit()} material={lit} position={[s * 0.138, 0.005, 0.425]} rotation={[0, s * 0.25, -s * 0.16]} scale={[0.082, 0.062 * wide * blink, 0.03]} />
          ))}
          <mesh geometry={smileGeo()} material={slit} position={[0, -0.17, 0.37]} rotation={[0.35, 0, 0]} />
          {hat ? (
            <group position={[0, 0.02, 0]} rotation={[-0.1, 0, sway * 0.4]}>
              <mesh geometry={hatGeo()} material={red} />
              <mesh geometry={brimGeo()} material={wool} position={[0, 0.215, 0]} />
              <mesh geometry={pomGeo()} material={wool} position={[0.53 + 0.05 * sway, 0.42, 0.11]} />
            </group>
          ) : null}
        </group>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- átomos (Hydrogen, 1 electrón; Carbon, 6)
const RINGS: Record<number, { r: number; e: number; rot: V3; v: number }[]> = {
  1: [{ r: 0.98, e: 1, rot: [1.22, 0.16, 0], v: 1 }],
  6: [
    { r: 0.68, e: 2, rot: [1.35, 0, 0.1], v: 1.3 },
    { r: 1.02, e: 2, rot: [1.2, 0.95, 0], v: -0.9 },
    { r: 1.02, e: 2, rot: [1.2, -0.95, 0], v: 0.85 },
  ],
};
export const Atom3D: React.FC<{ n: 1 | 6; t: number; color?: string; light?: string; holo?: boolean; on?: number; core?: number; children?: React.ReactNode }> = ({ n, t, color = "#1F7BFF", light = "#8FC4FF", holo = false, on = 1, core = 0.92, children }) => {
  const ring = useLit(holo ? "#5FD0FF" : light, holo ? 0.75 : 0.62 * (0.35 + 0.65 * on), { transparent: holo, opacity: 0.75 });
  const el = usePhys(color, { roughness: 0.2, clearcoat: 1, emissive: new THREE.Color(color), emissiveIntensity: 0.55 });
  const elH = useLit("#A8E6FF", 0.9, { transparent: true, opacity: 0.9 });
  return (
    <group>
      <group rotation={[0, 0.28 * Math.sin(t / 15), 0]}>{children ?? <BrandLogo3D slug="gemini" size={core} depth={0.2} color={holo ? "#59C8FF" : undefined} glow={holo ? 0.5 : 0.12} />}</group>
      {RINGS[n].map((q, i) => (
        <group key={i} rotation={q.rot}>
          <mesh material={ring}>
            <torusGeometry args={[q.r, holo ? 0.012 : 0.016, 10, 110]} />
          </mesh>
          {Array.from({ length: q.e }, (_, j) => {
            const a = (t / 9) * q.v + (j / q.e) * PI * 2 + i;
            return (
              <mesh key={j} geometry={unit()} material={holo ? elH : el} position={[Math.cos(a) * q.r, Math.sin(a) * q.r, 0]} scale={0.092} />
            );
          })}
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- campana de cristal
const bellGeo = once(() => lathe([[0.76, 0], [0.76, 0.6], [0.76, 1.15], [0.72, 1.5], [0.56, 1.8], [0.3, 1.97], [0.0001, 2.02]], 72));
const streak = (a: number, w: number) => {
  const g = new THREE.LatheGeometry(new THREE.SplineCurve([[0.768, 0.12], [0.768, 0.7], [0.768, 1.15], [0.728, 1.48], [0.6, 1.74]].map(([r, y]) => new THREE.Vector2(r, y))).getPoints(30), 8, a, w);
  return g;
};
const streaks = once(() => [streak(-0.62, 0.13), streak(-0.42, 0.05), streak(0.66, 0.07)]);
export const GlassCase3D: React.FC<{ h?: number; lift?: number; label?: string; color?: string; body?: string; on?: number; glass?: number; rise?: number; children?: React.ReactNode }> = ({ h = 0.55, lift = 0, label, color = "#1F7BFF", body = "#33446E", on = 1, glass = 1, rise = 0, children }) => {
  const base = usePhys(body, { roughness: 0.4, metalness: 0.25, clearcoat: 0.8 });
  const rim = usePhys("#8FA4CC", { metalness: 0.7, roughness: 0.28 });
  const lit = useLit(color, 0.3 + 0.75 * on);
  const ink = usePhys("#C4D6F4", { roughness: 0.5, envMapIntensity: 0.5 });
  const pane = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#BFE0FF", transparent: true, opacity: 0.13, roughness: 0.04, clearcoat: 1, envMapIntensity: 1.5, depthWrite: false }), []);
  const shine = useMemo(() => new THREE.MeshBasicMaterial({ color: "#D9EEFF", transparent: true, opacity: 0.34, depthWrite: false, toneMapped: false }), []);
  pane.opacity = 0.13 * glass;
  shine.opacity = 0.34 * glass;
  const top = h + 0.16;
  return (
    <group>
      <mesh material={base} position={[0, h / 2, 0]} scale={[1, h, 1]}>
        <cylinderGeometry args={[0.8, 0.88, 1, 64]} />
      </mesh>
      <mesh material={lit} position={[0, h + 0.02, 0]}>
        <cylinderGeometry args={[0.875, 0.875, 0.045, 72]} />
      </mesh>
      <mesh material={base} position={[0, h + 0.09, 0]}>
        <cylinderGeometry args={[0.86, 0.9, 0.13, 72]} />
      </mesh>
      {label ? (
        <group position={[0, h * 0.5, 0.885]} rotation={[-0.08, 0, 0]}>
          <Text3D text={label} material={ink} mode="none" size={0.2} depth={0.05} bevel={0.008} />
        </group>
      ) : null}
      <group position={[0, top + rise, 0]}>{children}</group>
      <group position={[0, top + lift, 0]}>
        <mesh material={rim} rotation={[PI / 2, 0, 0]}>
          <torusGeometry args={[0.77, 0.026, 12, 84]} />
        </mesh>
        <mesh geometry={bellGeo()} material={pane} renderOrder={4} />
        {streaks().map((g, i) => (
          <mesh key={i} geometry={g} material={shine} renderOrder={5} />
        ))}
        <mesh geometry={unit()} material={rim} position={[0, 2.07, 0]} scale={0.075} />
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- credencial de empleado
const cardGeo = once(() => ({
  body: new RoundedBoxGeometry(1.15, 1.65, 0.07, 6, 0.034),
  head: new RoundedBoxGeometry(1.07, 0.4, 0.02, 4, 0.01),
  photo: new RoundedBoxGeometry(0.52, 0.58, 0.02, 4, 0.01),
  line: new RoundedBoxGeometry(1, 0.055, 0.02, 3, 0.009),
  strap: taper([[0, 0.93, 0], [0.02, 1.3, -0.03], [-0.05, 1.8, -0.1], [0.06, 2.6, -0.2]], [0.05, 0.05, 0.05, 0.05], 30, 12).scale(1, 1, 0.35),
  clip: new RoundedBoxGeometry(0.26, 0.17, 0.09, 4, 0.03),
}));
const crackGeo = once(() => {
  const p: [number, number][] = [[-0.6, 0.5], [-0.32, 0.3], [-0.4, 0.12], [-0.05, -0.02], [-0.16, -0.24], [0.22, -0.4], [0.14, -0.58], [0.46, -0.84]];
  const s = new THREE.Shape();
  const w = [0, 0.035, 0.045, 0.05, 0.05, 0.045, 0.035, 0];
  p.forEach(([x, y], i) => (i ? s.lineTo(x + w[i], y + w[i]) : s.moveTo(x, y)));
  [...p].reverse().forEach(([x, y], i) => s.lineTo(x - w[p.length - 1 - i], y - w[p.length - 1 - i]));
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false });
});
export const KeyCard3D: React.FC<{ bad?: number; strap?: boolean; color?: string }> = ({ bad = 0, strap = true, color = "#2F6FE0" }) => {
  const g = cardGeo();
  const pale = usePhys(mixC("#A3B4D3", "#C98F92", bad), { roughness: 0.42, clearcoat: 0.8 });
  const head = usePhys(mixC(color, "#C02A2A", bad), { roughness: 0.4 });
  const navy = usePhys("#152347", { roughness: 0.5 });
  const fig = usePhys(mixC("#7FA9F0", "#E58A84", bad), { roughness: 0.5 });
  const ink = usePhys("#D5E3FA", { roughness: 0.5, envMapIntensity: 0.5 });
  const line = usePhys("#4A5D8A", { roughness: 0.6 });
  const steel = usePhys("#8796B8", { metalness: 0.8, roughness: 0.28 });
  const rope = usePhys(mixC(color, "#C02A2A", bad), { roughness: 0.6 });
  const hot = useLit("#FF3A2E", 1.05);
  return (
    <group>
      <mesh geometry={g.body} material={pale} />
      <mesh geometry={g.head} material={head} position={[0, 0.58, 0.034]} />
      <Text3D text="EMPLEADO" material={ink} mode="none" size={0.17} depth={0.03} bevel={0.006} position={[0, 0.57, 0.055]} />
      <group position={[-0.24, 0.02, 0.038]}>
        <mesh geometry={g.photo} material={navy} />
        <mesh geometry={unit()} material={fig} position={[0, 0.08, 0.02]} scale={[0.115, 0.13, 0.03]} />
        <mesh geometry={unit()} material={fig} position={[0, -0.2, 0.02]} scale={[0.2, 0.17, 0.03]} />
      </group>
      <group position={[0.29, 0.14, 0.06]}>
        <BrandLogo3D slug="google" size={0.3} depth={0.05} />
      </group>
      {[[0.29, -0.12, 0.34], [0.29, -0.22, 0.24]].map(([x, y, w], i) => (
        <mesh key={i} geometry={g.line} material={line} position={[x, y, 0.036]} scale={[w, 1, 1]} />
      ))}
      {Array.from({ length: 17 }, (_, i) => (
        <mesh key={i} material={navy} position={[-0.43 + i * 0.054, -0.58, 0.036]}>
          <boxGeometry args={[0.012 + 0.02 * random(`bc${i}`), 0.24, 0.014]} />
        </mesh>
      ))}
      {bad > 0 ? <mesh geometry={crackGeo()} material={hot} position={[0, 0.1, 0.075]} scale={[0.94 * bad, bad, 1]} /> : null}
      <mesh geometry={g.clip} material={steel} position={[0, 0.87, 0]} />
      {strap ? <mesh geometry={g.strap} material={rope} /> : null}
    </group>
  );
};

// ---------------------------------------------------------------- lector de tarjetas
const readerGeo = once(() => ({
  body: new RoundedBoxGeometry(0.86, 1.2, 0.24, 6, 0.09),
  scr: new RoundedBoxGeometry(0.66, 0.62, 0.03, 5, 0.014),
  key: new RoundedBoxGeometry(0.13, 0.085, 0.05, 3, 0.02),
  lockB: new RoundedBoxGeometry(0.26, 0.2, 0.06, 4, 0.028),
  lockA: new THREE.TorusGeometry(0.082, 0.024, 12, 30, PI),
}));
export const Reader3D: React.FC<{ ok?: number; pulse?: number; body?: string }> = ({ ok = 0, pulse = 0, body = "#33446E" }) => {
  const g = readerGeo();
  const m = usePhys(body, { metalness: 0.3, roughness: 0.36, clearcoat: 0.8 });
  const dark = usePhys("#060B1A", { roughness: 0.2, clearcoat: 1 });
  const key = usePhys("#7185B0", { roughness: 0.4 });
  const col = mixC("#FF3A2E", "#34D47A", ok);
  const lit = useLit(col, 0.9 + 0.35 * pulse);
  return (
    <group>
      <mesh geometry={g.body} material={m} />
      <mesh geometry={g.scr} material={dark} position={[0, 0.2, 0.115]} />
      <mesh geometry={g.lockB} material={lit} position={[0, 0.12, 0.15]} />
      <group position={[0.08, 0.215, 0.15]} rotation={[0, 0, -0.55 * ok]}>
        <mesh geometry={g.lockA} material={lit} position={[-0.08, 0, 0]} />
      </group>
      <mesh material={lit} position={[0, -0.17, 0.125]}>
        <boxGeometry args={[0.66, 0.035, 0.02]} />
      </mesh>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} geometry={g.key} material={key} position={[-0.2 + (i % 3) * 0.2, -0.32 - Math.floor(i / 3) * 0.14, 0.12]} />
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- puerta del laboratorio
const hazardTex = once(() => {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const x = c.getContext("2d")!;
  x.fillStyle = "#12172A";
  x.fillRect(0, 0, 64, 64);
  x.fillStyle = "#E7A524";
  for (const o of [-64, 0, 64]) {
    x.beginPath();
    x.moveTo(o, 64);
    x.lineTo(o + 32, 64);
    x.lineTo(o + 96, 0);
    x.lineTo(o + 64, 0);
    x.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 13);
  return t;
});
const doorGeo = once(() => ({
  leaf: new RoundedBoxGeometry(1.16, 2.74, 0.12, 4, 0.03),
  inset: new RoundedBoxGeometry(0.66, 1.02, 0.03, 4, 0.012),
  win: new RoundedBoxGeometry(0.44, 0.62, 0.03, 4, 0.012),
  wall: new RoundedBoxGeometry(1.5, 3.36, 0.4, 5, 0.06),
  top: new RoundedBoxGeometry(5.3, 0.62, 0.5, 5, 0.07),
  rib: new RoundedBoxGeometry(1.12, 0.05, 0.03, 3, 0.012),
}));
export const LabDoor3D: React.FC<{ open?: number; sign?: string; color?: string; alarm?: number; glow?: number; wall?: string }> = ({ open = 0, sign = "ENTORNO DE PRUEBAS", color = "#2E8BFF", alarm = 0, glow = 1, wall = "#22315A" }) => {
  const g = doorGeo();
  const steel = usePhys("#5E719C", { metalness: 0.45, roughness: 0.34, clearcoat: 0.7 });
  const inset = usePhys("#3C4D78", { metalness: 0.4, roughness: 0.4 });
  const wm = usePhys(wall, { roughness: 0.5, metalness: 0.2 });
  const hz = useMemo(() => new THREE.MeshPhysicalMaterial({ map: hazardTex(), roughness: 0.5, clearcoat: 0.5, envMapIntensity: 0.6 }), []);
  const lc = mixC(color, "#FF3A2E", alarm);
  const lit = useLit(lc, 1);
  const win = useLit(mixC("#3F8CF0", "#FF6A5C", alarm), 0.85);
  const ink = usePhys("#CFE0FA", { roughness: 0.5, envMapIntensity: 0.5 });
  const inside = useLit(mixC("#123E94", "#7A1414", alarm), glow);
  return (
    <group>
      <mesh material={inside} position={[0, 1.5, -1.15]}>
        <planeGeometry args={[3.5, 3.1]} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <group position={[s * (0.585 + 1.13 * open), 1.38, -0.08]}>
            <mesh geometry={g.leaf} material={steel} />
            <mesh material={hz} position={[-s * 0.49, 0, 0.066]}>
              <boxGeometry args={[0.17, 2.7, 0.02]} />
            </mesh>
            <mesh geometry={g.inset} material={inset} position={[s * 0.12, -0.62, 0.055]} />
            <mesh geometry={g.win} material={win} position={[s * 0.12, 0.62, 0.055]} />
            {[-0.02, 0.1].map((y) => (
              <mesh key={y} geometry={g.rib} material={inset} position={[s * 0.02, y, 0.06]} scale={[0.62, 1, 1]} />
            ))}
          </group>
          <mesh geometry={g.wall} material={wm} position={[s * 1.92, 1.68, 0.02]} />
          <mesh material={lit} position={[s * 1.19, 1.38, 0.2]}>
            <boxGeometry args={[0.045, 2.72, 0.045]} />
          </mesh>
        </group>
      ))}
      <mesh geometry={g.top} material={wm} position={[0, 3.08, 0.05]} />
      <mesh material={lit} position={[0, 2.765, 0.22]}>
        <boxGeometry args={[2.42, 0.045, 0.045]} />
      </mesh>
      <group position={[0, 3.1, 0.32]}>
        <Text3D text={sign} material={ink} mode="none" size={0.23} depth={0.06} bevel={0.01} />
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- rayos láser
export const Lasers3D: React.FC<{ on?: number; w?: number; n?: number; h?: number }> = ({ on = 1, w = 4.4, n = 5, h = 2.5 }) => {
  const m = useLit("#FF3426", 1, { transparent: true, opacity: 0.9, depthWrite: false });
  m.opacity = 0.9 * on;
  const post = usePhys("#33446E", { metalness: 0.4, roughness: 0.4 });
  const len = Math.hypot(w, 0.5);
  return (
    <group>
      {[-1, 1].map((s) => (
        <mesh key={s} material={post} position={[(s * w) / 2, h / 2, 0]}>
          <boxGeometry args={[0.14, h + 0.1, 0.14]} />
        </mesh>
      ))}
      {Array.from({ length: n }, (_, i) => (
        <mesh key={i} material={m} position={[0, 0.3 + (i * (h - 0.4)) / (n - 1), 0]} rotation={[0, 0, PI / 2 + (i % 2 ? 1 : -1) * 0.11]}>
          <cylinderGeometry args={[0.013, 0.013, len, 8]} />
        </mesh>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- iceberg
const bergGeo = once(() => {
  const g = new THREE.IcosahedronGeometry(1, 5).toNonIndexed();
  const p = g.getAttribute("position");
  const n3 = (x: number, y: number, z: number) => Math.sin(x * 3.1 + 1.1) * Math.sin(y * 2.7 + 0.5) * Math.sin(z * 3.3 + 2) + 0.5 * Math.sin(x * 6.3 + z * 4.1) * Math.sin(y * 5.9 + 0.7);
  const seen: Record<string, V3> = {};
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const key = `${x.toFixed(3)}|${y.toFixed(3)}|${z.toFixed(3)}`;
    seen[key] ??= (() => {
      const k = 1 + 0.17 * n3(x, y, z);
      if (y >= 0) {
        const peak = 1 + 0.55 * Math.exp(-((x + 0.18) ** 2 + z * z) / 0.09) - 0.25 * Math.exp(-((x - 0.42) ** 2) / 0.03);
        const wd = 0.86 - 0.16 * y;
        return [x * wd * k, y * 0.78 * peak * k, z * 0.7 * k];
      }
      const d = -y;
      const wide = 0.86 + 0.72 * Math.sin(Math.min(1, d * 1.7) * (PI / 2));
      return [x * wide * k + 0.1 * d * d, y * 2.15 * k, z * (0.7 + 0.4 * Math.sin(Math.min(1, d * 1.8) * (PI / 2))) * k];
    })();
    p.setXYZ(i, ...seen[key]);
  }
  g.computeVertexNormals();
  return g;
});
export const Iceberg3D: React.FC<{ glow?: number; color?: string; deep?: string }> = ({ glow = 0, color = "#8FB9EC", deep = "#2F6FE0" }) => {
  const m = useMemo(() => {
    const q = new THREE.MeshPhysicalMaterial({ roughness: 0.34, clearcoat: 0.9, clearcoatRoughness: 0.2, envMapIntensity: 0.75, flatShading: true });
    return q;
  }, []);
  m.color.set(color);
  m.emissive.set(deep);
  m.emissiveIntensity = 0.1 + 0.5 * glow;
  return <mesh geometry={bergGeo()} material={m} />;
};

// ---------------------------------------------------------------- lista de comprobación en una tableta
const tabGeo = once(() => ({ body: new RoundedBoxGeometry(2.3, 2.5, 0.14, 6, 0.065), scr: new RoundedBoxGeometry(2.14, 2.34, 0.02, 5, 0.01), row: new RoundedBoxGeometry(1.96, 0.42, 0.05, 5, 0.024), disc: new THREE.CylinderGeometry(0.15, 0.15, 0.06, 36).rotateX(PI / 2) }));
export const Checkup3D: React.FC<{ rows: { text: string; at: number }[]; title?: string; slug?: string; color?: string; good?: string }> = ({ rows, title = "SEGURIDAD", slug = "google", color = "#1F7BFF", good = "#27B768" }) => {
  const f = useCurrentFrame();
  const g = tabGeo();
  const body = usePhys("#93A5C8", { metalness: 0.55, roughness: 0.26 });
  const scr = usePhys("#0B1530", { roughness: 0.3, emissive: new THREE.Color("#0A1A40"), emissiveIntensity: 0.7 });
  const row = usePhys("#1C2F60", { roughness: 0.5 });
  const rowOn = usePhys("#17573A", { roughness: 0.5 });
  const wait = usePhys("#3D5288", { roughness: 0.5 });
  const ok = usePhys(good, { roughness: 0.35, clearcoat: 0.9 });
  const ink = usePhys("#CBDCF8", { roughness: 0.5, envMapIntensity: 0.5 });
  const edge = useLit(color, 0.9);
  return (
    <group>
      <mesh geometry={g.body} material={body} />
      <mesh geometry={g.scr} material={scr} position={[0, 0, 0.066]} />
      <group position={[-0.78, 0.84, 0.13]} rotation={[0, 0.2 * Math.sin(f / 13), 0]}>
        <BrandLogo3D slug={slug} size={0.38} depth={0.08} />
      </group>
      <Text3D text={title} material={ink} mode="none" size={0.24} depth={0.04} bevel={0.008} position={[0.24, 0.84, 0.1]} />
      <mesh material={edge} position={[0, 0.54, 0.085]}>
        <boxGeometry args={[1.96, 0.025, 0.02]} />
      </mesh>
      {rows.map((r, i) => {
        const y = 0.2 - i * 0.52;
        const q = interpolate(f, [r.at, r.at + 5], [0, 1], clamp);
        const pop = f >= r.at ? 1 + 0.12 * Math.exp(-(f - r.at) / 4) * Math.cos((f - r.at) / 1.6) : 1;
        return (
          <group key={r.text} position={[0, y, 0.09 + 0.05 * q]} scale={pop}>
            <mesh key={q > 0.5 ? "on" : "off"} geometry={g.row} material={q > 0.5 ? rowOn : row} />
            <mesh geometry={g.disc} material={q > 0.5 ? ok : wait} position={[-0.76, 0, 0.045]} />
            {q > 0 ? (
              <group position={[-0.76, 0, 0.1]} scale={0.21 * q}>
                <Check3D color="#D9F7E6" />
              </group>
            ) : null}
            <Text3D text={r.text} material={ink} mode="none" size={0.17} depth={0.03} bevel={0.006} position={[0.18, 0, 0.045]} />
          </group>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- bola de Navidad
export const Bauble3D: React.FC<{ color?: string; r?: number; drop?: number; swing?: number }> = ({ color = GOO.red, r = 0.16, drop = 0.3, swing = 0 }) => {
  const m = usePhys(color, { roughness: 0.16, clearcoat: 1, metalness: 0.25, envMapIntensity: 0.9 });
  const cap = usePhys("#D9A83A", { metalness: 0.7, roughness: 0.3 });
  const thread = usePhys("#8FA4CC", { roughness: 0.5 });
  return (
    <group rotation={[0, 0, swing]}>
      <mesh material={thread} position={[0, -drop / 2, 0]}>
        <cylinderGeometry args={[0.006, 0.006, drop, 6]} />
      </mesh>
      <mesh material={cap} position={[0, -drop - 0.02, 0]}>
        <cylinderGeometry args={[r * 0.24, r * 0.3, r * 0.34, 18]} />
      </mesh>
      <mesh geometry={unit()} material={m} position={[0, -drop - r * 1.08, 0]} scale={r} />
    </group>
  );
};
