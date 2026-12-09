// Custom materials for the NIMBO world. Everything is procedural (no textures except the
// reflection cube map and a tiny block map), lit by one sun + a sky ambient that follow the
// time of day: golden afternoon → sunset → blue hour → night → dawn.
import * as THREE from 'three'

const sunDir = { value: new THREE.Vector3(0.75, 0.25, -0.6).normalize() }
/** Horizon colours: shared by the sky dome and by the aerial perspective of every lit material. */
export const horizonU = {
  uHorizon: { value: new THREE.Color(0.8, 0.75, 0.68) }, uGlow: { value: new THREE.Color(1, 0.8, 0.6) }, uGlowI: { value: 0.5 },
  uCityGlow: { value: new THREE.Color(0, 0, 0) },
}
export const fogU = {
  fogColor: { value: new THREE.Color(0x9fb3c8) },
  fogNear: { value: 1 }, fogFar: { value: 1000 },
  fogDensity: { value: 0.00016 },
  uSunDir: sunDir,
  ...horizonU,
}

/** Uniforms shared by several materials and animated by the story. */
export const U = {
  uTime: { value: 0 },
  uIgnite: { value: 0 },          // office lights switching on, bottom → top
  uLed: { value: 0 },             // LED ribs ignition front
  uXray: { value: 0 },            // blueprint look of the structure view
  uExplode: { value: 0 },         // facade panels pulled apart
  uBuildY: { value: 99999 },      // robotic "printing" line (world Y)
  uNight: { value: 0 },           // 0 day → 1 night (artificial light)
  uRainbow: { value: 1 },         // 1 rainbow LEDs, 0 two-colour gradient
  uLedA: { value: new THREE.Color('#7ef4ff') },
  uLedB: { value: new THREE.Color('#ffc46b') },
  uWarm: { value: new THREE.Color(1.0, 0.62, 0.32) },
  uCool: { value: new THREE.Color(0.78, 0.88, 1.0) },
  uSunDir: sunDir,
  uSunCol: { value: new THREE.Color(2.4, 2.0, 1.6) },
  uSkyCol: { value: new THREE.Color(0.35, 0.45, 0.62) },
  uGndCol: { value: new THREE.Color(0.14, 0.12, 0.1) },
  // tower silhouette for its analytic shadow on the city
  uTwH: { value: 480 }, uTwR: { value: 47 }, uTwC: { value: 120 }, uTwN: { value: 100 },
}

const hash = /* glsl */`
float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float h13(vec3 p3){ p3 = fract(p3 * .1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h12(i), h12(i + vec2(1, 0)), u.x), mix(h12(i + vec2(0, 1)), h12(i + vec2(1, 1)), u.x), u.y); }
`
// Replaces <fog_pars_fragment>: haze takes the colour of the sky at the horizon in the same
// direction (warm towards the sun), thins out with altitude and reaches the horizon seamlessly.
const fogPars = /* glsl */`
#include <fog_pars_fragment>
uniform vec3 uSunDir, uHorizon, uGlow, uCityGlow; uniform float uGlowI;
vec3 horizonCol(vec3 d){
  vec2 dh = normalize(d.xz + 1e-5), sh = normalize(uSunDir.xz + 1e-5);
  float g = max(dot(dh, sh), 0.0);
  float mu = max(dot(vec3(dh.x, 0.0, dh.y), uSunDir), 0.0);
  return uHorizon + uGlow * (pow(g, 4.0) * 0.8 + pow(g, 40.0) * 1.1 + pow(mu, 18.0) * 0.7) * uGlowI + uCityGlow;
}
vec3 aerial(vec3 col, vec3 wp){
#ifdef USE_FOG
  vec3 fd = wp - cameraPosition; float dist = length(fd);
  float hAvg = max(0.0, 0.5 * (wp.y + cameraPosition.y));
  float dens = fogDensity * mix(1.0, 0.6, smoothstep(50.0, 900.0, hAvg));
  float f = 1.0 - exp(-dens * dens * dist * dist);
  return mix(col, horizonCol(fd), f);
#else
  return col;
#endif
}
`
const light = /* glsl */`
uniform vec3 uSunCol, uSkyCol, uGndCol;
uniform float uTwH, uTwR, uTwC, uTwN;
// Shadow of the tower (body + crown + needle, approximated as a solid of revolution).
float towerShadow(vec3 p){
  vec3 L = uSunDir; float l2 = dot(L.xz, L.xz);
  if (L.y <= 0.002 || l2 < 1e-5) return 1.0;
  float s = -dot(p.xz, L.xz) / l2;
  if (s <= 0.0) return 1.0;
  float d = length(p.xz + s * L.xz), y = p.y + s * L.y, r;
  if (y < 0.0) return 1.0;
  if (y < uTwH) { float t = y / uTwH; r = uTwR * 1.05 * (1.0 + 0.13 * exp(-t / 0.06)) * (1.0 - 0.1 * pow(t, 1.25)); }
  else if (y < uTwH + uTwC) { float c = (y - uTwH) / uTwC; r = uTwR * 0.95 * pow(max(0.0, 1.0 - c), 1.3) * (1.0 + 0.3 * c) + 2.4 * c * c; }
  else if (y < uTwH + uTwC + uTwN) r = 1.4;
  else return 1.0;
  float pen = 0.6 + s * 0.0047;
  return smoothstep(r - pen, r + pen, d);
}
vec3 ambient(vec3 N){ return mix(uGndCol, uSkyCol, 0.5 + 0.5 * N.y); }
vec3 rainbow(float h){ vec3 c = clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); return c * c * (3.0 - 2.0 * c); }
`
const tail = /* glsl */`
  gl_FragColor.rgb = aerial(gl_FragColor.rgb, vWP);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`
const LEDCOL = /* glsl */`
vec3 ledColor(float s, float phase){
  vec3 g = mix(uLedA, uLedB, smoothstep(0.1, 0.95, s));
  return mix(g, rainbow(fract(phase)), uRainbow);
}`

