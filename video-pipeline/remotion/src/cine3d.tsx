/**
 * CINE Y FANTASÍA EN 3D para los mundos de print3d.tsx (procedural, sin modelos descargados; hecho para el tráiler de la
 * película de Zelda, 22 dic 2026; vale para cualquier estreno, tráiler o serie):
 *   TriPiece3D + TRI  pieza triangular de oro biselada y las posiciones de las tres (sabiduría, valor, poder)
 *   Sword3D           espada de fantasía con la punta hacia abajo (la punta en y = 0; mide 3 unidades)
 *   Ticket3D          entrada de cine dorada con el texto en relieve (cada línea entra cuando toca)
 *   Reel3D            carrete de película que gira
 *   Popcorn3D         cubo de palomitas a rayas: saltan en los fotogramas de `pops`
 *   RoleCard3D        carta de reparto: silueta con «?» por un lado y el nombre del intérprete por el otro (`flip` 0-1)
 *   NotEqual3D        signo ≠ de neón (Anton no lo tiene)
 *
 * Ejemplo completo: examples/zelda-pelicula-trailer-scenes.tsx. Trucos que salieron de ahí:
 *   - Clavar un modelo en una foto (la espada en la piedra): el World3D va en un AbsoluteFill con
 *     clipPath "inset(0 0 <1920 - y>px 0)", que corta la punta en la línea de la foto, más una sombra elíptica encima; foto y
 *     modelo se acercan juntos dentro del mismo contenedor.
 *   - Bajar una foto sin ampliarla: desplázala N px y pinta encima una copia en espejo,
 *     transform "translateY(2N px) scaleY(-1)" con origen 0 0. Si arriba hay algo reconocible (la luna) el espejo lo
 *     duplica: pon debajo un degradado del color del cielo y funde el borde de la foto con maskImage.
 *   - Blancos quemados (logos, letras): el resplandor de World3D salta con lo muy claro; pinta el blanco en gris medio
 *     (#ACACB2 con rough 0.9) y sin emisión.
 */
import React, { useMemo } from "react";
import { interpolate, random } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { clamp } from "./lib";
import { V3 } from "./models3d";
import { Text3D, textGeo } from "./print3d";

const PI = Math.PI;
const once = <T,>(f: () => T) => {
  let v: T | null = null;
  return () => (v ??= f());
};
/** Escala para que un texto en 3D no pase de `max` de ancho. */
const fit = (t: string, max: number, size: number, depth: number, bevel: number) => Math.min(1, max / textGeo(t, { size, depth, bevel }).w);

// =====================================================================
// TRIÁNGULOS DE ORO
// =====================================================================
export const TRI_H = Math.sqrt(3) / 2;
/** Centro de cada pieza (lado 1) respecto al centro del conjunto. */
export const TRI: Record<"sab" | "val" | "pod", V3> = {
  sab: [-0.5, -TRI_H / 3, 0],
  val: [0.5, -TRI_H / 3, 0],
  pod: [0, (2 * TRI_H) / 3, 0],
};
const triGeo = once(() => {
  const k = 0.96;
  const s = new THREE.Shape();
  s.moveTo(0, (2 / 3) * TRI_H * k);
  s.lineTo(-0.5 * k, (-1 / 3) * TRI_H * k);
  s.lineTo(0.5 * k, (-1 / 3) * TRI_H * k);
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.075, bevelSize: 0.06, bevelOffset: -0.06, bevelSegments: 1 }).translate(0, 0, -0.07);
});
/** `tint` 0 = oro, 1 = `color`; `glow` = luz propia. */
export const TriPiece3D: React.FC<{ color?: string; tint?: number; glow?: number }> = ({ color = "#FFC23A", tint = 0, glow = 0.2 }) => {
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ metalness: 0.9, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.3 }), []);
  const c = new THREE.Color(color);
  mat.color.set("#FFC23A").lerp(c, tint);
  mat.emissive.set("#FF9A1E").lerp(c, tint);
  mat.emissiveIntensity = glow;
  return <mesh geometry={triGeo()} material={mat} />;
};

