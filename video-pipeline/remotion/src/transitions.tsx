/**
 * TRANSICIONES Y MARCAS TEMATIZADAS — cada vídeo usa la familia del TEMA de su noticia.
 * El zarpazo / arañazo de fx.tsx (makeSlashEnter, tearClip + SlashStrokes, SlashMark) queda SOLO para noticias de
 * acción, monstruos, terror o peleas; no es el estilo por defecto.
 *
 * Mismo uso que makeSlashEnter (dura TEAR fotogramas y tapa del todo la escena anterior antes de que desaparezca):
 *   const enterA = makeEnter("bars", 1); const enterB = makeEnter("bars", -1);          // a nivel de módulo
 *   SCENES: { key, firstSeg, C, Enter: enterA, overlap: TEAR, sfx: null }  +  <Sfx at={sceneF(id) - 1} src={TRANS_SFX.bars} />
 *   Apertura del gancho: const Open = makeEnter(kind, 1, color, light, -3) y <Open><Mundo /></Open> (sin SlashStrokes)
 *
 *   Tema de la noticia                         kind      dir 1 / -1                         Marca de impacto            SFX
 *   IA, software, chips, ciberseguridad        "glitch"  deriva a la dcha / izda            Glitchy (texto), TargetMark  glitch
 *   Bolsa, dinero, resultados, despidos        "bars"    velas que suben / caen (crisis)     ArrowMark ▼▲, CircleMark    bars
 *   Bloques, construcción, juguetes             "bricks"  un muro de ladrillos de juguete que se levanta y salta  BrickBurst3D (blocks3d)  snap
 *   Límites, medidores, subidas de nivel        "level"   un nivel de luz líquida que llena la pantalla de abajo arriba / de arriba abajo  Gauge3D (limit3d)  whoosh
 *   Videojuegos, consolas, lanzamientos        "pixel"   píxeles desde la izda / dcha        PixelBurst, TargetMark       blip
 *   Filtraciones, rumores, informes, leyes     "scan"    escáner de arriba / de abajo        CircleMark                   scan
 *   Cine, series, cámaras, móviles             "iris"    diafragma gira a un lado / otro     CircleMark                   shutter
 *   Espacio, ciencia, cohetes, satélites       "warp"    salto (igual en los dos)            TargetMark                   warp
 *   Diseño, 3D, fabricación, robots que hacen   "print"   impresora 3D: de abajo arriba /      TargetMark                   print
 *     cosas                                              de arriba abajo, capa a capa
 *   Cualquiera (tras el cronómetro del lema)    "portal"  se atraviesa un aro de luz (PORTAL)   Shockwave                    warp
 *   Polémicas, prohibiciones, retrasos          "tape"    cinta de obra que barre a dcha / izda  CircleMark                   barrier
 *   Regalos, juegos gratis, Navidad, ofertas    "wrap"    papel de regalo con lazo que se abre       StarBurst3D                  whoosh
 *   Opinión, debates, galas, comparativas       "curtain" telón que se cierra y se abre          CircleMark                   whoosh
 *   Leyes, decretos, acuerdos, contratos        "sign"    una pluma firma y su tinta descubre la escena (dir -1: de dcha a izda)  Shockwave  slash
 *   Minerales, comercio, atracción/rechazo      "magnet"  los polos N y S se pegan de golpe y se separan (dir -1: S arriba)  Magnet3D (trade3d)  lock
 *   Plazos, relojes, bucles, última hora        "clock"   una manecilla barre la pantalla desde las 12 (dir -1: rebobina)  Clock3D (loop3d)  tick
 *   Videollamadas, reuniones, varias personas   "tiles"   la escena entra repartida en seis ventanitas de llamada que se juntan  CallWin3D (faces3d)  pop
 *   Estafas, suplantaciones, identidades        "mask"    una careta se planta delante y se entra por un ojo (dir -1: por el otro)  Mask3D (faces3d)  whoosh
 *   Cifrado, contraseñas, privacidad           "cipher"  la escena vieja se vuelve letras al azar y se descifra en la nueva (dir -1: de abajo arriba)  CipherRing3D (vault3d)  scan
 *   Bancos, seguridad, secretos                "vault"   puerta redonda de cámara acorazada: gira la rueda y se abre (dir -1: bisagra a la dcha)  SafeLock3D (vault3d)  lock
 *   Pájaros, programas espía, rastreo         "feather" un ala enorme barre la pantalla y deja plumas sueltas (dir -1: de derecha a izquierda)  Finch3D (finch3d)  whoosh
 *   Encierros, bloqueos, liberar algo         "cage"    caen los barrotes de latón de una jaula y se levantan (dir -1: se abren a los lados)  Cage3D (finch3d)  lock
 *   Laboratorios, intrusos, robos             "door"    puerta corredera de acero con franjas de peligro: se cierra, el piloto pasa a verde y se abre (dir -1: en vertical)  LabDoor3D (heist3d)  lock
 *   Accesos, credenciales, contraseñas        "card"    una credencial gigante pasa por el lector y su haz descubre la escena (dir -1: de dcha a izda)  KeyCard3D (heist3d)  scan
 *   Unión Europea, Europa                     "stars"   las doce estrellas de la bandera salen del centro y se abren en corro; dentro aparece la escena (dir: giro)  StarRing3D (europa3d)  shimmer
 *   Gimnasio, entrenar, deporte               "plate"   un disco de pesas gigante rueda por la pantalla y deja detrás la escena nueva (dir -1: de dcha a izda)  Barbell3D (europa3d)  whoosh
 *   Audios filtrados, voz, entrevistas, música "audio"   la onda del sonido salta y se abre: la escena nueva está dentro de las barras (dir -1: fuera; las barras se apagan)  Rec3D (burro3d)  bars
 *   Recortes, citas fuera de contexto, censura "cut"     unas tijeras cruzan la pantalla y el papel se abre en dos (dir -1: de dcha a izda)  Scissors3D (burro3d)  snap
 *   Redes sociales, perfiles, fotos            "grid"    la escena entra como la cuadrícula de un perfil: 15 publicaciones que saltan en diagonal y se juntan (dir -1: desde la otra esquina)  Post3D (burro3d)  pop
 *   Copias, plagios, imitaciones, documentos  "copy"    la barra de luz de una fotocopiadora recorre la pantalla: la escena nueva sale en blanco y negro y coge color (dir -1: de dcha a izda)  Copier3D (clase3d)  scan
 *   Exámenes, colegio, notas, informes        "page"    la escena llega como una hoja de examen que cae girando con otras dos y se queda a pantalla completa (dir: lado por el que entra)  Exam3D (clase3d)  flutter
 *   Peluches, ropa, cosas escondidas dentro    "zip"     una cremallera enorme se abre y la escena nueva está dentro (dir -1: se abre hacia arriba)  Plush3D (peluche3d)  printing
 *   Cierres, cortes de servicio, tiendas, bancos "roller" una persiana metálica baja de golpe y, al subir, detrás está la escena nueva (dir -1: sube desde abajo y se va hacia abajo)  Roller3D (banco3d)  barrier
 *   Lanzamientos, estrenos, carreras, SpaceX   "rocket"  un cohete cruza la pantalla y su humo la tapa; al abrirse, aparece la escena nueva (dir -1: de arriba abajo)  Nave3D (cohete3d)  rocket
 *   Acción, monstruos, terror, peleas          "slash"   = makeSlashEnter de fx.tsx          SlashMark                    slash
 * Se pueden combinar dos familias si la noticia mezcla temas (p. ej. IA + bolsa: apertura "glitch", cortes "bars"),
 * pero cada vídeo con una sola familia principal.
 */
import React, { useId, useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { EASE_BACK, lerp, makeSlashEnter, SpeedLines, TEAR } from "./fx";
import { puff } from "./humo";
import { C, clamp } from "./lib";

export type TransKind = "glitch" | "bars" | "pixel" | "scan" | "iris" | "warp" | "print" | "portal" | "tape" | "curtain" | "bricks" | "level" | "wrap" | "sign" | "magnet" | "clock" | "tiles" | "mask" | "cipher" | "vault" | "feather" | "cage" | "door" | "card" | "stars" | "plate" | "audio" | "cut" | "grid" | "copy" | "page" | "zip" | "roller" | "rocket" | "slash";
/** Sonido del corte de cada familia (archivos de public/sfx). */
export const TRANS_SFX: Record<TransKind, string> = { glitch: "glitch", bars: "bars", pixel: "blip", scan: "scan", iris: "shutter", warp: "warp", print: "print", portal: "warp", tape: "barrier", curtain: "whoosh", bricks: "snap", level: "whoosh", wrap: "whoosh", sign: "slash", magnet: "lock", clock: "tick", tiles: "pop", mask: "whoosh", cipher: "scan", vault: "lock", feather: "whoosh", cage: "lock", door: "lock", card: "scan", stars: "shimmer", plate: "whoosh", audio: "bars", cut: "snap", grid: "pop", copy: "scan", page: "flutter", zip: "printing", roller: "barrier", rocket: "roar", slash: "slash" };

const CYAN = "#00F0FF";
const MAGENTA = "#FF2BD6";
const UP = "#3DFF9A";
const DOWN = "#FF3B4E";
const W = 1080;
const H = 1920;
/** A partir de este fotograma la escena nueva ya tapa todo (la anterior se desmonta en TEAR). */
const DONE = TEAR - 1;
const useSvgId = (prefix: string) => prefix + useId().replace(/[^a-zA-Z0-9_-]/g, "");

type EP = { children: React.ReactNode; dir: 1 | -1; color: string; light: string; start: number };

// ---------------------------------------------------------------- IA / tecnología: glitch digital
const GlitchEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const amp = interpolate(f, [0, DONE - 1], [1, 0], { ...clamp, easing: Easing.bezier(0.3, 0, 0.6, 1) });
  const step = Math.floor(f / 2);
  const N = 7;
  const cuts = [0, ...Array.from({ length: N - 1 }, (_, i) => random(`gc${step}-${i}`) * H).sort((a, b) => a - b), H];
  const sc = lerp(f, 0, DONE, 1.06, 1);
  return (
    <AbsoluteFill>
      {cuts.slice(0, -1).map((y0, i) => {
        const y1 = cuts[i + 1];
        if (y1 - y0 < 2 || (f < 3 && random(`gs${step}-${i}`) < 0.35)) return null;
        const off = (random(`go${step}-${i}`) - 0.5) * 2 * 260 * amp + dir * 50 * amp;
        return (
          <AbsoluteFill key={i} style={{ clipPath: `inset(${y0.toFixed(0)}px 0 ${(H - y1).toFixed(0)}px 0)`, translate: `${off.toFixed(1)}px 0`, scale: String(sc) }}>
            {children}
          </AbsoluteFill>
        );
      })}
      <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
        {Array.from({ length: 9 }, (_, k) => (
          <div
            key={k}
            style={{
              position: "absolute",
              left: random(`gx${step}-${k}`) * 700 - 200,
              top: random(`gy${step}-${k}`) * H,
              width: 200 + random(`gw${step}-${k}`) * 900,
              height: 4 + random(`gh${step}-${k}`) * 46,
              background: [CYAN, MAGENTA, color, light][k % 4],
              opacity: 0.75 * amp,
            }}
          />
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.3) 0px, rgba(0,0,0,0.3) 2px, transparent 2px, transparent 5px)", opacity: amp }} />
      <AbsoluteFill style={{ background: color, mixBlendMode: "screen", opacity: interpolate(f, [0, 1, 4], [0.45, 0.3, 0], clamp) }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- bolsa / dinero: velas de bolsa que suben (o caen)
const BarsEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  const blurId = useSvgId("barsBlur");
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const N = 9;
  const CW = W / N;
  const rising = dir === 1;
  const cols = Array.from({ length: N }, (_, i) => {
    // empiezan las columnas de la derecha: la línea que une las velas sube a la derecha (alza) o baja (caída)
    const order = N - 1 - i;
    const d = order * 0.5 + random(`bd${i}`) * 1.0;
    const p = interpolate(f, [d, d + 6.5], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0.8, 0.4, 1) });
    const edge = rising ? H - p * (H + 60) : p * (H + 60);
    return { x: i * CW, p, edge };
  });
  const rects = cols
    .map(({ x, edge }) => (rising ? `M ${x - 1} ${edge.toFixed(1)} H ${x + CW + 1} V ${H} H ${x - 1} Z` : `M ${x - 1} 0 H ${x + CW + 1} V ${edge.toFixed(1)} H ${x - 1} Z`))
    .join(" ");
  const pts = cols.map((c) => `${(c.x + CW / 2).toFixed(1)},${c.edge.toFixed(1)}`).join(" ");
  const tone = rising ? UP : DOWN;
  const fade = interpolate(f, [DONE - 3, DONE], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `path("${rects}")` }}>{children}</AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: fade, pointerEvents: "none" }}>
        <defs>
          <filter id={blurId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>
        {cols.map((c, i) =>
          c.p > 0.01 && c.p < 0.995 ? (
            <g key={i}>
              <line x1={c.x + CW / 2} x2={c.x + CW / 2} y1={c.edge - 80} y2={c.edge + 80} stroke={i % 3 === 1 ? (rising ? DOWN : UP) : tone} strokeWidth={5} />
              <rect x={c.x + CW * 0.27} y={c.edge - 36} width={CW * 0.46} height={72} rx={7} fill={i % 3 === 1 ? (rising ? DOWN : UP) : tone} />
            </g>
          ) : null,
        )}
        <polyline points={pts} fill="none" stroke={color} strokeWidth={26} strokeLinejoin="round" filter={`url(#${blurId})`} opacity={0.85} />
        <polyline points={pts} fill="none" stroke={light} strokeWidth={9} strokeLinejoin="round" />
        <polyline points={pts} fill="none" stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- videojuegos: fundido de píxeles 8 bits
const PixelEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const S = 90;
  const COLS = 12;
  const ROWS = 22;
  let d = "";
  const lit: { x: number; y: number; k: number }[] = [];
  for (let r = 0; r < ROWS; r++) {
    let run = -1;
    for (let c = 0; c <= COLS; c++) {
      let on = false;
      if (c < COLS) {
        const cc = dir === 1 ? c : COLS - 1 - c;
        const tc = ((cc + r * 0.5) / (COLS - 1 + (ROWS - 1) * 0.5)) * 7.5 + random(`pt${c}_${r}`) * 2.5;
        on = f >= tc;
        if (f >= tc - 1.5 && f < tc + 1) lit.push({ x: c * S, y: r * S, k: (c + r) % 3 });
      }
      if (on && run < 0) run = c;
      if (!on && run >= 0) {
        d += `M ${run * S} ${r * S} H ${c * S} V ${(r + 1) * S} H ${run * S} Z `;
        run = -1;
      }
    }
  }
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: d ? `path("${d}")` : "inset(100%)" }}>{children}</AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        {lit.map((p, i) => (
          <rect key={i} x={p.x + 6} y={p.y + 6} width={S - 12} height={S - 12} fill={[color, light, "#FFFFFF"][p.k]} opacity={0.92} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- filtraciones / informes: escáner
const ScanEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = interpolate(f, [0, DONE - 1], [0, 1], { ...clamp, easing: Easing.bezier(0.45, 0, 0.55, 1) });
  const y = dir === 1 ? p * H : H - p * H;
  const clip = dir === 1 ? `inset(0 0 ${(H - y).toFixed(1)}px 0)` : `inset(${y.toFixed(1)}px 0 0 0)`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: clip }}>{children}</AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: dir === 1 ? y - 240 : y,
          height: 240,
          background: `linear-gradient(${dir === 1 ? "180deg" : "0deg"}, rgba(0,0,0,0), ${color}77)`,
          mixBlendMode: "screen",
        }}
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: y - 16, height: 32, background: light, filter: "blur(12px)", opacity: 0.95 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: y - 3, height: 6, background: "#fff" }} />
      {Array.from({ length: 16 }, (_, k) => (
        <div
          key={k}
          style={{
            position: "absolute",
            left: k * 68 + random(`sk${k}`) * 30,
            top: dir === 1 ? y - 26 - random(`sh${k}-${f}`) * 34 : y + 10,
            width: 5,
            height: 10 + random(`sl${k}-${f}`) * 26,
            background: k % 3 ? light : "#fff",
            opacity: 0.85,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- cine / cámaras: diafragma que se abre
const IrisEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  const blurId = useSvgId("irisBlur");
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = interpolate(f, [0, DONE - 1], [0, 1], { ...clamp, easing: Easing.bezier(0.5, 0, 0.3, 1) });
  const R = p * 1320;
  const rot = dir * 70 * (1 - p);
  const pts = Array.from({ length: 6 }, (_, k) => {
    const a = ((rot + k * 60) * Math.PI) / 180;
    return [540 + R * Math.cos(a), 960 + R * Math.sin(a)];
  });
  const poly = `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(", ")})`;
  const ptsStr = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: poly, scale: String(lerp(f, 0, DONE, 1.15, 1)) }}>{children}</AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        <defs>
          <filter id={blurId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="12" />
          </filter>
        </defs>
        {pts.map(([x, y], k) => {
          const [x2, y2] = pts[(k + 1) % 6];
          const len = Math.hypot(x2 - x, y2 - y) || 1;
          return <line key={k} x1={x} y1={y} x2={x - ((x2 - x) / len) * 1100} y2={y - ((y2 - y) / len) * 1100} stroke={light} strokeWidth={4} opacity={0.55} />;
        })}
        <polygon points={ptsStr} fill="none" stroke={color} strokeWidth={28} filter={`url(#${blurId})`} opacity={0.85} />
        <polygon points={ptsStr} fill="none" stroke={light} strokeWidth={8} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- espacio / ciencia: salto al hiperespacio
const WarpEnter: React.FC<EP> = ({ children, color, light, start }) => {
  const f = useCurrentFrame() - start;
  const blurId = useSvgId("warpBlur");
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = interpolate(f, [0, DONE - 1], [0, 1], { ...clamp, easing: Easing.bezier(0.6, 0, 0.3, 1) });
  const r = p * 1180;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `circle(${r.toFixed(1)}px at 540px 960px)`, scale: String(lerp(f, 0, DONE, 0.6, 1, Easing.bezier(0.2, 0.8, 0.3, 1))) }}>
        {children}
      </AbsoluteFill>
      <SpeedLines cx={540} cy={960} opacity={1 - p} />
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        <defs>
          <filter id={blurId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>
        <circle cx={540} cy={960} r={r} fill="none" stroke={color} strokeWidth={10 + 40 * (1 - p)} filter={`url(#${blurId})`} />
        <circle cx={540} cy={960} r={r} fill="none" stroke={light} strokeWidth={6} />
      </svg>
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [DONE - 4, DONE - 2, DONE], [0, 0.35, 0], clamp) }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- impresión 3D: la escena se fabrica capa a capa
// (una sola copia de los hijos con un recorte escalonado: vale para escenas con lienzos 3D, que son caras de repetir)
const PrintEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const ROW = 44;
  const p = interpolate(f, [0, DONE - 1], [0.04, 1.08], { ...clamp, easing: Easing.bezier(0.42, 0, 0.62, 1) });
  const front = Math.floor((p * H) / ROW) * ROW; // px ya impresos
  const Y = (d: number) => (dir === 1 ? H - d : d); // distancia impresa → y de pantalla
  const box = (d0: number, d1: number, x0: number, x1: number) => {
    const a = Math.min(Y(d0), Y(d1));
    const b = Math.max(Y(d0), Y(d1));
    return `M${x0.toFixed(0)} ${a}H${x1.toFixed(0)}V${b}H${x0.toFixed(0)}Z`;
  };
  // las 4 filas de la punta se van rellenando desde lados alternos, como el recorrido de la boquilla
  const widths = [0.92, 0.66, 0.4, 0.16].map((w, i) => Math.min(1, w + (random(`pr${f}-${i}`) - 0.5) * 0.12) * W);
  const rows = widths.map((w, i) => ({ d0: front + i * ROW, d1: front + (i + 1) * ROW, x0: (f + i) % 2 ? W - w : 0, x1: (f + i) % 2 ? W : w }));
  const clip = `path("${box(-40, front + 1, -20, W + 20)}${rows.map((r) => box(r.d0, r.d1, r.x0, r.x1)).join("")}")`;
  const tip = rows[2];
  const nx = (f + 2) % 2 ? tip.x0 : tip.x1;
  const ny = Y(tip.d1);
  const g = dir === 1 ? "180deg" : "0deg";
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: clip }}>
        {children}
        {/* las capas recientes aún están al rojo */}
        <div style={{ position: "absolute", left: 0, right: 0, top: dir === 1 ? Y(front) - ROW * 4 : front - 420, height: 420 + ROW * 4, background: `linear-gradient(${g}, ${light}, ${color}cc 22%, ${color}55 50%, transparent)`, mixBlendMode: "screen" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: dir === 1 ? Y(front) - ROW * 4 : front - 620, height: 620 + ROW * 4, background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.34) 0 3px, transparent 3px 11px)", maskImage: `linear-gradient(${g}, #000, transparent)`, WebkitMaskImage: `linear-gradient(${g}, #000, transparent)` }} />
      </AbsoluteFill>
      {rows.map((r, i) => (
        <div key={i} style={{ position: "absolute", left: r.x0, width: r.x1 - r.x0, top: (dir === 1 ? Y(r.d1) : Y(r.d1)) - 4, height: 8, borderRadius: 4, background: "#FFF4E4", boxShadow: `0 0 22px 6px ${light}, 0 0 60px 14px ${color}` }} />
      ))}
      {/* boquilla */}
      <svg width={150} height={210} viewBox="0 0 150 210" style={{ position: "absolute", left: nx - 75, top: dir === 1 ? ny - 204 : ny - 6, scale: dir === 1 ? undefined : "1 -1", overflow: "visible" }}>
        <rect x={28} y={0} width={94} height={104} rx={14} fill="#1c1614" stroke="#5d5048" strokeWidth={4} />
        <circle cx={75} cy={50} r={27} fill="none" stroke={color} strokeWidth={7} />
        <rect x={48} y={110} width={54} height={30} rx={5} fill="#6b6058" />
        <path d="M 54 142 H 96 L 81 198 H 69 Z" fill="#F0B35A" stroke="#7a4d17" strokeWidth={3} />
        <circle cx={75} cy={202} r={16} fill="#FFF4E4" style={{ filter: `drop-shadow(0 0 16px ${light}) drop-shadow(0 0 36px ${color})` }} />
      </svg>
      {Array.from({ length: 14 }, (_, k) => {
        const a = random(`pa${k}-${f}`) * Math.PI * 2;
        const r = 30 + random(`pd${k}-${f}`) * 170;
        return <div key={k} style={{ position: "absolute", left: nx + Math.cos(a) * r, top: ny + Math.sin(a) * r * 0.8, width: 7, height: 7, borderRadius: 4, background: k % 2 ? "#FFF4E4" : light, boxShadow: `0 0 14px ${color}`, opacity: 1 - r / 230 }} />;
      })}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- portal: se atraviesa un aro de luz