// --------------------------------------------------------------------------- facade (body glass)
export function facadeMaterial(opts: { floors: number; bays: number; floorH: number; env: THREE.Texture | null }) {
  const m = new THREE.ShaderMaterial({
    fog: true, transparent: true,
    uniforms: {
      ...fogU, ...U,
      uFloors: { value: opts.floors }, uBays: { value: opts.bays }, uFloorH: { value: opts.floorH },
      uLobbyEvery: { value: 30 },
      uTint: { value: new THREE.Color(0.66, 0.78, 0.9) },
      uEnv: { value: opts.env }, uEnvI: { value: 1.0 },
    },
    vertexShader: /* glsl */`
      attribute vec3 tangent3; attribute float aBayW; attribute vec3 aOut;
      uniform float uExplode;
      varying vec2 vUv; varying vec3 vWP; varying vec3 vN; varying vec3 vT; varying float vBayW;
      #include <fog_pars_vertex>
      void main(){
        vUv = uv;
        vec3 lp = position + aOut * uExplode * (40.0 + 22.0 * uv.y);
        vec4 wp = modelMatrix * vec4(lp, 1.0); vWP = wp.xyz;
        vN = normalize(mat3(modelMatrix) * normal); vT = normalize(mat3(modelMatrix) * tangent3);
        vBayW = aBayW;
        vec4 mvPosition = viewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform float uTime, uIgnite, uXray, uBuildY, uFloors, uBays, uFloorH, uLobbyEvery, uEnvI, uNight, uRainbow, uExplode;
      uniform vec3 uWarm, uCool, uTint, uLedA, uLedB;
      uniform samplerCube uEnv;
      varying vec2 vUv; varying vec3 vWP; varying vec3 vN; varying vec3 vT; varying float vBayW;
      #include <common>
      ${fogPars}
      ${hash}
      ${light}
      ${LEDCOL}
      void main(){
        if (vWP.y > uBuildY) discard;
        vec3 N = normalize(vN); vec3 T = normalize(vT);
        vec3 B = normalize(cross(N, T)); if (B.y < 0.0) B = -B;
        vec3 V = normalize(vWP - cameraPosition);
        if (!gl_FrontFacing) N = -N;
        vec2 rc = vec2(vUv.x * uBays, vUv.y * uFloors);
        vec2 cell = floor(rc); vec2 f = fract(rc);
        vec2 fw = fwidth(rc);
        float lod = smoothstep(0.22, 0.75, max(fw.x, fw.y));
        float r1 = h12(cell), r2 = h12(cell + 31.7), r3 = h12(cell * 1.31 + 7.7);
        float wave = uIgnite * 1.32 - vUv.y - r2 * 0.28;
        float on = smoothstep(0.0, 0.035, wave);
        bool lobby = mod(cell.y + 1.0, uLobbyEvery) < 1.0 && cell.y > 2.0;
        // ---- interior mapping: open-plan offices three bays wide and 12 m deep behind the glass
        float RB = 3.0;
        float rx = vUv.x * uBays / RB;
        vec2 rcell = vec2(floor(rx), cell.y);
        float q1 = h12(rcell + 3.3), q2 = h12(rcell + 17.1), q3 = h12(rcell * 0.73 + 41.0);
        float occ = mix(0.62, 0.72, uNight);
        float floorOn = step(1.0 - occ, h12(vec2(cell.y * 1.7, 5.3)));
        float roomLit = on * (lobby ? 1.0 : mix(step(0.9, q1), step(0.1, q1), floorOn));
        vec3 rl = mix(vec3(1.0, 0.84, 0.62), vec3(0.9, 0.93, 1.0), step(0.68, q3));
        if (q3 > 0.9) rl = uWarm * 1.1;
        if (lobby) rl = vec3(1.0, 0.82, 0.55);
        float rbr = mix(0.8, 1.15, q2) * (lobby ? 1.4 : 1.0) * mix(0.32, 1.0, uNight);
        vec3 d = vec3(dot(V, T), dot(V, B), max(-dot(V, N), 1e-3));
        vec3 dn = d / vec3(vBayW * RB, uFloorH, 12.0);
        dn.x = abs(dn.x) < 1e-5 ? 1e-5 : dn.x; dn.y = abs(dn.y) < 1e-5 ? 1e-5 : dn.y;
        vec3 p0 = vec3(fract(rx), f.y, 0.0);
        vec3 tt = vec3(((dn.x > 0.0 ? 1.0 : 0.0) - p0.x) / dn.x, ((dn.y > 0.0 ? 1.0 : 0.0) - p0.y) / dn.y, 1.0 / dn.z);
        float tm = min(min(tt.x, tt.y), tt.z);
        vec3 h = p0 + dn * tm;
        vec3 amb = vec3(0.006, 0.008, 0.014) + uSkyCol * 0.05 * (1.0 - 0.7 * h.z);   // daylight reaching into the room
        vec3 L = rl * roomLit * rbr;
        // far away: rooms → average of the floor → average of the tower
        float lodR = smoothstep(0.35, 0.8, max(fw.x / RB, fw.y));
        float lodF = smoothstep(0.5, 1.1, fw.y);
        vec3 Lf = vec3(0.97, 0.87, 0.72) * on * mix(0.1, 0.9, floorOn) * 0.97 * mix(0.32, 1.0, uNight);
        vec3 Lg = vec3(0.97, 0.87, 0.72) * on * (0.1 + 0.8 * occ) * 0.97 * mix(0.32, 1.0, uNight);
        L = mix(L, mix(Lf, Lg, lodF), lodR);
        vec3 room;
        if (tm == tt.y && dn.y > 0.0) {
          vec2 pg = vec2(h.x * RB * 1.5, h.z * 4.0);
          vec2 pf = abs(fract(pg) - 0.5);
          float panel = smoothstep(0.36, 0.3, pf.x) * smoothstep(0.3, 0.24, pf.y);
          room = amb * 0.8 + L * (0.05 + 2.4 * panel) * (1.0 - 0.55 * h.z);
        } else if (tm == tt.y) {
          vec2 dg = vec2(h.x * RB * 1.5, h.z * 4.0);
          float desk = step(abs(fract(dg.y) - 0.5), 0.2) * step(abs(fract(dg.x) - 0.5), 0.36);
          room = amb * 0.6 + L * (0.08 + 0.06 * (1.0 - h.z)) * (1.0 - desk * 0.75);
        } else if (tm == tt.z) {
          room = amb + L * (0.05 + 0.16 * smoothstep(0.1, 1.0, h.y));
          float scr = step(0.62, q2) * step(abs(h.x - 0.5), 0.16) * step(abs(h.y - 0.5), 0.12);
          room = mix(room, vec3(0.06, 0.22, 0.5) * roomLit * 1.4, scr);
        } else {
          room = amb + L * (0.04 + 0.12 * smoothstep(0.1, 1.0, h.y)) * (1.0 - 0.5 * h.z);
        }
        float blind = step(0.8, r3) * step(1.0 - (0.25 + 0.5 * r1), f.y);
        room = mix(room, amb + L * 0.22, blind * 0.92);
        if (lobby) room += vec3(0.05, 0.12, 0.04) * roomLit * step(h.y, 0.35) * (0.6 + 0.4 * sin(h.x * 40.0 + cell.x));
        vec3 avg = amb + L * 0.26 * mix(1.0, 0.8, blind);
        room = mix(room, avg, lod);
        // ---- glass: coated, reflects the sky; the sun leaves a hard glint
        float cosT = clamp(dot(-V, N), 0.0, 1.0);
        float F = 0.09 + 0.91 * pow(1.0 - cosT, 5.0);
        vec3 R = reflect(V, N);
        float below = smoothstep(0.04, -0.25, R.y);
        vec3 env = textureLod(uEnv, R, mix(1.1, 3.6, below)).rgb * uEnvI * mix(1.0, 0.55, below);
        vec3 coat = vec3(0.4, 0.58, 0.95);
        float glint = pow(max(dot(R, uSunDir), 0.0), 400.0) * 12.0 + pow(max(dot(R, uSunDir), 0.0), 60.0) * 0.5;
        vec3 glass = room * uTint * (1.0 - F) + env * coat * (F * 0.9 + 0.03) + uSunCol * glint * F;
        // ---- frame: slab edge (spandrel) and mullions in light grey aluminium, lit by the sun
        float lodX = smoothstep(0.2, 0.7, fw.x), lodY = smoothstep(0.3, 0.9, fw.y);
        float mull = mix(1.0 - smoothstep(0.035, 0.035 + fw.x * 1.5, min(f.x, 1.0 - f.x)), 0.07, lodX);
        float span = mix(1.0 - smoothstep(0.12, 0.12 + fw.y, f.y), 0.12, lodY);
        float frame = max(mull, span);
        vec3 metalA = vec3(0.56, 0.6, 0.65);
        vec3 metal = metalA * (uSunCol * max(dot(N, uSunDir), 0.0) + ambient(N)) * 0.85 + env * 0.18;
        metal = mix(metal, metal * 0.5 + vec3(0.01), uNight * 0.6);
        vec3 col = mix(glass, metal, frame * 0.92);
        // light ring at every sky lobby + build line glow
        float ring = lobby ? (1.0 - smoothstep(0.0, 0.035 + fw.y, abs(f.y - 0.06))) : 0.0;
        col += ledColor(vUv.y, vUv.x * 2.0 + vUv.y * 2.6 - uTime * 0.05) * ring * 4.0 * on * mix(0.3, 1.0, uNight);
        float bl = exp(-abs(vWP.y - uBuildY) * 0.25) * step(uBuildY, 9998.0);
        col += vec3(1.0, 0.72, 0.38) * bl * 7.0;
        // ---- structure view: blueprint glass
        float lines = max(mull, span) * (1.0 - lod * 0.85);
        float rim = pow(1.0 - cosT, 3.0);
        vec3 bp = vec3(0.25, 0.8, 1.0) * (0.06 + lines * 0.9) + vec3(0.3, 0.8, 1.0) * rim * 0.45;
        col = mix(col, bp, uXray);
        float alpha = mix(1.0, 0.14 + lines * 0.55 + rim * 0.35, uXray);
        gl_FragColor = vec4(col, alpha);
        ${tail}
      }`,
  })
  return m
}

