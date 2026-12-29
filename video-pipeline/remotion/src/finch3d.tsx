/**
 * KIT 3D «PINZÓN ESPÍA» — módulos ocultos, programas espía, privacidad, rastreo, «te estaban mirando».
 *   Finch3D     pinzón mecánico de cuerda. `open` 0-1 (abre las alas), `flap` (aleteo, rad), `look`/`nod`/`tilt` (cabeza), `beak` 0-1, `eye` 0-1 (luz),
 *               `legs` 0-1 (1 = de pie, 0 = recogidas en vuelo), `wind` (giro de la llave), `fan` 0-1 (cola)      patas en y = 0, ~1,5 de alto, mira a +z
 *   ScanCone3D  haz de escáner de `from` a `to` (radio `r` en el destino), con anillos que avanzan
 *   AppBox3D    la app por fuera: caja con el logo real en la puerta (`open` 0-1); dentro, nido de cables           base en y = 0, 1,9 de lado, puerta a +z
 *   Laptop3D    portátil: `on` 0-1, `scan` 0-1 (línea que baja por la pantalla), hijos dibujados en la pantalla      base en y = 0, 2,3 de ancho
 *   Cage3D      jaula de latón: `door` 0-1 (puertecita de delante)                                                   base en y = 0, radio 0,8, ~2,2 de alto
 *   Quill3D     pluma suelta (larga en x)                                                                            centrada, 1 de largo
 */
import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V3 } from "./models3d";
import { BrandLogo3D } from "./props3d";

const PI = Math.PI;
const D = PI / 180;
const once = <T,>(f: () => T) => {
  let v: T | null = null;
  return () => (v ??= f());
};
const usePhys = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => useMemo(() => new THREE.MeshPhysicalMaterial({ color, roughness: 0.45, clearcoat: 0.5, envMapIntensity: 0.75, ...o }), [color]);
const useLit = (color: string, k = 1) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  m.color.set(color).multiplyScalar(k);
  return m;
};
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ss = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const rrect = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  const [x, y] = [-w / 2, -h / 2];
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
};

export const FINCH = { dark: "#3F2412", back: "#74421D", mid: "#A85F28", light: "#CC8A4A", belly: "#D7A778", cream: "#E2C6A0", beak: "#EDA431", brass: "#E0A03A" };

// ---------------------------------------------------------------- plumas
const quillGeo = once(() => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.022);
  s.bezierCurveTo(0.12, -0.09, 0.4, -0.115, 0.72, -0.1);
  s.bezierCurveTo(0.9, -0.085, 1, -0.05, 1, 0);
  s.bezierCurveTo(1, 0.05, 0.9, 0.085, 0.72, 0.1);
  s.bezierCurveTo(0.4, 0.115, 0.12, 0.09, 0, 0.022);
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.007, bevelSize: 0.008, bevelSegments: 2, curveSegments: 12 });
});
const shaftGeo = once(() => new THREE.BoxGeometry(0.9, 0.012, 0.034).translate(0.45, 0, 0.006));
export const Quill3D: React.FC<{ color?: string; shaft?: string }> = ({ color = FINCH.mid, shaft = FINCH.cream }) => {
  const m = usePhys(color, { roughness: 0.62, clearcoat: 0.2 });
  const c = usePhys(shaft, { roughness: 0.6 });
  return (
    <group position={[-0.5, 0, 0]}>
      <mesh geometry={quillGeo()} material={m} />
      <mesh geometry={shaftGeo()} material={c} />
    </group>
  );
};

// ---------------------------------------------------------------- cuerpo
/** Superficie por secciones: [y, z, rx, ry] a lo largo de la espalda; color según la altura de cada punto. */
const loft = (pts: [number, number, number, number][], tone: (k: number, t: number) => THREE.Color, N = 44, M = 40) => {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => V(0, p[0], p[1])), false, "catmullrom", 0.5);
  const r = new THREE.CatmullRomCurve3(pts.map((p) => V(p[2], p[3], 0)), false, "catmullrom", 0.5);
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const C = c.getPoint(t);
    const T = c.getTangent(t);
    const R = r.getPoint(t);
    for (let j = 0; j <= M; j++) {
      const a = (j / M) * PI * 2;
      const [ca, sa] = [Math.cos(a), Math.sin(a)];
      pos.push(ca * R.x, C.y + T.z * sa * R.y, C.z - T.y * sa * R.y);
      const q = tone(sa, t);
      col.push(q.r, q.g, q.b);
    }
  }
  for (let i = 0; i < N; i++)
    for (let j = 0; j < M; j++) {
      const a = i * (M + 1) + j;
      const b = a + M + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};
