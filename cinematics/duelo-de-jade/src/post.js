// Pipeline de imagen: acumulación temporal (desenfoque de movimiento + antialiasing), bloom,
// destello anamórfico, rayos crepusculares y etalonaje cinematográfico final.
import * as THREE from 'three'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'

const FSQ_VERT = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`

class FullScreen {
  constructor(material) {
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material)
    this.mesh.frustumCulled = false
    this.scene = new THREE.Scene(); this.scene.add(this.mesh)
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  }
  render(renderer, target) { renderer.setRenderTarget(target); renderer.render(this.scene, this.cam) }
}

export class Post {
  constructor(renderer, W, H) {
    this.r = renderer; this.W = W; this.H = H
    const opt = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }
    this.rtScene = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: true, samples: 0 })
    this.rtAccum = new THREE.WebGLRenderTarget(W, H, opt)
    const qw = Math.round(W / 4), qh = Math.round(H / 4)
    this.rtQ1 = new THREE.WebGLRenderTarget(qw, qh, opt)
    this.rtQ2 = new THREE.WebGLRenderTarget(qw, qh, opt)
    this.rtRays = new THREE.WebGLRenderTarget(Math.round(W / 3), Math.round(H / 3), opt)
    this.rtRays2 = new THREE.WebGLRenderTarget(Math.round(W / 3), Math.round(H / 3), opt)

    this.accum = new FullScreen(new THREE.ShaderMaterial({
      uniforms: { tSrc: { value: null }, uW: { value: 1 } },
      vertexShader: FSQ_VERT,
      fragmentShader: `uniform sampler2D tSrc; uniform float uW; varying vec2 vUv; void main(){ gl_FragColor = vec4(min(texture2D(tSrc, vUv).rgb, vec3(60.0)) * uW, 1.0); }`,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, depthTest: false, depthWrite: false,
    }))
    this.bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.6, 0.55, 1.6)
    // destello anamórfico: umbral + desenfoque horizontal muy largo
    this.bright = new FullScreen(new THREE.ShaderMaterial({
      uniforms: { tSrc: { value: null }, uThr: { value: 2.5 } }, vertexShader: FSQ_VERT,
      fragmentShader: `uniform sampler2D tSrc; uniform float uThr; varying vec2 vUv; void main(){ vec3 c = texture2D(tSrc, vUv).rgb; float l = dot(c, vec3(0.3,0.59,0.11)); gl_FragColor = vec4(c * max(l - uThr, 0.0) / max(l, 1e-3), 1.0); }`,
      depthTest: false, depthWrite: false,
    }))
    this.hblur = new FullScreen(new THREE.ShaderMaterial({
      uniforms: { tSrc: { value: null }, uStep: { value: 1 }, uTexel: { value: new THREE.Vector2(1 / qw, 1 / qh) } }, vertexShader: FSQ_VERT,
      fragmentShader: `uniform sampler2D tSrc; uniform float uStep; uniform vec2 uTexel; varying vec2 vUv;
        void main(){ vec3 s = vec3(0.0); float wsum = 0.0;
          for (int i = -7; i <= 7; i++) { float w = exp(-float(i*i) / 18.0); s += texture2D(tSrc, vUv + vec2(float(i) * uStep * uTexel.x, 0.0)).rgb * w; wsum += w; }
          gl_FragColor = vec4(s / wsum, 1.0); }`,
      depthTest: false, depthWrite: false,
    }))
    // rayos crepusculares: desenfoque radial desde la posición del sol en pantalla
    this.rays = new FullScreen(new THREE.ShaderMaterial({
      uniforms: { tSrc: { value: null }, uCenter: { value: new THREE.Vector2(0.5, 0.5) }, uDecay: { value: 0.965 }, uThr: { value: 1.2 }, uFirst: { value: 1 } }, vertexShader: FSQ_VERT,
      fragmentShader: `uniform sampler2D tSrc; uniform vec2 uCenter; uniform float uDecay; uniform float uThr; uniform float uFirst; varying vec2 vUv;
        float h12(vec2 q){ vec3 p3 = fract(vec3(q.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
        void main(){ vec2 d = (vUv - uCenter) / 48.0; vec2 p = vUv - d * h12(gl_FragCoord.xy + uFirst * 7.0); vec3 s = vec3(0.0); float w = 1.0;
          for (int i = 0; i < 48; i++) { vec3 c = texture2D(tSrc, p).rgb; if (uFirst > 0.5) { float l = dot(c, vec3(0.3,0.59,0.11)); c *= smoothstep(uThr, uThr * 2.5, l); c = min(c, vec3(3.0)); } s += c * w; w *= uDecay; p -= d; }
          gl_FragColor = vec4(s / 48.0, 1.0); }`,
      depthTest: false, depthWrite: false,
    }))
    // etalonaje final
    this.grade = new FullScreen(new THREE.ShaderMaterial({
      uniforms: {
        tSrc: { value: null }, tStreak: { value: null }, tRays: { value: null }, tTitle: { value: null },
        uExposure: { value: 1 }, uStreak: { value: 0.35 }, uRays: { value: 0 }, uFade: { value: 1 }, uWhite: { value: 0 },
        uGrain: { value: 0.05 }, uSeed: { value: 0 }, uVignette: { value: 0.32 }, uAberr: { value: 0.0016 },
        uTitle: { value: 0 }, uTitleWipe: { value: 0 }, uLift: { value: new THREE.Vector3(0.0, 0.006, 0.01) },
        uGain: { value: new THREE.Vector3(1.0, 1.0, 1.0) }, uSat: { value: 1.08 }, uRes: { value: new THREE.Vector2(W, H) },
      },
      vertexShader: FSQ_VERT,
      fragmentShader: /* glsl */`
        uniform sampler2D tSrc; uniform sampler2D tStreak; uniform sampler2D tRays; uniform sampler2D tTitle;
        uniform float uExposure, uStreak, uRays, uFade, uWhite, uGrain, uSeed, uVignette, uAberr, uTitle, uTitleWipe, uSat;
        uniform vec3 uLift, uGain; uniform vec2 uRes; varying vec2 vUv;
        vec3 aces(vec3 x){ const float a=2.51, b=0.03, c=2.43, d=0.59, e=0.14; return clamp((x*(a*x+b))/(x*(c*x+d)+e), 0.0, 1.0); }
        float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
        vec3 toSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }
        void main(){
          vec2 uv = vUv; vec2 cc = uv - 0.5;
          float r2 = dot(cc * vec2(uRes.x/uRes.y, 1.0), cc * vec2(uRes.x/uRes.y, 1.0));
          // aberración cromática radial
          vec2 off = cc * uAberr * (1.0 + r2 * 4.0);
          vec3 col;
          col.r = texture2D(tSrc, uv - off).r; col.g = texture2D(tSrc, uv).g; col.b = texture2D(tSrc, uv + off).b;
          col += texture2D(tStreak, uv).rgb * vec3(0.55, 0.75, 1.25) * uStreak;
          col += texture2D(tRays, uv).rgb * vec3(1.0, 0.82, 0.6) * uRays;
          col *= uExposure;
          col = aces(col);
          col = mix(col, col * col * (3.0 - 2.0 * col), 0.3); // curva en S: negros más densos
          // grade: sombras hacia verde azulado, luces cálidas
          float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
          col = mix(vec3(l), col, uSat);
          col = col * uGain + uLift * (1.0 - col);
          col = mix(col, col * vec3(0.92, 1.02, 1.04), (1.0 - smoothstep(0.0, 0.45, l)) * 0.6);
          col = mix(col, col * vec3(1.06, 1.0, 0.9), smoothstep(0.45, 1.0, l) * 0.5);
          // viñeta
          col *= 1.0 - uVignette * smoothstep(0.15, 0.85, r2);
          // título
          vec4 tt = texture2D(tTitle, vec2(uv.x, 1.0 - uv.y));
          float wipe = smoothstep(uTitleWipe - 0.08, uTitleWipe, uv.x + (h12(floor(uv * vec2(90.0, 40.0))) - 0.5) * 0.04);
          float ta = tt.a * uTitle * (1.0 - wipe);
          col = mix(col, pow(tt.rgb, vec3(2.2)), ta);
          col = toSRGB(clamp(col, 0.0, 1.0));
          // fundidos
          col = mix(col, vec3(1.0), uWhite);
          col *= uFade;
          // grano de película (luminancia, más visible en medios tonos)
          float g = h12(uv * uRes + uSeed * 17.31) + h12(uv * uRes * 0.5 + uSeed * 3.7) - 1.0;
          col += g * uGrain * (0.35 + 0.65 * (1.0 - abs(l - 0.5) * 2.0));
          gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
        }`,
      depthTest: false, depthWrite: false,
    }))
    this.blank = new THREE.DataTexture(new Uint8Array(4), 1, 1); this.blank.needsUpdate = true
    this.grade.mesh.material.uniforms.tTitle.value = this.blank
    this.black = new THREE.WebGLRenderTarget(1, 1, opt)
  }

  beginFrame() { this.r.setRenderTarget(this.rtAccum); this.r.setClearColor(0x000000, 1); this.r.clear(true, false, false) }

  // renderiza una sub-muestra de la escena y la suma al acumulador con peso w
  addSample(scene, camera, w) {
    this.r.setRenderTarget(this.rtScene)
    this.r.setClearColor(0x000000, 1)
    this.r.clear(true, true, false)
    this.r.render(scene, camera)
    this.accum.mesh.material.uniforms.tSrc.value = this.rtScene.texture
    this.accum.mesh.material.uniforms.uW.value = w
    this.accum.render(this.r, this.rtAccum)
  }

  // composición final a pantalla. p: parámetros del plano (bloom, streak, rays, sun en pantalla, fundidos…)
  finish(p) {
    const r = this.r
    // bloom (se suma en rtAccum)
    this.bloom.strength = p.bloom ?? 0.6
    this.bloom.radius = p.bloomRadius ?? 0.55
    this.bloom.threshold = p.bloomThreshold ?? 1.6
    if (this.bloom.strength > 0) this.bloom.render(r, null, this.rtAccum, 0, false)
    // destello anamórfico
    const B = this.bright.mesh.material.uniforms
    B.tSrc.value = this.rtAccum.texture; B.uThr.value = p.streakThreshold ?? 2.5
    this.bright.render(r, this.rtQ1)
    const Hb = this.hblur.mesh.material.uniforms
    let src = this.rtQ1, dst = this.rtQ2
    for (const step of [1, 3, 9, 20]) { Hb.tSrc.value = src.texture; Hb.uStep.value = step; this.hblur.render(r, dst); [src, dst] = [dst, src] }
    const streakTex = src.texture
    // rayos crepusculares
    let raysTex = this.black.texture
    if ((p.rays ?? 0) > 0 && p.sunScreen) {
      const R = this.rays.mesh.material.uniforms
      R.uCenter.value.copy(p.sunScreen)
      R.tSrc.value = this.rtAccum.texture; R.uFirst.value = 1; R.uThr.value = p.raysThreshold ?? 2.2; R.uDecay.value = 0.97
      this.rays.render(r, this.rtRays)
      R.tSrc.value = this.rtRays.texture; R.uFirst.value = 0; R.uDecay.value = 0.985
      this.rays.render(r, this.rtRays2)
      raysTex = this.rtRays2.texture
    }
    const G = this.grade.mesh.material.uniforms
    G.tSrc.value = this.rtAccum.texture; G.tStreak.value = streakTex; G.tRays.value = raysTex
    G.uExposure.value = p.exposure ?? 1; G.uStreak.value = p.streak ?? 0.35; G.uRays.value = p.rays ?? 0
    G.uFade.value = p.fade ?? 1; G.uWhite.value = p.white ?? 0; G.uGrain.value = p.grain ?? 0.045; G.uSeed.value = p.seed ?? 0
    G.uVignette.value = p.vignette ?? 0.32; G.uAberr.value = p.aberr ?? 0.0016; G.uSat.value = p.sat ?? 1.08
    G.uTitle.value = p.title ?? 0; G.uTitleWipe.value = p.titleWipe ?? 0
    if (p.titleTex) G.tTitle.value = p.titleTex
    this.grade.render(r, null)
  }
}
