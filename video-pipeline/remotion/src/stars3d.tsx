/**
 * MAR DE ESTRELLAS 3D — regalos, juegos en caja y navegación bajo la luna, para noticias de juegos gratis, rol, aventuras y Navidad.
 *   StarSea3D     mar hecho de puntos de luz que ondulan                superficie en y ≈ 0
 *   seaY          altura del oleaje en un punto (para que los objetos floten con él)
 *   Moon3D        luna con cráteres (o sol con `sun`)                   centrada, radio 1
 *   Ship3D        barco de vela de madera con una estrella en la vela   línea de flotación en y = 0, ~2,3 de largo y 2,4 de alto
 *   GameCase3D    caja de juego con icono y título                      base en y = 0, 1,2 × 1,62
 *   Gear3D        engranaje de latón (expansiones, mecanismos)          centrado, radio 1
 *   Monitor3D     monitor de PC con una ficha de tienda y su botón      base en y = 0, 2,5 de ancho y ~2 de alto
 *   Shelf3D       balda de madera (la biblioteca)                       tabla en y = 0
 *   StarBurst3D   estrellas que salen disparadas desde `at`
 */
import React, { useMemo } from "react";
import { Easing, interpolate, random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Star3D } from "./gov3d";
import type { V3 } from "./models3d";
import { Text3D, textGeo } from "./print3d";

const PI = Math.PI;
const once = <T,>(f: () => T) => {
  let v: T | null = null;
  return () => (v ??= f());
};
const phys = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.7, envMapIntensity: 0.75, ...o });
const usePhys = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => useMemo(() => phys(color, o), [color]);

// ---------------------------------------------------------------- mar
/** Punto blanco con transparencia (el brillo va en el canal alfa: así un punto tenue nunca oscurece la foto de detrás). */
const dotTex = once(() => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const g = cv.getContext("2d")!;
  const q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  q.addColorStop(0, "rgba(255,255,255,1)");
  q.addColorStop(0.35, "rgba(255,255,255,0.75)");
  q.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = q;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(cv);
});
/** Altura del oleaje en (x, z) en el fotograma f. */
export const seaY = (x: number, z: number, f: number, amp = 1) => amp * (0.05 * Math.sin(1.25 * x + f * 0.07) + 0.045 * Math.sin(1.6 * z - f * 0.06 + 0.6 * x) + 0.022 * Math.sin(3.2 * x + 2.4 * z + f * 0.11));
export const StarSea3D: React.FC<{ w?: number; near?: number; far?: number; n?: number; seed?: string; x?: number; amp?: number; colors?: string[]; k?: number }> = ({
  w = 11,
  near = 3.2,
  far = -3.4,
  n = 1500,
  seed = "sea",
  x = 0,
  amp = 1,
  colors = ["#FFFFFF", "#BFD8FF", "#7FB6FF", "#FFE3A3", "#FF9CCB"],
  k = 1.8,
}) => {
  const f = useCurrentFrame();
  const data = useMemo(() => {
    const cs = colors.map((c) => new THREE.Color(c));
    const p = Array.from({ length: n }, (_, i) => {
      const r = (q: string) => random(`${seed}${q}${i}`);
      const z = near + (far - near) * Math.pow(r("z"), 0.85);
      return { x: (r("x") - 0.5) * w * (1 + Math.max(0, near - z) * 0.06), z, c: cs[Math.floor(r("c") * cs.length)], ph: r("p") * PI * 2, sp: 0.05 + 0.22 * r("s"), b: 0.25 + 0.75 * Math.pow(r("b"), 2.2) };
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 4), 4));
    const m = new THREE.PointsMaterial({ size: 0.135, map: dotTex(), vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true, toneMapped: false });
    const pts = new THREE.Points(g, m);
    pts.frustumCulled = false;
    pts.renderOrder = 2; // después del cristal del suelo (Reflect3D), que si no lo taparía
    return { p, g, pts };
  }, [n, seed, w, near, far, colors.join()]);
  const pos = data.g.getAttribute("position") as THREE.BufferAttribute;
  const col = data.g.getAttribute("color") as THREE.BufferAttribute;
  data.p.forEach((q, i) => {
    pos.setXYZ(i, x + q.x, seaY(q.x, q.z, f, amp) + 0.012, q.z);
    const away = Math.min(1, Math.max(0, (q.z - far) / 2.4)); // se apagan hacia el horizonte
    col.setXYZW(i, q.c.r, q.c.g, q.c.b, Math.min(1, k * away * q.b * (0.6 + 0.4 * Math.sin(f * q.sp + q.ph))));
  });
  pos.needsUpdate = true;
  col.needsUpdate = true;
  return <primitive object={data.pts} />;
};