// =====================================================================
// ESPADA
// =====================================================================
const swordGeo = once(() => {
  const b = new THREE.Shape();
  b.moveTo(0, 0);
  b.lineTo(0.17, 0.36);
  b.lineTo(0.15, 1.98);
  b.lineTo(-0.15, 1.98);
  b.lineTo(-0.17, 0.36);
  b.closePath();
  const blade = new THREE.ExtrudeGeometry(b, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.055, bevelSize: 0.085, bevelOffset: -0.085, bevelSegments: 1 }).translate(0, 0, -0.006);
  const w = new THREE.Shape();
  w.moveTo(0, 0.18);
  w.bezierCurveTo(0.3, 0.2, 0.52, 0.1, 0.82, -0.2);
  w.bezierCurveTo(0.62, -0.14, 0.44, -0.16, 0.31, -0.07);
  w.bezierCurveTo(0.24, -0.12, 0.16, -0.24, 0, -0.3);
  w.bezierCurveTo(-0.16, -0.24, -0.24, -0.12, -0.31, -0.07);
  w.bezierCurveTo(-0.44, -0.16, -0.62, -0.14, -0.82, -0.2);
  w.bezierCurveTo(-0.52, 0.1, -0.3, 0.2, 0, 0.18);
  const guard = new THREE.ExtrudeGeometry(w, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.035, bevelSegments: 4, curveSegments: 20 }).translate(0, 2.06, -0.06);
  const rings = mergeGeometries(
    Array.from({ length: 6 }, (_, i) => new THREE.TorusGeometry(0.082, 0.018, 8, 28).rotateX(PI / 2).translate(0, 2.3 + i * 0.088, 0)),
    false,
  )!;
  return {
    blade,
    guard,
    rings,
    line: new RoundedBoxGeometry(0.045, 1.34, 0.128, 2, 0.02).translate(0, 1.2, 0),
    grip: new THREE.CylinderGeometry(0.075, 0.075, 0.62, 24).translate(0, 2.52, 0),
    pommel: new THREE.OctahedronGeometry(0.15, 0).scale(1, 1.15, 1).translate(0, 2.93, 0),
    gem: new THREE.OctahedronGeometry(0.115, 0).scale(1, 1.25, 0.8).translate(0, 2.04, 0.12),
  };
});
/** `glow` 0-1: la hoja se ilumina (azul claro). */
export const Sword3D: React.FC<{ glow?: number }> = ({ glow = 0.2 }) => {
  const g = swordGeo();
  const m = useMemo(
    () => ({
      steel: new THREE.MeshPhysicalMaterial({ color: "#DCE9FA", metalness: 1, roughness: 0.17, clearcoat: 1, envMapIntensity: 1.35, emissive: "#6FB2FF" }),
      violet: new THREE.MeshPhysicalMaterial({ color: "#4A3CC8", metalness: 0.55, roughness: 0.24, clearcoat: 1, envMapIntensity: 1.1, emissive: "#2A1E9A", emissiveIntensity: 0.35 }),
      grip: new THREE.MeshPhysicalMaterial({ color: "#1E7F68", metalness: 0.2, roughness: 0.45, clearcoat: 0.6 }),
      gold: new THREE.MeshPhysicalMaterial({ color: "#FFC94A", metalness: 1, roughness: 0.2, clearcoat: 0.8, emissive: "#FF9A1E", emissiveIntensity: 0.25 }),
      gem: new THREE.MeshPhysicalMaterial({ color: "#FFD85A", roughness: 0.1, clearcoat: 1, emissive: "#FFB21E", emissiveIntensity: 1.1 }),
      line: new THREE.MeshPhysicalMaterial({ color: "#BFE0FF", metalness: 0.4, roughness: 0.3, emissive: "#8CCBFF" }),
    }),
    [],
  );
  m.steel.emissiveIntensity = 0.05 + 0.5 * glow;
  m.line.emissiveIntensity = 0.3 + 2.2 * glow;
  return (
    <group>
      <mesh geometry={g.blade} material={m.steel} />
      <mesh geometry={g.line} material={m.line} />
      <mesh geometry={g.guard} material={m.violet} />
      <mesh geometry={g.gem} material={m.gem} />
      <mesh geometry={g.grip} material={m.grip} />
      <mesh geometry={g.rings} material={m.gold} />
      <mesh geometry={g.pommel} material={m.violet} />
    </group>
  );
};

