/**
 * ATREZO 3D para los mundos de print3d.tsx (procedural, sin modelos descargados):
 *   LedCase3D   vitrina LED de pared: se imprime, se enciende y se despieza (`explode` 0-1)
 *   Jigsaw3D    puzle con una foto: las piezas vuelan a su sitio (`placed` 0-n) o se caen (`fall`)
 *   Barrier3D   barrera de carretera que baja, con piloto · DetourSign3D  señal naranja de desvío (texto en 3D)
 *   Gift3D      regalo que se abre con luz dentro · Crown3D  corona de oro · Pedestal3D  peana estriada con aro de color
 *   Snow3D      nieve · Confetti3D  confeti
 *   PriceTag3D  etiqueta de precio colgada de su cuerda · Pointer3D  puntero de ratón · Piece3D  una pieza de puzle suelta
 *   RingTimer3D cronómetro: aro de filamento al rojo que se va imprimiendo (encaja con la transición «portal»)
 */
import React, { useMemo } from "react";
import { useLoader } from "@react-three/fiber";
import { Easing, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { clamp } from "./lib";
import { Glow3D, makeMaterial, V3 } from "./models3d";
import { HoloMesh, logoGeo, logoMap, pla, printable, PrintU, Text3D, textGeo } from "./print3d";

const PI = Math.PI;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

/** Logo real en 3D con sus colores (Claude, Gemini…) o en `color` si es monocromo (OpenAI). */
export const BrandLogo3D: React.FC<{ slug: string; size?: number; depth?: number; color?: string; u?: PrintU; holo?: string; t?: number; metal?: number; rough?: number; glow?: number; tint?: string }> = ({
  slug,
  size = 1,
  depth = 0.22,
  color,
  u,
  holo,
  t = 0,
  metal = 0.3,
  rough = 0.26,
  glow = 0,
  tint = slug === "claude" ? "#F3D2C2" : "#ffffff", // compensa el tono que aclaran las luces cálidas
}) => {
  const { geo } = logoGeo(slug, size, depth, Math.min(0.045, size * 0.02));
  const mat = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({ color: color ?? tint, map: color ? null : logoMap(slug), metalness: metal, roughness: rough, clearcoat: u ? 0.25 : 0.8, clearcoatRoughness: 0.15 });
    if (glow) {
      m.emissive = new THREE.Color(color ?? "#ffffff");
      m.emissiveMap = color ? null : logoMap(slug);
      m.emissiveIntensity = glow;
    }
    return u ? printable(m, u) : m;
  }, [slug, color, u, metal, rough, glow, tint]);
  return (
    <>
      <mesh geometry={geo} material={mat} />
      {u && holo ? <HoloMesh geo={geo} u={u} color={holo} t={t} /> : null}
    </>
  );
};

