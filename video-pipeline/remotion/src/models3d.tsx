/**
 * MODELOS 3D TEMATIZADOS (Three.js dentro de Remotion con @remotion/three). Pedido del 5 dic 2026: «quiero que cree
 * modelos en 3D tematizados también con imágenes creadas en ultra HD hiperrealistas y que ello también esté en el vídeo».
 *
 * Todo es procedural (no se descarga ningún modelo): geometrías de Three.js con materiales PBR (cromo, oro, plástico,
 * cristal) y un estudio de luz (RoomEnvironment) que da reflejos realistas. Los LOGOS REALES se extruyen en 3D desde
 * src/data/logos.json (los que guarda tools/logos.mjs). El lienzo es transparente: va encima de la foto UHD (<UhdPhoto>,
 * photo.tsx) o del mundo dibujado, y los textos siguen en 2D por encima.
 *
 *   <Stage3D top={300} height={900} accent={BLUE} light={ICE}>   ← lienzo + cámara + luces + reflejos
 *     <Hero3D at={8} spin={0.02}>                                ← entra con muelle, gira y flota
 *       <Logo3D slug="openai" size={3.2} />
 *     </Hero3D>
 *   </Stage3D>
 *
 *   Tema de la noticia             Modelos
 *   IA / software / chips          Logo3D · Chip3D · NeuralCore3D · Server3D (centro de datos)
 *   bolsa / dinero / despidos      Coins3D (pilas de monedas) · Bars3D (gráfico de barras que sube o se hunde)
 *   videojuegos                    Gamepad3D (mando genérico) · Trophy3D (premios)
 *   filtraciones / seguridad       Padlock3D (candado que se abre)
 *   cine / series / tráileres      Clapper3D (claqueta que golpea)
 *   espacio / ciencia              Rocket3D (despega) · Planet3D
 *   cualquiera                     Logo3D (marca real) · PhotoCard3D (foto UHD en una tarjeta de cristal) · Bubble3D
 *
 * Todos aceptan `at` (fotograma en que empiezan su animación) y toman el color de acento que se les pase.
 * Render: WebGL por software (remotion.config.ts → setChromiumOpenGlRenderer("swangle")); un fotograma 3D cuesta más que
 * uno 2D, así que usa el lienzo del tamaño justo y solo en las escenas que lo necesiten. Muestrario: composición «Modelos3D».
 */
import React, { useLayoutEffect, useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useLoader, useThree } from "@react-three/fiber";
import { Easing, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import LOGOS from "./data/logos.json";
import { C, clamp } from "./lib";

export type V3 = [number, number, number];
type LogoEntry = { svg: string; w: number; h: number; mono: boolean; hex?: string; source: string };
const LOGO_DB = LOGOS as unknown as Record<string, LogoEntry>;
const PI = Math.PI;

// =====================================================================
// ESCENARIO: lienzo transparente, cámara, luces de estudio y reflejos
// =====================================================================
const Env: React.FC<{ intensity: number; exposure: number }> = ({ intensity, exposure }) => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    gl.toneMappingExposure = exposure;
    const pm = new THREE.PMREMGenerator(gl);
    const tex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = tex;
    scene.environmentIntensity = intensity;
    return () => {
      scene.environment = null;
      tex.dispose();
      pm.dispose();
    };
  }, [gl, scene, intensity, exposure]);
  return null;
};

const Aim: React.FC<{ target: V3 }> = ({ target }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    camera.lookAt(target[0], target[1], target[2]);
    camera.updateMatrixWorld();
  }, [camera, target]);
  return null;
};

export type Stage3DProps = {
  width?: number;
  height?: number;
  left?: number;
  top?: number;
  /** campo de visión vertical en grados */
  fov?: number;
  camera?: V3;
  /** punto al que mira la cámara (por defecto, al frente: [cam.x, cam.y, 0]) */
  lookAt?: V3;
  /** luz de color principal (izquierda) y de contorno (derecha/atrás) */
  accent?: string;
  light?: string;
  env?: number;
  exposure?: number;
  /** funde los bordes del lienzo (% del lado) para que un halo nunca deje un borde recto; 0 = sin fundido */
  fade?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
};

/** Lienzo 3D transparente con luces de estudio. Coloca dentro modelos (envueltos en <Hero3D> para animarlos). */
export const Stage3D: React.FC<Stage3DProps> = ({
  width = 1080,
  height = 1080,
  left = 0,
  top = 0,
  fov = 30,
  camera = [0, 0, 10],
  lookAt,
  accent = C.nv,
  light = C.nvLight,
  env = 1,
  exposure = 1,
  fade = 8,
  style,
  children,
}) => {
  const mask = fade
    ? `linear-gradient(to right, transparent, #000 ${fade}%, #000 ${100 - fade}%, transparent), linear-gradient(to bottom, transparent, #000 ${fade}%, #000 ${100 - fade}%, transparent)`
    : undefined;
  return (
  <div style={{ position: "absolute", left, top, width, height, pointerEvents: "none", maskImage: mask, WebkitMaskImage: mask, maskComposite: "intersect", WebkitMaskComposite: "source-in", ...style }}>
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ fov, position: camera, near: 0.1, far: 300 }}
      gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
      style={{ background: "transparent" }}
    >
      <Env intensity={env} exposure={exposure} />
      <Aim target={lookAt ?? [camera[0], camera[1], 0]} />
      <hemisphereLight args={["#e6eeff", "#0a0c18", 0.6]} />
      <directionalLight position={[3, 6, 7]} intensity={2.2} />
      <pointLight position={[-6, 2.5, 5]} color={accent} intensity={140} distance={50} decay={2} />
      <pointLight position={[6, -1.5, -4]} color={light} intensity={170} distance={50} decay={2} />
      <pointLight position={[0, 7, -2]} color="#ffffff" intensity={60} distance={40} decay={2} />
      {children}
    </ThreeCanvas>
  </div>
  );
};

/** Posición en píxeles del lienzo de un punto 3D (cámara mirando de frente, sin lookAt): para colocar etiquetas 2D. */
export const project3D = (p: V3, o: { width?: number; height?: number; fov?: number; camera?: V3 } = {}) => {
  const { width = 1080, height = 1080, fov = 30, camera = [0, 0, 10] } = o;
  const f = 1 / Math.tan((fov * PI) / 360);
  const dz = camera[2] - p[2];
  const nx = ((p[0] - camera[0]) * f) / (dz * (width / height));
  const ny = ((p[1] - camera[1]) * f) / dz;
  return { x: ((nx + 1) * width) / 2, y: ((1 - ny) * height) / 2 };
};

