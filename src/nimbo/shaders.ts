// Custom materials for the NIMBO world. Everything is emissive/procedural so the
// night scene stays cheap: no textures except the reflection cube map.
import * as THREE from 'three'

export const fogU = {
  fogColor: { value: new THREE.Color(0x150d24) },
  fogNear: { value: 1 }, fogFar: { value: 1000 },
  fogDensity: { value: 0.00022 },
}

/** Uniforms shared by several materials and animated by the story. */
export const U = {
  uTime: { value: 0 },
  uIgnite: { value: 0 },          // windows switching on, bottom → top
  uLed: { value: 0 },             // LED helices ignition front
  uXray: { value: 0 },            // structure view
  uBuildY: { value: 99999 },      // robotic "printing" line (world Y)
  uNight: { value: 0 },           // 0 dusk → 1 night (city occupancy)
  uLedA: { value: new THREE.Color('#7ef4ff') },
  uLedB: { value: new THREE.Color('#ffc46b') },
  uWarm: { value: new THREE.Color(1.0, 0.62, 0.32) },
  uCool: { value: new THREE.Color(0.72, 0.86, 1.0) },
}

const hash = /* glsl */`
float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float h13(vec3 p3){ p3 = fract(p3 * .1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
`
const tail = /* glsl */`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
`