// =====================================================================
// VITRINA LED DE PARED (ejemplo oficial de Claude 3D Builds: «wall-mounted LED display case»)
// =====================================================================
type PartDef = { geo: THREE.BufferGeometry; mat: THREE.Material; p: V3; ex: V3; r?: V3 };
export const LedCase3D: React.FC<{ u: PrintU; explode?: number; led?: number; glass?: number; holo?: string; t?: number; color?: string; ledColor?: string }> = ({ u, explode = 0, led = 0, glass = 0, holo = "#8FE6FF", t = 0, color = "#D97757", ledColor = "#FFD9A8" }) => {
  const W = 2.1;
  const H = 2.9;
  const D = 0.62;
  const T = 0.13;
  const parts = useMemo<PartDef[]>(() => {
    const frame = printable(pla(color), u);
    const back = printable(pla("#2A211D", { roughness: 0.75, clearcoat: 0, specularIntensity: 0.2 }), u);
    const shelf = printable(pla("#D8C3B0", { roughness: 0.5 }), u);
    const steel = printable(makeMaterial("chrome", "#d8dee6"), u);
    const toyA = printable(pla("#3FC7D9"), u);
    const toyB = printable(pla("#FFC857"), u);
    const toyC = printable(pla("#7D8CF0"), u);
    const toyD = printable(pla("#E4572E"), u);
    const rb = (x: number, y: number, z: number, r = 0.035) => new RoundedBoxGeometry(x, y, z, 3, r);
    const y0 = H / 2;
    const s1 = H * 0.345;
    const s2 = H * 0.655;
    const front = 0.16; // las figuras, hacia el frente del estante
    // cohete de juguete (torno)
    const rocket = new THREE.LatheGeometry([[0, 0], [0.13, 0], [0.17, 0.12], [0.18, 0.34], [0.12, 0.54], [0.04, 0.66], [0, 0.68]].map(([a, b]) => new THREE.Vector2(a, b)), 32);
    const pot = new THREE.LatheGeometry([[0, 0], [0.12, 0], [0.17, 0.26], [0.19, 0.27], [0.19, 0.31], [0.14, 0.31], [0.13, 0.27], [0, 0.27]].map(([a, b]) => new THREE.Vector2(a, b)), 32);
    return [
      { geo: rb(W, H, 0.09), mat: back, p: [0, y0, -D / 2], ex: [0, 0, -0.95] },
      { geo: rb(T, H, D), mat: frame, p: [-W / 2 + T / 2, y0, 0], ex: [-0.42, 0, 0] },
      { geo: rb(T, H, D), mat: frame, p: [W / 2 - T / 2, y0, 0], ex: [0.42, 0, 0] },
      { geo: rb(W, T, D), mat: frame, p: [0, T / 2, 0], ex: [0, -0.02, 0] },
      { geo: rb(W, T, D), mat: frame, p: [0, H - T / 2, 0], ex: [0, 0.62, 0] },
      { geo: rb(W - T * 2, 0.06, D - 0.14, 0.02), mat: shelf, p: [0, s1, -0.02], ex: [0, 0.12, 0.3] },
      { geo: rb(W - T * 2, 0.06, D - 0.14, 0.02), mat: shelf, p: [0, s2, -0.02], ex: [0, 0.3, 0.3] },
      // figuras de ejemplo
      { geo: rocket, mat: toyD, p: [-0.42, s2 + 0.03, front - 0.1], ex: [-0.06, 0.42, 0.42] },
      { geo: new THREE.IcosahedronGeometry(0.23, 0), mat: toyA, p: [0.38, s2 + 0.25, front - 0.1], ex: [0.06, 0.42, 0.42] },
      { geo: new THREE.TorusKnotGeometry(0.17, 0.062, 90, 12), mat: toyB, p: [-0.4, s1 + 0.29, front - 0.1], ex: [-0.06, 0.24, 0.42] },
      { geo: rb(0.36, 0.36, 0.36, 0.06), mat: toyC, p: [0.38, s1 + 0.21, front - 0.1], ex: [0.06, 0.24, 0.42], r: [0, 0.6, 0] },
      { geo: pot, mat: toyA, p: [-0.4, T + 0.0, front - 0.1], ex: [-0.06, 0.05, 0.42] },
      { geo: new THREE.SphereGeometry(0.2, 32, 24), mat: toyD, p: [0.38, T + 0.2, front - 0.1], ex: [0.06, 0.05, 0.42] },
      // tornillos de la pared
      ...([[-1, 1], [1, 1], [-1, -1], [1, -1]] as const).map(([a, b]) => ({ geo: new THREE.CylinderGeometry(0.045, 0.045, 0.3, 20), mat: steel, p: [a * (W / 2 - 0.3), y0 + b * (H / 2 - 0.36), -D / 2 - 0.05] as V3, ex: [0, 0, -1.75] as V3, r: [PI / 2, 0, 0] as V3 })),
    ];
  }, [color, u]);
  const glassGeo = useMemo(() => new RoundedBoxGeometry(W - 0.08, H - 0.08, 0.04, 2, 0.015), []);
  const glassMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#dff4ff", metalness: 0, roughness: 0.35, transparent: true, opacity: 0.07, specularIntensity: 0.25, envMapIntensity: 0.5, depthWrite: false }), []);
  const strips = [
    { y: H - T - 0.03, ey: 0.62 },
    { y: H * 0.655 - 0.055, ey: 0.3 },
    { y: H * 0.345 - 0.055, ey: 0.12 },
  ];
  return (
    <group>
      {parts.map((p, i) => {
        const pos: V3 = [p.p[0] + p.ex[0] * explode, p.p[1] + p.ex[1] * explode, p.p[2] + p.ex[2] * explode];
        return (
          <React.Fragment key={i}>
            <mesh geometry={p.geo} material={p.mat} position={pos} rotation={p.r} />
            {holo ? <HoloMesh geo={p.geo} u={u} color={holo} t={t} position={pos} rotation={p.r} opacity={i < 7 ? 0.9 : 0.7} /> : null}
          </React.Fragment>
        );
      })}
      {led > 0
        ? strips.map((s, i) => (
            <group key={i} position={[0, s.y + s.ey * explode, 0.2 + 0.3 * explode]}>
              <mesh>
                <boxGeometry args={[W - T * 2 - 0.12, 0.03, 0.05]} />
                <meshBasicMaterial color={new THREE.Color(ledColor).multiplyScalar(0.4 + 1.1 * led)} toneMapped={false} />
              </mesh>
              {[-0.5, 0.5].map((x) => (
                <pointLight key={x} position={[x, -0.16, 0.42]} color={ledColor} intensity={0.62 * led} distance={2.6} decay={2} />
              ))}
            </group>
          ))
        : null}
      {glass > 0 ? <mesh geometry={glassGeo} material={glassMat} position={[0, H / 2, D / 2 + 0.03 + 1.05 * explode]} scale={glass} renderOrder={6} /> : null}
    </group>
  );
};