// =====================================================================
// ENTRADA DE CINE
// =====================================================================
const ticketGeo = once(() => {
  const w = 1.45;
  const h = 0.72;
  const r = 0.1;
  const s = new THREE.Shape();
  s.moveTo(-w + r, -h);
  s.lineTo(0.72, -h);
  s.absarc(0.82, -h, 0.1, PI, 0, true); // muescas del corte
  s.lineTo(w - r, -h);
  s.quadraticCurveTo(w, -h, w, -h + r);
  s.lineTo(w, h - r);
  s.quadraticCurveTo(w, h, w - r, h);
  s.lineTo(0.92, h);
  s.absarc(0.82, h, 0.1, 0, PI, true);
  s.lineTo(-w + r, h);
  s.quadraticCurveTo(-w, h, -w, h - r);
  s.lineTo(-w, -h + r);
  s.quadraticCurveTo(-w, -h, -w + r, -h);
  return new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 3, curveSegments: 20 }).translate(0, 0, -0.035);
});
export type TicketProps = { top: string; big: string; bottom: string; stub: string; /** 0-1: cada texto crece al entrar */ show?: [number, number, number, number]; color?: string; ink?: string };
export const Ticket3D: React.FC<TicketProps> = ({ top, big, bottom, stub, show = [1, 1, 1, 1], color = "#FFD15C", ink = "#3A0A1E" }) => {
  const plate = useMemo(() => new THREE.MeshPhysicalMaterial({ color, metalness: 0.45, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, emissive: color, emissiveIntensity: 0.14, envMapIntensity: 0.9 }), [color]);
  const dark = useMemo(() => new THREE.MeshPhysicalMaterial({ color: ink, roughness: 0.5, envMapIntensity: 0.3 }), [ink]);
  const dots = useMemo(() => mergeGeometries(Array.from({ length: 11 }, (_, i) => new THREE.CircleGeometry(0.022, 12).translate(0.82, -0.52 + i * 0.104, 0.063)), false)!, []);
  const T = (t: string, size: number, max: number, pos: V3, k: number, rot = 0) =>
    k > 0.01 ? <Text3D text={t} material={dark} size={size} depth={0.05} bevel={0.008} mode="none" position={pos} rotation={[0, 0, rot]} scale={fit(t, max, size, 0.05, 0.008) * k} /> : null;
  return (
    <group>
      <mesh geometry={ticketGeo()} material={plate} />
      <mesh geometry={dots} material={dark} />
      {T(top, 0.17, 1.95, [-0.36, 0.45, 0.075], show[0])}
      {T(big, 0.56, 1.95, [-0.36, 0.02, 0.085], show[1])}
      {T(bottom, 0.17, 1.95, [-0.36, -0.46, 0.075], show[2])}
      {T(stub, 0.34, 1.16, [1.13, 0, 0.085], show[3], PI / 2)}
    </group>
  );
};

// =====================================================================
// CARRETE DE PELÍCULA
// =====================================================================
const reelGeo = once(() => {
  const s = new THREE.Shape().absarc(0, 0, 1, 0, PI * 2, false) as THREE.Shape;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * PI * 2 + PI / 2;
    const h = new THREE.Path();
    h.absarc(Math.cos(a) * 0.58, Math.sin(a) * 0.58, 0.25, 0, PI * 2, true);
    s.holes.push(h);
  }
  const c = new THREE.Path();
  c.absarc(0, 0, 0.1, 0, PI * 2, true);
  s.holes.push(c);
  const disc = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 3, curveSegments: 48 });
  return {
    discs: mergeGeometries([disc.clone().translate(0, 0, 0.12), disc.clone().translate(0, 0, -0.17)], false)!,
    film: new THREE.CylinderGeometry(0.9, 0.9, 0.24, 72).rotateX(PI / 2),
    hub: new THREE.CylinderGeometry(0.2, 0.2, 0.42, 40).rotateX(PI / 2),
  };
});
export const Reel3D: React.FC<{ rot?: number; accent?: string }> = ({ rot = 0, accent = "#FF2E88" }) => {
  const g = reelGeo();
  const m = useMemo(
    () => ({
      steel: new THREE.MeshPhysicalMaterial({ color: "#D9DEE8", metalness: 1, roughness: 0.24, clearcoat: 0.8, envMapIntensity: 1.2 }),
      film: new THREE.MeshPhysicalMaterial({ color: "#1A1218", metalness: 0.3, roughness: 0.35, clearcoat: 0.8 }),
      hub: new THREE.MeshPhysicalMaterial({ color: accent, metalness: 0.3, roughness: 0.3, clearcoat: 1, emissive: accent, emissiveIntensity: 0.6 }),
    }),
    [accent],
  );
  return (
    <group rotation={[0, 0, rot]}>
      <mesh geometry={g.discs} material={m.steel} />
      <mesh geometry={g.film} material={m.film} />
      <mesh geometry={g.hub} material={m.hub} />
    </group>
  );
};

