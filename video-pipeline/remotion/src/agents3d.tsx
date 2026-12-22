/**
 * AGENTES 3D: elenco de robots pequeños y expresivos para las noticias de agentes de IA (procedural, sin descargas).
 *   Agent3D     robot flotante: ojos con humor (`on`, `happy`, `heart`, `wide`, `off`), brazos, giro de cabeza y
 *               vestuario (`novia`, `novio`, `lazo`). Mide ~1,6 unidades de alto; la base queda en y = 0.
 *   Toggle3D    interruptor gigante ON/OFF con el logo de la empresa en el botón (`p`: 0 encendido, 1 apagado)
 *   Arch3D      arco de flores con luces · Paper3D  hoja con versos (garabatos, sin texto inventado) y un corazón
 *   Note3D      nota musical · Infinity3D  símbolo ∞ de neón que se va dibujando · Globe3D  globo de red
 *   Invite3D    invitación con sello de corazón · Dome3D  vitrina de cristal (modelo aislado)
 */
import React, { useMemo } from "react";
import { interpolate, random } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { clamp } from "./lib";
import { V3 } from "./models3d";
import { Text3D } from "./print3d";
import { BrandLogo3D } from "./props3d";

const PI = Math.PI;
const once = <T,>(f: () => T) => {
  let v: T | null = null;
  return () => (v ??= f());
};
const rrect = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2);
  s.absarc(w / 2 - r, -h / 2 + r, r, -PI / 2, 0, false);
  s.lineTo(w / 2, h / 2 - r);
  s.absarc(w / 2 - r, h / 2 - r, r, 0, PI / 2, false);
  s.lineTo(-w / 2 + r, h / 2);
  s.absarc(-w / 2 + r, h / 2 - r, r, PI / 2, PI, false);
  s.lineTo(-w / 2, -h / 2 + r);
  s.absarc(-w / 2 + r, -h / 2 + r, r, PI, PI * 1.5, false);
  return s;
};
const heartShape = (k = 1) => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5 * k);
  s.bezierCurveTo(-0.62 * k, -0.08 * k, -0.6 * k, 0.46 * k, -0.27 * k, 0.46 * k);
  s.bezierCurveTo(-0.1 * k, 0.46 * k, 0, 0.32 * k, 0, 0.2 * k);
  s.bezierCurveTo(0, 0.32 * k, 0.1 * k, 0.46 * k, 0.27 * k, 0.46 * k);
  s.bezierCurveTo(0.6 * k, 0.46 * k, 0.62 * k, -0.08 * k, 0, -0.5 * k);
  return s;
};
const ex = (s: THREE.Shape, depth: number, bevel: number, seg = 10) =>
  new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: seg });