const K = (h: string) => new THREE.Color(h);
const bodyGeo = once(() => {
  const [bk, md, bl, cr] = [K(FINCH.back), K(FINCH.mid), K(FINCH.belly), K(FINCH.light)];
  return loft(
    [
      [0.5, -0.74, 0.02, 0.02],
      [0.52, -0.6, 0.13, 0.11],
      [0.56, -0.34, 0.28, 0.25],
      [0.64, -0.04, 0.38, 0.36],
      [0.78, 0.22, 0.4, 0.39],
      [0.98, 0.38, 0.32, 0.33],
      [1.16, 0.42, 0.22, 0.24],
    ],
    (k, t) => bl.clone().lerp(cr, ss(-0.75, -0.2, k + 0.25 * t)).lerp(md, ss(-0.1, 0.35, k)).lerp(bk, ss(0.35, 0.8, k)),
  );
});
const headGeo = once(() => {
  const g = new THREE.SphereGeometry(0.31, 48, 36);
  const p = g.getAttribute("position");
  const [cap, ck, th] = [K(FINCH.dark), K(FINCH.mid), K(FINCH.belly)];
  const col: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const [y, z] = [p.getY(i) / 0.31, p.getZ(i) / 0.31];
    const q = th.clone().lerp(ck, ss(-0.55, -0.2, y)).lerp(cap, ss(0.3, 0.42, y + 0.16 * z));
    col.push(q.r, q.g, q.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return g;
});
const beakGeo = once(() => {
  const half = (s: number, h: number) => new THREE.ConeGeometry(0.135, h, 28, 1, false, s, PI).rotateX(PI / 2).translate(0, 0, h / 2).scale(1, 0.95, 1);
  return { up: half(PI / 2, 0.29), low: half(-PI / 2, 0.24) };
});
/** Plumas del ala: [arranque en el brazo, ángulo abierta, ángulo plegada, largo, ancho, color, capa]. */
const WING = once(() => {
  const out: { u: number; a: number; b: number; l: number; w: number; c: "dark" | "back" | "light" | "cream"; z: number }[] = [];
  for (let i = 0; i < 8; i++) out.push({ u: 0.5 - i * 0.03, a: (6 + i * 8) * D, b: (84 - i * 1.6) * D, l: 0.98 - i * 0.045, w: 0.92, c: "dark", z: -0.03 + i * 0.006 });
  for (let i = 0; i < 6; i++) out.push({ u: 0.27 - i * 0.05, a: (69 + i * 6) * D, b: (76 - i * 2) * D, l: 0.64 - i * 0.022, w: 1.05, c: "back", z: 0.012 + i * 0.005 });
  for (let i = 0; i < 8; i++) out.push({ u: 0.48 - i * 0.065, a: (24 + i * 10) * D, b: (80 - i * 3) * D, l: 0.4, w: 0.98, c: "cream", z: 0.05 + i * 0.004 });
  for (let i = 0; i < 8; i++) out.push({ u: 0.47 - i * 0.064, a: (28 + i * 10) * D, b: (78 - i * 3) * D, l: 0.3, w: 1.1, c: "light", z: 0.075 + i * 0.004 });
  return out;
});
const ringGeo = once(() => new THREE.TorusGeometry(0.078, 0.018, 12, 36));
const eyeQ = (s: number) => new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), V(s * 0.8, 0.16, 0.6).normalize());
const EYES = once(() => [-1, 1].map((s) => ({ p: V(s * 0.8, 0.16, 0.6).normalize().multiplyScalar(0.292), q: eyeQ(s) })));

