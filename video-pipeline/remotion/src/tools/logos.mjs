/**
 * LOGOS REALES para <BrandLogo slug="…" />: busca cada marca en varios paquetes de logos y guarda en
 * src/data/logos.json solo los que pide la historia (se acumulan entre historias).
 *
 * Uso (desde remotion/):  node src/tools/logos.mjs openai nvidia xbox nintendo …
 *   Forzar una fuente:    node src/tools/logos.mjs xbox=cib:xbox openai=logos:openai-icon claude=lobehub:claude-color
 *   Ver candidatos:       node src/tools/logos.mjs --buscar nintendo
 *
 * Logos que faltan en los paquetes o están mal (p. ej. «nintendo», que en CoreUI es solo una N): src/data/logos-oficiales.json,
 * con el SVG de la propia web de la marca; tienen prioridad.
 * Orden de búsqueda (el primero que exista; primero símbolos, que encajan junto a un texto):
 *   1. iconify «logos» <slug>-icon            (símbolos oficiales a color, CC0; muy completo en tecnología e IA)
 *   2. simple-icons <slug>                    (silueta de un color con el color de la marca; muchos de videojuegos)
 *   3. lobehub <slug>-color / <slug>          (logos de empresas y modelos de IA)
 *   4. iconify «logos» <slug>                 (logotipo completo, a veces con letras)
 *   5. iconify «cib» <slug>                   (CoreUI Brands: nintendo, xbox, amazon, microsoft, sega…)
 *   6. iconify «mdi» <slug>                   (nintendo-switch, microsoft-xbox, sony-playstation, minecraft…)
 * Los logos casi negros (OpenAI, Apple, X…) se marcan como «mono» y BrandLogo los pinta en blanco (o en `color`).
 * Las marcas son de sus dueños: úsalas solo para identificar a la empresa de la noticia, sin deformarlas.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(path.join(ROOT, "package.json"));
const OUT = path.join(ROOT, "src/data/logos.json");
const LOBE = path.join(path.dirname(require.resolve("@lobehub/icons-static-svg/package.json")), "icons");
const OFICIAL = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/logos-oficiales.json"), "utf8"));
const SI = require("simple-icons");
const SETS = Object.fromEntries(["logos", "cib", "mdi"].map((k) => [k, JSON.parse(fs.readFileSync(require.resolve(`@iconify-json/${k}/icons.json`), "utf8"))]));

// alias útiles (marca → nombre en cada fuente)
const ALIAS = {
  xbox: ["cib:xbox", "mdi:microsoft-xbox"],
  nintendoswitch: ["cib:nintendo-switch", "mdi:nintendo-switch"],
  switch: ["cib:nintendo-switch", "mdi:nintendo-switch"],
  amazon: ["cib:amazon", "mdi:amazon"],
  microsoft: ["logos:microsoft-icon", "cib:microsoft"],
  minecraft: ["mdi:minecraft"],
  mistral: ["logos:mistral-ai-icon"],
  mistralai: ["logos:mistral-ai-icon"],
  gemini: ["lobehub:gemini-color", "si:googlegemini"],
  googlegemini: ["lobehub:gemini-color", "si:googlegemini"],
  claude: ["lobehub:claude-color", "si:claude"],
  copilot: ["lobehub:copilot-color"],
  xai: ["logos:x-ai", "lobehub:xai"],
  epic: ["si:epicgames", "cib:epic-games"],
  epicgames: ["si:epicgames", "cib:epic-games"],
  ps5: ["si:playstation5"],
  playstation: ["si:playstation", "cib:playstation"],
};

const fills = (svg) => [...svg.matchAll(/(?:fill|stop-color|stroke)\s*[:=]\s*"?\s*(#[0-9a-fA-F]{3,8}|currentColor|black|white)/g)].map((m) => m[1]);
const lum = (c) => {
  if (/^currentColor$/i.test(c) || c === "black") return 0;
  if (c === "white") return 255;
  let h = c.slice(1);
  if (h.length === 3) h = [...h].map((x) => x + x).join("");
  const n = parseInt(h.slice(0, 6), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
};
const darkOnly = (svg) => {
  const f = fills(svg).filter((c) => c !== "none");
  return f.length === 0 || f.every((c) => lum(c) < 70);
};

const fromIconify = (setName, name) => {
  const set = SETS[setName];
  let icon = set.icons[name];
  if (!icon && set.aliases?.[name]) icon = set.icons[set.aliases[name].parent];
  if (!icon) return null;
  const w = icon.width ?? set.width ?? 16;
  const h = icon.height ?? set.height ?? 16;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${icon.left ?? 0} ${icon.top ?? 0} ${w} ${h}">${icon.body}</svg>`;
  const mono = setName !== "logos" || darkOnly(icon.body);
  return { svg, w, h, mono, source: `iconify:${setName}:${name}` };
};
const fromSimple = (slug) => {
  const i = Object.values(SI).find((x) => x && x.slug === slug);
  if (!i) return null;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${i.path}"/></svg>`;
  return { svg, w: 24, h: 24, mono: true, hex: i.hex, source: `simple-icons:${slug}` };
};
const fromLobe = (name) => {
  const f = path.join(LOBE, `${name}.svg`);
  if (!fs.existsSync(f)) return null;
  const raw = fs.readFileSync(f, "utf8");
  const vb = (raw.match(/viewBox="([^"]+)"/) || [])[1] || "0 0 24 24";
  const [, , w, h] = vb.split(/\s+/).map(Number);
  const inner = raw.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "").replace(/<title>[\s\S]*?<\/title>/, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${inner}</svg>`;
  return { svg, w, h, mono: !name.endsWith("-color") || darkOnly(inner), source: `lobehub:${name}` };
};
const pick = (ref) => {
  const [src, name] = ref.split(":");
  if (src === "oficial") return OFICIAL[name] ?? null;
  if (src === "logos" || src === "cib" || src === "mdi") return fromIconify(src, name);
  if (src === "si") return fromSimple(name);
  if (src === "lobehub") return fromLobe(name);
  return null;
};
// primero los símbolos (cuadrados, encajan al lado de un texto); el logotipo ancho con letras solo si no hay símbolo
// (fuérzalo con slug=logos:<nombre>, p. ej. nvidia=logos:nvidia)
const candidates = (slug) => [
  `oficial:${slug}`,
  ...(ALIAS[slug] || []),
  `logos:${slug}-icon`,
  `si:${slug}`,
  `lobehub:${slug}-color`,
  `lobehub:${slug}`,
  `logos:${slug}`,
  `cib:${slug}`,
  `mdi:${slug}`,
];

const args = process.argv.slice(2);
if (args[0] === "--buscar") {
  for (const q of args.slice(1)) {
    const hits = [];
    for (const [k, set] of Object.entries(SETS)) for (const n of Object.keys(set.icons)) if (n.includes(q)) hits.push(`${k}:${n}`);
    for (const i of Object.values(SI)) if (i && i.slug && i.slug.includes(q)) hits.push(`si:${i.slug}`);
    for (const f of fs.readdirSync(LOBE)) if (f.includes(q)) hits.push(`lobehub:${f.replace(/\.svg$/, "")}`);
    console.log(`${q}: ${hits.slice(0, 40).join("  ") || "(nada)"}`);
  }
  process.exit(0);
}
const db = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};
let missing = 0;
for (const a of args) {
  const [slug, forced] = a.split("=");
  const refs = forced ? [forced] : candidates(slug);
  const hit = refs.map(pick).find(Boolean);
  if (!hit) {
    console.log(`✗ ${slug}: no está en ningún paquete (prueba --buscar ${slug}); se escribirá su nombre`);
    missing++;
    continue;
  }
  db[slug] = hit;
  console.log(`✓ ${slug} ← ${hit.source}${hit.mono ? " (mono)" : " (color)"}`);
}
fs.writeFileSync(OUT, JSON.stringify(db, null, 1) + "\n");
console.log(`logos.json: ${Object.keys(db).length} logos`);
process.exit(missing ? 2 : 0);
