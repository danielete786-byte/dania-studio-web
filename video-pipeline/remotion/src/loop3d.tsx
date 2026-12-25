/**
 * KIT 3D «BUCLE TEMPORAL RETRO» — para noticias con plazos, relojes, bucles, nostalgia de los 60-70, música o estudios que cambian de manos.
 *   Clock3D    reloj de pared «sol» de los años 60; `h` = hora (con decimales) y `trail` = estela del minutero en radianes    centrado, radio 1 (≈1,75 con rayos)
 *   Flip3D     reloj de paletas: pasa por `vals` según `v` (0 … vals.length − 1)                                              base en y = 0, 2,5 × 1,5
 *   Vinyl3D    disco de vinilo con su etiqueta (`spin` en radianes)                                                           centrado, radio 0,82
 *   Sleeve3D   funda de disco con dibujo propio (`k` 0-5; `k` = -1 es la espiral)                                             centrada, 1,7 × 1,7
 *   Crate3D    caja de discos: `p` fundas ya pasadas y `pick` 0-1 que saca la buscada                                         base en y = 0, 2 de ancho
 *   Target3D   ficha de objetivo: silueta con antifaz y número; `x` 0-1 la tacha                                              centrada, 0,9 × 1,16
 *   Studio3D   estudio en miniatura (hormigón y ventanales) con rótulo en la azotea                                           base en y = 0, 2,6 de ancho
 *   Rope3D     cuerda entre dos puntos, con comba                                                                             coordenadas del mundo
 *   Spiral3D   espiral de tubo (icono de bucle)                                                                               centrada, radio 1
 */
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import GLYPHS from "./data/anton-glyphs.json";
import type { V3 } from "./models3d";
import { Text3D, textGeo } from "./print3d";

const PI = Math.PI;
const GL = GLYPHS as unknown as { cap: number; glyphs: Record<string, { d: string; a: number }> };
const once = <T,>(f: () => T) => {
  let v: T | null = null;
  return () => (v ??= f());
};
const phys = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.7, envMapIntensity: 0.7, ...o });
const usePhys = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => useMemo(() => phys(color, o), [color]);

/** Paleta retro (medios tonos: con las luces del mundo no se queman). */
export const RETRO = { cream: "#CDBB8F", orange: "#D2602A", mustard: "#D39A2C", teal: "#1C7C86", deep: "#0E3B47", pink: "#D81F70", ink: "#1B1426", wood: "#7A4522", brass: "#B9802F" };

/** Texto en Anton pintado en un lienzo (con los trazos del kit: no depende de que la fuente haya cargado). */
const ink2D = (g: CanvasRenderingContext2D, text: string, x: number, y: number, cap: number, color: string, max = 1e6) => {
  const w = [...text].reduce((s, ch) => s + (ch === " " ? GL.cap * 0.28 : (GL.glyphs[ch]?.a ?? GL.cap * 0.5)), 0);
  const k = Math.min(cap / GL.cap, max / w);
  g.save();
  g.translate(x - (w * k) / 2, y + (GL.cap * k) / 2);
  g.scale(k, k);
  g.fillStyle = color;
  for (const ch of text) {
    const q = GL.glyphs[ch];
    if (q?.d) g.fill(new Path2D(q.d));
    g.translate(ch === " " ? GL.cap * 0.28 : (q?.a ?? GL.cap * 0.5), 0);
  }
  g.restore();
};
const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
const cached = <T,>(f: (k: string) => T) => {
  const m: Record<string, T> = {};
  return (k: string) => (m[k] ??= f(k));
};

