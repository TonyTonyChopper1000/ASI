/* The muggu engine.
   Any set of dots joined as a tree can be wrapped by ONE closed line that crosses itself once on every link
   and loops around every dot. That is how a sikku muggu is drawn by hand, and it is what trace() computes.
   So the picture is the knowledge graph: dots are things, links are facts, the line proves they connect. */
const N = 64, TAU = Math.PI * 2;
const polar = (r, a, x = 0, y = 0) => [x + r * Math.cos(a), y + r * Math.sin(a)];
const chain = (a, b) => { const e = []; for (let i = a; i < b; i++) e.push([i, i + 1]); return e; };

const FORMS = {
  /* state → 7 sectors → 8 investors each */
  hero() {
    const p = [[0, 0]], e = [];
    for (let s = 0; s < 7; s++) { p.push(polar(.37, s / 7 * TAU - TAU / 4)); e.push([0, s + 1]); }
    for (let s = 0; s < 7; s++) {
      const a = s / 7 * TAU - TAU / 4, b = 8 + s * 8;
      for (const d of [-.27, 0, .27]) p.push(polar(.66, a + d));
      p.push(polar(.92, a - .36), polar(.95, a - .18), polar(1.06, a), polar(.95, a + .18), polar(.92, a + .36));
      e.push([s + 1, b], [s + 1, b + 1], [s + 1, b + 2], [b, b + 3], [b, b + 4], [b + 1, b + 5], [b + 2, b + 6], [b + 2, b + 7]);
    }
    return { p, e, ax: 1.15, ay: 1.2 };
  },
  /* nearest signals sit closest to the centre */
  radar() {
    const p = []; for (let i = 0; i < N; i++) { const t = Math.sqrt(4 * Math.PI * i); p.push(polar(t * .225 / TAU, t)); }
    return { p, e: chain(0, N - 1), ax: 1.06, ay: 1.06 };
  },
  /* a toran: seven strings hung across a doorway */
  investors() {
    const p = [[0, -.98]], e = [];
    for (let s = 0; s < 7; s++) { p.push([(s - 3) * .32, -.92 + .22 * (1 - ((s - 3) / 3) ** 2)]); if (s) e.push([s, s + 1]); }
    e.push([0, 4]);
    for (let s = 0; s < 7; s++) for (let k = 0; k < 8; k++) { p.push([p[s + 1][0], p[s + 1][1] + (k + 1) * .195]); e.push([k ? 7 + s * 8 + k : s + 1, 8 + s * 8 + k]); }
    return { p, e, ax: 1.06, ay: 1.08 };
  },
  /* 8 × 8 dots walked by a Hilbert curve, turned on its corner */
  ceo() {
    const p = [];
    for (let d = 0; d < N; d++) {
      let x = 0, y = 0, t = d;
      for (let s = 1; s < 8; s *= 2) { const rx = 1 & (t / 2), ry = 1 & (t ^ rx); if (!ry) { if (rx) { x = s - 1 - x; y = s - 1 - y; } [x, y] = [y, x]; } x += s * rx; y += s * ry; t >>= 2; }
      p.push([(x - y) / 7, (x + y - 7) / 7]);
    }
    return { p, e: chain(0, N - 1), ax: 1.1, ay: 1.1 };
  },
  /* two hands and the rope between them */
  match() {
    const p = [], e = chain(0, 7);
    for (let i = 0; i < 8; i++) p.push([(i - 3.5) * .125, 0]);
    for (const [root, cx, dir] of [[0, -.4375, Math.PI], [7, .4375, 0]]) for (let b = 0; b < 7; b++) {
      const a = dir + (b - 3) * .47, i = p.length; p.push(polar(.31, a, cx)); e.push([root, i]);
      for (const d of [-.16, 0, .16]) { e.push([i, p.length]); p.push(polar(d ? .56 : .62, a + d, cx)); }
    }
    return { p, e, ax: 1.08, ay: .72, twist: 1 };
  },
  /* outer ring = the thirty minutes of one meeting */
  meeting() {
    const p = [], e = []; let from = 0, prev = -1;
    for (const [n, r] of [[30, 1], [18, .75], [11, .5], [5, .24]]) {
      for (let i = 0; i < n; i++) p.push(polar(r, i / n * TAU - TAU / 4));
      e.push(...chain(from, from + n - 1)); if (prev >= 0) e.push([prev, from]); prev = from; from += n;
    }
    return { p, e, ax: 1.1, ay: 1.1 };
  },
  /* 64 dots stand for 714 proposals: 27 grounded, 20 converted, 17 signed. Same proportions. */
  tracker() {
    const p = [], e = []; let prev = -1, y = .82;
    for (const n of [14, 13, 11, 9, 7, 5, 3, 2]) {
      const b = p.length; for (let i = 0; i < n; i++) p.push([(i - (n - 1) / 2) * .15, y]);
      e.push(...chain(b, b + n - 1)); const m = b + (n >> 1); if (prev >= 0) e.push([prev, m]); prev = m; y -= .235;
    }
    return { p, e, ax: 1.08, ay: 1 };
  },
  /* the state itself: 64 towns joined by their shortest links */
  map() {
    const p = TOWNS.map(t => [(t[1] - 80.77) * .958 / 3.75, (15.93 - t[2]) / 3.75]), e = [], gap = .145;
    /* ease crowded towns apart so each keeps its own loop, as a metro map does */
    for (let n = 0; n < 60; n++) for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) { const x = p[i][0] - p[j][0], y = p[i][1] - p[j][1], d = Math.hypot(x, y); if (d < gap) { const m = (gap - d) / d / 4; p[i][0] += x * m; p[i][1] += y * m; p[j][0] -= x * m; p[j][1] -= y * m; } }
    const inn = new Set([0]);
    while (inn.size < N) { let best = [9]; for (const i of inn) for (let j = 0; j < N; j++) if (!inn.has(j)) { const d = Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]); if (d < best[0]) best = [d, i, j]; } inn.add(best[2]); e.push([best[1], best[2]]); }
    return { p, e, ax: 1.12, ay: 1 };
  }
};