export const Finch3D: React.FC<{ open?: number; flap?: number; look?: number; nod?: number; tilt?: number; beak?: number; eye?: number; eyeColor?: string; legs?: number; wind?: number; fan?: number; pitch?: number }> = ({
  open = 0,
  flap = 0,
  look = 0,
  nod = 0,
  tilt = 0,
  beak = 0,
  eye = 1,
  eyeColor = "#58B4FF",
  legs = 1,
  wind,
  fan = 0.3,
  pitch = 0,
}) => {
  const f = useCurrentFrame();
  const skin = useMemo(() => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.8, side: THREE.DoubleSide }), []);
  const mats = {
    dark: usePhys(FINCH.dark, { roughness: 0.6, clearcoat: 0.25 }),
    back: usePhys(FINCH.back, { roughness: 0.6, clearcoat: 0.25 }),
    light: usePhys(FINCH.light, { roughness: 0.6, clearcoat: 0.25 }),
    cream: usePhys(FINCH.cream, { roughness: 0.65, clearcoat: 0.2 }),
  };
  const bk = usePhys(FINCH.beak, { roughness: 0.35, clearcoat: 0.9, side: THREE.DoubleSide });
  const brass = usePhys(FINCH.brass, { metalness: 0.55, roughness: 0.28, clearcoat: 0.8 });
  const steel = usePhys("#6B5140", { metalness: 0.4, roughness: 0.4 });
  const black = usePhys("#07090F", { roughness: 0.12, clearcoat: 1 });
  const lit = useLit(eyeColor, 0.25 + 0.95 * eye);
  const spark = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffffff" }), []);
  const blink = f % 83 > 79 ? 0.15 : 1;
  const roll = mix(-1.32, 0.12, open) + flap * open;
  const b = beakGeo();
  return (
    <group position={[0, 0.62, 0]} rotation={[pitch, 0, 0]}>
      <group position={[0, -0.62, 0]}>
        <mesh geometry={bodyGeo()} material={skin} />
        {/* alas */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * mix(0.33, 0.27, open), mix(0.98, 0.94, open), 0.2]} scale={[s, 1, 1]}>
            <group rotation={[0, 0, roll]}>
              <group rotation={[-PI / 2, 0, mix(-0.1, 0, open)]}>
                {WING().map((q, i) => (
                  <mesh key={i} geometry={quillGeo()} material={mats[q.c]} position={[q.u * mix(0.5, 1, open), mix(0.02, 0, open), q.z]} rotation={[0, 0, mix(q.b, q.a, open)]} scale={[q.l * mix(0.86, 1, open), q.w * mix(0.85, 1, open), 1]} />
                ))}
              </group>
            </group>
          </group>
        ))}
        {/* cola */}
        <group position={[0, 0.51, -0.5]} rotation={[-PI / 2 - 0.12, 0, 0]}>
          {[-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((k, i) => (
            <mesh key={i} geometry={quillGeo()} material={i % 2 ? mats.back : mats.dark} position={[0.03 * k, 0, 0.012 * (3 - Math.abs(k))]} rotation={[0, 0, PI / 2 - k * (0.035 + 0.17 * fan)]} scale={[0.72 - 0.03 * Math.abs(k), 0.72, 1]} />
          ))}
        </group>
        {/* llave de cuerda */}
        <group position={[0, 1.04, 0.02]} rotation={[-0.62, 0, 0]}>
          <mesh position={[0, 0.12, 0]} material={brass}>
            <cylinderGeometry args={[0.028, 0.04, 0.24, 18]} />
          </mesh>
          <group position={[0, 0.33, 0]} rotation={[0, wind ?? f / 7, 0]}>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * 0.115, 0, 0]} material={brass}>
                <torusGeometry args={[0.095, 0.034, 14, 36]} />
              </mesh>
            ))}
            <mesh material={brass}>
              <sphereGeometry args={[0.05, 18, 14]} />
            </mesh>
          </group>
        </group>
        {/* cabeza */}
        <group position={[0, 1.2, 0.44]} rotation={[nod, look, tilt, "YXZ"]}>
          <group position={[0, 0.06, 0.04]}>
            <mesh geometry={headGeo()} material={skin} />
            <mesh geometry={b.up} material={bk} position={[0, 0, 0.23]} rotation={[-0.34 * beak, 0, 0]} />
            <mesh geometry={b.low} material={bk} position={[0, 0, 0.23]} rotation={[0.42 * beak, 0, 0]} />
            {EYES().map((e, i) => (
              <group key={i} position={e.p} quaternion={e.q}>
                <mesh material={black} scale={[1, blink, 0.7]}>
                  <sphereGeometry args={[0.066, 24, 18]} />
                </mesh>
                <mesh geometry={ringGeo()} material={lit} />
                <mesh position={[0, 0, 0.045]} material={lit} scale={[1, blink, 1]}>
                  <circleGeometry args={[0.026, 20]} />
                </mesh>
                <mesh position={[0.022, 0.026, 0.05]} material={spark}>
                  <circleGeometry args={[0.012, 12]} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
        {/* piloto del pecho */}
        <group position={[0, 0.79, 0.615]} rotation={[0.22, 0, 0]}>
          <mesh material={brass}>
            <torusGeometry args={[0.07, 0.018, 12, 32]} />
          </mesh>
          <mesh material={lit} position={[0, 0, 0.004]}>
            <circleGeometry args={[0.055, 24]} />
          </mesh>
        </group>
        {/* patas */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.15, 0.44, 0.06]} rotation={[mix(-1.5, 0, legs), 0, 0]} scale={mix(0.7, 1, legs)}>
            <mesh position={[0, -0.2, 0]} material={steel}>
              <cylinderGeometry args={[0.022, 0.026, 0.42, 14]} />
            </mesh>
            <group position={[0, -0.41, 0]}>
              {[-0.55, 0, 0.55, PI].map((a) => (
                <mesh key={a} rotation={[0, a, 0]} material={steel}>
                  <boxGeometry args={[0.034, 0.034, a === PI ? 0.3 : 0.42]} />
                </mesh>
              ))}
            </group>
          </group>
        ))}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- haz de escáner