// ---------------------------------------------------------------- reloj de pared «sol»
const handGeo = cached((k) => {
  const [l, w] = k.split("|").map(Number);
  const s = new THREE.Shape();
  s.moveTo(-w * 0.5, -l * 0.16);
  s.lineTo(w * 0.5, -l * 0.16);
  s.lineTo(w * 0.78, l * 0.62);
  s.lineTo(0, l);
  s.lineTo(-w * 0.78, l * 0.62);
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2 });
});
const rodGeo = once(() => new THREE.CylinderGeometry(0.022, 0.034, 1, 10).translate(0, 0.5, 0));
const ballGeo = once(() => new THREE.SphereGeometry(1, 22, 16));
export const Clock3D: React.FC<{ h: number; trail?: number; rays?: boolean; face?: string; rim?: string; hot?: string; glow?: number; grow?: number }> = ({ h, trail = 0, rays = true, face = RETRO.cream, rim = RETRO.brass, hot = RETRO.pink, glow = 0, grow = 1 }) => {
  const plate = usePhys(face, { roughness: 0.75, clearcoat: 0.15, envMapIntensity: 0.35 });
  const inner = usePhys("#B79B62", { roughness: 0.75, clearcoat: 0.15, envMapIntensity: 0.35 });
  const brass = usePhys(rim, { metalness: 0.75, roughness: 0.3 });
  const wood = usePhys(RETRO.wood, { roughness: 0.5 });
  const dark = usePhys(RETRO.ink, { roughness: 0.5 });
  const pink = useMemo(() => new THREE.MeshPhysicalMaterial({ color: hot, emissive: hot, roughness: 0.35, clearcoat: 1 }), [hot]);
  pink.emissiveIntensity = 0.25 + 0.6 * glow;
  const balls = useMemo(() => [RETRO.orange, RETRO.teal, RETRO.mustard, RETRO.pink].map((c) => phys(c, { roughness: 0.3, clearcoat: 1 })), []);
  const aM = -(h % 1) * PI * 2; // minutero
  const aH = -(h / 12) * PI * 2;
  const len = Math.min(PI * 1.7, Math.abs(trail));
  return (
    <group>
      {rays
        ? Array.from({ length: 24 }, (_, i) => {
            const l = (i % 2 ? 0.42 : 0.66) * grow;
            return (
              <group key={i} rotation={[0, 0, -(i / 24) * PI * 2]}>
                <mesh geometry={rodGeo()} material={i % 2 ? brass : wood} position={[0, 0.98, -0.02]} scale={[1, l, 1]} />
                <mesh geometry={ballGeo()} material={balls[(i >> 1) % 4]} position={[0, 0.98 + l, -0.02]} scale={i % 2 ? 0.05 : 0.082} />
              </group>
            );
          })
        : null}
      <mesh rotation={[PI / 2, 0, 0]} material={plate}>
        <cylinderGeometry args={[1, 1, 0.12, 72]} />
      </mesh>
      <mesh rotation={[PI / 2, 0, 0]} position={[0, 0, 0.012]} material={inner}>
        <cylinderGeometry args={[0.5, 0.5, 0.12, 60]} />
      </mesh>
      <mesh material={brass}>
        <torusGeometry args={[1.02, 0.07, 18, 90]} />
      </mesh>
      {Array.from({ length: 60 }, (_, i) => {
        const a = (i / 60) * PI * 2;
        const big = i % 5 === 0;
        const q = i % 15 === 0;
        return (
          <mesh key={i} position={[Math.sin(a) * (q ? 0.8 : big ? 0.83 : 0.88), Math.cos(a) * (q ? 0.8 : big ? 0.83 : 0.88), 0.066]} rotation={[0, 0, -a]} material={q ? pink : dark}>
            <boxGeometry args={[q ? 0.07 : big ? 0.05 : 0.014, q ? 0.24 : big ? 0.17 : 0.06, 0.025]} />
          </mesh>
        );
      })}
      {len > 0.04 ? (
        <mesh position={[0, 0, 0.082]} rotation={[0, 0, PI / 2 + aM + (trail > 0 ? 0 : -len)]}>
          <circleGeometry args={[0.84, 40, 0, len]} />
          <meshBasicMaterial color={hot} transparent opacity={0.3} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ) : null}
      <mesh geometry={handGeo("0.56|0.075")} material={dark} position={[0, 0, 0.09]} rotation={[0, 0, aH]} />
      <mesh geometry={handGeo("0.86|0.05")} material={dark} position={[0, 0, 0.13]} rotation={[0, 0, aM]} />
      <mesh rotation={[PI / 2, 0, 0]} position={[0, 0, 0.17]} material={pink}>
        <cylinderGeometry args={[0.085, 0.1, 0.07, 30]} />
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------- reloj de paletas
const FW = 768;
const FH = 640;
const flapTex = cached((k) =>
  tex(FW, FH, (g) => {
    const q = g.createLinearGradient(0, 0, 0, FH);
    q.addColorStop(0, "#2B2036");
    q.addColorStop(0.49, "#1C1427");
    q.addColorStop(0.51, "#251B31");
    q.addColorStop(1, "#150E1E");
    g.fillStyle = q;
    g.fillRect(0, 0, FW, FH);
    ink2D(g, k, FW / 2, FH / 2, FH * 0.7, "#E8D9B4", FW * 0.86);
    g.fillStyle = "rgba(0,0,0,0.75)";
    g.fillRect(0, FH / 2 - 4, FW, 8);
  }),
);
/** Mitad de una paleta: `up` = la de arriba. El origen queda en el eje de giro. */
const halfGeo = cached((k) => {
  const [w, h, up] = k.split("|").map(Number);
  const g = new THREE.PlaneGeometry(w, h / 2);
  g.translate(0, up ? h / 4 : -h / 4, 0);
  const uv = g.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * 0.5 + (up ? 0.5 : 0));
  return g;
});
export const Flip3D: React.FC<{ vals: string[]; v: number; unit?: string; color?: string; hot?: string; lit?: number }> = ({ vals, v, unit = "€", color = RETRO.orange, hot = RETRO.pink, lit = 0 }) => {
  const i = Math.max(0, Math.min(vals.length - 1, Math.floor(v + 1e-6)));
  const p = Math.min(1, Math.max(0, v - i));
  const [w, h] = [1.32, 1.1];
  const shell = useMemo(() => new RoundedBoxGeometry(2.72, 1.62, 0.6, 6, 0.24), []);
  const well = useMemo(() => new RoundedBoxGeometry(2.36, 1.26, 0.1, 4, 0.08), []);
  const body = usePhys(color, { roughness: 0.28, clearcoat: 1 });
  const dark = usePhys("#0F0A17", { roughness: 0.8, clearcoat: 0.1 });
  const steel = usePhys("#8B8792", { metalness: 0.9, roughness: 0.25 });
  const mats = useMemo(() => {
    const m: Record<string, THREE.MeshStandardMaterial> = {};
    for (const t of [...vals, unit]) m[t] = new THREE.MeshStandardMaterial({ map: flapTex(t), roughness: 0.6, side: THREE.DoubleSide, envMapIntensity: 0.35 });
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vals.join("|"), unit]);
  const bulb = useMemo(() => new THREE.MeshPhysicalMaterial({ color: hot, emissive: hot, roughness: 0.4 }), [hot]);
  bulb.emissiveIntensity = 0.3 + 0.7 * lit;
  const next = vals[Math.min(vals.length - 1, i + 1)];
  const cur = vals[i];
  const G = (up: 0 | 1, ww = w) => halfGeo(`${ww}|${h}|${up}`);
  const uw = 0.78;
  return (
    <group position={[0, 0.98, 0]}>
      <mesh geometry={shell} material={body} />
      <mesh geometry={well} material={dark} position={[0, 0, 0.27]} />
      {[-0.92, 0.92].map((x) => (
        <mesh key={x} material={steel} position={[x, -0.88, 0]} rotation={[0, 0, x > 0 ? 0.16 : -0.16]}>
          <cylinderGeometry args={[0.05, 0.03, 0.22, 16]} />
        </mesh>
      ))}
      <group position={[-0.44, 0, 0.335]}>
        <mesh geometry={G(1)} material={mats[p > 0 ? next : cur]} />
        <mesh geometry={G(0)} material={mats[cur]} />
        {p > 0 && p < 0.5 ? <mesh geometry={G(1)} material={mats[cur]} position={[0, 0, 0.012]} rotation={[p * PI, 0, 0]} /> : null}
        {p >= 0.5 ? <mesh geometry={G(0)} material={mats[next]} position={[0, 0, 0.012]} rotation={[-(1 - p) * PI, 0, 0]} /> : null}
      </group>
      <group position={[0.72, 0, 0.335]}>
        <mesh geometry={G(1, uw)} material={mats[unit]} />
        <mesh geometry={G(0, uw)} material={mats[unit]} />
      </group>
      {[-1.14, 0.25, 1.14].map((x) => (
        <mesh key={x} material={steel} position={[x, 0, 0.35]} rotation={[0, 0, PI / 2]}>
          <cylinderGeometry args={[0.035, 0.035, 0.06, 14]} />
        </mesh>
      ))}
      <mesh material={bulb} position={[1.16, 0.62, 0.3]}>
        <sphereGeometry args={[0.055, 18, 14]} />
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------- vinilo
const grooves = once(() =>
  tex(1024, 1024, (g) => {
    g.fillStyle = "#110D18";
    g.fillRect(0, 0, 1024, 1024);
    for (let r = 190; r < 500; r += 5) {
      const wide = r % 85 < 5;
      g.beginPath();
      g.arc(512, 512, r, 0, PI * 2);
      g.lineWidth = wide ? 5 : 1.6;
      g.strokeStyle = wide ? "#06040A" : `rgba(150,140,175,${0.16 + 0.2 * random(`gr${r}`)})`;
      g.stroke();
    }
    for (const a of [0.5, 0.5 + PI]) {
      const q = g.createConicGradient(a, 512, 512);
      q.addColorStop(0, "rgba(255,255,255,0)");
      q.addColorStop(0.06, "rgba(255,255,255,0.3)");
      q.addColorStop(0.12, "rgba(255,255,255,0)");
      q.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = q;
      g.beginPath();
      g.arc(512, 512, 505, 0, PI * 2);
      g.fill();
    }
  }),
);
const labelTex = cached((k) =>
  tex(512, 512, (g) => {
    const [c, t] = k.split("|");
    g.fillStyle = c;
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "rgba(20,10,28,0.8)";
    g.lineWidth = 12;
    g.beginPath();
    g.arc(256, 256, 226, 0, PI * 2);
    g.stroke();
    ink2D(g, t, 256, 128, 92, "#1B0C22", 300);
    g.fillStyle = "rgba(20,10,28,0.75)";
    [344, 372].forEach((y, i) => g.fillRect(256 - [90, 60][i], y, [180, 120][i], 12));
  }),
);
export const Vinyl3D: React.FC<{ spin?: number; label?: string; text?: string }> = ({ spin = 0, label = RETRO.orange, text = "LOOP" }) => {
  const [disc, lab] = useMemo(() => [new THREE.MeshPhysicalMaterial({ map: grooves(), roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4, envMapIntensity: 0.4 }), new THREE.MeshPhysicalMaterial({ map: labelTex(`${label}|${text}`), roughness: 0.6, envMapIntensity: 0.4 })], [label, text]);
  const edge = usePhys("#0B0810", { roughness: 0.4 });
  return (
    <group>
      <mesh rotation={[PI / 2, 0, 0]} material={edge}>
        <cylinderGeometry args={[0.82, 0.82, 0.03, 72]} />
      </mesh>
      <group rotation={[0, 0, -spin]}>
        {[1, -1].map((s) => (
          <group key={s} rotation={[0, s > 0 ? 0 : PI, 0]}>
            <mesh material={disc} position={[0, 0, 0.0165]}>
              <circleGeometry args={[0.815, 72]} />
            </mesh>
            <mesh material={lab} position={[0, 0, 0.021]}>
              <circleGeometry args={[0.29, 48]} />
            </mesh>
            <mesh material={edge} position={[0, 0, 0.024]}>
              <circleGeometry args={[0.028, 20]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- fundas (dibujos propios)
const P = RETRO;
const sleeveTex = cached((k) =>
  tex(768, 768, (g) => {
    const n = Number(k);
    const fill = (c: string) => {
      g.fillStyle = c;
      g.fillRect(0, 0, 768, 768);
    };
    if (n === -1) {
      // espiral: el bucle
      fill(P.deep);
      const cs = [P.orange, P.deep, P.pink, P.deep, P.mustard, P.deep, P.cream, P.deep];
      for (let i = 0; i < 13; i++) {
        g.save();
        g.translate(384, 470);
        g.rotate(i * 0.34);
        g.fillStyle = cs[i % cs.length];
        g.beginPath();
        g.ellipse(0, 0, 520 - i * 40, 470 - i * 36, 0, 0, PI * 2);
        g.fill();
        g.restore();
      }
      g.fillStyle = P.ink;
      g.fillRect(0, 0, 768, 178);
      ink2D(g, "DEATHLOOP", 384, 92, 118, P.cream, 690);
      return;
    }
    const [a, b, c, d] = [
      [P.orange, P.cream, P.teal, P.ink],
      [P.teal, P.mustard, P.cream, P.deep],
      [P.mustard, P.ink, P.orange, P.cream],
      [P.pink, P.cream, P.ink, P.mustard],
      [P.cream, P.orange, P.pink, P.teal],
      [P.deep, P.pink, P.mustard, P.cream],
    ][n % 6];
    fill(a);
    if (n % 6 === 0) {
      for (let i = 0; i < 12; i++) {
        g.fillStyle = i % 2 ? b : a;
        g.beginPath();
        g.moveTo(384, 560);
        g.arc(384, 560, 900, PI + (i / 12) * PI, PI + ((i + 1) / 12) * PI);
        g.fill();
      }
      g.fillStyle = c;
      g.beginPath();
      g.arc(384, 560, 150, PI, 0);
      g.fill();
      g.fillStyle = d;
      g.fillRect(0, 560, 768, 208);
    } else if (n % 6 === 1) {
      [330, 260, 190, 120, 56].forEach((r, i) => {
        g.fillStyle = [b, d, c, a, b][i];
        g.beginPath();
        g.arc(384, 350, r, 0, PI * 2);
        g.fill();
      });
    } else if (n % 6 === 2) {
      [b, c, d].forEach((q, i) => {
        g.strokeStyle = q;
        g.lineWidth = 74;
        g.beginPath();
        g.moveTo(-60, 250 + i * 120);
        g.bezierCurveTo(230, -60 + i * 120, 480, 640 + i * 120, 830, 240 + i * 120);
        g.stroke();
      });
    } else if (n % 6 === 3) {
      for (let y = 0; y < 4; y++)
        for (let x = 0; x < 4; x++) {
          g.fillStyle = [b, c, d][(x + y * 2) % 3];
          g.beginPath();
          g.arc(96 + x * 192, 96 + y * 192, 82, 0, PI * 2);
          g.fill();
        }
    } else if (n % 6 === 4) {
      for (let i = 0; i < 8; i++) {
        g.save();
        g.translate(384, 384);
        g.rotate((i / 8) * PI * 2);
        g.fillStyle = i % 2 ? b : c;
        g.beginPath();
        g.ellipse(0, -190, 86, 170, 0, 0, PI * 2);
        g.fill();
        g.restore();
      }
      g.fillStyle = d;
      g.beginPath();
      g.arc(384, 384, 84, 0, PI * 2);
      g.fill();
    } else {
      [b, c, d].forEach((q, i) => {
        g.fillStyle = q;
        g.beginPath();
        g.moveTo(0, 220 + i * 170);
        g.lineTo(768, 40 + i * 170);
        g.lineTo(768, 130 + i * 170);
        g.lineTo(0, 310 + i * 170);
        g.fill();
      });
    }
    g.strokeStyle = "rgba(20,10,28,0.35)";
    g.lineWidth = 14;
    g.strokeRect(7, 7, 754, 754);
  }),
);
const sleeveGeo = once(() => new RoundedBoxGeometry(1.7, 1.7, 0.045, 2, 0.015));
export const Sleeve3D: React.FC<{ k: number }> = ({ k }) => {
  const paper = usePhys("#B8AB8A", { roughness: 0.85, clearcoat: 0.1, envMapIntensity: 0.35 });
  const face = useMemo(() => new THREE.MeshPhysicalMaterial({ map: sleeveTex(String(k)), roughness: 0.6, clearcoat: 0.35, envMapIntensity: 0.4 }), [k]);
  return (
    <group>
      <mesh geometry={sleeveGeo()} material={paper} />
      {[1, -1].map((s) => (
        <mesh key={s} material={face} position={[0, 0, s * 0.0245]} rotation={[0, s > 0 ? 0 : PI, 0]}>
          <planeGeometry args={[1.66, 1.66]} />
        </mesh>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- caja de discos
/** `n` fundas y, detrás de todas, la de la espiral. Las fundas se vencen hacia delante según `p`; `pick` levanta la buscada y saca su disco (`out`). */
export const Crate3D: React.FC<{ n?: number; p?: number; pick?: number; out?: number; spin?: number; label?: string }> = ({ n = 6, p = 0, pick = 0, out = 0, spin = 0, label = "BIBLIOTECA" }) => {
  const wood = usePhys("#6E3F20", { roughness: 0.65, clearcoat: 0.2 });
  const woodL = usePhys("#8C5630", { roughness: 0.65, clearcoat: 0.2 });
  const pale = usePhys(RETRO.cream, { roughness: 0.6, envMapIntensity: 0.45 });
  const [W, D] = [2.02, 1.7];
  const slat = (y: number, z: number, ry = 0, x = 0, w = W) => (
    <mesh key={`${y}${z}${x}`} material={woodL} position={[x, y, z]} rotation={[0, ry, 0]}>
      <boxGeometry args={[w, 0.25, 0.07]} />
    </mesh>
  );
  const lean = (t: number) => -0.2 + 0.62 * t; // inclinada hacia atrás → vencida hacia delante
  return (
    <group>
      <mesh material={wood} position={[0, 0.04, 0]}>
        <boxGeometry args={[W, 0.08, D]} />
      </mesh>
      {[0.2, 0.5, 0.8].flatMap((y) => [slat(y, D / 2), slat(y, -D / 2), slat(y, 0, PI / 2, -W / 2, D), slat(y, 0, PI / 2, W / 2, D)])}
      {[-1, 1].flatMap((a) => [-1, 1].map((b) => (
        <mesh key={`${a}${b}`} material={wood} position={[a * (W / 2 - 0.05), 0.48, b * (D / 2 - 0.05)]}>
          <boxGeometry args={[0.1, 0.96, 0.1]} />
        </mesh>
      )))}
      <Text3D text={label} mode="none" material={pale} size={0.17} depth={0.03} bevel={0.006} position={[0, 0.5, D / 2 + 0.06]} />
      {Array.from({ length: n }, (_, i) => {
        const t = Math.min(1, Math.max(0, p - i));
        const e = t * t * (3 - 2 * t);
        const z = 0.36 - i * 0.12 + e * (0.2 - i * 0.012);
        return (
          <group key={i} position={[0.02 * (i % 2 ? 1 : -1), 0.1, z]} rotation={[lean(e), 0, 0.012 * (i % 3) - 0.012]}>
            <group position={[0, 0.86 + 0.12 * Math.sin(e * PI), 0]}>
              <Sleeve3D k={i} />
            </group>
          </group>
        );
      })}
      <group position={[0, 0.1 + 1.02 * pick, -0.46 + 0.62 * pick]} rotation={[-0.2 * (1 - pick), 0, 0]} scale={1 + 0.12 * pick}>
        <group position={[0, 0.86, 0]}>
          <Sleeve3D k={-1} />
          {out > 0 ? (
            <group position={[0.84 * out, 0.03, -0.045]}>
              <Vinyl3D spin={spin} label={RETRO.orange} />
            </group>
          ) : null}
        </group>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- fichas de objetivos
const targetTex = cached((k) =>
  tex(576, 742, (g) => {
    const n = Number(k);
    const bg = [P.orange, P.teal, P.mustard, P.pink][n % 4];
    g.fillStyle = bg;
    g.fillRect(0, 0, 576, 742);
    g.save();
    g.globalAlpha = 0.2;
    for (let i = 0; i < 16; i += 2) {
      g.fillStyle = P.ink;
      g.beginPath();
      g.moveTo(288, 330);
      g.arc(288, 330, 800, (i / 16) * PI * 2, ((i + 1) / 16) * PI * 2);
      g.fill();
    }
    g.restore();
    // silueta con antifaz (dibujo propio)
    g.fillStyle = P.ink;
    g.beginPath();
    g.moveTo(70, 620);
    g.bezierCurveTo(80, 470, 190, 452, 236, 430);
    g.lineTo(236, 380);
    g.lineTo(340, 380);
    g.lineTo(340, 430);
    g.bezierCurveTo(386, 452, 496, 470, 506, 620);
    g.fill();
    g.beginPath();
    g.ellipse(288, 268, 112, 142, 0, 0, PI * 2);
    g.fill();
    if (n % 4 === 1) {
      g.fillRect(150, 150, 276, 26);
      g.fillRect(196, 66, 184, 96);
    } else if (n % 4 === 2) {
      g.beginPath();
      g.arc(288, 176, 134, PI, 0);
      g.fill();
    } else if (n % 4 === 3) {
      [-1, 0, 1].forEach((s) => {
        g.beginPath();
        g.moveTo(288 + s * 82 - 44, 150);
        g.lineTo(288 + s * 82, 56);
        g.lineTo(288 + s * 82 + 44, 150);
        g.fill();
      });
    }
    g.fillStyle = P.cream;
    g.beginPath();
    g.ellipse(288, 256, 104, 46, 0, 0, PI * 2);
    g.fill();
    g.fillStyle = P.ink;
    [-1, 1].forEach((s) => {
      g.beginPath();
      g.ellipse(288 + s * 46, 256, 27, 18, s * 0.18, 0, PI * 2);
      g.fill();
    });
    g.fillStyle = P.ink;
    g.fillRect(0, 612, 576, 130);
    ink2D(g, `OBJETIVO ${n + 1}`, 288, 678, 70, P.cream, 500);
  }),
);
export const Target3D: React.FC<{ n: number; x?: number; lit?: number }> = ({ n, x = 0, lit = 0 }) => {
  const geo = useMemo(() => new RoundedBoxGeometry(0.98, 1.24, 0.07, 3, 0.03), []);
  const frame = usePhys("#2A2033", { roughness: 0.45 });
  const face = useMemo(() => new THREE.MeshStandardMaterial({ map: targetTex(String(n)), roughness: 0.6, envMapIntensity: 0.4 }), [n]);
  face.color.setScalar(1 - 0.5 * Math.min(1, x) + 0.4 * lit);
  const red = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#E8231C", emissive: "#C01810", emissiveIntensity: 0.55, roughness: 0.35, clearcoat: 1 }), []);
  const bar = (r: number, k: number) => {
    const q = Math.min(1, Math.max(0, k));
    return q > 0.02 ? (
      <group rotation={[0, 0, r]}>
        <mesh material={red} position={[-0.68 * (1 - q), 0, 0.075]} scale={[q, 1, 1]}>
          <boxGeometry args={[1.36, 0.13, 0.05]} />
        </mesh>
      </group>
    ) : null;
  };
  return (
    <group>
      <mesh geometry={geo} material={frame} />
      <mesh material={face} position={[0, 0, 0.0365]}>
        <planeGeometry args={[0.9, 1.16]} />
      </mesh>
      {bar(0.86, x * 2)}
      {bar(-0.86, x * 2 - 1)}
    </group>
  );
};

// ---------------------------------------------------------------- estudio en miniatura
export const Studio3D: React.FC<{ sign?: string[]; on?: number; color?: string; hot?: string }> = ({ sign = ["ARKANE", "LYON"], on = 1, color = "#7F7A72", hot = "#12666F" }) => {
  const wall = usePhys(color, { roughness: 0.85, clearcoat: 0.08, envMapIntensity: 0.45 });
  const wall2 = usePhys("#5F5A58", { roughness: 0.85, clearcoat: 0.08, envMapIntensity: 0.45 });
  const base = usePhys("#33403A", { roughness: 0.9, clearcoat: 0.05 });
  const path = usePhys("#8A8172", { roughness: 0.9, clearcoat: 0.05 });
  const steel = usePhys("#3A3645", { metalness: 0.7, roughness: 0.4 });
  const tree = usePhys("#2E6B4F", { roughness: 0.8, clearcoat: 0.1 });
  const glass = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  glass.color.set("#E8A94C").multiplyScalar(0.35 + 0.62 * on);
  const glass2 = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  glass2.color.set("#3C8E96").multiplyScalar(0.4 + 0.5 * on);
  const letters = useMemo(() => new THREE.MeshPhysicalMaterial({ color: hot, emissive: hot, roughness: 0.35, clearcoat: 1 }), [hot]);
  letters.emissiveIntensity = 0.1 * on;
  const slab = useMemo(() => new RoundedBoxGeometry(2.7, 0.14, 1.8, 4, 0.06), []);
  const fit = (t: string, s: number, m: number) => Math.min(1, m / textGeo(t, { size: s, depth: 0.09, bevel: 0.012 }).w);
  return (
    <group>
      <mesh geometry={slab} material={base} position={[0, 0.07, 0]} />
      <mesh material={path} position={[0.1, 0.145, 0.62]}>
        <boxGeometry args={[0.34, 0.02, 0.56]} />
      </mesh>
      {/* tres cuerpos escalonados de hormigón */}
      <mesh material={wall} position={[-0.1, 0.62, -0.08]}>
        <boxGeometry args={[1.9, 0.96, 0.9]} />
      </mesh>
      <mesh material={wall2} position={[0.42, 1.22, -0.14]}>
        <boxGeometry args={[1.3, 0.34, 0.84]} />
      </mesh>
      <mesh material={wall2} position={[-0.86, 0.86, 0.1]}>
        <boxGeometry args={[0.44, 1.44, 0.72]} />
      </mesh>
      {[-0.42, -0.02, 0.38].map((x, i) => (
        <mesh key={x} material={i === 1 ? glass2 : glass} position={[x, 0.86, 0.376]}>
          <planeGeometry args={[0.33, 0.34]} />
        </mesh>
      ))}
      {[-0.42, 0.52].map((x) => (
        <mesh key={x} material={x > 0 ? glass2 : glass} position={[x, 0.42, 0.376]}>
          <planeGeometry args={[0.33, 0.3]} />
        </mesh>
      ))}
      <mesh material={steel} position={[0.1, 0.36, 0.38]}>
        <boxGeometry args={[0.36, 0.46, 0.04]} />
      </mesh>
      {Array.from({ length: 4 }, (_, i) => (
        <mesh key={i} material={glass} position={[0.0 + i * 0.28, 1.23, 0.286]}>
          <planeGeometry args={[0.2, 0.16]} />
        </mesh>
      ))}
      {[0.44, 0.74, 1.04, 1.34].map((y) => (
        <mesh key={y} material={y === 0.74 ? glass2 : glass} position={[-0.86, y, 0.466]}>
          <planeGeometry args={[0.24, 0.15]} />
        </mesh>
      ))}
      {/* rótulo en la azotea */}
      {[-0.32, 0.42, 1.0].map((x) => (
        <mesh key={x} material={steel} position={[x * 0.9 + 0.1, 1.62, -0.1]}>
          <cylinderGeometry args={[0.022, 0.022, 0.5, 10]} />
        </mesh>
      ))}
      <group position={[0.4, sign.length > 1 ? 1.76 : 1.7, 0.02]}>
        {sign.map((t, i) => (
          <Text3D key={t} text={t} mode="none" material={letters} size={0.29} depth={0.09} bevel={0.012} scale={fit(t, 0.29, 1.5)} position={[0, ((sign.length - 1) / 2 - i) * 0.37 + 0.12, 0]} />
        ))}
      </group>
      {[[-1.12, 0.62, 0.2], [1.12, 0.5, 0.24], [1.06, -0.4, 0.28], [-1.14, -0.5, 0.24]].map(([x, z, s], i) => (
        <group key={i} position={[x, 0.14, z]}>
          <mesh material={steel} position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.02, 0.026, 0.18, 8]} />
          </mesh>
          <mesh material={tree} position={[0, 0.16 + s, 0]}>
            <coneGeometry args={[s * 0.72, s * 2, 12]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- cuerda
export const Rope3D: React.FC<{ a: V3; b: V3; sag?: number; r?: number; color?: string; vib?: number }> = ({ a, b, sag = 0.4, r = 0.04, color = "#A98247", vib = 0 }) => {
  const m = usePhys(color, { roughness: 0.75, clearcoat: 0.1 });
  const key = [...a, ...b, sag, vib].map((x) => x.toFixed(3)).join();
  const geos = useMemo(() => {
    const at = (t: number, off: number, ph: number) => {
      const s = 4 * t * (1 - t);
      const w = t * 46 + ph;
      return new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * s + vib * Math.sin(t * PI * 3) + Math.cos(w) * off, a[2] + (b[2] - a[2]) * t + Math.sin(w) * off);
    };
    return [0, PI].map((ph) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 90 }, (_, i) => at(i / 89, r * 0.72, ph))), 178, r, 8));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, r]);
  return (
    <>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g} material={m} />
      ))}
    </>
  );
};

// ---------------------------------------------------------------- espiral
const spiralGeo = once(() => {
  const pts = Array.from({ length: 150 }, (_, i) => {
    const t = i / 149;
    const a = t * PI * 6.4;
    const q = 0.06 + 0.86 * t;
    return new THREE.Vector3(Math.cos(a) * q, Math.sin(a) * q, 0);
  });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 300, 0.075, 12);
});
export const Spiral3D: React.FC<{ color?: string; spin?: number }> = ({ color = RETRO.orange, spin = 0 }) => {
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: 0.28, roughness: 0.35, clearcoat: 1 }), [color]);
  return <mesh geometry={spiralGeo()} material={m} rotation={[0, 0, spin]} scale={[1, 1, 0.7]} />;
};
