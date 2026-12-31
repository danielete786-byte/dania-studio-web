/**
 * KIT 3D «COPIAR EN CLASE» — copias, plagios, exámenes, trampas, acusaciones entre empresas, cortes de acceso.
 *   Bot3D        robot articulado con el logo de su marca en el pecho (`brand` grok | claude…; mismas poses que Europa3D)   pies en y = 0
 *   Desk3D       pupitre de madera y metal                                            pies en y = 0, tablero en y = 0,86; 1,34 × 0,72
 *   Exam3D       hoja de examen que se va rellenando (`p` 0-1), nota en rojo o verde (`grade`, `gp`) y tachón (`strike`)   centrada, 0,92 × 1,24
 *   Pencil3D     lápiz con goma (punta en el origen, sube por +y)                     ~0,75 de largo
 *   Copier3D     fotocopiadora con tapa abierta, barra de luz (`scan` 0-1) y piloto (`led`)   base en y = 0, 1,76 de ancho, ~1,2 de alto (tapa hasta 2)
 *   Copy3D       fotocopia suelta con el logo del original en gris                    centrada, 0,56 × 0,74
 *   Scope3D      microscopio de perfil con una muestra minúscula encendida            base en y = 0, ~2,1 de alto
 *   Lens3D       lo que se ve por el ocular: miles de puntos grises y uno solo naranja (`zoom` 0-1)   centrada, radio 0,8
 *   Lever3D      interruptor de palanca de laboratorio (`on` 1-0) · leverTip(on) = dónde está el mango   placa centrada, 1,1 × 1,7
 */
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { EuMood, EuPose, Europa3D, idlePose } from "./europa3d";
import type { V3 } from "./models3d";
import { Text3D } from "./print3d";
import { BrandLogo3D } from "./props3d";

const PI = Math.PI;
const once = <T,>(f: () => T) => {
  let v: T | null = null;
  return () => (v ??= f());
};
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
const cl01 = (x: number) => Math.max(0, Math.min(1, x));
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
const vcMat = once(() => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, clearcoat: 0.45, envMapIntensity: 0.55 }));