// =====================================================================
// PUZLE CON FOTO
// =====================================================================
/** Contorno de una pieza (celda de 1×1 centrada) con pestañas: 0 = borde liso, 1 = saliente, -1 = entrante (arriba, derecha, abajo, izquierda). */
const pieceShape = (tabs: [number, number, number, number]) => {
  const s = new THREE.Shape();
  const side = (ax: number, ay: number, bx: number, by: number, t: number) => {
    if (!t) {
      s.lineTo(bx, by);
      return;
    }
    // normal hacia fuera (recorrido horario visto desde +z → fuera a la izquierda del avance)
    const dx = bx - ax;
    const dy = by - ay;
    const nx = -dy * t;
    const ny = dx * t;
    const P = (u: number, v: number): [number, number] => [ax + dx * u + nx * v, ay + dy * u + ny * v];
    const c = (a: [number, number], b: [number, number], e: [number, number]) => s.bezierCurveTo(...P(...a), ...P(...b), ...P(...e));
    c([0.2, 0.0], [0.4, 0.05], [0.385, 0.05]);
    c([0.36, 0.1], [0.27, 0.13], [0.3, 0.2]);
    c([0.34, 0.285], [0.66, 0.285], [0.7, 0.2]);
    c([0.73, 0.13], [0.64, 0.1], [0.615, 0.05]);
    c([0.6, 0.05], [0.8, 0.0], [1, 0]);
  };
  s.moveTo(-0.5, 0.5);
  side(-0.5, 0.5, 0.5, 0.5, tabs[0]);
  side(0.5, 0.5, 0.5, -0.5, tabs[1]);
  side(0.5, -0.5, -0.5, -0.5, tabs[2]);
  side(-0.5, -0.5, -0.5, 0.5, tabs[3]);
  return s;
};

export type JigsawProps = {
  /** foto (ruta dentro de public/) */
  src: string;
  cols?: number;
  rows?: number;
  /** ancho total del puzle en unidades */
  w?: number;
  /** fotograma en que cada pieza i llega a su sitio */
  land: (i: number) => number;
  /** duración del viaje */
  fly?: number;
  /** fotograma en que se cae todo (o null); también puede ser una función: fotograma de caída de cada pieza */
  fall?: number | null | ((i: number) => number);
  /** 0 = color normal, 1 = gris */
  gray?: number;
  /** recorte de la foto: escala y desplazamiento (0-1) */
  crop?: { y0: number; y1: number };
  seed?: string;
};
/** Orden en que se colocan las piezas (de los bordes al centro, con algo de azar), y su sitio en el tablero. */
export const jigsawPlan = (cols: number, rows: number, w: number, seed = "jg") => {
  const c = w / cols;
  const cells = Array.from({ length: cols * rows }, (_, i) => {
    const x = i % cols;
    const y = Math.floor(i / cols);
    const edge = Math.min(x, cols - 1 - x, y, rows - 1 - y);
    return { x, y, k: edge * 10 + random(`${seed}o${i}`) * 9, px: (x - (cols - 1) / 2) * c, py: ((rows - 1) / 2 - y) * c };
  });
  return { cell: c, order: cells.sort((a, b) => a.k - b.k) };
};
export const Jigsaw3D: React.FC<JigsawProps> = ({ src, cols = 4, rows = 5, w = 2.6, land, fly = 9, fall = null, gray = 0, crop = { y0: 0.18, y1: 0.86 }, seed = "jg" }) => {
  const frame = useCurrentFrame();
  const tex = useLoader(THREE.TextureLoader, staticFile(src));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const { cell, order } = useMemo(() => jigsawPlan(cols, rows, w, seed), [cols, rows, w, seed]);
  const uGray = useMemo(() => ({ value: 0 }), []);
  uGray.value = gray;
  const mats = useMemo(() => {
    const face = new THREE.MeshPhysicalMaterial({ map: tex, metalness: 0, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: 0.25 });
    face.onBeforeCompile = (s) => {
      s.uniforms.uGray = uGray;
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uGray;")
        .replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15)) * 0.55), uGray);");
    };
    face.customProgramCacheKey = () => "jigsaw";
    const side = new THREE.MeshPhysicalMaterial({ color: "#C9A57E", roughness: 0.7, metalness: 0 });
    return [face, side];
  }, [tex, uGray]);
  const pieces = useMemo(() => {
    const hT = (x: number, y: number) => (random(`${seed}h${x}-${y}`) > 0.5 ? 1 : -1); // junta bajo la celda
    const vT = (x: number, y: number) => (random(`${seed}v${x}-${y}`) > 0.5 ? 1 : -1); // junta a su derecha
    return order.map((o) => {
      const tabs: [number, number, number, number] = [
        o.y === 0 ? 0 : -hT(o.x, o.y - 1),
        o.x === cols - 1 ? 0 : vT(o.x, o.y),
        o.y === rows - 1 ? 0 : hT(o.x, o.y),
        o.x === 0 ? 0 : -vT(o.x - 1, o.y),
      ];
      const g = new THREE.ExtrudeGeometry(pieceShape(tabs), { depth: 0.13, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.018, bevelOffset: -0.02, bevelSegments: 2, curveSegments: 8 });
      const pos = g.getAttribute("position");
      const uv = g.getAttribute("uv");
      for (let i = 0; i < pos.count; i++) {
        const u = (o.x + 0.5 + pos.getX(i)) / cols;
        const v = (rows - 1 - o.y + 0.5 + pos.getY(i)) / rows;
        uv.setXY(i, u, mix(1 - crop.y1, 1 - crop.y0, v));
      }
      g.scale(cell, cell, cell);
      return g;
    });
  }, [order, cell, cols, rows, seed, crop.y0, crop.y1]);
  return (
    <group>
      {pieces.map((g, i) => {
        const o = order[i];
        const r = (k: string) => random(`${seed}${k}${i}`);
        const L = land(i);
        const k = interpolate(frame, [L - fly, L], [0, 1], { ...clamp, easing: Easing.bezier(0.5, 0, 0.2, 1) });
        const ang = r("a") * PI * 2;
        const rad = w * (0.72 + 0.42 * r("r"));
        const from: V3 = [Math.cos(ang) * rad * 0.82, Math.sin(ang) * rad * 1.15 - 0.1, 0.25 + 1.3 * r("z")];
        const bob = (1 - k) * Math.sin(frame / 9 + i) * 0.06;
        let p = mix3([from[0], from[1] + bob, from[2]], [o.px, o.py, 0], k);
        p[2] += Math.sin(k * PI) * 0.7;
        const press = Math.sin(interpolate(frame, [L, L + 5], [0, PI], clamp)) * -0.05;
        p[2] += press;
        let rot: V3 = [(1 - k) * (r("b") - 0.5) * 1.1, (1 - k) * (r("c") - 0.5) * 1.1, (1 - k) * (r("d") - 0.5) * 3.2];
        if (fall !== null) {
          const t = Math.max(0, frame - (typeof fall === "function" ? fall(i) : fall) - r("f") * 9);
          p = [p[0] + (r("vx") - 0.5) * 0.045 * t, p[1] + 0.025 * t * (r("vy") - 0.3) - 0.0085 * t * t, p[2] + (0.02 + 0.05 * r("vz")) * t];
          rot = [rot[0] + (r("wx") - 0.5) * 0.16 * t, rot[1] + (r("wy") - 0.5) * 0.16 * t, rot[2] + (r("wz") - 0.5) * 0.2 * t];
        }
        return <mesh key={i} geometry={g} material={mats} position={p} rotation={rot} />;
      })}
    </group>
  );
};

