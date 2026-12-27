// GLSL shared by everything in the 3D view, and the shader for figures and other sculpted models.

/** Values that stay the same during a frame. Filled by frame.js, same order. */
export const FRAME = `
layout(std140) uniform Frame {
  mat4 uVP;        // world -> screen
  mat4 uSVP;       // world -> shadow map
  vec4 uEye;       // camera position, time in seconds
  vec4 uSun;       // direction to the sun or moon, strength of its shadows
  vec4 uSunCol;    // its light, night 0..1
  vec4 uSky;       // light from above, 1 = fog of war is drawn
  vec4 uEarth;     // light from below, shadow map texel
  vec4 uLightRect; // corner of the light map, 1 / its size
  vec4 uMisc;      // 1 / world size, water level, detail 0..1, pixels per unit
};
#define uTime uEye.w
#define uNight uSunCol.w
`;

export const NOISE = `
float hash1(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float hash3(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float hashi(ivec2 p) { uvec2 q = uvec2(p) * uvec2(1597334673U, 3812015801U); uint n = (q.x ^ q.y) * 1597334673U; n ^= n >> 15; return float(n >> 8) / 16777215.0; }
float vnoise(vec2 p) {
  ivec2 i = ivec2(floor(p));
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hashi(i), hashi(i + ivec2(1, 0)), f.x), mix(hashi(i + ivec2(0, 1)), hashi(i + ivec2(1, 1)), f.x), f.y);
}
float vnoise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float fbm(vec2 p) { return vnoise(p) * 0.5 + vnoise(p * 2.03 + 17.1) * 0.27 + vnoise(p * 4.11 + 5.3) * 0.15 + vnoise(p * 8.2 + 9.7) * 0.08; }
`;

