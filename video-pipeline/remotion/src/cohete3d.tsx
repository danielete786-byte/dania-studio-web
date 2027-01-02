/**
 * KIT 3D «COHETES» — lanzamientos de modelos de IA, carreras entre empresas, SpaceX, rankings por altura, listas de espera, costes.
 *   Nave3D       cohete de acero con el logo real en una insignia (`slug`) y la llama a `thrust` 0-1     motores en y = 0, ~2,35 de alto, mira a +z
 *   Insignia3D   medallón con el logo real de una marca                                               centrado, radio 0,29
 *   Humo3D       humo del despegue que se abre por el suelo desde el fotograma `at`                      sobre el suelo, centrado en (x, z)
 *   Columna3D    columna de luz con base y tapa: una barra de gráfico que SIEMPRE nace en cero           base en y = 0, alto `h`
 *   Torre3D      torre de lanzamiento de celosía con brazo y baliza                                      base en y = 0, `h` de alto
 *   Embarque3D   tarjeta de embarque (`plaza` en ámbar, sello `sello` 0-1)                               centrada, 2,2 × 1,06
 *   WebBeta3D    móvil con la página para pedir acceso (recreada): botón con `press`, `ok` 0-1 enviado   centrado, 1,16 × 2,26
 *   Balanza3D    balanza de latón: `tilt` > 0 baja el plato izquierdo; los hijos van dentro de los platos  base en y = 0, ~2,5 de alto, 2,9 de ancho
 *   Nota3D       disco con una nota («61») como pesa de balanza                                          base en y = 0, radio 0,36
 *   Pala3D       paleta de jurado con un logo real                                                       puño en el origen, disco en y ≈ 0,62
 */
import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import LOGOS from "./data/logos.json";
import { puff } from "./humo";
import { Glow3D } from "./models3d";
import { Text3D } from "./print3d";
import { BrandLogo3D } from "./props3d";

const PI = Math.PI;
const once = <T,>(f: () => T) => {
  let v: T | null = null;
  return () => (v ??= f());
};
const cl01 = (x: number) => Math.max(0, Math.min(1, x));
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
const vcMat = once(() => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.46, metalness: 0.35, clearcoat: 0.4, envMapIntensity: 0.7 }));
const canvas = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
const SANS = "Archivo, 'Liberation Sans', Arial, sans-serif";
const HEAD = "Anton, Impact, sans-serif";
/** Dibuja en un lienzo el logo real (trazados de logos.json) a una altura dada. */
const inkLogo = (c: CanvasRenderingContext2D, slug: string, x: number, y: number, h: number, color: string) => {
  const e = (LOGOS as unknown as Record<string, { svg: string; w: number; h: number }>)[slug];
  const k = h / e.h;
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.fillStyle = color;
  for (const m of e.svg.matchAll(/\sd="([^"]+)"/g)) c.fill(new Path2D(m[1]));
  c.restore();
  return e.w * k;
};
/** Cilindro entre dos puntos. */
const bar = (a: [number, number, number], b: [number, number, number], r: number, seg = 8) => {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const d = B.clone().sub(A);
  const g = new THREE.CylinderGeometry(r, r, d.length(), seg);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
  const m = A.add(B).multiplyScalar(0.5);
  return g.translate(m.x, m.y, m.z);
};