// =====================================================================
// CARRETERA: barrera y señal de desvío
// =====================================================================
const stripeTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const cv = document.createElement("canvas");
    cv.width = 1024;
    cv.height = 64;
    const g = cv.getContext("2d")!;
    g.fillStyle = "#F6F1EA";
    g.fillRect(0, 0, 1024, 64);
    g.fillStyle = "#E0241B";
    for (let x = -64; x < 1088; x += 146) {
      g.beginPath();
      g.moveTo(x, 64);
      g.lineTo(x + 73, 64);
      g.lineTo(x + 103, 0);
      g.lineTo(x + 30, 0);
      g.closePath();
      g.fill();
    }
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
})();
/** Barrera de paso: `down` 0 = levantada, 1 = bajada. El poste está en x = 0 y el brazo cae hacia +x. */
export const Barrier3D: React.FC<{ down: number; len?: number; blink?: boolean }> = ({ down, len = 3.6, blink = false }) => {
  const arm = useMemo(() => new RoundedBoxGeometry(len, 0.2, 0.09, 2, 0.03), [len]);
  const armM = useMemo(() => new THREE.MeshPhysicalMaterial({ map: stripeTex(), roughness: 0.35, clearcoat: 0.8 }), []);
  const box = useMemo(() => new RoundedBoxGeometry(0.44, 1.25, 0.4, 3, 0.06), []);
  const boxM = useMemo(() => makeMaterial("plastic", "#E98A2B"), []);
  const dark = useMemo(() => makeMaterial("dark", "#15110f"), []);
  const lamp = blink ? 1 : 0.12;
  return (
    <group>
      <mesh geometry={box} material={boxM} position={[0, 0.63, 0]} />
      <mesh position={[0, 0.05, 0]} material={dark}>
        <boxGeometry args={[0.6, 0.1, 0.56]} />
      </mesh>
      <group position={[0, 1.02, 0.27]} rotation={[0, 0, (1 - down) * 1.28]}>
        <mesh geometry={arm} material={armM} position={[len / 2 - 0.1, 0, 0]} />
        <mesh rotation={[PI / 2, 0, 0]} material={dark}>
          <cylinderGeometry args={[0.16, 0.16, 0.14, 28]} />
        </mesh>
        {[0.42, 0.72].map((k) => (
          <mesh key={k} position={[len * k, 0, 0.055]} rotation={[PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.03, 20]} />
            <meshBasicMaterial color={new THREE.Color("#FF3B2B").multiplyScalar(0.4 + 1.6 * lamp)} toneMapped={false} />
          </mesh>
        ))}
      </group>
      {/* piloto giratorio */}
      <mesh position={[0, 1.36, 0]}>
        <sphereGeometry args={[0.13, 24, 16, 0, PI * 2, 0, PI / 2]} />
        <meshPhysicalMaterial color="#FF8A1F" emissive="#FF7A10" emissiveIntensity={0.2 + 3 * lamp} roughness={0.15} clearcoat={1} toneMapped={false} />
      </mesh>
      <Glow3D color="#FF7A10" size={2.6 * lamp + 0.01} position={[0, 1.42, 0.1]} opacity={0.85 * lamp} />
      <pointLight position={[0.2, 1.7, 1]} color="#FF7A10" intensity={16 * lamp} distance={9} decay={2} />
    </group>
  );
};