// --------------------------------------------------------------------------- crown (faceted glass)
export function crownMaterial(env: THREE.Texture | null) {
  return new THREE.ShaderMaterial({
    fog: true, side: THREE.DoubleSide,
    uniforms: { ...fogU, ...U, uEnv: { value: env }, uEnvI: { value: 1 } },
    vertexShader: /* glsl */`
      attribute float aFace;
      varying vec2 vUv; varying vec3 vWP; varying vec3 vN; varying float vFace;
      #include <fog_pars_vertex>
      void main(){
        vUv = uv; vFace = aFace;
        vec4 wp = modelMatrix * vec4(position, 1.0); vWP = wp.xyz;
        vN = normalize(mat3(modelMatrix) * normal);
        vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform float uTime, uLed, uNight, uRainbow, uXray, uEnvI, uBuildY;
      uniform vec3 uLedA, uLedB;
      uniform samplerCube uEnv;
      varying vec2 vUv; varying vec3 vWP; varying vec3 vN; varying float vFace;
      #include <common>
      ${fogPars}
      ${hash}
      ${light}
      ${LEDCOL}
      float lineAA(float x, float w){ float fw = fwidth(x); float d = abs(fract(x) - 0.5); return smoothstep(0.5 - w - fw, 0.5 - w, d); }
      void main(){
        if (vWP.y > uBuildY) discard;
        vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
        float s = pow(vUv.y, 0.85), u = vUv.x;
        float split = 0.6;
        bool pink = u > split;
        // each facet folds a little: tilt the normal so neighbouring panels catch different reflections
        vec3 V = normalize(vWP - cameraPosition);
        vec3 tilt = normalize(vec3(N.z, 0.0, -N.x) + 1e-5) * (pink ? 0.16 : -0.1);
        vec3 Nf = normalize(N + tilt);
        float cosT = clamp(dot(-V, Nf), 0.0, 1.0);
        float F = 0.08 + 0.92 * pow(1.0 - cosT, 5.0);
        vec3 R = reflect(V, Nf);
        vec3 env = textureLod(uEnv, R, 1.8).rgb * uEnvI;
        vec3 tint = pink ? vec3(0.98, 0.6, 0.86) : vec3(0.56, 0.7, 0.88);
        vec3 inner = tint * (ambient(Nf) * 0.35 + uSunCol * 0.05);
        // night: the crown glows from inside, rainbow along its height
        float lit = smoothstep(0.75, 1.0, uLed);
        vec3 glow = pink ? mix(vec3(1.0, 0.35, 0.8), ledColor(s, s * 1.4 + vFace * 0.25 - uTime * 0.05), 0.35)
                         : ledColor(s, s * 1.4 + vFace * 0.25 + 0.5 - uTime * 0.05);
        inner += glow * lit * mix(0.12, 2.4, uNight) * (0.55 + 0.6 * s);
        vec3 col = inner * (1.0 - F) * tint + env * F * 1.05;
        col += uSunCol * pow(max(dot(R, uSunDir), 0.0), 500.0) * 30.0 * F;
        // glazing grid: diamonds on the blue panels, a triangular truss on the pink ones
        float g;
        if (!pink) { float a = u * 9.0 + s * 14.0, b = u * 9.0 - s * 14.0; g = max(lineAA(a, 0.05), lineAA(b, 0.05)); }
        else { float a = (u - split) / (1.0 - split) * 3.0, rr = s * 16.0; g = max(lineAA(rr, 0.06), lineAA(a + fract(rr) * 0.999, 0.06)); }
        float fwg = fwidth(u * 9.0); g *= 1.0 - smoothstep(0.3, 0.9, fwg);
        vec3 frame = vec3(0.72, 0.75, 0.8) * (uSunCol * max(dot(N, uSunDir), 0.0) + ambient(N)) * 0.7;
        frame = mix(frame, glow * lit * 2.0 + frame * 0.2, uNight * 0.75);
        col = mix(col, frame, g * 0.85);
        col = mix(col, vec3(0.3, 0.85, 1.0) * (0.1 + g), uXray * 0.85);
        gl_FragColor = vec4(col, 1.0);
        ${tail}
      }`,
  })
}

// --------------------------------------------------------------------------- ribs (white metal + LED ladder)
export function ribMaterial(env: THREE.Texture | null) {
  return new THREE.ShaderMaterial({
    fog: true, side: THREE.DoubleSide,
    uniforms: { ...fogU, ...U, uEnv: { value: env }, uBoost: { value: 1 }, uFloorH: { value: 4 } },
    vertexShader: /* glsl */`
      attribute float aPart; attribute vec3 aOut;
      uniform float uExplode;
      varying vec2 vUv; varying vec3 vWP; varying vec3 vN; varying float vPart; varying float vDist;
      #include <fog_pars_vertex>
      void main(){
        vUv = uv; vPart = aPart;
        vec3 lp = position + aOut * uExplode * (aPart > 1.5 ? 0.0 : 70.0);
        vec4 wp = modelMatrix * vec4(lp, 1.0); vWP = wp.xyz;
        vN = normalize(mat3(modelMatrix) * normal);
        vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
        vDist = -mvPosition.z;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform float uTime, uLed, uNight, uRainbow, uXray, uBoost, uFloorH, uBuildY;
      uniform vec3 uLedA, uLedB;
      uniform samplerCube uEnv;
      varying vec2 vUv; varying vec3 vWP; varying vec3 vN; varying float vPart; varying float vDist;
      #include <common>
      ${fogPars}
      ${hash}
      ${light}
      ${LEDCOL}
      void main(){
        if (vWP.y > uBuildY) discard;
        vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(cameraPosition - vWP);
        vec3 alb = vec3(0.8, 0.82, 0.84);
        vec3 col = alb * (uSunCol * max(dot(N, uSunDir), 0.0) + ambient(N));
        float F = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
        col += textureLod(uEnv, reflect(-V, N), 3.5).rgb * (0.06 + 0.45 * F);
        col = mix(col, col * 0.35, uNight * 0.5);
        if (vPart < 0.5) {
          float u = vUv.x, s = vUv.y;
          float inner = smoothstep(0.16, 0.2, u) * smoothstep(0.84, 0.8, u);
          float fy = fract(vWP.y / uFloorH);
          float fwy = fwidth(vWP.y / uFloorH);
          float rung = smoothstep(0.0, 0.07 + fwy, min(fy, 1.0 - fy) - 0.03);
          rung = mix(rung, 0.85, smoothstep(0.3, 0.8, fwy));
          float panel = inner * rung;
          float front = uLed * 1.12;
          float lit = smoothstep(front, front - 0.035, s);
          vec3 led = ledColor(s, s * 2.6 - uTime * 0.03);
          float pulse = pow(0.5 + 0.5 * sin((s * 12.0 - uTime * 0.7) * 6.2831), 8.0);
          float I = (mix(0.45, 3.6, uNight) + 2.4 * pulse * uNight) * lit * uBoost * mix(0.3, 1.0, smoothstep(25.0, 220.0, vDist));
          float spark = exp(-abs(s - front) * 140.0) * step(uLed, 0.999) * step(0.001, uLed);
          vec3 off = col * 0.9;
          col = mix(col, off + led * I, panel);
          col += vec3(1.0, 0.95, 0.9) * spark * 14.0 * inner;
        }
        col = mix(col, vec3(0.3, 0.85, 1.0) * 1.3, uXray * 0.6);
        gl_FragColor = vec4(col, 1.0);
        ${tail}
      }`,
  })
}

