/**
 * KIT 3D «LADRÓN DE CARAS» — para noticias de ciberestafas, videollamadas falsas, hackers, virus y carteras vaciadas.
 *   Hacker3D     busto encapuchado sin cara, con ojos de luz (`eyes` 0-1) y parche de bandera opcional   base en y = 0, ~2,55 de alto, mira a +z
 *   Mask3D       careta lisa con ojos y sonrisa recortados                         centrada, ~1,3 de alto, mira a +z
 *   Friend3D     persona simpática de busto con cascos: habla (`talk` 0-1), saluda (`wave` 0-1)   base en y = 0, ~2 de alto
 *   CallWin3D    ventana de videollamada con sus tres botones; `children` va dentro, en relieve    centrada, 2,3 × 2,7
 *   Grip3D       mano enguantada que agarra un borde vertical (`side` −1 izda, 1 dcha)
 *   HangBtn3D    botón rojo de colgar que se hunde (`press` 0-1)                    centrado, radio 0,5, mira a +z
 *   Button3D     botón con texto y barra de progreso (`p` 0-1)                      centrado, 2 × 0,56
 *   Virus3D      bola con púas, ojos y boca (`open` 0-1)                            centrada, radio ~1
 *   Wallet3D     cartera con ₿ y monedas (`full` 1-0: se queda plana y gris)        base en y = 0, 1,7 de ancho
 *   Crypto3D     moneda con ₿                                                       centrada, radio 0,5
 *   Moth3D       polilla que aletea (cartera vacía)
 *   Siren3D      sirena giratoria (`on` 0-1)                                        base en y = 0, ~0,6 de alto
 *   News3D       periódico con cabecera y foto                                      centrado, 1,9 × 2,5
 *   Profile3D    ficha de una persona con mirilla (`lock` 0-1)                      centrada, 1,3 × 1,6
 */
import React, { useMemo } from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Star3D } from "./gov3d";
import { clamp } from "./lib";
import { Text3D } from "./print3d";

const PI = Math.PI;
const once = <T,>(f: () => T) => {
  let v: T | null = null;
  return () => (v ??= f());
};
const phys = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.6, envMapIntensity: 0.75, ...o });
const usePhys = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => useMemo(() => phys(color, o), [color]);
const useLit = (color: string, k = 1) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  m.color.set(color).multiplyScalar(k);
  return m;
};
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- hacker encapuchado
/** Deforma la capucha: alta, con pico hacia atrás y más estrecha arriba. */
const hoodWarp = (x: number, y0: number, z: number): [number, number, number] => {
  const y = y0 * 1.2;
  const up = Math.max(0, y) / 0.74;
  const low = Math.max(0, -y) / 0.74;
  return [x * (1 - 0.16 * up * up + 0.06 * low), y + 0.13 * up ** 3 * (z < 0.2 ? 1 : 0.45), z - 0.12 * up * up + 0.05 * low];
};
const HOOD: [number, number][] = [
  [0.37, 0.4],
  [0.46, 0.43],
  [0.55, 0.34],
  [0.605, 0.14],
  [0.61, -0.08],
  [0.55, -0.32],
  [0.4, -0.5],
  [0.2, -0.58],
  [0.0001, -0.6],
];
const hoodGeo = once(() => {
  const curve = new THREE.SplineCurve(HOOD.map(([r, z]) => new THREE.Vector2(r, z)));
  const g = new THREE.LatheGeometry(curve.getPoints(44), 84);
  g.rotateX(PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = hoodWarp(p.getX(i), p.getY(i), p.getZ(i));
    const fold = 0.012 * Math.sin(y * 9 + x * 5) * (z < 0.25 ? 1 : 0); // pliegues suaves de la tela
    p.setXYZ(i, x * (1 + fold), y, z + fold);
  }
  g.computeVertexNormals();
  return g;
});
const hoodRim = once(() => {
  const pts = Array.from({ length: 56 }, (_, i) => {
    const a = (i / 56) * PI * 2;
    const [x, y, z] = hoodWarp(Math.cos(a) * 0.385, Math.sin(a) * 0.385, 0.415);
    return V(x, y, z);
  });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 140, 0.05, 14, true);
});
const BUST: [number, number][] = [
  [0.0001, 1.36],
  [0.22, 1.34],
  [0.38, 1.27],
  [0.58, 1.15],
  [0.8, 0.99],
  [0.93, 0.78],
  [0.98, 0.5],
  [0.99, 0.2],
  [0.97, 0],
];
const bustGeo = once(() => {
  const curve = new THREE.SplineCurve(BUST.map(([r, y]) => new THREE.Vector2(r, y)).reverse());
  return new THREE.LatheGeometry(curve.getPoints(40), 84).scale(1, 1, 0.56);
});
const tube = (pts: [number, number, number][], r: number, n = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => V(...q))), n, r, 10);

/** Bandera de Corea del Norte de 1 × 0,5 (parche de tela). */
const Flag3D: React.FC = () => {
  const blue = usePhys("#1A4FA0", { roughness: 0.8, clearcoat: 0 });
  const white = usePhys("#B9C2D4", { roughness: 0.8, clearcoat: 0 });
  const red = usePhys("#C2202B", { roughness: 0.8, clearcoat: 0 });
  const bar = (y: number, h: number, m: THREE.Material, z: number, k: string) => (
    <mesh key={k} position={[0, y, z]} material={m}>
      <boxGeometry args={[1, h, 0.03]} />
    </mesh>
  );
  return (
    <group>
      {bar(0, 0.5, blue, 0, "b")}
      {bar(0, 0.345, white, 0.006, "w")}
      {bar(0, 0.3, red, 0.012, "r")}
      <mesh position={[-0.17, 0, 0.014]} rotation={[PI / 2, 0, 0]} material={white}>
        <cylinderGeometry args={[0.12, 0.12, 0.03, 40]} />
      </mesh>
      <group position={[-0.17, 0, 0.02]}>
        <Star3D r={0.108} color="#C2202B" depth={0.01} />
      </group>
    </group>
  );
};