// --------------------------------------------------------------------------- facade
export function facadeMaterial(opts: { floors: number; bays: number; floorH: number; env: THREE.Texture | null }) {
  const m = new THREE.ShaderMaterial({
    fog: true, transparent: true,
    uniforms: {
      ...fogU, ...U,
      uFloors: { value: opts.floors }, uBays: { value: opts.bays }, uFloorH: { value: opts.floorH },
      uLobbyEvery: { value: 30 }, uOcc: { value: 0.66 },
      uTint: { value: new THREE.Color(0.78, 0.86, 0.95) },
      uEnv: { value: opts.env }, uEnvI: { value: 1.0 },
      uHolo: { value: 0 },
    },
    vertexShader: /* glsl */`
      attribute vec3 tangent3; attribute float aBayW;
      varying vec2 vUv; varying vec3 vWP; varying vec3 vN; varying vec3 vT; varying float vBayW;
      #include <fog_pars_vertex>
      void main(){
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0); vWP = wp.xyz;
        vN = normalize(mat3(modelMatrix) * normal); vT = normalize(mat3(modelMatrix) * tangent3);
        vBayW = aBayW;
        vec4 mvPosition = viewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform float uTime, uIgnite, uXray, uBuildY, uFloors, uBays, uFloorH, uLobbyEvery, uOcc, uEnvI, uHolo;
      uniform vec3 uWarm, uCool, uTint, uLedA, uLedB;
      uniform samplerCube uEnv;
      varying vec2 vUv; varying vec3 vWP; varying vec3 vN; varying vec3 vT; varying float vBayW;
      #include <common>
      #include <fog_pars_fragment>
      ${hash}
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
        // ---- interior mapping: open-plan offices three bays wide and 11 m deep behind the glass
        float RB = 3.0;
        float rx = vUv.x * uBays / RB;
        vec2 rcell = vec2(floor(rx), cell.y);
        float q1 = h12(rcell + 3.3), q2 = h12(rcell + 17.1), q3 = h12(rcell * 0.73 + 41.0);
        float roomLit = on * (lobby ? 1.0 : step(1.0 - uOcc, q1));
        vec3 rl = mix(uWarm, uCool, step(0.7, q3));
        if (lobby) rl = vec3(1.0, 0.8, 0.5);
        float rbr = mix(0.6, 1.25, q2) * (lobby ? 1.5 : 1.0);
        vec3 d = vec3(dot(V, T), dot(V, B), max(-dot(V, N), 1e-3));
        vec3 dn = d / vec3(vBayW * RB, uFloorH, 11.0);
        dn.x = abs(dn.x) < 1e-5 ? 1e-5 : dn.x; dn.y = abs(dn.y) < 1e-5 ? 1e-5 : dn.y;
        vec3 p0 = vec3(fract(rx), f.y, 0.0);
        vec3 tt = vec3(((dn.x > 0.0 ? 1.0 : 0.0) - p0.x) / dn.x, ((dn.y > 0.0 ? 1.0 : 0.0) - p0.y) / dn.y, 1.0 / dn.z);
        float tm = min(min(tt.x, tt.y), tt.z);
        vec3 h = p0 + dn * tm;
        vec3 amb = vec3(0.006, 0.008, 0.016);
        vec3 L = rl * roomLit * rbr;
        vec3 room;
        if (tm == tt.y && dn.y > 0.0) {
          // ceiling with a grid of light panels
          vec2 pg = vec2(h.x * RB * 1.5, h.z * 4.0);
          vec2 pf = abs(fract(pg) - 0.5);
          float panel = smoothstep(0.36, 0.3, pf.x) * smoothstep(0.3, 0.24, pf.y);
          room = amb * 0.8 + L * (0.05 + 2.4 * panel) * (1.0 - 0.55 * h.z);
        } else if (tm == tt.y) {
          // floor: dark, a soft pool of light under the panels, desks as dark blocks
          vec2 dg = vec2(h.x * RB * 1.5, h.z * 4.0);
          float desk = step(abs(fract(dg.y) - 0.5), 0.2) * step(abs(fract(dg.x) - 0.5), 0.36);
          room = amb * 0.5 + L * (0.07 + 0.05 * (1.0 - h.z)) * (1.0 - desk * 0.75);
        } else if (tm == tt.z) {
          // back wall: core lobby with a warm gradient and the odd screen
          room = amb + L * (0.05 + 0.16 * smoothstep(0.1, 1.0, h.y));
          float scr = step(0.62, q2) * step(abs(h.x - 0.5), 0.16) * step(abs(h.y - 0.5), 0.12);
          room = mix(room, vec3(0.06, 0.22, 0.5) * roomLit * 1.4, scr);
        } else {
          room = amb + L * (0.04 + 0.12 * smoothstep(0.1, 1.0, h.y)) * (1.0 - 0.5 * h.z);
        }
        // blinds: some bays half closed, lit from behind
        float blind = step(0.78, r3) * step(1.0 - (0.25 + 0.5 * r1), f.y);
        room = mix(room, amb + L * 0.22, blind * 0.92);
        if (lobby) room += vec3(0.05, 0.12, 0.04) * roomLit * step(h.y, 0.35) * (0.6 + 0.4 * sin(h.x * 40.0 + cell.x));
        vec3 avg = amb + L * 0.26 * mix(1.0, 0.8, blind);
        room = mix(room, avg, lod);
        // ---- glass, reflections, frame
        float cosT = clamp(dot(-V, N), 0.0, 1.0);
        float F = 0.045 + 0.955 * pow(1.0 - cosT, 5.0);
        vec3 R = reflect(V, N);
        // slightly wavy architectural glass: blur the reflection, more so for the busy city below the horizon
        float below = smoothstep(0.04, -0.25, R.y);
        vec3 env = textureLod(uEnv, R, mix(2.2, 4.5, below)).rgb * uEnvI * mix(1.0, 0.55, below);
        vec3 glass = room * uTint * (1.0 - F) + env * (F * 0.8 + 0.03);
        float mull = 1.0 - smoothstep(0.03, 0.03 + fw.x * 1.5, min(f.x, 1.0 - f.x));
        float span = 1.0 - smoothstep(0.12, 0.12 + fw.y * 1.5, f.y);
        float frame = max(mull, span) * (1.0 - lod * 0.7);
        vec3 metal = vec3(0.022, 0.025, 0.032) + env * 0.10;
        vec3 col = mix(glass, metal, frame * 0.94);
        // light ring at every sky lobby + build line glow
        float ring = lobby ? (1.0 - smoothstep(0.0, 0.035 + fw.y, abs(f.y - 0.06))) : 0.0;
        col += mix(uLedA, uLedB, vUv.y) * ring * 4.0 * on;
        float bl = exp(-abs(vWP.y - uBuildY) * 0.25) * step(uBuildY, 9998.0);
        col += vec3(1.0, 0.72, 0.38) * bl * 7.0;
        // ---- structure (x-ray) view: blueprint lines only
        float lines = max(mull, span) * (1.0 - lod * 0.85);
        float rim = pow(1.0 - cosT, 3.0);
        vec3 bp = vec3(0.25, 0.8, 1.0) * (0.03 + lines * 0.7) + vec3(0.3, 0.8, 1.0) * rim * 0.35;
        col = mix(col, bp, uXray);
        float alpha = mix(1.0, 0.02 + lines * 0.35 + rim * 0.25, uXray);
        gl_FragColor = vec4(col, alpha);
        ${tail}
      }`,
  })
  return m
}

