{
  const $ = i => document.getElementById(i), art = new Muggu($('thread')), set = (...a) => new Set(a);
  let sector = 2, pick = 0, signal = 0;
  const score = (s, k) => 94 - k * 5 - (s * 3 + k * k) % 4;
  const press = (box, i) => box.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', j === i));

  /* countdown to Davos, on the visitor's own calendar */
  const now = new Date(), days = Math.round((new Date(...PUBLIC.davos) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
  $('count').textContent = days > 1 ? `${days} days to Davos` : days === 1 ? 'Davos opens tomorrow' : days > -5 ? 'Davos is on now' : 'The work after Davos has begun';

  /* labels and tips on the drawing */
  const wide = () => innerWidth > 860;
  const heroLabels = () => { art.labels.hero = SECTORS.map((s, i) => ({ i: 8 + i * 8 + 5, text: wide() ? s.name : s.short, at: i === 0 || i === 1 || i === 6 ? 'above' : 'below' })); };
  heroLabels(); addEventListener('resize', heroLabels);
  art.tip = (key, i) => {
    if (key === 'map') return TOWNS[i][0];
    if (key === 'hero' || key === 'investors') { if (!i) return 'Andhra Pradesh'; if (i < 8) return SECTORS[i - 1].name; return SECTORS[(i - 8) >> 3].investors[(i - 8) % 8]; }
  };

  $('signals').innerHTML = SIGNALS.map(s => `<button class="row" type="button"><span>${s.when}</span><span><b>${s.what}</b><i>${s.move}</i></span></button>`).join('');
  const drawSignal = () => { press($('signals'), signal); art.lit.radar = new Set(SIGNALS.map(s => s.dot)); art.focus.radar = set(SIGNALS[signal].dot); art.labels.radar = [{ i: SIGNALS[signal].dot, text: SECTORS[SIGNALS[signal].sector].name, at: 'below' }]; art.dirty = true; };
  $('signals').onclick = e => { const b = e.target.closest('button'); if (b) { signal = [...$('signals').children].indexOf(b); sector = SIGNALS[signal].sector; pick = 0; drawSignal(); drawSector(); } };

  $('chips').innerHTML = SECTORS.map(s => `<button type="button">${s.name}</button>`).join('');
  $('chips').onclick = e => { const b = e.target.closest('button'); if (b) { sector = [...$('chips').children].indexOf(b); pick = 0; drawSector(); } };
  $('ranked').onclick = e => { const b = e.target.closest('button'); if (b) { const i = pick = [...$('ranked').children].indexOf(b); drawSector(); $('ranked').children[i].focus({ preventScroll: true }); } };

  function drawSector() {
    const s = SECTORS[sector], who = s.investors[pick], v = 8 + sector * 8 + pick;
    press($('chips'), sector);
    $('ranked').innerHTML = s.investors.slice(0, 6).map((n, k) => `<button class="row" type="button" aria-label="${n}, fit ${score(sector, k)} out of 100"><span>${n}</span><span class="bar"><i style="width:${score(sector, k)}%"></i></span><em>${score(sector, k)}</em></button>`).join('');
    press($('ranked'), pick);
    art.focus.investors = new Set([sector + 1, ...s.investors.map((_, k) => 8 + sector * 8 + k)]);
    art.labels.investors = [{ i: v, text: who, at: sector > 3 ? 'left' : 'right' }];
    $('dossier').innerHTML = `<dl><div><dt>Investor</dt><dd>${who}</dd></div><div><dt>Who decides</dt><dd>${s.decides}</dd></div><div><dt>What they want</dt><dd>${s.wants}</dd></div><div><dt>What keeps them awake</dt><dd>${s.worry}</dd></div></dl>`;
    art.lit.ceo = set(0, 21, 42, 63); art.labels.ceo = [{ i: 0, text: who.split(',')[0], at: 'below' }, { i: 21, text: 'Who decides', at: 'above' }, { i: 63, text: 'What they want', at: 'above' }, { i: 42, text: 'What worries them', at: 'above' }];
    $('pairs').innerHTML = `<h3>${who.split(',')[0]} and ${s.place}</h3>` + s.fits.map((f, i) => `<div class="row"><b>${f}</b><svg viewBox="0 0 34 16" aria-hidden="true"><path d="M0 2C12 2 22 14 34 14M0 14C12 14 22 2 34 2"/></svg><span>${s.answers[i]}</span></div>`).join('') + `<p>Policy to quote: ${s.policy}</p>`;
    art.labels.match = [{ i: 0, text: who.split(',')[0], at: 'above' }, { i: 7, text: s.place, at: 'below' }];
    art.focus.match = set(0, 1, 2, 3, 4, 5, 6, 7);
    drawMinute(); art.dirty = true;
  }

  $('brief').innerHTML = `<div id="steps" role="group" aria-label="Parts of the meeting">${MINUTES.map(m => `<button type="button">${m.name}</button>`).join('')}</div><p id="say"></p><p id="tipline"></p>`;
  $('steps').onclick = e => { const b = e.target.closest('button'); if (b) { $('minute').value = MINUTES[[...$('steps').children].indexOf(b)].from; drawMinute(); } };
  function drawMinute() {
    const m = +$('minute').value, i = MINUTES.findLastIndex(x => x.from <= m), step = MINUTES[i], s = SECTORS[sector];
    $('mno').value = m; $('minute').style.setProperty('--p', m / .3 + '%'); press($('steps'), i);
    $('say').textContent = step.key === 'close' ? 'You have one officer, one number and one date. We will call you on Monday.' : step.key === 'opener' ? s.opener : step.key === 'worry' ? s.worry + '.' : s[step.key] + '.';
    $('tipline').textContent = step.tip;
    art.lit.meeting = new Set(Array.from({ length: Math.min(30, m) }, (_, k) => k)); art.labels.meeting = [{ i: Math.min(29, Math.max(0, m - 1)), text: step.name, at: 'above' }]; art.dirty = true;
  }
  $('minute').oninput = drawMinute;

  $('stuck').innerHTML = STUCK.map(s => `<div class="row"><span><b>${s.who}</b>${s.stage}. ${s.why}. With ${s.owner}.</span><em>${s.days}<small>days stuck</small></em></div>`).join('');
  art.lit.tracker = new Set(Array.from({ length: 27 }, (_, i) => i));
  art.labels.tracker = [{ i: 7, text: `${PUBLIC.grounded} grounded`, at: 'below' }, { i: 46, text: `${PUBLIC.converted - PUBLIC.grounded} converted`, at: 'right' }, { i: 61, text: `${PUBLIC.proposals - PUBLIC.converted} only signed`, at: 'right' }];

  $('decisions').innerHTML = DECISIONS.map(d => `<div class="row"><span><b>${d.what}</b>${d.why}</span><button type="button" aria-pressed="false" aria-label="Approve: ${d.what}">Approve</button></div>`).join('');
  $('decisions').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = DECISIONS[[...$('decisions').querySelectorAll('button')].indexOf(b)], on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.textContent = on ? d.yes : 'Approve'; b.setAttribute('aria-label', on ? `${d.yes}. Undo: ${d.what}` : `Approve: ${d.what}`); const v = TOWNS.findIndex(t => t[0] === d.town); on ? art.lit.map.add(v) : art.lit.map.delete(v); art.dirty = true; };
  art.lit.map = set(0); art.labels.map = [[0, 'left'], [1, 'right'], [3, 'right'], [5, 'above'], [4, 'right']].map(([i, at]) => ({ i, text: TOWNS[i][0], at }));

  /* how far each kind of service goes: a woven line that runs out */
  const weave = (n, big) => { const h = big ? 52 : 34, m = h / 2, a = big ? 17 : 9; let up = `M0 ${m}`, dn = up; for (let i = 0; i < n * 2; i++) { const x = i * 50, s = i % 2 ? 1 : -1; up += `Q${x + 25} ${m + s * a * 2} ${x + 50} ${m}`; dn += `Q${x + 25} ${m - s * a * 2} ${x + 50} ${m}`; }
    return `<svg viewBox="0 0 500 ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${up}${dn}" fill="none" stroke="currentColor" stroke-width="${big ? 4 : 2}" vector-effect="non-scaling-stroke"/></svg>`; };
  $('reach').innerHTML = `<div class="lane heads"><span></span><div>${['Find', 'Understand', 'Meet', 'Sign', 'Build'].map(x => `<span>${x}</span>`).join('')}</div></div>` + RIVALS.map(r => `<div class="lane"><div><b>${r.names}</b><span>${r.gives}</span></div>${weave(r.reach)}</div>`).join('') + `<div class="lane ours"><div><b>Muggu</b><span>All the way to the opening day</span></div>${weave(5, 1)}</div>`;

  /* 714 proposals, one dot each */
  const seeds = $('seeds'), more = $('more');
  const drawWin = () => {
    const n = +more.value, P = PUBLIC, worth = P.groundedValue + (n - P.grounded) * (P.promised - P.groundedValue) / (P.proposals - P.grounded), extra = n - P.grounded;
    $('worth').value = '₹' + worth.toFixed(1); $('howmany').value = n; more.style.setProperty('--p', (n - 303) / 4.11 + '%');
    $('gain').textContent = !extra ? 'This is where Andhra stands today.' : n === P.proposals ? 'Every promise kept.' : `${extra} more than today, worth about ₹${(worth - P.groundedValue).toFixed(1)} lakh crore. No new MoU needed.`;
    const w = seeds.clientWidth, h = seeds.clientHeight, d = Math.min(devicePixelRatio || 1, 2), g = seeds.getContext('2d'); if (!w) return;
    if (seeds.width !== Math.round(w * d)) seeds.width = Math.round(w * d); if (seeds.height !== Math.round(h * d)) seeds.height = Math.round(h * d);
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); const R = Math.min(w, h) / 2 - 8, c = R / Math.sqrt(P.proposals);
    for (let i = 0; i < P.proposals; i++) { const a = i * 2.399963, r = c * Math.sqrt(i + .5); g.beginPath(); g.arc(w / 2 + r * Math.cos(a), h / 2 + r * Math.sin(a), c * (i < n ? .72 : .5), 0, TAU);
      if (i < n) { g.fillStyle = i < P.grounded ? '#ffc400' : '#fff'; g.fill(); } else { g.strokeStyle = '#ffffff99'; g.lineWidth = 1.3; g.stroke(); } }
  };
  more.oninput = drawWin; const ro = new ResizeObserver(drawWin); ro.observe(seeds);

  /* pointing at the drawing */
  const free = e => !e.target.closest('.panel,.chips,header,a,button,input');
  addEventListener('pointermove', e => { const h = free(e) ? art.near(e.clientX, e.clientY) : -1; if (h !== art.hover) { art.hover = h; art.dirty = true; document.documentElement.style.cursor = h >= 0 ? 'pointer' : ''; } });
  addEventListener('click', e => { if (!free(e)) return; const i = art.near(e.clientX, e.clientY), key = art.geo?.band.key; art.hover = i; art.dirty = true; if (i > 0 && (key === 'hero' || key === 'investors')) { sector = i < 8 ? i - 1 : (i - 8) >> 3; pick = i < 8 ? 0 : Math.min(5, (i - 8) % 8); drawSector(); } });

  const mark = key => document.querySelectorAll('nav a').forEach(a => a.dataset.for?.split(' ').includes(key) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  art.onchange = mark;
  new IntersectionObserver(([x]) => { const w = document.querySelector('nav a[href="#win"]'); if (x.isIntersecting) { mark(''); w.setAttribute('aria-current', 'true'); } else if (w.hasAttribute('aria-current')) { w.removeAttribute('aria-current'); mark(art.geo?.band.key); } }, { rootMargin: '-40% 0px -40% 0px' }).observe($('win'));

  drawSignal(); drawSector(); drawWin();
}