// ---------------------------------------------------------------- robots de marca
const BOTS: Record<string, { shell: string; trim: string; band: string; eye: string; logo: string }> = {
  grok: { shell: "#1D2230", trim: "#AEBAD0", band: "#EEF3FC", eye: "#DCEAFF", logo: "#FFFFFF" },
  claude: { shell: "#CC6540", trim: "#EFD6C8", band: "#7E3519", eye: "#FFEBD2", logo: "#FFF3E8" },
};
export const Bot3D: React.FC<{ t: number; brand: "grok" | "claude"; pose?: EuPose; mood?: EuMood; look?: [number, number]; seed?: number; glow?: number }> = ({ t, brand, pose, mood = "on", look, seed = 0, glow = 0.35 }) => {
  const c = BOTS[brand];
  const p = pose ?? idlePose(t);
  const hip = 0.7 - 0.3 * (p.squat ?? 0) + (p.hop ?? 0);
  return (
    <group>
      <Europa3D t={t} seed={seed} pose={p} mood={mood} look={look} shell={c.shell} trim={c.trim} band={c.band} eye={c.eye} star={false} />
      <group position={[0, hip, 0]} rotation={[p.lean ?? 0, 0, 0]}>
        <group position={[0, 0.4, 0.275]} rotation={[-0.06, 0, 0]}>
          <BrandLogo3D slug={brand} size={0.27} depth={0.035} color={c.logo} metal={0.05} rough={0.45} glow={glow} />
        </group>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- pupitre
const deskG = once(() => {
  const l: THREE.BufferGeometry[] = [
    paint(box(1.34, 0.07, 0.72, 0.03).translate(0, 0.86, 0), "#A8672F"),
    paint(box(1.18, 0.16, 0.6, 0.02).translate(0, 0.745, 0), "#5E3617"),
    paint(box(1.18, 0.34, 0.035, 0.012).translate(0, 0.5, 0.24), "#7D4A20"),
  ];
  for (const x of [-0.56, 0.56]) {
    for (const z of [-0.26, 0.26]) l.push(paint(new THREE.CylinderGeometry(0.032, 0.032, 0.82, 14).translate(x, 0.41, z), "#8C98AE"));
    l.push(paint(box(0.05, 0.05, 0.62, 0.016).translate(x, 0.12, 0), "#8C98AE"));
  }
  return fuse(l);
});
export const Desk3D: React.FC = () => <mesh geometry={deskG()} material={vcMat()} />;

// ---------------------------------------------------------------- examen
const examG = once(() => ({
  page: new RoundedBoxGeometry(0.92, 1.24, 0.03, 3, 0.012),
  rule: new THREE.BoxGeometry(0.76, 0.012, 0.006),
  margin: new THREE.BoxGeometry(0.008, 1.1, 0.006),
  bar: new THREE.BoxGeometry(1, 0.05, 0.008).translate(0.5, 0, 0),
  dot: new THREE.CylinderGeometry(0.034, 0.034, 0.008, 24).rotateX(PI / 2),
  ring: new THREE.TorusGeometry(0.21, 0.018, 12, 56).scale(1.16, 0.94, 1),
  strike: box(0.62, 0.045, 0.02, 0.01),
}));
const ROWS = [0.62, 0.5, 0.58, 0.4, 0.6, 0.34];
export const Exam3D: React.FC<{ p?: number; title?: string; slug?: string; ink?: string; grade?: string; gp?: number; good?: boolean; strike?: number; paper?: string }> = ({ p = 1, title = "EXAMEN", slug, ink = "#2F5BD0", grade, gp = 1, good = false, strike = 0, paper = "#D9D4C4" }) => {
  const g = examG();
  const sheet = usePhys(paper, { roughness: 0.92, clearcoat: 0, envMapIntensity: 0.42 });
  const dark = usePhys("#1A1C24", { roughness: 0.9, clearcoat: 0 });
  const line = usePhys("#A9A493", { roughness: 0.95, clearcoat: 0 });
  const pen = usePhys(ink, { roughness: 0.7, clearcoat: 0.1, emissive: new THREE.Color(ink), emissiveIntensity: 0.25 });
  const c = good ? "#12A150" : "#E0182D";
  const mark = usePhys(c, { roughness: 0.55, clearcoat: 0.3 });
  const red = usePhys("#E0182D", { roughness: 0.55, clearcoat: 0.3, emissive: new THREE.Color("#E0182D"), emissiveIntensity: 0.45 });
  mark.emissive.set(c);
  mark.emissiveIntensity = 0.45;
  return (
    <group>
      <mesh geometry={g.page} material={sheet} />
      <group position={[0, 0, 0.019]}>
        {slug ? (
          <group position={[-0.31, 0.49, 0.008]}>
            <BrandLogo3D slug={slug} size={0.15} depth={0.012} metal={0.05} rough={0.6} color={slug === "grok" ? "#14161D" : undefined} />
          </group>
        ) : null}
        <Text3D text={title} material={dark} mode="none" size={0.115} depth={0.008} bevel={0} position={[slug ? 0.08 : 0, 0.49, 0]} />
        <mesh geometry={g.rule} material={dark} position={[0, 0.385, 0]} />
        {ROWS.map((w, i) => {
          const q = cl01(p * ROWS.length - i);
          const y = 0.27 - i * 0.142;
          return (
            <React.Fragment key={i}>
              <mesh geometry={g.dot} material={line} position={[-0.35, y, 0]} />
              {q > 0.01 ? <mesh geometry={g.bar} material={pen} position={[-0.27, y, 0.002]} scale={[w * q, 1, 1]} /> : null}
            </React.Fragment>
          );
        })}
        {grade && gp > 0.01 ? (
          <group position={[0.24, -0.4, 0.03]} rotation={[0, 0, -0.12]} scale={gp}>
            <mesh geometry={g.ring} material={mark} />
            <Text3D text={grade} material={mark} mode="none" size={0.24} depth={0.03} bevel={0.004} />
          </group>
        ) : null}
        {strike > 0.01 ? <mesh geometry={g.strike} material={red} position={[-0.03 + 0.27 * strike, -0.547 + 0.147 * strike, 0.075]} rotation={[0, 0, 0.5]} scale={[strike, 1.3, 1]} /> : null}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- lápiz
const pencilG = once(() =>
  fuse([
    paint(new THREE.ConeGeometry(0.022, 0.05, 6).rotateX(PI).translate(0, 0.025, 0), "#1B1D26"),
    paint(new THREE.CylinderGeometry(0.055, 0.02, 0.1, 6).translate(0, 0.1, 0), "#E8C08A"),
    paint(new THREE.CylinderGeometry(0.055, 0.055, 0.46, 6).translate(0, 0.38, 0), "#F2B01E"),
    paint(new THREE.CylinderGeometry(0.057, 0.057, 0.06, 16).translate(0, 0.64, 0), "#B8C2D4"),
    paint(new THREE.CylinderGeometry(0.054, 0.054, 0.08, 16).translate(0, 0.71, 0), "#F0707C"),
  ])
);
export const Pencil3D: React.FC = () => <mesh geometry={pencilG()} material={vcMat()} />;

// ---------------------------------------------------------------- fotocopiadora
const copierG = once(() => {
  const l = [
    paint(box(1.66, 0.98, 0.98, 0.05).translate(0, 0.55, 0), "#B7C1D3"),
    paint(box(1.6, 0.08, 0.92, 0.02).translate(0, 0.04, 0), "#252C3D"),
    paint(box(1.78, 0.14, 1.08, 0.04).translate(0, 1.09, 0), "#2B3448"),
    paint(box(1.3, 0.09, 0.03, 0.01).translate(0, 0.9, 0.49), "#10141F"),
  ];
  for (const y of [0.24, 0.5]) {
    l.push(paint(box(1.5, 0.235, 0.02, 0.01).translate(0, y, 0.492), "#A2AEC4"));
    l.push(paint(box(0.4, 0.035, 0.03, 0.012).translate(0, y + 0.06, 0.508), "#39445E"));
  }
  return fuse(l);
});
const copierP = once(() => ({
  glass: box(1.24, 0.016, 0.8, 0.006),
  bar: box(0.07, 0.022, 0.8, 0.008),
  lid: box(1.36, 0.07, 0.9, 0.03).translate(0, 0, 0.45),
  panel: box(0.42, 0.05, 0.2, 0.014),
  btn: new THREE.CylinderGeometry(0.052, 0.052, 0.04, 28),
  led: new THREE.SphereGeometry(0.036, 18, 14),
}));
export const Copier3D: React.FC<{ scan?: number; led?: string; lid?: number; slug?: string; press?: number; children?: React.ReactNode }> = ({ scan = 0, led = "#2ECC71", lid = 1.12, slug = "grok", press = 0, children }) => {
  const g = copierP();
  const glass = usePhys("#9FD4FF", { roughness: 0.1, clearcoat: 1, emissive: new THREE.Color("#4FA8FF"), emissiveIntensity: 0.7 });
  const lite = useLit("#F2FAFF", 2.1);
  const dark = usePhys("#2B3448", { roughness: 0.4 });
  const stop = usePhys("#E0182D", { roughness: 0.35, emissive: new THREE.Color("#E0182D"), emissiveIntensity: 0.5 });
  const pilot = useLit(led, 1.5);
  return (
    <group>
      <mesh geometry={copierG()} material={vcMat()} />
      <mesh geometry={g.glass} material={glass} position={[0, 1.168, 0]} />
      <mesh geometry={g.bar} material={lite} position={[-0.56 + 1.12 * scan, 1.182, 0]} />
      <group position={[0, 1.18, -0.5]} rotation={[-lid, 0, 0]}>
        <mesh geometry={g.lid} material={dark} />
        <group position={[0, -0.045, 0.48]} rotation={[PI / 2, 0, 0]}>{children}</group>
      </group>
      <group position={[0.62, 1.2, 0.5]} rotation={[0.5, 0, 0]}>
        <mesh geometry={g.panel} material={dark} />
        <mesh geometry={g.btn} material={stop} position={[0.08, 0.035 - 0.02 * press, 0]} />
        <mesh geometry={g.led} material={pilot} position={[-0.12, 0.035, 0]} />
      </group>
      <group position={[0, 0.74, 0.5]}>
        <BrandLogo3D slug={slug} size={0.2} depth={0.03} color="#141824" metal={0.1} rough={0.5} />
      </group>
    </group>
  );
};
const copyG = once(() => {
  const l = [paint(box(0.56, 0.74, 0.014, 0.006), "#D3D6DD")];
  for (let i = 0; i < 4; i++) l.push(paint(new THREE.BoxGeometry(0.4 * (i === 3 ? 0.55 : 1), 0.026, 0.006).translate(i === 3 ? -0.09 : 0, -0.12 - i * 0.062, 0.009), "#8E939F"));
  return fuse(l);
});
const paperMat = once(() => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.92, clearcoat: 0, envMapIntensity: 0.42, side: THREE.DoubleSide }));
export const Copy3D: React.FC<{ slug?: string; color?: string }> = ({ slug = "claude", color = "#4A505E" }) => (
  <group>
    <mesh geometry={copyG()} material={paperMat()} />
    <group position={[0, 0.13, 0.012]}>
      <BrandLogo3D slug={slug} size={0.27} depth={0.01} color={color} metal={0.05} rough={0.7} />
    </group>
  </group>
);

// ---------------------------------------------------------------- microscopio
const scopeG = once(() => {
  const arm = new THREE.TorusGeometry(0.66, 0.095, 18, 44, PI * 0.94).rotateZ(PI * 0.55).translate(0, 1.02, 0);
  const l = [
    paint(box(1.12, 0.15, 0.74, 0.06).translate(-0.04, 0.075, 0), "#27314A"),
    paint(arm, "#D8E1F0"),
    paint(box(0.86, 0.065, 0.56, 0.02).translate(0.02, 0.68, 0), "#27314A"),
    paint(new THREE.CylinderGeometry(0.155, 0.155, 0.66, 34).translate(0, 1.42, 0), "#D8E1F0"),
    paint(new THREE.CylinderGeometry(0.17, 0.17, 0.09, 34).translate(0, 1.2, 0), "#C99A3A"),
    paint(new THREE.CylinderGeometry(0.115, 0.075, 0.2, 30).translate(0, 1.03, 0), "#39445E"),
    paint(new THREE.CylinderGeometry(0.055, 0.04, 0.11, 24).translate(0, 0.885, 0), "#C99A3A"),
    paint(new THREE.CylinderGeometry(0.105, 0.105, 0.24, 30).translate(0, 1.86, 0), "#27314A"),
    paint(new THREE.CylinderGeometry(0.135, 0.12, 0.07, 30).translate(0, 2.0, 0), "#39445E"),
    paint(new THREE.CylinderGeometry(0.13, 0.13, 0.32, 30).rotateX(PI / 2).translate(-0.6, 0.86, 0), "#C99A3A"),
    paint(new THREE.CylinderGeometry(0.17, 0.2, 0.14, 30).translate(0, 0.22, 0), "#39445E"),
  ];
  return fuse(l);
});
export const Scope3D: React.FC<{ on?: number; beat?: number }> = ({ on = 1, beat = 0 }) => {
  const glass = usePhys("#BFE6FF", { roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.75, emissive: new THREE.Color("#5CC2FF"), emissiveIntensity: 0.45 });
  const lamp = useLit("#D8F3FF", 0.4 + 1.4 * on);
  const dot = useLit("#FF8A55", 1.6);
  const slide = useMemo(() => box(0.52, 0.02, 0.2, 0.006), []);
  return (
    <group>
      <mesh geometry={scopeG()} material={vcMat()} />
      <mesh material={lamp} position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.03, 32]} />
      </mesh>
      <mesh geometry={slide} material={glass} position={[0.02, 0.724, 0.06]} />
      <mesh material={dot} position={[0, 0.745, 0.13]} scale={1 + 0.8 * beat}>
        <sphereGeometry args={[0.022, 16, 12]} />
      </mesh>
    </group>
  );
};
const lensG = once(() => {
  const n = 520;
  const l: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const r = 0.72 * Math.sqrt((i + 0.5) / n);
    const a = i * 2.399963;
    if (r < 0.055) continue;
    l.push(new THREE.CircleGeometry(0.0125 + 0.006 * random(`ln${i}`), 8).translate(r * Math.cos(a), r * Math.sin(a), 0));
  }
  return { dots: fuse(l), ring: new THREE.TorusGeometry(0.8, 0.075, 18, 72), disc: new THREE.CircleGeometry(0.8, 64), tiny: new THREE.CircleGeometry(0.022, 20), hoop: new THREE.TorusGeometry(0.1, 0.009, 10, 40) };
});
/** `zoom` acerca el punto naranja (1 = se ve el logo dentro). */
export const Lens3D: React.FC<{ zoom?: number; beat?: number; slug?: string }> = ({ zoom = 0, beat = 0, slug = "claude" }) => {
  const g = lensG();
  const rim = usePhys("#D8E1F0", { metalness: 0.55, roughness: 0.24 });
  const back = useLit("#071A33", 1);
  const dots = useLit("#7F9CC9", 0.78);
  const hot = useLit("#FF7A45", 1.5);
  return (
    <group>
      <mesh geometry={g.disc} material={back} />
      <group position={[0, 0, 0.012]}>
        <mesh geometry={g.dots} material={dots} />
        {zoom < 0.5 ? <mesh geometry={g.tiny} material={hot} position={[0, 0, 0.004]} /> : null}
        <mesh geometry={g.hoop} material={hot} position={[0, 0, 0.012]} scale={1 + 1.6 * zoom + 0.5 * beat} />
        {zoom > 0.02 ? (
          <group position={[0, 0, 0.02]} scale={zoom}>
            <BrandLogo3D slug={slug} size={0.27} depth={0.02} metal={0.05} rough={0.5} glow={0.5} />
          </group>
        ) : null}
      </group>
      <mesh geometry={g.ring} material={rim} position={[0, 0, 0.03]} />
    </group>
  );
};