/** Sun with shadows, sky, light from spells and torches, reflections, fog of war. */
export const LIGHT = `
uniform sampler2DShadow uShadow;
uniform sampler2D uFog;
uniform sampler2D uLight;

float shadowAt(vec3 P, vec3 N) {
  #ifdef NO_SHADOW
  return 1.0;
  #else
  vec4 q = uSVP * vec4(P + N * 2.2, 1.0);
  vec3 s = q.xyz * 0.5 + 0.5;
  if (s.x <= 0.0 || s.y <= 0.0 || s.x >= 1.0 || s.y >= 1.0 || s.z >= 1.0) return 1.0;
  float t = uEarth.w;
  float v = 0.0;
  #ifdef SOFT_SHADOW
  v += texture(uShadow, vec3(s.xy + vec2(-1.4, -0.5) * t, s.z)) + texture(uShadow, vec3(s.xy + vec2(0.5, -1.4) * t, s.z));
  v += texture(uShadow, vec3(s.xy + vec2(1.4, 0.5) * t, s.z)) + texture(uShadow, vec3(s.xy + vec2(-0.5, 1.4) * t, s.z));
  v = (v + texture(uShadow, s)) * 0.2;
  #else
  v = texture(uShadow, s);
  #endif
  vec2 e = smoothstep(vec2(0.0), vec2(0.04), s.xy) * smoothstep(vec2(0.0), vec2(0.04), 1.0 - s.xy);
  return mix(1.0, v, uSun.w * e.x * e.y);
  #endif
}

/** Light of spells and torches: a map seen from above; its slope tells where the light comes from. */
vec3 localLight(vec3 P, vec3 N) {
  vec2 uv = (P.xz - uLightRect.xy) * uLightRect.zw;
  vec3 c = texture(uLight, uv).rgb;
  vec2 d = uLightRect.zw * 26.0;
  const vec3 w = vec3(0.4, 0.4, 0.2);
  float l = dot(c, w);
  vec2 g = vec2(dot(texture(uLight, uv + vec2(d.x, 0.0)).rgb, w) - dot(texture(uLight, uv - vec2(d.x, 0.0)).rgb, w),
                dot(texture(uLight, uv + vec2(0.0, d.y)).rgb, w) - dot(texture(uLight, uv - vec2(0.0, d.y)).rgb, w));
  vec3 L = normalize(vec3(g.x, 0.35 * l + 0.02, g.y));
  return c * (0.45 + 0.75 * max(dot(N, L), 0.0));
}

vec3 light(vec3 base, vec3 N, vec3 P, float rough, float metal, float ao, float shadow) {
  vec3 V = normalize(uEye.xyz - P);
  vec3 L = uSun.xyz;
  float nl = dot(N, L);
  float wrap = clamp((nl + 0.22) / 1.22, 0.0, 1.0);
  vec3 amb = mix(uEarth.rgb, uSky.rgb, N.y * 0.5 + 0.5) * ao;
  vec3 local = localLight(P, N);
  vec3 diffuse = base * (1.0 - metal * 0.85) * (uSunCol.rgb * wrap * wrap * (0.35 + 0.65 * ao) * shadow + amb + local);
  vec3 H = normalize(L + V);
  float nh = max(dot(N, H), 0.0);
  float vh = max(dot(V, H), 0.0);
  float nv = max(dot(N, V), 0.0);
  float a2 = pow(max(rough, 0.12), 4.0);
  float d = nh * nh * (a2 - 1.0) + 1.0;
  vec3 F0 = mix(vec3(0.04), base, metal);
  vec3 F = F0 + (1.0 - F0) * pow(1.0 - vh, 5.0);
  vec3 spec = F * a2 / (12.6 * d * d * max(vh * vh, 0.1) * (rough + 0.5)) * uSunCol.rgb * max(nl, 0.0) * shadow;
  vec3 R = reflect(-V, N);
  vec3 env = mix(uEarth.rgb * 0.7, uSky.rgb * 1.9, smoothstep(-0.35, 0.75, R.y)) + local * 0.6;
  vec3 Fe = F0 + (max(vec3(1.0 - rough), F0) - F0) * pow(1.0 - nv, 5.0);
  return diffuse + spec + env * Fe * (0.25 + 0.75 * ao) * mix(0.6, 1.25, metal);
}

/** How much of a place the team cannot see, with soft edges. */
float hiddenAt(vec2 p) {
  vec2 uv = p * uMisc.x * 100.0 - 0.5;
  vec2 i = floor(uv), f = fract(uv);
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f), w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f);
  vec2 g = w1 + w2;
  vec2 t0 = (i - 0.5) / 100.0, t1 = (i + 0.5 + w2 / g) / 100.0, t2 = (i + 2.5) / 100.0;
  float r = texture(uFog, vec2(t1.x, t0.y)).r * g.x * w0.y + texture(uFog, vec2(t0.x, t1.y)).r * w0.x * g.y + texture(uFog, t1).r * g.x * g.y
    + texture(uFog, vec2(t2.x, t1.y)).r * w3.x * g.y + texture(uFog, vec2(t1.x, t2.y)).r * g.x * w3.y;
  return clamp(r, 0.0, 1.0) * uSky.w;
}
vec3 shroud(vec3 c, vec2 p) {
  float h = hiddenAt(p);
  float l = dot(c, vec3(0.3, 0.55, 0.15));
  vec3 dark = mix(vec3(l), c, 0.45) * mix(vec3(0.30, 0.36, 0.48), vec3(0.34, 0.38, 0.52), uNight);
  return mix(c, dark, smoothstep(0.0, 1.0, h));
}
`;

// --- figures, buildings and everything else that was sculpted -------------------------------------------------