export const Hacker3D: React.FC<{ eyes?: number; eyeColor?: string; cloth?: string; flag?: boolean; look?: number; nod?: number }> = ({ eyes = 1, eyeColor = "#FF4A3D", cloth = "#22304F", flag = false, look = 0, nod = 0 }) => {
  const f = useCurrentFrame();
  const m = usePhys(cloth, { roughness: 0.82, clearcoat: 0.08, side: THREE.DoubleSide, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color("#5C7FC4"), envMapIntensity: 0.9 });
  const trim = usePhys("#2C3C61", { roughness: 0.7, clearcoat: 0.1 });
  const steel = usePhys("#9FB0CC", { metalness: 0.8, roughness: 0.3 });
  const dark = useMemo(() => new THREE.MeshBasicMaterial({ color: "#02040B" }), []);
  const blink = f % 74 > 70 ? 0.15 : 1;
  const lit = useLit(eyeColor, 0.25 + 1.35 * eyes);
  const g = useMemo(
    () => ({
      zip: tube([[0, 1.14, 0.35], [0, 0.95, 0.5], [0, 0.6, 0.565], [0, 0.25, 0.57], [0, 0, 0.56]], 0.018),
      cordL: tube([[-0.13, 1.2, 0.36], [-0.17, 1.02, 0.5], [-0.17, 0.82, 0.575], [-0.18, 0.66, 0.59]], 0.02),
      cordR: tube([[0.13, 1.2, 0.36], [0.16, 1.02, 0.5], [0.17, 0.86, 0.57], [0.17, 0.74, 0.585]], 0.02),
      arm: new THREE.CapsuleGeometry(0.21, 0.62, 10, 24),
      eye: new THREE.SphereGeometry(1, 24, 16),
      tip: new THREE.CylinderGeometry(0.028, 0.028, 0.09, 16),
    }),
    [],
  );
  return (
    <group>
      <mesh geometry={bustGeo()} material={m} />
      <mesh geometry={g.arm} material={m} position={[-0.85, 0.32, 0.06]} rotation={[0, 0, -0.17]} />
      <mesh geometry={g.arm} material={m} position={[0.85, 0.32, 0.06]} rotation={[0, 0, 0.17]} />
      <mesh geometry={g.zip} material={steel} />
      <mesh geometry={g.cordL} material={trim} />
      <mesh geometry={g.cordR} material={trim} />
      <mesh geometry={g.tip} material={steel} position={[-0.18, 0.63, 0.592]} />
      <mesh geometry={g.tip} material={steel} position={[0.17, 0.71, 0.588]} />
      {flag ? (
        <group position={[0.5, 0.72, 0.5]} rotation={[-0.06, 0.44, 0.02]} scale={0.46}>
          <Flag3D />
        </group>
      ) : null}
      <group position={[0, 1.72, 0.02]} rotation={[nod, look, 0]}>
        <mesh geometry={hoodGeo()} material={m} />
        <mesh geometry={hoodRim()} material={trim} />
        <mesh material={dark} position={[0, -0.02, -0.06]} scale={[0.43, 0.56, 0.4]}>
          <sphereGeometry args={[1, 40, 30]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} geometry={g.eye} material={lit} position={[s * 0.145, 0.05, 0.325]} rotation={[0, s * 0.3, s * 0.3]} scale={[0.092, 0.036 * blink, 0.02]} />
        ))}
      </group>
    </group>
  );
};

/** Mano enguantada: cuatro dedos por delante del borde y el pulgar por detrás. El borde pasa por x = 0. */
const finger = once(() => new THREE.CapsuleGeometry(0.05, 0.2, 8, 16).rotateZ(PI / 2));
export const Grip3D: React.FC<{ side: 1 | -1; color?: string }> = ({ side, color = "#2A3A5E" }) => {
  const m = usePhys(color, { roughness: 0.75, clearcoat: 0.1 });
  const palm = useMemo(() => new RoundedBoxGeometry(0.22, 0.46, 0.2, 5, 0.09), []);
  return (
    <group>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} geometry={finger()} material={m} position={[-side * (0.07 - 0.012 * Math.abs(i - 1.4)), 0.17 - i * 0.112, 0.12]} rotation={[0, side * 0.12, side * 0.05 * (i - 1.5)]} />
      ))}
      <mesh geometry={palm} material={m} position={[side * 0.1, 0, 0]} />
    </group>
  );
};

// ---------------------------------------------------------------- careta
const faceShape = once(() => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.66);
  s.bezierCurveTo(0.25, -0.65, 0.44, -0.32, 0.5, 0.06);
  s.bezierCurveTo(0.55, 0.42, 0.38, 0.63, 0, 0.63);
  s.bezierCurveTo(-0.38, 0.63, -0.55, 0.42, -0.5, 0.06);
  s.bezierCurveTo(-0.44, -0.32, -0.25, -0.65, 0, -0.66);
  return s;
});
const eyeHole = (sx: number) => {
  const h = new THREE.Path();
  h.moveTo(sx * 0.08, 0.1);
  h.quadraticCurveTo(sx * 0.2, 0.26, sx * 0.36, 0.14);
  h.quadraticCurveTo(sx * 0.22, 0.02, sx * 0.08, 0.1);
  return h;
};
const mouthHole = () => {
  const h = new THREE.Path();
  h.moveTo(-0.21, -0.27);
  h.quadraticCurveTo(0, -0.36, 0.21, -0.27);
  h.quadraticCurveTo(0, -0.56, -0.21, -0.27);
  return h;
};
const bump = (x: number, y: number, cx: number, cy: number, sx: number, sy: number) => Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2));
const maskZ = (x: number, y: number) =>
  0.34 - 0.95 * x * x - 0.32 * y * y + 0.14 * bump(x, y, 0, -0.06, 0.07, 0.13) + 0.05 * bump(x, y, 0, 0.08, 0.05, 0.16) + 0.04 * bump(Math.abs(x), y, 0.18, 0.25, 0.16, 0.05) + 0.045 * bump(Math.abs(x), y, 0.27, -0.12, 0.12, 0.12) + 0.03 * bump(x, y, 0, -0.36, 0.24, 0.12) + 0.03 * bump(x, y, 0, -0.58, 0.12, 0.08);
