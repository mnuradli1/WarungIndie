/* JAMUAN - cahaya: taplak putih di siang bolong memantul ke atas, jadi semua wajah diterangi dari bawah oleh meja */
'use strict';
const CAHAYA = {
  uPantul: { value: new V3(2.05, 1.85, 1.48) }, uTudung: { value: 0 }, uKeruh: { value: 0 },
  /* rupa tiap hidangan: warna pantulan meja (terang-terik siang vs teduh halaman), pengali kabut dan langit, warna taplak, pengali warna akhir */
  RUPA: [
    { p: [2.05, 1.85, 1.48], l: [1.0, .99, .97], t: [1.02, 1.0, .98], g: [1.01, 1.0, .99] },
    { p: [2.05, 1.85, 1.48], l: [1.0, .99, .97], t: [1.02, 1.0, .98], g: [1.01, 1.0, .99] },
    { p: [2.18, 1.58, .86], l: [1.0, .96, .86], t: [1.0, .96, .84], g: [1.03, .99, .92] },
    { p: [1.28, 1.48, .96], l: [.91, .95, .84], t: [.95, .98, .88], g: [.97, 1.0, .92] },
    { p: [1.32, 1.50, 1.74], l: [.92, .98, 1.05], t: [.95, .98, 1.04], g: [.94, 1.0, 1.05] },
    { p: [.94, .97, .96], l: [.85, .88, .90], t: [.90, .92, .94], g: [.95, .99, 1.0] },
    { p: [1.55, 1.06, .62], l: [1, 1, 1], t: [1, .97, .92], g: [1, 1, 1] },
  ],
  /* pergeseran halus matahari & awan lintas hidangan 1-6: siang lurus di awal, perlahan turun menuju amber ganjil di penutup */
  MATAHARI: [
    { sudut: 0, awan: .14, hangat: 0 },
    { sudut: 0, awan: .12, hangat: 0 },
    { sudut: .05, awan: .24, hangat: .06 },
    { sudut: .10, awan: .38, hangat: .13 },
    { sudut: .16, awan: .48, hangat: .18 },
    { sudut: .22, awan: .60, hangat: .24 },
    { sudut: .26, awan: .44, hangat: .34 },
  ],
};
const GLSL_PANTUL = `
  uniform vec3 uPantul;
  vec3 pantulMeja(vec3 n, vec3 vp){
    vec3 wP = cameraPosition + (vec4(-vp,0.)*viewMatrix).xyz;
    vec3 kM = vec3(clamp(wP.x,-.6,.6),.76,clamp(wP.z,-8.1,8.1)) - wP; float jM = length(kM)+.03;
    vec3 kV = (viewMatrix*vec4(kM/jM,0.)).xyz;
    /* pantulan taplak putih siang + bayangan kontak halus tepat di pertemuan taplak & peralatan meja */
    float diMeja = step(abs(wP.x), .68) * step(abs(wP.z), 8.2);
    float kontak = 1. - diMeja * (1. - smoothstep(.755, .86, wP.y)) * .22 * smoothstep(.52, .755, wP.y);
    return uPantul*max(0.,dot(n,kV)*.7+.3)/(1.+4.2*jM*jM)*smoothstep(.62,.80,wP.y)*kontak;
  }`;
/* sambungkan cahaya pantul ke bahan bawaan tanpa merusak sisipan yang sudah ada.
   tambah: potongan GLSL setelah semua cahaya dihitung */
function pantulkan(m, kunci, tambah = '', umum = '', uni = null) {
  const lama = m.onBeforeCompile, k0 = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey() : '';
  m.onBeforeCompile = function (s, r) {
    lama.call(m, s, r); s.uniforms.uPantul = CAHAYA.uPantul; if (uni) Object.assign(s.uniforms, uni);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL_PANTUL + umum)
      .replace('#include <lights_fragment_end>', 'irradiance += pantulMeja(normal, vViewPosition);\n#include <lights_fragment_end>\n' + tambah);
  };
  m.customProgramCacheKey = () => k0 + '|pantul|' + kunci; return m;
}
/* cahaya yang merembes di dalam kulit + Fresnel tepi siang: hangat pada yang hidup, kelabu seperti lilin pada yang mati */
const GLSL_KULIT = (w, k = '1.') => `
  { float nl = dot(normal, directionalLights[0].direction); vec3 wr = mix(vec3(.48,.21,.11), vec3(.13,.15,.16), ${w});
    reflectedLight.directDiffuse += (max(vec3(0.),(nl+wr)/(1.+wr)) - max(0.,nl))*directionalLights[0].color*BRDF_Lambert(diffuseColor.rgb)*.82*${k};
    float fr = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.1);
    reflectedLight.indirectDiffuse += mix(vec3(.22,.14,.08), vec3(.08,.10,.11), ${w}) * fr * .42 * ${k};
    reflectedLight.directSpecular *= mix(1.65,.24,${w}); }`;