/** Centro y radio (px) del aro del que nace el portal: dibuja el cronómetro del lema con estas medidas y encajan. */
export const PORTAL = { x: 540, y: 700, r: 268 };
const PortalEnter: React.FC<EP> = ({ children, color, light, start }) => {
  const f = useCurrentFrame() - start;
  const blurId = useSvgId("portalBlur");
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const OPEN = 3;
  const grow = interpolate(f, [OPEN, DONE - 1], [0, 1], { ...clamp, easing: Easing.bezier(0.55, 0, 0.85, 0.4) });
  const ring = PORTAL.r + grow * 1180;
  const r = f < OPEN ? (PORTAL.r * (f + 1)) / (OPEN + 0.4) : ring;
  const w = 34 + grow * 120;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `circle(${r.toFixed(1)}px at ${PORTAL.x}px ${PORTAL.y}px)` }}>
        <AbsoluteFill style={{ scale: String(lerp(f, 0, DONE, 0.62, 1, Easing.bezier(0.3, 0, 0.3, 1))), transformOrigin: `${PORTAL.x}px ${PORTAL.y}px` }}>{children}</AbsoluteFill>
        <AbsoluteFill style={{ background: `radial-gradient(circle ${ring.toFixed(0)}px at ${PORTAL.x}px ${PORTAL.y}px, transparent 62%, ${color}88 88%, ${light} 100%)`, mixBlendMode: "screen" }} />
      </AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        <defs>
          <filter id={blurId} filterUnits="userSpaceOnUse" x={-200} y={-200} width={W + 400} height={H + 400}>
            <feGaussianBlur stdDeviation="22" />
          </filter>
        </defs>
        <circle cx={PORTAL.x} cy={PORTAL.y} r={ring + w / 2} fill="none" stroke={color} strokeWidth={w} filter={`url(#${blurId})`} />
        <circle cx={PORTAL.x} cy={PORTAL.y} r={ring + 6} fill="none" stroke={light} strokeWidth={12} />
        <circle cx={PORTAL.x} cy={PORTAL.y} r={ring + 10 + w * 0.55} fill="none" stroke="#FFF6EC" strokeWidth={5} strokeDasharray={`${26 + grow * 60} ${40 + grow * 90}`} transform={`rotate(${f * 9} ${PORTAL.x} ${PORTAL.y})`} opacity={0.85} />
      </svg>
      <SpeedLines cx={PORTAL.x} cy={PORTAL.y} opacity={0.9 * (1 - grow)} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- cinta de obra: dos cintas a rayas barren la pantalla
const TapeEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const TILT = 300; // px que se adelanta el borde de arriba respecto al de abajo
  const e = interpolate(f, [0, DONE - 1], [0, 1], { ...clamp, easing: Easing.bezier(0.5, 0, 0.45, 1) });
  const x = -420 + e * (W + 900); // borde de la escena nueva (en el centro de la pantalla)
  const mx = (v: number) => (dir === 1 ? v : W - v);
  const clip = `polygon(${mx(-900)}px 0px, ${mx(x + TILT / 2)}px 0px, ${mx(x - TILT / 2)}px ${H}px, ${mx(-900)}px ${H}px)`;
  const ang = (Math.atan2(TILT, H) * 180) / Math.PI;
  const tape = (off: number, w: number, a: string, b: string, sp: number, k: number) => (
    <div
      key={k}
      style={{
        position: "absolute",
        left: mx(x + off) - w / 2,
        top: -200,
        width: w,
        height: H + 400,
        rotate: `${dir * ang}deg`,
        background: `repeating-linear-gradient(${dir * 45}deg, ${a} 0 58px, ${b} 58px 116px)`,
        backgroundPosition: `0 ${f * sp}px`,
        boxShadow: "0 0 60px 18px rgba(0,0,0,0.55), inset 0 0 0 5px rgba(255,255,255,0.25), inset 0 0 40px rgba(0,0,0,0.35)",
      }}
    />
  );
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: clip }}>{children}</AbsoluteFill>
      {tape(0, 210, color, "#17110d", 34, 0)}
      {tape(230, 96, light, "#17110d", -46, 1)}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- videollamadas: la escena entra repartida en seis ventanitas que se juntan
const TilesEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const [cw, rh] = [W / 2, H / 3];
  const gap = interpolate(f, [DONE - 5, DONE - 1], [1, 0], { ...clamp, easing: Easing.bezier(0.6, 0, 0.4, 1) });
  const cells = (dir === 1 ? [0, 3, 4, 1, 2, 5] : [5, 2, 1, 4, 3, 0]).map((n, k) => {
    const p = interpolate(f, [k * 0.8 - 0.6, k * 0.8 + 3], [0, 1], { ...clamp, easing: Easing.bezier(0.2, 1.25, 0.4, 1) });
    const m = 24 * gap;
    const [w, h] = [(cw - m * 2) * p, (rh - m * 2) * p];
    const [cx, cy] = [cw * ((n % 2) + 0.5), rh * (Math.floor(n / 2) + 0.5)];
    return { n, p, x: cx - w / 2, y: cy - h / 2, w, h, r: Math.max(0, 52 * gap * Math.min(1, p)) };
  });
  const on = cells.filter((c) => c.p > 0.02);
  const box = ({ x, y, w, h, r }: (typeof cells)[number]) =>
    `M ${(x + r).toFixed(1)} ${y.toFixed(1)} h ${(w - 2 * r).toFixed(1)} a ${r} ${r} 0 0 1 ${r} ${r} v ${(h - 2 * r).toFixed(1)} a ${r} ${r} 0 0 1 ${-r} ${r} h ${(-(w - 2 * r)).toFixed(1)} a ${r} ${r} 0 0 1 ${-r} ${-r} v ${(-(h - 2 * r)).toFixed(1)} a ${r} ${r} 0 0 1 ${r} ${-r} Z`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#050A18", opacity: 0.92 * Math.min(1, (f + 1) / 4) }} />
      <AbsoluteFill style={{ clipPath: on.length ? `path("${on.map(box).join(" ")}")` : "inset(100%)" }}>{children}</AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", opacity: gap }}>
        {on.map((c) => (
          <g key={c.n}>
            <path d={box(c)} fill="none" stroke={c.n === (dir === 1 ? 3 : 2) ? "#3DDC84" : light} strokeWidth={c.n === (dir === 1 ? 3 : 2) ? 14 : 7} />
            <g transform={`translate(${(c.x + 62).toFixed(1)} ${(c.y + c.h - 62).toFixed(1)}) scale(${Math.min(1, c.p).toFixed(3)})`}>
              <circle r={36} fill={color} />
              <rect x={-8} y={-20} width={16} height={26} rx={8} fill="#fff" />
              <path d="M -15 -2 a 15 15 0 0 0 30 0 M 0 13 V 21" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
            </g>
          </g>
        ))}
        {/* botón de colgar, en el centro */}
        <g transform={`translate(${W / 2} ${H / 2}) scale(${interpolate(f, [2, 5], [0, 1], { ...clamp, easing: EASE_BACK }).toFixed(3)})`}>
          <circle r={82} fill="#E5261F" stroke="#fff" strokeWidth={8} />
          <path d="M -44 14 q 44 -46 88 0 l -10 17 l -21 -7 v -13 q -13 -5 -26 0 v 13 l -21 7 Z" fill="#fff" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- estafas / identidades: una careta se planta delante y se entra por un ojo