/** Señal naranja de desvío con flecha; el texto va en 3D. */
export const DetourSign3D: React.FC<{ title?: string; sub?: string; w?: number; h?: number }> = ({ title = "DESVÍO", sub, w = 2.5, h = 1.5 }) => {
  const plate = useMemo(() => new RoundedBoxGeometry(w, h, 0.09, 4, 0.09), [w, h]);
  const inner = useMemo(() => new RoundedBoxGeometry(w - 0.1, h - 0.1, 0.1, 4, 0.07), [w, h]);
  const inner2 = useMemo(() => new RoundedBoxGeometry(w - 0.17, h - 0.17, 0.11, 4, 0.06), [w, h]);
  const orange = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#FF8A1F", roughness: 0.3, clearcoat: 0.9, emissive: "#FF6A00", emissiveIntensity: 0.16 }), []);
  const black = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#120c08", roughness: 0.4, clearcoat: 0.5 }), []);
  const steel = useMemo(() => makeMaterial("chrome", "#b9c0c8"), []);
  const arrow = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.85, 0.09);
    s.lineTo(0.42, 0.09);
    s.lineTo(0.42, 0.25);
    s.lineTo(0.85, 0);
    s.lineTo(0.42, -0.25);
    s.lineTo(0.42, -0.09);
    s.lineTo(-0.85, -0.09);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2 });
  }, []);
  return (
    <group>
      {[-w * 0.3, w * 0.3].map((x) => (
        <mesh key={x} position={[x, -h / 2 - 0.62, -0.08]} material={steel}>
          <cylinderGeometry args={[0.045, 0.045, 1.9, 16]} />
        </mesh>
      ))}
      <mesh geometry={plate} material={orange} />
      <mesh geometry={inner} material={black} />
      <mesh geometry={inner2} material={orange} position={[0, 0, 0.002]} />
      <group position={[0, sub ? h * 0.2 : h * 0.13, 0.085]}>
        <Text3D text={title} material={black} size={h * 0.3} depth={0.05} bevel={0.012} mode="none" />
      </group>
      {sub ? (
        <group position={[0, -h * 0.13, 0.085]}>
          <Text3D text={sub} material={black} size={h * 0.17} depth={0.05} bevel={0.01} mode="none" />
        </group>
      ) : null}
      <mesh geometry={arrow} material={black} position={[0, -h * (sub ? 0.35 : 0.22), 0.055]} scale={sub ? [0.8, 0.46, 1] : 1} />
    </group>
  );
};

// =====================================================================
// REGALO, CORONA, PEANA
// =====================================================================
/** Regalo: `open` 0-1 levanta la tapa; dentro hay luz. Lado de la caja = 1.7. */
export const Gift3D: React.FC<{ open: number; color?: string; ribbon?: string; light?: string; glow?: number }> = ({ open, color = "#D97757", ribbon = "#FFE9CF", light = "#FFD48A", glow = 1 }) => {
  const S = 1.7;
  const box = useMemo(() => new RoundedBoxGeometry(S, 1.25, S, 3, 0.05), []);
  const lid = useMemo(() => new RoundedBoxGeometry(S + 0.14, 0.32, S + 0.14, 3, 0.06), []);
  const boxM = useMemo(() => new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.2 }), [color]);
  const ribM = useMemo(() => new THREE.MeshPhysicalMaterial({ color: ribbon, roughness: 0.28, metalness: 0.35, clearcoat: 1 }), [ribbon]);
  const loop = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([[0, 0, 0], [0.28, 0.3, 0.05], [0.62, 0.34, 0], [0.66, 0.1, -0.05], [0.3, 0.02, 0], [0, 0, 0]].map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, "catmullrom", 0.6);
    const g = new THREE.TubeGeometry(c, 48, 0.075, 10, false);
    g.scale(1, 1, 1.9);
    return g;
  }, []);
  const o = Easing.out(Easing.cubic)(Math.min(1, open));
  return (
    <group>
      <mesh geometry={box} material={boxM} position={[0, 0.625, 0]} />
      <mesh position={[0, 0.625, 0]} material={ribM}>
        <boxGeometry args={[0.26, 1.256, S + 0.012]} />
      </mesh>
      <mesh position={[0, 0.625, 0]} material={ribM}>
        <boxGeometry args={[S + 0.012, 1.256, 0.26]} />
      </mesh>
      {/* luz que sale de la caja */}
      {o > 0 ? (
        <>
          <mesh position={[0, 1.27, 0]} rotation={[-PI / 2, 0, 0]}>
            <planeGeometry args={[S - 0.16, S - 0.16]} />
            <meshBasicMaterial color={new THREE.Color(light).multiplyScalar(1.6 * glow)} transparent opacity={o} toneMapped={false} />
          </mesh>
          <mesh position={[0, 2.5, 0]} renderOrder={5}>
            <cylinderGeometry args={[2.0, 0.78, 2.6, 48, 1, true]} />
            <shaderMaterial
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
              uniforms={{ uC: { value: new THREE.Color(light) }, uA: { value: 0.34 * o * glow } }}
              vertexShader="varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }"
              fragmentShader="varying vec2 vU; uniform vec3 uC; uniform float uA; void main(){ float k = pow(1.0 - vU.y, 1.7) * (0.75 + 0.25 * sin(vU.x * 60.0)); gl_FragColor = vec4(uC * k * uA, k * uA); }"
            />
          </mesh>
          <Glow3D color={light} size={3.6 * o + 0.01} position={[0, 1.7, 0]} opacity={0.6 * o * glow} />
          <pointLight position={[0, 1.9, 0.4]} color={light} intensity={26 * o * glow} distance={7} decay={2} />
        </>
      ) : null}
      <group position={[1.15 * o, 1.36 + 1.05 * Math.sin(Math.min(1, o) * PI * 0.62) - 0.55 * o, -0.75 * o]} rotation={[-0.5 * o, 0.5 * o, -1.15 * o]}>
        <mesh geometry={lid} material={boxM} />
        <mesh material={ribM}>
          <boxGeometry args={[0.26, 0.332, S + 0.16]} />
        </mesh>
        <mesh material={ribM}>
          <boxGeometry args={[S + 0.16, 0.332, 0.26]} />
        </mesh>
        {[0, PI, PI / 2, -PI / 2].map((r, i) => (
          <mesh key={r} geometry={loop} material={ribM} position={[0, 0.17, 0]} rotation={[0, r, 0]} scale={i < 2 ? 1 : 0.72} />
        ))}
        <mesh position={[0, 0.24, 0]} material={ribM}>
          <sphereGeometry args={[0.14, 24, 16]} />
        </mesh>
      </group>
    </group>
  );
};