// ---------------------------------------------------------------- luna y sol
const moonTex = once(() => {
  const cv = document.createElement("canvas");
  cv.width = 1024;
  cv.height = 512;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#C9D6EE";
  g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 26; i++) {
    const [x, y, r] = [random(`mx${i}`) * 1024, 60 + random(`my${i}`) * 390, 40 + random(`mr${i}`) * 90];
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, "rgba(96,118,168,0.55)");
    q.addColorStop(1, "rgba(96,118,168,0)");
    g.fillStyle = q;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 130; i++) {
    const [x, y, r] = [random(`cx${i}`) * 1024, 40 + random(`cy${i}`) * 430, 4 + 20 * Math.pow(random(`cr${i}`), 3)];
    g.beginPath();
    g.arc(x, y, r, 0, PI * 2);
    g.fillStyle = "rgba(88,106,150,0.42)";
    g.fill();
    g.beginPath();
    g.arc(x, y, r, PI * 0.9, PI * 1.7);
    g.lineWidth = Math.max(1.5, r * 0.2);
    g.strokeStyle = "rgba(245,250,255,0.75)";
    g.stroke();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
});
const sunTex = once(() => {
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 256;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#E88A12";
  g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 260; i++) {
    const [x, y, r] = [random(`sx${i}`) * 512, random(`sy${i}`) * 256, 8 + random(`sr${i}`) * 26];
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    const hot = random(`sh${i}`) > 0.45;
    q.addColorStop(0, hot ? "rgba(255,226,120,0.6)" : "rgba(196,72,8,0.5)");
    q.addColorStop(1, "rgba(255,180,60,0)");
    g.fillStyle = q;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
});
export const Moon3D: React.FC<{ sun?: boolean; k?: number }> = ({ sun = false, k = 1 }) => {
  const f = useCurrentFrame();
  const m = useMemo(() => new THREE.MeshBasicMaterial({ map: sun ? sunTex() : moonTex(), toneMapped: false }), [sun]);
  m.color.setScalar(0.92 * k);
  const g = useMemo(() => new THREE.SphereGeometry(1, 56, 40), []);
  return (
    <group>
      <mesh geometry={g} material={m} rotation={[0.15, f / 90 + 1, 0]} />
      {sun
        ? Array.from({ length: 12 }, (_, i) => (
            <mesh key={i} rotation={[0, 0, (i / 12) * PI * 2 + f / 60]} position={[0, 0, -0.1]}>
              <planeGeometry args={[0.1, 2 * (1.34 + (i % 2 ? 0.05 : 0.18) + 0.05 * Math.sin(f / 5 + i))]} />
              <meshBasicMaterial color="#FFC44D" transparent opacity={0.85} toneMapped={false} depthWrite={false} />
            </mesh>
          ))
        : null}
    </group>
  );
};