// --------------------------------------------------------------------------- white metal (needle, pavilion roofs)
export function metalMaterial(env: THREE.Texture | null, opts: { albedo?: THREE.ColorRepresentation; glow?: number } = {}) {
  return new THREE.ShaderMaterial({
    fog: true,
    uniforms: { ...fogU, ...U, uEnv: { value: env }, uAlb: { value: new THREE.Color(opts.albedo ?? 0xd5d8dc) }, uSelfGlow: { value: opts.glow ?? 0 } },
    vertexShader: /* glsl */`
      varying vec3 vWP; varying vec3 vN; varying vec3 vLP;
      #include <fog_pars_vertex>
      void main(){
        vLP = position;
        vec4 wp = modelMatrix * vec4(position, 1.0); vWP = wp.xyz;
        vN = normalize(mat3(modelMatrix) * normal);
        vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform float uNight, uSelfGlow, uLed, uXray, uBuildY; uniform vec3 uAlb; uniform samplerCube uEnv;
      varying vec3 vWP; varying vec3 vN; varying vec3 vLP;
      #include <common>
      ${fogPars}
      ${light}
      void main(){
        if (vWP.y > uBuildY) discard;
        vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vWP);
        vec3 col = uAlb * (uSunCol * max(dot(N, uSunDir), 0.0) + ambient(N));
        float F = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
        col += textureLod(uEnv, reflect(-V, N), 3.0).rgb * (0.05 + 0.4 * F);
        // night: thin light bands (needle) / soft self-glow
        float band = step(0.82, fract(vLP.y / 9.0));
        col += vec3(0.85, 0.92, 1.0) * uSelfGlow * (0.4 + band * 2.5) * uNight * smoothstep(0.8, 1.0, uLed);
        col = mix(col, vec3(0.3, 0.85, 1.0) * 0.6, uXray * 0.6);
        gl_FragColor = vec4(col, 1.0);
        ${tail}
      }`,
  })
}

// --------------------------------------------------------------------------- simple emissive (beacons, lamps)
export function glowMaterial(color: THREE.ColorRepresentation, intensity: number) {
  return new THREE.ShaderMaterial({
    fog: true,
    uniforms: { ...fogU, uColor: { value: new THREE.Color(color) }, uI: { value: intensity } },
    vertexShader: /* glsl */`
      varying vec3 vN; varying vec3 vWP;
      #include <fog_pars_vertex>
      void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 wp = modelMatrix * vec4(position,1.0); vWP = wp.xyz;
        vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColor; uniform float uI; varying vec3 vN; varying vec3 vWP;
      #include <common>
      ${fogPars}
      void main(){ vec3 V = normalize(cameraPosition - vWP); float fr = 1.0 - abs(dot(normalize(vN), V));
        gl_FragColor = vec4(uColor * uI * (0.8 + fr * 0.6), 1.0);
        ${tail}
      }`,
  })
}

// --------------------------------------------------------------------------- lit clay (structure, TV tower, planters)
export function litMaterial(opts: { emissive?: number; rim?: number; build?: boolean } = {}) {
  return new THREE.ShaderMaterial({
    fog: true, vertexColors: true,
    uniforms: { ...fogU, ...U, uEmit: { value: opts.emissive ?? 0 }, uRim: { value: opts.rim ?? 0 }, uCut: { value: opts.build ? 1 : 0 } },
    vertexShader: /* glsl */`
      varying vec3 vWP; varying vec3 vN; varying vec3 vCol;
      #include <fog_pars_vertex>
      void main(){
        vCol = color;
        #ifdef USE_INSTANCING
          vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        #else
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vN = normalize(mat3(modelMatrix) * normal);
        #endif
        vWP = wp.xyz;
        vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform float uEmit, uRim, uNight, uBuildY, uCut;
      varying vec3 vWP; varying vec3 vN; varying vec3 vCol;
      #include <common>
      ${fogPars}
      ${light}
      void main(){
        if (uCut > 0.5 && vWP.y > uBuildY + 6.0) discard;
        vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(cameraPosition - vWP);
        vec3 col = vCol * (uSunCol * max(dot(N, uSunDir), 0.0) * towerShadow(vWP) + ambient(N) * (0.75 + 0.25 * N.y));
        float rim = pow(1.0 - abs(dot(N, V)), 2.5);
        col += vec3(0.35, 0.85, 1.0) * (rim * 1.6 + 0.12) * uRim;
        col += vCol * uEmit;
        gl_FragColor = vec4(col, 1.0);
        ${tail}
      }`,
  })
}

// --------------------------------------------------------------------------- sky dome
export const skyU = {
  uZenith: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, ...horizonU, uStars: { value: 0 },
  uSunDisk: { value: new THREE.Color(0, 0, 0) }, uCloudLit: { value: new THREE.Color(1, 1, 1) }, uCloudDark: { value: new THREE.Color(0.5, 0.55, 0.65) },
  uCloudAmt: { value: 0.5 },
}
export function skyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { ...skyU, uTime: U.uTime, uSunDir: U.uSunDir },
    vertexShader: /* glsl */`
      varying vec3 vDir;
      void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */`
      uniform vec3 uZenith, uMid, uHorizon, uGlow, uSunDir, uSunDisk, uCloudLit, uCloudDark, uCityGlow;
      uniform float uStars, uTime, uGlowI, uCloudAmt;
      varying vec3 vDir;
      ${hash}
      float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a * vnoise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.5; } return s / 0.94; }
      void main(){
        vec3 d = normalize(vDir); float h = d.y;
        vec3 col = mix(uHorizon, uMid, smoothstep(-0.02, 0.2, h));
        col = mix(col, uZenith, smoothstep(0.16, 0.8, h));
        col = mix(col, uHorizon * 0.8, smoothstep(0.0, -0.1, h));
        vec2 dh = normalize(d.xz + 1e-5); vec2 sh = normalize(uSunDir.xz + 1e-5);
        float g = max(dot(dh, sh), 0.0);
        float mu = max(dot(d, uSunDir), 0.0);
        col += uGlow * (pow(g, 4.0) * exp(-max(h, -0.02) * 6.0) * 0.8 + pow(g, 40.0) * exp(-max(h, 0.0) * 20.0) * 1.1 + pow(mu, 18.0) * 0.7) * uGlowI;
        // light pollution of the city at night
        col += uCityGlow * exp(-max(h, 0.0) * 14.0) * smoothstep(-0.05, 0.0, h);
        // thin high clouds, lit by the sun
        vec2 q = d.xz / (h + 0.12) * 1.1 + vec2(uTime * 0.004, 0.0);
        float c = fbm(q * vec2(0.7, 2.6)) * fbm(q * 0.5 + 7.0);
        float cm = smoothstep(0.3, 0.62, c) * smoothstep(0.03, 0.22, h) * uCloudAmt;
        vec3 cc = mix(uCloudDark, uCloudLit, 0.35 + 0.65 * pow(g, 2.0)) + uGlow * pow(mu, 6.0) * uGlowI * 0.8;
        col = mix(col, cc, cm * 0.7);
        // sun disk
        float disk = smoothstep(0.99955, 0.9998, dot(d, uSunDir));
        col += uSunDisk * disk * (1.0 - cm * 0.6);
        // stars
        vec3 sd = d * 300.0; vec3 cc3 = floor(sd); vec3 fr = fract(sd) - 0.5;
        float r = h13(cc3);
        float tw = 0.65 + 0.35 * sin(uTime * (1.5 + r * 3.0) + r * 40.0);
        float star = step(0.9965, r) * smoothstep(0.42, 0.05, length(fr)) * smoothstep(0.04, 0.3, h) * tw;
        col += vec3(0.85, 0.9, 1.0) * star * uStars * 2.4 * (1.0 - cm);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
}

// --------------------------------------------------------------------------- distant mountains (own aerial perspective)
export function mountainMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, ...horizonU, uAmt: { value: 0.7 } },
    vertexShader: /* glsl */`
      varying vec3 vWP; varying vec3 vN; varying float vH;
      void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vWP = wp.xyz; vN = normalize(mat3(modelMatrix) * normal); vH = position.y;
        gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: /* glsl */`
      uniform float uAmt, uNight;
      varying vec3 vWP; varying vec3 vN; varying float vH;
      ${fogPars}
      ${hash}
      ${light}
      void main(){
        vec3 N = normalize(vN);
        float n = vnoise(vWP.xz * 0.004) * 0.6 + vnoise(vWP.xz * 0.02) * 0.4;
        vec3 rock = mix(vec3(0.16, 0.17, 0.15), vec3(0.3, 0.29, 0.25), n);
        float snow = smoothstep(1250.0, 1450.0, vH + n * 220.0) * smoothstep(0.2, 0.6, N.y + 0.3);
        vec3 alb = mix(rock, vec3(0.85, 0.88, 0.92), snow);
        vec3 col = alb * (uSunCol * max(dot(N, uSunDir), 0.0) + ambient(N));
        vec3 haze = horizonCol(vWP - cameraPosition);
        float k = mix(1.0, uAmt, smoothstep(-60.0, 900.0, vH)) * (1.0 - smoothstep(600.0, 2000.0, vH) * 0.15);
        col = mix(col, haze, k);
        col = mix(col, haze * 0.4, uNight * 0.6);
        col *= mix(1.0, 0.75, uNight);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
}