// ---------------------------------------------------------------- palanca
const LV = { y: -0.42, len: 0.92, z: 0.14 };
const leverA = (on: number) => (1 - on) * 2.05;
/** Centro del mango (en el sistema de Lever3D) para `on` 1 (arriba, conectado) → 0 (abajo, cortado). */
export const leverTip = (on: number): V3 => [0, LV.y + LV.len * Math.cos(leverA(on)), LV.z + LV.len * Math.sin(leverA(on))];
const leverG = once(() => {
  const l = [paint(box(1.1, 1.7, 0.13, 0.05), "#1C2438"), paint(box(0.98, 1.58, 0.02, 0.01).translate(0, 0, 0.066), "#2C3856")];
  for (const x of [-0.24, 0.24]) {
    for (const y of [LV.y, 0.42]) {
      l.push(paint(box(0.05, 0.2, 0.16, 0.012).translate(x - 0.06, y, 0.13), "#C98A3A"));
      l.push(paint(box(0.05, 0.2, 0.16, 0.012).translate(x + 0.06, y, 0.13), "#C98A3A"));
    }
  }
  return { plate: fuse(l), arm: fuse([...[-0.24, 0.24].map((x) => paint(box(0.05, 0.98, 0.09, 0.014).translate(x, 0.4, 0), "#E3A24C")), paint(box(0.62, 0.09, 0.09, 0.03).translate(0, 0.86, 0), "#39445E")]), grip: new THREE.CapsuleGeometry(0.085, 0.34, 8, 24).rotateZ(PI / 2) };
});
export const Lever3D: React.FC<{ on?: number; label?: string; sub?: string }> = ({ on = 1, label = "ACCESO", sub }) => {
  const g = leverG();
  const red = usePhys("#E0182D", { roughness: 0.3, clearcoat: 1 });
  const live = on > 0.92;
  const bulb = useLit(live ? "#2ECC71" : "#FF3B30", 1.5);
  const ink = useLit("#FFFFFF", 0.72);
  return (
    <group>
      <mesh geometry={g.plate} material={vcMat()} />
      <Text3D text={label} material={ink} mode="none" size={sub ? 0.15 : 0.165} depth={0.012} bevel={0} position={[sub ? 0 : 0.08, sub ? 0.755 : 0.715, 0.085]} />
      {sub ? <Text3D text={sub} material={ink} mode="none" size={0.105} depth={0.012} bevel={0} position={[0, 0.605, 0.085]} /> : null}
      <mesh material={bulb} position={[sub ? 0 : -0.4, sub ? -0.7 : 0.715, 0.1]}>
        <sphereGeometry args={[0.06, 22, 16]} />
      </mesh>
      <group position={[0, LV.y, LV.z]} rotation={[leverA(on), 0, 0]}>
        <mesh geometry={g.arm} material={vcMat()} />
        <mesh geometry={g.grip} material={red} position={[0, LV.len, 0]} />
      </group>
    </group>
  );
};