/** Entrada con muelle (escala + medio giro), giro continuo y flotación suave. */
export const Hero3D: React.FC<{
  at?: number;
  spin?: number;
  float?: number;
  tilt?: number;
  turn?: number;
  scale?: number;
  position?: V3;
  rotation?: V3;
  /** vaivén en radianes (el logo se ve en 3D sin quedarse nunca de canto; mejor que `spin` para logos) */
  sway?: number;
  /** fotogramas en los que da una vuelta completa con muelle (golpes de la voz) */
  flips?: number[];
  children: React.ReactNode;
}> = ({ at = 0, spin = 0.012, float = 0.1, tilt = 0, turn = -2.2, scale = 1, position = [0, 0, 0], rotation = [0, 0, 0], sway = 0, flips = [], children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - at;
  const s = spring({ frame: t, fps, config: { damping: 11, mass: 0.7, stiffness: 120 } });
  const bob = Math.sin(t / 15) * float * interpolate(t, [0, 20], [0, 1], clamp);
  const sw = sway * Math.sin(t / 22) * interpolate(t, [0, 24], [0, 1], clamp);
  const flip = flips.reduce((a, f) => a + 2 * PI * spring({ frame: frame - f, fps, config: { damping: 15, stiffness: 110 } }), 0);
  return (
    <group
      position={[position[0], position[1] + bob, position[2]]}
      rotation={[rotation[0] + tilt, rotation[1] + (1 - s) * turn + Math.max(0, t) * spin + sw + flip, rotation[2]]}
      scale={Math.max(0.0001, s) * scale}
    >
      {children}
    </group>
  );
};

// =====================================================================
// MATERIALES
// =====================================================================
export type MatKind = "chrome" | "gold" | "brand" | "plastic" | "dark" | "glass" | "neon";
const isDarkHex = (hex: string) => {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 60;
};
export const makeMaterial = (kind: MatKind, color = "#ffffff"): THREE.MeshPhysicalMaterial => {
  switch (kind) {
    case "chrome":
      return new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.3 });
    case "gold":
      return new THREE.MeshPhysicalMaterial({ color: color === "#ffffff" ? "#FFC94A" : color, metalness: 1, roughness: 0.2, clearcoat: 0.6, envMapIntensity: 1.3 });
    case "brand":
      return new THREE.MeshPhysicalMaterial({ color, metalness: 0.35, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 });
    case "plastic":
      return new THREE.MeshPhysicalMaterial({ color, metalness: 0, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.2 });
    case "dark":
      return new THREE.MeshPhysicalMaterial({ color: color === "#ffffff" ? "#10131c" : color, metalness: 0.7, roughness: 0.35, clearcoat: 0.5 });
    case "glass":
      return new THREE.MeshPhysicalMaterial({ color, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.28, clearcoat: 1, envMapIntensity: 2, depthWrite: false });
    case "neon":
      return new THREE.MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: 2.2, toneMapped: false });
  }
};
const useMat = (kind: MatKind, color?: string) => useMemo(() => makeMaterial(kind, color), [kind, color]);

/** Halo de luz (sprite aditivo con degradado radial) detrás o debajo de un modelo. */
const glowTexture = (() => {
  let tex: THREE.CanvasTexture | null = null;
  return () => {
    if (tex) return tex;
    const cv = document.createElement("canvas");
    cv.width = cv.height = 256;
    const g = cv.getContext("2d")!;
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.25, "rgba(255,255,255,0.45)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
})();
/** Máscara radial (blanco en el centro → negro en el borde) para que un suelo se funda con el fondo, sin horizonte duro. */
const fadeTexture = (() => {
  let tex: THREE.CanvasTexture | null = null;
  return () => {
    if (tex) return tex;
    const cv = document.createElement("canvas");
    cv.width = cv.height = 256;
    const g = cv.getContext("2d")!;
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, "#fff");
    gr.addColorStop(0.45, "#fff");
    gr.addColorStop(1, "#000");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    tex = new THREE.CanvasTexture(cv);
    return tex;
  };
})();
export const Glow3D: React.FC<{ color: string; size?: number; position?: V3; opacity?: number }> = ({ color, size = 4, position = [0, 0, -0.5], opacity = 0.8 }) => {
  const map = glowTexture();
  return (
    <sprite position={position} scale={[size, size, 1]}>
      <spriteMaterial map={map} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </sprite>
  );
};

/** Sombra de contacto suave bajo el modelo (sin mapas de sombras: más rápido en CPU). */
export const Shadow3D: React.FC<{ y?: number; size?: number; opacity?: number }> = ({ y = -1.5, size = 4, opacity = 0.55 }) => {
  const map = glowTexture();
  return (
    <mesh position={[0, y, 0]} rotation={[-PI / 2, 0, 0]}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial map={map} color="#000000" transparent opacity={opacity} depthWrite={false} blending={THREE.NormalBlending} />
    </mesh>
  );
};

// =====================================================================
// LOGO REAL EXTRUIDO
// =====================================================================
const gradStop = (svg: string, id: string) => {
  const m = svg.match(new RegExp(`id="${id}"[\\s\\S]*?</(?:linear|radial)Gradient>`));
  const stops = m ? [...m[0].matchAll(/stop-color="([^"]+)"/g)].map((x) => x[1]) : [];
  return stops[Math.floor(stops.length / 2)] ?? stops[0];
};