function trace(p, e, twist = 5) {
  const adj = p.map(() => []), ang = (a, b) => Math.atan2(p[b][1] - p[a][1], p[b][0] - p[a][0]), dist = (a, b) => Math.hypot(p[b][0] - p[a][0], p[b][1] - p[a][1]);
  for (const [a, b] of e) { adj[a].push(b); adj[b].push(a); }
  adj.forEach((l, v) => l.sort((a, b) => ang(v, a) - ang(v, b)));
  const rad = p.map((_, v) => { let m = 1e9; for (let j = 0; j < p.length; j++) if (j !== v) m = Math.min(m, dist(v, j)); return m * (adj[v].length > 4 ? .36 : .4); });
  const raw = [], own = [], put = (x, y, u, v) => { raw.push([x, y]); own.push([u, v]); };
  let u = adj[0][0], v = 0, s = 1; const su = u;
  do {
    /* along the link u→v, crossing an odd number of times */
    const L = dist(u, v), r = Math.min(rad[u], rad[v]), k = Math.min(twist, Math.max(1, 2 * Math.round((L / r - 2.6) / 6) + 1)), a = ang(v, u), nx = -Math.sin(a), ny = Math.cos(a);
    const t0 = rad[u] * .6 / L, t1 = 1 - rad[v] * .6 / L, at = t => [p[u][0] + (p[v][0] - p[u][0]) * t, p[u][1] + (p[v][1] - p[u][1]) * t];
    for (let j = 1; j <= k; j++) {
      const c = at(t0 + (t1 - t0) * j / (k + 1)); put(c[0], c[1], u, v);
      if (j < k) { const m = at(t0 + (t1 - t0) * (j + .5) / (k + 1)), g = s * ((k - j) % 2 ? -1 : 1) * r * .62; put(m[0] + nx * g, m[1] + ny * g, u, v); }
    }
    /* around the dot v to its next link */
    const l = adj[v], w = l[(l.indexOf(u) + s + l.length) % l.length]; let span = s * (ang(v, w) - a); while (span <= 1e-6) span += TAU;
    const n = Math.max(1, Math.round(span / .55)), R = rad[v] * (n === 1 ? .95 : 1.08), pad = Math.min(.62, span * .3);
    for (let i = 0; i < n; i++) put(...polar(R, a + s * (n === 1 ? span / 2 : pad + (span - 2 * pad) * i / (n - 1)), p[v][0], p[v][1]), u, v);
    u = v; v = w; s = -s;
  } while (!(v === 0 && u === su && s === 1));
  /* smooth the control points into one closed curve */
  const S = [], O = []; const M = raw.length;
  for (let i = 0; i < M; i++) { const a = raw[(i + M - 1) % M], b = raw[i], c = raw[(i + 1) % M];
    for (let q = 0; q < 5; q++) { const t = q / 5, x0 = (a[0] + b[0]) / 2, y0 = (a[1] + b[1]) / 2, x1 = (b[0] + c[0]) / 2, y1 = (b[1] + c[1]) / 2;
      S.push([(1 - t) ** 2 * x0 + 2 * t * (1 - t) * b[0] + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * b[1] + t * t * y1]); O.push(own[i]); } }
  const parent = Array(p.length).fill(-1), q = [0]; for (const x of q) for (const y of adj[x]) if (y && parent[y] < 0) { parent[y] = x; q.push(y); }
  return { S, O, rad, parent };
}