const G = once(() => ({
  body: new THREE.SphereGeometry(0.34, 36, 26).scale(1, 1.14, 0.88),
  head: new RoundedBoxGeometry(0.9, 0.66, 0.62, 6, 0.24),
  face: ex(rrect(0.68, 0.42, 0.17), 0.02, 0.018),
  eye: ex(rrect(0.1, 0.18, 0.05), 0.012, 0),
  off: ex(rrect(0.13, 0.024, 0.011), 0.01, 0),
  arc: new THREE.TorusGeometry(0.075, 0.024, 10, 22, PI),
  smile: new THREE.TorusGeometry(0.06, 0.014, 8, 20, PI),
  heart: ex(heartShape(0.2), 0.012, 0),
  wide: new THREE.RingGeometry(0.062, 0.098, 32),
  dot: new THREE.CircleGeometry(0.03, 20),
  o: new THREE.RingGeometry(0.026, 0.044, 24),
  ear: new THREE.CylinderGeometry(0.115, 0.115, 0.08, 28).rotateZ(PI / 2),
  earL: new THREE.TorusGeometry(0.082, 0.014, 8, 28).rotateY(PI / 2),
  arm: new THREE.CapsuleGeometry(0.072, 0.22, 6, 14).translate(0, -0.17, 0),
  hand: new THREE.SphereGeometry(0.088, 18, 14).translate(0, -0.34, 0),
  stem: new THREE.CylinderGeometry(0.014, 0.018, 0.17, 10).translate(0, 0.085, 0),
  tip: new THREE.SphereGeometry(0.048, 18, 14),
  foot: new THREE.CylinderGeometry(0.2, 0.13, 0.09, 28),
  ring: new THREE.TorusGeometry(0.168, 0.018, 8, 36).rotateX(PI / 2),
  chest: new THREE.TorusGeometry(0.075, 0.018, 8, 28),
  // vestuario
  skirt: new THREE.CylinderGeometry(0.24, 0.56, 0.66, 40, 6, true).translate(0, 0.36, 0),
  hem: new THREE.TorusGeometry(0.56, 0.028, 8, 48).rotateX(PI / 2).translate(0, 0.03, 0),
  veil: new THREE.SphereGeometry(0.64, 34, 20, PI * 0.96, PI * 1.08, 0, PI * 0.66).scale(1, 1.5, 0.98),
  brim: new THREE.CylinderGeometry(0.36, 0.36, 0.035, 40),
  hat: new THREE.CylinderGeometry(0.25, 0.22, 0.34, 40).translate(0, 0.18, 0),
  band: new THREE.CylinderGeometry(0.228, 0.226, 0.07, 40).translate(0, 0.055, 0),
  bow: new THREE.ConeGeometry(0.095, 0.17, 20).scale(1, 1, 0.55),
  knot: new THREE.SphereGeometry(0.045, 14, 12),
  petal: new THREE.SphereGeometry(0.062, 12, 10),
}));

