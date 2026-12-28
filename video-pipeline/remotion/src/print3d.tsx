/**
 * TALLER 3D: mundos 3D a PANTALLA COMPLETA con cámara en movimiento, IMPRESIÓN 3D capa a capa y TEXTO en 3D
 * (hecho para el vídeo de Claude Opus 5.6, 21 dic 2026; vale para cualquier noticia de diseño, 3D, fabricación o IA).
 *
 *   <World3D cam={[0, 2, 9]} look={[0, 1.4, 0]} fov={34} warm="#FF9A5C" cool="#3FC7D9" bloom={0.9}>
 *     <Reflect3D y={0}>{(mirror) => <Escena mirror={mirror} />}</Reflect3D>       ← suelo de cristal negro con reflejo
 *   </World3D>
 *
 * - World3D: lienzo, cámara animada (cam, look, fov y roll se pueden cambiar en cada fotograma), estudio de luz de dos
 *   colores (cálido/frío) con reflejos propios y resplandor («bloom») real por filtro SVG.
 * - usePrint(h, …) + printable(mat, u): cualquier material se «imprime» hasta la altura h (en el mundo), con sus capas, el
 *   frente al rojo vivo y el relleno en rejilla visto por el corte; por encima, holograma (HoloMesh).
 * - Printer3D: pórtico, cabezal, boquilla y línea de luz. PrintSparks: chispas del cabezal.
 * - logoGeo(slug) (logo real con sus colores y degradados) y textGeo(texto) (tipografía Anton): geometrías ya centradas.
 * - projectCam(): posición en píxeles de un punto 3D con la misma cámara, para etiquetas 2D que siguen al modelo.
 */
import React, { useLayoutEffect, useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { interpolate, random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import GLYPHS from "./data/anton-glyphs.json";
import LOGOS from "./data/logos.json";
import { clamp } from "./lib";
import { Glow3D, makeMaterial, V3 } from "./models3d";

const PI = Math.PI;
type LogoEntry = { svg: string; w: number; h: number; mono: boolean; hex?: string };
const LOGO_DB = LOGOS as unknown as Record<string, LogoEntry>;
const GL = GLYPHS as unknown as { em: number; cap: number; glyphs: Record<string, { d: string; a: number }> };

// =====================================================================
// MUNDO: lienzo a pantalla completa, cámara animada, estudio de dos colores y resplandor
// =====================================================================
export type Cam = { cam: V3; look: V3; fov?: number; roll?: number };

const setCam = (c: THREE.PerspectiveCamera, { cam, look, fov = 34, roll = 0 }: Cam) => {
  c.position.set(cam[0], cam[1], cam[2]);
  c.up.set(Math.sin(roll), Math.cos(roll), 0);
  c.fov = fov;
  c.lookAt(look[0], look[1], look[2]);
  c.updateProjectionMatrix();
  c.updateMatrixWorld(true);
};
const CameraRig: React.FC<Cam> = (p) => {
  const { camera } = useThree();
  useLayoutEffect(() => setCam(camera as THREE.PerspectiveCamera, p));
  return null;
};

/** Píxeles (x, y) de un punto del mundo con la cámara dada; `s` = píxeles por unidad a esa distancia. */
export const projectCam = (p: V3, c: Cam, width = 1080, height = 1920) => {
  const k = new THREE.PerspectiveCamera(c.fov ?? 34, width / height, 0.1, 300);
  setCam(k, c);
  const v = new THREE.Vector3(p[0], p[1], p[2]);
  const d = v.clone().applyMatrix4(k.matrixWorldInverse).z * -1;
  v.project(k);
  return { x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height, s: height / (2 * d * Math.tan(((c.fov ?? 34) * PI) / 360)), d };
};

const StudioEnv: React.FC<{ warm: string; cool: string; intensity: number; exposure: number }> = ({ warm, cool, intensity, exposure }) => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    gl.toneMappingExposure = exposure;
    const s = new THREE.Scene();
    const add = (color: string, k: number, size: V3, pos: V3) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) }));
      m.position.set(pos[0], pos[1], pos[2]);
      s.add(m);
    };
    s.add(new THREE.Mesh(new THREE.BoxGeometry(24, 16, 24), new THREE.MeshBasicMaterial({ color: "#0d0a09", side: THREE.BackSide })));
    add("#fff4ea", 9, [9, 0.2, 5], [0, 7.6, 2]); // caja de luz del techo
    add(warm, 11, [0.3, 7, 6], [-11, 2, 3]); // tira cálida (izquierda)
    add(cool, 9, [0.3, 8, 5], [11, 1, -2]); // tira fría (derecha)
    add("#ffffff", 5, [2.2, 5, 0.2], [-4.5, 2.5, 11]); // ventana frontal
    add(warm, 3.5, [7, 1.6, 0.2], [4, -1.5, 11]);
    add(cool, 4, [10, 2.5, 0.2], [0, 4, -11.5]); // contraluz
    const pm = new THREE.PMREMGenerator(gl);
    const tex = pm.fromScene(s, 0.02).texture;
    scene.environment = tex;
    scene.environmentIntensity = intensity;
    return () => {
      scene.environment = null;
      tex.dispose();
      pm.dispose();
    };
  }, [gl, scene, intensity, exposure, warm, cool]);
  return null;
};