// --------------------------------------------------------------------------- city buildings (instanced "houses" with hip roofs)
export function cityMaterial(env: THREE.Texture | null) {
  return new THREE.ShaderMaterial({
    fog: true,
    uniforms: { ...fogU, ...U, uEnv: { value: env } },
    vertexShader: /* glsl */`
      attribute vec3 aDim; attribute vec4 aInfo; attribute vec3 aCol; attribute float aKind;
      varying vec3 vLocal; varying vec3 vWP; varying vec3 vCol; varying vec4 vInfo; varying float vKind; varying vec3 vNl; varying vec3 vNw; varying vec3 vDim;
      #include <fog_pars_vertex>
      void main(){
        vec3 p;
        if (aKind < 0.5) p = position * aDim;
        else if (aKind < 1.5) p = vec3(position.x * (aDim.x + 0.9), aDim.y, position.z * (aDim.z + 0.9));
        else p = vec3(position.x * max(aDim.x - aDim.z, 0.0) * 0.5, aDim.y + aInfo.x, 0.0);
        vLocal = p; vCol = aCol; vInfo = aInfo; vKind = aKind < 0.5 ? 0.0 : 1.0; vNl = normal; vDim = aDim;
        vec4 wp = modelMatrix * instanceMatrix * vec4(p, 1.0); vWP = wp.xyz;
        vNw = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform float uNight, uTime; uniform vec3 uWarm, uCool;
      uniform samplerCube uEnv;
      varying vec3 vLocal; varying vec3 vWP; varying vec3 vCol; varying vec4 vInfo; varying float vKind; varying vec3 vNl; varying vec3 vNw; varying vec3 vDim;
      #include <common>
      ${fogPars}
      ${hash}
      ${light}
      float box(float x, float a, float b, float w){ return smoothstep(a - w, a + w, x) * smoothstep(b + w, b - w, x); }
      void main(){
        float seed = vInfo.y, type = vInfo.z;
        vec3 V = normalize(cameraPosition - vWP);
        float sh = towerShadow(vWP);
        vec3 col;
        if (vKind > 0.5) {
          // ---- roofs: terracotta tiles (hip roofs) or gravel + plant on flat roofs
          vec3 N = normalize(cross(dFdx(vWP), dFdy(vWP))); if (N.y < 0.0) N = -N;
          vec3 alb;
          if (vInfo.x > 0.5) {
            vec3 tile = mix(vec3(0.42, 0.15, 0.08), vec3(0.55, 0.24, 0.13), h12(vec2(seed * 93.0, 1.0)));
            tile = mix(tile, vec3(0.36, 0.2, 0.15), step(0.86, seed));
            float rows = fract(vLocal.y * 2.6); float fwr = fwidth(vLocal.y * 2.6);
            float stripe = mix(smoothstep(0.0, 0.25 + fwr, rows) * 0.25 + 0.75, 0.88, smoothstep(0.2, 0.7, fwr));
            float grime = 0.8 + 0.3 * vnoise(vWP.xz * 0.35 + seed * 40.0);
            alb = tile * stripe * grime;
          } else {
            float n = vnoise(vWP.xz * 0.5 + seed * 30.0);
            alb = mix(vec3(0.33, 0.32, 0.3), vec3(0.45, 0.43, 0.4), n);
            vec2 q = vLocal.xz; float edge = min(vDim.x * 0.5 - abs(q.x), vDim.z * 0.5 - abs(q.y));
            alb *= mix(0.7, 1.0, smoothstep(0.4, 1.2, edge));
            vec2 cell = floor((q + 100.0) / 5.0); vec2 cf = fract((q + 100.0) / 5.0);
            float rl = smoothstep(0.25, 0.7, length(fwidth(q / 5.0)));
            float unit = step(0.82, h12(cell + seed * 17.0)) * box(cf.x, 0.2, 0.8, 0.02) * box(cf.y, 0.25, 0.75, 0.02);
            alb = mix(alb, vec3(0.55, 0.56, 0.57), mix(unit, 0.06, rl));
            if (type > 0.5 && type < 1.5) {
              float pv = step(0.4, h12(cell * 0.5 + seed)) * box(cf.x, 0.08, 0.92, 0.02) * box(cf.y, 0.1, 0.55, 0.02);
              alb = mix(alb, vec3(0.03, 0.05, 0.1), mix(pv, 0.25, rl) * step(1.6, edge));
            }
          }
          col = alb * (uSunCol * max(dot(N, uSunDir), 0.0) * sh + ambient(N));
          gl_FragColor = vec4(col, 1.0);
          ${tail}
          return;
        }
        // ---- walls
        vec3 N = normalize(vNw);
        float hc = abs(vNl.x) > 0.5 ? vLocal.z : vLocal.x;
        float y = vLocal.y;
        bool pav = type > 2.5;
        bool glassT = type > 1.5;
        bool office = type > 0.5 && !glassT;
        float gf = pav ? 0.4 : (glassT ? 6.0 : 4.4);
        float fh = pav ? 40.0 : (glassT ? 3.9 : (office ? 3.7 : 3.15));
        float mw = pav ? 2.4 : (glassT ? 1.6 : (office ? 1.8 : 3.3));
        vec2 rc = vec2((hc + 200.0) / mw, (y - gf) / fh);
        vec2 cell = floor(rc), f = fract(rc), fw = fwidth(rc);
        float lod = smoothstep(0.2, 0.7, max(fw.x, fw.y));
        float lodX = smoothstep(0.2, 0.7, fw.x), lodY = smoothstep(0.3, 0.9, fw.y);
        float top = vDim.y - (pav ? 1.3 : (glassT ? 3.0 : 1.2));
        float upper = step(gf, y) * step(y, top);
        float rnd = h12(cell + seed * 113.0);
        float win;
        if (pav) win = box(f.x, 0.05, 0.95, fw.x);
        else if (glassT) win = mix(box(f.y, 0.2, 0.97, fw.y), 0.77, lodY) * mix(box(f.x, 0.06, 0.94, fw.x), 0.88, lodX);
        else if (office) win = mix(box(f.y, 0.24, 0.92, fw.y), 0.68, lodY) * mix(box(f.x, 0.05, 0.98, fw.x), 0.93, lodX);
        else win = mix(box(f.x, 0.3, 0.7, fw.x) * box(f.y, 0.14, 0.84, fw.y), 0.28, lod);
        win *= upper;
        vec3 alb = vCol * (0.9 + 0.2 * vnoise(vec2(hc * 0.08, y * 0.08) + seed * 50.0));
        alb *= mix(0.72, 1.0, step(gf - 0.3, y));
        float shutter = 0.0, rail = 0.0;
        if (!office && !glassT) {
          shutter = step(0.7, rnd) * step(1.0 - (0.35 + 0.6 * h12(cell + 9.1)), f.y) * win;
          rail = step(0.45, seed) * box(f.y, 0.14, 0.4, fw.y) * box(f.x, 0.22, 0.78, fw.x) * upper * (1.0 - lod);
        }
        float shopCell = floor((hc + 200.0) / 5.5);
        float shop = 0.0;
        float shopLod = smoothstep(0.25, 0.7, fwidth(hc / 5.5));
        if (!glassT) shop = step(1.0, y) * step(y, gf - 0.9) * mix(box(fract((hc + 200.0) / 5.5), 0.08, 0.92, fwidth(hc / 5.5)) * step(0.15, h12(vec2(shopCell, seed * 7.0))), 0.72, shopLod);
        // sun with the shadow of the buildings across the street, sky ambient, ambient occlusion
        vec2 Lh = uSunDir.xz; float lh = max(length(Lh), 1e-3);
        float tanEl = uSunDir.y / lh;
        float cosA = max(dot(normalize(N.xz + 1e-5), Lh / lh), 0.18);
        float W = vNl.z > 0.5 ? 22.0 : 52.0;
        float yS = vDim.y * 0.94 - (W / cosA) * tanEl;
        float canyon = glassT ? 1.0 : smoothstep(yS - 1.2, yS + 1.2, y);
        float ndl = max(dot(N, uSunDir), 0.0);
        float ao = mix(0.55, 1.0, smoothstep(0.0, 14.0, y));
        vec3 lightC = uSunCol * ndl * sh * canyon + ambient(N) * ao;
        vec3 R = reflect(-V, N);
        float Fr = 0.05 + 0.95 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
        vec3 env = glassT ? textureLod(uEnv, R, 1.6).rgb * vec3(0.58, 0.74, 0.98) : ambient(R) * 0.9;
        vec3 glassC = vec3(0.025, 0.03, 0.035) * lightC + env * (glassT ? (0.14 + 0.75 * Fr) : (0.05 + 0.5 * Fr));
        vec3 wallC = alb * lightC;
        vec3 shutC = mix(vec3(0.16, 0.24, 0.16), vec3(0.42, 0.34, 0.24), step(0.5, seed)) * lightC;
        col = mix(wallC, glassC, win);
        col = mix(col, shutC, shutter * (1.0 - lod));
        col = mix(col, vec3(0.03) * lightC, rail * 0.8);
        col = mix(col, vec3(0.03, 0.035, 0.04) * lightC + env * 0.15, shop * 0.9);
        if (glassT) {
          vec3 tint = mix(vec3(0.3, 0.38, 0.46), vec3(0.45, 0.5, 0.52), seed);
          col = mix(tint * 0.25 * lightC, col, win);
        }
        // ---- night: lit windows and shops
        float occ = pav ? 1.0 : (glassT ? 0.5 : (office ? 0.3 : 0.3)) * mix(0.6, 1.1, h12(vec2(seed * 31.0, 2.0)));
        float lit;
        if (glassT || office) {
          float rowOcc = clamp(occ + (h12(vec2(cell.y, seed * 57.0)) - 0.5) * 1.2, 0.0, 1.0);
          lit = mix(mix(step(1.0 - rowOcc, rnd), rowOcc, lodX), occ, lodY);
        } else lit = mix(step(1.0 - occ, rnd), occ, lod);
        vec3 lc = pav ? uWarm * 1.4 : glassT || office ? mix(vec3(1.0, 0.9, 0.76), vec3(0.85, 0.92, 1.0), step(0.75, h12(cell * 0.7 + seed))) * 0.75
                                   : mix(uWarm, vec3(1.0, 0.78, 0.5), h12(cell * 0.7 + seed));
        vec3 lcAvg = pav ? uWarm * 1.4 : glassT || office ? vec3(0.96, 0.9, 0.8) * 0.75 : mix(uWarm, vec3(1.0, 0.78, 0.5), 0.5);
        lc = mix(lc, lcAvg, lod);
        float dim = mix(mix(0.35, 1.3, h12(cell + 5.0)), 0.82, lod);
        vec3 em = lc * win * lit * dim * (1.0 - shutter * 0.8 * (1.0 - lod)) * 1.15 * mix(1.0, glassT || office ? 0.8 : 0.45, lod);
        em += uWarm * shop * 1.2 * mix(step(0.3, h12(vec2(shopCell, seed))), 0.7, shopLod);
        col += em * uNight;
        gl_FragColor = vec4(col, 1.0);
        ${tail}
      }`,
  })
}