export type Mood = "on" | "happy" | "heart" | "wide" | "off";
export type AgentProps = {
  /** fotograma (parpadeo y flotación) */
  t: number;
  /** luz de ojos, pecho y base */
  color?: string;
  shell?: string;
  mood?: Mood;
  /** 0 apagado … 1 encendido: baja la luz y agacha la cabeza */
  power?: number;
  /** giro de cabeza [yaw, pitch] */
  look?: [number, number];
  /** elevación de brazos [izquierdo, derecho]: 0 colgando, ~2.4 arriba */
  arms?: [number, number];
  outfit?: "none" | "novia" | "novio" | "lazo";
  seed?: number;
  position?: V3;
  rotation?: V3;
  scale?: number;
};
export const Agent3D: React.FC<AgentProps> = ({ t, color = "#5CC2FF", shell, mood = "on", power = 1, look = [0, 0], arms = [0, 0], outfit = "none", seed = 0, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => {
  const g = G();
  const novio = outfit === "novio";
  const novia = outfit === "novia";
  const m = useMemo(
    () => ({
      shell: new THREE.MeshPhysicalMaterial({ color: shell ?? "#E6EDF6", roughness: 0.3, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.14, envMapIntensity: 0.7 }),
      suit: new THREE.MeshPhysicalMaterial({ color: "#10182B", roughness: 0.42, clearcoat: 0.5, envMapIntensity: 0.7 }),
      dark: new THREE.MeshPhysicalMaterial({ color: "#1B2433", roughness: 0.35, metalness: 0.5, clearcoat: 0.6, envMapIntensity: 0.7 }),
      face: new THREE.MeshPhysicalMaterial({ color: "#04070D", roughness: 0.4, clearcoat: 0.25, clearcoatRoughness: 0.3, specularIntensity: 0.35, envMapIntensity: 0.16 }),
      lit: new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide }),
      eye: new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide }),
      cloth: new THREE.MeshPhysicalMaterial({ color: "#FFFFFF", roughness: 0.6, sheen: 1, sheenColor: new THREE.Color("#CFE4FF"), side: THREE.DoubleSide, envMapIntensity: 0.55 }),
      veil: new THREE.MeshPhysicalMaterial({ color: "#F3F8FF", roughness: 0.5, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 0.8 }),
      pink: new THREE.MeshPhysicalMaterial({ color: "#FF5FA2", roughness: 0.35, clearcoat: 0.8, envMapIntensity: 0.6 }),
      flower: new THREE.MeshPhysicalMaterial({ color: "#FFD9EA", roughness: 0.5, clearcoat: 0.4, envMapIntensity: 0.6 }),
    }),
    [shell],
  );
  const pk = mood === "heart" ? "#FF5FA2" : color;
  m.lit.color.set(color).multiplyScalar(0.06 + 1.25 * power);
  if (mood === "off" || power < 0.25) m.eye.color.set("#35445C");
  else m.eye.color.set(pk).multiplyScalar(0.35 + 1.15 * power);
  const md: Mood = power < 0.25 ? "off" : mood;
  const bl = (t + Math.floor(random(`bl${seed}`) * 80)) % 84 < 4 ? 0.12 : 1; // parpadeo
  const bob = 0.035 * Math.sin(t / 9 + seed * 1.7) * power;
  const droop = (1 - power) * 0.42;
  const ez = 0.355; // delante de la cara
  const arm = (s: 1 | -1, a: number) => (
    <group position={[s * 0.35, 0.68, 0.02]} rotation={[0, 0, s * (0.24 + a * power)]}>
      <mesh geometry={g.arm} material={novio ? m.suit : m.shell} />
      <mesh geometry={g.hand} material={novio ? m.shell : m.dark} />
    </group>
  );
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={g.ring} material={m.lit} position={[0, 0.02, 0]} />
      <group position={[0, 0.06 + bob - (1 - power) * 0.05, 0]}>
        {novia ? (
          <>
            <mesh geometry={g.skirt} material={m.cloth} />
            <mesh geometry={g.hem} material={m.cloth} />
          </>
        ) : (
          <mesh geometry={g.foot} material={m.dark} position={[0, 0.07, 0]} />
        )}
        <mesh geometry={g.body} material={novio ? m.suit : m.shell} position={[0, 0.5, 0]} />
        {novio ? <mesh geometry={g.body} material={m.shell} position={[0, 0.52, 0.045]} scale={[0.5, 0.9, 0.95]} /> : null}
        <mesh geometry={g.chest} material={m.lit} position={[0, novio ? 0.46 : 0.54, 0.31]} />
        {novio ? (
          <group position={[0, 0.735, 0.33]}>
            <mesh geometry={g.bow} material={m.pink} position={[-0.075, 0, 0]} rotation={[0, 0, -PI / 2]} />
            <mesh geometry={g.bow} material={m.pink} position={[0.075, 0, 0]} rotation={[0, 0, PI / 2]} />
            <mesh geometry={g.knot} material={m.pink} />
          </group>
        ) : null}
        {arm(-1, arms[0])}
        {arm(1, arms[1])}
        <group position={[0, 0.84, 0]} rotation={[look[1] + droop, look[0], 0]}>
          <group position={[0, 0.33, 0]}>
            <mesh geometry={g.head} material={m.shell} />
            <mesh geometry={g.face} material={m.face} position={[0, -0.01, 0.295]} />
            {[-1, 1].map((s) => (
              <React.Fragment key={s}>
                <mesh geometry={g.ear} material={m.dark} position={[s * 0.47, 0, 0]} />
                <mesh geometry={g.earL} material={m.lit} position={[s * 0.513, 0, 0]} />
                <group position={[s * 0.165, 0.02, ez]} scale={[1, md === "on" || md === "wide" ? bl : 1, 1]}>
                  {md === "on" ? <mesh geometry={g.eye} material={m.eye} /> : null}
                  {md === "happy" ? <mesh geometry={g.arc} material={m.eye} position={[0, -0.03, 0]} /> : null}
                  {md === "heart" ? <mesh geometry={g.heart} material={m.eye} /> : null}
                  {md === "off" ? <mesh geometry={g.off} material={m.eye} /> : null}
                  {md === "wide" ? (
                    <>
                      <mesh geometry={g.wide} material={m.eye} />
                      <mesh geometry={g.dot} material={m.eye} />
                    </>
                  ) : null}
                </group>
              </React.Fragment>
            ))}
            {md === "happy" || md === "heart" ? <mesh geometry={g.smile} material={m.eye} position={[0, -0.09, ez]} rotation={[0, 0, PI]} /> : null}
            {md === "wide" ? <mesh geometry={g.o} material={m.eye} position={[0, -0.125, ez]} /> : null}
            {novio ? (
              <group position={[0.04, 0.335, 0]} rotation={[0, 0, -0.1]}>
                <mesh geometry={g.brim} material={m.suit} />
                <mesh geometry={g.hat} material={m.suit} />
                <mesh geometry={g.band} material={m.pink} />
              </group>
            ) : novia ? (
              <>
                <mesh geometry={g.veil} material={m.veil} position={[0, -0.1, -0.02]} renderOrder={5} />
                {Array.from({ length: 13 }, (_, i) => {
                  const a = (i / 12) * PI;
                  return <mesh key={i} geometry={g.petal} material={i % 2 ? m.flower : m.pink} position={[Math.cos(a) * 0.4, 0.26 + Math.sin(a) * 0.12, 0.12]} scale={0.95 + 0.4 * random(`fl${i}`)} />;
                })}
              </>
            ) : (
              <>
                <mesh geometry={g.stem} material={m.dark} position={[0, 0.32, 0]} />
                <mesh geometry={g.tip} material={m.lit} position={[0, 0.51, 0]} />
              </>
            )}
            {outfit === "lazo" ? (
              <group position={[0.25, 0.35, 0.12]} rotation={[0, 0, -0.35]} scale={1.7}>
                <mesh geometry={g.bow} material={m.pink} position={[-0.075, 0, 0]} rotation={[0, 0, -PI / 2]} />
                <mesh geometry={g.bow} material={m.pink} position={[0.075, 0, 0]} rotation={[0, 0, PI / 2]} />
                <mesh geometry={g.knot} material={m.pink} />
              </group>
            ) : null}
          </group>
        </group>
      </group>
    </group>
  );
};