// ---------------------------------------------------------------- cohete
export type Marca = { slug: string; hull: string; fin: string; badge: string; logo?: string; flame: string; core: string };
export const MARCAS: Record<string, Marca> = {
  grok: { slug: "grok", hull: "#DDE5F2", fin: "#1D2A47", badge: "#0A0D15", logo: "#FFFFFF", flame: "#3F8CFF", core: "#DCEBFF" },
  chatgpt: { slug: "openai", hull: "#F3F7F5", fin: "#0E8F6E", badge: "#0B7A5E", logo: "#FFFFFF", flame: "#FF9A3D", core: "#FFF0CF" },
  claude: { slug: "claude", hull: "#F6EDE4", fin: "#C9633F", badge: "#FBF3EA", flame: "#FF8A3D", core: "#FFEACF" },
  gemini: { slug: "gemini", hull: "#EEF3FC", fin: "#3B74F2", badge: "#FFFFFF", flame: "#FF9A3D", core: "#FFF0CF" },
};
const R0 = 0.36;
const naveG = once(() => {
  const prof: THREE.Vector2[] = [new THREE.Vector2(0.001, 0.2), new THREE.Vector2(R0 * 0.93, 0.2), new THREE.Vector2(R0, 0.25), new THREE.Vector2(R0, 1.48)];
  for (let i = 1; i <= 18; i++) {
    const t = i / 18;
    prof.push(new THREE.Vector2(Math.max(0.001, R0 * Math.pow(1 - t * t, 0.82)), 1.48 + 0.87 * t));
  }
  const fin = new THREE.Shape();
  fin.moveTo(0, 0.78);
  fin.quadraticCurveTo(0.1, 0.5, 0.33, 0.3);
  fin.lineTo(0.35, 0.02);
  fin.lineTo(0.27, 0.02);
  fin.lineTo(0, 0.2);
  fin.closePath();
  const flap = new THREE.Shape();
  flap.moveTo(0, 0.36);
  flap.quadraticCurveTo(0.14, 0.24, 0.19, 0.1);
  flap.lineTo(0.17, 0.02);
  flap.lineTo(0, 0);
  flap.closePath();
  const ex = (s: THREE.Shape, d: number) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.016, bevelSegments: 2, curveSegments: 10 }).translate(0, 0, -d / 2);
  const noz = [0, 1, 2].map((i) => {
    const a = (i * 2 * PI) / 3 + PI / 2;
    return new THREE.CylinderGeometry(0.06, 0.1, 0.2, 20, 1, true).translate(Math.cos(a) * 0.15, 0.1, Math.sin(a) * 0.15);
  });
  return {
    hull: new THREE.LatheGeometry(prof, 72),
    fin: ex(fin, 0.05),
    flap: ex(flap, 0.035),
    noz: fuse(noz.map((g) => paint(g, "#39425A"))),
    ring: fuse([0.3, 0.64, 1.46].map((y) => paint(new THREE.TorusGeometry(R0 + 0.003, 0.011, 8, 72).rotateX(PI / 2).translate(0, y, 0), "#8E9BB4"))),
    badge: new THREE.CylinderGeometry(0.29, 0.29, 0.05, 64).rotateX(PI / 2),
    rim: new THREE.TorusGeometry(0.29, 0.022, 14, 72),
    win: new THREE.SphereGeometry(0.082, 28, 20),
    port: new THREE.TorusGeometry(0.088, 0.019, 14, 48),
    cone: new THREE.ConeGeometry(1, 1, 30, 1, true).rotateX(PI).translate(0, -0.5, 0),
  };
});
const fadeTex = once(() =>
  canvas(4, 128, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, "#000");
    g.addColorStop(0.55, "#8a8a8a");
    g.addColorStop(1, "#fff");
    c.fillStyle = g;
    c.fillRect(0, 0, 4, 128);
  }),
);
const Flame: React.FC<{ r: number; l: number; color: string; o: number }> = ({ r, l, color, o }) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({ alphaMap: fadeTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }), []);
  m.color.set(color);
  m.opacity = o;
  return <mesh geometry={naveG().cone} material={m} scale={[r, l, r]} renderOrder={6} />;
};
export const Nave3D: React.FC<{ marca: keyof typeof MARCAS; thrust?: number; seed?: string; glow?: number; windows?: boolean }> = ({ marca, thrust = 0, seed = "nv", glow = 0.3, windows = true }) => {
  const f = useCurrentFrame();
  const g = naveG();
  const M = MARCAS[marca];
  const hull = usePhys(M.hull, { metalness: marca === "grok" ? 0.72 : 0.25, roughness: 0.27, clearcoat: 1, clearcoatRoughness: 0.14, envMapIntensity: 0.95 });
  const fin = usePhys(M.fin, { metalness: 0, roughness: 0.85, clearcoat: 0, specularIntensity: 0.25, envMapIntensity: 0.35 });
  const badge = usePhys(M.badge, { roughness: 0.75, clearcoat: 0.15, specularIntensity: 0.3, envMapIntensity: 0.25 });
  const rim = usePhys("#C5D0E4", { metalness: 0.9, roughness: 0.22 });
  const win = usePhys("#2E7FD6", { roughness: 0.08, clearcoat: 1, envMapIntensity: 1.4, emissive: new THREE.Color("#2A86E8"), emissiveIntensity: 0.55 });
  const fl = 0.86 + 0.28 * random(`${seed}${f}`);
  const L = (0.35 + 1.15 * thrust) * fl;
  return (
    <group>
      <mesh geometry={g.hull} material={hull} />
      <mesh geometry={g.ring} material={vcMat()} />
      <mesh geometry={g.noz} material={vcMat()} />
      {[0, 1, 2, 3].map((i) => (
        <group key={i} rotation={[0, PI / 4 + (i * PI) / 2, 0]}>
          <mesh geometry={g.fin} material={fin} position={[R0 - 0.03, 0.1, 0]} />
        </group>
      ))}
      {[0, 1].map((i) => (
        <group key={i} rotation={[0, i * PI, 0]}>
          <mesh geometry={g.flap} material={fin} position={[R0 - 0.04, 1.5, 0]} />
        </group>
      ))}
      <group position={[0, 1.02, R0 + 0.01]}>
        <mesh geometry={g.badge} material={badge} />
        <mesh geometry={g.rim} material={rim} position={[0, 0, 0.02]} />
        <group position={[0, 0, 0.045]}>
          <BrandLogo3D slug={M.slug} size={0.37} depth={0.03} color={M.logo} metal={0.05} rough={0.45} glow={glow} />
        </group>
      </group>
      {windows ? (
        <group position={[0, 1.6, 0.347]} rotation={[-0.14, 0, 0]}>
          <mesh geometry={g.win} material={win} scale={[1, 1, 0.34]} />
          <mesh geometry={g.port} material={rim} position={[0, 0, 0.012]} />
        </group>
      ) : null}
      {thrust > 0.01 ? (
        <group position={[0, 0.06, 0]}>
          <Flame r={0.3} l={L * 1.15} color={M.flame} o={0.75} />
          <Flame r={0.19} l={L * 0.82} color={M.core} o={0.9} />
          <Flame r={0.1} l={L * 0.55} color="#FFFFFF" o={1} />
          <Glow3D color={M.flame} size={1.1 + 1.5 * thrust * fl} position={[0, -0.28 * L - 0.05, 0.12]} opacity={0.35 + 0.5 * thrust} />
        </group>
      ) : null}
    </group>
  );
};