// --------------------------------------------------------------------------- trees (instanced)
export function treeMaterial() {
  return new THREE.ShaderMaterial({
    fog: true,
    uniforms: { ...fogU, ...U },
    vertexShader: /* glsl */`
      attribute float aTint;
      varying vec3 vWP; varying vec3 vN; varying float vTint; varying float vY;
      #include <fog_pars_vertex>
      void main(){
        vTint = aTint; vY = position.y * 0.5 + 0.5;
        vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0); vWP = wp.xyz;
        vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform float uNight; uniform vec3 uWarm;
      varying vec3 vWP; varying vec3 vN; varying float vTint; varying float vY;
      #include <common>
      ${fogPars}
      ${hash}
      ${light}
      void main(){
        vec3 N = normalize(vN);
        vec3 alb = mix(vec3(0.05, 0.085, 0.03), vec3(0.13, 0.19, 0.06), vTint);
        alb = mix(alb, vec3(0.2, 0.15, 0.06), step(0.93, vTint) * 0.6);
        alb *= 0.75 + 0.5 * h13(floor(vWP * 1.3));
        float wrap = clamp((dot(N, uSunDir) + 0.4) / 1.4, 0.0, 1.0);
        float ao = mix(0.4, 1.0, vY);
        vec3 col = alb * (uSunCol * wrap * towerShadow(vWP) + ambient(N) * ao);
        col += uWarm * 0.4 * uNight * (1.0 - vY) * alb;
        gl_FragColor = vec4(col, 1.0);
        ${tail}
      }`,
  })
}

/** Soft sun shadows under the trees, stretched away from the sun. */
export function treeShadowMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { ...U },
    vertexShader: /* glsl */`
      uniform vec3 uSunDir;
      varying vec2 vQ;
      void main(){
        vQ = position.xz;
        vec3 c = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        float rx = length(instanceMatrix[0].xyz), hy = length(instanceMatrix[1].xyz);
        vec2 L = uSunDir.xz; float lh = max(length(L), 1e-3); vec2 dir = L / lh;
        float el = max(uSunDir.y, 0.12);
        float stretch = min(hy / el * 0.55 / rx, 5.0) + 1.0;
        vec2 q = position.xz * rx;
        vec2 along = dir * dot(q, dir), side = q - along;
        vec2 off = -dir * (c.y / el) * lh;
        vec3 p = vec3(c.x + off.x + side.x + along.x * stretch, 0.25, c.z + off.y + side.y + along.y * stretch);
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform float uNight; uniform vec3 uSunDir;
      varying vec2 vQ;
      void main(){
        float a = smoothstep(1.0, 0.35, length(vQ)) * 0.5 * (1.0 - uNight) * smoothstep(0.0, 0.08, uSunDir.y);
        gl_FragColor = vec4(0.0, 0.0, 0.0, a);
      }`,
  })
}