// =====================================================================
// INTERRUPTOR GIGANTE
// =====================================================================
const TG = once(() => ({
  frame: ex(rrect(2.72, 1.42, 0.71), 0.2, 0.05, 24).translate(0, 0, -0.12),
  track: ex(rrect(2.36, 1.06, 0.53), 0.06, 0.03, 24).translate(0, 0, 0.1),
  knob: new THREE.CylinderGeometry(0.5, 0.5, 0.2, 64).rotateX(PI / 2),
  edge: new THREE.TorusGeometry(0.5, 0.035, 12, 64),
}));
export const Toggle3D: React.FC<{ p: number; slug?: string; on?: string; off?: string }> = ({ p, slug, on = "#17C06B", off = "#FF3B30" }) => {
  const g = TG();
  const m = useMemo(
    () => ({
      frame: new THREE.MeshPhysicalMaterial({ color: "#E9EFF7", roughness: 0.28, clearcoat: 1, envMapIntensity: 0.65 }),
      track: new THREE.MeshPhysicalMaterial({ roughness: 0.4, clearcoat: 0.7, envMapIntensity: 0.5 }),
      knob: new THREE.MeshPhysicalMaterial({ color: "#FFFFFF", roughness: 0.22, clearcoat: 1, envMapIntensity: 0.7 }),
      txt: new THREE.MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false }),
    }),
    [],
  );
  m.track.color.set(on).lerp(new THREE.Color(off), p);
  m.track.emissive.set(on).lerp(new THREE.Color(off), p);
  m.track.emissiveIntensity = 0.55;
  const x = 0.64 * (1 - 2 * p);
  return (
    <group>
      <mesh geometry={g.frame} material={m.frame} />
      <mesh geometry={g.track} material={m.track} />
      <Text3D text={p < 0.5 ? "ON" : "OFF"} material={m.txt} mode="none" size={0.44} depth={0.03} bevel={0.006} position={[p < 0.5 ? -0.55 : 0.52, 0, 0.21]} />
      <group position={[x, 0, 0.3]}>
        <mesh geometry={g.knob} material={m.knob} />
        <mesh geometry={g.edge} material={m.frame} position={[0, 0, 0.08]} />
        {slug ? (
          <group position={[0, 0, 0.13]} rotation={[0, 0, p * PI]}>
            <BrandLogo3D slug={slug} size={0.62} depth={0.06} color="#0B0E14" rough={0.4} metal={0.1} />
          </group>
        ) : null}
      </group>
    </group>
  );
};

