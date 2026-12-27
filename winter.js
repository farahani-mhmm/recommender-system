'use strict';
// Winter theme: falling snow, snow caps, the snowball progress, the snowman and the letter. No study logic here.
const Winter = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let on = !calm; try { const v = localStorage.getItem('mv-snow'); if (v !== null) on = v === '1'; } catch (e) {}
  const cv = document.createElement('canvas'); cv.id = 'sky'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv);
  const cx = cv.getContext('2d'); let W, H, F = [], raf = 0, last = 0;
  const flake = y => ({x: Math.random() * W, y, r: 1.3 + Math.random() * 2, v: 14 + Math.random() * 22, s: Math.random() * 6.3, w: 6 + Math.random() * 12, a: Math.random() * 3});
  function size() { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); const n = Math.min(70, Math.round(W * H / 9000)); F = Array.from({length: n}, () => flake(Math.random() * H)); }
  function draw(t) {
    const real = Math.max(0, Math.min(1.2, (t - last) / 1000)), dt = Math.min(.05, real); last = t; cx.clearRect(0, 0, W, H); const cl = document.body.classList; cx.fillStyle = cl.contains('mail-on') ? '#8b8a85' : cl.contains('night') ? '#bcd4f3' : '#a5c0e2'; const q = B && B.c.getBoundingClientRect();
    for (const f of F) { f.y += f.v * dt; f.s += dt; if (q && land(B, q, f) || f.y > H + 5) Object.assign(f, flake(-5)); cx.globalAlpha = Math.min(1, Math.max(0, f.y / (H * .28))) * .5; cx.beginPath(); cx.ellipse(f.x + Math.sin(f.s) * f.w, f.y, f.r * 1.25, f.r, f.a + f.s * .4, 0, 7); cx.fill(); }
    if (B) { const k = Math.max(1, Math.ceil(real / .04)); for (let i = 0; i < k; i++) step(B, real / k); paint(B); } // small steps, so few frames never mean a jump
    raf = requestAnimationFrame(draw);
  }
  function run() { cancelAnimationFrame(raf); cx.clearRect(0, 0, W, H); if (on && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(draw); } }
  size(); run(); let ow = innerWidth; addEventListener('resize', () => { if (innerWidth !== ow || innerHeight > H) { ow = innerWidth; size(); run(); if (B) { const k = B.card; const o = B.o; B.c.remove(); makeBed(k, o); } } }); document.addEventListener('visibilitychange', run);
  const toggle = () => { on = !on; try { localStorage.setItem('mv-snow', on ? '1' : '0'); } catch (e) {} run(); return on; };
  const btn = () => `<button id="snow" aria-label="بارش برف" title="بارش برف" aria-pressed="${on}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">${[0, 60, 120].map(a => `<path transform="rotate(${a} 12 12)" d="M12 2v20M9.4 4.2 12 6.8l2.600-2.600M9.400 19.800 12 17.200l2.600 2.600"/>`).join('')}</svg></button>`;
  let uid = 0;
  const ball = () => { const g = 'b' + uid++; return `<svg viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="${g}" cx=".36" cy=".3" r=".8"><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#bcd2ee"/></radialGradient></defs><circle cx="24" cy="24" r="22.500" fill="url(#${g})" stroke="#b5cbe6"/><g fill="none" stroke="#a9c3e3" stroke-width="2" stroke-linecap="round"><path d="M13 19q4-6 9-6M30 34q5-2 6-7M17 33l3 2"/></g></svg>`; };
  // snow lying on the top edge of a card; the shape depends only on the film id
  function cap(id) {
    let h = (id * 2654435761) >>> 0; const r = n => { h = (h * 1664525 + 1013904223) >>> 0; return (h >>> 8) % n; }, g = 'c' + uid++; let up = 'M4 26C2 13 10 7 24 7', lo = '', x = 24;
    while (x < 370) { const w = 40 + r(46), nx = Math.min(376, x + w); up += `S${(x + nx) / 2 + 8} ${1 + r(5)} ${nx} ${4 + r(5)}`; x = nx; } up += 'C392 7 398 14 396 27'; x = 396;
    while (x > 40) { const w = 30 + r(44), nx = Math.max(4, x - w); lo += `Q${(x + nx) / 2} ${27 + r(17)} ${nx} ${22 + r(5)}`; x = nx; } if (x > 4) lo += 'Q16 34 4 26';
    return `<svg class="sn" viewBox="0 0 400 44" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${g}" x2="0" y2="1"><stop offset=".3" stop-color="#fff"/><stop offset="1" stop-color="#d3e2f5"/></linearGradient></defs><path d="${up}${lo}Z" fill="url(#${g})"/></svg>`;
  }
  // ---- wall of films behind the top of a page, ending in a lit arc of snow ----
  const wall = document.createElement('div'); wall.id = 'wall'; wall.hidden = true; wall.setAttribute('aria-hidden', 'true'); document.body.prepend(wall);
  let topEl = null; const fit = () => { if (topEl) wall.style.height = Math.round(topEl.getBoundingClientRect().bottom + scrollY + 74) + 'px'; };
  addEventListener('resize', fit);
  // ---- snow that piles up on a card, and a ball that ploughs it, grows and drops off the edge ----
  // grain tiles: the higher the index, the denser the pale-blue stipple
  const noise = (() => { let z = 7; return Array.from({length: 25600}, () => (z = (z * 16807) % 2147483647) / 2147483647); })();
  const grain = Array.from({length: 9}, (_, k) => { const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#dbe7f9'; for (let y = 0; y < 160; y++) for (let x = 0; x < 160; x++) if (noise[y * 160 + x] < k / 8) g.fillRect(x, y, 1, 1); return c; });
  let B = null, mem = null; // mem keeps the snow and the ball from one page to the next
  function makeBed(card, o) {
    const sm = o.small, cr = card.getBoundingClientRect(), gap = Math.max(0, Math.min(cr.left, document.documentElement.clientWidth - cr.right)), PAD = Math.max(8, Math.min(62, Math.floor(gap))), LOW = 14, HT = sm ? 78 : 150, K = sm ? .5 : 1, w = card.offsetWidth, c = document.createElement('canvas'), d = Math.min(devicePixelRatio || 1, 2), W = w + 2 * PAD;
    c.className = 'bed'; c.setAttribute('aria-hidden', 'true'); c.width = W * d; c.height = HT * d; c.style.cssText = `left:${(card.clientWidth - w) / 2 - PAD}px;top:${LOW - HT}px;width:${W}px;height:${HT}px`; card.append(c);
    const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); const S = 3, n = Math.floor(w / S) + 1, T = [], h = [];
    mem = mem || {p1: Math.random() * 6, p2: Math.random() * 6, x: .1, r: 12, used: false, f: Array(101).fill(.3)}; const m = mem;
    for (let i = 0; i < n; i++) { const u = i / (n - 1), e = Math.pow(1 - Math.pow(1 - Math.min(1, Math.min(u, 1 - u) * 11), 2), .5); T[i] = K * e * (37 + 15 * Math.sin(u * 7 + m.p1) + 8 * Math.sin(u * 13 + m.p2)); h[i] = T[i] * m.f[Math.round(u * 100)]; }
    const b = B = {o, gap, q: Array(n).fill(0), card, c, g, W, w, HT, LOW, PAD, S, n, T, h, K, pat: grain.map(t => { const p = g.createPattern(t, 'repeat'); p.setTransform(new DOMMatrix().scale(1 / d)); return p; }), x: w * m.x, r: Math.min(m.r, sm ? 22 : 42), v: 0, a: 0, tx: null, age: 0, used: m.used || sm, wait: 0};
    const at = e => { b.used = m.used = true; b.tx = e.clientX - c.getBoundingClientRect().left - PAD; };
    c.onpointerdown = e => { try { c.setPointerCapture(e.pointerId); } catch (x) {} at(e); }; c.onpointermove = e => { if (e.pointerType === 'mouse' || e.buttons) at(e); };
    c.onpointerup = c.onpointercancel = e => { if (e.pointerType !== 'mouse') b.tx = null; }; c.onpointerleave = () => b.tx = null; paint(b);
  }
  // a flake that reaches the snow stays there and raises it a little
  function land(b, q, f) {
    const x = f.x + Math.sin(f.s) * f.w - q.left - b.PAD, i = Math.round(x / b.S); if (i < 0 || i >= b.n) return false; const y = q.top + b.HT - b.LOW - b.h[i]; if (f.y < y || f.y > y + 12) return false;
    for (let j = -9; j <= 9; j++) { const k = i + j; if (k >= 0 && k < b.n) b.q[k] += .32 * b.K * Math.exp(-j * j / 28); } return true;
  }
  function step(b, dt) {
    b.age += dt; for (let i = 0; i < b.n; i++) { const s = b.q[i] * dt / 5; b.q[i] -= s; b.h[i] = Math.min(b.T[i], b.h[i] + s + b.T[i] * dt / 200); }
    if (b.wait > 0) { b.wait -= dt; if (b.wait <= 0) Object.assign(b, {x: b.w * (.15 + .7 * Math.random()), r: 9, v: 0}); }
    else {
      if (!b.used && b.age > 1.5) b.tx = b.w * (b.age < 7 ? .62 : .3); if (!b.used && b.age > 13) b.tx = null;
      if (b.tx !== null) b.v += (Math.max(-330, Math.min(330, (b.tx - b.x) * (b.used ? 7 : 1.1))) - b.v) * Math.min(1, dt * 9); else b.v *= Math.exp(-1.3 * dt);
      b.x += b.v * dt; b.a += b.v * dt / b.r; let cut = 0;
      if (Math.abs(b.v) > 4) for (let i = Math.max(0, Math.floor((b.x - b.r * .6) / b.S)); i <= Math.min(b.n - 1, (b.x + b.r * .6) / b.S); i++) { const k = Math.max(0, b.h[i] - 1) * Math.min(1, dt * 16); b.h[i] -= k; cut += k * b.S; }
      b.r = Math.min(b.o.small ? 22 : 42, Math.sqrt(b.r * b.r + cut * .13 / b.K));
      const lim = Math.max(-b.r * .25, b.r + 5 - Math.min(b.gap, b.PAD)); if (b.x < lim || b.x > b.w - lim) { b.x = Math.max(lim, Math.min(b.w - lim, b.x)); drop(b); }
    }
    for (let k = 0; k <= 100; k++) { const i = Math.round(k / 100 * (b.n - 1)); mem.f[k] = b.T[i] ? b.h[i] / b.T[i] : 1; } if (b.wait <= 0) { mem.x = Math.max(.05, Math.min(.95, b.x / b.w)); mem.r = b.r; }
  }
  function drop(b) {
    const q = b.c.getBoundingClientRect(), e = document.createElement('div'), y = q.top + b.HT - b.LOW - 2 * b.r, s = Math.sign(b.x - b.w / 2); const d = Math.min(devicePixelRatio || 1, 2), z = document.createElement('canvas'), zg = z.getContext('2d'), R = b.r + 4; e.className = 'fallen'; e.setAttribute('aria-hidden', 'true'); z.width = z.height = 2 * R * d; zg.setTransform(d, 0, 0, d, R * d, R * d); paintBall(zg, b); e.append(z);
    e.style.cssText = `left:${q.left + b.PAD + b.x - R}px;top:${y - 3}px;width:${2 * R}px;height:${2 * R}px`; document.body.append(e);
    const far = innerHeight - y + 60; e.animate([{transform: 'none', easing: 'cubic-bezier(.5,0,.9,.6)'}, {transform: `translate(${s * Math.max(0, Math.min(26, b.gap + (s < 0 ? b.x : b.w - b.x) - R))}px,${far}px) rotate(${s * 300}deg)`}], {duration: 500 + far, fill: 'forwards'}).onfinish = () => e.remove(); b.wait = 2; b.v = 0; b.tx = null;
  }
  // same picture on the snow and while falling, centred on 0,0
  function paintBall(g, b) {
    const r = b.r; g.beginPath(); g.arc(0, 0, r, 0, 7); g.save(); g.shadowColor = 'rgba(70,105,160,.35)'; g.shadowBlur = 4; g.fillStyle = '#fff'; g.fill(); g.restore(); g.save(); g.clip();
    for (let k = 1; k < 9; k++) { const e = r * (.62 + k * .085); g.beginPath(); g.rect(-r - 2, -r - 2, 2 * r + 4, 2 * r + 4); g.moveTo(-r * .3 + e, -r * .32); g.arc(-r * .3, -r * .32, e, 0, 2 * Math.PI, true); g.closePath(); g.fillStyle = b.pat[k]; g.globalAlpha = .75; g.fill(); }
    g.globalAlpha = .55; g.rotate(b.a); g.fillStyle = b.pat[3]; for (const [x, y, z] of [[.45, .1, .28], [-.4, .35, .2], [-.05, -.5, .24]]) { g.beginPath(); g.arc(x * r, y * r, z * r, 0, 7); g.fill(); }
    g.restore();
  }
  function paint(b) {
    const {g, W, HT, LOW, PAD, S, n, h, K} = b, y0 = HT - LOW; g.clearRect(0, 0, W, HT); g.save(); g.translate(PAD, y0);
    const m = (i, d) => { let t = 0, k = 0; for (let j = Math.max(0, i - d); j <= Math.min(n - 1, i + d); j++) { t += h[j]; k++; } return t / k; }, H = h.map((_, i) => m(i, 3)), Q = h.map((_, i) => m(i, 6)), end = (n - 1) * S;
    // rounded lump: hangs a little over both ends and over the card's edge
    const L = H[2], R = H[n - 3], hang = i => 2 + Math.min(10 * K + 2, Q[i] * .3) * (.75 + .3 * Math.sin(i * .13) + .15 * Math.sin(i * .31));
    g.beginPath(); g.moveTo(0, hang(0)); g.bezierCurveTo(-6 * Math.min(1, L / 14), hang(0), -7 * Math.min(1, L / 14), -L * .6, 2 * S, -L); for (let i = 3; i < n - 2; i++) g.lineTo(i * S, -H[i]); g.bezierCurveTo(end + 7 * Math.min(1, R / 14), -R * .6, end + 6 * Math.min(1, R / 14), hang(n - 1), end, hang(n - 1)); for (let i = n - 2; i > 0; i--) g.lineTo(i * S, hang(i)); g.closePath();
    g.save(); g.shadowColor = 'rgba(70,105,160,.30)'; g.shadowBlur = 5; g.shadowOffsetY = 1; g.fillStyle = '#fff'; g.fill(); g.restore(); g.save(); g.clip();
    // light comes from the upper left: slopes that fall to the right are stippled blue, along a slanted edge
    g.transform(1, 0, -.75, 1, 0, 0);
    for (let i = -14; i < n + 14; i++) { const j = Math.max(0, Math.min(n - 1, i)), a = Math.max(0, j - 6), z = Math.min(n - 1, j + 6), sl = (Q[a] - Q[z]) / ((z - a) * S), sh = Math.max(0, Math.min(1, .16 + sl * 2.6 / Math.sqrt(K))), t = Math.floor(sh * 8), f = sh * 8 - t; if (t) { g.globalAlpha = 1; g.fillStyle = b.pat[t]; g.fillRect(i * S, -100, S + .3, 125); } if (t < 8 && f > .02) { g.globalAlpha = f; g.fillStyle = b.pat[t + 1]; g.fillRect(i * S, -100, S + .3, 125); } }
    g.restore();
    if (b.wait <= 0) { g.translate(b.x, 1 - b.r); paintBall(g, b); }
    g.restore();
  }
  function scene(o) {
    if (B) { B.c.remove(); B = null; } document.querySelectorAll('.fallen').forEach(e => e.remove()); topEl = o ? o.top : null; wall.hidden = !o; document.body.classList.toggle('night', !!o); if (!o) return;
    if (!wall.firstChild) { const rows = []; for (let i = 0; i < 7; i++) rows.push(`<div class="row">${o.tiles.slice(i * 12, i * 12 + 12).join('')}</div>`); wall.innerHTML = `<div class="tilt">${rows.join('')}</div><div class="shade"></div><svg class="arc" viewBox="0 0 1000 90" preserveAspectRatio="none"><defs><linearGradient id="arcg"><stop stop-color="#5f8fd6" stop-opacity=".2"/><stop offset=".5" stop-color="#e9f4ff"/><stop offset="1" stop-color="#5f8fd6" stop-opacity=".2"/></linearGradient></defs><path d="M0 90V60Q500 -34 1000 60V90Z" fill="#f7fafd"/><path d="M0 60Q500 -34 1000 60" fill="none" stroke="url(#arcg)" stroke-width="4" vector-effect="non-scaling-stroke"/></svg>`; }
    fit(); makeBed(o.bed, {small: false});
  }
  let prev = 0;
  function track(p) { const f = Math.min(prev, p) === p ? p : prev, h = v => `right:${2 + v * 92}%;width:${16 + 16 * v}px;height:${16 + 16 * v}px`; return {html: `<div class="track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p * 100)}" aria-label="پیشرفت این مرحله"><i class="trail" style="width:${2 + f * 92}%"></i><div class="ball" style="${h(f)}"><svg style="display:none"></svg>${ball()}</div></div>`,
    go() { const t = document.querySelector('.track'); if (!t) return; const b = t.querySelector('.ball'), s = b.lastElementChild; s.style.transform = `rotate(${-f * 1500}deg)`; t.offsetWidth; t.querySelector('.trail').style.width = 2 + p * 92 + '%'; b.style.cssText = h(p); s.style.transform = `rotate(${-p * 1500}deg)`; prev = p; }}; }
  // the snowman gets one more piece at each milestone (1..4)
  function man(n) {
    const g = 'm' + uid++, c = (y, r) => `<circle cx="85" cy="${y}" r="${r}" fill="url(#${g})" stroke="#b5cbe6" stroke-width="1.5"/>`;
    const part = [c(150, 40), c(94, 29) + '<g fill="#18243a"><circle cx="85" cy="88" r="2.600"/><circle cx="85" cy="101" r="2.600"/></g><path d="M57 92 30 74m8 5-3-11M113 92l27-16m-8 5 2-11" stroke="#6b4a35" stroke-width="3.500" stroke-linecap="round" fill="none"/>', c(52, 21) + '<circle cx="78" cy="48" r="2.600" fill="#18243a"/><circle cx="92" cy="48" r="2.600" fill="#18243a"/><path d="M84 53l-17 5 17 2z" fill="#e58a2c"/><path d="M79 63q7 4 13-1" stroke="#18243a" stroke-width="2" fill="none" stroke-linecap="round"/>',
      '<path d="M66 69q19 10 38 0l1 8q-20 10-40 0z" fill="#b8283f"/><path d="M96 76l9 27-10 3-7-28z" fill="#95203a"/><path d="M62 37q-1-24 23-24t23 24z" fill="#23508c"/><rect x="59" y="33" width="52" height="9" rx="4.500" fill="#f0c14b"/><circle cx="85" cy="11" r="6" fill="#f0c14b"/>'];
    return `<svg class="man" viewBox="0 0 170 200" aria-hidden="true"><defs><radialGradient id="${g}" cx=".36" cy=".3" r=".8"><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#bfd4ee"/></radialGradient></defs><ellipse cx="85" cy="190" rx="72" ry="8" fill="#dbe7f6"/>${part.slice(0, n).map((p, i) => `<g class="${i === n - 1 ? 'new' : ''}">${p}</g>`).join('')}</svg>`;
  }
  return {btn, toggle, ball, cap, scene, track, man, bed: (el, small) => makeBed(el, {small})};
})();