// --------------------------------------------------------------------------- ground: streets, parks, plaza, street lights
export const STREET = { P: 128, N: 48, BOULEVARD: -3 }
export function groundMaterial(blocks: THREE.Texture) {
  return new THREE.ShaderMaterial({
    fog: true,
    uniforms: { ...fogU, ...U, uBlocks: { value: blocks }, uP: { value: STREET.P }, uNb: { value: STREET.N }, uBlvd: { value: STREET.BOULEVARD }, uCityR: { value: 5200 } },
    vertexShader: /* glsl */`
      varying vec3 vWP;
      #include <fog_pars_vertex>
      void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vWP = wp.xyz; vec4 mvPosition = viewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform float uNight, uTime, uIgnite, uLed, uP, uNb, uBlvd, uCityR, uRainbow;
      uniform vec3 uWarm, uCool, uLedA, uLedB;
      uniform sampler2D uBlocks;
      varying vec3 vWP;
      #include <common>
      ${fogPars}
      ${hash}
      ${light}
      ${LEDCOL}
      float streetW(float i, float axis){
        if (axis < 0.5) { if (abs(i - uBlvd) < 0.5) return 64.0; if (abs(mod(i, 6.0) - 2.0) < 0.5) return 34.0; return 22.0; }
        if (abs(mod(i, 5.0) - 1.0) < 0.5) return 34.0; return 22.0;
      }
      vec4 block(vec2 b){ return texture2D(uBlocks, (b + uNb + 0.5) / (2.0 * uNb)); }
      float lineAA(float x, float w){ float fw = fwidth(x); float d = abs(fract(x + 0.5) - 0.5); return 1.0 - smoothstep(w, w + fw * 1.2, d); }
      void main(){
        vec2 p = vWP.xz;
        float dist = length(p);
        float fwp = length(fwidth(p));
        float ix = floor(p.x / uP + 0.5), iz = floor(p.y / uP + 0.5);
        float dx = p.x - ix * uP, dz = p.y - iz * uP;
        float wx = streetW(ix, 0.0), wz = streetW(iz, 1.0);
        vec2 b = floor(p / uP);
        vec4 blk = block(b);
        float type = floor(blk.r * 255.0 + 0.5);
        float bh = blk.g * 255.0 * 2.0;
        bool site = max(abs(p.x), abs(p.y)) < uP - 11.0;
        bool onX = abs(dx) < wx * 0.5 && !site, onZ = abs(dz) < wz * 0.5 && !site;
        bool street = onX || onZ;
        vec3 alb; float ao = 1.0, shade = 1.0;
        vec3 em = vec3(0.0);
        float nz = vnoise(p * 0.07), nz2 = vnoise(p * 0.9);
        vec2 Lh = uSunDir.xz; float lh = max(length(Lh), 1e-3); vec2 ld = Lh / lh; float tanEl = uSunDir.y / lh;
        if (street) {
          float sw = abs(ix - uBlvd) < 0.5 && onX ? 7.0 : 4.5;
          bool both = onX && onZ;
          float ex = wx * 0.5 - abs(dx), ez = wz * 0.5 - abs(dz);
          float edge = both ? 99.0 : (onX ? ex : ez);
          bool walk = !both && edge < sw;
          alb = walk ? vec3(0.3, 0.29, 0.27) * (0.9 + 0.2 * nz2) : vec3(0.06, 0.062, 0.068) * (0.85 + 0.3 * nz);
          if (!walk) {
            float lane = onX && !both ? dx : dz;
            float dash = step(0.5, fract((onX ? p.y : p.x) / 9.0));
            float centre = (1.0 - smoothstep(0.12, 0.12 + fwp, abs(lane))) * dash * step(30.0, onX ? wx : wz);
            float zebra = 0.0;
            if (both) {
              float zx = wx * 0.5 - abs(dx), zz = wz * 0.5 - abs(dz);
              float bandX = step(sw, zx) * step(zx, sw + 4.0), bandZ = step(sw, zz) * step(zz, sw + 4.0);
              zebra = max(bandX * step(0.5, fract(p.y / 1.2)), bandZ * step(0.5, fract(p.x / 1.2)));
              zebra *= 1.0 - smoothstep(0.5, 1.5, fwp);
            }
            alb = mix(alb, vec3(0.55), max(centre, zebra) * (1.0 - smoothstep(0.6, 2.0, fwp)));
          }
          if (onX && abs(ix - uBlvd) < 0.5 && abs(dx) < 9.0 && !both) alb = abs(dx) < 3.5 ? vec3(0.42, 0.36, 0.26) : vec3(0.07, 0.11, 0.035) * (0.8 + 0.4 * nz2);
          if (!both) {
            float across = onX ? dx : dz, la = onX ? ld.x : ld.y;
            float side = la > 0.0 ? 1.0 : -1.0;
            float wall = side * (onX ? wx : wz) * 0.5;
            float dd = (wall - across) / max(abs(la), 0.05) * side;
            vec2 nb = onX ? vec2(ix + (side > 0.0 ? 0.0 : -1.0), b.y) : vec2(b.x, iz + (side > 0.0 ? 0.0 : -1.0));
            float hh = block(nb).g * 255.0 * 2.0;
            shade = smoothstep(hh - 2.0, hh + 2.0, abs(dd) * tanEl);
          }
          ao = mix(0.62, 1.0, smoothstep(0.0, 5.0, edge));
          if (!both) {
            float along = onX ? p.y : p.x, across = onX ? dx : dz, wHalf = (onX ? wx : wz) * 0.5;
            float k = floor(along / 26.0 + 0.5), dl = along - k * 26.0;
            float dk = abs(abs(across) - (wHalf - sw + 0.8));
            float r2 = dl * dl + dk * dk;
            float pool = exp(-r2 / 70.0);
            float lamp = exp(-r2 / 0.35);
            float lod = smoothstep(1.5, 6.0, fwp);
            pool = mix(pool, 0.3, lod); lamp = mix(lamp, 0.02, lod);
            em += vec3(1.0, 0.56, 0.2) * (pool * 0.65 + lamp * 9.0);
          }
          em += vec3(1.0, 0.6, 0.25) * 0.06 * float(both);
        } else if (site) {
          vec2 a = abs(p);
          float rq = 92.0, rr = 28.0;
          vec2 qd = max(a - (rq - rr), 0.0);
          float sdf = length(qd) + min(max(a.x, a.y) - (rq - rr), 0.0) - rr;
          float ang = atan(p.y, p.x);
          float ra = fract(ang / 6.2831 * 96.0 + 0.5) - 0.5, fwa = fwp / max(dist, 1.0) * 96.0 / 6.2831;
          float radial = 1.0 - smoothstep(0.03, 0.03 + fwa * 1.2, abs(ra));
          float ringL = lineAA(dist / 10.0, 0.02);
          vec3 pave = vec3(0.52, 0.51, 0.48) * (0.92 + 0.12 * nz2);
          pave = mix(pave, vec3(0.38, 0.37, 0.35), max(radial, ringL) * (1.0 - smoothstep(0.5, 1.6, fwp)));
          vec3 lawn = vec3(0.075, 0.12, 0.04) * (0.8 + 0.4 * nz2);
          alb = sdf < 0.0 ? pave : lawn;
          float pl = step(abs(a.x - 80.0), 4.0) * step(abs(p.y - 10.0), 26.0) + step(abs(a.y - 80.0), 4.0) * step(abs(p.x + 6.0), 24.0);
          alb = mix(alb, vec3(0.06, 0.1, 0.03), clamp(pl, 0.0, 1.0) * step(sdf, 0.0));
          float kerb = 1.0 - smoothstep(0.6, 0.6 + fwp, abs(sdf));
          alb = mix(alb, vec3(0.7), kerb);
          em += ledColor(0.5, ang / 6.2831 + uTime * 0.02) * kerb * 2.2 * smoothstep(0.7, 1.0, uLed);
          em += uWarm * 0.18 * step(sdf, 0.0) * (0.5 + 0.5 * radial);
          ao = mix(0.5, 1.0, smoothstep(40.0, 70.0, dist));
        } else if (type > 0.5 && type < 1.5) {
          float path = 1.0 - smoothstep(2.0, 2.0 + fwp, abs(vnoise(p * 0.012 + b * 3.0) - 0.5) * 60.0);
          float path2 = 1.0 - smoothstep(1.5, 1.5 + fwp, abs(fract((p.x + p.y) / 90.0) - 0.5) * 90.0);
          alb = vec3(0.075, 0.12, 0.035) * (0.75 + 0.5 * vnoise(p * 0.05)) * (0.9 + 0.2 * nz2);
          alb = mix(alb, vec3(0.45, 0.39, 0.29), max(path, path2 * 0.8));
          float pond = step(vnoise(p * 0.01 + 5.0), 0.2) * step(0.6, blk.b);
          alb = mix(alb, vec3(0.03, 0.06, 0.07), pond);
          em += vec3(1.0, 0.7, 0.4) * max(path, path2) * 0.04;
        } else if (type > 4.5) {
          alb = vec3(0.46, 0.45, 0.42) * (0.88 + 0.2 * nz2) * (0.9 + 0.1 * lineAA(p.x / 6.0, 0.03));
          em += uWarm * 0.1;
        } else if (type > 1.5 && type < 2.5) {
          vec2 c = (b + 0.5) * uP; float dc = length(p - c);
          alb = vec3(0.5, 0.48, 0.44) * (0.9 + 0.2 * nz2);
          alb = mix(alb, vec3(0.1, 0.2, 0.24), 1.0 - smoothstep(9.0, 9.5, dc));
          em += uWarm * 0.12 * (1.0 - smoothstep(0.0, 40.0, dc)) + vec3(0.6, 0.85, 1.0) * (1.0 - smoothstep(8.0, 9.0, dc)) * 0.4;
        } else {
          float far = smoothstep(uCityR - 400.0, uCityR + 300.0, dist);
          vec3 court = mix(vec3(0.24, 0.23, 0.21), vec3(0.07, 0.11, 0.035), step(0.55, vnoise(p * 0.08 + b * 7.0)));
          vec2 cb = fract(p / 24.0 + b * 0.37); vec2 ci = floor(p / 24.0 + b * 0.37);
          float rh = h12(ci);
          vec3 roof = mix(vec3(0.48, 0.2, 0.11), vec3(0.42, 0.4, 0.37), step(0.62, rh)) * (0.75 + 0.4 * vnoise(p * 0.3));
          roof *= 0.85 + 0.25 * step(0.5, cb.y);
          alb = mix(court, roof, far);
          ao = mix(0.55, 1.0, far);
          float lit = step(0.83, h12(floor(p / 6.0))) * far;
          em += mix(uWarm, vec3(1.0, 0.8, 0.55), h12(floor(p / 6.0) + 3.0)) * lit * 0.5;
          shade = mix(smoothstep(0.35, 0.18, tanEl), 1.0, far);
          shade = mix(shade, 1.0, step(bh, 1.0));
        }
        float out_ = smoothstep(uCityR + 2600.0, uCityR + 4200.0, dist);
        vec3 field = mix(vec3(0.3, 0.25, 0.14), vec3(0.18, 0.2, 0.09), step(0.5, vnoise(p * 0.0015))) * (0.8 + 0.3 * vnoise(p * 0.01));
        alb = mix(alb, field, out_);
        em *= 1.0 - out_ * 0.85;
        float sh = towerShadow(vec3(p.x, 0.0, p.y));
        vec3 col = alb * (uSunCol * max(uSunDir.y, 0.0) * sh * shade + uSkyCol * ao);
        col += em * uNight;
        gl_FragColor = vec4(col, 1.0);
        ${tail}
      }`,
  })
}