class Muggu {
  constructor(canvas) {
    this.c = canvas; this.g = canvas.getContext('2d'); this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.forms = {}; this.bands = [...document.querySelectorAll('[data-form]')].map(el => ({ el, stage: el.querySelector('.stage'), key: el.dataset.form, ink: el.dataset.ink }));
    this.ink = { red: { ground: '#a8101d', line: '#ffffff', dot: '#ffffff', lit: '#ffc400' }, white: { ground: '#ffffff', line: '#c01324', dot: '#c01324', lit: '#3a0509' }, gold: { ground: '#ffc400', line: '#8c0c18', dot: '#8c0c18', lit: '#ffffff' } };
    this.lit = {}; this.focus = {}; this.labels = {}; this.hover = -1; this.pos = null;
    addEventListener('resize', () => this.size()); this.size(); this.frame = this.frame.bind(this); requestAnimationFrame(this.frame);
    document.fonts?.ready.then(() => this.dirty = true);
  }
  size() { this.w = document.documentElement.clientWidth; this.h = innerHeight; const d = this.d = Math.min(devicePixelRatio || 1, 2); this.c.width = this.w * d; this.c.height = this.h * d; this.geo = null; this.dirty = true; }
  form(k) { if (!this.forms[k]) { const f = FORMS[k](); this.forms[k] = { ...f, ...trace(f.p, f.e, f.twist) }; } return this.forms[k]; }
  build(band, box) {
    const f = this.form(band.key), k = Math.min(box.width / 2 / f.ax, box.height / 2 / f.ay), line = new Path2D(), dust = new Path2D(), pts = f.S.map(q => [q[0] * k, q[1] * k]), cum = [0];
    pts.forEach((q, i) => { i ? line.lineTo(q[0], q[1]) : line.moveTo(q[0], q[1]); if (i) cum.push(cum[i - 1] + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1])); }); line.closePath();
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    pts.forEach((q, i) => { if (i % 2) return; const z = .5 + rnd() * .9; dust.rect(q[0] + (rnd() + rnd() - 1) * 8, q[1] + (rnd() + rnd() - 1) * 8, z, z); });
    return { band, k, f, line, dust, pts, cum, len: cum[cum.length - 1], w: box.width, h: box.height };
  }
  near(x, y) { if (!this.geo || !this.at) return -1; let b = -1, m = 26; this.pos.forEach((q, i) => { const d = Math.hypot(q[0] + this.at[0] - x, q[1] + this.at[1] - y); if (d < m) { m = d; b = i; } }); return b; }
  frame(now) {
    requestAnimationFrame(this.frame);
    const vh = this.h, rects = this.bands.map(b => b.el.getBoundingClientRect());
    let a = rects.findIndex(r => r.top <= vh * .6 && r.bottom > vh * .6); if (a < 0) a = this.active ?? 0;
    const band = this.bands[a], box = band.stage.getBoundingClientRect(), at = [box.left + box.width / 2, box.top + box.height / 2];
    const swap = a !== this.active;
    if (swap || !this.geo || Math.abs(this.geo.w - box.width) > 1 || Math.abs(this.geo.h - box.height) > 1) {
      this.geo = this.build(band, box); this.hover = -1;
      if (this.pos && swap && this.at) this.pos = this.pos.map(q => [q[0] + this.at[0] - at[0], q[1] + this.at[1] - at[1]]);
      if (!this.pos || this.still || !swap) this.pos = this.geo.f.p.map(q => [q[0] * this.geo.k, q[1] * this.geo.k]);
      if (swap) { this.t0 = now; this.active = a; this.onchange?.(band.key); }
    }
    const moved = !this.at || at[0] !== this.at[0] || at[1] !== this.at[1]; this.at = at;
    const age = now - this.t0, p = this.still ? 1 : Math.min(1, Math.max(0, (age - 150) / 1700)), ease = 1 - (1 - p) ** 2;
    const seen = box.bottom > -80 && box.top < vh + 80;
    if (!seen && !moved) return; if (this.still && !this.dirty && !moved && !swap) return; this.dirty = false;
    const { g, d, geo } = this, f = geo.f;
    this.pos.forEach((q, i) => { const s = this.still ? 1 : .1 + (i % 9) * .008; q[0] += (f.p[i][0] * geo.k - q[0]) * s; q[1] += (f.p[i][1] * geo.k - q[1]) * s; });
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, this.w, vh); if (!seen) return;
    rects.forEach((r, i) => { if (r.bottom <= 0 || r.top >= vh) return;
      g.save(); g.beginPath(); g.rect(0, r.top, this.w, r.height); g.clip(); g.translate(at[0], at[1]); this.draw(this.ink[this.bands[i].ink], ease, now); g.restore(); });
  }
  draw(ink, p, now) {
    const { g, geo } = this, f = geo.f, key = geo.band.key, lit = this.lit[key] || new Set(), small = geo.w < 480, lw = small ? 1.9 : 3.2;
    g.lineJoin = g.lineCap = 'round'; g.strokeStyle = ink.line; g.lineWidth = lw;
    if (p < 1) g.setLineDash([geo.len * p, geo.len * 2]); g.stroke(geo.line); g.setLineDash([]);
    g.globalAlpha = .5 * p; g.fillStyle = ink.line; g.fill(geo.dust); g.globalAlpha = 1;
    /* the followed thread */
    let path = this.focus[key]; if (this.hover >= 0) { path = new Set([this.hover]); if (key === 'hero') for (let v = this.hover; v >= 0; v = f.parent[v]) path.add(v); }
    if (path?.size && p > .6) { g.strokeStyle = ink.lit; g.lineWidth = lw * 1.9; g.beginPath(); let on = false;
      geo.pts.forEach((q, i) => { const [u, v] = f.O[i], yes = path.size === 1 ? path.has(v) : path.has(u) && path.has(v); yes ? on ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]) : 0; on = yes; }); g.stroke(); }
    this.pos.forEach((q, i) => { const r = Math.max(small ? 1.8 : 2.6, Math.min(f.rad[i] * geo.k * .34, key === 'hero' && !i ? 26 : 9)), hot = lit.has(i) || path?.has(i);
      g.beginPath(); g.arc(q[0], q[1], hot ? r * 1.35 : r, 0, TAU); g.fillStyle = hot ? ink.lit : ink.dot; g.fill(); });
    /* beads running the line: the engine at work */
    if (!this.still && p === 1) for (let b = 0; b < 3; b++) { const t = (now / 1000 * 70 + geo.len * b / 3) % geo.len; let lo = 0, hi = geo.cum.length - 1; while (lo < hi) { const m = lo + hi >> 1; geo.cum[m] < t ? lo = m + 1 : hi = m; } const q = geo.pts[lo]; g.beginPath(); g.arc(q[0], q[1], small ? 3 : 4.5, 0, TAU); g.fillStyle = ink.lit; g.fill(); }
    if (p > .5) { g.globalAlpha = Math.min(1, (p - .5) * 3); const size = small ? 13 : 16; g.font = `700 ${size}px "Anek Telugu",sans-serif`; g.textBaseline = 'middle';
      const L = [...(this.labels[key] || [])]; if (this.hover >= 0 && this.tip) { const t = this.tip(key, this.hover); if (t) L.push({ i: this.hover, text: t, tip: 1 }); }
      for (const l of L) { const x0 = f.p[l.i][0] * geo.k, y0 = f.p[l.i][1] * geo.k, w = g.measureText(l.text).width, m = f.rad[l.i] * geo.k * 1.2 + 8;
        let x = l.at === 'below' || l.at === 'above' || l.tip ? x0 - w / 2 : l.at === 'left' ? x0 - m - w : x0 + m, y = l.at === 'below' ? y0 + m + 6 : l.at === 'above' || l.tip ? y0 - m - 8 : y0;
        x = Math.max(12 - this.at[0], Math.min(this.w - 12 - w - this.at[0], x));
        g.fillStyle = ink.line; g.beginPath(); g.roundRect(x - 8, y - size * .8, w + 16, size * 1.6, 5); g.fill(); g.fillStyle = ink.ground; g.fillText(l.text, x, y + 1); }
      g.globalAlpha = 1; }
  }
}