// =====================================================================
// ARCO DE FLORES
// =====================================================================
const archPath = (k: number, R: number, H: number): [number, number] => {
  const L = H * 2 + PI * R;
  const d = k * L;
  if (d < H) return [-R, d];
  if (d > L - H) return [R, L - d];
  const a = PI - (d - H) / R;
  return [Math.cos(a) * R, H + Math.sin(a) * R];
};
export const Arch3D: React.FC<{ R?: number; H?: number; on?: number; t?: number; grow?: number }> = ({ R = 1.5, H = 1.35, on = 1, t = 0, grow = 1 }) => {
  const geo = useMemo(() => {
    const petal = new THREE.SphereGeometry(0.052, 7, 5).scale(1, 1, 0.55);
    const heart = new THREE.SphereGeometry(0.03, 6, 5);
    const leaf = new THREE.SphereGeometry(0.06, 6, 4).scale(0.5, 1.5, 0.3);
    const cols = ["#FFFFFF", "#FFFFFF", "#9FD3FF", "#FF9CC7", "#5AA9FF"];
    const out: THREE.BufferGeometry[] = [];
    const paint = (g: THREE.BufferGeometry, c: string) => {
      const n = g.getAttribute("position").count;
      const k = new THREE.Color(c);
      const a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3);
      g.setAttribute("color", new THREE.BufferAttribute(a, 3));
      return g;
    };
    const mt = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const N = 128;
    for (let i = 0; i < N; i++) {
      const [x, y] = archPath((i + 0.5) / N, R, H);
      const r = (n: string) => random(`ar${i}${n}`) - 0.5;
      const px = x + r("x") * 0.3;
      const py = y + r("y") * 0.24;
      const pz = r("z") * 0.36 + 0.06;
      const s = 0.8 + random(`ar${i}s`) * 0.75;
      const c = cols[Math.floor(random(`ar${i}c`) * cols.length)];
      q.setFromEuler(new THREE.Euler(r("a") * 1.1, r("b") * 1.1, r("d") * 6));
      for (let j = 0; j < 5; j++) {
        const a = (j / 5) * PI * 2;
        const g = petal.clone().translate(Math.cos(a) * 0.058, Math.sin(a) * 0.058, 0);
        g.applyMatrix4(mt.compose(new THREE.Vector3(px, py, pz), q, new THREE.Vector3(s, s, s)));
        out.push(paint(g, c));
      }
      out.push(paint(heart.clone().translate(0, 0, 0.03).applyMatrix4(mt.compose(new THREE.Vector3(px, py, pz), q, new THREE.Vector3(s, s, s))), "#FFD66B"));
      for (let j = 0; j < 2; j++) {
        q.setFromEuler(new THREE.Euler(r(`e${j}`) * 2, r(`f${j}`) * 2, r(`g${j}`) * 6));
        out.push(paint(leaf.clone().applyMatrix4(mt.compose(new THREE.Vector3(px + r(`h${j}`) * 0.3, py + r(`i${j}`) * 0.3, pz - 0.08), q, new THREE.Vector3(1.2, 1.2, 1.2))), j ? "#2C7A62" : "#1F5F73"));
      }
    }
    return mergeGeometries(out)!;
  }, [R, H]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, envMapIntensity: 0.7 }), []);
  const bulb = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  bulb.color.set("#FFE7B8").multiplyScalar(0.15 + 1.5 * on);
  mat.emissive = new THREE.Color("#5FA8FF");
  mat.emissiveIntensity = 0.05 + 0.07 * on;
  const pole = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#C9D6E8", roughness: 0.35, metalness: 0.4, envMapIntensity: 0.6 }), []);
  return (
    <group scale={[1, grow, 1]}>
      <mesh geometry={geo} material={mat} />
      <mesh position={[0, H, 0]} material={pole}>
        <torusGeometry args={[R, 0.04, 10, 60, PI]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * R, H / 2, 0]} material={pole}>
          <cylinderGeometry args={[0.04, 0.05, H, 14]} />
        </mesh>
      ))}
      {Array.from({ length: 19 }, (_, i) => {
        const [x, y] = archPath((i + 0.5) / 19, R - 0.17, H);
        return <mesh key={i} material={bulb} position={[x, y, 0.24]} scale={0.034 * (1 + 0.25 * Math.sin(t / 5 + i * 2))} geometry={ball()} />;
      })}
    </group>
  );
};
const ball = once(() => new THREE.SphereGeometry(1, 14, 10));