const maskGeo = once(() => {
  const g = new THREE.PlaneGeometry(1.2, 1.4, 96, 112);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, maskZ(p.getX(i), p.getY(i)));
  g.computeVertexNormals();
  return g;
});
const maskAlpha = once(() => {
  const S = 1024;
  const cv = document.createElement("canvas");
  cv.width = S;
  cv.height = Math.round((S * 1.4) / 1.2);
  const c = cv.getContext("2d")!;
  c.fillStyle = "#000";
  c.fillRect(0, 0, cv.width, cv.height);
  const draw = (path: THREE.Path, fill: string) => {
    c.fillStyle = fill;
    c.beginPath();
    path.getPoints(60).forEach((q, i) => {
      const [x, y] = [((q.x + 0.6) / 1.2) * cv.width, ((0.7 - q.y) / 1.4) * cv.height];
      if (i) c.lineTo(x, y);
      else c.moveTo(x, y);
    });
    c.closePath();
    c.fill();
  };
  draw(faceShape(), "#fff");
  [eyeHole(1), eyeHole(-1), mouthHole()].forEach((h) => draw(h, "#000"));
  const t = new THREE.CanvasTexture(cv);
  t.anisotropy = 8;
  return t;
});
const edgeTube = (path: THREE.Path, r: number) => {
  const pts = path.getSpacedPoints(90).slice(0, -1);
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => V(q.x, q.y, maskZ(q.x, q.y))), true), 180, r, 10, true);
};
const maskEdges = once(() => mergeGeometries([edgeTube(faceShape(), 0.024), edgeTube(eyeHole(1), 0.013), edgeTube(eyeHole(-1), 0.013), edgeTube(mouthHole(), 0.013)])!);
export const Mask3D: React.FC<{ color?: string; edge?: string }> = ({ color = "#A9BBDD", edge }) => {
  const m = useMemo(() => phys(color, { roughness: 0.36, clearcoat: 0.8, alphaMap: maskAlpha(), alphaTest: 0.5, side: THREE.DoubleSide, envMapIntensity: 0.8 }), [color]);
  const e = usePhys(edge ?? color, { roughness: 0.35, clearcoat: 0.9 });
  return (
    <group>
      <mesh geometry={maskGeo()} material={m} />
      <mesh geometry={maskEdges()} material={e} />
    </group>
  );
};

// ---------------------------------------------------------------- persona de la llamada
export const Friend3D: React.FC<{ talk?: number; wave?: number; skin?: string; hair?: string; shirt?: string; headset?: boolean }> = ({ talk = 0, wave = 0, skin = "#C98A5E", hair = "#2E1B12", shirt = "#D9702B", headset = true }) => {
  const f = useCurrentFrame();
  const mS = usePhys(skin, { roughness: 0.6, clearcoat: 0.15 });
  const mH = usePhys(hair, { roughness: 0.55, clearcoat: 0.4 });
  const mT = usePhys(shirt, { roughness: 0.8, clearcoat: 0.05, side: THREE.DoubleSide });
  const mD = useMemo(() => phys("#160C0A", { roughness: 0.25, clearcoat: 1 }), []);
  const mL = useMemo(() => new THREE.MeshBasicMaterial({ color: "#E8EEF8" }), []);
  const mC = useMemo(() => phys("#C4574A", { roughness: 0.7, clearcoat: 0 }), []);
  const mP = useMemo(() => phys("#2B3650", { roughness: 0.35 }), []);
  const g = useMemo(
    () => ({
      head: new THREE.SphereGeometry(0.4, 48, 36).scale(0.93, 1.08, 0.95),
      cap: new THREE.SphereGeometry(0.43, 48, 30, 0, PI * 2, 0, 1.45).scale(0.95, 1.08, 0.98),
      tuft: new THREE.SphereGeometry(0.17, 26, 18).scale(1.5, 0.62, 0.7),
      ear: new THREE.SphereGeometry(0.075, 20, 14),
      eye: new THREE.SphereGeometry(0.046, 22, 16),
      dot: new THREE.SphereGeometry(0.015, 12, 8),
      brow: new THREE.CapsuleGeometry(0.016, 0.085, 6, 12).rotateZ(PI / 2),
      smile: new THREE.TorusGeometry(0.13, 0.017, 10, 36, PI * 0.8).rotateZ(PI * 1.1),
      nose: new THREE.SphereGeometry(0.045, 18, 12).scale(0.9, 1, 1.1),
      neck: new THREE.CylinderGeometry(0.15, 0.18, 0.3, 28),
      collar: new THREE.TorusGeometry(0.2, 0.05, 12, 36).rotateX(PI / 2),
      band: new THREE.TorusGeometry(0.465, 0.03, 12, 50, PI),
      pad: new THREE.CylinderGeometry(0.11, 0.11, 0.09, 28).rotateZ(PI / 2),
      mic: tube([[-0.45, -0.06, 0.05], [-0.42, -0.24, 0.24], [-0.24, -0.31, 0.38]], 0.015),
      arm: new THREE.CapsuleGeometry(0.12, 0.5, 10, 20).translate(0, 0.3, 0),
      hand: new THREE.SphereGeometry(0.14, 24, 18).scale(1, 1.1, 0.7),
      fin: new THREE.CapsuleGeometry(0.035, 0.12, 6, 12),
      open: new THREE.SphereGeometry(0.1, 26, 16).scale(1, 0.8, 0.3),
    }),
    [],
  );
  const blink = f % 58 > 55 ? 0.1 : 1;
  const mouth = talk * Math.abs(Math.sin(f * 0.62) * Math.cos(f * 0.21 + 0.4));
  const tilt = 0.05 * Math.sin(f / 9);
  return (
    <group>
      <mesh geometry={bustGeo()} material={mT} scale={[0.86, 0.72, 0.9]} />
      <mesh geometry={g.neck} material={mS} position={[0, 1.02, 0]} />
      <mesh geometry={g.collar} material={mT} position={[0, 0.94, 0.02]} />
      {wave > 0.01 ? (
        <group position={[0.68, 0.42, 0.24]} rotation={[0, 0, -0.32 + 0.24 * Math.sin(f / 2.6) * wave]} scale={wave}>
          <mesh geometry={g.arm} material={mT} />
          <mesh geometry={g.hand} material={mS} position={[0, 0.78, 0]} />
          {[-1.5, -0.5, 0.5, 1.5].map((i) => (
            <mesh key={i} geometry={g.fin} material={mS} position={[i * 0.068, 0.95 - 0.014 * i * i, 0]} rotation={[0, 0, -i * 0.12]} />
          ))}
          <mesh geometry={g.fin} material={mS} position={[-0.15, 0.8, 0]} rotation={[0, 0, 0.8]} />
        </group>
      ) : null}
      <group position={[0, 1.5, 0]} rotation={[0.02, 0.1 * Math.sin(f / 13), tilt]}>
        <mesh geometry={g.head} material={mS} />
        <group rotation={[-0.42, 0, 0]}>
          <mesh geometry={g.cap} material={mH} />
        </group>
        <mesh geometry={g.tuft} material={mH} position={[-0.07, 0.35, 0.22]} rotation={[0.35, 0, 0.22]} />
        <mesh geometry={g.tuft} material={mH} position={[0.16, 0.34, 0.16]} rotation={[0.35, 0, -0.35]} scale={0.8} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh geometry={g.ear} material={mS} position={[s * 0.375, -0.01, 0]} />
            <mesh geometry={g.eye} material={mD} position={[s * 0.14, 0.03, 0.345]} scale={[1, 1.25 * blink, 0.6]} />
            <mesh geometry={g.dot} material={mL} position={[s * 0.14 + 0.014, 0.055, 0.375]} scale={blink} />
            <mesh geometry={g.brow} material={mH} position={[s * 0.145, 0.15, 0.345]} rotation={[0, s * 0.35, -s * 0.14]} />
            <mesh geometry={g.ear} material={mC} position={[s * 0.225, -0.1, 0.262]} scale={[0.85, 0.55, 0.3]} rotation={[0, s * 0.7, 0]} />
            {headset ? <mesh geometry={g.pad} material={mP} position={[s * 0.42, -0.01, 0]} /> : null}
          </group>
        ))}
        <mesh geometry={g.nose} material={mS} position={[0, -0.05, 0.385]} />
        <mesh geometry={g.smile} material={mD} position={[0, -0.09, 0.345]} rotation={[0.12, 0, 0]} scale={[1, 1 - 0.3 * mouth, 1]} />
        {mouth > 0.12 ? <mesh geometry={g.open} material={mD} position={[0, -0.2, 0.335]} scale={[0.95, 0.25 + 0.75 * mouth, 1]} rotation={[0.25, 0, 0]} /> : null}
        {headset ? (
          <>
            <mesh geometry={g.band} material={mP} />
            <mesh geometry={g.mic} material={mP} />
            <mesh geometry={g.eye} material={mP} position={[-0.23, -0.31, 0.385]} />
          </>
        ) : null}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- ventana de videollamada