const FACE = "M 0 -128 C 78 -128 108 -84 102 -10 C 96 68 52 132 0 136 C -52 132 -96 68 -102 -10 C -108 -84 -78 -128 0 -128 Z";
/** Ojo almendrado (unidades de la careta); `k` = 1 derecho, −1 izquierdo. */
const eyePath = (k: 1 | -1, s: number, ox: number, oy: number) => {
  const P = (x: number, y: number) => `${(540 + (k * x - ox) * s).toFixed(1)} ${(960 + (y - oy) * s).toFixed(1)}`;
  return `M ${P(14, -14)} Q ${P(40, -46)} ${P(74, -26)} Q ${P(46, 6)} ${P(14, -14)} Z`;
};
const MaskEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  const id = useSvgId("msk");
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const SHUT = 4; // la careta ya tapa toda la pantalla
  const s = f <= SHUT ? interpolate(f, [-1, SHUT], [1.1, 10.4], { ...clamp, easing: Easing.bezier(0.5, 0, 0.75, 0.5) }) : 10.4 * Math.pow(15, (f - SHUT) / (DONE - 1 - SHUT));
  const q = interpolate(f, [SHUT - 1, DONE - 3], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.3, 1) });
  const [ox, oy] = [dir * 43 * q, -21 * q];
  const eyes = `${eyePath(1, s, ox, oy)} ${eyePath(-1, s, ox, oy)}`;
  const tf = `translate(${(540 - ox * s).toFixed(1)} ${(960 - oy * s).toFixed(1)}) scale(${s.toFixed(3)})`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `path("${eyes}")` }}>
        <AbsoluteFill style={{ scale: String(lerp(f, 0, DONE, 1.22, 1)) }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        <defs>
          <radialGradient id={`${id}g`} gradientUnits="userSpaceOnUse" cx={-20} cy={-50} r={190}>
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="0.35" stopColor={light} />
            <stop offset="0.8" stopColor={color} />
            <stop offset="1" stopColor="#0A1E52" />
          </radialGradient>
          <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
            <rect width={W} height={H} fill="#fff" />
            <path d={eyes} fill="#000" />
          </mask>
        </defs>
        <g mask={`url(#${id}m)`}>
          <g transform={tf}>
            <path d={FACE} fill={`url(#${id}g)`} stroke="#fff" strokeWidth={2.4} />
            {/* cejas, nariz, mejillas y sonrisa */}
            <path d="M 12 -52 Q 44 -74 80 -48 M -12 -52 Q -44 -74 -80 -48" fill="none" stroke="#0A1E52" strokeWidth={6} strokeLinecap="round" opacity={0.75} />
            <path d="M -4 -34 Q -12 14 -14 28 Q 0 42 14 28" fill="none" stroke="#0A1E52" strokeWidth={4} strokeLinecap="round" opacity={0.5} />
            <path d="M -48 58 Q 0 86 48 58 Q 0 116 -48 58 Z" fill="#071335" stroke={light} strokeWidth={2} />
          </g>
        </g>
        <path d={eyes} fill="none" stroke="#fff" strokeWidth={Math.min(26, 6 + s * 0.4)} />
        <path d={eyes} fill="none" stroke={light} strokeWidth={Math.min(60, 10 + s)} opacity={0.4} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- telón: se cierra sobre la escena anterior y se abre
const CurtainEnter: React.FC<EP> = ({ children, color, light, start }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const SHUT = 5;
  const c = f <= SHUT ? interpolate(f, [0, SHUT], [0.12, 1], { ...clamp, easing: Easing.bezier(0.2, 0.7, 0.4, 1) }) : interpolate(f, [SHUT + 1, DONE], [1, -0.06], { ...clamp, easing: Easing.bezier(0.5, 0, 0.75, 0.6) });
  const w = c * (W / 2 + 6);
  const fold = Math.max(16, 62 * Math.max(0.25, c)); // al recogerse, los pliegues se juntan
  const panel = (side: 1 | -1) => (
    <div
      key={side}
      style={{
        position: "absolute",
        [side === 1 ? "left" : "right"]: 0,
        top: -20,
        width: Math.max(0, w),
        height: H + 40,
        overflow: "hidden",
        backgroundColor: color,
        backgroundImage: `repeating-linear-gradient(${side * 90}deg, rgba(0,0,0,0.62) 0px, rgba(0,0,0,0.05) ${fold * 0.34}px, rgba(255,240,225,0.26) ${fold * 0.5}px, rgba(0,0,0,0.08) ${fold * 0.68}px, rgba(0,0,0,0.62) ${fold}px)`,
        boxShadow: "0 0 70px 22px rgba(0,0,0,0.7)",
      }}
    >
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 96, background: `repeating-linear-gradient(90deg, ${light} 0 7px, rgba(60,30,10,0.9) 7px 12px)`, borderTop: `12px solid ${light}` }} />
      <div style={{ position: "absolute", top: 0, bottom: 0, [side === 1 ? "right" : "left"]: 0, width: 16, background: `linear-gradient(90deg, ${light}, #fff6e8, ${light})`, opacity: 0.85 }} />
    </div>
  );
  return (
    <AbsoluteFill>
      {f > SHUT ? <AbsoluteFill>{children}</AbsoluteFill> : <AbsoluteFill style={{ visibility: "hidden" }}>{children}</AbsoluteFill>}
      {panel(1)}
      {panel(-1)}
    </AbsoluteFill>
  );
};
// ---------------------------------------------------------------- bloques de juguete: el muro se levanta, tapa todo y sale volando
const BRICK_ROWS = 14;
const BRICK_COLS = 4;
const BRICKS_UP = 6; // fotograma en que el muro lo tapa todo (ahí entra la escena nueva)
const BricksEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const bh = H / BRICK_ROWS;
  const bw = W / BRICK_COLS;
  const tones = [color, light, "#FFC93C", color, "#2FA8FF", color, "#8B5CF6", light];
  const out: React.ReactNode[] = [];
  for (let r = 0; r < BRICK_ROWS; r++) {
    const odd = r % 2;
    for (let c = 0; c < BRICK_COLS + odd; c++) {
      const id = `bk${r}-${c}`;
      const x = c * bw - (odd ? bw / 2 : 0);
      const y = H - (r + 1) * bh; // de abajo arriba
      const col = dir === 1 ? c : BRICK_COLS - c;
      const t0 = (r / BRICK_ROWS) * 3.1 + (col / BRICK_COLS) * 0.7;
      const k = interpolate(f, [t0, t0 + 2.1], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
      if (f < t0) continue;
      const cx = x + bw / 2 - W / 2;
      const cy = y + bh / 2 - H * 0.42;
      const away = Math.max(0, f - BRICKS_UP - (1 - Math.min(1, Math.hypot(cx / W, cy / H) * 1.3)) * 0.2 - Math.hypot(cx / W, cy / H) * 2.6);
      const a = Math.atan2(cy, cx) + (random(`${id}a`) - 0.5) * 0.5;
      const v = 120 + 110 * random(`${id}v`);
      const dx = Math.cos(a) * v * away;
      const dy = Math.sin(a) * v * away + 26 * away * away - (1 - k) * 420;
      const z = 1 + 0.16 * away;
      const q = tones[Math.floor(random(`${id}c`) * tones.length)];
      out.push(
        <g key={id} transform={`translate(${(x + bw / 2 + dx).toFixed(1)} ${(y + bh / 2 + dy).toFixed(1)}) rotate(${(away * (random(`${id}r`) - 0.5) * 26).toFixed(1)}) scale(${z.toFixed(3)})`}>
          {[-1, 0, 1].map((j) => (
            <g key={j}>
              <rect x={j * bw * 0.3 - bw * 0.105} y={-bh / 2 - 20} width={bw * 0.21} height={26} rx={9} fill={q} />
              <rect x={j * bw * 0.3 - bw * 0.105} y={-bh / 2 - 20} width={bw * 0.21} height={9} rx={4.5} fill="#fff" opacity={0.45} />
            </g>
          ))}
          <rect x={-bw / 2 + 1} y={-bh / 2 + 1} width={bw - 2} height={bh - 2} rx={12} fill={q} />
          <rect x={-bw / 2 + 1} y={-bh / 2 + 1} width={bw - 2} height={bh * 0.24} rx={12} fill="#fff" opacity={0.3} />
          <rect x={-bw / 2 + 1} y={bh / 2 - bh * 0.2} width={bw - 2} height={bh * 0.2 - 1} rx={12} fill="#000" opacity={0.26} />
          <rect x={-bw / 2 + 1} y={-bh / 2 + 1} width={bw - 2} height={bh - 2} rx={12} fill="none" stroke="rgba(20,4,14,0.55)" strokeWidth={3} />
        </g>,
      );
    }
  }
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ visibility: f >= BRICKS_UP ? "visible" : "hidden", scale: String(lerp(f, BRICKS_UP, DONE, 1.05, 1)) }}>{children}</AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible" }}>
        {out}
      </svg>
    </AbsoluteFill>
  );
};
// ---------------------------------------------------------------- nivel: luz líquida que llena la pantalla y sigue de largo
const LEVEL_FULL = 6; // fotograma en que lo tapa todo (ahí entra la escena nueva)
const LevelEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  const id = useSvgId("lvl");
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const a = interpolate(f, [-1, LEVEL_FULL - 1], [-0.06, 1.1], { ...clamp, easing: Easing.bezier(0.35, 0, 0.5, 1) }); // borde delantero
  const b = interpolate(f, [LEVEL_FULL, DONE], [-0.08, 1.1], { ...clamp, easing: Easing.bezier(0.5, 0, 0.9, 0.6) }); // borde trasero
  const edge = (k: number, ph: number, amp: number) =>
    Array.from({ length: 19 }, (_, i) => {
      const x = (i / 18) * W;
      return `${x.toFixed(0)} ${(H * (1 - k) + amp * Math.sin(x / 130 + f * 1.1 + ph) + amp * 0.5 * Math.sin(x / 61 - f * 1.6 + ph)).toFixed(1)}`;
    });
  const front = edge(a, 0, 30);
  const back = edge(b, 2, 34);
  const body = `M ${front.join(" L ")} L ${[...back].reverse().join(" L ")} Z`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ visibility: f >= LEVEL_FULL ? "visible" : "hidden", scale: String(lerp(f, LEVEL_FULL, DONE, 1.06, 1)) }}>{children}</AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible", transform: dir === -1 ? "scaleY(-1)" : undefined }}>
        <defs>
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={light} />
            <stop offset="0.16" stopColor={color} />
            <stop offset="0.7" stopColor={color} />
            <stop offset="1" stopColor="#04102E" />
          </linearGradient>
          <filter id={`${id}b`} filterUnits="userSpaceOnUse" x={-100} y={-200} width={W + 200} height={H + 400}>
            <feGaussianBlur stdDeviation="24" />
          </filter>
        </defs>
        <path d={body} fill={`url(#${id}g)`} />
        <path d={`M ${front.join(" L ")}`} fill="none" stroke={light} strokeWidth={46} opacity={0.8} filter={`url(#${id}b)`} />
        <path d={`M ${front.join(" L ")}`} fill="none" stroke="#fff" strokeWidth={12} />
        <path d={`M ${back.join(" L ")}`} fill="none" stroke={light} strokeWidth={9} />
        {Array.from({ length: 26 }, (_, i) => {
          const q = b + (a - b) * random(`lv${i}k`);
          const r = 8 + 26 * random(`lv${i}r`);
          return q > 0.02 && q < 1 ? <circle key={i} cx={random(`lv${i}x`) * W} cy={H * (1 - q) + r} r={r} fill="none" stroke={light} strokeWidth={4} opacity={0.7} /> : null;
        })}
      </svg>
    </AbsoluteFill>
  );
};
// ---------------------------------------------------------------- regalo: el papel envuelve la escena, se ata el lazo y se abre de golpe
const WRAP_SHUT = 5; // fotograma en que el papel lo tapa todo (ahí entra la escena nueva)
const WRAP_Y = 800; // altura del lazo
const starPts = (cx: number, cy: number, r: number, rot = 0) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + rot + (i * Math.PI) / 5;
    const q = i % 2 ? r * 0.42 : r;
    return `${(cx + Math.cos(a) * q).toFixed(1)},${(cy + Math.sin(a) * q).toFixed(1)}`;
  }).join(" ");
const WrapEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  const id = useSvgId("wrp");
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const c = interpolate(f, [-1, 4], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0.5, 0.4, 1) }); // las dos hojas se juntan
  const tie = interpolate(f, [2, 5], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) }); // la cinta cruza
  const bow = interpolate(f, [3, 6], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
  const o = interpolate(f, [WRAP_SHUT + 1, DONE], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) }); // se abre
  const art = (
    <>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={color} />
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={`url(#${id}p)`} />
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={`url(#${id}s)`} />
    </>
  );
  const ribbon = (
    <>
      <rect x={W / 2 - 64} y={-200} width={128} height={(H + 400) * tie} fill={`url(#${id}v)`} />
      <rect x={-200} y={WRAP_Y - 64} width={(W + 400) * tie} height={128} fill={`url(#${id}h)`} />
    </>
  );
  const split = W / 2 + 40;
  const half = (side: 1 | -1) => (
    <g key={side} transform={`translate(${(-side * (1 - c) * split).toFixed(1)} 0)`}>
      <g clipPath={`url(#${id}${side === 1 ? "l" : "r"})`}>{art}</g>
    </g>
  );
  const part = (top: boolean) => {
    const k = top ? -1 : 1;
    return (
      <g key={String(top)} transform={`translate(${(dir * 60 * o * k).toFixed(1)} ${(k * o * (top ? WRAP_Y + 260 : H - WRAP_Y + 260)).toFixed(1)}) rotate(${(dir * k * 7 * o).toFixed(2)} ${W / 2} ${WRAP_Y})`}>
        <g clipPath={`url(#${id}${top ? "t" : "b"})`}>
          {art}
          {ribbon}
        </g>
        <rect x={-200} y={top ? WRAP_Y - 7 : WRAP_Y - 1} width={W + 400} height={8} fill="#fff" opacity={0.8 * Math.min(1, o * 6)} />
      </g>
    );
  };
  const loop = "M 0 0 C -50 -150 -250 -190 -286 -76 C -312 26 -150 66 0 0 Z";
  const open = f > WRAP_SHUT;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ visibility: f >= WRAP_SHUT ? "visible" : "hidden", scale: String(lerp(f, WRAP_SHUT, DONE, 1.08, 1)) }}>{children}</AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible" }}>
        <defs>
          <pattern id={`${id}p`} width={180} height={180} patternUnits="userSpaceOnUse" patternTransform="rotate(12)">
            <polygon points={starPts(45, 48, 25, 0.2)} fill={light} opacity={0.75} />
            <polygon points={starPts(136, 134, 17, -0.3)} fill="#FFE08A" opacity={0.85} />
            <circle cx={136} cy={42} r={6} fill="#fff" opacity={0.65} />
            <circle cx={44} cy={136} r={6} fill="#fff" opacity={0.65} />
          </pattern>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0.35">
            <stop offset="0" stopColor="#000" stopOpacity="0.4" />
            <stop offset="0.36" stopColor="#fff" stopOpacity="0.16" />
            <stop offset="0.5" stopColor="#000" stopOpacity="0.1" />
            <stop offset="0.68" stopColor="#fff" stopOpacity="0.14" />
            <stop offset="1" stopColor="#000" stopOpacity="0.42" />
          </linearGradient>
          {["v", "h"].map((q) => (
            <linearGradient key={q} id={`${id}${q}`} x1="0" y1="0" x2={q === "v" ? 1 : 0} y2={q === "v" ? 0 : 1}>
              <stop offset="0" stopColor="#B8741A" />
              <stop offset="0.14" stopColor="#FFE08A" />
              <stop offset="0.5" stopColor="#F7B733" />
              <stop offset="0.86" stopColor="#FFE9B0" />
              <stop offset="1" stopColor="#B8741A" />
            </linearGradient>
          ))}
          <clipPath id={`${id}l`}><rect x={-200} y={-200} width={W / 2 + 201} height={H + 400} /></clipPath>
          <clipPath id={`${id}r`}><rect x={W / 2 - 1} y={-200} width={W / 2 + 201} height={H + 400} /></clipPath>
          <clipPath id={`${id}t`}><rect x={-200} y={-200} width={W + 400} height={WRAP_Y + 200} /></clipPath>
          <clipPath id={`${id}b`}><rect x={-200} y={WRAP_Y} width={W + 400} height={H - WRAP_Y + 200} /></clipPath>
        </defs>
        {open ? [part(true), part(false)] : [half(1), half(-1)]}
        {!open ? ribbon : null}
        {bow > 0 ? (
          <g transform={`translate(${(W / 2 - dir * 90 * o).toFixed(1)} ${(WRAP_Y - o * (WRAP_Y + 420)).toFixed(1)}) rotate(${(-dir * 24 * o).toFixed(2)}) scale(${(bow * (1 + 0.5 * o)).toFixed(3)})`} style={{ filter: "drop-shadow(0 14px 18px rgba(0,0,0,0.45))" }}>
            {[1, -1].map((s) => (
              <g key={s} transform={`scale(${s} 1)`}>
                <path d="M -8 20 L -150 236 L -84 226 L -44 286 L 20 40 Z" fill="#E09A22" stroke="#7A4A0C" strokeWidth={5} strokeLinejoin="round" />
                <path d={loop} fill="#F7B733" stroke="#7A4A0C" strokeWidth={6} />
                <path d="M -40 -16 C -90 -110 -200 -140 -236 -70 C -250 -10 -140 12 -40 -16 Z" fill="#B8741A" />
                <path d="M -60 -62 C -110 -136 -200 -152 -244 -112" fill="none" stroke="#FFF3CF" strokeWidth={12} strokeLinecap="round" />
              </g>
            ))}
            <rect x={-46} y={-44} width={92} height={88} rx={24} fill="#FFD56B" stroke="#7A4A0C" strokeWidth={6} />
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
// ---------------------------------------------------------------- leyes y acuerdos: una pluma firma de lado a lado y su tinta descubre la escena
const SIGN_SEGS: [number, number][][] = [
  [[-170, 1190], [40, 800], [210, 400], [360, 500]],
  [[360, 500], [500, 610], [230, 1270], [330, 1330]],
  [[330, 1330], [440, 1400], [560, 610], [690, 660]],
  [[690, 660], [810, 710], [610, 1250], [730, 1260]],
  [[730, 1260], [850, 1270], [860, 800], [970, 830]],
  [[970, 830], [1070, 870], [960, 1110], [1270, 860]],
];
const SIGN_D = `M ${SIGN_SEGS[0][0].join(" ")} ${SIGN_SEGS.map((q) => `C ${q[1].join(" ")} ${q[2].join(" ")} ${q[3].join(" ")}`).join(" ")}`;
/** Puntos de la firma repartidos por longitud: sirve para llevar la pluma por la punta del trazo. */
const SIGN_PTS = (() => {
  const pts: [number, number, number][] = [];
  let L = 0;
  SIGN_SEGS.forEach((q, i) => {
    for (let k = i ? 1 : 0; k <= 40; k++) {
      const t = k / 40;
      const u = 1 - t;
      const at = (a: 0 | 1) => u * u * u * q[0][a] + 3 * u * u * t * q[1][a] + 3 * u * t * t * q[2][a] + t * t * t * q[3][a];
      const [x, y] = [at(0), at(1)];
      if (pts.length) L += Math.hypot(x - pts[pts.length - 1][0], y - pts[pts.length - 1][1]);
      pts.push([x, y, L]);
    }
  });
  return pts.map(([x, y, l]) => [x, y, l / L] as [number, number, number]);
})();
const signAt = (p: number) => SIGN_PTS.find((q) => q[2] >= p) ?? SIGN_PTS[SIGN_PTS.length - 1];
const SignEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  const id = useSvgId("sgn");
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = interpolate(f, [-1, 7], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0.15, 0.55, 1) }); // recorrido de la pluma
  const w = interpolate(f, [0, 4, 7, DONE - 1], [64, 150, 430, 1960], { ...clamp, easing: Easing.in(Easing.quad) }); // la tinta se extiende
  const [x, y] = signAt(p);
  const line = (extra: number, stroke: string, o = 1, filter?: string) => (
    <path d={SIGN_D} pathLength={1} fill="none" stroke={stroke} strokeWidth={w + extra} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 2" strokeDashoffset={1 - p} opacity={o} filter={filter} />
  );
  const flip = dir === -1 ? "translate(1080 0) scale(-1 1)" : undefined;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        <defs>
          <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
            <rect width={W} height={H} fill="#000" />
            <g transform={flip}>{line(0, "#fff")}</g>
          </mask>
          <filter id={`${id}b`} filterUnits="userSpaceOnUse" x={-200} y={-200} width={W + 400} height={H + 400}>
            <feGaussianBlur stdDeviation="26" />
          </filter>
        </defs>
        <rect width={W} height={H} fill="#02060F" opacity={0.55 * Math.min(1, (f + 1) / 4)} />
        <g transform={flip}>
          {line(70, color, 0.95, `url(#${id}b)`)}
          {line(34, light)}
          {line(16, "#fff")}
        </g>
      </svg>
      <AbsoluteFill style={{ mask: `url(#${id}m)`, WebkitMask: `url(#${id}m)` }}>{children}</AbsoluteFill>
      {p < 1 ? (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible", filter: "drop-shadow(0 26px 26px rgba(0,0,0,0.6))" }}>
          <g transform={flip}>
            <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(38) scale(1.5)`}>
              <path d="M 0 0 L -26 -74 Q -30 -96 -22 -110 H 22 Q 30 -96 26 -74 Z" fill="#F2C14E" stroke="#6B430A" strokeWidth={4} />
              <path d="M 0 -6 V -58" stroke="#6B430A" strokeWidth={4} />
              <circle cx={0} cy={-62} r={7} fill="#6B430A" />
              <path d="M -24 -108 H 24 L 36 -190 V -470 Q 36 -520 0 -520 Q -36 -520 -36 -470 V -190 Z" fill={color} stroke="#04102E" strokeWidth={5} />
              <rect x={-37} y={-232} width={74} height={22} fill="#F2C14E" />
              <rect x={-24} y={-470} width={12} height={236} rx={6} fill="#fff" opacity={0.45} />
            </g>
          </g>
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};
// ---------------------------------------------------------------- imán: los polos N y S se pegan de golpe, saltan chispas y se separan
const MAG_SHUT = 4; // fotograma del choque (ahí entra la escena nueva)
const MagnetEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  const id = useSvgId("mag");
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const c = interpolate(f, [-1, MAG_SHUT], [0.08, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const o = interpolate(f, [MAG_SHUT + 3, DONE], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const hit = f >= MAG_SHUT ? Math.exp(-(f - MAG_SHUT) / 2.2) : 0;
  const jump = 16 * hit * (f % 2 ? 1 : -1);
  const half = H / 2;
  const red = [color, "#5E0A08", light];
  const steel = ["#2C6BE0", "#08205C", "#BCD6FF"];
  const plate = (top: boolean) => {
    const k = top ? -1 : 1;
    const [main, dark, lit] = top === (dir === 1) ? red : steel;
    const off = k * ((1 - c) * (half + 90) + o * (half + 120));
    const n = top ? "t" : "b";
    return (
      <g key={n} transform={`translate(${jump.toFixed(1)} ${off.toFixed(1)})`}>
        <defs>
          <linearGradient id={`${id}${n}`} x1="0" y1={top ? 0 : 1} x2="0" y2={top ? 1 : 0}>
            <stop offset="0" stopColor={dark} />
            <stop offset="0.55" stopColor={main} />
            <stop offset="1" stopColor={main} />
          </linearGradient>
        </defs>
        <rect x={-60} y={top ? -160 : half} width={W + 120} height={half + 160} fill={`url(#${id}${n})`} />
        <rect x={-60} y={top ? -160 : half} width={150} height={half + 160} fill={lit} opacity={0.22} />
        <text x={W / 2} y={top ? half - 210 : half + 640} textAnchor="middle" fontFamily="Anton, sans-serif" fontSize={600} fill="#fff" opacity={0.95}>
          {top === (dir === 1) ? "N" : "S"}
        </text>
        {/* punta de acero */}
        <rect x={-60} y={top ? half - 96 : half} width={W + 120} height={96} fill="#B4BECC" />
        <rect x={-60} y={top ? half - 96 : half + 76} width={W + 120} height={20} fill="#6E7A8C" />
        <rect x={-60} y={top ? half - 8 : half} width={W + 120} height={8} fill="#fff" />
      </g>
    );
  };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ visibility: f > MAG_SHUT ? "visible" : "hidden", scale: String(lerp(f, MAG_SHUT, DONE, 1.08, 1)) }}>{children}</AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible" }}>
        {plate(true)}
        {plate(false)}
        {hit > 0.03 ? (
          <>
            <rect x={-60} y={half - 60 * hit} width={W + 120} height={120 * hit} fill="#fff" opacity={0.95} />
            {Array.from({ length: 26 }, (_, i) => {
              const x = random(`mg${i}x`) * W;
              const a = (random(`mg${i}a`) - 0.5) * 2.4 + (i % 2 ? Math.PI / 2 : -Math.PI / 2);
              const r = 60 + (f - MAG_SHUT + 1) * (46 + 70 * random(`mg${i}v`));
              return <path key={i} d={`M ${(x + Math.cos(a) * r * 0.6).toFixed(0)} ${(half + Math.sin(a) * r * 0.6).toFixed(0)} L ${(x + Math.cos(a) * r).toFixed(0)} ${(half + Math.sin(a) * r).toFixed(0)}`} stroke={i % 3 ? "#FFE3A3" : "#fff"} strokeWidth={9} strokeLinecap="round" opacity={hit} />;
            })}
          </>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
// ---------------------------------------------------------------- plazos y bucles: una manecilla barre la pantalla como un reloj (dir -1: rebobina)
const CLK: [number, number] = [540, 900];
const ClockEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  const id = useSvgId("clk");
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = interpolate(f, [-1, DONE - 1], [0.02, 1], { ...clamp, easing: Easing.bezier(0.5, 0.05, 0.35, 1) });
  const [cx, cy] = CLK;
  const R = 1500;
  const ang = (q: number) => ((-90 + dir * q * 360) * Math.PI) / 180;
  const N = Math.max(2, Math.ceil(p * 36));
  const arc = Array.from({ length: N + 1 }, (_, i) => ang((i / N) * p));
  const poly = p >= 0.999 ? undefined : `polygon(${cx}px ${cy}px, ${arc.map((a) => `${(cx + Math.cos(a) * R).toFixed(1)}px ${(cy + Math.sin(a) * R).toFixed(1)}px`).join(", ")})`;
  const a = ang(p);
  const back = ang(Math.max(0, p - 0.11));
  const out = interpolate(f, [DONE - 3, DONE], [1, 0], clamp);
  const pt = (t: number, r: number) => `${(cx + Math.cos(t) * r).toFixed(1)} ${(cy + Math.sin(t) * r).toFixed(1)}`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#07040F", opacity: 0.45 * Math.min(1, (f + 1) / 4) }} />
      <AbsoluteFill style={{ clipPath: poly }}>
        <AbsoluteFill style={{ scale: String(lerp(f, 0, DONE, 1.1, 1)), rotate: `${dir * lerp(f, 0, DONE, -5, 0)}deg` }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", opacity: out }}>
        <defs>
          <filter id={id} filterUnits="userSpaceOnUse" x={-200} y={-200} width={W + 400} height={H + 400}>
            <feGaussianBlur stdDeviation="16" />
          </filter>
        </defs>
        {/* estela de la manecilla */}
        <path d={`M ${cx} ${cy} L ${pt(back, R)} A ${R} ${R} 0 0 ${dir === 1 ? 1 : 0} ${pt(a, R)} Z`} fill={color} opacity={0.5} />
        {/* marcas de las horas: se encienden al pasar */}
        {Array.from({ length: 12 }, (_, i) => {
          const q = i / 12;
          const t = ang(q);
          const on = p >= q;
          const big = i % 3 === 0;
          return <path key={i} d={`M ${pt(t, 372)} L ${pt(t, big ? 470 : 436)}`} stroke={on ? light : "rgba(255,255,255,0.4)"} strokeWidth={big ? 26 : 16} strokeLinecap="round" />;
        })}
        <circle cx={cx} cy={cy} r={512} fill="none" stroke={light} strokeWidth={9} opacity={0.85} />
        <path d={`M ${cx} ${cy} L ${pt(ang(0), R)}`} stroke={light} strokeWidth={7} opacity={0.7} />
        <path d={`M ${cx} ${cy} L ${pt(a, R)}`} stroke={color} strokeWidth={56} filter={`url(#${id})`} />
        <path d={`M ${cx} ${cy} L ${pt(a, R)}`} stroke="#fff" strokeWidth={15} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={44} fill={color} stroke="#fff" strokeWidth={10} />
      </svg>
    </AbsoluteFill>
  );
};
// ---------------------------------------------------------------- cifrado: la pantalla se llena de letras al azar y se descifra en la escena nueva
const CIPHER = "01X7K#Q9Z4W&M2R8V5AF%3";
const CipherEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const S = 120;
  const [NX, NY] = [W / S, H / S];
  const cells = Array.from({ length: NX * NY }, (_, i) => {
    const [x, y] = [i % NX, Math.floor(i / NX)];
    const q = (dir === 1 ? y : NY - 1 - y) / (NY - 1);
    return { i, x: x * S, y: y * S, a: q * 3.4 + random(`ci${i}`) * 1.4 - 0.8, b: 5 + q * 4.2 + random(`co${i}`) * 1.7 };
  });
  const open = cells.filter((c) => f >= c.b);
  const path = open.map((c) => `M ${c.x} ${c.y} h ${S} v ${S} h ${-S} Z`).join(" ");
  return (
    <AbsoluteFill>
      {open.length ? (
        <AbsoluteFill style={{ clipPath: `path("${path}")` }}>
          <AbsoluteFill style={{ scale: String(lerp(f, 4, DONE, 1.07, 1)) }}>{children}</AbsoluteFill>
        </AbsoluteFill>
      ) : null}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        {cells.map((c) => {
          if (f < c.a || f >= c.b) return null;
          const last = f + 1 >= c.b; // a punto de descifrarse: se enciende
          const hot = random(`ch${c.i}-${f}`) < 0.12;
          const ch = CIPHER[Math.floor(random(`cg${c.i}-${f}`) * CIPHER.length)];
          return (
            <g key={c.i}>
              <rect x={c.x - 0.5} y={c.y - 0.5} width={S + 1} height={S + 1} fill={last ? color : random(`cb${c.i}`) < 0.5 ? "#050F2A" : "#081638"} />
              <text x={c.x + S / 2} y={c.y + S * 0.82} textAnchor="middle" fontFamily="Anton, sans-serif" fontSize={92} fill={last || hot ? "#fff" : light} opacity={last || hot ? 1 : 0.4 + 0.5 * random(`cl${c.i}`)}>
                {ch}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
// ---------------------------------------------------------------- cámara acorazada: puerta redonda que se cierra de golpe, gira la rueda y se abre
export const VAULT = { x: 540, y: 880, r: 470 };
const VaultEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  const id = useSvgId("vlt");
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const { x: cx, y: cy, r } = VAULT;
  const solid = interpolate(f, [0, 2], [0.45, 1], clamp);
  const slam = interpolate(f, [0, 3], [1.5, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const turn = interpolate(f, [2, 7], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const o = interpolate(f, [6, 10.5], [0, 1], { ...clamp, easing: Easing.bezier(0.4, 0, 0.7, 1) }); // la puerta gira sobre su bisagra
  const z = slam * interpolate(f, [7, DONE], [1, 2.7], { ...clamp, easing: Easing.in(Easing.quad) }); // y se entra por el hueco
  const hinge = cx - dir * r;
  const T = `translate(${cx} ${cy}) scale(${z.toFixed(3)}) translate(${-cx} ${-cy})`;
  const bolts = 16;
  return (
    <AbsoluteFill>
      {o > 0 ? (
        <AbsoluteFill style={{ clipPath: `circle(${(r * z).toFixed(1)}px at ${cx}px ${cy}px)` }}>
          <AbsoluteFill style={{ scale: String(lerp(f, 6, DONE, 0.9, 1)), transformOrigin: `${cx}px ${cy}px` }}>{children}</AbsoluteFill>
          <AbsoluteFill style={{ background: `radial-gradient(circle at ${cx}px ${cy}px, #fff, ${light} 40%, ${color})`, opacity: interpolate(f, [6, 10], [0.95, 0], clamp) }} />
        </AbsoluteFill>
      ) : null}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", opacity: solid, overflow: "visible" }}>
        <defs>
          <linearGradient id={`${id}w`} x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0" stopColor="#3B4C74" />
            <stop offset="0.5" stopColor="#1B2745" />
            <stop offset="1" stopColor="#0B1226" />
          </linearGradient>
          <radialGradient id={`${id}d`} cx="0.36" cy="0.28" r="0.85">
            <stop offset="0" stopColor="#C4D1EA" />
            <stop offset="0.45" stopColor="#6E80A8" />
            <stop offset="1" stopColor="#26345A" />
          </radialGradient>
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFE9A8" />
            <stop offset="0.5" stopColor="#E8A62A" />
            <stop offset="1" stopColor="#8A5206" />
          </linearGradient>
        </defs>
        <g transform={T}>
          {/* pared de acero con el hueco redondo */}
          <path d={`M -500 -700 H 1580 V 2700 H -500 Z M ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} Z`} fillRule="evenodd" fill={`url(#${id}w)`} />
          {Array.from({ length: 14 }, (_, i) => (
            <g key={i}>
              <circle cx={60} cy={60 + i * 138} r={15} fill="#7C8FB8" />
              <circle cx={1020} cy={60 + i * 138} r={15} fill="#7C8FB8" />
            </g>
          ))}
          <circle cx={cx} cy={cy} r={r + 26} fill="none" stroke="#8C9DC2" strokeWidth={52} />
          <circle cx={cx} cy={cy} r={r + 26} fill="none" stroke="#DCE6F8" strokeWidth={6} opacity={0.8} />
          <circle cx={cx} cy={cy} r={r + 4} fill="none" stroke={color} strokeWidth={10} />
          {/* puerta */}
          {o < 1 ? (
            <g transform={`translate(${hinge} 0) scale(${(1 - o * 0.96).toFixed(3)} 1) translate(${-hinge} 0)`}>
              {Array.from({ length: bolts }, (_, i) => {
                const a = (i / bolts) * 360;
                return <rect key={i} x={cx + r - 66 - 34 * turn} y={cy - 24} width={78} height={48} rx={12} fill="#E3EBFA" stroke="#33446E" strokeWidth={5} transform={`rotate(${a} ${cx} ${cy})`} />;
              })}
              <circle cx={cx} cy={cy} r={r - 40} fill={`url(#${id}d)`} stroke="#1B2747" strokeWidth={10} />
              <circle cx={cx} cy={cy} r={r - 92} fill="none" stroke="#1B2747" strokeWidth={8} opacity={0.7} />
              <circle cx={cx} cy={cy} r={r - 104} fill="none" stroke="#E3EBFA" strokeWidth={5} opacity={0.6} />
              <circle cx={cx} cy={cy} r={236} fill="#1B2747" opacity={0.55} />
              {/* rueda */}
              <g transform={`rotate(${(dir * turn * 200).toFixed(1)} ${cx} ${cy})`}>
                {[0, 72, 144, 216, 288].map((a) => (
                  <g key={a} transform={`rotate(${a} ${cx} ${cy})`}>
                    <rect x={cx - 17} y={cy - 262} width={34} height={262} rx={14} fill={`url(#${id}g)`} />
                    <circle cx={cx} cy={cy - 270} r={34} fill={`url(#${id}g)`} stroke="#7A4C08" strokeWidth={4} />
                  </g>
                ))}
                <circle cx={cx} cy={cy} r={188} fill="none" stroke={`url(#${id}g)`} strokeWidth={36} />
                <circle cx={cx} cy={cy} r={70} fill={`url(#${id}g)`} stroke="#7A4C08" strokeWidth={6} />
                <circle cx={cx} cy={cy} r={26} fill="#7A4C08" />
              </g>
            </g>
          ) : null}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
// ---------------------------------------------------------------- pájaros, espías: un ala enorme barre la pantalla
const QUILL = "M 0 0 C 60 -58 240 -92 430 -80 C 540 -72 600 -40 600 0 C 600 40 540 72 430 80 C 240 92 60 58 0 0 Z";
const FeatherEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const x = interpolate(f, [-1, DONE - 1], [-560, W + 820], { ...clamp, easing: Easing.bezier(0.35, 0.1, 0.6, 0.95) }); // costura entre las dos escenas
  const beat = Math.sin(f / 1.7) * 26;
  // borde curvo del ala
  const edge = (y: number) => 230 * Math.sin((y / H) * Math.PI) + beat * (y / H - 0.5) * 2;
  const pts = Array.from({ length: 13 }, (_, i) => (i / 12) * H);
  const seam = `M -900 -20 ${pts.map((y) => `L ${(x + edge(y) - 330).toFixed(0)} ${y.toFixed(0)}`).join(" ")} L -900 ${H + 20} Z`;
  const row = (n: number, off: number, w: number, fills: string[], k: number) =>
    Array.from({ length: n }, (_, i) => {
      const y = ((i + 0.5) / n) * (H + 260) - 130;
      const a = (y / H - 0.5) * 46 + (random(`fq${k}${i}`) - 0.5) * 7 + beat * 0.12;
      return (
        <g key={`${k}${i}`} transform={`translate(${(x + edge(y) + off).toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(2)}) scale(${w})`}>
          <path d={QUILL} fill={fills[i % fills.length]} stroke="rgba(20,8,2,0.55)" strokeWidth={5} />
          <path d="M 10 0 H 560" stroke="rgba(255,236,210,0.55)" strokeWidth={6} strokeLinecap="round" />
          <path d="M 160 0 L 230 -56 M 260 0 L 340 -64 M 360 0 L 440 -58 M 160 0 L 230 56 M 260 0 L 340 64 M 360 0 L 440 58" stroke="rgba(30,12,3,0.28)" strokeWidth={5} />
        </g>
      );
    });
  return (
    <AbsoluteFill style={{ scale: dir === 1 ? "1 1" : "-1 1" }}>
      <AbsoluteFill style={{ clipPath: `path("${seam}")` }}>
        <AbsoluteFill style={{ scale: dir === 1 ? "1 1" : "-1 1" }}>
          <AbsoluteFill style={{ scale: String(lerp(f, 0, DONE, 1.12, 1)) }}>{children}</AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none", filter: "drop-shadow(18px 0 26px rgba(0,0,0,0.55))" }}>
        {row(12, -120, 1.12, ["#3F2412", "#4B2B16"], 0)}
        {row(13, -330, 1, ["#74421D", "#80491F"], 1)}
        {row(14, -520, 0.86, [color, "#A85F28"], 2)}
        {row(15, -640, 0.62, [light, "#E2C6A0"], 3)}
        {/* plumas sueltas */}
        {Array.from({ length: 9 }, (_, i) => {
          const y = random(`fy${i}`) * H + f * (10 + 18 * random(`fv${i}`));
          return (
            <g key={i} transform={`translate(${(x - 420 - random(`fx${i}`) * 520 + f * 6).toFixed(0)} ${y.toFixed(0)}) rotate(${(random(`fr${i}`) * 360 + f * 11 * (i % 2 ? 1 : -1)).toFixed(0)}) scale(${(0.24 + 0.2 * random(`fs${i}`)).toFixed(2)})`} opacity={interpolate(f, [DONE - 4, DONE], [1, 0], clamp)}>
              <path d={QUILL} fill={[color, light, "#74421D"][i % 3]} />
              <path d="M 10 0 H 560" stroke="rgba(255,236,210,0.7)" strokeWidth={9} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
// ---------------------------------------------------------------- jaula: caen los barrotes, y se levantan (o se abren) con la escena nueva detrás
const CageEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  const id = useSvgId("cge");
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const SHUT = 4;
  const N = 9;
  const o = interpolate(f, [SHUT + 2, DONE], [0, 1], { ...clamp, easing: Easing.bezier(0.6, 0, 0.85, 0.6) });
  const hit = f >= SHUT ? Math.exp(-(f - SHUT) / 2.2) * 14 * Math.sin((f - SHUT) * 2.4) : 0;
  return (
    <AbsoluteFill>
      {f >= SHUT ? (
        <AbsoluteFill>
          <AbsoluteFill style={{ scale: String(lerp(f, SHUT, DONE, 1.14, 1)) }}>{children}</AbsoluteFill>
          <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, #fff, ${light} 45%, ${color})`, opacity: interpolate(f, [SHUT, SHUT + 4], [0.9, 0], clamp) }} />
        </AbsoluteFill>
      ) : null}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none", filter: "drop-shadow(14px 18px 16px rgba(0,0,0,0.55))" }}>
        <defs>
          <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#6B3D0C" />
            <stop offset="0.3" stopColor="#FFE3A0" />
            <stop offset="0.55" stopColor="#E0A03A" />
            <stop offset="1" stopColor="#6B3D0C" />
          </linearGradient>
          <linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6B3D0C" />
            <stop offset="0.3" stopColor="#FFE3A0" />
            <stop offset="0.6" stopColor="#E0A03A" />
            <stop offset="1" stopColor="#6B3D0C" />
          </linearGradient>
        </defs>
        {Array.from({ length: N }, (_, i) => {
          const fall = interpolate(f, [-1 + (i % 3) * 0.5, SHUT - 0.6 + (i % 3) * 0.3], [-1, 0], { ...clamp, easing: Easing.in(Easing.quad) });
          const side = i - (N - 1) / 2;
          const px = 60 + i * 120 + (dir === -1 ? Math.sign(side || 1) * o * 760 : 0);
          const py = fall * (H + 260) + hit - (dir === 1 ? o * (H + 420) : 0);
          return (
            <g key={i} transform={`translate(${px.toFixed(1)} ${py.toFixed(1)})`}>
              <rect x={-23} y={-200} width={46} height={H + 330} rx={20} fill={`url(#${id}b)`} />
            </g>
          );
        })}
        {[300, 1010, 1690].map((y, k) => {
          const fall = interpolate(f, [k * 0.4, SHUT], [-1, 0], { ...clamp, easing: Easing.in(Easing.quad) });
          return <rect key={y} x={-60} y={y - 30} width={W + 120} height={58} rx={26} fill={`url(#${id}h)`} opacity={dir === -1 ? 1 - Math.min(1, o * 5) : 1} transform={`translate(0 ${(fall * (H + 260) + hit - (dir === 1 ? o * (H + 420) : 0)).toFixed(1)})`} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
// ---------------------------------------------------------------- laboratorio: puerta corredera con franjas de peligro que se cierra, da paso (piloto verde) y se abre
const DoorEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  const id = useSvgId("dor");
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const SHUT = 4;
  const shut = interpolate(f, [-1, SHUT - 0.5], [1, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  const o = interpolate(f, [SHUT + 2.4, DONE], [0, 1], { ...clamp, easing: Easing.bezier(0.6, 0, 0.8, 0.7) });
  const hit = f >= SHUT ? Math.exp(-(f - SHUT) / 1.8) * 12 * Math.sin((f - SHUT) * 2.6) : 0;
  const ok = f >= SHUT + 1.6;
  const led = ok ? "#3BE08A" : "#FF4336";
  const vert = dir === -1; // en vertical las hojas vienen de arriba y de abajo
  const [LW, LH] = vert ? [H, W] : [W, H]; // la hoja se dibuja tumbada y se gira
  const half = LW / 2;
  const off = (half + 90) * Math.max(shut, o) - hit;
  const bolt = interpolate(f, [SHUT + 0.6, SHUT + 2.4], [0, 1], clamp);
  return (
    <AbsoluteFill>
      {f >= SHUT ? (
        <AbsoluteFill>
          <AbsoluteFill style={{ scale: String(lerp(f, SHUT, DONE, 1.16, 1)) }}>{children}</AbsoluteFill>
          <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 46%, #fff, ${light} 45%, ${color})`, opacity: interpolate(f, [SHUT + 2, SHUT + 6], [0.85, 0], clamp) }} />
        </AbsoluteFill>
      ) : null}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none", filter: "drop-shadow(0 0 26px rgba(0,0,0,0.6))" }}>
        <defs>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="0.25" y2="1">
            <stop offset="0" stopColor="#8496C0" />
            <stop offset="0.42" stopColor="#4C5E8C" />
            <stop offset="1" stopColor="#222E52" />
          </linearGradient>
          <pattern id={`${id}h`} width="96" height="96" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="96" height="96" fill="#12172A" />
            <rect width="48" height="96" fill="#F2B02C" />
          </pattern>
        </defs>
        <g transform={vert ? `translate(${W} 0) rotate(90)` : undefined}>
          {[-1, 1].map((s) => (
            <g key={s} transform={`translate(${(half + s * off).toFixed(1)} 0) scale(${s} 1)`}>
              <rect x={0} y={-80} width={half + 140} height={LH + 160} fill={`url(#${id}s)`} />
              <rect x={0} y={-80} width={92} height={LH + 160} fill={`url(#${id}h)`} />
              <rect x={92} y={-80} width={12} height={LH + 160} fill="#0C1226" />
              <rect x={0} y={-80} width={5} height={LH + 160} fill="#F4F8FF" opacity={0.7} />
              {Array.from({ length: Math.ceil(LH / 480) }, (_, i) => (
                <g key={i}>
                  <rect x={160} y={70 + i * 480} width={half - 220} height={360} rx={34} fill="none" stroke="#1B2648" strokeWidth={10} />
                  <rect x={160} y={64 + i * 480} width={half - 220} height={360} rx={34} fill="none" stroke="#B9C8E8" strokeWidth={4} opacity={0.5} />
                  {[0, 1].map((k) => (
                    <circle key={k} cx={190 + k * (half - 280)} cy={100 + i * 480} r={9} fill="#C9D6F2" opacity={0.8} />
                  ))}
                </g>
              ))}
              <rect x={128} y={-80} width={9} height={LH + 160} fill={led} opacity={0.95} />
            </g>
          ))}
          {/* cerrojo central: dos medias piezas que se separan con las hojas */}
          {[-1, 1].map((s) => (
            <g key={s} transform={`translate(${(half + s * off).toFixed(1)} ${LH / 2}) scale(${s} 1)`}>
              <path d="M 0 -190 A 190 190 0 0 1 0 190 Z" fill="#2A3862" stroke="#C9D6F2" strokeWidth={8} />
              <path d="M 0 -132 A 132 132 0 0 1 0 132 Z" fill="#0A1024" stroke={led} strokeWidth={14} />
              <rect x={0} y={-24 - 40 * bolt} width={96} height={48} rx={14} fill={led} />
              <rect x={0} y={-24 + 40 * bolt} width={96} height={48} rx={14} fill={led} opacity={0.7} />
            </g>
          ))}
        </g>
      </svg>
      {f >= SHUT && f < SHUT + 3 ? <AbsoluteFill style={{ background: led, opacity: 0.16 }} /> : null}
    </AbsoluteFill>
  );
};
// ---------------------------------------------------------------- credencial: una tarjeta gigante pasa por el lector y su haz descubre la escena nueva
const CardEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  const id = useSvgId("crd");
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = interpolate(f, [-0.5, DONE - 0.6], [0, 1], { ...clamp, easing: Easing.bezier(0.45, 0.05, 0.6, 1) });
  const TILT = 0.12; // inclinación del haz: desplazamiento de arriba abajo respecto al alto
  const x = -520 + p * (W + 1040);
  const xT = x + TILT * H * 0.5;
  const xB = x - TILT * H * 0.5;
  const m = (v: number) => (dir === 1 ? v : W - v);
  const clip = `polygon(${m(-900)}px 0px, ${m(xT)}px 0px, ${m(xB)}px ${H}px, ${m(-900)}px ${H}px)`;
  const flash = Math.sin(Math.PI * Math.min(1, p * 1.02));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: clip }}>
        <AbsoluteFill style={{ translate: `${(dir * (1 - p) * -90).toFixed(1)}px 0`, scale: String(1.08 - 0.08 * p) }}>{children}</AbsoluteFill>
        <AbsoluteFill style={{ background: `linear-gradient(${dir === 1 ? 90 : 270}deg, rgba(255,255,255,0) 40%, ${light} 100%)`, opacity: 0.5 * flash }} />
      </AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
        <defs>
          <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={light} stopOpacity="0" />
            <stop offset="0.42" stopColor={light} stopOpacity="0.8" />
            <stop offset="0.5" stopColor="#ffffff" />
            <stop offset="0.58" stopColor={light} stopOpacity="0.8" />
            <stop offset="1" stopColor={light} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${id}c`} x1="0" y1="0" x2="0.6" y2="1">
            <stop offset="0" stopColor="#E6EEFC" />
            <stop offset="0.5" stopColor="#B4C4E2" />
            <stop offset="1" stopColor="#7E92BD" />
          </linearGradient>
        </defs>
        <g transform={dir === 1 ? undefined : `translate(${W} 0) scale(-1 1)`}>
          {/* haz del lector, de arriba abajo */}
          <g transform={`matrix(1 0 ${-TILT} 1 ${(x + TILT * H * 0.5).toFixed(1)} 0)`}>
            <rect x={-110} y={-60} width={220} height={H + 120} fill={`url(#${id}b)`} />
          </g>
          {/* la credencial */}
          <g transform={`translate(${x.toFixed(1)} 830) rotate(7)`} style={{ filter: "drop-shadow(-26px 24px 22px rgba(0,0,0,0.55))" }}>
            <rect x={-330} y={-500} width={660} height={1000} rx={56} fill={`url(#${id}c)`} stroke="#F6FAFF" strokeWidth={8} />
            <path d="M -330 -444 a 56 56 0 0 1 56 -56 H 274 a 56 56 0 0 1 56 56 V -270 H -330 Z" fill={color} />
            <rect x={-70} y={-476} width={140} height={34} rx={17} fill="#0B142C" />
            <rect x={-262} y={-214} width={270} height={320} rx={28} fill="#152347" />
            <circle cx={-127} cy={-94} r={62} fill={light} />
            <path d="M -232 106 a 105 96 0 0 1 210 0 Z" fill={light} />
            {[0, 1, 2].map((i) => (
              <rect key={i} x={56} y={-196 + i * 74} width={[210, 170, 120][i]} height={34} rx={17} fill="#3B4E7E" opacity={0.9 - i * 0.2} />
            ))}
            <rect x={56} y={26} width={110} height={82} rx={16} fill="#E7B23C" stroke="#8A5F0C" strokeWidth={5} />
            <path d="M 56 54 H 166 M 56 80 H 166 M 111 26 V 108" stroke="#8A5F0C" strokeWidth={4} />
            <rect x={-330} y={180} width={660} height={112} fill="#0B142C" />
            {Array.from({ length: 22 }, (_, i) => (
              <rect key={i} x={-262 + i * 24} y={344} width={6 + 10 * random(`cd${i}`)} height={96} fill="#152347" />
            ))}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
// ---------------------------------------------------------------- estrellas de la UE: el corro de doce estrellas se abre desde el centro
const star5 = (x: number, y: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r * 0.4 : r;
    return `${(x + Math.cos(a) * q).toFixed(1)},${(y + Math.sin(a) * q).toFixed(1)}`;
  }).join(" ");
const StarsEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  const id = useSvgId("eus");
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const cx = W / 2;
  const cy = 900;
  const p = f / (DONE - 0.4);
  const out = interpolate(p, [0, 0.3, 1], [120, 560, 1720], { ...clamp, easing: Easing.bezier(0.45, 0, 0.55, 1) });
  const band = interpolate(p, [0, 0.3, 1], [120, 420, 470], clamp);
  const inn = Math.max(0, out - band);
  const mid = interpolate(p, [0, 0.3, 1], [70, 330, 1480], { ...clamp, easing: Easing.bezier(0.45, 0, 0.55, 1) });
  const size = interpolate(p, [0, 0.3, 1], [26, 92, 200], clamp);
  const rot = dir * (0.9 * (1 - p) + 0.12);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `circle(${inn.toFixed(1)}px at ${cx}px ${cy}px)` }}>
        <AbsoluteFill style={{ scale: String(1.14 - 0.14 * p) }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        <defs>
          <radialGradient id={`${id}b`} gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={out}>
            <stop offset={Math.max(0, inn / out)} stopColor="#0A2A86" />
            <stop offset={Math.min(1, (inn / out + 1) / 2)} stopColor={color} />
            <stop offset="1" stopColor="#0A2A86" />
          </radialGradient>
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFF0B0" />
            <stop offset="0.45" stopColor={light} />
            <stop offset="1" stopColor="#D98A0A" />
          </linearGradient>
        </defs>
        <path fillRule="evenodd" fill={`url(#${id}b)`} d={`M ${cx - out} ${cy} a ${out} ${out} 0 1 0 ${2 * out} 0 a ${out} ${out} 0 1 0 ${-2 * out} 0 Z ${inn > 1 ? `M ${cx - inn} ${cy} a ${inn} ${inn} 0 1 0 ${2 * inn} 0 a ${inn} ${inn} 0 1 0 ${-2 * inn} 0 Z` : ""}`} />
        <circle cx={cx} cy={cy} r={out} fill="none" stroke={light} strokeWidth={10} />
        {inn > 1 ? <circle cx={cx} cy={cy} r={inn} fill="none" stroke={light} strokeWidth={10} /> : null}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2 + rot;
          return <polygon key={i} points={star5(cx + Math.sin(a) * mid, cy - Math.cos(a) * mid, size)} fill={`url(#${id}g)`} stroke="#7A4A00" strokeWidth={4} strokeLinejoin="round" />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
// ---------------------------------------------------------------- disco de pesas: rueda por la pantalla y deja detrás la escena nueva
const PlateEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  const id = useSvgId("plt");
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const R = 1090;
  const cy = H / 2;
  const p = interpolate(f, [-0.5, DONE - 0.4], [0, 1], { ...clamp, easing: Easing.bezier(0.4, 0.05, 0.6, 1) });
  const cx = -R - 20 + p * (W + 2 * R + 40);
  const half = cy + 60;
  const ch = Math.sqrt(R * R - half * half);
  const xE = cx - ch;
  const rot = ((cx + R) / R) * (180 / Math.PI) * 0.8;
  const flip = dir === 1 ? undefined : `translate(${W}px, 0px) scale(-1, 1)`;
  // la zona nueva queda a la izquierda del borde de atrás del disco
  const path = dir === 1 ? `M -400 -60 L ${xE} -60 A ${R} ${R} 0 0 0 ${xE} ${H + 60} L -400 ${H + 60} Z` : `M ${W + 400} -60 L ${W - xE} -60 A ${R} ${R} 0 0 1 ${W - xE} ${H + 60} L ${W + 400} ${H + 60} Z`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `path("${path}")` }}>
        <AbsoluteFill style={{ translate: `${(dir * (1 - p) * -90).toFixed(1)}px 0` }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", transform: flip, transformOrigin: "0 0" }}>
        <defs>
          <radialGradient id={`${id}a`} gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={R}>
            <stop offset="0.3" stopColor={color} />
            <stop offset="0.74" stopColor="#0C2C8C" />
            <stop offset="0.76" stopColor="#081D60" />
            <stop offset="0.8" stopColor={color} />
            <stop offset="0.95" stopColor="#1C4FCB" />
            <stop offset="1" stopColor="#071A55" />
          </radialGradient>
          <linearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F3F7FF" />
            <stop offset="0.5" stopColor="#A9B7D3" />
            <stop offset="1" stopColor="#5E6F93" />
          </linearGradient>
        </defs>
        <circle cx={cx} cy={cy} r={R} fill={`url(#${id}a)`} />
        <circle cx={cx} cy={cy} r={R - 8} fill="none" stroke={light} strokeOpacity={0.55} strokeWidth={9} />
        <circle cx={cx} cy={cy} r={R * 0.77} fill="none" stroke="#04123F" strokeWidth={20} />
        <g transform={`rotate(${rot.toFixed(2)} ${cx} ${cy})`}>
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            const x = cx + Math.sin(a) * R * 0.56;
            const y = cy - Math.cos(a) * R * 0.56;
            return <polygon key={i} points={star5(x, y, 104)} transform={`rotate(${(i * 30).toFixed(0)} ${x} ${y})`} fill={light} stroke="#8A5200" strokeWidth={6} strokeLinejoin="round" />;
          })}
          <circle cx={cx} cy={cy} r={196} fill={`url(#${id}m)`} stroke="#3B4A70" strokeWidth={12} />
          <circle cx={cx} cy={cy} r={84} fill="#050B1E" />
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={cx + Math.cos((i * Math.PI) / 2 + 0.6) * 140} cy={cy + Math.sin((i * Math.PI) / 2 + 0.6) * 140} r={18} fill="#3B4A70" />
          ))}
        </g>
        <path d={`M ${cx - R * 0.62} ${cy - R * 0.7} A ${R * 0.93} ${R * 0.93} 0 0 1 ${cx + R * 0.2} ${cy - R * 0.91}`} fill="none" stroke="#ffffff" strokeOpacity={0.4} strokeWidth={34} strokeLinecap="round" />
      </svg>
    </AbsoluteFill>
  );
};
// ---------------------------------------------------------------- audios y voz: la onda salta y se abre
const AudioEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const N = 13;
  const CW = W / N;
  const cy = 800;
  const full = 1240;
  const bars = Array.from({ length: N }, (_, i) => {
    const c = Math.abs(i - (N - 1) / 2) / ((N - 1) / 2); // 0 en el centro, 1 en los lados
    const wave = (0.22 + 0.78 * Math.abs(Math.sin(i * 1.9 + f * 1.25))) * (1 - 0.5 * c) * 470;
    if (dir === 1) {
      const grow = interpolate(f, [-1.2, 2], [0, 1], clamp);
      const o = interpolate(f, [3.4 + c * 1.8, DONE - 0.6], [0, 1], { ...clamp, easing: Easing.bezier(0.6, 0, 0.75, 1) });
      return { x: i * CW, h: wave * grow * (1 - o) + full * o, w: CW * (0.6 + 0.42 * o), o };
    }
    // al revés: la escena vieja se queda dentro de las barras, que se encogen hasta callarse
    const o = interpolate(f, [-0.8, 4.2 - c * 1.2], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.5, 1) });
    const end = interpolate(f, [6.4 - c * 1.4, DONE - 0.6], [1, 0], { ...clamp, easing: Easing.bezier(0.5, 0, 0.8, 0.6) });
    return { x: i * CW, h: (full * (1 - o) + wave * o) * end, w: CW * (1.02 - 0.42 * o), o };
  });
  const rect = (b: (typeof bars)[number]) => {
    const x = b.x + (CW - b.w) / 2;
    return `M ${x.toFixed(1)} ${(cy - b.h).toFixed(1)} H ${(x + b.w).toFixed(1)} V ${(cy + b.h).toFixed(1)} H ${x.toFixed(1)} Z`;
  };
  const d = bars.map(rect).join(" ");
  const path = dir === 1 ? `path("${d}")` : `path(evenodd, "M -4 -4 H ${W + 4} V ${H + 4} H -4 Z ${d}")`;
  const fade = interpolate(f, [DONE - 3, DONE], [1, 0], clamp);
  return (
    <AbsoluteFill>
      {dir === 1 ? <AbsoluteFill style={{ background: "#040816", opacity: 0.55 * Math.min(1, (f + 1) / 3) }} /> : null}
      <AbsoluteFill style={{ clipPath: path }}>
        <AbsoluteFill style={{ scale: String(lerp(f, 0, DONE, 1.08, 1)) }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", opacity: fade }}>
        <line x1={0} x2={W} y1={cy} y2={cy} stroke={light} strokeWidth={6} opacity={0.7} />
        {bars.map((b, i) =>
          b.h > 2 ? (
            <g key={i}>
              <rect x={b.x + (CW - b.w) / 2} y={cy - b.h} width={b.w} height={2 * b.h} rx={10} fill="none" stroke={i % 3 === 1 ? light : color} strokeWidth={11} />
              {[-1, 1].map((k) => (
                <rect key={k} x={b.x + (CW - b.w) / 2 - 3} y={cy + k * b.h - 13} width={b.w + 6} height={26} rx={13} fill={i % 3 === 1 ? "#FFFFFF" : light} />
              ))}
            </g>
          ) : null,
        )}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- recortes: unas tijeras cruzan y el papel se abre
const CutEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  const id = useSvgId("cut");
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const RUN = 5.4;
  const p = interpolate(f, [-0.8, RUN], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0.1, 0.7, 0.95) });
  const o = interpolate(f, [RUN - 1.4, DONE - 0.5], [0, 1], { ...clamp, easing: Easing.bezier(0.55, 0, 0.7, 1) });
  const [cx, cy, L] = [W / 2, 790, 900];
  const a = (-8 * dir * Math.PI) / 180;
  const tip = -L + p * (2 * L + 460); // las tijeras salen por el otro lado
  const half = 9 + o * 1500;
  // ranura en coordenadas de la línea de corte; dir -1 la recorre al revés
  const P = (x: number, y: number) => {
    const X = x * dir;
    return `${(cx + X * Math.cos(a) - y * Math.sin(a)).toFixed(1)}px ${(cy + X * Math.sin(a) + y * Math.cos(a)).toFixed(1)}px`;
  };
  const end = Math.min(tip, L + 200);
  const wob = (k: number, i: number) => 5 * Math.sin(i * 2.3 + k * 1.7);
  const edge = (k: 1 | -1, extra = 0) => Array.from({ length: 9 }, (_, i) => {
    const q = i / 8;
    const x = -L - 200 + q * (end + L + 200);
    return P(x, k * ((half + extra) * Math.min(1, (1 - q) * 5 + (o > 0 ? 1 : 0)) + wob(k, i)));
  });
  const poly = (extra: number) => `polygon(${[...edge(-1, extra), P(end + 26, 0), ...edge(1, extra).reverse()].join(", ")})`;
  const jaw = 5 + 19 * Math.abs(Math.sin(f * 1.45));
  const blade = (s: 1 | -1) => (
    <g transform={`rotate(${(s * jaw).toFixed(1)}) scale(1 ${s})`}>
      <path d="M -40 -34 L 250 -26 Q 420 -12 470 10 Q 330 26 120 20 L -44 10 Z" fill={`url(#${id}s)`} stroke="#4C5A78" strokeWidth={4} strokeLinejoin="round" />
      <path d="M -20 -18 C -90 -34 -130 -60 -168 -84" fill="none" stroke={color} strokeWidth={36} strokeLinecap="round" />
      <ellipse cx={-236} cy={-112} rx={86} ry={62} transform="rotate(18 -236 -112)" fill="none" stroke={color} strokeWidth={34} />
    </g>
  );
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", clipPath: poly(15) }} />
      <AbsoluteFill style={{ clipPath: poly(0) }}>
        <AbsoluteFill style={{ scale: String(lerp(f, 0, DONE, 1.1, 1)) }}>{children}</AbsoluteFill>
        <AbsoluteFill style={{ background: light, opacity: interpolate(f, [0, 8], [0.55, 0], clamp) }} />
      </AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible", filter: "drop-shadow(0 16px 18px rgba(0,0,0,0.55))" }}>
        <defs>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="0.55" stopColor="#C3CDE0" />
            <stop offset="1" stopColor="#7E8CAA" />
          </linearGradient>
        </defs>
        <g transform={`translate(${cx} ${cy}) rotate(${-8 * dir}) scale(${dir} 1) translate(${(tip - 330).toFixed(1)} 0)`}>
          {blade(-1)}
          {blade(1)}
          <circle r={17} fill="#F4F8FF" stroke="#4C5A78" strokeWidth={6} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- redes sociales: la escena entra como la cuadrícula de un perfil
const GridEnter: React.FC<EP> = ({ children, dir, light, start }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const [nx, ny] = [3, 5];
  const [cw, rh] = [W / nx, H / ny];
  const tint = ["#F9A03F", "#F77737", "#F4505A", "#E1306C", "#C13584", "#833AB4", "#5851DB"];
  const gap = interpolate(f, [DONE - 5, DONE - 1], [1, 0], { ...clamp, easing: Easing.bezier(0.6, 0, 0.4, 1) });
  const cells = Array.from({ length: nx * ny }, (_, n) => {
    const [c, r] = [n % nx, Math.floor(n / nx)];
    const k = dir === 1 ? c + r : nx - 1 - c + (ny - 1 - r);
    const p = interpolate(f, [k * 0.72 - 0.7, k * 0.72 + 2.6], [0, 1], { ...clamp, easing: Easing.bezier(0.2, 1.3, 0.4, 1) });
    const m = 13 * gap;
    const [w, h] = [Math.max(0, (cw - m * 2) * p), Math.max(0, (rh - m * 2) * p)];
    return { n, k, p, x: cw * (c + 0.5) - w / 2, y: rh * (r + 0.5) - h / 2, w, h, show: interpolate(f, [k * 0.72 + 1.4, k * 0.72 + 4.4], [1, 0], clamp) };
  });
  const on = cells.filter((c) => c.p > 0.02);
  const box = ({ x, y, w, h }: (typeof cells)[number]) => `M ${x.toFixed(1)} ${y.toFixed(1)} h ${w.toFixed(1)} v ${h.toFixed(1)} h ${(-w).toFixed(1)} Z`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#0A0A14", opacity: 0.9 * Math.min(1, (f + 1) / 4) }} />
      <AbsoluteFill style={{ clipPath: on.length ? `path("${on.map(box).join(" ")}")` : "inset(100%)" }}>{children}</AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        {on.map((c) => (
          <g key={c.n}>
            <rect x={c.x} y={c.y} width={c.w} height={c.h} fill={tint[c.k]} opacity={c.show} />
            <rect x={c.x} y={c.y} width={c.w} height={c.h} fill="none" stroke={light} strokeWidth={5 * gap} />
            <path
              transform={`translate(${(c.x + c.w / 2).toFixed(1)} ${(c.y + c.h / 2).toFixed(1)}) scale(${(Math.min(1.15, c.p) * (0.7 + 0.5 * (1 - c.show))).toFixed(3)})`}
              d="M 0 62 C -96 0 -70 -66 -28 -66 C -10 -66 0 -50 0 -42 C 0 -50 10 -66 28 -66 C 70 -66 96 0 0 62 Z"
              fill="#fff"
              opacity={Math.min(1, c.show * 1.6)}
            />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- copias: la barra de luz de una fotocopiadora
const CopyEnter: React.FC<EP> = ({ children, dir, light, start }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  if (f >= DONE + 5) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = interpolate(f, [-0.6, DONE - 3], [0, 1], { ...clamp, easing: Easing.bezier(0.42, 0.05, 0.62, 0.96) });
  const x = dir === 1 ? -170 + p * (W + 340) : W + 170 - p * (W + 340);
  const cut = Math.max(0, Math.min(W, x));
  const clip = dir === 1 ? `inset(0 ${(W - cut).toFixed(1)}px 0 0)` : `inset(0 0 0 ${cut.toFixed(1)}px)`;
  const bw = interpolate(f, [DONE - 5, DONE + 4], [1, 0], { ...clamp, easing: Easing.bezier(0.5, 0, 0.4, 1) });
  const on = interpolate(f, [DONE - 3, DONE], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#0B1526", opacity: 0.5 * on * Math.min(1, (f + 1) / 3) }} />
      <AbsoluteFill style={{ clipPath: clip }}>
        <AbsoluteFill style={{ filter: `grayscale(${bw.toFixed(3)}) contrast(${(1 + 0.5 * bw).toFixed(3)}) brightness(${(1 + 0.5 * bw).toFixed(3)})` }}>{children}</AbsoluteFill>
        <AbsoluteFill style={{ background: "#DDE9FF", opacity: 0.2 * bw }} />
      </AbsoluteFill>
      {on > 0 ? (
        <>
          <div style={{ position: "absolute", top: 0, bottom: 0, left: x - 420, width: 840, opacity: on, background: `linear-gradient(90deg, rgba(255,255,255,0), ${light}66 32%, ${light}DD 46%, #FFFFFF 49%, #FFFFFF 51%, ${light}DD 54%, ${light}66 68%, rgba(255,255,255,0))`, mixBlendMode: "screen" }} />
          <div style={{ position: "absolute", top: 0, bottom: 0, left: x - 26, width: 52, opacity: on, background: "#FFFFFF", boxShadow: `0 0 90px 34px ${light}, 0 0 220px 90px ${light}88` }} />
          {[0.12, 0.88].map((y) => (
            <div key={y} style={{ position: "absolute", top: H * y - 60, left: x - 74, width: 148, height: 120, borderRadius: 26, opacity: on, background: "linear-gradient(180deg, #56627E, #1D2436)", boxShadow: "0 14px 26px rgba(0,0,0,0.55), inset 0 4px 0 rgba(255,255,255,0.35)" }} />
          ))}
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- exámenes: la escena cae como una hoja
const PageEnter: React.FC<EP> = ({ children, dir, color, start }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const at = (lag: number) => interpolate(f, [-0.7 + lag, 6.4 + lag], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 0.86, 0.34, 1) });
  const g = interpolate(f, [5.5, DONE - 0.6], [0, 1], { ...clamp, easing: Easing.bezier(0.55, 0, 0.35, 1) });
  const pose = (p: number, r: number, dx: number, dy: number): React.CSSProperties => ({
    translate: `${(dir * (1 - p) * 1320 + dx * (1 - g)).toFixed(1)}px ${((1 - p) * 760 + dy * (1 - g)).toFixed(1)}px`,
    rotate: `${(dir * (44 * (1 - p) + r * (1 - g))).toFixed(2)}deg`,
    scale: String(0.42 + 0.38 * p + 0.2 * g),
  });
  const ruled = "repeating-linear-gradient(180deg, rgba(90,130,210,0) 0 74px, rgba(90,130,210,0.55) 74px 78px)";
  const b = 44 * (1 - g);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#050A18", opacity: 0.72 * Math.min(1, (f + 1) / 6) }} />
      {[
        { l: -1.1, r: 13, dx: -110, dy: -70 },
        { l: 0.9, r: -9, dx: 100, dy: 60 },
      ].map((s, i) => (
        <AbsoluteFill key={i} style={{ ...pose(at(s.l), s.r, s.dx, s.dy), background: `linear-gradient(90deg, rgba(0,0,0,0) 128px, ${color} 128px 134px, rgba(0,0,0,0) 134px), ${ruled}, #E9E5D8`, boxShadow: "0 30px 80px rgba(0,0,0,0.6)", opacity: 1 - g * 0.999 }} />
      ))}
      <AbsoluteFill style={{ ...pose(at(0), 4, 0, 0), background: "#F4F1E8", boxShadow: `0 40px 110px rgba(0,0,0,${(0.7 * (1 - g)).toFixed(2)})`, overflow: "hidden" }}>
        <AbsoluteFill style={{ clipPath: `inset(${b.toFixed(1)}px)` }}>{children}</AbsoluteFill>
        <AbsoluteFill style={{ background: "#FFFFFF", opacity: interpolate(f, [0, 7], [0.75, 0], clamp) }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- peluches y cosas escondidas: una cremallera se abre y dentro está la escena nueva
const ZipEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  const id = useSvgId("zip");
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const ys = interpolate(f, [0.4, 7.6], [40, H + 640], { ...clamp, easing: Easing.bezier(0.45, 0.05, 0.75, 0.9) }); // el cursor
  const k = interpolate(f, [0, DONE - 1], [0.07, 1.02], { ...clamp, easing: Easing.bezier(0.55, 0, 0.75, 1) }); // lo que se separan los lados
  const half = ys * k;
  const Y = (y: number) => (dir === 1 ? y : H - y);
  const swing = 10 * Math.sin(f * 1.1);
  const tri = (e: number) => `polygon(${W / 2 - half - e}px ${Y(-4)}px, ${W / 2 + half + e}px ${Y(-4)}px, ${W / 2}px ${Y(ys + e * 0.6)}px)`;
  const edge = (s: 1 | -1, d: number) => {
    const L = Math.hypot(half, ys) || 1;
    const [nx, ny] = [(ys / L) * d * s, (half / L) * d]; // hacia fuera de la abertura
    return `M ${(W / 2 + s * half + nx).toFixed(1)} ${Y(ny - 30).toFixed(1)} L ${(W / 2 + nx).toFixed(1)} ${Y(ys + ny).toFixed(1)}`;
  };
  const shut = `M ${W / 2} ${Y(ys)} V ${Y(H + 40)}`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: tri(0) }}>
        <AbsoluteFill style={{ scale: String(lerp(f, 0, DONE, 1.12, 1)) }}>{children}</AbsoluteFill>
        <AbsoluteFill style={{ background: light, opacity: interpolate(f, [0, 8], [0.4, 0], clamp) }} />
      </AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: "drop-shadow(0 12px 16px rgba(0,0,0,0.5))" }}>
        <defs>
          <linearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="0.5" stopColor="#C9D2E4" />
            <stop offset="1" stopColor="#7C89A6" />
          </linearGradient>
        </defs>
        {ys < H ? (
          <>
            <path d={shut} stroke={color} strokeWidth={118} fill="none" />
            {[-46, 46].map((d) => (
              <path key={d} d={shut} transform={`translate(${d} 0)`} stroke={light} strokeWidth={5} strokeDasharray="18 13" fill="none" />
            ))}
            <path d={shut} stroke="#5C6884" strokeWidth={46} fill="none" />
            <path d={shut} stroke="#E8EDF8" strokeWidth={42} strokeDasharray="12 6" fill="none" />
          </>
        ) : null}
        {([-1, 1] as const).map((s) => (
          <React.Fragment key={s}>
            <path d={edge(s, 32)} stroke={color} strokeWidth={66} fill="none" />
            <path d={edge(s, 50)} stroke={light} strokeWidth={5} strokeDasharray="18 13" fill="none" />
            <path d={edge(s, 4)} stroke="#E8EDF8" strokeWidth={28} strokeDasharray="14 13" fill="none" />
          </React.Fragment>
        ))}
        <g transform={`translate(${W / 2} ${Y(ys)}) scale(1 ${dir})`}>
          <g transform={`rotate(${swing.toFixed(1)})`}>
            <rect x={-30} y={30} width={60} height={196} rx={28} fill={`url(#${id}m)`} stroke="#4C5A78" strokeWidth={5} />
            <rect x={-11} y={152} width={22} height={46} rx={11} fill="#4C5A78" />
          </g>
          <path d="M -74 -86 Q 0 -50 74 -86 L 58 62 Q 0 92 -58 62 Z" fill={`url(#${id}m)`} stroke="#4C5A78" strokeWidth={6} strokeLinejoin="round" />
          <rect x={-17} y={-34} width={34} height={84} rx={14} fill="none" stroke="#4C5A78" strokeWidth={8} />
        </g>
        {Array.from({ length: 16 }, (_, i) => {
          const a = random(`zp${i}`) * Math.PI * 2;
          const t = Math.max(0, f - 1 - i * 0.3);
          const y0 = Math.min(ys, H) * random(`zy${i}`);
          return t > 0 ? <circle key={i} cx={W / 2 + Math.cos(a) * t * (22 + 30 * random(`zv${i}`))} cy={Y(y0) + Math.sin(a) * t * 16} r={(7 + 9 * random(`zr${i}`)) * Math.max(0, 1 - t / 12)} fill="#FFFFFF" opacity={0.85} /> : null;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- cierres y bancos: una persiana metálica baja de golpe y, al subir, detrás está la escena nueva
const RollerEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const SHUT = 5; // fotograma en el que toca el suelo
  const down = interpolate(f, [0, SHUT], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const up = interpolate(f, [SHUT + 1, DONE], [0, 1], { ...clamp, easing: Easing.bezier(0.5, 0, 0.9, 0.75) });
  const B = 2040; // alto de la persiana con su barra
  const y = -B + down * (H + 20) - up * (H + 120) + (f > SHUT && f <= SHUT + 1 ? -16 : 0);
  const ty = dir === 1 ? y : H - y - B;
  const slat = 74;
  return (
    <AbsoluteFill>
      {f >= SHUT ? (
        <AbsoluteFill>
          <AbsoluteFill style={{ scale: String(lerp(f, SHUT, DONE, 1.08, 1)) }}>{children}</AbsoluteFill>
        </AbsoluteFill>
      ) : null}
      <div style={{ position: "absolute", left: -10, top: 0, width: W + 20, height: B, translate: `0 ${ty.toFixed(1)}px`, scale: `1 ${dir}`, boxShadow: "0 50px 90px rgba(0,0,0,0.75)", background: `linear-gradient(90deg, rgba(2,8,24,0.5) 0%, rgba(2,8,24,0) 14%, rgba(255,255,255,0.16) 36%, rgba(255,255,255,0) 54%, rgba(2,8,24,0.42) 100%), repeating-linear-gradient(180deg, #46536F 0px, #8D9CBA 7px, #DCE5F5 20px, #B4C1DA 34px, #7685A4 56px, #37435D ${slat - 6}px, #1C2438 ${slat - 2}px, #1C2438 ${slat}px)` }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 92, background: "linear-gradient(180deg, #55627F, #2A3450 40%, #161D30)", borderTop: "5px solid #0E1424" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 22, height: 26, background: `repeating-linear-gradient(115deg, ${color} 0 44px, #10182B 44px 88px)` }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 9, background: light, boxShadow: `0 0 34px ${light}` }} />
        </div>
        {[0.24, 0.76].map((x) => (
          <div key={x} style={{ position: "absolute", left: `${x * 100}%`, bottom: 132, width: 170, height: 40, marginLeft: -85, borderRadius: 20, background: "linear-gradient(180deg, #2B3653, #10172A)", boxShadow: "0 8px 12px rgba(0,0,0,0.45), inset 0 4px 0 rgba(255,255,255,0.25)" }} />
        ))}
      </div>
      {f >= SHUT && f < SHUT + 5 ? <AbsoluteFill style={{ background: light, opacity: interpolate(f, [SHUT, SHUT + 4], [0.3, 0], clamp) }} /> : null}
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {Array.from({ length: 22 }, (_, i) => {
          const t = f - SHUT;
          if (t < 0) return null;
          const x = random(`rx${i}`) * W;
          const v = 26 + 40 * random(`rv${i}`);
          const gy = dir === 1 ? H - 8 : 8;
          return <circle key={i} cx={x + (random(`rd${i}`) - 0.5) * 26 * t} cy={gy - dir * (v * t - 3.2 * t * t)} r={(5 + 7 * random(`rr${i}`)) * Math.max(0, 1 - t / 7)} fill={i % 3 ? light : "#FFFFFF"} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- lanzamientos: un cohete cruza y su humo tapa la pantalla
/** Nubes de la estela: columna, fila, tamaño y desfase fijos (las mismas en todos los fotogramas). */
const RK = Array.from({ length: 54 }, (_, i) => {
  const row = Math.floor(i / 6);
  const col = (i % 6) - 2.5;
  return { x: 540 + col * 205 + (random(`kx${i}`) - 0.5) * 120, y: H + 60 - row * 250 + (random(`ky${i}`) - 0.5) * 120, r: 250 + 130 * random(`kr${i}`), b: row * 0.42 + Math.abs(col) * 0.34, v: random(`kv${i}`), s: col < 0 ? -1 : 1 };
});
/** El humo del cohete, en un solo lienzo: nubes con volumen (humo.ts) que nacen calientes, lo tapan todo y se abren hacia los lados. */
const RocketSmoke: React.FC<{ f: number; dir: 1 | -1; open: number; warm: boolean }> = ({ f, dir, open, warm }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current!.getContext("2d")!;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W / 2, H / 2);
    RK.forEach((p, i) => {
      const t = f - p.b;
      if (t <= 0) return;
      const g = interpolate(t, [0, 3.2], [0.25, 1], { ...clamp, easing: Easing.out(Easing.quad) });
      const o = 1 - Math.max(0, Math.min(1, open * 1.55 - 0.55 * p.v));
      if (o <= 0) return;
      const hot = interpolate(t, [0.4, 3.6], [1, 0], clamp);
      const r = p.r * 1.6 * g * (1 + 0.45 * open);
      const x = p.x + p.s * 660 * open * (0.5 + p.v);
      const y = (dir > 0 ? p.y : H - p.y) - 240 * open * p.v;
      c.setTransform(0.5, 0, 0, 0.5, x / 2, y / 2);
      c.rotate((p.v - 0.5) * 0.9);
      c.globalAlpha = o;
      c.drawImage(puff(i % 5), -r, -r, r * 2, r * 2);
      if (hot > 0.02) {
        c.globalAlpha = o * hot;
        c.drawImage(puff(i % 5, warm ? "calido" : "azul"), -r, -r, r * 2, r * 2);
      }
    });
  });
  return <canvas ref={ref} width={W / 2} height={H / 2} style={{ position: "absolute", inset: 0, width: W, height: H }} />;
};
const RocketEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  const id = useSvgId("rkt");
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const FULL = 5; // fotograma en el que el humo lo tapa todo
  const nose = interpolate(f, [0, 7], [H + 40, -1560], { ...clamp, easing: Easing.bezier(0.35, 0, 0.75, 0.7) });
  const open = interpolate(f, [FULL + 1, DONE], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.7, 1) });
  const veil = interpolate(f, [FULL - 2, FULL, FULL + 1, FULL + 4], [0, 1, 1, 0], clamp);
  const fl = 1 + 0.16 * random(`rkf${f}`);
  return (
    <AbsoluteFill>
      {f >= FULL ? <AbsoluteFill style={{ scale: String(lerp(f, FULL, DONE, 1.1, 1)) }}>{children}</AbsoluteFill> : null}
      <AbsoluteFill style={{ opacity: veil, background: `radial-gradient(ellipse 70% 52% at 50% 50%, ${light} 0%, #C6D3EC 40%, #8FA2C8 76%, #6A7EA8 100%)` }} />
      <RocketSmoke f={f} dir={dir} open={open} warm={dir < 0} />
      {f < 8 ? (
        <AbsoluteFill style={{ scale: `1 ${dir}` }}>
          <svg width={W} height={H} style={{ position: "absolute", overflow: "visible" }}>
            <defs>
              <linearGradient id={`${id}h`} x1="0" x2="1">
                <stop offset="0" stopColor="#5E6C8C" />
                <stop offset="0.3" stopColor="#F6FAFF" />
                <stop offset="0.56" stopColor="#C3CFE4" />
                <stop offset="1" stopColor="#4B5876" />
              </linearGradient>
              <linearGradient id={`${id}f`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#FFFFFF" />
                <stop offset="0.3" stopColor={light} />
                <stop offset="1" stopColor={color} stopOpacity="0" />
              </linearGradient>
              <radialGradient id={`${id}w`} cx="0.36" cy="0.3" r="0.8">
                <stop offset="0" stopColor="#E9F7FF" />
                <stop offset="0.34" stopColor="#6FC0FF" />
                <stop offset="1" stopColor="#0B2A5E" />
              </radialGradient>
            </defs>
            <g transform={`translate(540 ${nose.toFixed(1)})`}>
              <path d={`M -116 800 Q -150 1040 0 ${(800 + 760 * fl).toFixed(0)} Q 150 1040 116 800 Z`} fill={`url(#${id}f)`} />
              <path d={`M -62 800 Q -74 950 0 ${(800 + 430 * fl).toFixed(0)} Q 74 950 62 800 Z`} fill="#FFFFFF" />
              <path d="M -140 520 C -180 600 -268 660 -276 806 L -214 806 L -140 744 Z M 140 520 C 180 600 268 660 276 806 L 214 806 L 140 744 Z" fill="#1B2233" stroke="#06080F" strokeWidth={6} strokeLinejoin="round" />
              <path d="M 0 0 C 92 96 142 220 142 330 V 800 H -142 V 330 C -142 220 -92 96 0 0 Z" fill={`url(#${id}h)`} stroke="#1A2338" strokeWidth={6} />
              <path d="M -142 360 H 142 M -142 690 H 142" stroke="#5E6C8C" strokeWidth={8} />
              <circle cx={0} cy={480} r={92} fill={`url(#${id}w)`} stroke="#2A3550" strokeWidth={24} />
              <circle cx={0} cy={480} r={97} fill="none" stroke="#E6EEFC" strokeWidth={10} />
              <path d="M -74 800 h 148 l 20 46 h -188 Z" fill="#2A3348" />
            </g>
          </svg>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const KINDS = { rocket: RocketEnter, roller: RollerEnter, zip: ZipEnter, copy: CopyEnter, page: PageEnter, grid: GridEnter, audio: AudioEnter, cut: CutEnter, stars: StarsEnter, plate: PlateEnter, glitch: GlitchEnter, bars: BarsEnter, pixel: PixelEnter, scan: ScanEnter, iris: IrisEnter, warp: WarpEnter, print: PrintEnter, portal: PortalEnter, tape: TapeEnter, curtain: CurtainEnter, bricks: BricksEnter, level: LevelEnter, wrap: WrapEnter, sign: SignEnter, magnet: MagnetEnter, clock: ClockEnter, tiles: TilesEnter, mask: MaskEnter, cipher: CipherEnter, vault: VaultEnter, feather: FeatherEnter, cage: CageEnter, door: DoorEnter, card: CardEnter };

/**
 * Envoltorio de entrada para SceneDef.Enter (o para la apertura del gancho con `start` negativo, p. ej. -3).
 * Llámalo a nivel de módulo, nunca dentro de un componente (crearía un componente nuevo en cada fotograma).
 */
export const makeEnter = (kind: TransKind, dir: 1 | -1 = 1, color?: string, light?: string, start = 0): React.FC<{ children: React.ReactNode }> => {
  if (kind === "slash") return makeSlashEnter(dir, color, light);
  const Comp = KINDS[kind];
  const Enter: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <Comp dir={dir} color={color ?? C.nv} light={light ?? C.nvLight} start={start}>
      {children}
    </Comp>
  );
  return Enter;
};

// =====================================================================
// MARCAS DE IMPACTO TEMATIZADAS (en vez del arañazo SlashMark)
// =====================================================================
/** Bolsa: tres chevrones ▼ (o ▲) que caen en cascada detrás de una cifra. Colócala como SlashMark (style con left/top). */
export const ArrowMark: React.FC<{ at: number; size: number; dir?: "down" | "up"; color?: string; light?: string; rest?: number; style?: React.CSSProperties }> = ({
  at,
  size,
  dir = "down",
  color,
  light,
  rest = 0.75,
  style,
}) => {
  const frame = useCurrentFrame();
  const glowId = useSvgId("arrowGlow");
  const t = frame - at;
  if (t < -1) return null;
  const sgn = dir === "down" ? 1 : -1;
  const col = color ?? (dir === "down" ? DOWN : UP);
  const lit = light ?? (dir === "down" ? "#FF8A95" : "#A6FFD0");
  const settle = interpolate(t, [10, 22], [1, rest], clamp);
  return (
    <svg viewBox="-100 -100 200 200" width={size} height={size} style={{ position: "absolute", overflow: "visible", pointerEvents: "none", ...style }}>
      <defs>
        <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      {[0, 1, 2].map((k) => {
        const tk = t - k * 2;
        const a = interpolate(tk, [0, 3], [0, 1], clamp);
        const y = (k - 1) * 46 * sgn + interpolate(tk, [0, 7], [-70 * sgn, 0], { ...clamp, easing: EASE_BACK });
        const d = `M -72 ${-30 * sgn} L 0 ${30 * sgn} L 72 ${-30 * sgn}`;
        return (
          <g key={k} transform={`translate(0 ${y.toFixed(1)})`} opacity={a * settle * (0.45 + 0.275 * k)}>
            <path d={d} stroke={col} strokeWidth={36} fill="none" strokeLinecap="round" strokeLinejoin="round" filter={`url(#${glowId})`} />
            <path d={d} stroke={lit} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d={d} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })}
    </svg>
  );
};

/** Rotulador: elipse a mano alzada que se dibuja alrededor de una cifra o palabra (noticias, informes, cine). */
export const CircleMark: React.FC<{ at: number; w: number; h: number; color?: string; width?: number; dur?: number; style?: React.CSSProperties }> = ({
  at,
  w,
  h,
  color = "#FFD23F",
  width = 12,
  dur = 9,
  style,
}) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0) return null;
  const pts: string[] = [];
  for (let i = 0; i <= 64; i++) {
    const a = -Math.PI * 0.62 + (i / 64) * 1.12 * 2 * Math.PI;
    const k = 1 + 0.035 * Math.sin(i * 0.7) + 0.07 * (i / 64);
    pts.push(`${(w / 2 + Math.cos(a) * (w / 2) * k).toFixed(1)} ${(h / 2 + Math.sin(a) * (h / 2) * k).toFixed(1)}`);
  }
  const draw = interpolate(t, [0, dur], [0, 1], { ...clamp, easing: Easing.bezier(0.4, 0, 0.2, 1) });
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", overflow: "visible", pointerEvents: "none", rotate: "-4deg", ...style }}>
      <path d={`M ${pts.join(" L ")}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
    </svg>
  );
};

/** HUD: cuatro esquinas que se cierran sobre el objetivo y lo «fijan» (videojuegos, tecnología, espacio). */
export const TargetMark: React.FC<{ at: number; size: number; color?: string; light?: string; style?: React.CSSProperties }> = ({ at, size, color, light, style }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0) return null;
  const col = color ?? C.nv;
  const lit = light ?? C.nvLight;
  const s = interpolate(t, [0, 8], [1.7, 1], { ...clamp, easing: Easing.bezier(0.2, 0.9, 0.3, 1) });
  const op = interpolate(t, [0, 3], [0, 1], clamp);
  const c = size / 2;
  const L = size * 0.18;
  const lock = interpolate(t, [8, 16], [0, 1], clamp);
  const corner = (x: number, y: number, sx: number, sy: number) => `M ${x} ${y + sy * L} L ${x} ${y} L ${x + sx * L} ${y}`;
  return (
    <svg width={size} height={size} style={{ position: "absolute", overflow: "visible", pointerEvents: "none", ...style }}>
      <g transform={`translate(${c} ${c}) scale(${s.toFixed(3)}) translate(${-c} ${-c})`} opacity={op}>
        {[corner(0, 0, 1, 1), corner(size, 0, -1, 1), corner(0, size, 1, -1), corner(size, size, -1, -1)].map((d, i) => (
          <path key={i} d={d} fill="none" stroke={lit} strokeWidth={10} strokeLinecap="square" />
        ))}
      </g>
      <circle cx={c} cy={c} r={c * 0.8} fill="none" stroke={col} strokeWidth={5} strokeDasharray="20 14" transform={`rotate(${(t * 2).toFixed(1)} ${c} ${c})`} opacity={op * 0.8} />
      {t >= 8 ? <circle cx={c} cy={c} r={c * (0.8 + 0.5 * lock)} fill="none" stroke="#fff" strokeWidth={6 * (1 - lock)} opacity={1 - lock} /> : null}
    </svg>
  );
};

/** Videojuegos: estallido de píxeles cuadrados con gravedad (en vez de chispas). */
export const PixelBurst: React.FC<{ at: number; x: number; y: number; seed: string; n?: number; size?: number; speed?: number; dur?: number; colors?: string[] }> = ({
  at,
  x,
  y,
  seed,
  n = 26,
  size = 18,
  speed = 26,
  dur = 22,
  colors,
}) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > dur) return null;
  const pal = colors ?? ["#FFFFFF", C.nvLight, C.nv, "#FFD23F"];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: n }, (_, i) => {
        const a = random(`${seed}a${i}`) * Math.PI * 2;
        const v = speed * (0.35 + 0.65 * random(`${seed}v${i}`));
        const px = x + Math.cos(a) * v * t;
        const py = y + Math.sin(a) * v * t + 0.9 * t * t;
        const s = Math.round((size * (0.5 + random(`${seed}s${i}`))) / 6) * 6;
        return (
          <div
            key={i}
            style={{ position: "absolute", left: Math.round(px / 6) * 6, top: Math.round(py / 6) * 6, width: s, height: s, background: pal[i % pal.length], opacity: 1 - t / dur }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** IA / tecnología: el texto que envuelve tiembla con separación RGB y franjas desplazadas durante `dur` fotogramas. */
export const Glitchy: React.FC<{ at: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, dur = 10, children, style }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  const on = t >= 0 && t < dur;
  const amp = on ? 1 - t / dur : 0;
  const step = Math.floor(frame / 2);
  const split = 12 * amp;
  return (
    <div
      style={{
        position: "relative",
        display: "inline-block",
        filter: on ? `drop-shadow(${-split}px 0 0 ${CYAN}) drop-shadow(${split}px 0 0 ${MAGENTA})` : undefined,
        ...style,
      }}
    >
      <div style={{ visibility: on ? "hidden" : "visible" }}>{children}</div>
      {on
        ? [0, 1, 2, 3].map((k) => (
            <div
              key={k}
              style={{
                position: "absolute",
                inset: 0,
                clipPath: `inset(${k * 25}% 0 ${75 - k * 25}% 0)`,
                translate: `${((random(`gl${step}-${k}`) - 0.5) * 70 * amp).toFixed(1)}px 0`,
              }}
            >
              {children}
            </div>
          ))
        : null}
    </div>
  );
};