// --------------------------------------------------------------------------- LED helices
export function ledMaterial() {
  return new THREE.ShaderMaterial({
    fog: true,
    uniforms: { ...fogU, ...U, uBoost: { value: 1 } },
    vertexShader: /* glsl */`
      varying vec2 vUv; varying float vDist;
      #include <fog_pars_vertex>
      void main(){ vUv = uv; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
      vDist = -mvPosition.z;
      #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform float uTime, uLed, uBoost, uXray; uniform vec3 uLedA, uLedB;
      varying vec2 vUv; varying float vDist;
      #include <common>
      #include <fog_pars_fragment>
      void main(){
        float s = vUv.x;
        float frontPos = uLed * 1.15;
        float lit = smoothstep(frontPos, frontPos - 0.06, s);
        float pulse = pow(0.5 + 0.5 * sin((s * 16.0 - uTime * 0.9) * 6.2831), 10.0);
        vec3 c = mix(uLedA, uLedB, smoothstep(0.62, 0.98, s));
        // seen from a few metres away the strips would bloom into white walls: dim them up close
        float I = (2.6 + 7.0 * pulse) * lit * uBoost * mix(0.28, 1.0, smoothstep(20.0, 200.0, vDist));
        float spark = exp(-abs(s - frontPos) * 90.0) * step(uLed, 0.999) * step(0.001, uLed);
        vec3 col = c * I + vec3(1.0, 0.95, 0.9) * spark * 16.0;
        col = mix(col, vec3(0.3, 0.85, 1.0) * 1.4, uXray * 0.6);
        gl_FragColor = vec4(col, 1.0);
        ${tail}
      }`,
  })
}