const screenTex = (a: string, b: string, c: string) => {
  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = 300;
  const g = cv.getContext("2d")!;
  const l = g.createLinearGradient(0, 0, 0, 300);
  l.addColorStop(0, a);
  l.addColorStop(1, b);
  g.fillStyle = l;
  g.fillRect(0, 0, 256, 300);
  for (let i = 0; i < 12; i++) {
    // luces desenfocadas de una habitación
    const [x, y, r] = [random(`sx${i}${a}`) * 256, random(`sy${i}${a}`) * 190, 14 + random(`sr${i}${a}`) * 34];
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, c);
    q.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = q;
    g.globalAlpha = 0.35;
    g.fillRect(0, 0, 256, 300);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const roundRect = (w: number, h: number, r: number) => {
  const c = new THREE.CurvePath<THREE.Vector3>();
  const [x, y] = [w / 2, h / 2];
  const line = (a: [number, number], b: [number, number]) => c.add(new THREE.LineCurve3(V(a[0], a[1], 0), V(b[0], b[1], 0)));
  const arc = (a: [number, number], m: [number, number], b: [number, number]) => c.add(new THREE.QuadraticBezierCurve3(V(a[0], a[1], 0), V(m[0], m[1], 0), V(b[0], b[1], 0)));
  line([-x + r, y], [x - r, y]);
  arc([x - r, y], [x, y], [x, y - r]);
  line([x, y - r], [x, -y + r]);
  arc([x, -y + r], [x, -y], [x - r, -y]);
  line([x - r, -y], [-x + r, -y]);
  arc([-x + r, -y], [-x, -y], [-x, -y + r]);
  line([-x, -y + r], [-x, y - r]);
  arc([-x, y - r], [-x, y], [-x + r, y]);
  return c;
};
const handsetGeo = once(() => {
  const c = new THREE.QuadraticBezierCurve3(V(-0.19, 0.03, 0), V(0, 0.2, 0), V(0.19, 0.03, 0));
  const head = (s: number) => new THREE.BoxGeometry(0.1, 0.13, 0.09).rotateZ(s * 0.5).translate(s * 0.18, 0, 0);
  return mergeGeometries([new THREE.TubeGeometry(c, 24, 0.045, 12), head(-1), head(1)].map((g) => g.toNonIndexed()))!;
});
export const CW = 2.3;
export const CH = 2.7;
export const CallWin3D: React.FC<{ name?: string; edge?: string; glow?: number; muted?: boolean; press?: number; rec?: boolean; screen?: [string, string, string]; buttons?: boolean; back?: string; children?: React.ReactNode }> = ({
  name = "TU AMIGO",
  edge = "#2ED06E",
  glow = 1,
  muted = false,
  press = 0,
  rec = false,
  screen = ["#2B5FB0", "#0C1E48", "#FFC98A"],
  buttons = true,
  back,
  children,
}) => {
  const f = useCurrentFrame();
  const g = useMemo(
    () => ({
      body: new RoundedBoxGeometry(CW, CH, 0.14, 6, 0.07),
      scr: new THREE.PlaneGeometry(CW - 0.16, CH - 0.16),
      edge: new THREE.TubeGeometry(roundRect(CW + 0.01, CH + 0.01, 0.16) as unknown as THREE.Curve<THREE.Vector3>, 260, 0.028, 10, true),
      bar: new RoundedBoxGeometry(1.36, 0.42, 0.05, 6, 0.024),
      btn: new THREE.CylinderGeometry(0.165, 0.165, 0.06, 40).rotateX(PI / 2),
      tag: new RoundedBoxGeometry(0.145 * name.length * 0.62 + 0.24, 0.25, 0.05, 5, 0.024),
      cap: new THREE.CapsuleGeometry(0.04, 0.075, 8, 16),
      cup: new THREE.TorusGeometry(0.066, 0.011, 8, 24, PI).rotateZ(PI),
      cam: new RoundedBoxGeometry(0.13, 0.1, 0.03, 4, 0.014),
      lens: new THREE.ConeGeometry(0.05, 0.075, 3).rotateZ(PI / 2),
    }),
    [name],
  );
  const body = usePhys("#33415F", { metalness: 0.45, roughness: 0.32 });
  const tex = useMemo(() => screenTex(...screen), [screen[0]]);
  const scr = useMemo(() => new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), [tex]);
  const line = useLit(edge, 0.3 + 0.75 * glow);
  const dark = usePhys("#141C30", { roughness: 0.45 });
  const grey = usePhys("#4A5B80", { roughness: 0.4 });
  const red = usePhys("#D8231D", { roughness: 0.3, clearcoat: 1, emissive: new THREE.Color("#7A0E0A"), emissiveIntensity: 0.6 });
  const pale = usePhys("#BFCBE2", { roughness: 0.6 });
  const redLit = useLit("#FF3B30", Math.floor(f / 9) % 2 ? 1.1 : 0.45);
  const by = -CH / 2 + 0.36;
  return (
    <group>
      <mesh geometry={g.body} material={body} />
      <mesh geometry={g.scr} material={scr} position={[0, 0, 0.074]} />
      <mesh geometry={g.edge} material={line} position={[0, 0, 0.03]} />
      <group position={[0, -CH / 2 + 0.16, 0.12]} scale={[1, 1, 0.5]}>
        {children}
      </group>
      {buttons ? (
        <group position={[0, by, 0.46]}>
          <mesh geometry={g.bar} material={dark} />
          {[-1, 0, 1].map((i) => (
            <group key={i} position={[i * 0.43, 0, 0.045 - (i === 0 ? 0.04 * press : 0)]}>
              <mesh geometry={g.btn} material={i === 0 || (i < 0 && muted) ? red : grey} />
              {i < 0 ? (
                <group position={[0, 0.02, 0.05]}>
                  <mesh geometry={g.cap} material={pale} position={[0, 0.03, 0]} />
                  <mesh geometry={g.cup} material={pale} position={[0, 0.012, 0]} />
                  <mesh material={pale} position={[0, -0.075, 0]}>
                    <boxGeometry args={[0.016, 0.05, 0.016]} />
                  </mesh>
                  {muted ? (
                    <mesh material={pale} rotation={[0, 0, 0.75]} position={[0, -0.01, 0.045]}>
                      <boxGeometry args={[0.022, 0.27, 0.016]} />
                    </mesh>
                  ) : null}
                </group>
              ) : i === 0 ? (
                <group position={[0, 0.02, 0.05]} rotation={[0, 0, PI]} scale={[0.52, -0.52, 0.52]}>
                  <mesh geometry={handsetGeo()} material={pale} />
                </group>
              ) : (
                <group position={[0, 0, 0.05]}>
                  <mesh geometry={g.cam} material={pale} position={[-0.02, 0, 0]} />
                  <mesh geometry={g.lens} material={pale} position={[0.07, 0, 0]} />
                </group>
              )}
            </group>
          ))}
        </group>
      ) : null}
      {name ? (
        <group position={[-CW / 2 + 0.14 + (0.145 * name.length * 0.62 + 0.24) / 2, CH / 2 - 0.26, 0.14]}>
          <mesh geometry={g.tag} material={dark} />
          <Text3D text={name} material={pale} mode="none" size={0.125} depth={0.012} bevel={0.002} position={[0, 0, 0.035]} />
        </group>
      ) : null}
      {rec ? (
        <group position={[CW / 2 - 0.38, CH / 2 - 0.26, 0.14]}>
          <mesh material={redLit} position={[-0.2, 0, 0.03]}>
            <sphereGeometry args={[0.058, 22, 16]} />
          </mesh>
          <Text3D text="REC" material={pale} mode="none" size={0.13} depth={0.012} bevel={0.002} position={[0.05, 0, 0.03]} />
        </group>
      ) : null}
      {back ? <Text3D text={back} material={pale} mode="none" size={0.24} depth={0.03} bevel={0.004} position={[0, 0, -0.1]} rotation={[0, PI, 0]} /> : null}
    </group>
  );
};

