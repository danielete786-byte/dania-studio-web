/**
 * KIT 3D «BANCOS» — banca online, cortes de servicio, ciberataques a bancos, efectivo, tarjetas y mapa de Europa.
 *   EuroMap3D   mapa de Europa en relieve con fronteras reales (Natural Earth, dominio público; datos en data/europa-mapa.json): `lit` {IT: 0-1, …} levanta y
 *               enciende países en rojo, `ok` enciende España en verde   centrado, ~3,8 × 3,6, mira a +z; PINS da la posición de cada país
 *   Bank3D      edificio de banco con columnas y luz dentro (`on` 0-1)      base en y = 0, ~1 × 0,98
 *   Roller3D    persiana metálica (`p` 0 arriba – 1 cerrada); los hijos van colgados de ella      base en y = 0, `w` × `h`
 *   BankApp3D   móvil con una app de banco sin marca (`on` 0-1) y su persiana delante (`p`)        centrado, 1,16 × 2,26
 *   Piggy3D     hucha con forma de cerdito: `fear` 0-1 la asusta, `joy` 0-1 sonríe                 base en y = 0, ~1,45 de alto, mira a +z
 *   Bill3D      billete de euro inventado (sin copiar los de verdad): `kind` 0 | 1 | 2             centrado, 1 × 0,54
 *   Pos3D       datáfono: `ok` 0-1 aprueba el pago (pantalla y pilotos en verde)                   base en y = 0, ~0,95 × 1,7
 *   Euro3D      símbolo del euro                                                                 centrado, radio `r`
 *   Hang3D      cartel de cartón colgado de un clavo («CERRADO»)                                   colgado del origen, 1,5 × 0,86
 *   Crowd3D     clientes como figuritas en gradas: `mood(i)` da [color, salto]                     base en y = 0, centrado en x
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import MAPA from "./data/europa-mapa.json";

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
const vcMat = once(() => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, clearcoat: 0.45, envMapIntensity: 0.6 }));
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

// ---------------------------------------------------------------- mapa de Europa
type Code = keyof typeof MAPA.c;
export const PINS = MAPA.pins as Record<"IT" | "NL" | "DE" | "FR" | "BE" | "MT" | "ES", [number, number]>;
const HOT = ["IT", "NL", "DE", "FR", "BE", "MT"] as const;
const land = (codes: Code[], depth: number) =>
  fuse(
    codes.map((c) =>
      new THREE.ExtrudeGeometry(
        (MAPA.c[c] as number[][][]).map((r) => new THREE.Shape(r.map(([x, y]) => new THREE.Vector2(x, y)))),
        { depth, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.012, bevelOffset: -0.018, bevelSegments: 2, curveSegments: 4 },
      ),
    ),
  );
const mapG = once(() => ({
  rest: land((Object.keys(MAPA.c) as Code[]).filter((c) => c !== "ES" && !(HOT as readonly string[]).includes(c)), 0.07),
  es: land(["ES"], 0.1),
  hot: HOT.map((c) => (c === "MT" ? null : land([c], 0.1))),
  pin: new THREE.SphereGeometry(0.055, 24, 18),
  ring: new THREE.RingGeometry(0.86, 1, 48),
}));
export const EuroMap3D: React.FC<{ lit?: Partial<Record<(typeof HOT)[number], number>>; ok?: number; t?: number; color?: string }> = ({ lit = {}, ok = 0, t = 0, color = "#2A56B8" }) => {
  const g = mapG();
  const rest = usePhys(color, { roughness: 0.42, metalness: 0.2, clearcoat: 0.8, emissive: new THREE.Color("#0C2E86"), emissiveIntensity: 0.42 });
  const mats = useMemo(() => HOT.map(() => new THREE.MeshPhysicalMaterial({ roughness: 0.36, metalness: 0.15, clearcoat: 0.9, envMapIntensity: 0.7 })), []);
  const es = usePhys(color, { roughness: 0.36, metalness: 0.15, clearcoat: 0.9 });
  es.color.set(color).lerp(new THREE.Color("#18A558"), ok);
  es.emissive.set("#0C2E86").lerp(new THREE.Color("#1FD873"), ok);
  es.emissiveIntensity = 0.42 + 0.3 * ok;
  const dot = useLit("#FF5A48", 1.1);
  return (
    <group>
      <mesh geometry={g.rest} material={rest} />
      <mesh geometry={g.es} material={es} scale={[1, 1, 1 + 1.6 * ok]} />
      {HOT.map((c, i) => {
        const k = lit[c] ?? 0;
        const m = mats[i];
        m.color.set(color).lerp(new THREE.Color("#C31E22"), k);
        m.emissive.set("#0C2E86").lerp(new THREE.Color("#FF2A22"), k);
        m.emissiveIntensity = 0.42 + k * (0.18 + 0.12 * Math.sin(t / 3.4 + i));
        const q = ((t / 26 + i * 0.17) % 1 + 1) % 1;
        const p = PINS[c];
        return (
          <React.Fragment key={c}>
            {g.hot[i] ? <mesh geometry={g.hot[i]!} material={m} scale={[1, 1, 1 + 1.6 * k]} /> : null}
            {k > 0.01 ? (
              <group position={[p[0], p[1], c === "MT" ? 0.06 : 0.36]}>
                <mesh geometry={g.pin} material={dot} scale={k * (c === "MT" ? 1.25 : 0.9)} />
                <mesh geometry={g.ring} scale={0.07 + 0.24 * q}>
                  <meshBasicMaterial color="#FF8A7C" transparent opacity={0.85 * k * (1 - q)} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
                </mesh>
              </group>
            ) : null}
          </React.Fragment>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- euro
const euroG = (r: number, k: number, d: number) => {
  const arc = new THREE.Shape();
  const a0 = 0.72;
  arc.absarc(0, 0, r, a0, 2 * PI - a0, false);
  arc.absarc(0, 0, r - k, 2 * PI - a0, a0, true);
  arc.closePath();
  const ex = { depth: d, bevelEnabled: true, bevelThickness: 0.02 * r, bevelSize: 0.02 * r, bevelSegments: 2, curveSegments: 48 };
  const bar = (y: number) => {
    const s = new THREE.Shape();
    s.moveTo(-r * 1.22, y - k * 0.3);
    s.lineTo(r * 0.28, y - k * 0.3);
    s.lineTo(r * 0.36, y + k * 0.3);
    s.lineTo(-r * 1.14, y + k * 0.3);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, ex);
  };
  return fuse([new THREE.ExtrudeGeometry(arc, ex), bar(r * 0.2), bar(-r * 0.2)]).translate(0.06 * r, 0, -d / 2);
};
export const Euro3D: React.FC<{ r?: number; depth?: number; color?: string; glow?: number }> = ({ r = 1, depth = 0.3, color = "#F0AE28", glow = 0 }) => {
  const g = useMemo(() => euroG(r, r * 0.3, depth), [r, depth]);
  const m = usePhys(color, { metalness: 0.55, roughness: 0.26, clearcoat: 0.9, envMapIntensity: 1 });
  m.emissive.set(color);
  m.emissiveIntensity = 0.12 + 0.6 * glow;
  return <mesh geometry={g} material={m} />;
};

// ---------------------------------------------------------------- banco
const bankG = once(() => {
  const S = "#AEBBD3";
  const tri = new THREE.Shape([new THREE.Vector2(-0.53, 0), new THREE.Vector2(0.53, 0), new THREE.Vector2(0, 0.25)]);
  const ped = new THREE.ExtrudeGeometry(tri, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 }).translate(0, 0.73, -0.25);
  return {
    body: fuse([
      paint(box(1.16, 0.06, 0.72, 0.012).translate(0, 0.03, 0.03), S, 0.85),
      paint(box(1.06, 0.06, 0.62, 0.012).translate(0, 0.09, 0.01), S, 0.95),
      paint(box(0.94, 0.52, 0.3, 0.012).translate(0, 0.38, -0.12), "#5C6B8C"),
      ...[-0.42, -0.21, 0.21, 0.42].map((x) => paint(new THREE.CylinderGeometry(0.042, 0.05, 0.5, 20).translate(x, 0.37, 0.19), "#D5DEEE")),
      ...[-0.42, -0.21, 0.21, 0.42].map((x) => paint(box(0.12, 0.035, 0.12, 0.01).translate(x, 0.63, 0.19), S)),
      paint(box(1.04, 0.09, 0.54, 0.012).translate(0, 0.69, 0), S),
      paint(ped.toNonIndexed(), "#C3CEE2"),
    ]),
    win: fuse([box(0.16, 0.36, 0.02, 0.01), box(0.1, 0.3, 0.02, 0.01).translate(-0.315, 0, 0), box(0.1, 0.3, 0.02, 0.01).translate(0.315, 0, 0)]).translate(0, 0.32, 0.04),
    sign: euroG(0.07, 0.024, 0.02).translate(0, 0.82, 0.29),
  };
});
export const Bank3D: React.FC<{ on?: number; light?: string; dead?: string }> = ({ on = 1, light = "#FFB03A", dead = "#7A0F16" }) => {
  const g = bankG();
  const w = useLit(light);
  const b = useMemo(() => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, clearcoat: 0.45, envMapIntensity: 0.6 }), []);
  const k = cl01(on);
  w.color.set(dead).lerp(new THREE.Color(light).multiplyScalar(1.15), k);
  b.color.set("#4A5578").lerp(new THREE.Color("#F2E4CC"), k); // apagado: piedra oscura; encendido: cálida
  b.emissive.set("#FF9A2E");
  b.emissiveIntensity = 0.1 * k;
  b.envMapIntensity = 0.3 + 0.3 * k;
  return (
    <group>
      <mesh geometry={g.body} material={b} />
      <mesh geometry={g.win} material={w} />
      <mesh geometry={g.sign} material={w} />
    </group>
  );
};

// ---------------------------------------------------------------- persiana metálica
export const Roller3D: React.FC<{ p: number; w?: number; h?: number; n?: number; color?: string; accent?: string; housing?: boolean; rails?: boolean; children?: React.ReactNode }> = ({ p, w = 1, h = 2, n = 16, color = "#9DABC6", accent = "#F5B81C", housing = true, rails = true, children }) => {
  const m = usePhys(color, { metalness: 0.62, roughness: 0.34, clearcoat: 0.5, envMapIntensity: 0.85 });
  const dark = usePhys("#39445E", { metalness: 0.5, roughness: 0.36 });
  const ac = usePhys(accent, { roughness: 0.4, emissive: new THREE.Color(accent), emissiveIntensity: 0.25 });
  const sh = h / n;
  const y0 = h * (1 - cl01(p));
  const lama = useMemo(() => {
    // lama con relieve: cara curva hacia +z
    const s = new THREE.Shape();
    s.moveTo(0, -sh / 2);
    s.quadraticCurveTo(0.055, -sh * 0.32, 0.055, 0);
    s.quadraticCurveTo(0.055, sh * 0.34, 0.012, sh * 0.44);
    s.lineTo(0, sh / 2);
    s.lineTo(-0.02, sh / 2);
    s.lineTo(-0.02, -sh / 2);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -w / 2).rotateY(-PI / 2);
  }, [sh, w]);
  return (
    <group>
      {rails
        ? [-1, 1].map((d) => (
            <mesh key={d} material={dark} position={[d * (w / 2 + 0.02), h / 2, 0]}>
              <boxGeometry args={[0.05, h, 0.1]} />
            </mesh>
          ))
        : null}
      {Array.from({ length: n }, (_, i) => {
        const y = y0 + (i + 0.5) * sh;
        return y < h - sh * 0.2 ? <mesh key={i} geometry={lama} material={m} position={[0, y, 0]} /> : null;
      })}
      {p > 0.02 ? (
        <>
          <mesh material={dark} position={[0, y0 + 0.02, 0.01]}>
            <boxGeometry args={[w, 0.085, 0.09]} />
          </mesh>
          <mesh material={ac} position={[0, y0 + 0.02, 0.062]}>
            <boxGeometry args={[w * 0.96, 0.03, 0.006]} />
          </mesh>
        </>
      ) : null}
      {housing ? (
        <mesh material={dark} position={[0, h + 0.05, 0.02]}>
          <boxGeometry args={[w + 0.12, 0.2, 0.2]} />
        </mesh>
      ) : null}
      {children && p > 0.3 ? <group position={[0, y0 + h * 0.56, 0.1]}>{children}</group> : null}
    </group>
  );
};

// ---------------------------------------------------------------- móvil con app de banco
const appTex = once(() =>
  canvas(520, 1060, (c) => {
    const r = (x: number, y: number, w: number, h: number, k: number, f: string | CanvasGradient) => {
      c.fillStyle = f;
      c.beginPath();
      c.roundRect(x, y, w, h, k);
      c.fill();
    };
    const t = (s: string, x: number, y: number, z: number, f: string, w = 800, al: CanvasTextAlign = "left") => {
      c.fillStyle = f;
      c.font = `${w} ${z}px ${SANS}`;
      c.textAlign = al;
      c.fillText(s, x, y);
    };
    const bg = c.createLinearGradient(0, 0, 0, 1060);
    bg.addColorStop(0, "#0E3FA8");
    bg.addColorStop(0.42, "#1656D6");
    bg.addColorStop(0.43, "#DCE7FA");
    bg.addColorStop(1, "#C7D7F3");
    c.fillStyle = bg;
    c.fillRect(0, 0, 520, 1060);
    r(200, 22, 120, 26, 13, "#071B4A");
    t("Tu banco", 40, 122, 46, "#FFFFFF", 900);
    r(426, 80, 56, 56, 28, "#FFC94A");
    t("€", 454, 124, 44, "#5A3400", 900, "center");
    r(34, 168, 452, 214, 30, "rgba(255,255,255,0.14)");
    t("Saldo disponible", 64, 228, 30, "#CFE0FF", 700);
    t("•••••• €", 64, 318, 76, "#FFFFFF", 900);
    ["Enviar", "Tarjeta", "Recibos"].forEach((s, i) => {
      r(44 + i * 150, 430, 132, 132, 30, ["#1F7BFF", "#17A65B", "#E8703F"][i]);
      c.strokeStyle = "#FFFFFF";
      c.lineWidth = 10;
      c.lineCap = "round";
      c.lineJoin = "round";
      c.beginPath();
      const x = 110 + i * 150;
      if (i === 0) {
        c.moveTo(x - 30, 496);
        c.lineTo(x + 30, 496);
        c.moveTo(x + 6, 472);
        c.lineTo(x + 30, 496);
        c.lineTo(x + 6, 520);
      } else if (i === 1) {
        c.roundRect(x - 36, 472, 72, 48, 9);
        c.moveTo(x - 36, 490);
        c.lineTo(x + 36, 490);
      } else {
        c.roundRect(x - 26, 464, 52, 64, 7);
        c.moveTo(x - 10, 486);
        c.lineTo(x + 10, 486);
        c.moveTo(x - 10, 506);
        c.lineTo(x + 10, 506);
      }
      c.stroke();
      t(s, x, 602, 27, "#0B2A66", 800, "center");
    });
    ["Nómina", "Luz", "Súper", "Alquiler"].forEach((s, i) => {
      const y = 642 + i * 98;
      r(34, y, 452, 82, 22, "#FFFFFF");
      r(52, y + 17, 48, 48, 24, ["#2ECC71", "#F7B733", "#1F7BFF", "#E8703F"][i]);
      t(s, 122, y + 53, 32, "#0B2A66", 800);
      t(i ? "– •• €" : "+ ••• €", 462, y + 53, 32, i ? "#8A97B4" : "#17A65B", 900, "right");
    });
  }),
);
const phoneG = once(() => ({ body: new RoundedBoxGeometry(1.16, 2.26, 0.16, 7, 0.1), scr: new THREE.PlaneGeometry(1.04, 2.12), isle: box(0.26, 0.06, 0.02, 0.028) }));
export const BankApp3D: React.FC<{ on?: number; p?: number; color?: string; children?: React.ReactNode }> = ({ on = 1, p = 0, color = "#2B3650", children }) => {
  const g = phoneG();
  const b = usePhys(color, { metalness: 0.7, roughness: 0.24, clearcoat: 0.8 });
  const s = useMemo(() => new THREE.MeshBasicMaterial({ map: appTex(), toneMapped: false }), []);
  s.color.setScalar(0.1 + 0.78 * on);
  const ink = usePhys("#05070C", { roughness: 0.3 });
  return (
    <group>
      <mesh geometry={g.body} material={b} />
      <mesh geometry={g.scr} material={s} position={[0, 0, 0.083]} />
      <mesh geometry={g.isle} material={ink} position={[0, 0.99, 0.09]} />
      <group position={[0, -1.07, 0.13]}>
        <Roller3D p={p} w={1.06} h={2.1} n={17} housing={p > 0.01} rails={false}>
          {children}
        </Roller3D>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- cartel colgado
export const Hang3D: React.FC<{ a?: string; b?: string; c?: string; swing?: number; color?: string }> = ({ a = "CERRADO", b = "HASTA EL LUNES 4", c, swing = 0, color = "#C4203C" }) => {
  const tex = useMemo(
    () =>
      canvas(900, 516, (x) => {
        x.fillStyle = color;
        x.beginPath();
        x.roundRect(0, 0, 900, 516, 46);
        x.fill();
        x.strokeStyle = "#FFF3DC";
        x.lineWidth = 12;
        x.beginPath();
        x.roundRect(26, 26, 848, 464, 30);
        x.stroke();
        x.fillStyle = "#FFF3DC";
        x.textAlign = "center";
        x.font = "400 214px Anton, Impact, sans-serif";
        x.fillText(a, 450, 262, 790);
        x.font = `400 ${c ? 92 : 112}px Anton, Impact, sans-serif`;
        x.fillText(b, 450, c ? 372 : 410, 790);
        if (c) {
          x.font = "400 74px Anton, Impact, sans-serif";
          x.fillStyle = "#FFD66B";
          x.fillText(c, 450, 458, 790);
        }
      }),
    [a, b, c, color],
  );
  const face = useMemo(() => new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.55, clearcoat: 0.35, envMapIntensity: 0.5 }), [tex]);
  const edge = usePhys("#7A1020", { roughness: 0.6 });
  const cord = usePhys("#E8EEF9", { roughness: 0.6 });
  return (
    <group rotation={[0, 0, swing]}>
      {[-1, 1].map((d) => (
        <mesh key={d} material={cord} position={[d * 0.26, -0.13, 0.02]} rotation={[0, 0, d * 1.1]}>
          <cylinderGeometry args={[0.014, 0.014, 0.58, 10]} />
        </mesh>
      ))}
      <mesh material={cord} position={[0, 0, 0.03]}>
        <sphereGeometry args={[0.045, 20, 14]} />
      </mesh>
      <mesh material={edge} geometry={useMemo(() => box(1.5, 0.86, 0.06, 0.028), [])} position={[0, -0.69, 0]} />
      <mesh material={face} position={[0, -0.69, 0.032]}>
        <planeGeometry args={[1.48, 0.84]} />
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------- hucha
const pigG = once(() => {
  const leg = (x: number, z: number) => new THREE.CylinderGeometry(0.13, 0.15, 0.32, 24).translate(x, 0.16, z);
  const ear = (d: number) => {
    const s = new THREE.Shape();
    s.moveTo(-0.17, 0);
    s.quadraticCurveTo(-0.15, 0.26, 0.02, 0.38);
    s.quadraticCurveTo(0.17, 0.24, 0.17, 0);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4, curveSegments: 14 }).rotateX(-0.25).rotateZ(-d * 0.42).translate(d * 0.37, 1.2, 0.16);
  };
  const ni = (g: THREE.BufferGeometry) => {
    const q = g.index ? g.toNonIndexed() : g;
    q.deleteAttribute("uv");
    return q;
  };
  return {
    body: fuse([
      ni(new THREE.SphereGeometry(0.62, 56, 42).scale(1.08, 0.95, 1.12).translate(0, 0.8, 0)),
      ni(new THREE.CylinderGeometry(0.235, 0.265, 0.26, 40).rotateX(PI / 2).translate(0, 0.74, 0.72)),
      ni(new THREE.TorusGeometry(0.215, 0.045, 14, 44).translate(0, 0.74, 0.84)),
      ...[[-0.34, 0.34], [0.34, 0.34], [-0.34, -0.34], [0.34, -0.34]].map(([x, z]) => ni(leg(x, z))),
      ...[-1, 1].map((d) => ni(ear(d))),
      ni(new THREE.TorusGeometry(0.1, 0.03, 12, 30, PI * 1.6).rotateY(PI / 2).translate(0, 0.98, -0.72)),
    ]),
    face: new THREE.CircleGeometry(0.21, 40).translate(0, 0.74, 0.858),
    hole: new THREE.SphereGeometry(0.05, 18, 14).scale(0.72, 1, 0.4),
    eye: new THREE.SphereGeometry(1, 30, 22),
    slot: box(0.44, 0.03, 0.085, 0.014),
    brow: new THREE.CapsuleGeometry(0.02, 0.15, 6, 12).rotateZ(PI / 2),
  };
});
export const Piggy3D: React.FC<{ t?: number; fear?: number; joy?: number; look?: [number, number]; color?: string }> = ({ t = 0, fear = 0, joy = 0, look = [0, 0], color = "#E5628C" }) => {
  const g = pigG();
  const m = usePhys(color, { roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.9 });
  const pale = usePhys("#F7A3BD", { roughness: 0.34, clearcoat: 0.8 });
  const ink = usePhys("#2A0B18", { roughness: 0.3, clearcoat: 1 });
  const white = usePhys("#F4F7FF", { roughness: 0.18, clearcoat: 1, envMapIntensity: 0.8 });
  const glint = useLit("#FFFFFF", 1.1);
  const blink = t % 74 < 4 && fear < 0.5 ? 0.15 : 1;
  const sh = fear > 0.02 ? 0.018 * fear * Math.sin(t * 2.3) : 0;
  const e = 0.105 + 0.035 * fear;
  const mouth = useMemo(() => new THREE.TorusGeometry(0.11, 0.019, 10, 30, PI), []);
  const sm = joy - fear;
  return (
    <group position={[sh, 0, 0]}>
      <mesh geometry={g.body} material={m} />
      <mesh geometry={g.face} material={pale} />
      {[-1, 1].map((d) => (
        <React.Fragment key={d}>
          <mesh geometry={g.hole} material={ink} position={[d * 0.085, 0.75, 0.865]} />
          <group position={[d * 0.225, 1.05, 0.52]} rotation={[-0.3, d * 0.34, 0]} scale={[1, blink, 1]}>
            <mesh geometry={g.eye} material={white} scale={[e, e * 1.14, 0.06]} />
            <mesh geometry={g.eye} material={ink} scale={[0.058 - 0.02 * fear, 0.066 - 0.022 * fear, 0.03]} position={[look[0] * 0.05, look[1] * 0.05, 0.05]} />
            <mesh geometry={g.eye} material={glint} scale={[0.017, 0.017, 0.012]} position={[0.02 + look[0] * 0.05, 0.028 + look[1] * 0.05, 0.078]} />
          </group>
          <mesh geometry={g.brow} material={ink} position={[d * 0.24, 1.225 + 0.05 * fear + 0.02 * joy, 0.5]} rotation={[-0.3, d * 0.3, d * (-0.1 + -0.45 * fear + 0.16 * joy)]} />
        </React.Fragment>
      ))}
      {Math.abs(sm) > 0.15 ? <mesh geometry={mouth} material={ink} position={[0, 0.47 + (sm < 0 ? -0.06 : 0.03), 0.63]} rotation={[0.45, 0, sm > 0 ? PI : 0]} scale={[1, 0.62 * Math.abs(sm), 1]} /> : null}
      <mesh geometry={g.slot} material={ink} position={[0, 1.392, 0]} />
    </group>
  );
};

// ---------------------------------------------------------------- billetes
const BILL: [string, string, string][] = [["#D9772E", "#F7C189", "#5A2606"], ["#2F74D6", "#A9CBFA", "#08245A"], ["#1E9A63", "#A5E2C2", "#053A22"]];
const billTex = [0, 1, 2].map((k) =>
  once(() =>
    canvas(800, 432, (c) => {
      const [a, b, d] = BILL[k];
      const gr = c.createLinearGradient(0, 0, 800, 432);
      gr.addColorStop(0, a);
      gr.addColorStop(0.55, b);
      gr.addColorStop(1, a);
      c.fillStyle = gr;
      c.fillRect(0, 0, 800, 432);
      c.strokeStyle = d;
      c.globalAlpha = 0.32;
      c.lineWidth = 3;
      for (let i = 0; i < 26; i++) {
        c.beginPath();
        for (let x = 0; x <= 800; x += 12) c.lineTo(x, 216 + Math.sin(x / 74 + i * 0.25) * (30 + i * 8));
        c.stroke();
      }
      c.globalAlpha = 1;
      c.lineWidth = 14;
      c.strokeRect(18, 18, 764, 396);
      c.fillStyle = d;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.beginPath();
      c.arc(400, 216, 138, 0, PI * 2);
      c.fill();
      c.fillStyle = b;
      c.font = `900 226px ${SANS}`;
      c.fillText("€", 400, 226);
      c.fillStyle = d;
      c.font = `900 92px ${SANS}`;
      c.fillText("€", 96, 96);
      c.fillText("€", 704, 340);
    }),
  ),
);
export const Bill3D: React.FC<{ kind?: 0 | 1 | 2; bend?: number }> = ({ kind = 0, bend = 0.12 }) => {
  const g = useMemo(() => {
    const p = new THREE.PlaneGeometry(1, 0.54, 20, 2);
    const a = p.getAttribute("position");
    for (let i = 0; i < a.count; i++) a.setZ(i, bend * (a.getX(i) * a.getX(i) * 2 - 0.25));
    p.computeVertexNormals();
    return p;
  }, [bend]);
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ map: billTex[kind](), roughness: 0.66, clearcoat: 0.15, side: THREE.DoubleSide, envMapIntensity: 0.5, emissive: new THREE.Color("#ffffff"), emissiveMap: billTex[kind](), emissiveIntensity: 0.16 }), [kind]);
  return <mesh geometry={g} material={m} />;
};

// ---------------------------------------------------------------- datáfono
const posTex = [false, true].map((ok) =>
  once(() =>
    canvas(600, 420, (c) => {
      c.fillStyle = ok ? "#12A454" : "#0B2F7C";
      c.fillRect(0, 0, 600, 420);
      c.fillStyle = "#FFFFFF";
      c.textAlign = "center";
      if (ok) {
        c.strokeStyle = "#FFFFFF";
        c.lineWidth = 34;
        c.lineCap = "round";
        c.lineJoin = "round";
        c.beginPath();
        c.moveTo(206, 152);
        c.lineTo(274, 222);
        c.lineTo(402, 84);
        c.stroke();
        c.font = "400 116px Anton, Impact, sans-serif";
        c.fillText("PAGADO", 300, 372);
      } else {
        c.font = "400 82px Anton, Impact, sans-serif";
        c.fillText("ACERCA", 300, 160);
        c.fillText("LA TARJETA", 300, 268);
        c.fillStyle = "#8FC4FF";
        c.font = `800 46px ${SANS}`;
        c.fillText("Total ••• €", 300, 352);
      }
    }),
  ),
);
const posG = once(() => ({
  body: fuse([paint(box(0.96, 1.66, 0.3, 0.1).translate(0, 0.83, 0), "#2A3550"), paint(box(0.84, 0.66, 0.06, 0.04).translate(0, 1.2, 0.15), "#0A0F1C"), paint(box(0.7, 0.2, 0.34, 0.05).translate(0, 1.68, -0.03), "#39466A")]),
  keys: fuse(
    Array.from({ length: 12 }, (_, i) => {
      const r = Math.floor(i / 3);
      return paint(box(0.2, 0.115, 0.06, 0.03).translate(((i % 3) - 1) * 0.255, 0.7 - r * 0.165, 0.165), i === 9 ? "#D0342C" : i === 11 ? "#1E9A56" : "#C9D4E8");
    }),
  ),
  led: new THREE.SphereGeometry(0.03, 18, 12),
  scr: new THREE.PlaneGeometry(0.78, 0.546).translate(0, 1.2, 0.184),
}));
export const Pos3D: React.FC<{ ok?: number }> = ({ ok = 0 }) => {
  const g = posG();
  const good = ok > 0.5;
  const s = useMemo(() => posTex.map((t) => new THREE.MeshBasicMaterial({ map: t(), toneMapped: false })), []);
  s.forEach((m) => m.color.setScalar(0.9));
  const led = useLit(good ? "#4DFF9A" : "#38B6FF", good ? 1.2 : 0.7);
  return (
    <group>
      <mesh geometry={g.body} material={vcMat()} />
      <mesh geometry={g.keys} material={vcMat()} />
      <mesh geometry={g.scr} material={s[good ? 1 : 0]} />
      {[-0.24, -0.08, 0.08, 0.24].map((x) => (
        <mesh key={x} geometry={g.led} material={led} position={[x, 1.69, 0.145]} />
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- público: figuritas que representan clientes
const pawnG = once(() =>
  fuse([
    new THREE.LatheGeometry([[0, 0], [0.3, 0], [0.31, 0.05], [0.25, 0.1], [0.17, 0.36], [0.13, 0.58], [0.16, 0.63], [0.0001, 0.66]].map(([x, y]) => new THREE.Vector2(x, y)), 26).toNonIndexed(),
    new THREE.SphereGeometry(0.19, 24, 18).translate(0, 0.8, 0).toNonIndexed(),
  ].map((g) => (g.deleteAttribute("uv"), g))),
);
/** `n` figuritas en gradas (filas de `cols`), base en y = 0 y centradas en x: `mood(i)` da [color, salto 0-1]. Sirve para «cada figura = 100.000 clientes». */
export const Crowd3D: React.FC<{ n?: number; cols?: number; dx?: number; dy?: number; dz?: number; s?: number; mood: (i: number, row: number, col: number) => [string, number] }> = ({ n = 50, cols = 10, dx = 0.21, dy = 0.33, dz = -0.26, s = 0.33, mood }) => {
  const g = pawnG();
  const mats = useMemo(() => Array.from({ length: n }, () => new THREE.MeshPhysicalMaterial({ roughness: 0.34, clearcoat: 0.8, envMapIntensity: 0.7 })), [n]);
  const step = usePhys("#22345E", { roughness: 0.45, metalness: 0.3 });
  const led = useLit("#4D9BFF", 0.8);
  const rows = Math.ceil(n / cols);
  return (
    <group>
      {Array.from({ length: rows }, (_, r) => (
        <group key={r} position={[0, r * dy, r * dz]}>
          {r ? (
            <mesh material={step} position={[0, -dy / 2 - 0.005, 0]}>
              <boxGeometry args={[cols * dx + 0.08, dy - 0.01, Math.abs(dz)]} />
            </mesh>
          ) : null}
          {r ? (
            <mesh material={led} position={[0, -0.022, Math.abs(dz) / 2 + 0.004]}>
              <boxGeometry args={[cols * dx + 0.06, 0.014, 0.006]} />
            </mesh>
          ) : null}
        </group>
      ))}
      {mats.map((m, i) => {
        const row = Math.floor(i / cols);
        const col = i % cols;
        const [c, hop] = mood(i, row, col);
        m.color.set(c);
        m.emissive.set(c);
        m.emissiveIntensity = 0.22;
        return <mesh key={i} geometry={g} material={m} position={[(col - (cols - 1) / 2) * dx, row * dy + hop * 0.12, row * dz]} scale={s} />;
      })}
    </group>
  );
};