export type World3DProps = Cam & {
  width?: number;
  height?: number;
  warm?: string;
  cool?: string;
  env?: number;
  exposure?: number;
  /** 0 = sin resplandor; ~0.8 normal; >1 intenso */
  bloom?: number;
  /** luz principal (posición e intensidad) */
  sun?: V3;
  sunK?: number;
  /** multiplicador de las luces de color */
  rim?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
};

/** Mundo 3D a pantalla completa (lienzo transparente: el fondo se pone debajo). */
export const World3D: React.FC<World3DProps> = ({
  width = 1080,
  height = 1920,
  cam,
  look,
  fov = 34,
  roll = 0,
  warm = "#FF9A5C",
  cool = "#3FC7D9",
  env = 1,
  exposure = 1,
  bloom = 0.8,
  sun = [3, 7, 7],
  sunK = 2.4,
  rim = 1,
  style,
  children,
}) => {
  const fid = "bl" + React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width, height, pointerEvents: "none", filter: bloom ? `url(#${fid})` : undefined, ...style }}>
      {bloom ? (
        <svg width={0} height={0} style={{ position: "absolute" }}>
          {/* resplandor: solo lo muy brillante (el alfa sale de la luminancia, así no deja halo oscuro) se desenfoca en dos radios y se suma */}
          <filter id={fid} filterUnits="userSpaceOnUse" x={0} y={0} width={width} height={height} colorInterpolationFilters="sRGB">
            <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0.9 0.9 0.5 0 -1.42" result="hi0" />
            <feComposite in="hi0" in2="SourceAlpha" operator="in" result="hi" />
            <feGaussianBlur in="hi" stdDeviation={9} result="b1" />
            <feGaussianBlur in="hi" stdDeviation={34} result="b2" />
            <feComponentTransfer in="b1" result="b1k">
              <feFuncA type="linear" slope={0.75 * bloom} />
            </feComponentTransfer>
            <feComponentTransfer in="b2" result="b2k">
              <feFuncA type="linear" slope={0.95 * bloom} />
            </feComponentTransfer>
            <feBlend in="b1k" in2="SourceGraphic" mode="screen" result="s1" />
            <feBlend in="b2k" in2="s1" mode="screen" />
          </filter>
        </svg>
      ) : null}
      <ThreeCanvas width={width} height={height} camera={{ fov, position: cam, near: 0.1, far: 300 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }} style={{ background: "transparent" }}>
        <StudioEnv warm={warm} cool={cool} intensity={env} exposure={exposure} />
        <CameraRig cam={cam} look={look} fov={fov} roll={roll} />
        <hemisphereLight args={["#fff1e6", "#0b0706", 0.45]} />
        <directionalLight position={sun} intensity={sunK} />
        <pointLight position={[-6, 3, 5]} color={warm} intensity={130 * rim} distance={60} decay={2} />
        <pointLight position={[6, 1.5, -4]} color={cool} intensity={190 * rim} distance={60} decay={2} />
        {children}
      </ThreeCanvas>
    </div>
  );
};