export const HangBtn3D: React.FC<{ press?: number }> = ({ press = 0 }) => {
  const g = useMemo(() => ({ base: new THREE.CylinderGeometry(0.62, 0.66, 0.16, 64).rotateX(PI / 2), btn: new THREE.CylinderGeometry(0.48, 0.5, 0.2, 64).rotateX(PI / 2), ring: new THREE.TorusGeometry(0.55, 0.022, 12, 72) }), []);
  const dark = usePhys("#26324E", { roughness: 0.35, metalness: 0.4 });
  const red = usePhys("#D8231D", { roughness: 0.28, clearcoat: 1, emissive: new THREE.Color("#8A120C"), emissiveIntensity: 0.4 + 0.5 * press });
  const pale = usePhys("#D5DEEE", { roughness: 0.5 });
  const lit = useLit("#FF5B4E", 0.5 + 0.8 * press);
  return (
    <group>
      <mesh geometry={g.base} material={dark} />
      <mesh geometry={g.ring} material={lit} position={[0, 0, 0.09]} />
      <group position={[0, 0, 0.17 - 0.13 * press]}>
        <mesh geometry={g.btn} material={red} />
        <group position={[0, 0.06, 0.13]} rotation={[0, 0, PI]} scale={[1.45, -1.45, 1.1]}>
          <mesh geometry={handsetGeo()} material={pale} />
        </group>
      </group>
    </group>
  );
};