// =====================================================================
// PAPEL, NOTAS, ∞, GLOBO, INVITACIÓN, VITRINA
// =====================================================================
const poemTex = once(() => {
  const cv = document.createElement("canvas");
  cv.width = 300;
  cv.height = 400;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#FBF6EA";
  c.fillRect(0, 0, 300, 400);
  c.strokeStyle = "#2B3A5E";
  c.lineCap = "round";
  c.lineWidth = 5;
  // versos: garabatos de distinta longitud en estrofas (no es texto legible)
  let y = 46;
  for (let s = 0; s < 3; s++) {
    for (let v = 0; v < 4; v++) {
      const w = 110 + random(`pv${s}${v}`) * 110;
      c.beginPath();
      for (let x = 0; x <= w; x += 4) c.lineTo(36 + x, y + Math.sin(x / 5 + v) * 4 * (random(`pw${s}${v}${Math.floor(x / 16)}`) > 0.2 ? 1 : 0.1));
      c.stroke();
      y += 25;
    }
    y += 18;
  }
  c.fillStyle = "#FF5FA2";
  c.beginPath();
  c.moveTo(236, 372);
  c.bezierCurveTo(190, 340, 200, 306, 222, 306);
  c.bezierCurveTo(232, 306, 236, 316, 236, 322);
  c.bezierCurveTo(236, 316, 240, 306, 250, 306);
  c.bezierCurveTo(272, 306, 282, 340, 236, 372);
  c.fill();
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
});
const paperGeo = once(() => {
  const g = new THREE.PlaneGeometry(0.54, 0.72, 10, 12);
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.07 * Math.sin(p.getY(i) * 5) + 0.1 * p.getX(i) * p.getX(i));
  g.computeVertexNormals();
  return g;
});
const paperMat = once(() => new THREE.MeshStandardMaterial({ map: poemTex(), side: THREE.DoubleSide, roughness: 0.75, envMapIntensity: 0.6, emissive: new THREE.Color("#ffffff"), emissiveMap: poemTex(), emissiveIntensity: 0.12 }));
export const Paper3D: React.FC<{ position?: V3; rotation?: V3; scale?: number }> = (p) => <mesh geometry={paperGeo()} material={paperMat()} {...p} />;

const NT = once(() => ({
  head: new THREE.SphereGeometry(0.12, 20, 14).scale(1.25, 0.9, 0.7).rotateZ(0.35),
  stem: new THREE.CylinderGeometry(0.022, 0.022, 0.52, 10).translate(0.13, 0.28, 0),
  beam: new RoundedBoxGeometry(0.44, 0.1, 0.06, 2, 0.02),
}));
export const Note3D: React.FC<{ color?: string; position?: V3; rotation?: V3; scale?: number }> = ({ color = "#5CC2FF", ...p }) => {
  const g = NT();
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ color, roughness: 0.22, clearcoat: 1, emissive: color, emissiveIntensity: 0.55, envMapIntensity: 0.7 }), [color]);
  return (
    <group {...p}>
      {[-0.2, 0.2].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh geometry={g.head} material={m} />
          <mesh geometry={g.stem} material={m} />
        </group>
      ))}
      <mesh geometry={g.beam} material={m} position={[0.13, 0.52, 0]} />
    </group>
  );
};