// --------------------------------------------------------------------------- traffic (night)
export function trafficMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { ...U, uScale: { value: 400 } },
    vertexShader: /* glsl */`
      attribute vec4 aCar; // x: start, y: speed, z: axis (0 = along x, 1 = along z), w: lane coordinate
      attribute float aLen; attribute float aCol;
      uniform float uTime, uScale; varying float vCol;
      void main(){
        float s = mod(aCar.x + uTime * aCar.y, aLen) - aLen * 0.5;
        vec3 p = aCar.z < 0.5 ? vec3(s, 1.2, aCar.w) : vec3(aCar.w, 1.2, s);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(uScale * 2.2 / -mv.z, 1.0, 6.0);
        vCol = aCol;
      }`,
    fragmentShader: /* glsl */`
      uniform float uNight;
      varying float vCol;
      void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d) * smoothstep(0.15, 0.6, uNight);
        vec3 c = vCol > 0.5 ? vec3(1.0, 0.92, 0.8) * 2.0 : vec3(1.0, 0.12, 0.06) * 2.4;
        gl_FragColor = vec4(c * a, a);
        #include <colorspace_fragment>
      }`,
  })
}

// --------------------------------------------------------------------------- hologram / blueprint
export function holoMaterial(color: THREE.ColorRepresentation, alpha = 1) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uTime: U.uTime, uColor: { value: new THREE.Color(color) }, uAlpha: { value: alpha }, uScan: { value: 1 } },
    vertexShader: /* glsl */`
      varying vec3 vN; varying vec3 vWP;
      void main(){
        #ifdef USE_INSTANCING
          vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        #else
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vN = normalize(mat3(modelMatrix) * normal);
        #endif
        vWP = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */`
      uniform float uTime, uAlpha, uScan; uniform vec3 uColor; varying vec3 vN; varying vec3 vWP;
      void main(){
        vec3 V = normalize(cameraPosition - vWP);
        float fr = pow(1.0 - abs(dot(normalize(vN), V)), 2.0);
        float scan = mix(1.0, 0.65 + 0.35 * sin(vWP.y * 3.0 - uTime * 4.0), uScan);
        float flick = 0.94 + 0.06 * sin(uTime * 31.0) * sin(uTime * 7.0);
        vec3 c = uColor * (0.12 + 1.5 * fr) * scan * flick * uAlpha;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  })
}

// --------------------------------------------------------------------------- sea of clouds (finale at dawn)
export const cloudU = {
  uClouds: { value: 0 },
  uCloudLit: { value: new THREE.Color(1.3, 0.76, 0.52) },
  uCloudShade: { value: new THREE.Color(0.07, 0.07, 0.2) },
  uCloudHaze: { value: new THREE.Color(0.55, 0.38, 0.52) },
}
export function cloudMaterial(seed: number, cover: number, deckY: number) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { ...cloudU, uTime: U.uTime, uLedA: U.uLedA, uSunDir: U.uSunDir, uSeed: { value: seed }, uCover: { value: cover }, uDeck: { value: deckY } },
    vertexShader: /* glsl */`
      varying vec3 vWP;
      void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vWP = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: /* glsl */`
      uniform float uTime, uClouds, uSeed, uCover, uDeck; uniform vec3 uCloudLit, uCloudShade, uCloudHaze, uLedA, uSunDir;
      varying vec3 vWP;
      ${hash}
      const mat2 M2 = mat2(1.6, 1.2, -1.2, 1.6);
      float fbm3(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 3; i++){ s += a * vnoise(p); p = M2 * p; a *= 0.5; } return s / 0.875; }
      float fbm6(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 6; i++){ s += a * vnoise(p); p = M2 * p; a *= 0.5; } return s / 0.984; }
      void main(){
        float show = uClouds * smoothstep(uDeck - 10.0, uDeck + 70.0, cameraPosition.y);
        if (show < 0.005) discard;
        vec2 p = vWP.xz;
        float d = length(p - cameraPosition.xz);
        vec2 q = p * 0.0016 + vec2(uSeed * 17.0 + uTime * 0.01, uSeed * 5.0 + uTime * 0.004);
        vec2 w = q + 0.55 * vec2(fbm3(q * 0.7 + 3.1), fbm3(q * 0.7 + 8.7));
        float n = fbm6(w);
        float e = 0.025, c0 = fbm3(w * 1.6), cx = fbm3(w * 1.6 + vec2(e, 0.0)), cz = fbm3(w * 1.6 + vec2(0.0, e));
        vec3 nrm = normalize(vec3((c0 - cx) * 20.0, 1.0, (c0 - cz) * 20.0));
        vec2 sd = normalize(uSunDir.xz);
        vec3 sun = normalize(vec3(sd.x, 0.16, sd.y));
        float lam = clamp(dot(nrm, sun) * 0.85 + 0.22, 0.0, 1.0);
        float detail = smoothstep(0.2, 0.85, n);
        vec3 col = mix(uCloudShade, uCloudLit, pow(lam, 1.6)) * (0.5 + 0.8 * detail);
        vec2 toP = (p - cameraPosition.xz) / max(d, 1.0);
        col += uCloudLit * pow(max(dot(toP, sd), 0.0), 6.0) * 0.5 * lam;
        float rt = length(p);
        col += uLedA * exp(-max(rt - 40.0, 0.0) / 70.0) * 0.6;
        col = mix(col, uCloudHaze, 1.0 - exp(-d * 0.0001));
        float base = uSeed < 0.5 ? smoothstep(0.18, 0.34, n) : smoothstep(0.56, 0.74, n) * 0.55;
        float alpha = base * smoothstep(36.0, 80.0, rt) * show * (1.0 - smoothstep(9000.0, 12500.0, d));
        gl_FragColor = vec4(col, alpha);
        #include <colorspace_fragment>
      }`,
  })
}
