/* The bubble: a dark glass sphere with an iridescent skin inside a loose silver shell. */
export const BUBBLE_VERTEX = `#version 300 es
in vec2 corner; out vec2 p;
void main(){ p = corner; gl_Position = vec4(corner, 0., 1.); }`

export const BUBBLE_FRAGMENT = `#version 300 es
precision highp float;
in vec2 p; out vec4 color;
uniform float time, morph, level, wake;

vec4 perm(vec4 x){ return mod((x*34.+1.)*x, 289.); }
float noise(vec3 v){
  const vec2 C = vec2(1./6., 1./3.);
  vec3 i = floor(v + dot(v, C.yyy)), x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz), l = 1. - g;
  vec3 i1 = min(g, l.zxy), i2 = max(g, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx, x2 = x0 - i2 + C.yyy, x3 = x0 - .5;
  i = mod(i, 289.);
  vec4 q = perm(perm(perm(i.z + vec4(0., i1.z, i2.z, 1.)) + i.y + vec4(0., i1.y, i2.y, 1.)) + i.x + vec4(0., i1.x, i2.x, 1.));
  vec4 j = q - 49.*floor(q/49.), a = floor(j/7.), b = floor(j - 7.*a);
  vec4 x = a*(2./7.) + .5/7. - 1., y = b*(2./7.) + .5/7. - 1., h = 1. - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy), b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0)*2. + 1., s1 = floor(b1)*2. + 1., sh = -step(h, vec4(0.));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy, a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 g0 = vec3(a0.xy, h.x), g1 = vec3(a0.zw, h.y), g2 = vec3(a1.xy, h.z), g3 = vec3(a1.zw, h.w);
  vec4 n = 1.79284291 - .85373472*vec4(dot(g0,g0), dot(g1,g1), dot(g2,g2), dot(g3,g3));
  vec4 m = max(.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.); m *= m;
  return 42.*dot(m*m, vec4(dot(g0*n.x,x0), dot(g1*n.y,x1), dot(g2*n.z,x2), dot(g3*n.w,x3)));
}
mat2 turn(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

void main(){
  vec2 u = p / (1. + morph*.3);
  float r = length(u);
  vec2 dir = u / max(r, 1e-4);
  float t = time*.32, beat = level*.055;
  float inner = .575 + .018*noise(vec3(dir*1.1, t)) + beat*.5;
  float outer = .675 + .038*noise(vec3(dir*1.5, t*.8 + 4.)) + .012*noise(vec3(dir*3.2, t*1.3)) + beat;
  vec3 c = vec3(0.);

  if (r < inner) {
    vec2 q = u/inner; float z = sqrt(max(0., 1. - dot(q,q)));
    vec3 n = vec3(q, z);
    n.xz *= turn(t*.7); n.xy *= turn(t*.35);
    vec3 w = n + .55*vec3(noise(n*1.05 + t), noise(n*1.05 - t + 7.), noise(n*1.05 + 13.));
    float rim = pow(1. - z, 1.7), hue = noise(w*.95 + 3.), veil = noise(w*.8 - t*.6 + 9.);
    vec3 skin = mix(vec3(.04,.26,1.), vec3(.46,.24,1.), smoothstep(-.35, .45, hue));
    skin = mix(skin, vec3(.16,.72,1.), smoothstep(.3, .85, noise(w*1.3 + 21.)));
    skin = mix(skin, vec3(1.,.33,.42), smoothstep(.3, .75, noise(w*.95 - 17.)));
    c += skin*(rim*1.45 + .75*smoothstep(.12, .95, veil)*(.35 + rim));
    float fold = pow(1. - abs(noise(w*.5 + 31.)), 20.);
    c += vec3(.86,.93,1.)*fold*smoothstep(-.25,.5,veil)*(.12 + 1.05*smoothstep(.08,.6,rim));
    c += vec3(.7,.8,1.)*pow(max(0., dot(normalize(vec3(q, z)), normalize(vec3(-.5,.62,.6)))), 38.)*.35;
  }
  if (r < outer) {
    vec2 q = u/outer; float z = sqrt(max(0., 1. - dot(q,q))), rim = pow(1. - z, 3.);
    float chrome = noise(vec3(q*1.7, t*.9 + 2.)), streak = pow(1. - abs(noise(vec3(q*.95, t*.7 + 40.))), 11.);
    c += vec3(.8,.83,.88)*(rim*(.12 + .8*smoothstep(-.1,.75,chrome)) + streak*smoothstep(.25,.95,r/outer)*.42);
  }
  c *= smoothstep(outer + .004, outer - .006, r);
  c += vec3(.12,.2,.75)*.2*exp(-max(0., r - outer)*9.)*step(outer, r)*(.6 + level);
  c *= mix(.62, 1., wake);

  /* Conversion: the glass burns away along a noisy edge. */
  float grain = .5 + .34*noise(vec3(u*3.2, 5.)) + .16*noise(vec3(u*11., 9.));
  float edge = morph*1.35 - .18;
  float burn = exp(-abs(grain - edge)*26.)*step(r, outer)*smoothstep(0.,.08,morph)*smoothstep(1.,.8,morph);
  c = c*smoothstep(edge - .02, edge + .06, grain) + vec3(1.,.5,.12)*burn*1.3;

  float l = length(p);
  c += morph*(vec3(1.,.5,.1)*.42*exp(-l*8.) + vec3(.8,.26,.03)*.13*exp(-l*2.6));
  c = 1. - exp(-c*1.35);
  c *= smoothstep(1., .86, l);
  color = vec4(c, max(c.r, max(c.g, c.b)));
}`

