// Question bank: polynomial-characteristics. Loaded by games/Play.dc.html?bank=polynomial-characteristics
// Modeled on four Algebra II worksheets: End Behavior of Polynomials, Extrema, Functions -- Increasing or
// Decreasing, and Rough Sketch of Graph. Graph answers on the $200-$600 tiles sit on grid points; the $800
// and $1000 tiles are estimates to the nearest tenth, like the worksheets.
window.JPBanks = window.JPBanks || {};
window.JPBanks['polynomial-characteristics'] = function (React) {

const VALUES = [200, 400, 600, 800, 1000];
const CATS = ['End Behavior', 'Relative Extrema', 'Increasing/\u200bDecreasing', 'Rough Sketch', 'Concepts & Strategy'];   // \u200b lets the header wrap after the slash
const T = s => '\\(' + s + '\\)';
const rngFrom = seed => { let s = seed >>> 0; return () => { s += 0x6D2B79F5; let t = Math.imul(s ^ (s >>> 15), 1 | s); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const mk = r => ({ rnd: r, int: (lo, hi) => lo + Math.floor(r() * (hi - lo + 1)), pick: arr => arr[Math.floor(r() * arr.length)], chance: p => r() < p });
const r1 = v => { const t = Math.round(v * 10) / 10; return t === 0 ? 0 : t; };   // nearest tenth, never -0
const num = v => String(r1(v));                                                 // "3", "-1.4" (no trailing .0, like the worksheets)
const pt = c => '(' + num(c.x) + ',\\ ' + num(c.y) + ')';
const INF = '\\infty', NINF = '-\\infty';
const TOL = '(Accept estimates within 0.2.)';
const limL = v => T('\\lim_{x \\to -\\infty} f(x) = ' + v), limR = v => T('\\lim_{x \\to \\infty} f(x) = ' + v);
const list = arr => arr.length < 2 ? arr.join('') : arr.length === 2 ? arr.join(' and ') : arr.slice(0, -1).join(', ') + ', and ' + arr[arr.length - 1];

/* ---------- polynomial shapes for the graph columns ---------- */
// Coefficient lists run from the constant term up.
const pmul = (a, b) => { const o = new Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { o[i + j] += x * y; })); return o; };
const pint = a => [0, ...a.map((c, i) => c / (i + 1))];
const pval = (a, x) => a.reduceRight((s, c) => s * x + c, 0);

// Every shape is { fn, deg, lead, crit }. crit lists the relative extrema left to right as { x, y, kind }.
// Parabola with its vertex on a grid point.
function quadShape(R) {
  const a = R.pick([1, -1, 2, -2, 0.5, -0.5]), h = R.int(-5, 5), k = R.int(-6, 6);
  return { deg: 2, lead: a, fn: x => a * (x - h) * (x - h) + k, crit: [{ x: h, y: k, kind: a > 0 ? 'min' : 'max' }] };
}
// Cubic whose hill and valley both sit on grid points: a(x - m)^3 - 3ad^2(x - m) + k turns at x = m - d and x = m + d.
function cubicShape(R) {
  const d = R.pick([1, 2]), half = R.int(1, 4), s = R.pick([1, -1]), a = s * half / (2 * d * d * d), m = R.int(-4, 4), k = R.int(-4, 4);
  return { deg: 3, lead: a, fn: x => a * Math.pow(x - m, 3) - 3 * a * d * d * (x - m) + k, crit: [{ x: m - d, y: k + s * half, kind: s > 0 ? 'max' : 'min' }, { x: m + d, y: k - s * half, kind: s > 0 ? 'min' : 'max' }] };
}
// W or M shaped quartic a((x - m)^2 - d^2)^2 + k: outer turns at x = m - d and m + d, middle turn at x = m.
// d is 1 or 2 for grid-point answers, or a tenth such as 1.4 for the estimate tiles.
function quarticShape(R, tenths) {
  const d = tenths ? R.pick([1.2, 1.3, 1.4, 1.6, 1.7, 1.8, 2.2, 2.3, 2.4]) : R.pick([1, 2]), H = R.pick([2, 3, 4, 5, 6]), s = R.pick([1, -1]), a = s * H / Math.pow(d, 4), m = R.int(-4, 4), k = R.int(-7, 7);
  const out = s > 0 ? 'min' : 'max', mid = s > 0 ? 'max' : 'min';
  return { deg: 4, lead: a, fn: x => a * Math.pow((x - m) * (x - m) - d * d, 2) + k, crit: [{ x: m - d, y: k, kind: out }, { x: m, y: k + s * H, kind: mid }, { x: m + d, y: k, kind: out }] };
}
// Free shape with n turning points at tenths: build the derivative from its zeros, integrate, then scale and
// shift so the hills and valleys land on the grid. Degree n + 1.
function freeShape(R, n) {
  const gaps = Array.from({ length: n - 1 }, () => R.int(n >= 4 ? 13 : 14, n >= 4 ? 24 : 32) / 10), width = gaps.reduce((s, g) => s + g, 0);
  const lo = -6.2, hi = 6.2 - width; if (hi < lo) return null;
  const xs = [R.int(Math.ceil(lo * 10), Math.floor(hi * 10)) / 10]; gaps.forEach(g => xs.push(Math.round((xs[xs.length - 1] + g) * 10) / 10));
  if (xs.every(Number.isInteger)) return null;
  const F = pint(xs.reduce((p, c) => pmul(p, [-c, 1]), [1])), raw = xs.map(c => pval(F, c)), span = Math.max(...raw) - Math.min(...raw);
  const a = R.pick([1, -1]) * (R.int(40, 110) / 10) / span, ys = raw.map(v => a * v), kLo = -6.5 - Math.min(...ys), kHi = 6.5 - Math.max(...ys);
  if (kHi < kLo) return null;
  const k = Math.round((kLo + R.rnd() * (kHi - kLo)) * 10) / 10;
  return { deg: n + 1, lead: a, fn: x => a * pval(F, x) + k, crit: xs.map((c, i) => ({ x: c, y: ys[i] + k, kind: ((n - 1 - i) % 2 === 0) === (a > 0) ? 'min' : 'max' })) };
}
// A height sitting almost exactly on a rounding boundary (like 3.25) has no fair answer to the nearest tenth, so those are re-rolled.
const tie = v => Math.abs((Math.abs(v) * 10) % 1 - 0.5) < 0.08;
// A shape is usable when every turn is comfortably on the grid, neighbouring turns are far enough apart in
// height to read, and both ends leave through the top or bottom of the grid (never the sides).
function usable(sh, gap) {
  if (!sh) return false; const c = sh.crit;
  if (c.some(p => Math.abs(p.x) > 6.5 || Math.abs(p.y) > 7 || tie(p.y))) return false;
  for (let i = 1; i < c.length; i++) if (Math.abs(c[i].y - c[i - 1].y) < gap) return false;
  return Math.abs(sh.fn(-8)) >= 9.5 && Math.abs(sh.fn(8)) >= 9.5;
}
const FALLBACK = () => ({ deg: 2, lead: 1, fn: x => x * x - 4, crit: [{ x: 0, y: -4, kind: 'min' }] });
function shape(R, make, gap) { for (let i = 0; i < 300; i++) { const sh = make(R); if (usable(sh, gap)) return sh; } return FALLBACK(); }
// Difficulty ladder shared by Relative Extrema and Increasing/Decreasing.
function ladder(R, row) {
  if (row === 0) return shape(R, quadShape, 1);
  if (row === 1) return shape(R, cubicShape, 1);
  if (row === 2) return shape(R, r => quarticShape(r, false), 1);
  if (row === 3) return R.chance(0.5) ? shape(R, r => quarticShape(r, true), 1.5) : shape(R, r => freeShape(r, 2), 1.5);
  return R.chance(0.5) ? shape(R, r => freeShape(r, 3), 1.5) : shape(R, r => freeShape(r, 4), 1.5);
}
const ends = sh => ({ left: (sh.lead > 0) === (sh.deg % 2 === 0) ? INF : NINF, right: sh.lead > 0 ? INF : NINF });

/* ---------- figures ---------- */
const e = React.createElement;
const S = 320, PAD = 10, U = (S - 2 * PAD) / 16, X = x => PAD + (x + 8) * U, Y = y => PAD + (8 - y) * U;
// Point where the segment from an off-grid point (xo, yo) to an on-grid point (xi, yi) meets the edge y = +/-lim.
const edge = (xo, yo, xi, yi, lim) => { const L = yo > 0 ? lim : -lim, t = (L - yi) / (yo - yi); return [xi + (xo - xi) * t, L]; };
// The visible pieces of y = g(x) between x0 and x1, each a list of [x, y] points.
function trace(g, x0, x1, lim) {
  const n = 640, runs = []; let run = null, px = null, py = null;
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = g(x), inside = isFinite(y) && Math.abs(y) <= lim;
    if (inside) { if (!run) { run = []; runs.push(run); if (px !== null) run.push(edge(px, py, x, y, lim)); } run.push([x, y]); }
    else if (run) { run.push(edge(x, y, px, py, lim)); run = null; }
    px = x; py = y;
  }
  return runs.filter(r => r.length > 1);
}
// Arrowhead at the end of a run, pointing the way the curve is heading (like the worksheet graphs).
function arrow(run, atEnd, key, color) {
  const n = run.length, p = atEnd ? run[n - 1] : run[0], q = atEnd ? run[Math.max(0, n - 6)] : run[Math.min(n - 1, 5)];
  const px = X(p[0]), py = Y(p[1]); let dx = px - X(q[0]), dy = py - Y(q[1]); const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
  const tip = [px + 5 * dx, py + 5 * dy], bx = px - 5 * dx, by = py - 5 * dy, w = 4.5;
  return e('polygon', { key, points: [tip, [bx - w * dy, by + w * dx], [bx + w * dy, by - w * dx]].map(v => v[0].toFixed(1) + ',' + v[1].toFixed(1)).join(' '), fill: color });
}
function curve(kids, g, x0, x1, color) {
  const runs = trace(g, x0, x1, 7.9);
  runs.forEach((r, i) => kids.push(e('path', { key: 'c' + i, d: 'M' + r.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join('L'), fill: 'none', stroke: color, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' })));
  if (runs.length) { kids.push(arrow(runs[0], false, 'a0', color)); kids.push(arrow(runs[runs.length - 1], true, 'a1', color)); }
}
function frame(kids, rows) {
  for (let i = -8; i <= 8; i++) {
    kids.push(e('line', { key: 'v' + i, x1: X(i), y1: Y(-8), x2: X(i), y2: Y(8), stroke: i === 0 ? 'var(--jp-muted)' : 'var(--jp-border)', strokeWidth: i === 0 ? 2 : 1, opacity: i === 0 ? 1 : 0.55 }));
    if (rows || i === 0) kids.push(e('line', { key: 'h' + i, x1: X(-8), y1: Y(i), x2: X(8), y2: Y(i), stroke: i === 0 ? 'var(--jp-muted)' : 'var(--jp-border)', strokeWidth: i === 0 ? 2 : 1, opacity: i === 0 ? 1 : 0.55 }));
  }
  [-8, -6, -4, -2, 2, 4, 6, 8].forEach(i => {
    kids.push(e('text', { key: 'tx' + i, x: X(i), y: Y(0) + 13, fill: 'var(--jp-muted)', fontSize: 10, textAnchor: 'middle', fontFamily: 'sans-serif' }, i));
    if (rows) kids.push(e('text', { key: 'ty' + i, x: X(0) - 4, y: Y(i) + 3, fill: 'var(--jp-muted)', fontSize: 10, textAnchor: 'end', fontFamily: 'sans-serif' }, i));
  });
}
const dot = (key, x, y) => e('circle', { key, cx: X(x), cy: Y(y), r: 5, fill: 'var(--jp-accent2)', stroke: 'var(--jp-bg)', strokeWidth: 1.5 });
const board = (label, kids) => e('svg', { viewBox: '0 0 ' + S + ' ' + S, width: '100%', role: 'img', 'aria-label': label, style: { display: 'block', maxWidth: 'calc(100vw - 64px)', background: 'var(--jp-bg)', borderRadius: 8, border: '1px solid var(--jp-border)' } }, ...kids);
// Graph on the -8 to 8 grid. Once the answer is showing, the relative extrema are dotted.
function gridGraph(f, marked) {
  const kids = []; frame(kids, true); curve(kids, f.fn, -8, 8, 'var(--jp-accent)');
  if (marked && f.marks) f.marks.forEach((c, i) => kids.push(dot('m' + i, c.x, c.y)));
  return board('Graph of a polynomial function on a grid from -8 to 8', kids);
}
// Height of the hill or valley between each pair of neighboring zeros.
function humpsOf(fn, zs) {
  const out = [];
  for (let i = 1; i < zs.length; i++) { let top = 0; for (let j = 1; j < 60; j++) top = Math.max(top, Math.abs(fn(zs[i - 1] + (zs[i] - zs[i - 1]) * j / 60))); out.push(top); }
  return out;
}
// Rough sketch for the reveal. Real heights run far off the grid, so heights are squeezed (the squeeze keeps
// every crossing a crossing and every bounce a bounce) and there is no vertical scale.
function sketchGraph(f) {
  const humps = humpsOf(f.fn, f.zeros.map(z => z.x)), small = Math.min(...humps), big = Math.max(...humps), sc = small / 1.5;
  const g = 5.5 / Math.asinh(big / sc), view = x => g * Math.asinh(f.fn(x) / sc), kids = [];
  frame(kids, false); curve(kids, view, -8, 8, 'var(--jp-accent)');
  f.zeros.forEach((z, i) => kids.push(dot('z' + i, z.x, 0)));
  kids.push(e('text', { key: 'note', x: X(-8) + 5, y: f.left === INF ? Y(-8) - 6 : Y(8) + 13, fill: 'var(--jp-muted)', fontSize: 10, fontFamily: 'sans-serif' }, 'Heights not to scale'));
  return board('Rough sketch of the polynomial with its zeros marked', kids);
}

/* ---------- column 1: End Behavior ---------- */
const dirWord = v => v === INF ? 'up' : 'down';
// Standard form from [coefficient, exponent] pairs, highest exponent first.
const stdForm = terms => terms.map(([c, ex], i) => { const a = Math.abs(c), body = ex === 0 ? '' : ex === 1 ? 'x' : 'x^{' + ex + '}'; return (i === 0 ? (c < 0 ? '-' : '') : (c < 0 ? ' - ' : ' + ')) + (a === 1 && ex > 0 ? '' : a) + body; }).join('');
function genEnd(R, row) {
  if (row <= 2) {
    const sh = row === 0 ? shape(R, R.chance(0.5) ? quadShape : cubicShape, 1) : row === 1 ? shape(R, R.chance(0.5) ? cubicShape : r => quarticShape(r, false), 1) : shape(R, R.chance(0.5) ? r => freeShape(r, 3) : r => freeShape(r, 4), 1.5);
    const en = ends(sh);
    return { q: 'Describe the end behavior of the graphed function using limit notation.', a: limL(en.left) + '\n' + limR(en.right),
      steps: ['Follow the graph to the far left. The arrow points ' + dirWord(en.left) + ', so ' + T('f(x) \\to ' + en.left) + ' as ' + T('x \\to -\\infty') + '.', 'Follow the graph to the far right. The arrow points ' + dirWord(en.right) + ', so ' + T('f(x) \\to ' + en.right) + ' as ' + T('x \\to \\infty') + '.'],
      strategy: 'End behavior is only about the two ends. Ignore the hills and valleys in the middle.', fig: { kind: 'grid', fn: sh.fn }, check: { type: 'endGraph', left: en.left, right: en.right } };
  }
  const deg = row === 3 ? R.int(3, 5) : R.int(5, 7), big = row === 4, lead = R.pick([1, -1]) * (big ? R.int(2, 6) : R.pick([1, 1, 2, 3]));
  const exps = []; while (exps.length < (big ? 3 : R.int(2, 3))) { const ex = R.int(0, deg - 1); if (!exps.includes(ex)) exps.push(ex); }
  const terms = [[lead, deg], ...exps.sort((p, q) => q - p).map(ex => [R.pick([1, -1]) * R.int(1, big ? 9 : 5), ex])];
  const even = deg % 2 === 0, pos = lead > 0, left = pos === even ? INF : NINF, right = pos ? INF : NINF;
  return { q: 'Describe the end behavior of ' + T('f(x) = ' + stdForm(terms)) + ' using limit notation.', a: limL(left) + '\n' + limR(right),
    steps: ['The leading term is ' + T(stdForm([terms[0]])) + '. The degree, ' + deg + ', is ' + (even ? 'even' : 'odd') + ' and the leading coefficient is ' + (pos ? 'positive' : 'negative') + '.',
      even ? 'Even degree: both ends go the same direction. A ' + (pos ? 'positive' : 'negative') + ' leading coefficient sends both ends ' + (pos ? 'up' : 'down') + '.' : 'Odd degree: the ends go opposite directions. A ' + (pos ? 'positive' : 'negative') + ' leading coefficient sends the left end ' + (pos ? 'down' : 'up') + ' and the right end ' + (pos ? 'up' : 'down') + '.'],
    strategy: 'Only the leading term decides end behavior. The other terms are too small to matter far from the origin.', check: { type: 'endEq', terms, left, right } };
}

/* ---------- column 2: Relative Extrema ---------- */
function genExtrema(R, row) {
  const sh = ladder(R, row), mins = sh.crit.filter(c => c.kind === 'min'), maxs = sh.crit.filter(c => c.kind === 'max');
  const line = (arr, one, many) => arr.length === 0 ? 'No relative ' + many + '.' : 'Relative ' + (arr.length === 1 ? one : many) + ': ' + arr.map(c => T(pt(c))).join(', ');
  const steps = ['A relative minimum is the bottom of a valley. A relative maximum is the top of a hill.'];
  if (mins.length) steps.push((mins.length === 1 ? 'The valley bottoms out at ' : 'The valleys bottom out at ') + list(mins.map(c => T(pt(c)))) + '.');
  if (maxs.length) steps.push((maxs.length === 1 ? 'The hill tops out at ' : 'The hills top out at ') + list(maxs.map(c => T(pt(c)))) + '.');
  if (!mins.length) steps.push('Both ends keep falling, so there is no valley and no relative minimum.');
  if (!maxs.length) steps.push('Both ends keep rising, so there is no hill and no relative maximum.');
  return { q: 'Approximate all points of relative extrema of the function.', a: line(mins, 'minimum', 'minima') + '\n' + line(maxs, 'maximum', 'maxima') + (row >= 3 ? '\n' + TOL : ''), steps,
    strategy: 'Write each extremum as a point: x tells where it happens, y is the minimum or maximum value.', fig: { kind: 'grid', fn: sh.fn, marks: sh.crit }, check: { type: 'extrema', crit: sh.crit, tenths: row >= 3 } };
}

/* ---------- column 3: Increasing/Decreasing ---------- */
function genIncDec(R, row) {
  const sh = ladder(R, row), xs = sh.crit.map(c => num(c.x)), cuts = [NINF, ...xs, INF], inc = [], dec = [];
  let rising = sh.crit[0].kind === 'max';
  for (let i = 0; i + 1 < cuts.length; i++) { (rising ? inc : dec).push('(' + cuts[i] + ',\\ ' + cuts[i + 1] + ')'); rising = !rising; }
  return { q: 'Approximate the intervals where the function is increasing and decreasing.', a: 'Increasing: ' + T(inc.join(',\\ ')) + '\nDecreasing: ' + T(dec.join(',\\ ')) + (row >= 3 ? '\n' + TOL : ''),
    steps: ['Read the graph from left to right. It turns around at ' + list(xs.map(v => T('x = ' + v))) + '.', 'It rises on ' + list(inc.map(T)) + ' and falls on ' + list(dec.map(T)) + '.'],
    strategy: 'Intervals use x-values only, with parentheses at every turning point.', fig: { kind: 'grid', fn: sh.fn, marks: sh.crit }, check: { type: 'incdec', crit: sh.crit, tenths: row >= 3 } };
}

/* ---------- column 4: Rough Sketch ---------- */
// Factors: { r, pow } is (x - r)^pow, written (-x + r) when neg is set; { k } is (x^2 - k^2). Zeros are always integers.
const linTex = (r, neg) => r === 0 ? (neg ? '-x' : 'x') : neg ? '(-x ' + (r < 0 ? '- ' + (-r) : '+ ' + r) + ')' : '(x ' + (r < 0 ? '+ ' + (-r) : '- ' + r) + ')';
const facTex = f => f.k ? '(x^2 - ' + f.k * f.k + ')' : linTex(f.r, f.neg) + (f.pow === 2 ? '^2' : '');
function pickZeros(R, n, avoid) { const out = []; while (out.length < n) { const z = R.int(-4, 4); if (!out.includes(z) && !(avoid || []).includes(z)) out.push(z); } return out; }
function sketchFactors(R, row) {
  const lin = zs => zs.map(r => ({ r, pow: 1 }));
  const flip = fs => { const c = fs.filter(f => !f.k && f.pow === 1 && f.r !== 0), t = R.pick(c.length ? c : fs.filter(f => !f.k)); t.neg = true; return fs; };
  if (row === 0) return lin(pickZeros(R, 2));
  if (row === 1) return lin(pickZeros(R, 3));
  if (row === 2) return flip(lin(pickZeros(R, R.pick([2, 3]))));
  if (row === 3) { const zs = pickZeros(R, R.chance(0.7) ? 2 : 3); return [{ r: zs[0], pow: 2 }, ...lin(zs.slice(1))]; }
  const kind = R.pick(['four', 'double', 'squares']);
  if (kind === 'four') return flip(lin(pickZeros(R, 4)));
  if (kind === 'double') { const zs = pickZeros(R, 3); return flip([{ r: zs[0], pow: 2 }, ...lin(zs.slice(1))]); }
  const k = R.int(1, 3), fs = [{ k }, ...lin(pickZeros(R, 2, [k, -k]))]; return R.chance(0.6) ? flip(fs) : fs;
}
const sketchFn = fs => x => fs.reduce((s, f) => s * (f.k ? x * x - f.k * f.k : Math.pow(f.neg ? f.r - x : x - f.r, f.pow)), 1);
const sketchZeros = fs => { const zs = []; fs.forEach(f => { if (f.k) zs.push(-f.k, f.k); else zs.push(f.r); }); return zs.sort((p, q) => p - q); };
// One hump towering over another cannot be drawn as a readable rough sketch, so those are re-rolled.
function evenEnough(fs) { const h = humpsOf(sketchFn(fs), sketchZeros(fs)); return Math.max(...h) <= 12 * Math.min(...h); }
function genSketch(R, row) {
  let fs = sketchFactors(R, row); for (let i = 0; i < 200 && !evenEnough(fs); i++) fs = sketchFactors(R, row);
  fs.sort((p, q) => (q.r === 0 && !q.k ? 1 : 0) - (p.r === 0 && !p.k ? 1 : 0));   // a plain x (or x^2) factor is written first
  const fn = sketchFn(fs);
  const deg = fs.reduce((s, f) => s + (f.k ? 2 : f.pow), 0), negs = fs.filter(f => f.neg), pos = negs.length % 2 === 0, even = deg % 2 === 0;
  const zeros = []; fs.forEach(f => { if (f.k) zeros.push({ x: -f.k, mult: 1 }, { x: f.k, mult: 1 }); else zeros.push({ x: f.r, mult: f.pow }); }); zeros.sort((p, q) => p.x - q.x);
  const bounce = zeros.filter(z => z.mult === 2), cross = zeros.filter(z => z.mult === 1), turns = zeros.length - 1 + bounce.length;
  const left = pos === even ? INF : NINF, right = pos ? INF : NINF, eqs = arr => T('x = ' + arr.map(z => z.x).join(',\\ '));
  const touch = bounce.length === 0 ? 'Crosses the x-axis at every zero' : 'Bounces at ' + eqs(bounce) + (cross.length ? ', crosses at ' + eqs(cross) : '');
  const expo = fs.map(f => f.k ? 2 : f.pow);
  const steps = ['Zeros: set each factor equal to 0. ' + eqs(zeros) + '.',
    'Degree: add the exponents of the factors, ' + T(expo.join(' + ') + ' = ' + deg) + ' (' + (even ? 'even' : 'odd') + '). Leading coefficient: ' + (negs.length ? 'negative, because of ' + list(negs.map(f => T(linTex(f.r, true)))) + '.' : 'positive.'),
    (even ? 'Even degree, so both ends go the same direction: ' + (pos ? 'up' : 'down') + '.' : 'Odd degree, so the ends go opposite directions: ' + (pos ? 'down on the left and up on the right' : 'up on the left and down on the right') + '.'),
    bounce.length ? list(bounce.map(z => T(linTex(z.x, false) + '^2'))) + ' is squared (even multiplicity), so the graph touches the x-axis and turns around at ' + eqs(bounce) + '. It crosses at the other zeros.' : 'Every factor appears once (odd multiplicity), so the graph crosses the x-axis at each zero.',
    'Turns: one between each pair of neighboring zeros' + (bounce.length ? ', plus one at each bounce' : '') + ', for ' + turns + ' in all.'];
  return { q: 'Provide a rough sketch of the graph of ' + T('f(x) = ' + fs.map(facTex).join('')) + '.',
    a: 'Zeros: ' + eqs(zeros) + '\nTurns: ' + turns + '\n' + touch + '\nEnds: ' + T('{\\lim_{x \\to -\\infty} f(x) = ' + left + '}') + ', ' + T('{\\lim_{x \\to \\infty} f(x) = ' + right + '}'), steps,
    strategy: 'Plot the zeros, set the two ends, then connect them, crossing or bouncing at each zero.', fig: { kind: 'sketch', fn, zeros, left, right }, check: { type: 'sketch', fs, zeros, turns, left, right, deg } };
}

/* ---------- column 5: Concepts & Strategy ---------- */
const CONCEPTS = [
  [
    { q: 'What is the degree of a polynomial? State the degree of ' + T('f(x) = 4x^3 - 7x^5 + 2') + '.', a: 'The largest exponent on the variable. Here the degree is 5.', steps: ['The exponents are 3, 5, and 0.', 'The largest is 5, even though that term is not written first.'], strategy: 'Look for the largest exponent, not the first one.' },
    { q: 'What is the leading coefficient of a polynomial? State it for ' + T('f(x) = -2x^4 + 5x - 1') + '.', a: 'The coefficient of the term with the largest exponent. Here it is ' + T('-2') + '.', steps: ['The term with the largest exponent is ' + T('-2x^4') + '.', 'Its coefficient, including the sign, is ' + T('-2') + '.'], strategy: 'The sign belongs to the coefficient.' },
    { q: 'What is a zero of a function, and what does it look like on the graph?', a: 'An x-value that makes ' + T('f(x) = 0') + '. On the graph it is an x-intercept.', steps: ['At a zero the output is 0, so the point is on the x-axis.'], strategy: 'Zeros, x-intercepts, and solutions of ' + T('f(x) = 0') + ' are the same x-values.' },
  ],
  [
    { q: 'What is the difference between a relative maximum and a relative minimum?', a: 'A relative maximum is the top of a hill: higher than the points near it. A relative minimum is the bottom of a valley: lower than the points near it.', steps: ['At a relative maximum the graph changes from increasing to decreasing.', 'At a relative minimum it changes from decreasing to increasing.'], strategy: 'Hills are maxima, valleys are minima.' },
    { q: 'What does it mean for a function to be increasing on an interval?', a: 'As x increases, the y-values increase. Reading left to right, the graph rises.', steps: ['Always read a graph from left to right.', 'Rising means increasing; falling means decreasing.'], strategy: 'Left to right, like reading a sentence.' },
    { q: 'What does the end behavior of a function describe?', a: 'What happens to ' + T('f(x)') + ' as ' + T('x \\to -\\infty') + ' (far left) and as ' + T('x \\to \\infty') + ' (far right).', steps: ['It tells whether each end of the graph rises or falls.'], strategy: 'Two ends, two limits.' },
    { q: 'A relative extremum is written as a point ' + T('(x, y)') + '. What does each coordinate tell you?', a: 'x tells where the extremum happens. y is the minimum or maximum value.', steps: ['Example: a relative minimum at ' + T('(4, -2)') + ' means the lowest nearby output is ' + T('-2') + ', and it happens at ' + T('x = 4') + '.'], strategy: 'x is the where, y is the how high or how low.' },
  ],
  [
    { q: 'When you write the intervals where a function is increasing or decreasing, do you use x-values or y-values? Why?', a: 'x-values. The intervals tell where along the x-axis the graph is rising or falling.', steps: ['Read the graph from left to right.', 'Each interval starts and ends at the x-coordinate of a turning point, or at ' + T('-\\infty') + ' or ' + T('\\infty') + '.'], strategy: 'Intervals live on the x-axis.' },
    { q: 'Which two features of a polynomial’s equation decide its end behavior?', a: 'Whether the degree is even or odd, and the sign of the leading coefficient.', steps: ['Even degree: both ends go the same direction. Odd degree: the ends go opposite directions.', 'Positive leading coefficient: the right end rises. Negative: the right end falls.'], strategy: 'Only the leading term matters at the ends.' },
    { q: 'Why do increasing and decreasing intervals use parentheses at a turning point?', a: 'At the turning point the graph is changing direction, so it is neither increasing nor decreasing there. That x-value is left out.', steps: ['Example: increasing on ' + T('(-\\infty,\\ 3)') + ' and decreasing on ' + T('(3,\\ \\infty)') + '.', T('-\\infty') + ' and ' + T('\\infty') + ' always get parentheses too.'], strategy: 'Parentheses mean the endpoint is not included.' },
    { q: 'How do you find the zeros of a polynomial that is already factored, such as ' + T('f(x) = x(x - 3)(x + 2)') + '?', a: 'Set each factor equal to 0 and solve: ' + T('x = 0,\\ 3,\\ -2') + '.', steps: ['A product is 0 only when one of its factors is 0.', T('x = 0') + ', ' + T('x - 3 = 0') + ', ' + T('x + 2 = 0') + '.'], strategy: 'The zero of ' + T('(x - r)') + ' is ' + T('r') + ': the sign flips.' },
  ],
  [
    { q: 'For ' + T('f(x) = (x - 2)^2(x + 5)') + ', at which zero does the graph cross the x-axis and at which does it bounce? Why?', a: 'It crosses at ' + T('x = -5') + ' and bounces at ' + T('x = 2') + '.', steps: [T('(x + 5)') + ' appears once: odd multiplicity, so the graph crosses.', T('(x - 2)') + ' appears twice: even multiplicity, so the graph touches the x-axis and turns around.'], strategy: 'Odd multiplicity crosses. Even multiplicity bounces.' },
    { q: 'What is the multiplicity of a zero? Give the multiplicity of each zero of ' + T('f(x) = x^3(x - 4)^2') + '.', a: 'The number of times its factor appears. ' + T('x = 0') + ' has multiplicity 3 and ' + T('x = 4') + ' has multiplicity 2.', steps: ['The exponent on a factor is the multiplicity of its zero.'], strategy: 'Read multiplicity from the exponent on the factor.' },
    { q: 'Without multiplying it out, how do you find the degree of ' + T('f(x) = x(x - 3)(x + 2)^2') + '?', a: 'Add the exponents of the factors: ' + T('1 + 1 + 2 = 4') + '.', steps: ['Each factor contributes its exponent to the largest power of x.', T('x \\cdot x \\cdot x^2 = x^4') + '.'], strategy: 'In factored form, the degree is the sum of the exponents.' },
    { q: 'Without multiplying it out, how can you tell the sign of the leading coefficient of ' + T('f(x) = (-x + 3)(x - 2)(x + 2)') + '?', a: 'Multiply the x-coefficients of the factors: ' + T('(-1)(1)(1) = -1') + ', so it is negative.', steps: ['The leading term comes from multiplying the x-term of every factor: ' + T('(-x)(x)(x) = -x^3') + '.'], strategy: 'Count the factors with a negative x. An odd count makes the leading coefficient negative.' },
  ],
  [
    { q: 'Describe the end behavior of ' + T('f(x) = -x(x - 1)^2(x + 3)') + ' without multiplying it out. Explain.', a: limL(NINF) + '\n' + limR(NINF), steps: ['Degree: ' + T('1 + 2 + 1 = 4') + ', which is even, so both ends go the same direction.', 'Leading coefficient: ' + T('-1') + ', which is negative, so both ends fall.'], strategy: 'Find the degree and the sign of the leading coefficient straight from the factors.' },
    { q: 'Why does the graph of a polynomial bounce off the x-axis at a zero of even multiplicity instead of crossing it?', a: 'A factor raised to an even power is never negative, so the function does not change sign at that zero. The graph stays on the same side of the x-axis.', steps: ['Example: ' + T('(x - 2)^2') + ' is positive just left of 2 and just right of 2.', 'With no sign change, the graph touches the axis and turns back.'], strategy: 'Crossing needs a sign change. An even power cannot give one.' },
    { q: 'Two students sketch ' + T('f(x) = (x + 1)(x - 3)^2') + '. One draws the graph crossing the x-axis at ' + T('x = 3') + '. The other draws it touching and turning around there. Who is right, and what happens at ' + T('x = -1') + '?', a: 'The second student. The graph bounces at ' + T('x = 3') + ' and crosses at ' + T('x = -1') + '.', steps: [T('(x - 3)^2') + ' has even multiplicity, so the graph touches and turns around at ' + T('x = 3') + '.', T('(x + 1)') + ' has odd multiplicity, so the graph crosses at ' + T('x = -1') + '.'], strategy: 'Check the exponent on each factor before you draw through a zero.' },
    { q: 'The leading term of ' + T('f(x) = 3x^2 - 5x^4 + x') + ' is not written first. Describe the end behavior, and explain why only one term matters.', a: limL(NINF) + '\n' + limR(NINF) + '\nThe term with the largest exponent, ' + T('-5x^4') + ', outgrows all the others.', steps: ['Leading term: ' + T('-5x^4') + '. Even degree and a negative leading coefficient, so both ends fall.', 'Far from the origin, ' + T('x^4') + ' is much larger than ' + T('x^2') + ' or ' + T('x') + '.'], strategy: 'Put the polynomial in standard form in your head before you decide.' },
  ],
];

/* ---------- rendering ---------- */
function tex(str) {
  const k = window.katex;
  const parts = String(str).split(/(\\\([\s\S]+?\\\))/g);
  return React.createElement(React.Fragment, null, ...parts.map((p, i) => {
    if (p.startsWith('\\(') && p.endsWith('\\)')) {
      const body = p.slice(2, -2);
      if (!k) return React.createElement('span', { key: i }, body);
      return React.createElement('span', { key: i, dangerouslySetInnerHTML: { __html: k.renderToString(body, { throwOnError: false }) } });
    }
    return p;
  }));
}
// Answer on the question screen. A Rough Sketch answer is a judging checklist, and the "accept within 0.2"
// reminder is set smaller than the answer it belongs to. The printed key uses the plain text.
function answerEl(str) {
  const lines = String(str).split('\n');
  if (lines[0].startsWith('Zeros:')) return e('div', { style: { display: 'inline-block', textAlign: 'left', fontSize: '.62em', lineHeight: 1.4, textShadow: '2px 2px 0 var(--jp-ink)' } }, ...lines.map((l, i) => e('div', { key: i, style: { display: 'flex', gap: '.5em' } }, e('span', { 'aria-hidden': 'true', style: { color: 'var(--jp-accent2)' } }, '✓'), e('span', null, tex(l)))));
  const note = lines[lines.length - 1] === TOL ? lines.pop() : null;
  return e(React.Fragment, null, tex(lines.join('\n')), note ? e('div', { key: 'note', style: { fontFamily: 'var(--jp-font)', fontSize: '.42em', fontWeight: 400, color: 'var(--jp-muted)', textShadow: 'none', marginTop: '.4em' } }, note) : null);
}
// The player passes the reveal stage: 0 while the team is working, 1 or more once the answer is showing.
// The printed key passes no stage and no showParent, so it always gets the full figure.
function fig(it, o) {
  if (!it.fig) return null;
  const stage = o && typeof o.stage === 'number' ? o.stage : (o && 'showParent' in o ? 0 : 2);
  if (it.fig.kind === 'sketch') return stage >= 1 ? sketchGraph(it.fig) : null;
  return gridGraph(it.fig, stage >= 1);
}

function buildCategories(seeds) {
  const gens = [genEnd, genExtrema, genIncDec, genSketch, (R, row) => R.pick(CONCEPTS[row])];
  return CATS.map((name, ci) => ({ name, items: VALUES.map((_, ri) => gens[ci](mk(rngFrom(seeds[ci * 5 + ri])), ri)) }));
}

  return { id: 'polynomial-characteristics', title: 'Characteristics of Polynomial Functions and Their Graphs', storageKey: 'polyCharJeopardy.v1', values: VALUES, seedCount: 25, defaultTimer: 144, build: seeds => buildCategories(seeds), tex, answerEl, fig, extraTime: ci => ci === 3 ? 60 : 0 };
};