type LogoPart = { shapes: THREE.Shape[]; color: string | null };
const logoParts = (e: LogoEntry): LogoPart[] => {
  const data = new SVGLoader().parse(e.svg);
  const parts: LogoPart[] = [];
  for (const p of data.paths) {
    const st = (p.userData?.style ?? {}) as { fill?: string; fillOpacity?: number; opacity?: number };
    if (st.fill === "none" || st.fill === "transparent" || st.fillOpacity === 0 || st.opacity === 0) continue;
    let color: string | null = null;
    if (st.fill && st.fill.startsWith("url(")) {
      const id = st.fill.match(/#([^)'"]+)/)?.[1];
      color = (id && gradStop(e.svg, id)) || null;
    } else if (st.fill && st.fill !== "currentColor") {
      color = `#${p.color.getHexString()}`;
    }
    const shapes = SVGLoader.createShapes(p);
    if (shapes.length) parts.push({ shapes, color });
  }
  return parts;
};

/**
 * Logo REAL de la marca en 3D (extruido con bisel). Los logos monocromo salen en cromo (o en el color de marca si es
 * claro); los de color conservan sus colores. `material` y `color` lo fuerzan. Si el slug no está en logos.json, no pinta
 * nada: ejecuta antes `node src/tools/logos.mjs <slug>`.
 */
export const Logo3D: React.FC<{ slug: string; size?: number; depth?: number; material?: MatKind; color?: string; bevel?: number }> = ({
  slug,
  size = 3,
  depth = 0.32,
  material,
  color,
  bevel = 0.035,
}) => {
  const built = useMemo(() => {
    const e = LOGO_DB[slug];
    if (!e) return null;
    const parts = logoParts(e);
    const k = size / Math.max(e.w, e.h);
    const brandHex = color ?? (e.hex && !isDarkHex(e.hex) ? `#${e.hex}` : undefined);
    const monoKind: MatKind = material ?? (brandHex ? "brand" : "chrome");
    const box = new THREE.Box3();
    const meshes = parts.map((part) => {
      const geo = new THREE.ExtrudeGeometry(part.shapes, {
        depth: depth / k,
        bevelEnabled: true,
        bevelThickness: bevel / k,
        bevelSize: (bevel * 0.6) / k,
        bevelSegments: 4,
        curveSegments: 20,
      });
      geo.computeBoundingBox();
      box.union(geo.boundingBox!);
      const useOwn = !e.mono && !color && !material && part.color;
      const c = useOwn ? (part.color as string) : (brandHex ?? "#ffffff");
      const kind: MatKind = useOwn ? "brand" : monoKind;
      const cap = makeMaterial(kind, c);
      const side = makeMaterial(kind === "chrome" ? "chrome" : kind, kind === "chrome" ? "#9aa6b8" : `#${new THREE.Color(c).multiplyScalar(0.55).getHexString()}`);
      return { geo, mats: [cap, side] };
    });
    const center = box.getCenter(new THREE.Vector3());
    return { meshes, k, center };
  }, [slug, size, depth, material, color, bevel]);
  if (!built) return null;
  // rotación de 180° en X: el eje Y del SVG va hacia abajo; así el logo queda derecho y sin espejo
  return (
    <group rotation={[PI, 0, 0]} scale={built.k}>
      <group position={[-built.center.x, -built.center.y, -built.center.z]}>
        {/* cada capa del SVG un pelo más cerca de la cámara: en los logos de color con piezas superpuestas
            (el triángulo blanco de YouTube sobre el rectángulo rojo) se ve la de arriba, sin parpadeo de caras coplanarias */}
        {built.meshes.map((m, i) => (
          <mesh key={i} geometry={m.geo} material={m.mats} position={[0, 0, (-i * 0.02) / built.k]} />
        ))}
      </group>
    </group>
  );
};

// =====================================================================
// IA / CHIPS
// =====================================================================
/** Procesador de IA: placa, encapsulado metálico, contactos dorados y pistas que se encienden desde `at`. */
/** `logoColor`: logo en su color de marca (por defecto, grabado oscuro); `lidColor`: tapa de color; `children`: adorno sobre la tapa (mira hacia +z). */
export const Chip3D: React.FC<{ at?: number; accent?: string; logo?: string; logoColor?: string; logoSize?: number; lidColor?: string; children?: React.ReactNode }> = ({ at = 0, accent = C.nv, logo, logoColor, logoSize = 1.4, lidColor, children }) => {
  const frame = useCurrentFrame();
  const power = interpolate(frame - at, [0, 18], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const pcb = useMat("dark", "#0a1712");
  const lid = useMat(lidColor ? "brand" : "chrome", lidColor ?? "#cfd6e0");
  const goldM = useMat("gold");
  const board = useMemo(() => new RoundedBoxGeometry(4.4, 0.2, 4.4, 3, 0.08), []);
  const pkg = useMemo(() => new RoundedBoxGeometry(2.7, 0.26, 2.7, 4, 0.1), []);
  const pins = useMemo(() => {
    const out: { p: V3; r: number }[] = [];
    for (let s = 0; s < 4; s++)
      for (let i = 0; i < 12; i++) {
        const u = -1.65 + (i * 3.3) / 11;
        const r = (s * PI) / 2;
        out.push({ p: [Math.cos(r) * 2.0 - Math.sin(r) * u, 0.12, Math.sin(r) * 2.0 + Math.cos(r) * u], r });
      }
    return out;
  }, []);
  const traces = useMemo(() => {
    const out: { p: V3; len: number; r: number; d: number }[] = [];
    for (let s = 0; s < 4; s++)
      for (let i = 0; i < 7; i++) {
        const u = -1.2 + (i * 2.4) / 6;
        const r = (s * PI) / 2;
        const len = 0.55 + random(`tr${s}${i}`) * 0.25;
        const c = 1.45 + len / 2;
        out.push({ p: [Math.cos(r) * c - Math.sin(r) * u, 0.115, Math.sin(r) * c + Math.cos(r) * u], len, r, d: random(`td${s}${i}`) });
      }
    return out;
  }, []);
  return (
    <group>
      <mesh geometry={board} material={pcb} />
      {pins.map((p, i) => (
        <mesh key={i} position={p.p} rotation={[0, -p.r, 0]} material={goldM}>
          <boxGeometry args={[0.32, 0.04, 0.12]} />
        </mesh>
      ))}
      {traces.map((tr, i) => {
        const pulse = 0.35 + 0.65 * Math.max(0, Math.sin((frame - at) / 5 + tr.d * 9));
        return (
          <mesh key={i} position={tr.p} rotation={[0, -tr.r, 0]}>
            <boxGeometry args={[tr.len, 0.02, 0.05]} />
            <meshBasicMaterial color={accent} transparent opacity={power * pulse} toneMapped={false} />
          </mesh>
        );
      })}
      <mesh geometry={pkg} material={lid} position={[0, 0.24, 0]} />
      {logo ? (
        <group position={[0, 0.4, 0]} rotation={[-PI / 2, 0, 0]}>
          <Logo3D slug={logo} size={logoSize} depth={logoColor ? 0.1 : 0.05} bevel={0.01} material={logoColor ? "plastic" : "dark"} color={logoColor ?? "#1a1f2b"} />
        </group>
      ) : null}
      {children ? (
        <group position={[0, 0.4, 0]} rotation={[-PI / 2, 0, 0]}>
          {children}
        </group>
      ) : null}
      <Glow3D color={accent} size={5.5 * power + 0.01} position={[0, -0.3, 0]} opacity={0.5 * power} />
    </group>
  );
};

/** Núcleo de red neuronal: icosaedro de conexiones, nodos que laten y un corazón de luz. */
export const NeuralCore3D: React.FC<{ at?: number; accent?: string; light?: string; radius?: number }> = ({ at = 0, accent = C.nv, light = C.nvLight, radius = 1.7 }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  const { edges, verts } = useMemo(() => {
    const ico = new THREE.IcosahedronGeometry(radius, 2);
    const e = new THREE.EdgesGeometry(ico, 1);
    const pos = ico.getAttribute("position");
    const seen = new Set<string>();
    const v: V3[] = [];
    for (let i = 0; i < pos.count; i++) {
      const key = `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`;
      if (!seen.has(key)) {
        seen.add(key);
        v.push([pos.getX(i), pos.getY(i), pos.getZ(i)]);
      }
    }
    return { edges: e, verts: v };
  }, [radius]);
  const shell = useMat("glass", light);
  const on = interpolate(t, [0, 20], [0, 1], clamp);
  return (
    <group>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={light} transparent opacity={0.55 * on} toneMapped={false} />
      </lineSegments>
      {verts.map((p, i) => {
        const beat = 0.4 + 0.6 * Math.max(0, Math.sin(t / 4 + random(`nv${i}`) * 12));
        return (
          <mesh key={i} position={p} scale={0.05 + 0.04 * beat}>
            <sphereGeometry args={[1, 10, 10]} />
            <meshBasicMaterial color={i % 3 ? light : "#ffffff"} transparent opacity={on} toneMapped={false} />
          </mesh>
        );
      })}
      <mesh scale={radius * 0.36 * (1 + 0.06 * Math.sin(t / 6))}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial color="#ffffff" emissive={accent} emissiveIntensity={2.5 * on} toneMapped={false} />
      </mesh>
      <mesh material={shell} scale={radius * 1.08}>
        <sphereGeometry args={[1, 48, 48]} />
      </mesh>
      <Glow3D color={accent} size={radius * 3} position={[0, 0, -0.2]} opacity={0.7 * on} />
    </group>
  );
};

/** Pasillo de racks de servidores (centro de datos) con LEDs que parpadean. */
export const Server3D: React.FC<{ at?: number; accent?: string; racks?: number }> = ({ at = 0, accent = C.nv, racks = 5 }) => {
  const frame = useCurrentFrame();
  const metal = useMat("dark", "#0d1118");
  // suelo mate (Lambert): un suelo con reflejos de estudio se ve gris claro en ángulo rasante; sus bordes se funden
  const floor = useMemo(() => new THREE.MeshLambertMaterial({ color: "#04060c", alphaMap: fadeTexture(), transparent: true, depthWrite: false }), []);
  const blade = useMat("dark", "#1a2030");
  const k = Math.floor((frame - at) / 3);
  return (
    <group>
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, -1.6, -3]} material={floor}>
        <planeGeometry args={[14, 16]} />
      </mesh>
      {/* reflejo de la luz del fondo a lo largo del pasillo */}
      <mesh rotation={[-PI / 2, 0, 0]} position={[0, -1.59, -racks * 0.9]} scale={[1.7, racks * 2.6, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={glowTexture()} color={accent} transparent opacity={0.45} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      {[-1, 1].map((side) =>
        Array.from({ length: racks }, (_, r) => {
          const x = side * 1.7;
          const z = -r * 1.6;
          const rise = interpolate(frame - at - r * 3, [0, 14], [-4, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
          return (
            <group key={`${side}${r}`} position={[x, rise, z]} rotation={[0, (-side * PI) / 2, 0]}>
              <mesh material={metal}>
                <boxGeometry args={[1.4, 3.2, 0.9]} />
              </mesh>
              {Array.from({ length: 9 }, (_, b) => (
                <group key={b} position={[0, -1.3 + b * 0.32, 0.46]}>
                  <mesh material={blade}>
                    <boxGeometry args={[1.2, 0.24, 0.04]} />
                  </mesh>
                  {[0, 1, 2, 3].map((l) => {
                    const lit = random(`led${side}${r}${b}${l}${k}`) > 0.35;
                    return (
                      <mesh key={l} position={[-0.45 + l * 0.12, 0, 0.03]}>
                        <boxGeometry args={[0.05, 0.05, 0.02]} />
                        <meshBasicMaterial color={l === 3 ? "#3DFF9A" : accent} transparent opacity={lit ? 1 : 0.18} toneMapped={false} />
                      </mesh>
                    );
                  })}
                </group>
              ))}
            </group>
          );
        }),
      )}
      <Glow3D color={accent} size={6} position={[0, 0, -racks * 1.7]} opacity={0.9} />
    </group>
  );
};

// =====================================================================
// BOLSA / DINERO
// =====================================================================
const coinBump = (() => {
  const cache: Record<string, THREE.CanvasTexture> = {};
  return (symbol: string) => {
    if (cache[symbol]) return cache[symbol];
    const cv = document.createElement("canvas");
    cv.width = cv.height = 512;
    const g = cv.getContext("2d")!;
    g.fillStyle = "#7a7a7a";
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "#d8d8d8";
    g.lineWidth = 22;
    g.beginPath();
    g.arc(256, 256, 214, 0, PI * 2);
    g.stroke();
    g.fillStyle = "#e6e6e6";
    g.font = "900 300px Arial, Helvetica, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(symbol, 256, 268);
    cache[symbol] = new THREE.CanvasTexture(cv);
    return cache[symbol];
  };
})();

/**
 * Pilas de monedas de oro que caen una a una desde `at`. `stacks` = monedas por pila; `ghost` = altura objetivo de cada
 * pila (pila fantasma roja: «lo que debería haber»). Las pilas van centradas en X separadas `spacing`.
 */
export const Coins3D: React.FC<{ stacks: number[]; ghost?: number[]; ghostAt?: number; at?: number; stagger?: number; symbol?: string; spacing?: number; ghostColor?: string }> = ({
  stacks,
  ghost,
  ghostAt,
  at = 0,
  stagger = 1.2,
  symbol = "$",
  spacing = 1.5,
  ghostColor = "#FF3B5C",
}) => {
  const frame = useCurrentFrame();
  const bump = coinBump(symbol);
  const face = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#FFC94A", metalness: 1, roughness: 0.22, bumpMap: bump, bumpScale: 3, clearcoat: 0.6 }), [bump]);
  const edge = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#D99A1E", metalness: 1, roughness: 0.3 }), []);
  const geo = useMemo(() => new THREE.CylinderGeometry(0.55, 0.55, 0.15, 48), []);
  const H = 0.16;
  const gOn = interpolate(frame - (ghostAt ?? at + 10), [0, 12], [0, 1], clamp);
  let n = 0;
  return (
    <group>
      {stacks.map((count, j) => {
        const x = (j - (stacks.length - 1) / 2) * spacing;
        const g = ghost?.[j] ?? 0;
        return (
          <group key={j} position={[x, 0, 0]}>
            {Array.from({ length: count }, (_, i) => {
              const start = at + n++ * stagger;
              const p = interpolate(frame - start, [0, 9], [0, 1], { ...clamp, easing: Easing.bezier(0.5, 0, 0.75, 0) });
              const bounce = Math.sin(interpolate(frame - start, [9, 15], [0, PI], clamp)) * 0.08;
              if (frame < start) return null;
              return (
                <mesh
                  key={i}
                  geometry={geo}
                  material={[edge, face, face]}
                  position={[random(`cx${j}${i}`) * 0.06 - 0.03, i * H + (1 - p) * 4 + bounce, random(`cz${j}${i}`) * 0.06 - 0.03]}
                  rotation={[0, random(`cr${j}${i}`) * PI, 0]}
                />
              );
            })}
            {g > count ? (
              <mesh position={[0, ((g - 1) * H) / 2 + (count * H) / 2, 0]}>
                <cylinderGeometry args={[0.57, 0.57, (g - count) * H, 40, 1, true]} />
                <meshBasicMaterial color={ghostColor} transparent opacity={0.22 * gOn} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
              </mesh>
            ) : null}
            {g > count ? (
              <mesh position={[0, (g - 0.5) * H, 0]} rotation={[PI / 2, 0, 0]}>
                <torusGeometry args={[0.58, 0.02, 8, 64]} />
                <meshBasicMaterial color={ghostColor} transparent opacity={gOn} toneMapped={false} />
              </mesh>
            ) : null}
          </group>
        );
      })}
    </group>
  );
};

/**
 * Gráfico de barras 3D. Las barras crecen desde 0 (o desde `from`) hasta `values` (0-1) a partir de `at`.
 * `target` dibuja una línea discontinua (objetivo); `arrow` añade una flecha 3D que sube (verde) o se hunde (roja).
 */
export const Bars3D: React.FC<{
  values: number[];
  from?: number[];
  at?: number;
  stagger?: number;
  color?: string;
  colors?: string[];
  maxH?: number;
  gap?: number;
  barW?: number;
  target?: number;
  targetColor?: string;
  arrow?: "up" | "down";
  /** fotograma en el que empieza a dibujarse la flecha (por defecto, cuando acaba la última barra); sigue a las barras */
  arrowAt?: number;
}> = ({ values, from, at = 0, stagger = 3, color = C.nv, colors, maxH = 3, gap = 1.1, barW = 0.72, target, targetColor = "#FF3B5C", arrow, arrowAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const base = useMemo(() => new RoundedBoxGeometry(values.length * gap + 0.6, 0.14, 1.5, 3, 0.05), [values.length, gap]);
  const baseM = useMat("dark", "#0b0f19");
  // caja unitaria con cantos redondeados (los biseles atrapan los brillos) escalada a la altura de cada barra
  const unit = useMemo(() => new RoundedBoxGeometry(barW, 1, barW, 2, 0.045), [barW]);
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(barW * 1.004, 1, barW * 1.004)), [barW]);
  const cols = (colors ?? []).join(",");
  const mats = useMemo(() => {
    const m: Record<string, THREE.MeshPhysicalMaterial> = {};
    for (const c of [color, ...(colors ?? [])])
      m[c] = new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.55, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.5 });
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [color, cols]);
  const w = (values.length - 1) * gap;
  const heights = values.map((v, i) => {
    const s = spring({ frame: frame - at - i * stagger, fps, config: { damping: 14, mass: 0.8 } });
    const a = (from?.[i] ?? 0) * maxH;
    return Math.max(0.02, a + (v * maxH - a) * s);
  });
  const arrowP = interpolate(frame - (arrowAt ?? at + values.length * stagger), [0, 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const up = arrow === "up";
  const aCol = up ? "#3DFF9A" : "#FF3B5C";
  const y0 = heights[0] + 0.5;
  const y1 = heights[heights.length - 1] + 0.5;
  const ang = Math.atan2(y1 - y0, w);
  const len = Math.hypot(w, y1 - y0) * arrowP;
  return (
    <group>
      <mesh geometry={base} material={baseM} position={[0, -0.07, 0]} />
      {heights.map((h, i) => {
        const x = -w / 2 + i * gap;
        const c = colors?.[i] ?? color;
        return (
          <group key={i} position={[x, 0, 0]}>
            <mesh geometry={unit} material={mats[c]} position={[0, h / 2, 0]} scale={[1, h, 1]} />
            <lineSegments geometry={edges} position={[0, h / 2, 0]} scale={[1, h, 1]}>
              <lineBasicMaterial color="#ffffff" transparent opacity={0.28} toneMapped={false} />
            </lineSegments>
            <mesh position={[0, h + 0.004, 0]} rotation={[-PI / 2, 0, 0]}>
              <planeGeometry args={[barW * 0.86, barW * 0.86]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.3} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
      {target !== undefined
        ? Array.from({ length: 9 }, (_, i) => (
            <mesh key={i} position={[-w / 2 - 0.4 + (i * (w + 0.8)) / 8, target * maxH, 0]}>
              <boxGeometry args={[(w + 0.8) / 16, 0.05, 0.05]} />
              <meshBasicMaterial color={targetColor} toneMapped={false} transparent opacity={interpolate(frame - at, [6, 18], [0, 1], clamp)} />
            </mesh>
          ))
        : null}
      {arrow && arrowP > 0 ? (
        <group position={[-w / 2, y0, 0.6]} rotation={[0, 0, ang]}>
          <mesh position={[len / 2, 0, 0]} rotation={[0, 0, -PI / 2]}>
            <cylinderGeometry args={[0.08, 0.08, len, 16]} />
            <meshBasicMaterial color={aCol} toneMapped={false} />
          </mesh>
          <mesh position={[len, 0, 0]} rotation={[0, 0, -PI / 2]}>
            <coneGeometry args={[0.26, 0.5, 24]} />
            <meshBasicMaterial color={aCol} toneMapped={false} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

// =====================================================================
// VIDEOJUEGOS
// =====================================================================
const padShape = () => {
  // mando genérico (dos asas), en unidades de mundo, centrado
  const s = new THREE.Shape();
  s.moveTo(-1.2, 0.75);
  s.lineTo(1.2, 0.75);
  s.bezierCurveTo(2.1, 0.8, 2.55, 0.3, 2.6, -0.35);
  s.bezierCurveTo(2.7, -1.2, 2.35, -1.75, 1.85, -1.7);
  s.bezierCurveTo(1.4, -1.65, 1.2, -1.0, 0.8, -0.75);
  s.lineTo(-0.8, -0.75);
  s.bezierCurveTo(-1.2, -1.0, -1.4, -1.65, -1.85, -1.7);
  s.bezierCurveTo(-2.35, -1.75, -2.7, -1.2, -2.6, -0.35);
  s.bezierCurveTo(-2.55, 0.3, -2.1, 0.8, -1.2, 0.75);
  return s;
};
/** Mando de consola genérico (sin diseño de ninguna marca): cuerpo brillante, cruceta, sticks y 4 botones que se pulsan. */
export const Gamepad3D: React.FC<{ at?: number; color?: string; accent?: string; press?: number[] }> = ({ at = 0, color = "#F4F6FB", accent = C.nv, press = [] }) => {
  const frame = useCurrentFrame();
  const body = useMemo(() => new THREE.ExtrudeGeometry(padShape(), { depth: 0.55, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.18, bevelSegments: 6, curveSegments: 32 }), []);
  const bodyM = useMat("plastic", color);
  const darkM = useMat("plastic", "#151924");
  const glowOn = interpolate(frame - at, [0, 12], [0, 1], clamp);
  const pressed = (i: number) => press.some((p) => frame >= p + i * 2 && frame < p + i * 2 + 5);
  const face: { p: [number, number]; c: string }[] = [
    { p: [1.75, 0.15], c: accent },
    { p: [2.15, -0.25], c: "#FFFFFF" },
    { p: [1.35, -0.25], c: "#FFFFFF" },
    { p: [1.75, -0.65], c: accent },
  ];
  return (
    <group position={[0, 0.4, -0.3]}>
      <mesh geometry={body} material={bodyM} />
      {/* cruceta */}
      <group position={[-1.75, -0.25, 0.78]}>
        <mesh material={darkM}>
          <boxGeometry args={[0.75, 0.24, 0.14]} />
        </mesh>
        <mesh material={darkM}>
          <boxGeometry args={[0.24, 0.75, 0.14]} />
        </mesh>
      </group>
      {/* botones */}
      {face.map((b, i) => (
        <mesh key={i} position={[b.p[0], b.p[1], pressed(i) ? 0.7 : 0.8]} rotation={[PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.17, 0.17, 0.14, 32]} />
          <meshPhysicalMaterial color={b.c} emissive={b.c} emissiveIntensity={pressed(i) ? 2.5 : 0.35 * glowOn} clearcoat={1} roughness={0.2} toneMapped={!pressed(i)} />
        </mesh>
      ))}
      {/* sticks */}
      {[-0.75, 0.75].map((x, i) => (
        <group key={i} position={[x, -0.95, 0.75]}>
          <mesh rotation={[PI / 2, 0, 0]} material={darkM}>
            <cylinderGeometry args={[0.36, 0.4, 0.12, 32]} />
          </mesh>
          <mesh position={[Math.sin((frame - at) / 10 + i) * 0.05, Math.cos((frame - at) / 12 + i) * 0.05, 0.12]} material={darkM} scale={[1, 1, 0.55]}>
            <sphereGeometry args={[0.3, 32, 16]} />
          </mesh>
        </group>
      ))}
      {/* barra de luz */}
      <mesh position={[0, 0.45, 0.76]}>
        <boxGeometry args={[1.3, 0.08, 0.04]} />
        <meshBasicMaterial color={accent} transparent opacity={glowOn} toneMapped={false} />
      </mesh>
      <Glow3D color={accent} size={5} position={[0, -0.2, -0.8]} opacity={0.5 * glowOn} />
    </group>
  );
};

/** Trofeo de oro (copa con asas sobre peana) para premios y récords. */
export const Trophy3D: React.FC<{ at?: number; accent?: string }> = ({ at = 0, accent = C.nv }) => {
  const frame = useCurrentFrame();
  const cup = useMemo(() => {
    const pts = [
      [0.0, -1.2], [0.75, -1.2], [0.75, -1.05], [0.3, -0.95], [0.16, -0.7], [0.14, -0.2], [0.3, 0.05], [0.75, 0.3], [1.0, 0.75],
      [1.08, 1.3], [1.1, 1.65], [1.02, 1.65], [0.95, 1.2], [0.8, 0.7], [0.5, 0.35], [0.0, 0.3],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 64);
  }, []);
  const goldM = useMat("gold");
  const baseM = useMat("dark", "#141018");
  const sp = interpolate(frame - at, [8, 26], [0, 1], clamp);
  const shine = -1.1 + sp * 2.2;
  return (
    <group position={[0, 0.2, 0]}>
      <mesh geometry={cup} material={goldM} />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.98, 0.95, 0]} rotation={[0, 0, s > 0 ? -PI / 2 : PI / 2]} material={goldM}>
          <torusGeometry args={[0.36, 0.075, 16, 48, PI]} />
        </mesh>
      ))}
      <mesh position={[0, -1.55, 0]} material={baseM}>
        <boxGeometry args={[1.7, 0.6, 1.7]} />
      </mesh>
      <mesh position={[0, -1.55, 0.86]} material={goldM}>
        <boxGeometry args={[1.0, 0.26, 0.02]} />
      </mesh>
      <mesh position={[shine, 0.6, 1.3]} rotation={[0, 0, 0.5]}>
        <planeGeometry args={[0.25, 4]} />
        <meshBasicMaterial color="#fff6d8" transparent opacity={0.35 * Math.sin(sp * PI)} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <Glow3D color={accent} size={4.4} position={[0, 0.5, -1]} opacity={0.6} />
    </group>
  );
};

// =====================================================================
// FILTRACIONES / SEGURIDAD
// =====================================================================
const keyholeShape = () => {
  const s = new THREE.Shape();
  s.absarc(0, 0.12, 0.18, 0, PI * 2, false);
  const t = new THREE.Shape();
  t.moveTo(-0.1, 0.05);
  t.lineTo(0.1, 0.05);
  t.lineTo(0.16, -0.38);
  t.lineTo(-0.16, -0.38);
  t.closePath();
  return [s, t];
};
/** Candado que se abre en `open` (filtración, hackeo, desbloqueo). */
export const Padlock3D: React.FC<{ at?: number; open?: number; color?: string; accent?: string }> = ({ at = 0, open, color = "#FFC94A", accent = C.nv }) => {
  const frame = useCurrentFrame();
  const body = useMemo(() => new RoundedBoxGeometry(2.2, 1.8, 0.8, 4, 0.18), []);
  const hole = useMemo(() => new THREE.ExtrudeGeometry(keyholeShape(), { depth: 0.06, bevelEnabled: false }), []);
  const bodyM = useMat("gold", color);
  const steel = useMat("chrome", "#dfe5ee");
  const holeM = useMat("dark", "#05060a");
  const o = open === undefined ? 0 : interpolate(frame - open, [0, 10], [0, 1], { ...clamp, easing: Easing.bezier(0.34, 1.56, 0.64, 1) });
  return (
    <group position={[0, -0.4, 0]}>
      <group position={[0.65 * o, 1.0 + 0.55 * o, 0]} rotation={[0, -0.9 * o, 0]}>
        <group position={[-0.65 * o, 0, 0]}>
          <mesh material={steel}>
            <torusGeometry args={[0.66, 0.15, 20, 48, PI]} />
          </mesh>
          {[-0.66, 0.66].map((x) => (
            <mesh key={x} position={[x, -0.3, 0]} material={steel}>
              <cylinderGeometry args={[0.15, 0.15, 0.6, 20]} />
            </mesh>
          ))}
        </group>
      </group>
      <mesh geometry={body} material={bodyM} />
      <mesh geometry={hole} material={holeM} position={[0, -0.05, 0.38]} />
      <Glow3D color={accent} size={3.8 + 1.4 * o} position={[0, 0, -0.8]} opacity={0.4 + 0.5 * o} />
    </group>
  );
};

// =====================================================================
// CINE / ESPACIO
// =====================================================================
const stripes = (() => {
  let tex: THREE.CanvasTexture | null = null;
  return () => {
    if (tex) return tex;
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 64;
    const g = cv.getContext("2d")!;
    g.fillStyle = "#111";
    g.fillRect(0, 0, 512, 64);
    g.fillStyle = "#f2f2f2";
    for (let x = -64; x < 576; x += 96) {
      g.beginPath();
      g.moveTo(x, 64);
      g.lineTo(x + 48, 64);
      g.lineTo(x + 96, 0);
      g.lineTo(x + 48, 0);
      g.closePath();
      g.fill();
    }
    tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
})();
/** Claqueta de cine que golpea en `clap`. */
export const Clapper3D: React.FC<{ at?: number; clap?: number; accent?: string }> = ({ at = 0, clap, accent = C.nv }) => {
  const frame = useCurrentFrame();
  const map = stripes();
  const slate = useMat("dark", "#121318");
  const stripeM = useMemo(() => new THREE.MeshPhysicalMaterial({ map, roughness: 0.35, clearcoat: 0.6 }), [map]);
  const c = clap ?? at + 18;
  const ang = interpolate(frame, [at, c - 6, c, c + 4], [-0.55, -0.6, 0, 0.04], clamp);
  return (
    <group>
      <mesh material={slate} position={[0, -0.4, 0]}>
        <boxGeometry args={[3.2, 2.0, 0.18]} />
      </mesh>
      {[0.1, -0.35, -0.8].map((y) => (
        <mesh key={y} position={[0, y, 0.1]}>
          <boxGeometry args={[2.8, 0.03, 0.01]} />
          <meshBasicMaterial color="#e8e8e8" toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[0, 0.72, 0]} material={stripeM}>
        <boxGeometry args={[3.2, 0.36, 0.2]} />
      </mesh>
      <group position={[-1.6, 0.92, 0]} rotation={[0, 0, ang]}>
        <mesh position={[1.6, 0.18, 0]} material={stripeM}>
          <boxGeometry args={[3.2, 0.36, 0.2]} />
        </mesh>
      </group>
      <Glow3D color={accent} size={4.6} position={[0, 0, -0.6]} opacity={frame >= c && frame < c + 8 ? 0.9 : 0.35} />
    </group>
  );
};

/** Cohete que despega en `launch` con llama y estela. */
export const Rocket3D: React.FC<{ at?: number; launch?: number; accent?: string }> = ({ at = 0, launch, accent = C.nv }) => {
  const frame = useCurrentFrame();
  const hull = useMemo(() => {
    const pts = [[0, -1.6], [0.5, -1.6], [0.62, -1.2], [0.66, 0.2], [0.58, 0.9], [0.38, 1.5], [0.15, 1.85], [0, 1.95]].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 48);
  }, []);
  const fin = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0.75, -0.75);
    s.lineTo(0.75, -1.15);
    s.lineTo(0, -0.55);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
  }, []);
  const white = useMat("plastic", "#EEF1F6");
  const accentM = useMat("brand", accent);
  const L = launch ?? at + 20;
  const lift = Math.pow(Math.max(0, frame - L) / 30, 2) * 6;
  const shake = frame >= L - 8 ? (random(`rs${frame}`) - 0.5) * 0.06 : 0;
  const flame = frame >= L - 8 ? 0.9 + random(`rf${frame}`) * 0.35 : 0.2;
  return (
    <group position={[shake, lift, 0]}>
      <mesh geometry={hull} material={white} />
      {[0, 1, 2].map((i) => (
        <group key={i} rotation={[0, (i * 2 * PI) / 3, 0]}>
          <mesh geometry={fin} material={accentM} position={[0.55, -0.55, -0.04]} />
        </group>
      ))}
      <mesh position={[0, 0.65, 0.6]} rotation={[PI / 2, 0, 0]} material={accentM}>
        <torusGeometry args={[0.2, 0.05, 12, 32]} />
      </mesh>
      <mesh position={[0, 0.65, 0.6]}>
        <sphereGeometry args={[0.17, 24, 16]} />
        <meshPhysicalMaterial color="#9fd8ff" emissive="#5fb7ff" emissiveIntensity={0.6} roughness={0.05} clearcoat={1} />
      </mesh>
      <mesh position={[0, -2.1 * flame - 0.4, 0]} rotation={[PI, 0, 0]} scale={[flame, flame * 1.6, flame]}>
        <coneGeometry args={[0.42, 1.6, 24, 1, true]} />
        <meshBasicMaterial color="#FFB547" transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <Glow3D color="#FF8A3D" size={3.5 * flame} position={[0, -2.2, 0.3]} opacity={0.9} />
    </group>
  );
};

/** Planeta con bandas y anillo, girando. */
export const Planet3D: React.FC<{ at?: number; color?: string; ring?: string }> = ({ at = 0, color = "#5C7CFF", ring = "#CFE3FF" }) => {
  const frame = useCurrentFrame();
  const tex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 256;
    const g = cv.getContext("2d")!;
    const base = new THREE.Color(color);
    for (let y = 0; y < 256; y++) {
      const k = 0.65 + 0.35 * Math.sin(y / 9 + Math.sin(y / 23) * 2) + (random(`pl${Math.floor(y / 3)}`) - 0.5) * 0.15;
      const c = base.clone().multiplyScalar(k);
      g.fillStyle = `#${c.getHexString()}`;
      g.fillRect(0, y, 512, 1);
    }
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [color]);
  const ringTex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 256;
    cv.height = 8;
    const g = cv.getContext("2d")!;
    for (let x = 0; x < 256; x++) {
      const a = 0.15 + 0.55 * Math.abs(Math.sin(x / 7)) * (0.6 + random(`rg${x >> 2}`) * 0.4);
      g.fillStyle = `rgba(255,255,255,${a})`;
      g.fillRect(x, 0, 1, 8);
    }
    return new THREE.CanvasTexture(cv);
  }, []);
  const ringGeo = useMemo(() => {
    const gm = new THREE.RingGeometry(2.0, 3.1, 96, 1);
    const pos = gm.getAttribute("position");
    const uv = gm.getAttribute("uv");
    for (let i = 0; i < pos.count; i++) {
      const r = Math.hypot(pos.getX(i), pos.getY(i));
      uv.setXY(i, (r - 2.0) / 1.1, 0.5);
    }
    return gm;
  }, []);
  const t = frame - at;
  return (
    <group rotation={[0.35, 0, 0.25]}>
      <mesh rotation={[0, t * 0.01, 0]}>
        <sphereGeometry args={[1.6, 64, 48]} />
        <meshStandardMaterial map={tex} roughness={0.85} metalness={0} />
      </mesh>
      <mesh geometry={ringGeo} rotation={[-PI / 2 + 0.05, 0, 0]}>
        <meshBasicMaterial map={ringTex} color={ring} transparent side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
      </mesh>
      <Glow3D color={color} size={4.6} position={[0, 0, -0.6]} opacity={0.55} />
    </group>
  );
};

// =====================================================================
// CUALQUIER TEMA: foto UHD en una tarjeta 3D y burbuja
// =====================================================================
/** Tarjeta de cristal 3D con una foto UHD de remotion/public/img/<dir>/<name>.jpg (generada con ./img.sh). */
export const PhotoCard3D: React.FC<{ dir: string; name: string; width?: number; accent?: string }> = ({ dir, name, width = 2.6, accent = C.nv }) => {
  const tex = useLoader(THREE.TextureLoader, staticFile(`img/${dir}/${name}.jpg`));
  useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
  }, [tex]);
  const h = (width * 16) / 9;
  const slab = useMemo(() => new RoundedBoxGeometry(width + 0.12, h + 0.12, 0.08, 4, 0.06), [width, h]);
  const glass = useMat("glass", "#ffffff");
  return (
    <group>
      <mesh geometry={slab} material={glass} />
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[width, h]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, -0.045]} rotation={[0, PI, 0]}>
        <planeGeometry args={[width, h]} />
        <meshBasicMaterial color="#0a0d16" />
      </mesh>
      <Glow3D color={accent} size={width * 1.9} position={[0, 0, -0.4]} opacity={0.5} />
    </group>
  );
};

