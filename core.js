// Engine: the same rules as build_ml_model.py. No page code here, so it can be tested alone.
(function (g) {
  function load(D) {
    const b = atob(D.W), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    D.w = new Int16Array(u.buffer); D.M = D.films.length; return D;
  }
  // ratings: one number per seed film, 0 = not seen
  function profile(D, ratings) {
    const z = new Float64Array(D.ns); let n = 0, sum = 0; const e = [];
    D.seed.forEach((s, j) => { if (s.k >= 0 && ratings[j] > 0) { const d = ratings[j] - D.films[s.i].mu; e.push([s.k, d]); sum += d; n++; } });
    e.forEach(([k, d]) => { z[k] = d - sum / (n + D.shrinkUser); }); return {n, z};
  }
  const taste = (D, p, i) => { let t = 0; for (let k = 0; k < D.ns; k++) t += D.w[k * D.M + i] * p.z[k]; return t * D.scale; };
  const top = (ix, key, n) => ix.map(i => [key(i), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, n).map(x => x[1]);
  function lists(D, p) { return {personal: top(D.pool, i => D.films[i].mu + taste(D, p, i), 10), popular: top(D.pool, i => D.films[i].mu, 10)}; }
  // up to two liked seed films that push film i up the most
  function reasons(D, p, i, ratings) {
    return D.seed.map((s, j) => [s.k >= 0 && p.z[s.k] > 0 && ratings[j] >= 7 ? D.w[s.k * D.M + i] * p.z[s.k] * D.scale : 0, j]).filter(x => x[0] > 0.015).sort((a, b) => b[0] - a[0]).slice(0, 2).map(x => x[1]);
  }
  const series = t => t.replace(/^The /, '').split(/[:(]| \d| Part | and the | II/)[0].trim().toLowerCase();
  // Final gift only, not the compared lists: taste counts 1.5 times. On 5000 MovieLens users the mean top-10 rating is 8.52 instead of 8.55, with 2 instead of 3 films shared with the popular list.
  const GIFT = 1.5, NEAR = .3;
  // mood: {mood, era, fame, avoid[]}; skip: Set of film indexes already seen or disliked; ratings: as in profile()
  function reward(D, p, mood, skip, ratings) {
    const mi = D.moods.indexOf(mood.mood), era = {old: [0, 1989], mid: [1990, 2009], recent: [2010, 9999]}[mood.era];
    const ok = (need, useEra, useFame) => D.films.map((f, i) => i).filter(i => {
      const f = D.films[i]; if (skip.has(i) || f.g.some(x => mood.avoid.includes(x))) return false;
      if (mi >= 0 && f.md[mi] < need) return false;
      if (useEra && era && !(f.y >= era[0] && f.y <= era[1])) return false;
      return !useFame || mood.fame === 'any' || (mood.fame === 'known' ? f.r < 700 : f.r >= 1200);
    });
    let ix = ok(.6, true, true), relaxed = false; if (ix.length < 40) { ix = ok(.4, true, true); }
    if (ix.length < 15) { ix = ok(.4, true, false); relaxed = true; }
    const parts = i => ({mu: D.films[i].mu, taste: GIFT * taste(D, p, i), mood: mi >= 0 ? .5 * D.films[i].md[mi] : 0});
    const score = i => { const q = parts(i); return q.mu + q.taste + q.mood; }, own = i => ratings && taste(D, p, i) > 0 && reasons(D, p, i, ratings).length > 0;
    let all = top(ix, score, ix.length); const seen = new Set(), out = [];
    // films close to the top ten that follow from the person's own ratings go first
    if (all.length > 10) { const cut = score(all[9]) - NEAR, near = all.filter(i => score(i) >= cut), mine = near.filter(own); all = mine.concat(all.filter(i => !mine.includes(i))); }
    for (const i of all) { const s = series(D.films[i].t); if (seen.has(s)) continue; seen.add(s); out.push({i, ...parts(i)}); if (out.length === 10) break; }
    return {films: out, relaxed, from: ix.length};
  }
  g.Core = {load, profile, taste, lists, reasons, reward, GIFT};
})(typeof window === 'undefined' ? globalThis : window);