// --------------------------------------------------------------------------- simple emissive (halo, beacons)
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
      #include <fog_pars_fragment>
      void main(){ vec3 V = normalize(cameraPosition - vWP); float fr = 1.0 - abs(dot(normalize(vN), V));
        gl_FragColor = vec4(uColor * uI * (0.8 + fr * 0.6), 1.0);
        ${tail}
      }`,
  })
}

// --------------------------------------------------------------------------- sky dome
export const skyU = {
  uZenith: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() },
  uGlow: { value: new THREE.Color() }, uGlowI: { value: 1 }, uSunDir: { value: new THREE.Vector3(-0.6, 0.0, -0.8) },
  uStars: { value: 0 },
}
export function skyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { ...skyU, uTime: U.uTime },
    vertexShader: /* glsl */`
      varying vec3 vDir;
      void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */`
      uniform vec3 uZenith, uMid, uHorizon, uGlow, uSunDir; uniform float uStars, uTime, uGlowI;
      varying vec3 vDir;
      ${hash}
      void main(){
        vec3 d = normalize(vDir); float h = d.y;
        vec3 col = mix(uHorizon, uMid, smoothstep(-0.02, 0.2, h));
        col = mix(col, uZenith, smoothstep(0.16, 0.75, h));
        col = mix(col, uHorizon * 0.35, smoothstep(0.0, -0.12, h));
        vec2 dh = normalize(d.xz + 1e-5); vec2 sh = normalize(uSunDir.xz);
        float g = max(dot(dh, sh), 0.0);
        col += uGlow * (pow(g, 5.0) * exp(-max(h, -0.02) * 7.0) * 0.9 + pow(g, 40.0) * exp(-max(h, 0.0) * 22.0) * 1.2) * uGlowI;
        // stars: soft dots on a direction grid
        vec3 sd = d * 300.0; vec3 c = floor(sd); vec3 fr = fract(sd) - 0.5;
        float r = h13(c);
        float tw = 0.65 + 0.35 * sin(uTime * (1.5 + r * 3.0) + r * 40.0);
        float star = step(0.9965, r) * smoothstep(0.42, 0.05, length(fr)) * smoothstep(0.04, 0.3, h) * tw;
        col += vec3(0.85, 0.9, 1.0) * star * uStars * 2.4;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
}

// --------------------------------------------------------------------------- city (instanced boxes)
export function cityMaterial() {
  return new THREE.ShaderMaterial({
    fog: true,
    uniforms: { ...fogU, ...U },
    vertexShader: /* glsl */`
      attribute float aRand;
      varying vec3 vLocal; varying vec3 vNl; varying float vRand; varying vec3 vWP;
      #include <fog_pars_vertex>
      void main(){
        vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0); vWP = wp.xyz;
        vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        vLocal = position * sc; vNl = normal; vRand = aRand;
        vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform float uNight, uIgnite; uniform vec3 uWarm, uCool, uLedA;
      varying vec3 vLocal; varying vec3 vNl; varying float vRand; varying vec3 vWP;
      #include <common>
      #include <fog_pars_fragment>
      ${hash}
      void main(){
        vec3 body = vec3(0.016, 0.018, 0.026);
        if (vNl.y > 0.5) {
          vec3 col = body * 0.7;
          float crown = step(0.94, vRand);
          col += mix(vec3(1.0, 0.25, 0.55), uLedA, step(0.97, vRand)) * crown * 0.6;
          gl_FragColor = vec4(col, 1.0);
          ${tail}
          return;
        }
        float hc = abs(vNl.x) > 0.5 ? vLocal.z : vLocal.x;
        vec2 rc = vec2(hc / 3.0, vLocal.y / 3.7);
        vec2 cell = floor(rc), f = fract(rc), fw = fwidth(rc);
        float lod = smoothstep(0.3, 0.9, max(fw.x, fw.y));
        float occ = mix(0.08, 0.55, h12(vec2(vRand * 91.0, 3.3))) * (0.55 + 0.45 * uNight);
        float r = h12(cell + vRand * 137.0);
        float lit = step(1.0 - occ, r);
        float win = smoothstep(0.12, 0.12 + fw.x, f.x) * smoothstep(0.88, 0.88 - fw.x, f.x) * smoothstep(0.28, 0.28 + fw.y, f.y) * smoothstep(0.84, 0.84 - fw.y, f.y);
        win = mix(win, 0.42, lod); lit = mix(lit, occ, lod);
        vec3 lc = mix(uWarm, uCool, step(0.75, h12(cell * 0.7 + vRand)));
        vec3 col = body + lc * win * lit * mix(0.35, 1.1, h12(cell + 5.0));
        // ground-level shops glow
        col += uWarm * 0.35 * smoothstep(6.0, 0.0, vLocal.y);
        gl_FragColor = vec4(col, 1.0);
        ${tail}
      }`,
  })
}

// --------------------------------------------------------------------------- ground: streets + far light carpet
export function groundMaterial() {
  return new THREE.ShaderMaterial({
    fog: true,
    uniforms: { ...fogU, ...U, uPlaza: { value: 150 } },
    vertexShader: /* glsl */`
      varying vec3 vWP;
      #include <fog_pars_vertex>
      void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vWP = wp.xyz; vec4 mvPosition = viewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform float uNight, uPlaza, uTime, uIgnite; uniform vec3 uWarm, uCool, uLedA, uLedB;
      varying vec3 vWP;
      #include <common>
      #include <fog_pars_fragment>
      ${hash}
      float lineAA(float x, float w){ float fw = fwidth(x); float d = abs(fract(x + 0.5) - 0.5); return 1.0 - smoothstep(w, w + fw * 1.2, d); }
      void main(){
        vec2 p = vWP.xz;
        float dist = length(p);
        vec3 col = vec3(0.008, 0.008, 0.012);
        float st = max(lineAA(p.x / 140.0, 0.035), lineAA(p.y / 140.0, 0.035));
        float ar = max(lineAA(p.x / 980.0, 0.006), lineAA(p.y / 980.0, 0.006));
        float fwc = fwidth(p.x / 140.0);
        st = mix(st, 0.07, smoothstep(0.15, 0.6, fwc));
        vec2 c = floor(p / 9.0);
        float r = h12(c);
        float dens = mix(0.03, 0.14, smoothstep(0.2, 0.8, h12(floor(p / 700.0))));
        float sp = step(1.0 - dens, r);
        float lodS = smoothstep(0.4, 1.2, fwidth(p.x / 9.0));
        sp = mix(sp * smoothstep(0.5, 0.2, length(fract(p / 9.0) - 0.5)), dens * 0.6, lodS);
        vec3 sc = mix(uWarm, uCool, step(0.7, h12(c + 3.1)));
        float nightK = 0.45 + 0.55 * uNight;
        col += (uWarm * st * 1.2 + vec3(1.0, 0.7, 0.4) * ar * 2.2) * nightK + sc * sp * 1.6 * nightK;
        // plaza at the foot of the tower: rings of light
        float pr = dist / uPlaza;
        float rings = (1.0 - smoothstep(0.0, 0.02 + fwidth(pr) * 2.0, abs(fract(pr * 3.0) - 0.5) - 0.47)) * step(pr, 1.0);
        col = mix(col, vec3(0.02, 0.02, 0.03), step(pr, 1.0) * 0.8);
        col += mix(uLedA, uLedB, 0.3) * rings * 1.2 * uIgnite;
        gl_FragColor = vec4(col, 1.0);
        ${tail}
      }`,
  })
}

// --------------------------------------------------------------------------- traffic
export function trafficMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { ...U, uScale: { value: 400 } },
    vertexShader: /* glsl */`
      attribute vec4 aCar; // x: lane offset start, y: speed, z: axis (0=x,1=z), w: lane coordinate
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
      varying float vCol;
      void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d);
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
    uniforms: { ...cloudU, uTime: U.uTime, uLedA: U.uLedA, uSunDir: skyU.uSunDir, uSeed: { value: seed }, uCover: { value: cover }, uDeck: { value: deckY } },
    vertexShader: /* glsl */`
      varying vec3 vWP;
      void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vWP = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: /* glsl */`
      uniform float uTime, uClouds, uSeed, uCover, uDeck; uniform vec3 uCloudLit, uCloudShade, uCloudHaze, uLedA, uSunDir;
      varying vec3 vWP;
      ${hash}
      float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(h12(i), h12(i + vec2(1, 0)), u.x), mix(h12(i + vec2(0, 1)), h12(i + vec2(1, 1)), u.x), u.y); }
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
        // billow normals from a low-frequency height field, lit by the low dawn sun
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
        col += uLedA * exp(-max(rt - 26.0, 0.0) / 60.0) * 0.9;
        col = mix(col, uCloudHaze, 1.0 - exp(-d * 0.0001));
        float base = uSeed < 0.5 ? smoothstep(0.18, 0.34, n) : smoothstep(0.56, 0.74, n) * 0.55;
        float alpha = base * smoothstep(22.0, 60.0, rt) * show * (1.0 - smoothstep(9000.0, 12500.0, d));
        gl_FragColor = vec4(col, alpha);
        #include <colorspace_fragment>
      }`,
  })
}