// ---------------------------------------------------------------- barco
const hullGeo = once(() => {
  // casco: secciones en U que se estrechan hacia la proa y la popa
  const NX = 40;
  const NA = 18;
  const v: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= NX; i++) {
    const u = -1 + (2 * i) / NX;
    const wide = 0.42 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6)), 0.62) + 0.012;
    const top = 0.34 + 0.24 * Math.pow(Math.abs(u), 2.4) + (u > 0 ? 0.12 * u * u : 0);
    const deep = -0.26 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 3)), 0.6) - 0.02;
    for (let j = 0; j <= NA; j++) {
      const a = (j / NA) * PI; // de borda a borda por debajo
      const y = top + (deep - top) * Math.pow(Math.sin(a), 0.72);
      v.push(u * 1.15 + 0.1 * (y > 0 ? y : 0) * Math.sign(u), y, Math.cos(a) * wide * (0.72 + 0.28 * Math.min(1, Math.max(0, (y - deep) / (top - deep)))));
    }
  }
  for (let i = 0; i < NX; i++) for (let j = 0; j < NA; j++) {
    const a = i * (NA + 1) + j;
    const b = a + NA + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
});
const sailGeo = (w: number, h: number, belly: number, taper: number) => {
  const g = new THREE.PlaneGeometry(w, h, 24, 24);
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const [x, y] = [p.getX(i), p.getY(i)];
    const [u, q] = [x / (w / 2), y / (h / 2)];
    p.setXYZ(i, x * (1 - taper * (q * 0.5 + 0.5)), y - 0.05 * h * (1 - u * u) * (q < 0 ? 1 : 0.2), belly * (1 - u * u) * (1 - q * q * 0.75));
  }
  g.computeVertexNormals();
  return g;
};
export const Ship3D: React.FC<{ sail?: string; star?: string; wood?: string; glow?: number }> = ({ sail = "#C9246C", star = "#F7B733", wood = "#7A4520", glow = 1 }) => {
  const f = useCurrentFrame();
  const hull = useMemo(() => phys(wood, { side: THREE.DoubleSide, roughness: 0.5, clearcoat: 0.35 }), [wood]);
  const dark = usePhys("#4A2A14", { roughness: 0.55, clearcoat: 0.3 });
  const gold = usePhys("#E0A030", { metalness: 0.7, roughness: 0.3 });
  const cloth = useMemo(() => phys(sail, { side: THREE.DoubleSide, roughness: 0.85, clearcoat: 0, envMapIntensity: 0.4 }), [sail]);
  const [main, fore] = useMemo(() => [sailGeo(1.12, 1.12, 0.3, 0.2), sailGeo(0.72, 0.7, 0.2, 0.18)], []);
  const rim = useMemo(() => {
    const mk = (s: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 21 }, (_, i) => {
      const u = -1 + i / 10;
      const wide = 0.42 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6)), 0.62) + 0.012;
      const top = 0.34 + 0.24 * Math.pow(Math.abs(u), 2.4) + (u > 0 ? 0.12 * u * u : 0);
      return new THREE.Vector3(u * 1.15 + 0.1 * top * Math.sign(u), top + 0.01, s * wide);
    })), 60, 0.028, 8);
    return [mk(1), mk(-1)];
  }, []);
  const wave = 0.03 * Math.sin(f / 6);
  return (
    <group>
      <mesh geometry={hullGeo()} material={hull} />
      {rim.map((g, i) => (
        <mesh key={i} geometry={g} material={gold} />
      ))}
      <mesh position={[0, 0.3, 0]} material={dark}>
        <boxGeometry args={[1.7, 0.03, 0.62]} />
      </mesh>
      <mesh position={[-0.86, 0.5, 0]} material={hull}>
        <boxGeometry args={[0.42, 0.3, 0.5]} />
      </mesh>
      {/* mástiles, vergas y velas (miran a proa, +x; el dibujo va en las dos caras) */}
      <mesh position={[-0.12, 1.22, 0]} material={dark}>
        <cylinderGeometry args={[0.032, 0.045, 1.9, 14]} />
      </mesh>
      <mesh position={[0.62, 0.95, 0]} material={dark}>
        <cylinderGeometry args={[0.024, 0.034, 1.3, 14]} />
      </mesh>
      <mesh position={[1.3, 0.72, 0]} rotation={[0, 0, -1.05]} material={dark}>
        <cylinderGeometry args={[0.016, 0.03, 0.74, 12]} />
      </mesh>
      {([[-0.12, 1.3, main, 1.12, 1.12], [0.62, 1.12, fore, 0.72, 0.7]] as [number, number, THREE.BufferGeometry, number, number][]).map(([x, y, g, w, h], i) => (
        <group key={i} position={[x, y, 0]} rotation={[0, PI / 2 - 0.62 + wave, 0]}>
          <mesh geometry={g} material={cloth} position={[0, 0, 0.05]} />
          <mesh position={[0, h / 2, 0.04]} rotation={[0, 0, PI / 2]} material={dark}>
            <cylinderGeometry args={[0.02, 0.02, w * 0.92, 10]} />
          </mesh>
          <mesh position={[0, -h / 2, 0.04]} rotation={[0, 0, PI / 2]} material={dark}>
            <cylinderGeometry args={[0.02, 0.02, w * 1.1, 10]} />
          </mesh>
          <group position={[0, -0.02, i ? 0.27 : 0.37]} scale={i ? 0.17 : 0.28}>
            <Star3D color={star} depth={0.05} />
          </group>
        </group>
      ))}
      {/* banderín y faroles */}
      <mesh position={[-0.3, 2.14 + wave * 0.4, 0]} rotation={[0, 0.25 + wave * 3, 0]}>
        <planeGeometry args={[0.36, 0.13]} />
        <meshBasicMaterial color={star} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      {[[-1.06, 0.78], [1.22, 0.66]].map(([x, y], i) => (
        <group key={i} position={[x, y, 0]}>
          <mesh>
            <sphereGeometry args={[0.06, 16, 12]} />
            <meshBasicMaterial color={new THREE.Color("#FFD27A").multiplyScalar(1.2 * glow)} toneMapped={false} />
          </mesh>
          <pointLight color="#FFC46B" intensity={1.6 * glow} distance={2.4} decay={2} />
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- caja de juego
export const GameCase3D: React.FC<{ title: string[]; color?: string; band?: string; ink?: string; size?: number; children?: React.ReactNode }> = ({ title, color = "#23366F", band = "#FF2E88", ink = "#BDB6C9", size = 0.17, children }) => {
  const [W, H, D] = [1.2, 1.62, 0.2];
  const [box, face] = useMemo(() => [new RoundedBoxGeometry(W, H, D, 4, 0.045), new RoundedBoxGeometry(W - 0.12, H - 0.36, 0.03, 3, 0.012)], []);
  const shell = usePhys(color, { roughness: 0.3, clearcoat: 1 });
  const inner = useMemo(() => phys(new THREE.Color(color).multiplyScalar(0.42).getStyle(), { roughness: 0.6, clearcoat: 0.4 }), [color]);
  const strip = usePhys(band, { roughness: 0.35, clearcoat: 1 });
  const letter = useMemo(() => new THREE.MeshPhysicalMaterial({ color: ink, roughness: 0.6, envMapIntensity: 0.45 }), [ink]);
  const fit = (t: string) => Math.min(1, (W - 0.26) / textGeo(t, { size, depth: 0.03, bevel: 0.006 }).w);
  return (
    <group position={[0, H / 2, 0]}>
      <mesh geometry={box} material={shell} />
      <mesh geometry={face} material={inner} position={[0, -0.1, D / 2 + 0.004]} />
      <mesh position={[0, H / 2 - 0.14, D / 2 + 0.006]} material={strip}>
        <boxGeometry args={[W - 0.12, 0.13, 0.02]} />
      </mesh>
      <group position={[0, 0.16, D / 2 + 0.06]}>{children}</group>
      {title.map((t, i) => (
        <Text3D key={t} text={t} mode="none" material={letter} size={size} depth={0.03} bevel={0.006} scale={fit(t)} position={[0, -0.42 - (i - (title.length - 1) / 2) * size * 1.35, D / 2 + 0.05]} />
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- engranaje
export const Gear3D: React.FC<{ teeth?: number; color?: string; hands?: boolean; spin?: number }> = ({ teeth = 12, color = "#C98A2B", hands = false, spin = 0 }) => {
  const g = useMemo(() => {
    const s = new THREE.Shape();
    const N = teeth * 4;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * PI * 2;
      const r = i % 4 < 2 ? 1 : 0.8;
      if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      else s.moveTo(r, 0);
    }
    const h = new THREE.Path();
    h.absarc(0, 0, hands ? 0.6 : 0.26, 0, PI * 2, true);
    s.holes.push(h);
    return new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 3, curveSegments: 40 }).translate(0, 0, -0.08);
  }, [teeth, hands]);
  const brass = usePhys(color, { metalness: 0.75, roughness: 0.3 });
  const plate = usePhys("#F0E3C4", { roughness: 0.7, clearcoat: 0.2, envMapIntensity: 0.4 });
  const ink = usePhys("#2A1A0C", { roughness: 0.5 });
  return (
    <group>
      <mesh geometry={g} material={brass} rotation={[0, 0, spin]} />
      {hands ? (
        <>
          <mesh rotation={[PI / 2, 0, 0]} material={plate}>
            <cylinderGeometry args={[0.62, 0.62, 0.1, 48]} />
          </mesh>
          {Array.from({ length: 12 }, (_, i) => (
            <mesh key={i} position={[Math.sin((i / 12) * PI * 2) * 0.5, Math.cos((i / 12) * PI * 2) * 0.5, 0.06]} rotation={[0, 0, -(i / 12) * PI * 2]} material={ink}>
              <boxGeometry args={[0.03, i % 3 ? 0.06 : 0.12, 0.02]} />
            </mesh>
          ))}
          {[[0.3, 0.05, -spin * 0.5], [0.44, 0.034, -spin * 3]].map(([l, w, r], i) => (
            <group key={i} rotation={[0, 0, r]}>
              <mesh position={[0, l / 2 - 0.04, 0.085 + i * 0.02]} material={ink}>
                <boxGeometry args={[w, l, 0.02]} />
              </mesh>
            </group>
          ))}
        </>
      ) : null}
    </group>
  );
};

// ---------------------------------------------------------------- monitor con la ficha de la tienda (dibujo propio, sin capturas)
const cover = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
  const q = g.createLinearGradient(0, y, 0, y + h);
  q.addColorStop(0, "#0B1240");
  q.addColorStop(0.55, "#3A2A86");
  q.addColorStop(0.62, "#7A3B9E");
  q.addColorStop(0.63, "#101E57");
  q.addColorStop(1, "#060B2A");
  g.fillStyle = q;
  g.fillRect(x, y, w, h);
  for (let i = 0; i < 150; i++) {
    const [px, py] = [x + random(`vx${i}`) * w, y + random(`vy${i}`) * h];
    const s = 1.5 + 3.5 * Math.pow(random(`vs${i}`), 3);
    g.fillStyle = `rgba(255,255,255,${0.35 + 0.6 * random(`va${i}`)})`;
    g.fillRect(px, py, s, s);
  }
  g.fillStyle = "#FFF3CF";
  g.beginPath();
  g.arc(x + w * 0.5, y + h * 0.42, w * 0.17, 0, PI * 2);
  g.fill();
  for (let i = 0; i < 9; i++) {
    g.fillStyle = `rgba(255,236,190,${0.6 - i * 0.055})`;
    g.fillRect(x + w * 0.5 - w * (0.15 - i * 0.009), y + h * (0.65 + i * 0.034), w * (0.3 - i * 0.018), h * 0.012);
  }
};
const screenTex = once(() => {
  const cv = document.createElement("canvas");
  cv.width = 1280;
  cv.height = 760;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#15161C";
  g.fillRect(0, 0, 1280, 760);
  g.fillStyle = "#1F2129";
  g.fillRect(0, 0, 1280, 84);
  g.fillStyle = "#3A3D49";
  [60, 210, 360].forEach((x) => g.fillRect(x, 34, 110, 16));
  g.beginPath();
  g.arc(1210, 42, 22, 0, PI * 2);
  g.fill();
  cover(g, 60, 130, 520, 570);
  g.fillStyle = "#2B2E39";
  [330, 372, 414].forEach((y, i) => g.fillRect(640, y, [560, 520, 380][i], 18));
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
});
export const Monitor3D: React.FC<{ title: string; price?: string; off?: string; button?: string; press?: number; done?: boolean; color?: string; on?: number }> = ({ title, price = "0 €", off, button = "OBTENER", press = 0, done = false, color = "#FF2E88", on = 1 }) => {
  const [W, H] = [2.5, 1.52];
  const [frame, btn, foot] = useMemo(() => [new RoundedBoxGeometry(W + 0.12, H + 0.12, 0.12, 4, 0.05), new RoundedBoxGeometry(1.06, 0.3, 0.12, 4, 0.05), new RoundedBoxGeometry(0.95, 0.05, 0.55, 3, 0.02)], []);
  const body = usePhys("#232838", { roughness: 0.35, metalness: 0.4 });
  const screen = useMemo(() => new THREE.MeshBasicMaterial({ map: screenTex(), toneMapped: false }), []);
  screen.color.setScalar(0.88 * on);
  const bm = useMemo(() => new THREE.MeshPhysicalMaterial({ roughness: 0.35, clearcoat: 1 }), []);
  bm.color.set(done ? "#1FA653" : color);
  bm.emissive.set(done ? "#0E8A40" : color);
  bm.emissiveIntensity = 0.3 + 0.5 * press;
  const pale = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#AEB4C8", roughness: 0.6, envMapIntensity: 0.4 }), []);
  const gold = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#F7B733", roughness: 0.45, emissive: "#A86400", emissiveIntensity: 0.4 }), []);
  const ink = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#1C0412", roughness: 0.6, envMapIntensity: 0.3 }), []);
  const gray = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#8088A0", roughness: 0.6, envMapIntensity: 0.4 }), []);
  const red = useMemo(() => new THREE.MeshBasicMaterial({ color: "#FF4A6B", toneMapped: false }), []);
  const fit = (t: string, s: number, max: number) => Math.min(1, max / textGeo(t, { size: s, depth: 0.03, bevel: 0.006 }).w);
  const RX = 0.58; // centro de la columna de la derecha
  return (
    <group>
      <mesh geometry={foot} material={body} position={[0, 0.03, 0]} />
      <mesh material={body} position={[0, 0.22, -0.05]}>
        <boxGeometry args={[0.2, 0.4, 0.08]} />
      </mesh>
      <group position={[0, 0.42 + H / 2, 0]}>
        <mesh geometry={frame} material={body} />
        <mesh material={screen} position={[0, 0, 0.064]}>
          <planeGeometry args={[W, H]} />
        </mesh>
        <Text3D text={title} mode="none" material={pale} size={0.17} depth={0.03} bevel={0.006} scale={fit(title, 0.17, 1.06)} position={[RX, 0.32, 0.09]} />
        {off ? (
          <group position={[RX - 0.3, -0.2, 0.09]}>
            <Text3D text={off} mode="none" material={gray} size={0.15} depth={0.02} bevel={0.005} />
            <mesh material={red} position={[0, 0, 0.05]} rotation={[0, 0, 0.12]}>
              <boxGeometry args={[0.44, 0.024, 0.01]} />
            </mesh>
          </group>
        ) : null}
        <Text3D text={price} mode="none" material={gold} size={0.24} depth={0.03} bevel={0.006} position={[off ? RX + 0.26 : RX, -0.2, 0.09]} />
        <group position={[RX, -0.52, 0.1 - 0.06 * press]} scale={1 + 0.03 * Math.sin(press * PI)}>
          <mesh geometry={btn} material={bm} />
          <Text3D text={done ? "EN TU CUENTA" : button} mode="none" material={ink} size={0.15} depth={0.02} bevel={0.005} scale={fit(done ? "EN TU CUENTA" : button, 0.15, 0.9)} position={[0, 0, 0.075]} />
        </group>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- balda
export const Shelf3D: React.FC<{ w?: number; h?: number; color?: string }> = ({ w = 4.2, h = 2.1, color = "#7A4A24" }) => {
  const wood = usePhys(color, { roughness: 0.55, clearcoat: 0.35 });
  const back = useMemo(() => phys(new THREE.Color(color).multiplyScalar(0.4).getStyle(), { roughness: 0.7, clearcoat: 0.2 }), [color]);
  const lamp = useMemo(() => new THREE.MeshBasicMaterial({ color: "#FFD27A", toneMapped: false }), []);
  return (
    <group>
      {[-0.05, h + 0.05].map((y) => (
        <mesh key={y} material={wood} position={[0, y, 0]}>
          <boxGeometry args={[w + 0.2, 0.1, 0.8]} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} material={wood} position={[(s * (w + 0.1)) / 2, h / 2, 0]}>
          <boxGeometry args={[0.1, h, 0.8]} />
        </mesh>
      ))}
      <mesh material={back} position={[0, h / 2, -0.38]}>
        <boxGeometry args={[w, h, 0.04]} />
      </mesh>
      <mesh material={lamp} position={[0, h - 0.02, 0.2]}>
        <boxGeometry args={[w - 0.3, 0.03, 0.05]} />
      </mesh>
      <pointLight position={[0, h - 0.3, 0.7]} color="#FFC46B" intensity={3.2} distance={4} decay={2} />
    </group>
  );
};

// ---------------------------------------------------------------- estrellas que saltan
export const StarBurst3D: React.FC<{ at: number; n?: number; origin?: V3; power?: number; size?: number; colors?: string[]; seed?: string }> = ({ at, n = 26, origin = [0, 1, 0], power = 1, size = 1, colors = ["#FFC93C", "#FF6FAE", "#7FB6FF", "#F4E9D0"], seed = "sb" }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 52) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const r = (q: string) => random(`${seed}${q}${i}`);
        const a = r("a") * PI * 2;
        const up = 0.12 + 0.12 * r("u");
        const out = (0.02 + 0.05 * r("o")) * power;
        const k = interpolate(f, [0, 4, 34, 52], [0.2, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
        return (
          <group key={i} position={[origin[0] + Math.cos(a) * out * f, origin[1] + up * power * f - 0.0037 * f * f, origin[2] + Math.sin(a) * out * f * 0.7]} rotation={[f * 0.12 * r("x"), f * 0.2 * (r("y") - 0.5), f * 0.16 * (r("z") - 0.5)]} scale={size * k * (0.05 + 0.07 * r("s"))}>
            <Star3D color={colors[i % colors.length]} depth={0.3} />
          </group>
        );
      })}
    </>
  );
};