/** ∞ de neón: `p` 0-1 cuánto se ha dibujado. */
export const Infinity3D: React.FC<{ p: number; color?: string; a?: number; r?: number }> = ({ p, color = "#FFD27A", a = 1.2, r = 0.075 }) => {
  const geo = useMemo(() => {
    const pts = Array.from({ length: 90 }, (_, i) => {
      const t = (i / 90) * PI * 2 + PI / 2;
      const d = 1 + Math.sin(t) ** 2;
      return new THREE.Vector3((a * 1.25 * Math.cos(t)) / d, (a * 1.35 * Math.sin(t) * Math.cos(t)) / d, 0.09 * Math.sin(t));
    });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 200, r, 12, true);
  }, [a, r]);
  geo.setDrawRange(0, Math.floor((200 * Math.min(1, Math.max(0, p))) | 0) * 12 * 6);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  mat.color.set(color).multiplyScalar(1.5);
  return <mesh geometry={geo} material={mat} />;
};

/** Globo de red (meridianos, paralelos y nodos). Radio 1. `on` 0-1 lo enciende. */
export const Globe3D: React.FC<{ on?: number; color?: string; t?: number }> = ({ on = 1, color = "#5CC2FF", t = 0 }) => {
  const lines = useMemo(() => {
    const v: number[] = [];
    const seg = 60;
    const push = (f: (k: number) => V3) => {
      for (let i = 0; i < seg; i++) v.push(...f(i / seg), ...f((i + 1) / seg));
    };
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * PI;
      push((k) => [Math.cos(k * 2 * PI) * Math.cos(a), Math.sin(k * 2 * PI), Math.cos(k * 2 * PI) * Math.sin(a)]);
    }
    for (let i = 1; i < 7; i++) {
      const y = Math.cos((i / 7) * PI);
      const r = Math.sqrt(1 - y * y);
      push((k) => [Math.cos(k * 2 * PI) * r, y, Math.sin(k * 2 * PI) * r]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    return g;
  }, []);
  const m = useMemo(() => new THREE.LineBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), []);
  const core = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#0A2A55", roughness: 0.25, clearcoat: 1, transparent: true, opacity: 0.72, envMapIntensity: 0.8 }), []);
  const node = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  m.color.set(color).multiplyScalar(0.25 + 1.2 * on);
  core.emissive.set(color);
  core.emissiveIntensity = 0.05 + 0.25 * on;
  node.color.set("#ffffff").multiplyScalar(0.2 + 1.3 * on);
  return (
    <group rotation={[0.3, t / 40, 0.12]}>
      <mesh material={core}>
        <sphereGeometry args={[0.985, 40, 28]} />
      </mesh>
      <lineSegments geometry={lines} material={m} />
      {Array.from({ length: 16 }, (_, i) => {
        const y = 1 - (2 * (i + 0.5)) / 16;
        const r = Math.sqrt(1 - y * y);
        const a = i * 2.399;
        const k = 0.5 + 0.5 * Math.sin(t / 5 + i * 1.9);
        return <mesh key={i} geometry={ball()} material={node} position={[Math.cos(a) * r, y, Math.sin(a) * r]} scale={(0.02 + 0.026 * k) * (0.4 + 0.6 * on)} />;
      })}
    </group>
  );
};

