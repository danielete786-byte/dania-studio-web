// Atmósfera compartida: niebla de altura con dispersión solar (misma función para cielo y materiales).
import * as THREE from 'three'

export const U = {
  uSunDir: { value: new THREE.Vector3(0.5, 0.18, -0.85).normalize() },
  uSunColor: { value: new THREE.Color(5.0, 3.2, 1.6) },
  uZenith: { value: new THREE.Color(0.05, 0.07, 0.1) },
  uHorizon: { value: new THREE.Color(0.9, 0.55, 0.3) },
  uGround: { value: new THREE.Color(0.12, 0.11, 0.12) },
  uFogAmb: { value: new THREE.Color(0.11, 0.11, 0.125) },
  uFogSun: { value: new THREE.Color(0.42, 0.205, 0.08) },
  uFogDensity: { value: 0.0022 },
  uFogBase: { value: 0 },
  uFogFalloff: { value: 0.012 },
  uFlash: { value: 0 },
  uFlashDir: { value: new THREE.Vector3(0, 1, 0) },
  uFlashColor: { value: new THREE.Color(0.75, 0.82, 1.0) },
  uCamWorld: { value: new THREE.Matrix4() },
  uTime: { value: 0 },
}

export const ATMOS_GLSL = /* glsl */`
uniform vec3 uSunDir; uniform vec3 uSunColor; uniform vec3 uFogAmb; uniform vec3 uFogSun;
uniform float uFogDensity; uniform float uFogBase; uniform float uFogFalloff;
uniform float uFlash; uniform vec3 uFlashDir; uniform vec3 uFlashColor;
vec3 inscatter(vec3 dir) {
  float sd = max(dot(dir, uSunDir), 0.0);
  vec3 c = mix(uFogAmb, uFogSun, pow(sd, 7.0));
  c += uSunColor * 0.035 * pow(sd, 40.0);
  c += uFlashColor * uFlash * (0.06 + 0.9 * pow(max(dot(dir, uFlashDir), 0.0), 4.0));
  return c;
}
float fogAmount(vec3 wpos, vec3 cam) {
  vec3 ray = wpos - cam;
  float dist = length(ray);
  float k = uFogFalloff;
  float dens0 = uFogDensity * exp(-k * (cam.y - uFogBase));
  float dy = ray.y;
  float fac = abs(dy * k) > 1e-3 ? (1.0 - exp(-k * dy)) / (k * dy) : 1.0;
  return 1.0 - exp(-dens0 * dist * fac);
}
`

// Parchea un material estándar de three para usar la niebla atmosférica (y extras opcionales).
export function patchFog(mat, extra = {}) {
  const prev = mat.onBeforeCompile
  mat.onBeforeCompile = (sh, r) => {
    for (const k of ['uSunDir', 'uSunColor', 'uFogAmb', 'uFogSun', 'uFogDensity', 'uFogBase', 'uFogFalloff', 'uFlash', 'uFlashDir', 'uFlashColor', 'uCamWorld']) sh.uniforms[k] = U[k]
    sh.vertexShader = sh.vertexShader
      .replace('#include <fog_pars_vertex>', '#ifdef USE_FOG\nvarying vec3 vFogW; uniform mat4 uCamWorld;\n#endif')
      .replace('#include <fog_vertex>', '#ifdef USE_FOG\nvFogW = (uCamWorld * mvPosition).xyz;\n#endif')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <fog_pars_fragment>', '#ifdef USE_FOG\nvarying vec3 vFogW;\n' + ATMOS_GLSL + '\n#endif')
      .replace('#include <fog_fragment>', extra.additive
        ? '#ifdef USE_FOG\n gl_FragColor.rgb *= 1.0 - fogAmount(vFogW, cameraPosition);\n#endif'
        : '#ifdef USE_FOG\n { float ff = fogAmount(vFogW, cameraPosition); gl_FragColor.rgb = mix(gl_FragColor.rgb, inscatter(normalize(vFogW - cameraPosition)), ff); }\n#endif')
    if (prev) prev(sh, r)
    if (extra.hook) extra.hook(sh)
  }
  mat.customProgramCacheKey = () => 'atmos' + (extra.key || '') + (extra.additive ? 'A' : '')
  return mat
}

// Para ShaderMaterials propios: añade los uniforms compartidos
export function atmosUniforms(own = {}) {
  return Object.assign({}, own, {
    uSunDir: U.uSunDir, uSunColor: U.uSunColor, uFogAmb: U.uFogAmb, uFogSun: U.uFogSun, uFogDensity: U.uFogDensity,
    uFogBase: U.uFogBase, uFogFalloff: U.uFogFalloff, uFlash: U.uFlash, uFlashDir: U.uFlashDir, uFlashColor: U.uFlashColor, uTime: U.uTime,
  })
}