export const Button3D: React.FC<{ text: string; p?: number; color?: string; press?: number; w?: number }> = ({ text, p = 0, color = "#1F7BFF", press = 0, w = 2 }) => {
  const g = useMemo(() => ({ base: new RoundedBoxGeometry(w + 0.14, 0.7, 0.14, 6, 0.07), face: new RoundedBoxGeometry(w, 0.56, 0.18, 6, 0.08), rail: new RoundedBoxGeometry(w, 0.12, 0.08, 5, 0.04), fill: new RoundedBoxGeometry(1, 0.12, 0.1, 5, 0.04).translate(0.5, 0, 0) }), [w]);
  const dark = usePhys("#1B2540", { roughness: 0.4 });
  const face = usePhys(color, { roughness: 0.3, clearcoat: 1, emissive: new THREE.Color(color), emissiveIntensity: 0.14 });
  const pale = usePhys("#E3EAF6", { roughness: 0.5 });
  const lit = useLit("#8FC4FF", 0.95);
  return (
    <group>
      <mesh geometry={g.base} material={dark} />
      <group position={[0, 0, 0.12 - 0.09 * press]}>
        <mesh geometry={g.face} material={face} />
        <Text3D text={text} material={pale} mode="none" size={0.27} depth={0.03} bevel={0.005} position={[0, 0, 0.11]} />
      </group>
      {p > 0 ? (
        <group position={[0, -0.52, 0]}>
          <mesh geometry={g.rail} material={dark} />
          <mesh geometry={g.fill} material={lit} position={[-w / 2, 0, 0.02]} scale={[Math.max(0.05, w * p), 0.8, 1]} />
        </group>
      ) : null}
    </group>
  );
};

// ---------------------------------------------------------------- virus
const spikes = once(() => {
  const N = 26;
  const out: { p: THREE.Vector3; q: THREE.Quaternion }[] = [];
  for (let i = 0; i < N; i++) {
    const y = 1 - (2 * (i + 0.5)) / N;
    const r = Math.sqrt(1 - y * y);
    const a = i * PI * (3 - Math.sqrt(5));
    const d = V(Math.cos(a) * r, y, Math.sin(a) * r);
    if (d.z > 0.62 && d.y < 0.55 && d.y > -0.62) continue; // deja libre la cara
    out.push({ p: d, q: new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d) });
  }
  return out;
});
export const Virus3D: React.FC<{ open?: number; color?: string; tip?: string; eyes?: string; spin?: number }> = ({ open = 0.3, color = "#8C1A1E", tip = "#E5432F", eyes = "#FFD23F", spin }) => {
  const f = useCurrentFrame();
  const g = useMemo(
    () => ({
      ball: new THREE.SphereGeometry(0.66, 56, 40),
      stem: new THREE.CylinderGeometry(0.035, 0.075, 0.3, 14).translate(0, 0.76, 0),
      knob: new THREE.SphereGeometry(0.095, 22, 16).translate(0, 0.95, 0),
      eye: new THREE.SphereGeometry(1, 26, 18),
      mouth: new THREE.SphereGeometry(1, 34, 22),
      tooth: new THREE.ConeGeometry(0.055, 0.14, 4),
    }),
    [],
  );
  const body = usePhys(color, { roughness: 0.38, clearcoat: 0.9, emissive: new THREE.Color("#4A0808"), emissiveIntensity: 0.5 });
  const kn = usePhys(tip, { roughness: 0.32, clearcoat: 1, emissive: new THREE.Color(tip), emissiveIntensity: 0.18 });
  const dark = useMemo(() => new THREE.MeshBasicMaterial({ color: "#120205" }), []);
  const lit = useLit(eyes, 1);
  const bone = usePhys("#D9D2C2", { roughness: 0.45 });
  const mo = 0.05 + 0.2 * open;
  return (
    <group>
      <group rotation={[0, 0, spin ?? 0.12 * Math.sin(f / 9)]}>
        {spikes().map((s, i) => {
          const k = 1 + 0.09 * Math.sin(f / 3.2 + i * 1.9);
          return (
            <group key={i} quaternion={s.q} scale={[1, k, 1]}>
              <mesh geometry={g.stem} material={body} />
              <mesh geometry={g.knob} material={kn} />
            </group>
          );
        })}
      </group>
      <mesh geometry={g.ball} material={body} />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.235, 0.16, 0.585]} rotation={[-0.2, s * 0.36, s * 0.4]}>
          <mesh geometry={g.eye} material={lit} scale={[0.145, 0.075, 0.03]} />
          <mesh geometry={g.eye} material={dark} scale={[0.03, 0.062, 0.03]} position={[-s * 0.02, 0, 0.018]} />
          <mesh material={dark} position={[0, 0.082, 0.02]}>
            <boxGeometry args={[0.32, 0.045, 0.05]} />
          </mesh>
        </group>
      ))}
      <group position={[0, -0.2, 0.575]} rotation={[0.3, 0, 0]}>
        <mesh geometry={g.mouth} material={dark} scale={[0.3, mo, 0.07]} />
        {[-2, -1, 0, 1, 2].map((i) => (
          <mesh key={i} geometry={g.tooth} material={bone} position={[i * 0.1, mo * Math.sqrt(1 - (i * 0.1 / 0.3) ** 2) - 0.045, 0.07]} rotation={[PI, PI / 4, 0]} scale={1 - 0.1 * Math.abs(i)} />
        ))}
        {[-1.5, -0.5, 0.5, 1.5].map((i) => (
          <mesh key={`b${i}`} geometry={g.tooth} material={bone} position={[i * 0.1, -mo * Math.sqrt(1 - (i * 0.1 / 0.3) ** 2) + 0.04, 0.07]} rotation={[0, PI / 4, 0]} scale={0.8} />
        ))}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- criptomonedas y cartera