/** Medallón con el logo real de una marca (para colgarlo de la balanza, un podio o un cartel). */
export const Insignia3D: React.FC<{ marca: keyof typeof MARCAS; glow?: number; size?: number }> = ({ marca, glow = 0.3, size = 1 }) => {
  const g = naveG();
  const M = MARCAS[marca];
  const badge = usePhys(M.badge, { roughness: 0.75, clearcoat: 0.15, specularIntensity: 0.3, envMapIntensity: 0.25 });
  const rim = usePhys("#E8C36A", { metalness: 0.9, roughness: 0.22 });
  return (
    <group scale={size}>
      <mesh geometry={g.badge} material={badge} />
      <mesh geometry={g.rim} material={rim} position={[0, 0, 0.02]} />
      <group position={[0, 0, 0.045]}>
        <BrandLogo3D slug={M.slug} size={0.37} depth={0.03} color={M.logo} metal={0.05} rough={0.45} glow={glow} />
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- humo
const puffTex = once(() =>
  [0, 1, 2, 3].map((v) => {
    const t = new THREE.CanvasTexture(puff(v));
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }),
);
export const Humo3D: React.FC<{ at: number; x?: number; z?: number; n?: number; spread?: number; size?: number; k?: number; color?: string; lit?: string; life?: number; rise?: number; seed?: string }> = ({
  at,
  x = 0,
  z = 0,
  n = 18,
  spread = 1.7,
  size = 1,
  k = 0.95,
  color = "#C3CFE8",
  lit = "#FFC98A",
  life = 70,
  rise = 0.5,
  seed = "hu",
}) => {
  const f = useCurrentFrame() - at;
  const mats = useMemo(() => Array.from({ length: n }, (_, i) => new THREE.SpriteMaterial({ map: puffTex()[i % 4], transparent: true, depthWrite: false, toneMapped: false })), [n]);
  const a = useMemo(() => new THREE.Color(), []);
  const b = useMemo(() => new THREE.Color(), []);
  if (f < 0) return null;
  return (
    <>
      {mats.map((m, i) => {
        const t = f - 9 * random(`${seed}t${i}`);
        if (t <= 0) return null;
        const an = random(`${seed}a${i}`) * PI * 2;
        const q = 1 - Math.exp(-t / 9);
        const d = spread * (0.25 + 0.75 * random(`${seed}d${i}`)) * q;
        const s = 1.3 * size * (0.45 + (0.6 + 0.7 * random(`${seed}s${i}`)) * (1 - Math.exp(-t / 13)));
        a.set(lit);
        b.set(color);
        m.color.copy(a.lerp(b, cl01(t / 12)));
        m.opacity = k * cl01(t / 3) * cl01((life - t) / 26) * (0.55 + 0.45 * random(`${seed}o${i}`));
        m.rotation = (random(`${seed}g${i}`) - 0.5) * 0.9 + t * 0.006 * (i % 2 ? 1 : -1);
        return <sprite key={i} material={m} position={[x + Math.cos(an) * d, s * 0.34 + rise * (1 - Math.exp(-t / 22)) * random(`${seed}r${i}`), z + Math.abs(Math.sin(an)) * d * 0.45]} scale={[s * 1.25, s, 1]} renderOrder={7} />;
      })}
    </>
  );
};

// ---------------------------------------------------------------- columna de luz (barra de gráfico con base cero)
const colTex = once(() =>
  canvas(8, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,0.72)");
    g.addColorStop(1, "rgba(255,255,255,0.5)");
    c.fillStyle = g;
    c.fillRect(0, 0, 8, 256);
  }),
);
const colG = once(() => ({
  tube: new THREE.CylinderGeometry(0.3, 0.3, 1, 44, 1, true).translate(0, 0.5, 0),
  core: new THREE.CylinderGeometry(0.22, 0.22, 1, 36, 1, true).translate(0, 0.5, 0),
  base: new THREE.CylinderGeometry(0.37, 0.42, 0.12, 48).translate(0, 0.06, 0),
  ring: new THREE.TorusGeometry(0.3, 0.02, 12, 64).rotateX(PI / 2),
  lid: new THREE.CircleGeometry(0.3, 44).rotateX(-PI / 2),
}));
export const Columna3D: React.FC<{ h: number; color: string; light?: string; on?: number }> = ({ h, color, light = "#FFFFFF", on = 1 }) => {
  const g = colG();
  const H = Math.max(0.02, h);
  const tube = useMemo(() => new THREE.MeshPhysicalMaterial({ roughness: 0.12, transparent: true, opacity: 0.3, clearcoat: 1, envMapIntensity: 1.3, depthWrite: false, side: THREE.DoubleSide }), []);
  tube.color.set(color);
  const core = useMemo(() => new THREE.MeshBasicMaterial({ map: colTex(), transparent: true, toneMapped: false, depthWrite: false }), []);
  core.color.set(color).multiplyScalar(0.45 + 0.75 * on);
  core.opacity = 0.9;
  const base = usePhys("#1C2946", { metalness: 0.5, roughness: 0.35 });
  const ring = useLit(light, 0.35 + 0.85 * on);
  const lid = useLit(color, 0.5 + 0.8 * on);
  return (
    <group>
      <mesh geometry={g.base} material={base} />
      <mesh geometry={g.core} material={core} scale={[1, H, 1]} renderOrder={3} />
      <mesh geometry={g.tube} material={tube} scale={[1, H, 1]} renderOrder={4} />
      <mesh geometry={g.lid} material={lid} position={[0, H, 0]} renderOrder={4} />
      <mesh geometry={g.ring} material={ring} position={[0, H, 0]} renderOrder={5} />
      <mesh geometry={g.ring} material={ring} position={[0, 0.13, 0]} scale={[1.16, 1, 1.16]} renderOrder={5} />
    </group>
  );
};