// =====================================================================
// TEXTURAS DE APOYO
// =====================================================================
const once = <T,>(f: () => T) => {
  let v: T | null = null;
  return () => (v ??= f());
};
/** disco blanco → negro (alphaMap de suelos que se funden) */
export const softDisc = once(() => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 256;
  const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "#fff");
  gr.addColorStop(0.5, "#ddd");
  gr.addColorStop(1, "#000");
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(cv);
});

/** Suelo de cristal negro: pinta los hijos y su reflejo. Los hijos son una función que recibe si es la copia reflejada. */
export const Reflect3D: React.FC<{ y?: number; size?: number; strength?: number; color?: string; children: (mirror: boolean) => React.ReactNode }> = ({ y = 0, size = 16, strength = 0.24, color = "#070404", children }) => (
  <>
    {children(false)}
    <group position={[0, 2 * y, 0]} scale={[1, -1, 1]}>
      {children(true)}
    </group>
    <mesh rotation={[-PI / 2, 0, 0]} position={[0, y, 0]} renderOrder={1}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial color={color} alphaMap={softDisc()} transparent opacity={1 - strength} depthWrite={false} />
    </mesh>
  </>
);

// =====================================================================
// IMPRESIÓN 3D: sombreador que corta por altura
// =====================================================================
export type PrintU = {
  uH: { value: number };
  uHot: { value: number };
  uHotC: { value: THREE.Color };
  uCapC: { value: THREE.Color };
  uLay: { value: number };
  uLayK: { value: number };
  uInf: { value: number };
  uFloor: { value: number };
  uMir: { value: number };
  uBed: { value: THREE.Matrix4 };
};
export type PrintOpts = { hot?: string; cap?: string; layers?: number; relief?: number; infill?: number; floor?: number; mirror?: boolean };

/** Uniformes de impresión: `h` = altura (mundo) impresa hasta ahora; `glow` = brillo del frente (0 cuando ya se ha enfriado). */
export const usePrint = (h: number, glow: number, o: PrintOpts = {}): PrintU => {
  const u = useMemo<PrintU>(
    () => ({
      uH: { value: 0 },
      uHot: { value: 0 },
      uHotC: { value: new THREE.Color(o.hot ?? "#FF6A1F") },
      uCapC: { value: new THREE.Color(o.cap ?? "#A9502F") },
      uLay: { value: o.layers ?? 24 },
      uLayK: { value: o.relief ?? 0.2 },
      uInf: { value: o.infill ?? 3.4 },
      uFloor: { value: o.floor ?? 0 },
      uMir: { value: o.mirror ? -1 : 1 },
      uBed: { value: new THREE.Matrix4() },
    }),
    [o.hot, o.cap, o.layers, o.relief, o.infill, o.floor, o.mirror],
  );
  u.uH.value = h;
  u.uHot.value = glow;
  return u;
};