/** defines: STATIC = placed by a matrix instead of bones; DEPTH = only the shadow is wanted */
export const MODEL_VS = `
${FRAME}
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNrm;
layout(location = 2) in vec4 aCol;
layout(location = 3) in vec4 aProp;
layout(location = 4) in uvec4 aBone;
layout(location = 5) in vec4 aWeight;
uniform float uSize;
#ifdef STATIC
layout(location = 8) in vec4 iM0;
layout(location = 9) in vec4 iM1;
layout(location = 10) in vec4 iM2;
#else
layout(location = 8) in vec4 iA;     // row in the bone texture, white flash, opacity, random number
layout(location = 9) in vec4 iTint;  // colour, amount
layout(location = 10) in vec4 iRim;  // colour, strength
uniform highp sampler2D uBones;
#endif
layout(location = 11) in vec4 iTeam; // team colour, glow

#ifndef DEPTH
out vec3 vP;
out vec3 vN;
out vec3 vO;
out vec4 vCol;
flat out vec4 vTeam;
out vec3 vSurf;
flat out int vPat;
#ifndef STATIC
flat out vec4 vA;
flat out vec4 vTint;
flat out vec4 vRim;
#endif
#endif

void main() {
  vec4 p = vec4(aPos * uSize, 1.0);
  #ifdef STATIC
  mat3x4 m = mat3x4(iM0, iM1, iM2);
  #else
  int row = int(iA.x);
  mat3x4 m = mat3x4(0.0);
  float total = 0.0;
  for (int i = 0; i < 4; i++) {
    if (aWeight[i] <= 0.0) continue;
    int o = int(aBone[i]) * 3;
    m += mat3x4(texelFetch(uBones, ivec2(o, row), 0), texelFetch(uBones, ivec2(o + 1, row), 0), texelFetch(uBones, ivec2(o + 2, row), 0)) * aWeight[i];
    total += aWeight[i];
  }
  m /= total; // bytes rarely add up to exactly 1, and far from the origin the difference tears figures apart
  #endif
  vec3 P = p * m;
  #ifdef DEPTH
  gl_Position = uSVP * vec4(P, 1.0);
  #else
  vP = P;
  vN = vec4(aNrm, 0.0) * m;
  vO = p.xyz;
  vCol = vec4(pow(aCol.rgb, vec3(2.2)), aCol.a);
  vTeam = iTeam;
  vSurf = aProp.xyz;
  vPat = int(aProp.w * 255.0 + 0.5);
  #ifndef STATIC
  vA = iA;
  vTint = iTint;
  vRim = iRim;
  #endif
  gl_Position = uVP * vec4(P, 1.0);
  #endif
}`;

export const DEPTH_FS = 'void main() {}';