export const ScanCone3D: React.FC<{ from: V3; to: V3; r?: number; color?: string; on?: number; rings?: number }> = ({ from, to, r = 0.5, color = "#3FA2FF", on = 1, rings = 3 }) => {
  const f = useCurrentFrame();
  const { q, L } = useMemo(() => {
    const d = V(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    return { L: d.length(), q: new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), d.clone().normalize()) };
  }, [from.join(), to.join()]);
  if (on <= 0) return null;
  return (
    <group position={from} quaternion={q}>
      <mesh position={[0, -L / 2, 0]} renderOrder={5}>
        <cylinderGeometry args={[0.02, r, L, 48, 1, true]} />
        <meshBasicMaterial color={color} transparent opacity={0.26 * on} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      {Array.from({ length: rings }, (_, i) => {
        const t = (f / 16 + i / rings) % 1;
        return (
          <mesh key={i} position={[0, -L * t, 0]} rotation={[PI / 2, 0, 0]} scale={Math.max(0.03, r * t)} renderOrder={6}>
            <ringGeometry args={[0.93, 1, 48]} />
            <meshBasicMaterial color="#BFE2FF" transparent opacity={0.75 * on * Math.sin(PI * Math.min(1, t * 1.05))} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- caja de la app
const BOX = 1.9;
const boxGeo = once(() => {
  const wall = rrect(BOX, BOX, 0.44);
  wall.holes.push(rrect(BOX - 0.24, BOX - 0.24, 0.33));
  const ex = (s: THREE.Shape, d: number, b: number) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 20 });
  return { wall: ex(wall, 0.92, 0.03).translate(0, 0, -0.5), back: ex(rrect(BOX - 0.1, BOX - 0.1, 0.4), 0.04, 0.01).translate(0, 0, -0.5), door: ex(rrect(BOX, BOX, 0.44), 0.09, 0.035).translate(BOX / 2, 0, 0) };
});
const NEST = once(() => {
  const out: { r: number; t: number; y: number; rx: number; rz: number; c: number }[] = [];
  for (let i = 0; i < 15; i++) out.push({ r: 0.5 + 0.17 * Math.sin(i * 2.3), t: 0.016 + 0.008 * ((i * 7) % 3), y: 0.016 * i, rx: 0.16 * Math.sin(i * 1.7), rz: 0.16 * Math.cos(i * 2.9), c: i % 3 });
  return out;
});
/** Nido de cables (centrado, radio ~0,65). */
export const Nest3D: React.FC = () => {
  const c = [usePhys("#C8752E", { metalness: 0.5, roughness: 0.35 }), usePhys("#1D3E86", { roughness: 0.4 }), usePhys("#2A2F3E", { roughness: 0.5 })];
  return (
    <group>
      {NEST().map((n, i) => (
        <mesh key={i} position={[0, n.y, 0]} rotation={[PI / 2 + n.rx, n.rz, 0]} material={c[n.c]}>
          <torusGeometry args={[n.r, n.t, 10, 64]} />
        </mesh>
      ))}
    </group>
  );
};
export const AppBox3D: React.FC<{ open?: number; slug?: string; color?: string; logo?: string; glow?: number; nest?: boolean; children?: React.ReactNode }> = ({ open = 0, slug = "claude", color = "#CE6A48", logo = "#EADFD0", glow = 1, nest = true, children }) => {
  const g = boxGeo();
  const body = usePhys(color, { roughness: 0.4, clearcoat: 0.8 });
  const dark = usePhys("#0A1226", { roughness: 0.6 });
  const lit = useLit("#3FA2FF", 0.3 + 0.8 * glow * open);
  const metal = usePhys("#8E4630", { metalness: 0.3, roughness: 0.4 });
  return (
    <group position={[0, BOX / 2, 0]}>
      <mesh geometry={g.wall} material={body} />
      <mesh geometry={g.back} material={dark} />
      {/* circuitos del fondo */}
      {open > 0.02
        ? [-0.56, -0.3, 0.3, 0.56].map((x, i) => (
            <group key={x} position={[x, 0, -0.42]}>
              <mesh material={lit} position={[0, i % 2 ? 0.34 : 0.22, 0]}>
                <boxGeometry args={[0.022, i % 2 ? 0.62 : 0.86, 0.01]} />
              </mesh>
              <mesh material={lit} position={[0, i % 2 ? 0.02 : -0.22, 0]}>
                <circleGeometry args={[0.045, 18]} />
              </mesh>
            </group>
          ))
        : null}
      {nest ? (
        <group position={[0, -0.78, 0]} scale={[1.08, 1, 0.62]}>
          <Nest3D />
        </group>
      ) : null}
      {children}
      {/* puerta con el logo real */}
      <group position={[-BOX / 2, 0, 0.46]} rotation={[0, -1.95 * open, 0]}>
        <mesh geometry={g.door} material={body} />
        <group position={[BOX / 2, 0, 0.17]}>
          <BrandLogo3D slug={slug} size={1.22} depth={0.12} color={logo} />
        </group>
      </group>
      {[-0.5, 0.5].map((y) => (
        <mesh key={y} position={[-BOX / 2 - 0.02, y, 0.46]} material={metal}>
          <cylinderGeometry args={[0.055, 0.055, 0.3, 20]} />
        </mesh>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- portátil
const keysTex = once(() => {
  const cv = document.createElement("canvas");
  cv.width = 1024;
  cv.height = 640;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#1A2238";
  g.fillRect(0, 0, 1024, 640);
  const key = (x: number, y: number, w: number, h: number) => {
    g.fillStyle = "#0C1222";
    g.beginPath();
    g.roundRect(x, y, w, h, 9);
    g.fill();
    g.fillStyle = "rgba(140,190,255,0.5)";
    g.fillRect(x + w / 2 - 7, y + h / 2 - 2, 14, 4);
  };
  for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) key(46 + c * 67, 34 + r * 66, 58, 57);
  key(290, 364, 440, 50);
  g.fillStyle = "#28324E";
  g.beginPath();
  g.roundRect(352, 436, 320, 180, 16);
  g.fill();
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
});
export const Laptop3D: React.FC<{ on?: number; scan?: number; screen?: string; scanColor?: string; tilt?: number; children?: React.ReactNode }> = ({ on = 1, scan = 0, screen = "#0E2A66", scanColor = "#7CC4FF", tilt = 0.24, children }) => {
  const g = useMemo(() => ({ base: new RoundedBoxGeometry(2.3, 0.1, 1.5, 5, 0.045), lid: new RoundedBoxGeometry(2.3, 1.5, 0.07, 5, 0.034) }), []);
  const alu = usePhys("#8C99B4", { metalness: 0.55, roughness: 0.32 });
  const kb = useMemo(() => new THREE.MeshPhysicalMaterial({ map: keysTex(), roughness: 0.6 }), []);
  const scr = useLit(screen, 0.25 + 0.75 * on);
  const line = useLit(scanColor, 1.05);
  return (
    <group>
      <mesh geometry={g.base} material={alu} position={[0, 0.05, 0]} />
      <mesh position={[0, 0.103, 0.02]} rotation={[-PI / 2, 0, 0]} material={kb}>
        <planeGeometry args={[2.16, 1.34]} />
      </mesh>
      <group position={[0, 0.1, -0.74]} rotation={[-tilt, 0, 0]}>
        <group position={[0, 0.76, 0]}>
          <mesh geometry={g.lid} material={alu} />
          <mesh position={[0, 0, 0.037]} material={scr}>
            <planeGeometry args={[2.16, 1.36]} />
          </mesh>
          <group position={[0, 0, 0.05]}>{children}</group>
          {scan > 0 && scan < 1 ? (
            <group position={[0, 0.66 - 1.32 * scan, 0.062]}>
              <mesh material={line} renderOrder={6}>
                <planeGeometry args={[2.16, 0.03]} />
              </mesh>
              <mesh position={[0, 0.14, 0]} renderOrder={5}>
                <planeGeometry args={[2.16, 0.28]} />
                <meshBasicMaterial color={scanColor} transparent opacity={0.22} depthWrite={false} toneMapped={false} />
              </mesh>
            </group>
          ) : null}
        </group>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- jaula
const CR = 0.8;
const cageGeo = once(() => {
  const bar = (y0: number) => {
    const p = [V(CR, y0, 0), V(CR, 0.7, 0), V(CR, 1.35, 0)];
    for (let i = 1; i <= 8; i++) {
      const a = (i / 8) * (PI / 2) * 0.97;
      p.push(V(CR * Math.cos(a), 1.35 + 0.72 * Math.sin(a), 0));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(y0 > 0.7 ? p.filter((q) => q.y >= y0) : p, false, "catmullrom", 0.3), 40, 0.017, 9);
  };
  return { bar: bar(0.08), short: bar(1.12), ring: new THREE.TorusGeometry(CR, 0.028, 12, 80), hook: new THREE.TorusGeometry(0.12, 0.028, 12, 36) };
});
export const Cage3D: React.FC<{ door?: number; color?: string }> = ({ door = 0, color = "#DB9C36" }) => {
  const g = cageGeo();
  const m = usePhys(color, { metalness: 0.5, roughness: 0.28, clearcoat: 0.8 });
  const base = usePhys("#6B3D1C", { roughness: 0.5 });
  const N = 24;
  return (
    <group>
      <mesh position={[0, 0.04, 0]} material={base}>
        <cylinderGeometry args={[CR + 0.07, CR + 0.1, 0.09, 72]} />
      </mesh>
      {[0.1, 1.35].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[PI / 2, 0, 0]} geometry={g.ring} material={m} />
      ))}
      {Array.from({ length: N }, (_, i) => {
        const a = (i / N) * PI * 2; // 0 = +x; el frente (+z) es -90°
        const front = Math.abs(((a - PI * 1.5 + PI) % (PI * 2)) - PI) < 0.5;
        return <mesh key={i} geometry={front ? g.short : g.bar} material={m} rotation={[0, a, 0]} />;
      })}
      <mesh position={[0, 1.12, 0]} rotation={[PI / 2, 0, 0]} material={m}>
        <torusGeometry args={[CR, 0.022, 10, 40, 1.04]} />
      </mesh>
      {/* puertecita */}
      <group position={[-0.4, 0.62, 0.7]} rotation={[0, -2.1 * door, 0]}>
        {[0, 1].map((i) => (
          <mesh key={i} position={[0.8 * i, 0, 0]} material={m}>
            <cylinderGeometry args={[0.024, 0.024, 1.0, 12]} />
          </mesh>
        ))}
        {[-0.5, 0, 0.5].map((y) => (
          <mesh key={y} position={[0.4, y, 0]} rotation={[0, 0, PI / 2]} material={m}>
            <cylinderGeometry args={[0.022, 0.022, 0.82, 12]} />
          </mesh>
        ))}
        {[0.2, 0.4, 0.6].map((x) => (
          <mesh key={x} position={[x, 0, 0]} material={m}>
            <cylinderGeometry args={[0.016, 0.016, 1.0, 10]} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 2.09, 0]} material={m}>
        <sphereGeometry args={[0.07, 24, 18]} />
      </mesh>
      <mesh position={[0, 2.24, 0]} geometry={g.hook} material={m} />
    </group>
  );
};

// ---------------------------------------------------------------- percha de pájaro
/** Soporte de latón con travesaño de madera: el travesaño queda en y = `h`. */
export const Perch3D: React.FC<{ h?: number; w?: number }> = ({ h = 0.7, w = 1.1 }) => {
  const brass = usePhys("#DB9C36", { metalness: 0.5, roughness: 0.28, clearcoat: 0.8 });
  const wood = usePhys("#8A5426", { roughness: 0.55 });
  return (
    <group>
      <mesh position={[0, 0.03, 0]} material={brass}>
        <cylinderGeometry args={[0.34, 0.38, 0.06, 56]} />
      </mesh>
      <mesh position={[0, h / 2, 0]} material={brass}>
        <cylinderGeometry args={[0.035, 0.045, h, 20]} />
      </mesh>
      <mesh position={[0, h - 0.045, 0]} rotation={[0, 0, PI / 2]} material={wood}>
        <capsuleGeometry args={[0.05, w, 8, 20]} />
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------- datos que se borran
const TILE = once(() => {
  const out: { x: number; y: number; z: number; t: number; a: number; s: number; k: number }[] = [];
  const h = (n: number) => {
    const v = Math.sin(n * 127.1) * 43758.5453;
    return v - Math.floor(v);
  };
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 10; j++)
      for (let k = 0; k < 2; k++) {
        const n = i * 31 + j * 7 + k * 101;
        out.push({ x: (i - 4) * 0.17, y: j * 0.17, z: (k - 0.5) * 0.17, t: 0.62 * (i / 8) + 0.38 * h(n), a: h(n + 3) * 6.28, s: h(n + 9), k: Math.floor(h(n + 5) * 4) });
      }
  return out;
});
/** Bloque de datos (1,5 × 1,7) que se deshace en polvo de derecha a izquierda; `p` 0-1. Base en y = 0. */
export const DataBlock3D: React.FC<{ p: number; colors?: [string, string, string, string] }> = ({ p, colors = ["#2B6FE0", "#1D4FA8", "#58A6F5", "#E0903C"] }) => {
  const g = useMemo(() => new RoundedBoxGeometry(0.15, 0.15, 0.15, 3, 0.025), []);
  const m = [usePhys(colors[0], { roughness: 0.35 }), usePhys(colors[1], { roughness: 0.4 }), usePhys(colors[2], { roughness: 0.3 }), usePhys(colors[3], { roughness: 0.35 })];
  return (
    <group position={[0, 0.1, 0]}>
      {TILE().map((q, i) => {
        const d = Math.max(0, p * 1.9 - (0.62 - 0.62 * (q.x / 0.68 + 1) * 0.5) - 0.38 * q.s);
        if (d >= 1) return null;
        const e = d * d;
        return <mesh key={i} geometry={g} material={m[q.k]} position={[q.x + e * (0.9 + 1.1 * q.s), q.y + e * (0.5 + 1.5 * q.s), q.z + e * Math.sin(q.a) * 1.1]} rotation={[d * 4 * Math.cos(q.a), d * 5, d * 3]} scale={1 - d} />;
      })}
    </group>
  );
};