const BitSign: React.FC<{ size: number; material: THREE.Material; depth?: number }> = ({ size, material, depth = 0.03 }) => (
  <group>
    <Text3D text="B" material={material} mode="none" size={size} depth={depth} bevel={0.006} />
    {[-1, 1].flatMap((x) =>
      [-1, 1].map((y) => (
        <mesh key={`${x}${y}`} material={material} position={[x * size * 0.1 - size * 0.03, y * size * 0.57, 0]}>
          <boxGeometry args={[size * 0.09, size * 0.18, depth]} />
        </mesh>
      )),
    )}
  </group>
);
const satin = once(() => new THREE.MeshPhysicalMaterial({ color: "#D08F22", metalness: 0.5, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.2, envMapIntensity: 0.9 }));
const satinD = once(() => new THREE.MeshPhysicalMaterial({ color: "#9C6412", metalness: 0.5, roughness: 0.4, clearcoat: 0.5, envMapIntensity: 0.8 }));
const satinL = once(() => new THREE.MeshPhysicalMaterial({ color: "#F0BE55", metalness: 0.35, roughness: 0.34, clearcoat: 0.7, envMapIntensity: 0.8 }));
const coinGeo = once(() => ({ disc: new THREE.CylinderGeometry(0.47, 0.47, 0.09, 56).rotateX(PI / 2), rim: new THREE.TorusGeometry(0.455, 0.045, 12, 64), inner: new THREE.TorusGeometry(0.36, 0.012, 8, 56) }));
export const Crypto3D: React.FC = () => {
  const g = coinGeo();
  return (
    <group>
      <mesh geometry={g.disc} material={satinD()} />
      <mesh geometry={g.rim} material={satin()} />
      {[0, PI].map((r) => (
        <group key={r} rotation={[0, r, 0]}>
          <mesh geometry={g.inner} material={satin()} position={[0, 0, 0.047]} />
          <group position={[0, 0, 0.055]}>
            <BitSign size={0.4} material={satinL()} />
          </group>
        </group>
      ))}
    </group>
  );
};
const stitches = once(() => {
  const parts: THREE.BufferGeometry[] = [];
  const [w, h] = [1.54, 0.82];
  const dash = (x: number, y: number, vert: boolean) => parts.push(new THREE.BoxGeometry(vert ? 0.014 : 0.055, vert ? 0.055 : 0.014, 0.012).translate(x, y, 0));
  for (let x = -w / 2; x <= w / 2 + 0.001; x += 0.0905) {
    dash(x, -h / 2, false);
    dash(x, h / 2, false);
  }
  for (let y = -h / 2 + 0.06; y < h / 2 - 0.02; y += 0.09) {
    dash(-w / 2 - 0.02, y, true);
    dash(w / 2 + 0.02, y, true);
  }
  return mergeGeometries(parts)!;
});
export const Wallet3D: React.FC<{ full?: number; children?: React.ReactNode }> = ({ full = 1, children }) => {
  const g = useMemo(() => ({ back: new RoundedBoxGeometry(1.74, 1.14, 0.1, 6, 0.05).translate(0, 0.57, 0), front: new RoundedBoxGeometry(1.7, 0.98, 0.1, 6, 0.05).translate(0, 0.49, 0), side: new THREE.BoxGeometry(1.56, 0.9, 1).translate(0, 0.46, 0), strap: new RoundedBoxGeometry(0.5, 0.3, 0.08, 5, 0.04), btn: new THREE.CylinderGeometry(0.075, 0.075, 0.05, 28).rotateX(PI / 2) }), []);
  const live = useMemo(() => new THREE.Color("#7C4322"), []);
  const dead = useMemo(() => new THREE.Color("#565B66"), []);
  const m = useMemo(() => phys("#7C4322", { roughness: 0.55, clearcoat: 0.35 }), []);
  m.color.copy(dead).lerp(live, full);
  const inn = useMemo(() => phys("#2A1710", { roughness: 0.8, clearcoat: 0 }), []);
  const st = useMemo(() => phys("#D9B88A", { roughness: 0.7, clearcoat: 0 }), []);
  const z = 0.07 + 0.13 * full;
  return (
    <group>
      <group position={[0, 0, -z]} rotation={[-0.05 - 0.03 * full, 0, 0]}>
        <mesh geometry={g.back} material={m} />
      </group>
      <mesh geometry={g.side} material={inn} scale={[1, 1, Math.max(0.05, 2 * z - 0.04)]} />
      <group position={[0, 0, z]} rotation={[0.04 + 0.06 * full, 0, 0]}>
        <mesh geometry={g.front} material={m} />
        <mesh geometry={stitches()} material={st} position={[0, 0.49, 0.053]} />
        <group position={[-0.1, 0.5, 0.06]}>
          <BitSign size={0.42} material={full > 0.4 ? satinL() : satinD()} />
        </group>
        <mesh geometry={g.strap} material={m} position={[0.68, 0.56, 0.06]} />
        <mesh geometry={g.btn} material={satin()} position={[0.55, 0.56, 0.115]} />
      </group>
      {children}
    </group>
  );
};
export const Moth3D: React.FC<{ color?: string }> = ({ color = "#8E97A8" }) => {
  const f = useCurrentFrame();
  const m = usePhys(color, { roughness: 0.8, clearcoat: 0, side: THREE.DoubleSide });
  const wing = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.05);
    s.bezierCurveTo(0.1, 0.22, 0.42, 0.3, 0.44, 0.12);
    s.bezierCurveTo(0.46, 0, 0.3, -0.04, 0.24, -0.06);
    s.bezierCurveTo(0.34, -0.12, 0.26, -0.3, 0.12, -0.24);
    s.bezierCurveTo(0.04, -0.2, 0, -0.12, 0, -0.05);
    return new THREE.ShapeGeometry(s, 16);
  }, []);
  const a = 0.35 + 0.95 * Math.abs(Math.sin(f * 1.15));
  return (
    <group>
      <mesh material={m} scale={[0.045, 0.17, 0.045]}>
        <sphereGeometry args={[1, 18, 14]} />
      </mesh>
      {[1, -1].map((s) => (
        <group key={s} scale={[s, 1, 1]}>
          <mesh geometry={wing} material={m} rotation={[0, -a, 0]} />
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- sirena
const domeGeo = once(() => {
  const pts = [new THREE.Vector2(0.25, 0), new THREE.Vector2(0.25, 0.2)];
  for (let i = 1; i <= 14; i++) pts.push(new THREE.Vector2(0.25 * Math.cos((i / 14) * (PI / 2)) + 0.0001, 0.2 + 0.23 * Math.sin((i / 14) * (PI / 2))));
  return new THREE.LatheGeometry(pts, 44);
});
export const Siren3D: React.FC<{ on?: number; color?: string; phase?: number }> = ({ on = 1, color = "#FF2D20", phase = 0 }) => {
  const f = useCurrentFrame();
  const base = usePhys("#2A3550", { roughness: 0.35, metalness: 0.5 });
  const glass = useMemo(() => phys("#B3140C", { transparent: true, opacity: 0.72, roughness: 0.15, clearcoat: 1, side: THREE.DoubleSide }), []);
  glass.emissive.set(color);
  glass.emissiveIntensity = 0.05 + 0.75 * on;
  const lamp = useLit("#FFD0B8", 0.2 + 1 * on);
  const beam = useMemo(() => new THREE.ConeGeometry(0.62, 2.1, 36, 1, true).translate(0, -1.05, 0).rotateZ(PI / 2), []);
  return (
    <group>
      <mesh material={base} position={[0, 0.07, 0]}>
        <cylinderGeometry args={[0.31, 0.35, 0.14, 44]} />
      </mesh>
      <mesh material={lamp} position={[0, 0.3, 0]}>
        <sphereGeometry args={[0.1, 20, 14]} />
      </mesh>
      <mesh geometry={domeGeo()} material={glass} position={[0, 0.14, 0]} renderOrder={2} />
      {on > 0.02 ? (
        <group position={[0, 0.32, 0]} rotation={[0, f / 3.2 + phase, 0]}>
          {[0, PI].map((r) => (
            <mesh key={r} geometry={beam} rotation={[0, r, 0]} renderOrder={4}>
              <meshBasicMaterial color={color} transparent opacity={0.2 * on} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} toneMapped={false} />
            </mesh>
          ))}
        </group>
      ) : null}
    </group>
  );
};

// ---------------------------------------------------------------- periódico
const bars = (rows: [number, number, number][], h = 0.034) => mergeGeometries(rows.map(([x, y, w]) => new THREE.BoxGeometry(w, h, 0.008).translate(x + w / 2, y, 0)))!;
export const News3D: React.FC<{ title?: string; children?: React.ReactNode }> = ({ title = "THE WALL STREET JOURNAL", children }) => {
  const g = useMemo(() => {
    const col = (x: number, y0: number, n: number, w: number, s: string) => Array.from({ length: n }, (_, i): [number, number, number] => [x, y0 - i * 0.085, i === n - 1 ? w * 0.55 : w * (0.9 + 0.1 * random(`${s}${i}`))]);
    return {
      page: new RoundedBoxGeometry(1.9, 2.5, 0.05, 4, 0.02),
      rules: bars([[-0.84, 0.86, 1.68], [-0.84, 1.18, 1.68]], 0.014),
      heads: bars([[-0.84, 0.72, 1.62], [-0.84, 0.59, 1.18]], 0.085),
      text: bars([...col(0.32, 0.36, 9, 0.52, "a"), ...col(-0.84, -0.62, 6, 0.5, "b"), ...col(-0.27, -0.62, 6, 0.5, "c"), ...col(0.32, -0.45, 8, 0.52, "d")]),
      photo: new THREE.BoxGeometry(1.06, 0.92, 0.02),
    };
  }, []);
  const paper = usePhys("#B7B0A0", { roughness: 0.95, clearcoat: 0, envMapIntensity: 0.45 });
  const back = usePhys("#8F8A7E", { roughness: 0.95, clearcoat: 0, envMapIntensity: 0.4 });
  const ink = usePhys("#1C1B1A", { roughness: 0.9, clearcoat: 0 });
  const soft = usePhys("#6B675F", { roughness: 0.95, clearcoat: 0 });
  const blue = usePhys("#12326E", { roughness: 0.6 });
  return (
    <group>
      <mesh geometry={g.page} material={back} position={[0.05, -0.04, -0.06]} rotation={[0, 0, -0.035]} />
      <mesh geometry={g.page} material={paper} />
      <group position={[0, 0, 0.03]}>
        <Text3D text={title} material={ink} mode="none" size={0.148} depth={0.012} bevel={0} track={0.03} position={[0, 1.02, 0]} />
        <mesh geometry={g.rules} material={ink} />
        <mesh geometry={g.heads} material={ink} />
        <mesh geometry={g.text} material={soft} />
        <mesh geometry={g.photo} material={blue} position={[-0.31, -0.06, 0]} />
        <group position={[-0.31, -0.06, 0.03]}>{children}</group>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- ficha de víctima
export const Profile3D: React.FC<{ lock?: number }> = ({ lock = 0 }) => {
  const f = useCurrentFrame();
  const g = useMemo(
    () => ({
      card: new RoundedBoxGeometry(1.3, 1.6, 0.09, 6, 0.045),
      in: new RoundedBoxGeometry(0.86, 0.82, 0.04, 5, 0.02),
      rows: bars([[-0.42, -0.36, 0.84], [-0.42, -0.49, 0.62], [-0.42, -0.62, 0.74]], 0.06),
      head: new THREE.SphereGeometry(0.16, 28, 20),
      body: new THREE.SphereGeometry(0.29, 30, 18, 0, PI * 2, 0, PI / 2),
      ring: new THREE.TorusGeometry(0.36, 0.026, 12, 60),
      tick: new THREE.BoxGeometry(0.04, 0.24, 0.04),
    }),
    [],
  );
  const card = usePhys("#31446E", { roughness: 0.4 });
  const dark = usePhys("#0F1C3E", { roughness: 0.5 });
  const skin = usePhys("#8FA7D6", { roughness: 0.55 });
  const rows = usePhys("#6E87B8", { roughness: 0.6 });
  const red = useLit("#FF3B30", 0.9);
  const s = interpolate(lock, [0, 1], [2.1, 1], clamp);
  return (
    <group>
      <mesh geometry={g.card} material={card} />
      <mesh geometry={g.in} material={dark} position={[0, 0.27, 0.045]} />
      <mesh geometry={g.rows} material={rows} position={[0, 0, 0.055]} />
      <mesh geometry={g.head} material={skin} position={[0, 0.42, 0.1]} scale={[1, 1.1, 0.6]} />
      <mesh geometry={g.body} material={skin} position={[0, -0.05, 0.08]} scale={[1, 0.95, 0.45]} />
      {lock > 0.02 ? (
        <group position={[0, 0.32, 0.26]} scale={s} rotation={[0, 0, (1 - lock) * 1.4 + 0.05 * Math.sin(f / 7)]}>
          <mesh geometry={g.ring} material={red} />
          {[0, 1, 2, 3].map((i) => (
            <group key={i} rotation={[0, 0, (i * PI) / 2]}>
              <mesh geometry={g.tick} material={red} position={[0, 0.4, 0]} />
            </group>
          ))}
        </group>
      ) : null}
    </group>
  );
};