const BUBBLE_VS = `
varying vec3 vN; varying vec3 vV; varying vec3 vP;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vP = position;
  gl_Position = projectionMatrix * mv;
}`;
const BUBBLE_FS = `
uniform float uTime; uniform vec3 uTint;
varying vec3 vN; varying vec3 vV; varying vec3 vP;
vec3 hue(float h) { return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
void main() {
  vec3 n = normalize(vN); vec3 v = normalize(vV);
  float f = 1.0 - abs(dot(n, v));
  float fr = pow(f, 2.4);
  float swirl = sin(vP.y * 3.1 + uTime * 0.09) * 0.16 + sin(vP.x * 4.3 - uTime * 0.07) * 0.11 + sin((vP.x + vP.z) * 7.0 + uTime * 0.05) * 0.05;
  vec3 film = hue(fract(f * 1.3 + swirl + 0.55));
  vec3 col = mix(uTint, film, 0.8);
  vec3 L1 = normalize(vec3(-0.55, 0.65, 0.55)); vec3 L2 = normalize(vec3(0.6, -0.35, 0.7));
  float s1 = pow(max(dot(reflect(-L1, n), v), 0.0), 90.0);
  float s2 = pow(max(dot(reflect(-L2, n), v), 0.0), 40.0) * 0.45;
  float a = clamp(0.03 + fr * 0.95 + s1 + s2, 0.0, 1.0);
  gl_FragColor = vec4(col * (0.35 + 1.1 * fr) + vec3(s1 + s2), a);
}`;

/** Burbuja de jabón iridiscente (transparente en el centro, colores en el borde) que tiembla; `tension` (0-1) la hace
 *  vibrar más. Para «la burbuja de…». */
export const Bubble3D: React.FC<{ at?: number; radius?: number; tension?: number; accent?: string }> = ({ at = 0, radius = 1.6, tension = 0.3, accent = C.nv }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: BUBBLE_VS,
        fragmentShader: BUBBLE_FS,
        uniforms: { uTime: { value: 0 }, uTint: { value: new THREE.Color(accent) } },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [accent],
  );
  mat.uniforms.uTime.value = t;
  const a = 0.022 + tension * 0.05;
  const sx = 1 + Math.sin(t / 5) * a;
  const sy = 1 + Math.sin(t / 5 + 2.1) * a;
  const sz = 1 + Math.sin(t / 6 + 4.2) * a;
  return (
    <group scale={[radius * sx, radius * sy, radius * sz]} rotation={[0, t * 0.01, 0]}>
      <mesh material={mat}>
        <sphereGeometry args={[1, 96, 64]} />
      </mesh>
    </group>
  );
};