const PARS = /* glsl */ `
varying vec3 vPw;
uniform float uH, uHot, uLay, uLayK, uInf, uFloor, uMir;
uniform vec3 uHotC, uCapC;
uniform mat4 uBed;
`;
/** Hace «imprimible» un material PBR (capas, frente al rojo y relleno por el corte). Devuelve el mismo material. */
export const printable = (mat: THREE.MeshPhysicalMaterial, u: PrintU) => {
  mat.side = THREE.DoubleSide;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vPw;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPw = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\n${PARS}`)
      .replace(
        "#include <clipping_planes_fragment>",
        `#include <clipping_planes_fragment>
        float pY = uMir > 0.0 ? vPw.y : 2.0 * uFloor - vPw.y;
        if (pY > uH) discard;`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        {
          vec3 upV = normalize((viewMatrix * vec4(0.0, uMir, 0.0, 0.0)).xyz);
          float fl = abs(dot(normal, upV));
          normal = normalize(normal + upV * sin(pY * uLay * 6.2831853) * uLayK * (1.0 - fl));
        }`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        totalEmissiveRadiance += uHotC * uHot * pow(1.0 - clamp((uH - pY) / 0.34, 0.0, 1.0), 3.0) * 3.2;`,
      )
      .replace(
        "#include <opaque_fragment>",
        `#include <opaque_fragment>
        if (!gl_FrontFacing) {
          // plano de corte: el punto donde el rayo de la cámara cruza la altura impresa → rejilla de relleno
          float yc = uMir > 0.0 ? uH : 2.0 * uFloor - uH;
          vec3 rd = vPw - cameraPosition;
          vec3 cp = (uBed * vec4(cameraPosition + rd * ((yc - cameraPosition.y) / rd.y), 1.0)).xyz;
          vec2 q = vec2(cp.x + cp.z, cp.x - cp.z) * uInf;
          vec2 g = abs(fract(q) - 0.5);
          float ln = smoothstep(0.36, 0.46, max(g.x, g.y));
          gl_FragColor = vec4(mix(uCapC * 0.22, mix(uCapC, uHotC * 1.9, clamp(uHot, 0.0, 1.0)), ln), 1.0);
        }`,
      );
  };
  mat.customProgramCacheKey = () => "print3d";
  return mat;
};

/** Holograma de lo que falta por imprimir (por encima de la altura): bordes brillantes, líneas de barrido y pulso. */
export const HoloMesh: React.FC<{ geo: THREE.BufferGeometry; u: PrintU; color?: string; opacity?: number; t?: number; position?: V3; rotation?: V3; order?: number }> = ({ geo, u, color = "#8FE6FF", opacity = 1, t = 0, position, rotation, order = 3 }) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { uH: u.uH, uFloor: u.uFloor, uMir: u.uMir, uC: { value: new THREE.Color(color) }, uA: { value: 1 }, uT: { value: 0 } },
        vertexShader: /* glsl */ `
          varying vec3 vN, vV, vPw;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vN = normalMatrix * normal; vV = -mv.xyz;
            vPw = (modelMatrix * vec4(position, 1.0)).xyz;
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          varying vec3 vN, vV, vPw;
          uniform float uH, uFloor, uMir, uA, uT; uniform vec3 uC;
          void main() {
            float y = uMir > 0.0 ? vPw.y : 2.0 * uFloor - vPw.y;
            if (y < uH) discard;
            float fr = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.5);
            float sc = 0.55 + 0.45 * sin(y * 70.0 - uT * 0.5);
            float sweep = smoothstep(0.10, 0.0, abs(fract(y * 0.28 - uT * 0.022) - 0.5));
            float a = (0.10 + 0.8 * fr) * sc + 0.4 * sweep;
            a *= uA * (0.75 + 0.25 * smoothstep(0.0, 0.9, y - uH));
            gl_FragColor = vec4(uC * a, a);
          }`,
      }),
    [u, color],
  );
  mat.uniforms.uA.value = opacity;
  mat.uniforms.uT.value = t;
  if (opacity <= 0.001) return null;
  return <mesh geometry={geo} material={mat} position={position} rotation={rotation} renderOrder={order} />;
};

// =====================================================================
// LOGOS Y TEXTO: geometrías centradas
// =====================================================================
type Prep = { geo: THREE.BufferGeometry; w: number; h: number };
const finish = (parts: THREE.BufferGeometry[], k: number): Prep => {
  const g = mergeGeometries(parts, false)!;
  g.rotateX(PI); // el eje Y del SVG va hacia abajo
  g.scale(k, k, k);
  g.computeBoundingBox();
  const b = g.boundingBox!;
  const c = b.getCenter(new THREE.Vector3());
  g.translate(-c.x, -c.y, -c.z);
  g.computeBoundingBox();
  return { geo: g, w: b.max.x - b.min.x, h: b.max.y - b.min.y };
};
const extrude = (shapes: THREE.Shape[], depth: number, bevel: number, curve: number) =>
  new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.6, bevelSegments: 3, curveSegments: curve });

const pathsOf = (svg: string) => {
  const seen = new Set<string>();
  return new SVGLoader().parse(svg).paths.filter((p) => {
    const st = (p.userData?.style ?? {}) as { fill?: string; fillOpacity?: number };
    if (st.fill === "none" || st.fill === "transparent" || st.fillOpacity === 0) return false;
    const key = p.subPaths.map((s) => s.getPoints(3).map((q) => `${q.x.toFixed(2)},${q.y.toFixed(2)}`).join(" ")).join("|");
    if (seen.has(key)) return false; // capas repetidas (el logo de Gemini son 4 capas iguales con distinto degradado)
    seen.add(key);
    return true;
  });
};
const logoCache: Record<string, Prep> = {};
/** Logo real extruido, centrado; el lado mayor mide `size`. Los colores van en la textura de logoMap(). */
export const logoGeo = (slug: string, size = 3, depth = 0.4, bevel = 0.04): Prep => {
  const key = `${slug}|${size}|${depth}|${bevel}`;
  if (logoCache[key]) return logoCache[key];
  const e = LOGO_DB[slug];
  const k = size / Math.max(e.w, e.h);
  const vb = e.svg.match(/viewBox="([^"]+)"/)![1].split(/\s+/).map(Number);
  const geos = pathsOf(e.svg).map((p) => {
    const g = extrude(SVGLoader.createShapes(p), depth / k, bevel / k, 16);
    const pos = g.getAttribute("position");
    const uv = g.getAttribute("uv");
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - vb[0]) / vb[2], 1 - (pos.getY(i) - vb[1]) / vb[3]);
    return g;
  });
  return (logoCache[key] = finish(geos, k));
};
const mapCache: Record<string, THREE.CanvasTexture> = {};
/** Colores reales del logo (rellenos y degradados lineales del SVG) como textura para logoGeo. */
export const logoMap = (slug: string): THREE.CanvasTexture => {
  if (mapCache[slug]) return mapCache[slug];
  const { svg } = LOGO_DB[slug];
  const [vx, vy, vw, vh] = svg.match(/viewBox="([^"]+)"/)![1].split(/\s+/).map(Number);
  const cv = document.createElement("canvas");
  cv.width = 1024;
  cv.height = Math.round((1024 * vh) / vw);
  const g = cv.getContext("2d")!;
  g.scale(cv.width / vw, cv.height / vh);
  g.translate(-vx, -vy);
  const attr = (tag: string, n: string) => tag.match(new RegExp(`\\s${n}="([^"]+)"`))?.[1];
  const paint = (fill: string | undefined): string | CanvasGradient => {
    const id = fill?.match(/url\(#([^)]+)\)/)?.[1];
    if (!id) return !fill || fill === "currentColor" ? "#ffffff" : fill;
    const def = svg.match(new RegExp(`<linearGradient[^>]*id="${id}"[^>]*>[\\s\\S]*?</linearGradient>`))?.[0];
    if (!def) return "rgba(0,0,0,0)";
    const n = (q: string) => {
      const v = attr(def, q) ?? "0";
      if (!v.endsWith("%")) return Number(v);
      return q[0] === "x" ? vx + (parseFloat(v) / 100) * vw : vy + (parseFloat(v) / 100) * vh; // en % (WhatsApp): sobre el logo entero
    };
    const gr = g.createLinearGradient(n("x1"), n("y1"), n("x2"), n("y2"));
    for (const s of def.match(/<stop[^>]*>/g) ?? []) {
      const c = new THREE.Color(attr(s, "stop-color") ?? "#fff");
      const hex = parseInt(c.getHexString(), 16);
      gr.addColorStop(parseFloat(attr(s, "offset") ?? "0") / (attr(s, "offset")?.endsWith("%") ? 100 : 1), `rgba(${hex >> 16},${(hex >> 8) & 255},${hex & 255},${attr(s, "stop-opacity") ?? 1})`);
    }
    return gr;
  };
  for (const tag of svg.match(/<path[^>]*>/g) ?? []) {
    const d = attr(tag, "d");
    const fill = attr(tag, "fill");
    if (!d || fill === "none") continue;
    const p = new Path2D(d);
    const c = paint(fill);
    g.fillStyle = c;
    g.strokeStyle = c;
    g.lineWidth = vw * 0.05; // un poco más ancho que la figura: el bisel no coge píxeles vacíos
    g.lineJoin = "round";
    g.stroke(p);
    g.fill(p);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return (mapCache[slug] = tex);
};

const glyphShapes: Record<string, THREE.Shape[]> = {};
const shapesOf = (ch: string) => {
  if (!glyphShapes[ch]) {
    const d = GL.glyphs[ch]?.d;
    glyphShapes[ch] = d ? new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap((p) => SVGLoader.createShapes(p)) : [];
  }
  return glyphShapes[ch];
};
export type TextOpts = { size?: number; depth?: number; bevel?: number; track?: number };
const textCache: Record<string, Prep & { letters: { geo: THREE.BufferGeometry; x: number }[] }> = {};
/** Texto en Anton extruido. `size` = altura de las mayúsculas. Devuelve el conjunto centrado y las letras sueltas (con su x). */
export const textGeo = (text: string, { size = 1, depth = 0.25, bevel = 0.03, track = 0.03 }: TextOpts = {}) => {
  const key = `${text}|${size}|${depth}|${bevel}|${track}`;
  if (textCache[key]) return textCache[key];
  const k = size / GL.cap;
  const items: { ch: string; x: number; a: number }[] = [];
  let x = 0;
  for (const ch of text) {
    const a = ch === " " ? GL.cap * 0.28 : (GL.glyphs[ch]?.a ?? GL.cap * 0.5);
    items.push({ ch, x, a });
    x += a + (track * size) / k;
  }
  const total = x - (track * size) / k;
  const letters: { geo: THREE.BufferGeometry; x: number }[] = [];
  const all: THREE.BufferGeometry[] = [];
  for (const it of items) {
    const sh = shapesOf(it.ch);
    if (!sh.length) continue;
    const g = extrude(sh, depth / k, bevel / k, 8);
    all.push(g.clone().translate(it.x, 0, 0));
    const l = g.translate(-it.a / 2, GL.cap / 2, -depth / k / 2);
    l.rotateX(PI);
    l.scale(k, k, k);
    letters.push({ geo: l, x: (it.x + it.a / 2 - total / 2) * k });
  }
  const done = finish(all, k);
  return (textCache[key] = { ...done, letters });
};

/** Texto 3D con entrada letra a letra: `drop` (caen y rebotan), `flip` (giran) o `rise` (suben). */
export const Text3D: React.FC<
  TextOpts & { text: string; material: THREE.Material; at?: number; stagger?: number; mode?: "drop" | "flip" | "rise" | "none"; position?: V3; rotation?: V3; scale?: number }
> = ({ text, material, at = 0, stagger = 2, mode = "drop", position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, ...o }) => {
  const frame = useCurrentFrame();
  const t = textGeo(text, o);
  const size = o.size ?? 1;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {t.letters.map((l, i) => {
        const f = frame - at - i * stagger;
        if (mode !== "none" && f < 0) return null;
        // caída con rebote corto (sin muelle: así el golpe cae en un fotograma exacto)
        const p = interpolate(f, [0, 6], [0, 1], clamp);
        const y = mode === "drop" ? (1 - p * p) * size * 2.6 + Math.sin(interpolate(f, [6, 12], [0, PI], clamp)) * size * 0.12 : mode === "rise" ? (1 - (1 - (1 - p) ** 3)) * -size * 1.4 : 0;
        const ry = mode === "flip" ? (1 - (1 - (1 - p) ** 3)) * -PI * 0.9 : 0;
        const rz = mode === "drop" ? (1 - p) * (random(`t3${i}`) - 0.5) * 0.9 : 0;
        return <mesh key={i} geometry={l.geo} material={material} position={[l.x, y, 0]} rotation={[0, ry, rz]} />;
      })}
    </group>
  );
};

// =====================================================================
// LA IMPRESORA
// =====================================================================
const metal = once(() => new THREE.MeshPhysicalMaterial({ color: "#1b1715", metalness: 0.85, roughness: 0.34, clearcoat: 0.5 }));
const metalL = once(() => new THREE.MeshPhysicalMaterial({ color: "#5d5650", metalness: 0.95, roughness: 0.24, clearcoat: 0.4 }));
const brass = once(() => new THREE.MeshPhysicalMaterial({ color: "#F3B95A", metalness: 1, roughness: 0.2, clearcoat: 0.6 }));

/** Pórtico + cabezal. `h` = altura de la capa que se imprime; `x` = posición del cabezal; `span` = medio ancho de la pieza. */
export const Printer3D: React.FC<{ h: number; x: number; z?: number; span?: number; half?: number; top?: number; hot?: string; on?: number; floor?: number; lift?: number }> = ({
  h,
  x,
  z = 0,
  span = 1.3,
  half = 1.95,
  top = 4.6,
  hot = "#FF7A2E",
  on = 1,
  floor = 0,
  lift = 0,
}) => {
  const post = useMemo(() => new RoundedBoxGeometry(0.16, 1, 0.24, 2, 0.03), []);
  const beam = useMemo(() => new RoundedBoxGeometry(half * 2 + 0.3, 0.13, 0.13, 2, 0.03), [half]);
  const topBeam = useMemo(() => new RoundedBoxGeometry(half * 2 + 0.3, 0.2, 0.24, 2, 0.04), [half]);
  const body = useMemo(() => new RoundedBoxGeometry(0.5, 0.5, 0.42, 3, 0.07), []);
  const block = useMemo(() => new RoundedBoxGeometry(0.26, 0.14, 0.22, 2, 0.02), []);
  const y = h + lift;
  return (
    <group>
      {[-half, half].map((px) => (
        <mesh key={px} geometry={post} material={metal()} position={[px, floor + top / 2, -0.62]} scale={[1, top, 1]} />
      ))}
      <mesh geometry={topBeam} material={metal()} position={[0, floor + top, -0.62]} />
      {/* raíl que sube con la capa */}
      <mesh geometry={beam} material={metalL()} position={[0, y + 0.62, -0.42]} />
      {[-half, half].map((px) => (
        <mesh key={px} geometry={body} material={metal()} position={[px, y + 0.62, -0.5]} scale={[0.62, 0.7, 0.8]} />
      ))}
      <group position={[x, y, z]}>
        <mesh geometry={body} material={metal()} position={[0, 0.66, -0.16]} />
        {/* ventilador */}
        <mesh position={[0, 0.68, 0.06]} rotation={[PI / 2, 0, 0]} material={metalL()}>
          <cylinderGeometry args={[0.17, 0.17, 0.03, 32]} />
        </mesh>
        <mesh position={[0, 0.68, 0.08]}>
          <torusGeometry args={[0.17, 0.014, 10, 40]} />
          <meshBasicMaterial color={hot} toneMapped={false} />
        </mesh>
        <mesh geometry={block} material={metalL()} position={[0, 0.3, 0]} />
        <mesh position={[0, 0.2, 0]} material={brass()}>
          <cylinderGeometry args={[0.095, 0.095, 0.08, 6]} />
        </mesh>
        <mesh position={[0, 0.085, 0]} rotation={[PI, 0, 0]} material={brass()}>
          <coneGeometry args={[0.09, 0.16, 24]} />
        </mesh>
        <mesh position={[0, 0.0, 0]}>
          <sphereGeometry args={[0.035, 16, 12]} />
          <meshBasicMaterial color={new THREE.Color("#FFE3C4").multiplyScalar(1 + on)} toneMapped={false} transparent opacity={0.25 + 0.75 * on} />
        </mesh>
        <Glow3D color={hot} size={1.5 * on + 0.01} position={[0, 0, 0.12]} opacity={0.95 * on} />
        <pointLight position={[0, 0.12, 0.5]} color={hot} intensity={9 * on} distance={5} decay={2} />
      </group>
      {/* línea de luz: la capa recién depositada */}
      {on > 0 ? (
        <mesh position={[0, h, 0.02]} renderOrder={4}>
          <planeGeometry args={[span * 2, 0.022]} />
          <meshBasicMaterial color={hot} transparent opacity={0.85 * on} blending={THREE.AdditiveBlending} depthWrite={false} depthTest={false} toneMapped={false} />
        </mesh>
      ) : null}
    </group>
  );
};

/** Chispas que saltan del cabezal: `tip(f)` da la posición de la boquilla en el fotograma f. */
export const PrintSparks: React.FC<{ from: number; to: number; tip: (f: number) => V3; rate?: number; life?: number; color?: string; floor?: number; seed?: string }> = ({ from, to, tip, rate = 2, life = 16, color = "#FFB36B", floor = 0, seed = "ps" }) => {
  const frame = useCurrentFrame();
  const out: React.ReactNode[] = [];
  for (let b = Math.max(from, frame - life); b <= Math.min(frame, to); b++) {
    for (let j = 0; j < rate; j++) {
      const t = frame - b;
      const o = tip(b);
      const r = (k: string) => random(`${seed}${b}-${j}-${k}`);
      const vx = (r("x") - 0.5) * 0.16;
      const vy = 0.02 + r("y") * 0.07;
      const vz = 0.01 + r("z") * 0.07;
      const y = o[1] + vy * t - 0.0068 * t * t;
      if (y < floor) continue;
      const k = 1 - t / life;
      out.push(
        <mesh key={`${b}-${j}`} position={[o[0] + vx * t, y, o[2] + vz * t]} scale={0.011 + 0.02 * k} renderOrder={5}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshBasicMaterial color={new THREE.Color(color).multiplyScalar(1.4)} transparent opacity={k} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>,
      );
    }
  }
  return <>{out}</>;
};

/** Cama de impresión: placa negra brillante con rejilla luminosa. */
export const Bed3D: React.FC<{ y?: number; w?: number; d?: number; color?: string; glow?: number }> = ({ y = 0, w = 3.7, d = 2.6, color = "#FF9A5C", glow = 0.5 }) => {
  const plate = useMemo(() => new RoundedBoxGeometry(w, 0.12, d, 3, 0.05), [w, d]);
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#0b0808", metalness: 0.2, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: 0.35, transparent: true, opacity: 0.86 }), []);
  const grid = useMemo(() => {
    const pts: number[] = [];
    const n = 12;
    const m = Math.round((n * d) / w);
    for (let i = 0; i <= n; i++) pts.push(-w / 2 + 0.12 + (i * (w - 0.24)) / n, 0, -d / 2 + 0.12, -w / 2 + 0.12 + (i * (w - 0.24)) / n, 0, d / 2 - 0.12);
    for (let j = 0; j <= m; j++) pts.push(-w / 2 + 0.12, 0, -d / 2 + 0.12 + (j * (d - 0.24)) / m, w / 2 - 0.12, 0, -d / 2 + 0.12 + (j * (d - 0.24)) / m);
    return new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  }, [w, d]);
  return (
    <group position={[0, y, 0]}>
      <mesh geometry={plate} material={mat} position={[0, -0.062, 0]} renderOrder={1} />
      <lineSegments geometry={grid} position={[0, 0.004, 0]} renderOrder={2}>
        <lineBasicMaterial color={color} transparent opacity={0.35 * glow} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </lineSegments>
    </group>
  );
};

/** Material de plástico PLA de color (mate satinado, como sale de una impresora). */
export const pla = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) =>
  new THREE.MeshPhysicalMaterial({ color, metalness: 0.05, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.3, ...o });
export { makeMaterial };