// ---------------------------------------------------------------- torre de lanzamiento
const torreG = once(() => {
  const w = 0.2;
  const l: THREE.BufferGeometry[] = [];
  const C: [number, number][] = [[-w, -w], [w, -w], [w, w], [-w, w]];
  const N = 9;
  for (const [x, z] of C) l.push(paint(bar([x, 0, z], [x, 3, z], 0.022), "#5F6F92"));
  for (let i = 0; i < N; i++) {
    const y0 = (i * 3) / N;
    const y1 = ((i + 1) * 3) / N;
    C.forEach((a, j) => {
      const b = C[(j + 1) % 4];
      l.push(paint(bar([a[0], y1, a[1]], [b[0], y1, b[1]], 0.013, 6), "#4B5A7C"));
      l.push(paint(bar([a[0], i % 2 ? y0 : y1, a[1]], [b[0], i % 2 ? y1 : y0, b[1]], 0.011, 6), "#3E4B6A"));
    });
  }
  l.push(paint(box(0.56, 0.08, 0.56, 0.02).translate(0, 3.03, 0), "#6C7CA0"));
  l.push(paint(box(0.62, 0.12, 0.62, 0.03).translate(0, 0.06, 0), "#3A4766"));
  l.push(paint(bar([0, 3.05, 0], [0, 3.42, 0], 0.014), "#8A99BA"));
  return fuse(l);
});
const armG = once(() => fuse([0.06, -0.06].map((z) => paint(bar([0, 0, z], [0.86, 0, z], 0.022), "#7E8DB0")).concat([0.16, 0.34, 0.52, 0.7, 0.86].map((x) => paint(bar([x, 0, -0.06], [x, 0, 0.06], 0.014, 6), "#56658A")), [paint(box(0.05, 0.16, 0.2, 0.015).translate(0.88, 0, 0), "#2F8BFF")])));
export const Torre3D: React.FC<{ h?: number; dir?: 1 | -1; arm?: number; t?: number }> = ({ h = 3, dir = 1, arm = 0, t = 0 }) => {
  const red = useLit("#FF4A3D", Math.sin(t / 4) > 0 ? 1.3 : 0.35);
  const k = h / 3;
  return (
    <group scale={[1, k, 1]}>
      <mesh geometry={torreG()} material={vcMat()} />
      <mesh position={[0, 3.44, 0]} material={red} scale={[1, 1 / k, 1]}>
        <sphereGeometry args={[0.045, 16, 12]} />
      </mesh>
      {[1.35, 2.15].map((y) => (
        <group key={y} position={[0.2 * dir, y, 0.05]} rotation={[0, (dir > 0 ? 0 : PI) - dir * arm * 1.25, 0]} scale={[1, 1 / k, 1]}>
          <mesh geometry={armG()} material={vcMat()} />
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- tarjeta de embarque
const EW = 1540;
const EH = 742;
const passTex = (plaza: string) =>
  canvas(EW, EH, (c) => {
    c.clearRect(0, 0, EW, EH);
    c.fillStyle = "#F5F8FE";
    c.beginPath();
    c.roundRect(0, 0, EW, EH, 54);
    c.fill();
    const g = c.createLinearGradient(0, 0, EW, 0);
    g.addColorStop(0, "#0B1324");
    g.addColorStop(1, "#1F5FE0");
    c.save();
    c.beginPath();
    c.roundRect(0, 0, EW, 186, [54, 54, 0, 0]);
    c.clip();
    c.fillStyle = g;
    c.fillRect(0, 0, EW, 186);
    c.restore();
    const lw = inkLogo(c, "grok", 54, 42, 104, "#FFFFFF");
    const t = (s: string, x: number, y: number, size: number, col: string, font = HEAD, w = 400, al: CanvasTextAlign = "left") => {
      c.font = `${w} ${size}px ${font}`;
      c.fillStyle = col;
      c.textAlign = al;
      c.fillText(s, x, y);
    };
    t("TARJETA DE EMBARQUE", 54 + lw + 34, 130, 96, "#FFFFFF");
    const L = (s: string, x: number, y: number) => t(s, x, y, 42, "#6B7A99", SANS, 800);
    L("VUELO", 60, 272);
    t("GROK 5 BETA", 56, 392, 124, "#0B1324");
    L("PASAJERO", 764, 272);
    t("TÚ", 760, 392, 124, "#0B1324");
    L("PLAZA", 60, 496);
    c.fillStyle = "#FFB020";
    c.beginPath();
    c.roundRect(52, 520, 940, 166, 26);
    c.fill();
    t(plaza, 522, 660, 132, "#2A1600", HEAD, 400, "center");
    // talón con código de barras
    c.strokeStyle = "#A9B6D0";
    c.lineWidth = 7;
    c.setLineDash([20, 18]);
    c.beginPath();
    c.moveTo(1070, 200);
    c.lineTo(1070, 742);
    c.stroke();
    c.setLineDash([]);
    let x = 1136;
    c.fillStyle = "#0B1324";
    for (let i = 0; x < 1470; i++) {
      const w = [6, 12, 9, 16][Math.floor(random(`bc${i}`) * 4)];
      c.fillRect(x, 256, w, 330);
      x += w + [7, 11, 15][Math.floor(random(`bd${i}`) * 3)];
    }
    t("SIN FECHA", 1306, 672, 74, "#0B1324", HEAD, 400, "center");
    // muescas
    c.globalCompositeOperation = "destination-out";
    for (const y of [186, EH]) {
      c.beginPath();
      c.arc(1070, y, 30, 0, PI * 2);
      c.fill();
    }
    c.globalCompositeOperation = "source-over";
  });
export const Embarque3D: React.FC<{ plaza?: string; sello?: number }> = ({ plaza = "EN ESPERA", sello = 0 }) => {
  const tex = useMemo(() => passTex(plaza), [plaza]);
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ map: tex, transparent: true, alphaTest: 0.4, roughness: 0.5, clearcoat: 0.35, envMapIntensity: 0.45, side: THREE.DoubleSide }), [tex]);
  const back = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#9FB0D2", alphaMap: null, map: tex, transparent: true, alphaTest: 0.4, roughness: 0.6 }), [tex]);
  const ink = usePhys("#D9261E", { roughness: 0.5, emissive: new THREE.Color("#D9261E"), emissiveIntensity: 0.3 });
  return (
    <group>
      {[0.03, 0.02, 0.01].map((z) => (
        <mesh key={z} position={[0, 0, -z]} material={back}>
          <planeGeometry args={[2.2, 1.06]} />
        </mesh>
      ))}
      <mesh material={m}>
        <planeGeometry args={[2.2, 1.06]} />
      </mesh>
      {sello > 0.01 ? (
        <group position={[0.3, 0.02, 0.03]} rotation={[0, 0, 0.16]} scale={sello}>
          <Text3D text="PEDIDA" material={ink} size={0.24} depth={0.03} bevel={0.006} mode="none" />
        </group>
      ) : null}
    </group>
  );
};

// ---------------------------------------------------------------- móvil con la web de acceso (recreada)
const webTex = once(() =>
  canvas(624, 1272, (c) => {
    c.fillStyle = "#07090F";
    c.fillRect(0, 0, 624, 1272);
    const g = c.createRadialGradient(312, 430, 0, 312, 430, 520);
    g.addColorStop(0, "rgba(47,139,255,0.5)");
    g.addColorStop(1, "rgba(47,139,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 624, 1272);
    for (let i = 0; i < 90; i++) {
      c.fillStyle = `rgba(255,255,255,${(0.15 + 0.5 * random(`wo${i}`)).toFixed(2)})`;
      c.beginPath();
      c.arc(random(`wx${i}`) * 624, 170 + random(`wy${i}`) * 720, 1 + 2 * random(`wr${i}`), 0, PI * 2);
      c.fill();
    }
    // barra de direcciones
    c.fillStyle = "#1C2335";
    c.beginPath();
    c.roundRect(28, 92, 568, 78, 39);
    c.fill();
    c.strokeStyle = "#9FC6FF";
    c.lineWidth = 5;
    c.beginPath();
    c.roundRect(58, 122, 24, 20, 4);
    c.moveTo(63, 122);
    c.arc(70, 120, 7, PI, 0);
    c.stroke();
    c.textAlign = "left";
    c.font = `800 39px ${SANS}`;
    c.fillStyle = "#FFFFFF";
    c.fillText("grok.com/grok-5-beta", 100, 145, 480);
    inkLogo(c, "grok", 312 - 104, 290, 200, "#FFFFFF");
    c.textAlign = "center";
    c.font = `400 104px ${HEAD}`;
    c.fillStyle = "#FFFFFF";
    c.fillText("Grok 5 Beta", 312, 660);
    c.fillStyle = "rgba(255,255,255,0.3)";
    for (const [y, w] of [[716, 420], [752, 340]]) {
      c.beginPath();
      c.roundRect(312 - w / 2, y, w, 16, 8);
      c.fill();
    }
    c.font = `700 34px ${SANS}`;
    c.fillStyle = "#B9CCF0";
    c.fillText("Inicia sesión con tu cuenta", 312, 1100);
    c.font = `600 26px ${SANS}`;
    c.fillStyle = "rgba(255,255,255,0.55)";
    c.fillText("Pantalla recreada", 312, 1216);
  }),
);
const phoneG = once(() => ({ body: new RoundedBoxGeometry(1.16, 2.26, 0.16, 7, 0.1), scr: new THREE.PlaneGeometry(1.04, 2.12), isle: box(0.26, 0.06, 0.02, 0.028), btn: new RoundedBoxGeometry(0.84, 0.25, 0.09, 6, 0.045), halo: new THREE.RingGeometry(0.86, 1, 60) }));
/** Centro del botón respecto al centro del móvil (para el dedo y las ondas). */
export const BTN: [number, number, number] = [0, -0.52, 0.14];
export const WebBeta3D: React.FC<{ on?: number; press?: number; ok?: number; t?: number }> = ({ on = 1, press = 0, ok = 0, t = 0 }) => {
  const g = phoneG();
  const b = usePhys("#2B3650", { metalness: 0.7, roughness: 0.24, clearcoat: 0.8 });
  const s = useMemo(() => new THREE.MeshBasicMaterial({ map: webTex(), toneMapped: false }), []);
  s.color.setScalar(0.12 + 0.85 * on);
  const ink = usePhys("#05070C", { roughness: 0.3 });
  const face = usePhys("#F2F6FF", { roughness: 0.35, clearcoat: 1, emissive: new THREE.Color("#FFFFFF"), emissiveIntensity: 0.35 });
  face.color.set("#F2F6FF").lerp(new THREE.Color("#0E9A4C"), ok);
  face.emissive.set("#FFFFFF").lerp(new THREE.Color("#0B7A3C"), ok);
  const txt = usePhys("#0A0D15", { roughness: 0.6, clearcoat: 0 });
  txt.color.set("#0A0D15").lerp(new THREE.Color("#FFFFFF"), ok > 0.5 ? 1 : 0);
  const q = ((t / 24) % 1 + 1) % 1;
  return (
    <group>
      <mesh geometry={g.body} material={b} />
      <mesh geometry={g.scr} material={s} position={[0, 0, 0.083]} />
      <mesh geometry={g.isle} material={ink} position={[0, 0.99, 0.09]} />
      <group position={[BTN[0], BTN[1], BTN[2] - 0.05 * press]} scale={1 + 0.035 * (1 - ok) * Math.sin(t / 4)}>
        <mesh geometry={g.btn} material={face} />
        <Text3D text={ok > 0.5 ? "PEDIDO" : "Request beta"} material={txt} mode="none" size={0.118} depth={0.016} bevel={0.002} position={[0, 0, 0.05]} />
      </group>
      {ok < 0.5 ? (
        <mesh geometry={g.halo} position={[BTN[0], BTN[1], 0.1]} scale={[0.42 + 0.22 * q, 0.14 + 0.13 * q, 1]} renderOrder={5}>
          <meshBasicMaterial color="#9FC6FF" transparent opacity={0.75 * (1 - q)} depthWrite={false} toneMapped={false} />
        </mesh>
      ) : null}
    </group>
  );
};

// ---------------------------------------------------------------- balanza
const BL = 1.02; // medio brazo
const BH = 2.18; // altura del eje
const BD = 1.02; // largo de las cadenas
const balG = once(() => {
  const gold = "#D9A441";
  const dark = "#8A6220";
  const pan = new THREE.LatheGeometry([[0.001, -0.1], [0.2, -0.095], [0.38, -0.055], [0.5, 0.02], [0.53, 0.03], [0.5, 0.045], [0.36, -0.03], [0.2, -0.065], [0.001, -0.07]].map(([x, y]) => new THREE.Vector2(x, y)), 64);
  return {
    base: fuse([
      paint(new THREE.CylinderGeometry(0.62, 0.7, 0.1, 64).translate(0, 0.05, 0), dark),
      paint(new THREE.CylinderGeometry(0.44, 0.58, 0.1, 64).translate(0, 0.15, 0), gold),
      paint(new THREE.LatheGeometry([[0.2, 0.2], [0.09, 0.3], [0.065, 0.6], [0.075, 1.1], [0.055, 1.6], [0.065, 2.0], [0.1, 2.08], [0.001, 2.1]].map(([x, y]) => new THREE.Vector2(x, y)), 36), gold),
      paint(new THREE.TorusGeometry(0.1, 0.03, 14, 44).rotateX(PI / 2).translate(0, 1.1, 0), dark),
    ]),
    hub: fuse([paint(new THREE.SphereGeometry(0.12, 32, 24), gold), paint(new THREE.ConeGeometry(0.06, 0.26, 24).translate(0, 0.22, 0), gold), paint(new THREE.SphereGeometry(0.05, 20, 14).translate(0, 0.37, 0), gold)]),
    beam: fuse([
      paint(box(BL * 2 + 0.1, 0.075, 0.09, 0.03), gold),
      paint(new THREE.TorusGeometry(0.3, 0.022, 12, 48, PI).translate(0, 0.02, 0), dark),
      ...[-1, 1].map((d) => paint(new THREE.SphereGeometry(0.07, 24, 18).translate(d * BL, 0, 0), dark)),
    ]),
    pan: paint(pan, gold),
    chain: fuse([0, 1, 2].map((i) => {
      const a = (i * 2 * PI) / 3 - PI / 2; // una cadena detrás y dos a los lados: el frente queda libre
      return paint(bar([0, 0, 0], [Math.cos(a) * 0.5, -BD + 0.03, Math.sin(a) * 0.5], 0.012, 8), "#B98A36");
    })),
  };
});
const brass = once(() => new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 0.9, roughness: 0.26, clearcoat: 0.6, envMapIntensity: 1.05 }));
/** Punto del fondo de cada plato (d = -1 izquierda, 1 derecha) con la balanza inclinada `tilt` radianes. */
export const panAt = (d: -1 | 1, tilt: number): [number, number, number] => [d * BL * Math.cos(tilt), BH + d * BL * Math.sin(tilt) - BD - 0.065, 0];
export const Balanza3D: React.FC<{ tilt?: number; left?: React.ReactNode; right?: React.ReactNode }> = ({ tilt = 0, left, right }) => {
  const g = balG();
  return (
    <group>
      <mesh geometry={g.base} material={brass()} />
      <group position={[0, BH, 0]}>
        <mesh geometry={g.hub} material={brass()} position={[0, 0, 0.04]} />
        <group rotation={[0, 0, tilt]}>
          <mesh geometry={g.beam} material={brass()} />
        </group>
      </group>
      {([-1, 1] as const).map((d) => {
        const p = panAt(d, tilt);
        return (
          <group key={d} position={[p[0], p[1] + BD + 0.065, 0]}>
            <mesh geometry={g.chain} material={brass()} />
            <mesh geometry={g.pan} material={brass()} position={[0, -BD, 0]} />
            <group position={[0, -BD - 0.065, 0]}>{d < 0 ? left : right}</group>
          </group>
        );
      })}
    </group>
  );
};
/** Pesa de balanza con una nota. */
export const Nota3D: React.FC<{ text: string; color?: string; ink?: string }> = ({ text, color = "#2F6FE0", ink = "#FFFFFF" }) => {
  const g = useMemo(() => ({ b: new THREE.CylinderGeometry(0.3, 0.36, 0.62, 48).translate(0, 0.31, 0), k: new THREE.SphereGeometry(0.1, 28, 20).translate(0, 0.72, 0), n: new THREE.CylinderGeometry(0.05, 0.08, 0.08, 24).translate(0, 0.64, 0) }), []);
  const m = usePhys(color, { metalness: 0.35, roughness: 0.28, clearcoat: 1 });
  const k = usePhys("#D9A441", { metalness: 0.9, roughness: 0.25 });
  const i = usePhys(ink, { roughness: 0.5, emissive: new THREE.Color(ink), emissiveIntensity: 0.35 });
  return (
    <group>
      <mesh geometry={g.b} material={m} />
      <mesh geometry={g.n} material={k} />
      <mesh geometry={g.k} material={k} />
      <Text3D text={text} material={i} mode="none" size={0.36} depth={0.05} bevel={0.008} position={[0, 0.3, 0.345]} />
    </group>
  );
};

// ---------------------------------------------------------------- paleta de jurado
const palaG = once(() => ({
  disc: new THREE.CylinderGeometry(0.42, 0.42, 0.05, 64).rotateX(PI / 2),
  rim: new THREE.TorusGeometry(0.42, 0.03, 14, 72),
  grip: new THREE.CylinderGeometry(0.036, 0.044, 0.42, 20).translate(0, 0.1, 0),
}));
export const Pala3D: React.FC<{ slug: string; color?: string; logo?: string; size?: number; rim?: string }> = ({ slug, color = "#F5F8FE", logo = "#CC0000", size = 0.5, rim = "#AEBCD6" }) => {
  const g = palaG();
  const a = usePhys(color, { roughness: 0.4, clearcoat: 0.8, envMapIntensity: 0.5 });
  const r = usePhys(rim, { metalness: 0.7, roughness: 0.25 });
  const w = usePhys("#8C5A2B", { roughness: 0.6 });
  return (
    <group>
      <mesh geometry={g.grip} material={w} />
      <group position={[0, 0.7, 0]}>
        <mesh geometry={g.disc} material={a} />
        <mesh geometry={g.rim} material={r} />
        <group position={[0, 0, 0.045]}>
          <BrandLogo3D slug={slug} size={size} depth={0.03} color={logo} metal={0.05} rough={0.5} glow={0.25} />
        </group>
      </group>
    </group>
  );
};