/** Corona de oro con piedras. Radio ≈ 0.62. */
export const Crown3D: React.FC<{ gems?: string[]; glow?: number }> = ({ gems = ["#D97757", "#3FC7D9"], glow = 0 }) => {
  const N = 5;
  const geo = useMemo(() => {
    const seg = 160;
    const R = 0.6;
    const T = 0.05;
    const top = (a: number) => {
      const k = Math.abs((((a / (PI * 2)) * N) % 1) * 2 - 1); // 0 en el valle, 1 en la punta
      return 0.26 + 0.56 * Math.pow(k, 1.35);
    };
    const pos: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * PI * 2;
      const h = top(a);
      const flare = 1 + 0.17 * h;
      const c = Math.cos(a);
      const s = Math.sin(a);
      pos.push(c * R, 0, s * R, c * R * flare, h, s * R * flare, c * (R - T) * flare, h, s * (R - T) * flare, c * (R - T), 0, s * (R - T));
    }
    for (let i = 0; i < seg; i++) {
      const a = i * 4;
      const b = a + 4;
      for (let j = 0; j < 4; j++) {
        const j2 = (j + 1) % 4;
        idx.push(a + j, a + j2, b + j, b + j, a + j2, b + j2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    const f = g.toNonIndexed();
    f.computeVertexNormals();
    return f;
  }, []);
  const gold = useMemo(() => {
    const m = makeMaterial("gold");
    m.side = THREE.DoubleSide;
    m.roughness = 0.16;
    m.emissive = new THREE.Color("#FF9A1F");
    return m;
  }, []);
  gold.emissiveIntensity = glow * 0.35;
  return (
    <group>
      <mesh geometry={geo} material={gold} />
      {[0.03, 0.2].map((y, i) => (
        <mesh key={y} position={[0, y, 0]} rotation={[PI / 2, 0, 0]} material={gold}>
          <torusGeometry args={[0.605 + 0.02 * i, i ? 0.02 : 0.045, 12, 90]} />
        </mesh>
      ))}
      {Array.from({ length: N }, (_, i) => {
        const a = ((i + 0) / N) * PI * 2;
        const h = 0.82;
        const r = 0.6 * (1 + 0.17 * h);
        return (
          <group key={i}>
            <mesh position={[Math.cos(a) * r, h + 0.045, Math.sin(a) * r]} material={gold}>
              <sphereGeometry args={[0.07, 20, 14]} />
            </mesh>
            <mesh position={[Math.cos(a) * 0.63, 0.12, Math.sin(a) * 0.63]} scale={[1, 1, 1]}>
              <octahedronGeometry args={[0.075, 1]} />
              <meshPhysicalMaterial color={gems[i % gems.length]} roughness={0.05} metalness={0.1} clearcoat={1} emissive={gems[i % gems.length]} emissiveIntensity={0.5} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** Peana estriada (como impresa en 3D) con aro de luz del color de la marca. */
export const Pedestal3D: React.FC<{ h?: number; r?: number; color?: string; body?: string; on?: number }> = ({ h = 1, r = 0.62, color = "#D97757", body = "#E9DCCD", on = 1 }) => {
  const [base, shaft, neck, cap] = useMemo(() => {
    const ring = (rad: number, height: number, y: number) => new RoundedCylinder(rad, height).translate(0, y + height / 2, 0);
    const N = 30;
    const s = new THREE.Shape();
    for (let i = 0; i <= N * 10; i++) {
      const a = (i / (N * 10)) * PI * 2;
      const q = r * (0.95 - 0.045 * Math.abs(Math.sin((a * N) / 2)));
      if (i) s.lineTo(Math.cos(a) * q, Math.sin(a) * q);
      else s.moveTo(q, 0);
    }
    const col = new THREE.ExtrudeGeometry(s, { depth: h - 0.24, bevelEnabled: false }).rotateX(-PI / 2).translate(0, 0.1, 0);
    return [ring(r * 1.14, 0.1, 0), col, ring(r * 1.0, 0.05, h - 0.145), ring(r * 1.1, 0.1, h - 0.1)];
  }, [h, r]);
  const mat = useMemo(() => pla(body, { roughness: 0.42, envMapIntensity: 0.7 }), [body]);
  const lit = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  lit.color.set(color).multiplyScalar(0.4 + 1.3 * on);
  return (
    <group>
      <mesh geometry={base} material={mat} />
      <mesh geometry={shaft} material={mat} />
      <mesh geometry={neck} material={lit} />
      <mesh geometry={cap} material={mat} />
      <mesh position={[0, h + 0.004, 0]} rotation={[-PI / 2, 0, 0]}>
        <ringGeometry args={[r * 0.84, r * 0.93, 72]} />
        <meshBasicMaterial color={new THREE.Color(color).multiplyScalar(0.4 + 1.1 * on)} toneMapped={false} />
      </mesh>
      <pointLight position={[0, h + 0.4, r + 0.8]} color={color} intensity={1.8 * on} distance={3} decay={2} />
    </group>
  );
};
/** Cilindro con el canto suavizado (perfil con aristas vivas: sin el aspecto de «barril» del torno normal). */
class RoundedCylinder extends THREE.ExtrudeGeometry {
  constructor(r: number, h: number) {
    const b = Math.min(0.02, h * 0.3);
    super(new THREE.Shape().absarc(0, 0, r - b, 0, PI * 2, false) as THREE.Shape, { depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 72 });
    this.translate(0, 0, -(h - 2 * b) / 2).rotateX(-PI / 2);
  }
}

/** Pieza de puzle suelta de 1×1 (icono). */
export const Piece3D: React.FC<{ color?: string; tabs?: [number, number, number, number] }> = ({ color = "#3FC7D9", tabs = [1, 1, -1, -1] }) => {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(pieceShape(tabs), { depth: 0.2, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelOffset: -0.03, bevelSegments: 3, curveSegments: 10 });
    g.translate(0, 0, -0.1);
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const mat = useMemo(() => makeMaterial("brand", color), [color]);
  return <mesh geometry={geo} material={mat} />;
};

/** Puntero de ratón blanco con borde oscuro; la punta está en el origen. `press` 0-1 lo hunde. */
export const Pointer3D: React.FC<{ size?: number; press?: number }> = ({ size = 0.7, press = 0 }) => {
  const [inner, outer] = useMemo(() => {
    const pts: [number, number][] = [[0, 0], [0, -1], [0.235, -0.79], [0.385, -1.13], [0.545, -1.06], [0.395, -0.73], [0.71, -0.71]];
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    const a = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.012, bevelSegments: 2 });
    const b = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.06, bevelSegments: 2 });
    b.translate(0, 0, -0.03);
    return [a, b];
  }, []);
  const white = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.25, clearcoat: 1, emissive: "#ffffff", emissiveIntensity: 0.18 }), []);
  const dark = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#15100d", roughness: 0.4, envMapIntensity: 0.4 }), []);
  return (
    <group scale={size * (1 - 0.12 * press)} rotation={[0.12, -0.28, 0]} position={[0, 0, -0.16 * press]}>
      <mesh geometry={outer} material={dark} />
      <mesh geometry={inner} material={white} />
    </group>
  );
};

/** Etiqueta de precio con ojal y cuerda: cuelga de (0, 0) y se balancea (`swing` en radianes). */
export const PriceTag3D: React.FC<{ title: string; sub: string; swing?: number; w?: number; h?: number; color?: string }> = ({ title, sub, swing = 0, w = 2.7, h = 1.15, color = "#FFC929" }) => {
  const DROP = 1.5;
  const fit = (t: string, size: number, depth: number, bevel: number) => Math.min(1, (w - 0.34) / textGeo(t, { size, depth, bevel }).w);
  const plate = useMemo(() => {
    const s = new THREE.Shape();
    const c = 0.3;
    const r = 0.09;
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(c, h / 2);
    s.lineTo(0.17, h / 2 + 0.3);
    s.lineTo(-0.17, h / 2 + 0.3);
    s.lineTo(-c, h / 2);
    s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const hole = new THREE.Path();
    hole.absarc(0, h / 2 + 0.13, 0.075, 0, PI * 2, true);
    s.holes.push(hole);
    return new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 3, curveSegments: 24 });
  }, [w, h]);
  const yellow = useMemo(() => new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15, emissive: color, emissiveIntensity: 0.12 }), [color]);
  const ink = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#140d08", roughness: 0.55, envMapIntensity: 0.25 }), []);
  const steel = useMemo(() => makeMaterial("chrome", "#dfe4ea"), []);
  return (
    <group rotation={[0, 0, swing]}>
      <mesh position={[0, 0.9 - DROP / 2, 0]} material={steel}>
        <cylinderGeometry args={[0.018, 0.018, DROP + 1.8, 10]} />
      </mesh>
      <group position={[0, -DROP - h / 2 - 0.13, 0]}>
        <mesh geometry={plate} material={yellow} />
        <mesh position={[0, h / 2 + 0.13, 0.05]} material={steel}>
          <torusGeometry args={[0.085, 0.02, 10, 40]} />
        </mesh>
        <Text3D text={title} material={ink} size={h * 0.4} depth={0.05} bevel={0.012} mode="none" position={[0, h * 0.17, 0.12]} scale={fit(title, h * 0.4, 0.05, 0.012)} />
        <Text3D text={sub} material={ink} size={h * 0.17} depth={0.04} bevel={0.008} mode="none" position={[0, -h * 0.27, 0.115]} scale={fit(sub, h * 0.17, 0.04, 0.008)} />
      </group>
    </group>
  );
};

