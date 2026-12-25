/* The bubble: colour held at the rim of a black glass sphere, one bright fold across it, inside a faceted silver shell. */
export const VERTEX = `#version 300 es
in vec2 corner; out vec2 p;
void main(){ p = corner; gl_Position = vec4(corner, 0., 1.); }`

export const FRAGMENT = `#version 300 es
precision highp float;
in vec2 p; out vec4 color;
/* spin: turns so far. busy: 0 at rest, 1 while thinking. level: the last word, fading. */
uniform float time, spin, busy, level, wake;
/* Where the pointer is, -1 to 1. She leans towards it. */
uniform float leanX, leanY;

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
/* Where the fold crosses the sphere at each height: an S that breathes. */
float bend(float y, float t){ return -.26 + .13*sin(t*.8) - .27*sin(y*2.7 + .55 + .8*sin(t*.9)) + .07*sin(y*5.2 - t*1.4) + .1*busy*sin(y*4. + t*3.); }
vec3 skin(float a, float t){
  vec3 blue = vec3(.03,.22,1.), violet = vec3(.56,.27,1.), cyan = vec3(.13,.66,1.);
  vec3 c = mix(blue, violet, smoothstep(-.35, .45, sin(a*2. + .9 + .5*sin(t*.6))));
  return mix(c, cyan, .75*smoothstep(.35, .95, sin(a*3. - 1.1 - t*.35)));
}

void main(){
  float t = time*.5, stir = 1.25 + busy*.75 + level*.6;
  /* She breathes, and drifts a little like something afloat. */
  float breath = 1. + .022*sin(time*1.25) + .010*sin(time*2.1 + 1.);
  vec2 at = (p - .022*vec2(sin(time*.63), cos(time*.81)) - .03*vec2(leanX, leanY))/breath;
  float r = length(at); vec2 dir = at/max(r, 1e-4);
  if (r > .97) { color = vec4(0.); return; }
  /* The shell turns against the sphere, so the two never look like one still picture. */
  vec2 spun = turn(-spin)*dir, shell = turn(spin*.7 + time*.1)*dir;
  float inner = .565 + .02*stir*noise(vec3(spun*1.5, t*.7)) + level*.03;
  float outer = .66 + .04*stir*noise(vec3(shell*1.35, t*.6 + 4.)) + .004*noise(vec3(shell*3., t*.8 + 8.)) + level*.05;
  vec3 c = vec3(0.);

  /* Silver shell: a thin bright edge, smoky facets, black between them. */
  float across = clamp((r - inner)/(outer - inner), 0., 1.);
  float facet = noise(vec3(shell*1.45, t*.5 + 20.)), shade = noise(vec3(shell*2.2 + across*.35, t*.55 + 33.));
  float line = smoothstep(.024, .0, outer - r)*(.18 + .95*smoothstep(-.25, .6, facet));
  float smoke = smoothstep(-.05, .8, shade)*(.38 + .5*across) + .95*pow(smoothstep(.05, .75, facet), 1.5)*smoothstep(-.1, .9, across);
  c += vec3(.93,.94,.97)*(line + smoke*.72)*step(inner, r);

  /* Sphere. */
  vec2 q = turn(-spin)*at/inner; float d = length(q);
  float a = atan(q.y, q.x);
  vec2 flow = q + .15*stir*vec2(noise(vec3(q*1.3, t)), noise(vec3(q*1.3 + 9., t)));
  float reach = .3 + .15*noise(vec3(spun*1.1, t*.6 + 50.)) + .08*busy + level*.1;
  float rim = smoothstep(1. - reach*1.55, 1.02, d);
  /* Colour runs round the rim, with two glints chasing each other through it. */
  float tide = a + time*.42;
  vec3 s = skin(tide, t)*pow(rim, 1.45)*1.25;
  float glint = pow(.5 + .5*cos(a - time*.95), 24.) + .6*pow(.5 + .5*cos(a + time*.6 + 2.), 40.);
  s += vec3(.6,.82,1.)*glint*pow(rim, 3.)*.75;

  float x = flow.x - bend(flow.y, t), side = step(0., x);
  float run = smoothstep(1.02, .72, abs(flow.y));
  float crest = exp(-abs(x)*(x > 0. ? 26. : 70.));
  float veil = exp(-max(x, 0.)*4.6)*side;
  float low = smoothstep(.1, -.55, flow.y), foot = smoothstep(-.35, -.85, flow.y);
  /* Left of the fold the skin is seen through more glass, so it is fuller. */
  s += skin(tide, t)*(1. - side)*.42*smoothstep(.25, .9, d)*smoothstep(-.7, 0., x);
  s = mix(s, vec3(.5,.66,.98)*.66, veil*(1. - low)*.8);
  s = mix(s, vec3(1.,.36,.44), exp(-pow((x - .13)*7.5, 2.) - pow((flow.y + .4)*4.4, 2.))*.92);
  s += vec3(.55,.08,.12)*exp(-pow((x + .17)*8., 2.) - pow((flow.y + .42)*6., 2.))*.5;
  s += vec3(.95,.98,1.)*crest*(.42 + .5*smoothstep(-.5, .5, sin(flow.y*4. + t)) + .35*low);
  s += vec3(.9,.95,1.)*foot*exp(-abs(x - .03)*7.)*.8;
  /* A grey-green breath on the far side. */
  float mist = exp(-pow((flow.x - .33)*2.7, 2.) - pow((flow.y - .5)*3.6, 2.));
  s += vec3(.3,.45,.47)*mist*(.75 + .4*noise(vec3(q*1.6, t + 70.)));
  s += vec3(.45,.75,1.)*smoothstep(.045, 0., 1. - d)*.42;
  float edge = smoothstep(1.004, .992, d);
  c = mix(c, s, edge);

  c *= smoothstep(outer + .003, outer - .004, r);
  c += vec3(.16,.2,.85)*exp(-max(0., r - outer)*10.)*step(outer, r)*(.05 + .1*busy + .16*level);
  c *= mix(.7, 1., wake)*(1. + .12*busy);
  c = min(c, 1.)*smoothstep(1., .88, r);
  color = vec4(c, max(c.r, max(c.g, c.b)));
}`