// =====================================================================
// PALOMITAS
// =====================================================================
const stripeTex = once(() => {
  const cv = document.createElement("canvas");
  cv.width = 1024;
  cv.height = 16;
  const g = cv.getContext("2d")!;
  for (let i = 0; i < 16; i++) {
    g.fillStyle = i % 2 ? "#FFF6EE" : "#E3122F";
    g.fillRect(i * 64, 0, 64, 16);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
});
const cornGeo = once(() =>
  [0, 1, 2].map((v) => {
    const parts = Array.from({ length: 5 }, (_, i) => {
      const a = (i / 5) * PI * 2 + v;
      const r = 0.075 + 0.03 * random(`cg${v}${i}`);
      return new THREE.IcosahedronGeometry(r, 2).translate(Math.cos(a) * 0.075, (random(`cy${v}${i}`) - 0.4) * 0.1, Math.sin(a) * 0.075);
    });
    parts.push(new THREE.IcosahedronGeometry(0.095, 2).translate(0, 0.05, 0));
    return mergeGeometries(parts, false)!;
  }),
);
/** Cubo de palomitas (base en y = 0, alto ~1,5). En cada fotograma de `pops` saltan unas cuantas. */
export const Popcorn3D: React.FC<{ t: number; pops?: number[] }> = ({ t, pops = [] }) => {
  const m = useMemo(
    () => ({
      box: new THREE.MeshPhysicalMaterial({ map: stripeTex(), roughness: 0.4, clearcoat: 0.7, clearcoatRoughness: 0.2, side: THREE.DoubleSide }),
      rim: new THREE.MeshPhysicalMaterial({ color: "#FFF6EE", roughness: 0.4, clearcoat: 0.6 }),
      corn: [new THREE.MeshPhysicalMaterial({ color: "#FFF1CE", roughness: 0.75, emissive: "#FFD98A", emissiveIntensity: 0.12 }), new THREE.MeshPhysicalMaterial({ color: "#FFDF94", roughness: 0.7, emissive: "#FFC24A", emissiveIntensity: 0.14 })],
    }),
    [],
  );
  const heap = useMemo(
    () =>
      Array.from({ length: 74 }, (_, i) => {
        const a = i * 2.39996;
        const q = Math.sqrt((i + 0.5) / 74);
        return { p: [Math.cos(a) * q * 0.62, 1.2 + (1 - q * q) * 0.34 + random(`hy${i}`) * 0.07, Math.sin(a) * q * 0.62] as V3, r: [random(`h1${i}`) * 6, random(`h2${i}`) * 6, 0] as V3, k: i % 3, c: i % 4 === 0 ? 1 : 0 };
      }),
    [],
  );
  const hit = pops.reduce((s, p) => (t >= p && t < p + 10 ? Math.max(s, Math.sin(((t - p) / 10) * PI)) : s), 0);
  return (
    <group scale={[1 + 0.05 * hit, 1 - 0.05 * hit, 1 + 0.05 * hit]}>
      <mesh position={[0, 0.62, 0]} material={m.box}>
        <cylinderGeometry args={[0.72, 0.52, 1.24, 64, 1, true]} />
      </mesh>
      <mesh position={[0, 1.24, 0]} rotation={[PI / 2, 0, 0]} material={m.rim}>
        <torusGeometry args={[0.72, 0.028, 12, 72]} />
      </mesh>
      {heap.map((h, i) => (
        <mesh key={i} geometry={cornGeo()[h.k]} material={m.corn[h.c]} position={h.p} rotation={h.r} />
      ))}
      {pops.flatMap((p, k) =>
        t < p || t > p + 42
          ? []
          : Array.from({ length: 15 }, (_, i) => {
              const r = (q: string) => random(`pp${k}${i}${q}`);
              const f = t - p;
              const a = r("a") * PI * 2;
              const y = 1.4 + (0.13 + 0.09 * r("v")) * f - 0.0052 * f * f;
              if (y < -0.6) return null;
              return <mesh key={`${k}-${i}`} geometry={cornGeo()[i % 3]} material={m.corn[i % 4 === 0 ? 1 : 0]} position={[Math.cos(a) * (0.2 + f * (0.012 + 0.03 * r("s"))), y, Math.sin(a) * 0.3 + f * 0.016 * r("z")]} rotation={[f * 0.3 * r("p"), f * 0.24, f * 0.2]} />;
            }),
      )}
    </group>
  );
};

// =====================================================================
// CARTA DE REPARTO (silueta con «?» → nombre del intérprete)
// =====================================================================
const CARD_W = 2.1;
const CARD_H = 2.7;
const roleGeo = once(() => {
  const s = new THREE.Shape(); // busto con el pelo en llamas
  s.moveTo(-0.9, -0.86);
  s.bezierCurveTo(-0.88, -0.46, -0.62, -0.36, -0.26, -0.3);
  s.lineTo(-0.27, -0.12);
  s.bezierCurveTo(-0.38, 0.02, -0.42, 0.18, -0.42, 0.34);
  s.bezierCurveTo(-0.54, 0.36, -0.66, 0.46, -0.72, 0.62);
  s.bezierCurveTo(-0.62, 0.58, -0.56, 0.6, -0.5, 0.66);
  s.bezierCurveTo(-0.58, 0.78, -0.58, 0.92, -0.52, 1.06);
  s.bezierCurveTo(-0.44, 0.94, -0.34, 0.9, -0.26, 0.92);
  s.bezierCurveTo(-0.24, 1.06, -0.14, 1.18, 0.02, 1.24);
  s.bezierCurveTo(0.0, 1.1, 0.06, 1.0, 0.16, 0.94);
  s.bezierCurveTo(0.3, 0.92, 0.4, 0.98, 0.5, 1.1);
  s.bezierCurveTo(0.56, 0.94, 0.54, 0.8, 0.48, 0.68);
  s.bezierCurveTo(0.56, 0.6, 0.64, 0.6, 0.72, 0.64);
  s.bezierCurveTo(0.66, 0.46, 0.54, 0.36, 0.42, 0.34);
  s.bezierCurveTo(0.42, 0.18, 0.38, 0.02, 0.27, -0.12);
  s.lineTo(0.26, -0.3);
  s.bezierCurveTo(0.62, -0.36, 0.88, -0.46, 0.9, -0.86);
  s.closePath();
  return {
    slab: new RoundedBoxGeometry(CARD_W, CARD_H, 0.12, 5, 0.055),
    face: new THREE.PlaneGeometry(CARD_W - 0.16, CARD_H - 0.16),
    bust: new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 3, curveSegments: 14 }).scale(0.92, 0.92, 1).translate(0, 0.12, 0.062),
    eye: new THREE.SphereGeometry(0.055, 20, 14).scale(1.5, 0.55, 0.5),
  };
});
const cardTex = (a: string, b: string, c: string) => {
  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = 330;
  const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(128, 130, 10, 128, 160, 240);
  gr.addColorStop(0, a);
  gr.addColorStop(0.55, b);
  gr.addColorStop(1, c);
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 330);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
/** `flip` 0 = silueta con «?», 1 = nombre. `eyes` 0-1: brillo de los ojos. */
export const RoleCard3D: React.FC<{ role: string; name: string[]; note?: string; flip?: number; eyes?: number }> = ({ role, name, note = "ACTOR", flip = 0, eyes = 1 }) => {
  const g = roleGeo();
  const m = useMemo(
    () => ({
      gold: new THREE.MeshPhysicalMaterial({ color: "#FFC94A", metalness: 1, roughness: 0.22, clearcoat: 0.8, envMapIntensity: 1.2, emissive: "#FF9A1E", emissiveIntensity: 0.12 }),
      front: new THREE.MeshBasicMaterial({ map: cardTex("#FF5A3A", "#A30F1C", "#2A0208"), toneMapped: false }),
      back: new THREE.MeshBasicMaterial({ map: cardTex("#7A1230", "#3A0618", "#12010A"), toneMapped: false }),
      bust: new THREE.MeshPhysicalMaterial({ color: "#0B0406", roughness: 0.32, metalness: 0.4, clearcoat: 1, envMapIntensity: 0.55 }),
      eye: new THREE.MeshBasicMaterial({ toneMapped: false }),
      ink: new THREE.MeshPhysicalMaterial({ color: "#A89E8E", roughness: 0.6, clearcoat: 0.3, envMapIntensity: 0.7, emissive: "#FFE2B0", emissiveIntensity: 0.06 }),
    }),
    [],
  );
  m.eye.color.set("#FFC24A").multiplyScalar(0.3 + 1.5 * eyes);
  const W = CARD_W - 0.36;
  return (
    <group rotation={[0, flip * PI, 0]}>
      <mesh geometry={g.slab} material={m.gold} />
      <mesh geometry={g.face} material={m.front} position={[0, 0, 0.063]} />
      <mesh geometry={g.bust} material={m.bust} />
      <mesh geometry={g.eye} material={m.eye} position={[-0.17, 0.44, 0.16]} rotation={[0, 0, -0.24]} />
      <mesh geometry={g.eye} material={m.eye} position={[0.17, 0.44, 0.16]} rotation={[0, 0, 0.24]} />
      <Text3D text="?" material={m.gold} mode="none" size={0.62} depth={0.12} bevel={0.03} position={[0, -0.36, 0.24]} />
      <Text3D text={role} material={m.ink} mode="none" size={0.26} depth={0.05} bevel={0.01} position={[0, -1.03, 0.12]} scale={fit(role, W, 0.26, 0.05, 0.01)} />
      <group rotation={[0, PI, 0]}>
        <mesh geometry={g.face} material={m.back} position={[0, 0, 0.063]} />
        <Text3D text={note} material={m.gold} mode="none" size={0.17} depth={0.04} bevel={0.008} position={[0, 0.98, 0.1]} />
        {name.map((n, i) => (
          <Text3D key={n} text={n} material={m.ink} mode="none" size={0.52} depth={0.1} bevel={0.02} position={[0, 0.24 + (name.length - 1) * 0.32 - i * 0.66, 0.13]} scale={fit(n, W, 0.52, 0.1, 0.02)} />
        ))}
        <Text3D text={role} material={m.gold} mode="none" size={0.2} depth={0.05} bevel={0.01} position={[0, -0.98, 0.11]} scale={fit(role, W, 0.2, 0.05, 0.01)} />
      </group>
    </group>
  );
};

// =====================================================================
// ≠ DE NEÓN
// =====================================================================
export const NotEqual3D: React.FC<{ color?: string; k?: number }> = ({ color = "#FF3B30", k = 1 }) => {
  const g = useMemo(() => ({ bar: new RoundedBoxGeometry(0.86, 0.17, 0.17, 4, 0.08), slash: new RoundedBoxGeometry(1.12, 0.15, 0.17, 4, 0.07) }), []);
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ color, emissive: color, roughness: 0.3, clearcoat: 1 }), [color]);
  m.emissiveIntensity = 1.1 * k;
  const s = interpolate(k, [0, 1], [0.001, 1], clamp);
  return (
    <group>
      <mesh geometry={g.bar} material={m} position={[0, 0.17, 0]} />
      <mesh geometry={g.bar} material={m} position={[0, -0.17, 0]} />
      <mesh geometry={g.slash} material={m} position={[0, 0, 0.06]} rotation={[0, 0, 1.05]} scale={[s, 1, 1]} />
    </group>
  );
};