/** Invitación de boda con sello de corazón (2 × 1,36). */
export const Invite3D: React.FC<{ title?: string; sub?: string }> = ({ title = "BODA GRUPAL", sub = "ESTÁS INVITADO" }) => {
  const g = useMemo(() => ({ card: ex(rrect(2.1, 1.42, 0.12), 0.05, 0.02), line: ex(rrect(1.86, 1.18, 0.08), 0.004, 0), in: ex(rrect(1.82, 1.14, 0.07), 0.006, 0), seal: ex(heartShape(0.42), 0.05, 0.025, 16) }), []);
  const m = useMemo(
    () => ({
      card: new THREE.MeshPhysicalMaterial({ color: "#CFC5B8", roughness: 0.7, clearcoat: 0.1, envMapIntensity: 0.35 }),
      gold: new THREE.MeshPhysicalMaterial({ color: "#E7B04A", metalness: 0.9, roughness: 0.25, envMapIntensity: 0.9 }),
      ink: new THREE.MeshPhysicalMaterial({ color: "#0A1E46", roughness: 0.6, envMapIntensity: 0.15 }),
      pink: new THREE.MeshPhysicalMaterial({ color: "#FF3F8C", roughness: 0.3, clearcoat: 0.8, envMapIntensity: 0.4, emissive: "#B0125A", emissiveIntensity: 0.25 }),
      sub: new THREE.MeshPhysicalMaterial({ color: "#C2155F", roughness: 0.6, envMapIntensity: 0.15 }),
    }),
    [],
  );
  return (
    <group>
      <mesh geometry={g.card} material={m.card} />
      <mesh geometry={g.line} material={m.gold} position={[0, 0, 0.071]} />
      <mesh geometry={g.in} material={m.card} position={[0, 0, 0.072]} />
      <mesh geometry={g.seal} material={m.pink} position={[0, 0.36, 0.085]} />
      <Text3D text={title} material={m.ink} mode="none" size={0.235} depth={0.02} bevel={0.004} position={[0, -0.09, 0.09]} />
      <Text3D text={sub} material={m.sub} mode="none" size={0.13} depth={0.02} bevel={0.003} position={[0, -0.37, 0.09]} />
    </group>
  );
};

/** Vitrina de cristal con marco metálico: «modelo interno, aislado». Base en y = 0. */
export const Dome3D: React.FC<{ w?: number; h?: number; color?: string; on?: number }> = ({ w = 1.5, h = 2.1, color = "#5CC2FF", on = 1 }) => {
  const g = useMemo(() => ({ box: new RoundedBoxGeometry(w, h, w * 0.9, 3, 0.06).translate(0, h / 2, 0), edges: new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, w * 0.9).translate(0, h / 2, 0)), slab: new RoundedBoxGeometry(w + 0.16, 0.1, w * 0.9 + 0.16, 3, 0.04) }), [w, h]);
  const glass = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#BFE4FF", roughness: 0.04, transparent: true, opacity: 0.13, clearcoat: 1, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide }), []);
  const metal = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#2A3548", metalness: 0.7, roughness: 0.3, envMapIntensity: 0.8 }), []);
  const line = useMemo(() => new THREE.LineBasicMaterial({ transparent: true, toneMapped: false }), []);
  line.color.set(color).multiplyScalar(0.3 + 1.1 * on);
  return (
    <group>
      <mesh geometry={g.slab} material={metal} position={[0, -0.02, 0]} />
      <mesh geometry={g.slab} material={metal} position={[0, h + 0.03, 0]} />
      <mesh geometry={g.box} material={glass} renderOrder={8} />
      <lineSegments geometry={g.edges} material={line} />
    </group>
  );
};

/** Pétalos que caen (y se reinician) en una caja. */
export const Petals3D: React.FC<{ t: number; n?: number; box?: V3; seed?: string; colors?: string[] }> = ({ t, n = 40, box = [5, 4.6, 3], seed = "pt", colors = ["#FFFFFF", "#FFC4DD", "#A9D6FF"] }) => {
  const geo = useMemo(() => new THREE.CircleGeometry(0.05, 8).scale(1, 1.5, 1), []);
  const mats = useMemo(() => colors.map((c) => new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: 0.7, emissive: c, emissiveIntensity: 0.18 })), []);
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const r = (k: string) => random(`${seed}${i}${k}`);
        const v = 0.018 + r("v") * 0.018;
        const y = box[1] - ((r("y") * box[1] + (t + 60) * v) % box[1]);
        return <mesh key={i} geometry={geo} material={mats[i % mats.length]} position={[(r("x") - 0.5) * box[0] + Math.sin(t / 16 + i) * 0.16, y, (r("z") - 0.5) * box[2]]} rotation={[t / 13 + i, t / 17 + i * 2, i]} scale={0.8 + r("s") * 0.8} />;
      })}
    </>
  );
};
/** Rampa corta (0→1 entre a y b) para usar dentro de los mundos. */
export const seg01 = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