/** Cronómetro: aro oscuro sobre el que se imprime un filamento al rojo (`p` 0-1, empieza arriba y gira como el reloj). */
export const RingTimer3D: React.FC<{ p: number; r?: number; color?: string; light?: string; on?: number }> = ({ p, r = 1, color = "#D97757", light = "#FFC7A8", on = 1 }) => {
  const q = Math.max(0.004, Math.min(0.9999, p));
  const base = useMemo(() => new THREE.TorusGeometry(r, r * 0.075, 20, 140), [r]);
  const dark = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#1c1512", roughness: 0.35, metalness: 0.6, clearcoat: 1, envMapIntensity: 0.7 }), []);
  const fil = useMemo(() => new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 1, emissive: color, emissiveIntensity: 0.85 }), [color]);
  const arc = useMemo(() => new THREE.TorusGeometry(r, r * 0.105, 20, Math.max(8, Math.round(150 * q)), q * PI * 2), [r, q]);
  const a = PI / 2 - q * PI * 2;
  const tip: V3 = [Math.cos(a) * r, Math.sin(a) * r, 0.02];
  return (
    <group>
      <mesh geometry={base} material={dark} />
      {Array.from({ length: 60 }, (_, i) => {
        const t = PI / 2 - (i / 60) * PI * 2;
        const big = i % 5 === 0;
        const lit = i / 60 <= q;
        return (
          <mesh key={i} position={[Math.cos(t) * r * 0.83, Math.sin(t) * r * 0.83, 0]} rotation={[0, 0, t]}>
            <boxGeometry args={[big ? r * 0.1 : r * 0.05, big ? r * 0.024 : r * 0.014, 0.02]} />
            <meshBasicMaterial color={lit ? new THREE.Color(light).multiplyScalar(1.2) : "#5a4a42"} toneMapped={false} />
          </mesh>
        );
      })}
      <mesh geometry={arc} material={fil} rotation={[0, PI, PI / 2]} />
      <mesh position={tip}>
        <sphereGeometry args={[r * 0.12, 24, 18]} />
        <meshBasicMaterial color={new THREE.Color("#FFF0DC").multiplyScalar(1.4)} toneMapped={false} />
      </mesh>
      <Glow3D color={color} size={r * 1.5 * on + 0.01} position={[tip[0], tip[1], 0.2]} opacity={0.95 * on} />
    </group>
  );
};