/* The core: thousands of glowing dashes on tilted, spinning orbits. */
export const CORE_VERTEX = `#version 300 es
in vec2 corner;
in vec4 orbit;  /* radius, angle, depth, speed */
in vec4 stroke; /* length, width, direction, brightness */
in vec4 trait;  /* tilt axis, tilt, seed, heat */
uniform float spin, time, morph, level;
out vec2 at; out vec3 tint;
vec3 tilt(vec3 v, float axis, float amount){
  vec3 k = vec3(cos(axis), sin(axis), 0.);
  return v*cos(amount) + cross(k, v)*sin(amount) + k*dot(k, v)*(1. - cos(amount));
}
void main(){
  float seed = trait.z;
  float born = smoothstep(seed*.45, seed*.45 + .55, morph);
  float angle = orbit.y + orbit.w*spin + (1. - born)*(1.5 + seed);
  float rest = orbit.x*(1. + level*.1*sin(angle*5. + time*6. + seed*6.)) + .006*sin(time*2. + seed*40.);
  float radius = mix(.56 + .1*fract(seed*17.), rest, born);
  vec3 out3 = vec3(cos(angle), sin(angle), 0.), along = vec3(-sin(angle), cos(angle), 0.);
  vec3 way = stroke.z < .5 ? along : stroke.z < 1.5 ? out3 : vec3(1., 0., 0.);
  vec3 centre = vec3(out3.xy*radius, orbit.z);
  float axis = trait.x + spin*.05, amount = trait.y*(.7 + .3*sin(time*.35 + trait.x));
  vec3 a = tilt(centre - way*stroke.x*.5, axis, amount), b = tilt(centre + way*stroke.x*.5, axis, amount);
  vec2 pa = a.xy/(1.35 - a.z*.35)*1.35, pb = b.xy/(1.35 - b.z*.35)*1.35;
  vec2 d = pb - pa; float len = max(length(d), 1e-4); d /= len;
  float wide = stroke.y*.0088;
  vec2 pos = mix(pa, pb, corner.x*.5 + .5) + d*corner.x*wide + vec2(-d.y, d.x)*corner.y*wide;
  at = vec2(corner.x, corner.y);
  float flicker = .62 + .38*sin(time*(2. + seed*7.) + seed*90.);
  tint = mix(vec3(1.,.36,.05), vec3(1.,.8,.32), trait.w)*stroke.w*flicker*born*(1. + level*.6);
  gl_Position = vec4(pos, 0., 1.);
}`

export const CORE_FRAGMENT = `#version 300 es
precision mediump float;
in vec2 at; in vec3 tint; out vec4 color;
void main(){
  float across = exp(-at.y*at.y*22.) + .13*exp(-at.y*at.y*3.5);
  float fade = smoothstep(1., .35, abs(at.x))*smoothstep(1., .7, abs(at.y));
  vec3 c = tint*across*fade;
  color = vec4(c, max(c.r, max(c.g, c.b)));
}`
