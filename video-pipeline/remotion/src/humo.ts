/**
 * HUMO — nubes con volumen calculadas píxel a píxel: ruido celular (da los bultos redondos de un cúmulo) y luz desde arriba a la izquierda.
 * Las usan el humo 3D de cohete3d.tsx y el corte «rocket» de transitions.tsx. Cada variante se calcula una vez (~40 ms) y es siempre la misma.
 */
type RGB = [number, number, number];
type Paleta = { hi: RGB; mid: RGB; lo: RGB };
const PAL: Record<"frio" | "calido" | "azul", Paleta> = {
  frio: { hi: [255, 255, 255], mid: [203, 213, 234], lo: [92, 108, 148] },
  calido: { hi: [255, 246, 222], mid: [255, 190, 112], lo: [166, 74, 40] },
  azul: { hi: [240, 248, 255], mid: [138, 188, 255], lo: [40, 86, 178] },
};
const hash = (x: number, y: number, s: number) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
/** Distancia al punto más cercano de una rejilla con desorden (ruido de Worley). */
const cell = (x: number, y: number, s: number) => {
  const X = Math.floor(x);
  const Y = Math.floor(y);
  let m = 9;
  for (let j = -1; j < 2; j++)
    for (let i = -1; i < 2; i++) {
      const dx = X + i + hash(X + i, Y + j, s) - x;
      const dy = Y + j + hash(X + i, Y + j, s + 7) - y;
      m = Math.min(m, dx * dx + dy * dy);
    }
  return Math.sqrt(m);
};
const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const build = (S: number, seed: number, pal: Paleta) => {
  const H = new Float32Array(S * S);
  const A = new Float32Array(S * S);
  for (let j = 0; j < S; j++)
    for (let i = 0; i < S; i++) {
      const u = i / S - 0.5;
      const v = j / S - 0.5;
      const n = (1 - cell(u * 4 + 9, v * 4 + 9, seed)) * 0.64 + (1 - cell(u * 8.5 + 31, v * 8.5 + 31, seed + 3)) * 0.27 + (1 - cell(u * 18 + 57, v * 18 + 57, seed + 5)) * 0.09;
      const r = Math.sqrt(u * u + v * v * 1.08) * 2;
      A[j * S + i] = smooth(0.06, 0.46, 1 - r + (n - 0.5) * 0.9) * smooth(1, 0.74, r);
      H[j * S + i] = Math.sqrt(Math.max(0, 1 - Math.min(1, r) ** 2)) * 0.5 + n * 0.32;
    }
  const cv = document.createElement("canvas");
  cv.width = S;
  cv.height = S;
  const c = cv.getContext("2d")!;
  const im = c.createImageData(S, S);
  for (let j = 0; j < S; j++)
    for (let i = 0; i < S; i++) {
      const k = j * S + i;
      const dx = (H[k + (i < S - 1 ? 1 : 0)] - H[k - (i ? 1 : 0)]) * S * 0.5;
      const dy = (H[k + (j < S - 1 ? S : 0)] - H[k - (j ? S : 0)]) * S * 0.5;
      const L = 1 / Math.sqrt(dx * dx + dy * dy + 1.6);
      const l = Math.max(0, Math.min(1, ((dx * 0.42 + dy * 0.72) * L * 0.9 + 0.78 * L) * 0.72 + 0.28 - 0.18 * (j / S - 0.5)));
      const a = l < 0.55 ? pal.lo : pal.mid;
      const z = l < 0.55 ? pal.mid : pal.hi;
      const q = l < 0.55 ? l / 0.55 : (l - 0.55) / 0.45;
      for (let t = 0; t < 3; t++) im.data[k * 4 + t] = a[t] + (z[t] - a[t]) * q;
      im.data[k * 4 + 3] = 255 * A[k];
    }
  c.putImageData(im, 0, 0);
  return cv;
};
const memo = new Map<string, HTMLCanvasElement>();
/** Nube ya calculada: `v` es la variante (0, 1, 2…). */
export const puff = (v: number, pal: keyof typeof PAL = "frio", S = 300) => {
  const key = `${v}${pal}${S}`;
  let cv = memo.get(key);
  if (!cv) memo.set(key, (cv = build(S, (v + 1) * 11, PAL[pal])));
  return cv;
};