/** Nieve suave (delante y detrás del modelo). */
export const Snow3D: React.FC<{ n?: number; seed?: string; box?: V3; color?: string }> = ({ n = 70, seed = "sn", box = [5, 7, 5], color = "#fff6ea" }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const r = (k: string) => random(`${seed}${k}${i}`);
        const v = 0.018 + 0.02 * r("v");
        const y = box[1] - ((r("y") * box[1] + frame * v) % box[1]);
        return (
          <mesh key={i} position={[(r("x") - 0.5) * box[0] + Math.sin(frame / 24 + i) * 0.12, y, (r("z") - 0.5) * box[2]]} scale={0.012 + 0.018 * r("s")}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshBasicMaterial color={color} transparent opacity={0.85} />
          </mesh>
        );
      })}
    </>
  );
};

/** Confeti que sale disparado hacia arriba desde `at`. */
export const Confetti3D: React.FC<{ at: number; n?: number; origin?: V3; colors?: string[]; seed?: string; power?: number }> = ({ at, n = 60, origin = [0, 1.3, 0], colors = ["#D97757", "#FFD48A", "#FFF3E2", "#3FC7D9"], seed = "cf", power = 1 }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const r = (k: string) => random(`${seed}${k}${i}`);
        const a = r("a") * PI * 2;
        const sp = 0.012 + 0.045 * r("s");
        const drag = (1 - Math.pow(0.955, t)) / 0.045;
        const y = origin[1] + (0.12 + 0.13 * r("u")) * power * drag - 0.0019 * t * t;
        return (
          <mesh key={i} position={[origin[0] + Math.cos(a) * sp * drag, y, origin[2] + Math.sin(a) * sp * drag * 0.8 + 0.2]} rotation={[t * (0.1 + 0.2 * r("p")), t * 0.14, t * (r("q") - 0.5) * 0.4]}>
            <planeGeometry args={[0.07, 0.11]} />
            <meshStandardMaterial color={colors[i % colors.length]} side={THREE.DoubleSide} roughness={0.35} metalness={0.3} />
          </mesh>
        );
      })}
    </>
  );
};
export { textGeo };