export const MODEL_FS = `
${FRAME}${NOISE}${LIGHT}
in vec3 vP;
in vec3 vN;
in vec3 vO;
in vec4 vCol;
flat in vec4 vTeam;
in vec3 vSurf;
flat in int vPat;
#ifndef STATIC
flat in vec4 vA;
flat in vec4 vTint;
flat in vec4 vRim;
#endif
out vec4 oCol;

// What the materials look like. The numbers are those of PATTERNS in tools/sculpt/model.js:
// 0 plain, 1 cloth, 2 metal, 3 fur, 4 scales, 5 wood, 6 stone, 7 skin, 8 feathers, 9 crystal, 10 glowing cracks, 11 leather, 12 team, 13 bone, 14 spirit, 15 leaves
/** How fine two noises are: sideways and upwards, for each. */
const vec4 STRETCH[16] = vec4[16](
  vec4(0.1), vec4(0.22, 0.05, 0.22, 0.05), vec4(0.9, 0.12, 0.12, 0.12), vec4(0.95, 0.24, 2.1, 0.5), vec4(0.1), vec4(0.8, 0.07, 2.4, 0.12), vec4(0.16, 0.16, 0.62, 0.62), vec4(0.3, 0.3, 0.9, 0.9),
  vec4(0.7, 0.18, 0.7, 0.18), vec4(0.22), vec4(0.17, 0.17, 0.41, 0.41), vec4(0.45, 0.45, 1.7, 1.7), vec4(0.22, 0.06, 0.22, 0.06), vec4(0.5, 0.14, 0.5, 0.14), vec4(0.12), vec4(0.3, 0.3, 0.9, 0.9));
/** What they do: darkest, how much brighter; height and depth of the bumps. */
const vec4 EFFECT[16] = vec4[16](
  vec4(1.0, 0.0, 0.0, 0.0), vec4(0.86, 0.28, 2.2, 0.55), vec4(0.84, 0.32, 1.0, 0.3), vec4(0.62, 0.76, 2.0, 0.6), vec4(1.18, -0.75, -1.6, 0.9), vec4(0.6, 0.8, 1.6, 0.7), vec4(0.66, 0.68, 4.0, 0.7), vec4(0.88, 0.24, 1.0, 0.35),
  vec4(0.7, 0.42, 1.6, 0.5), vec4(0.55, 0.7, 0.0, 0.0), vec4(1.0, 0.0, 5.0, 0.7), vec4(0.72, 0.56, 1.2, 0.45), vec4(1.0, 0.0, 0.0, 0.0), vec4(0.74, 0.42, 1.0, 0.5), vec4(1.0, 0.0, 0.0, 0.0), vec4(0.78, 0.44, 1.4, 0.3));
/** Light on the edges: how narrow, from the sky, from the sun; then the share of the second noise. */
const vec4 SHEEN[16] = vec4[16](
  vec4(1.0, 0.0, 0.0, 0.0), vec4(3.0, 0.5, 0.15, 0.0), vec4(1.0, 0.0, 0.0, 0.4), vec4(2.5, 0.9, 0.225, 0.35), vec4(1.0, 0.0, 0.0, 0.0), vec4(1.0, 0.0, 0.0, 0.4), vec4(1.0, 0.0, 0.0, 0.38), vec4(2.0, 0.28, 0.168, 0.4),
  vec4(3.0, 0.8, 0.0, 0.0), vec4(1.0, 0.0, 0.0, 0.0), vec4(1.0, 0.0, 0.0, 0.0), vec4(1.0, 0.0, 0.0, 0.4), vec4(1.0, 0.0, 0.0, 0.0), vec4(2.0, 0.0, 0.12, 0.0), vec4(1.0, 0.0, 0.0, 0.0), vec4(1.0, 0.0, 0.0, 0.4));

/** Distance to the middle of the nearest scale, squared. */
float scales(vec3 g) {
  vec3 c = floor(g), f = fract(g) - 0.5;
  float d = 1.0;
  for (int i = 0; i < 8; i++) {
    vec3 o = vec3(i & 1, (i >> 1) & 1, (i >> 2) & 1) - step(f, vec3(0.0));
    vec3 r = o + (vec3(hash3(c + o), hash3(c + o + 7.7), hash3(c + o + 3.3)) - 0.5) * 0.5 - f;
    d = min(d, dot(r, r));
  }
  return d;
}

/** Tilt the normal along the slope of a height value. */
vec3 bump(vec3 N, float h, float k) {
  vec3 dx = dFdx(vP), dy = dFdy(vP);
  vec3 r1 = cross(dy, N), r2 = cross(N, dx);
  float det = dot(dx, r1);
  vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
  return normalize(max(abs(det), 1e-6) * N - k * g);
}

#ifdef SEE
uniform vec4 uSee[12]; // places that trees must not hide: position, radius
uniform int uSeeN;
#endif

void main() {
  float alpha = 1.0;
  #ifndef STATIC
  alpha = vA.z;
  #endif
  #ifdef SEE
  for (int i = 0; i < uSeeN; i++) {
    vec3 d = uSee[i].xyz - uEye.xyz, q = vP - uEye.xyz;
    float t = dot(q, d) / dot(d, d);
    if (t > 0.99 || t < 0.2) continue;
    alpha = min(alpha, 0.16 + 0.84 * smoothstep(uSee[i].w * 0.55, uSee[i].w * 1.25, length(q - d * t)));
  }
  #endif
  if (alpha < 0.98) {
    // see-through without sorting: leave out pixels in a regular pattern
    ivec2 q = ivec2(gl_FragCoord.xy) & 3;
    int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
    if (alpha < (float(m[q.y * 4 + q.x]) + 0.5) / 16.0) discard;
  }
  vec3 N = normalize(vN);
  vec3 V = normalize(uEye.xyz - vP);
  vec3 base = vCol.rgb;
  float ao = vCol.a, rough = vSurf.x, metal = vSurf.y;
  vec3 glow = base * vSurf.z * vSurf.z * 7.0 * vTeam.w;
  float px = length(fwidth(vO));                 // how much of the model one pixel covers
  float fine = clamp(1.6 - px * 1.1, 0.0, 1.0);  // tiny details fade before they flicker
  float nv = max(dot(N, V), 0.0);
  vec3 extra = vec3(0.0);

  #ifdef TINT
  base *= vTeam.rgb;
  glow *= 0.55 + 0.75 * uNight;
  #endif
  // two noises make every material; the tables above say how
  vec4 S = STRETCH[vPat], E = EFFECT[vPat], Z = SHEEN[vPat];
  vec3 at = vO * S.xyx;
  if (vPat == 9) at += N * 0.6;
  else if (vPat == 14) at += vec3(0.0, -uTime * 0.9, uTime * 0.2);
  float n1 = vnoise(at), n2 = vnoise(vO * S.zwz + 4.0);
  float f = mix(n1, n2, Z.w);
  if (vPat == 4) f = scales(vO * 0.34);
  else if (vPat == 10) f = abs(n1 - 0.5) + abs(n2 - 0.5) * 0.5;
  base *= E.x + E.y * f;
  float high = f * E.z, deep = E.w, back = 1.0 - nv;
  vec3 sheen = base * pow(back, Z.x) * (uSky.rgb * Z.y + uSunCol.rgb * Z.z);
  if (vPat == 1) high += sin(vO.x * 5.0 + vO.z * 3.0) * sin(vO.y * 5.0) * 0.08 * fine; // threads
  else if (vPat == 2) { rough = clamp(rough + (f - 0.5) * 0.3, 0.1, 1.0); high = n2 * 1.4 + n1 * 0.12 * fine; }
  else if (vPat == 3) deep *= 0.3 + 0.7 * fine;
  else if (vPat == 4) deep *= fine;
  else if (vPat == 7) sheen *= vec3(1.0, 0.45, 0.3);
  else if (vPat == 8) { float barb = 0.5 + 0.5 * sin(vO.y * 1.3 + f * 6.0); base *= 1.0 + 0.2 * barb * fine; high += barb * 0.2; }
  else if (vPat == 9) { extra += vCol.rgb * (0.35 + 2.4 * pow(back, 2.2) + 0.7 * f * f) * vTeam.w; rough = 0.12; }
  else if (vPat == 10) { float c = smoothstep(0.15, 0.0, f); extra += mix(vec3(1.6, 0.22, 0.03), vec3(3.2, 1.5, 0.35), c) * c * (0.75 + 0.25 * sin(uTime * 2.0 + vO.y * 0.1)) * 1.7 * vTeam.w; }
  else if (vPat == 12) { base = vTeam.rgb * (0.5 + 0.35 * f) * (0.45 + 0.55 * vCol.a); sheen = base * pow(back, 3.0) * 0.6; }
  else if (vPat == 14) extra += vCol.rgb * (0.35 + 1.8 * f * f + 1.8 * back * back) * vTeam.w;
  else if (vPat == 15) sheen = base * uSunCol.rgb * 0.22 * max(dot(-N, uSun.xyz), 0.0); // the sun shines through leaves
  extra += sheen;
  N = bump(N, high, deep);

  float sh = shadowAt(vP, N);
  vec3 c = light(base, N, vP, rough, metal, ao, sh) + extra * (0.4 + 0.6 * ao) + glow;
  #ifdef STATIC
  c = shroud(c, vP.xz);
  #else
  // a bright edge from behind separates figures from the ground
  float rim = pow(1.0 - nv, 2.6) * smoothstep(-0.2, 0.7, N.y + 0.25);
  c += (uSky.rgb * 0.95 + uSunCol.rgb * 0.22) * mix(vec3(0.45), base, 0.4) * rim * ao;
  c = mix(c, vTint.rgb * (0.25 + dot(c, vec3(0.4))), vTint.a);
  c += vRim.rgb * vRim.a * pow(1.0 - nv, 1.6);
  c += vA.y * vec3(1.1, 1.0, 0.9);
  c = shroud(c, vP.xz);
  #endif
  oCol = vec4(c, 1.0);
}`;
