// The night train: map, track, stations, the train itself, scene routing and the tour.
{
const svg = document.getElementById('map');
const rc = rough.svg(svg);
const NS = 'http://www.w3.org/2000/svg';
const CHALK = '#efe7d6', SOFT = '#8fa39b', DIM = '#4f6a66', LAMP = '#ffc95e', SIGNAL = '#ff6b4a', BED = '#18393a', DEEP = '#0b1d1e';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ink = (o = {}) => ({ stroke: CHALK, strokeWidth: 1.5, roughness: 1.2, bowing: 1.1, ...o });

const el = (name, attrs = {}, parent) => {
  const n = document.createElementNS(NS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
};
const label = (parent, x, y, s, cls = 'label', anchor = 'middle') => {
  const t = el('text', { x, y, class: cls, 'text-anchor': anchor }, parent); t.textContent = s; return t;
};
// small seeded random so the town looks the same on every visit
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const G = id => document.getElementById(id);
const skyG = G('sky'), groundG = G('ground'), railG = G('rails'), stG = G('stations'), smokeG = G('smoke'), trainG = G('train');

// ---------- the track ----------
const trackPts = [[-60, 345], [95, 325], [260, 300], [470, 328], [680, 292], [900, 320], [1110, 286], [1320, 304], [1470, 372], [1525, 500], [1462, 612], [1300, 682], [1090, 700], [880, 670], [660, 702], [450, 682], [250, 702], [70, 690]];
function catmull(pts) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return d;
}
const trackPath = el('path', { d: catmull(trackPts), fill: 'none', stroke: 'none' }, railG);
const L = trackPath.getTotalLength();
const at = s => {
  s = Math.max(0, Math.min(L, s));
  const p = trackPath.getPointAtLength(s), q = trackPath.getPointAtLength(Math.min(L, s + 1)), r = trackPath.getPointAtLength(Math.max(0, s - 1));
  return { x: p.x, y: p.y, a: Math.atan2(q.y - r.y, q.x - r.x) };
};
const samples = [];
for (let s = 0; s <= L; s += 6) samples.push({ s, ...at(s) });
const nearest = (x, y) => samples.reduce((b, p) => (Math.hypot(p.x - x, p.y - y) < Math.hypot(b.x - x, b.y - y) ? p : b)).s;

function railsAlong(path, len, opts = {}) {
  const g = el('g', {}, railG);
  const pts = [];
  for (let s = 0; s <= len; s += opts.step || 10) { const p = path.getPointAtLength(s), q = path.getPointAtLength(Math.min(len, s + 1)), r = path.getPointAtLength(Math.max(0, s - 1)); pts.push([p.x, p.y, Math.atan2(q.y - r.y, q.x - r.x)]); }
  g.appendChild(rc.curve(pts.map(([x, y]) => [x, y]), { stroke: BED, strokeWidth: 26, roughness: .4 }));
  pts.forEach(([x, y, a], i) => {
    if (i % 2) return;
    const nx = -Math.sin(a) * 11, ny = Math.cos(a) * 11, j = (rnd() - .5) * 2;
    el('line', { x1: x - nx + j, y1: y - ny, x2: x + nx, y2: y + ny + j, stroke: DIM, 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
  });
  for (const side of [-5.5, 5.5]) {
    g.appendChild(rc.curve(pts.map(([x, y, a]) => [x - Math.sin(a) * side, y + Math.cos(a) * side]), ink({ strokeWidth: 1.4, roughness: .7, bowing: .4 })));
  }
  return g;
}

// ---------- sky ----------
for (let i = 0; i < 90; i++) {
  const x = rnd() * 1600, y = rnd() * 230 + (rnd() < .25 ? rnd() * 160 : 0);
  if (y > 230 && x < 1400) continue;
  const big = rnd() < .12;
  const c = el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: big ? 1.9 : 1 + rnd() * .5, fill: CHALK, class: 'star' }, skyG);
  c.style.animationDelay = (rnd() * 6).toFixed(2) + 's';
  c.style.animationDuration = (3 + rnd() * 4).toFixed(2) + 's';
  if (big) { el('line', { x1: x - 5, y1: y, x2: x + 5, y2: y, stroke: CHALK, 'stroke-width': .7, opacity: .7 }, skyG); el('line', { x1: x, y1: y - 5, x2: x, y2: y + 5, stroke: CHALK, 'stroke-width': .7, opacity: .7 }, skyG); }
}
// moon
el('circle', { cx: 1440, cy: 120, r: 120, fill: 'url(#moonglow)' }, skyG);
skyG.appendChild(rc.circle(1440, 120, 64, ink({ fill: '#efe7d6', fillStyle: 'solid', strokeWidth: 1.2 })));
el('circle', { cx: 1462, cy: 108, r: 31, fill: '#0f2526' }, skyG);
// a shooting star, once in a while
const shoot = el('line', { x1: 0, y1: 0, x2: 60, y2: 18, stroke: CHALK, 'stroke-width': 1.4, 'stroke-linecap': 'round', class: 'shoot' }, skyG);
shoot.style.transform = 'translate(980px,40px)';
// clouds
[[260, 120, 1], [980, 80, .8], [1210, 190, .7]].forEach(([x, y, k]) => {
  skyG.appendChild(rc.curve([[x, y], [x + 40 * k, y - 14 * k], [x + 90 * k, y - 4 * k], [x + 150 * k, y - 12 * k], [x + 200 * k, y]], { stroke: DIM, strokeWidth: 1.3, roughness: 1.4 }));
});

// ---------- ground: hills, Gwalior fort, river, town, trees ----------
// distant hills along the horizon
groundG.appendChild(rc.curve([[600, 236], [760, 214], [900, 238], [1040, 222], [1180, 246]], { stroke: DIM, strokeWidth: 1.3, roughness: 1.3 }));
// Gwalior fort on its hill, behind the first station
(() => {
  const g = el('g', { class: 'fort' }, groundG);
  g.setAttribute('transform', 'translate(-110,196)');
  g.appendChild(rc.polygon([[150, 248], [176, 214], [330, 214], [356, 248]], ink({ stroke: SOFT, fill: '#163334', fillStyle: 'solid', strokeWidth: 1.2 })));
  g.appendChild(rc.rectangle(180, 186, 146, 28, ink({ stroke: SOFT, fill: '#18393a', fillStyle: 'hachure', hachureGap: 6, strokeWidth: 1.2 })));
  [196, 236, 276, 312].forEach((x, i) => {
    g.appendChild(rc.rectangle(x - 9, 166, 18, 22, ink({ stroke: SOFT, strokeWidth: 1.1 })));
    g.appendChild(rc.arc(x, 167, 20, 20, Math.PI, Math.PI * 2, false, ink({ stroke: SOFT, strokeWidth: 1.1 })));
    if (i % 2 === 0) el('rect', { x: x - 3, y: 174, width: 6, height: 8, fill: LAMP, class: 'win', opacity: .85 }, g);
  });
  for (let x = 186; x < 322; x += 12) el('rect', { x, y: 200, width: 5, height: 6, fill: LAMP, opacity: rnd() < .4 ? .8 : .15 }, g);
})();

// river with a bridge where the line crosses it
const river = [[-30, 478], [200, 462], [430, 492], [720, 458], [1000, 490], [1250, 456], [1500, 478], [1640, 452]];
groundG.appendChild(rc.curve(river, { stroke: '#163f45', strokeWidth: 34, roughness: .6 }));
groundG.appendChild(rc.curve(river.map(([x, y]) => [x, y - 9]), { stroke: '#3c6f73', strokeWidth: 1.1, roughness: 1.6 }));
groundG.appendChild(rc.curve(river.map(([x, y]) => [x + 10, y + 9]), { stroke: '#3c6f73', strokeWidth: 1, roughness: 1.9 }));
// moon on the water
for (let i = 0; i < 5; i++) el('line', { x1: 1290 - i * 6, y1: 452 + i * 6, x2: 1330 + i * 4, y2: 452 + i * 6, stroke: CHALK, 'stroke-width': 1.4, opacity: .55 - i * .08, class: 'ripple' }, groundG);
// bridge
{ const bp = at(nearest(1525, 470)); groundG.appendChild(rc.rectangle(bp.x - 36, bp.y - 30, 72, 60, ink({ fill: '#2a4646', fillStyle: 'hachure', hachureGap: 5, strokeWidth: 1.2 })));
  [-26, -9, 9, 26].forEach(d => groundG.appendChild(rc.line(bp.x + d, bp.y + 30, bp.x + d, bp.y + 48, ink({ strokeWidth: 1, stroke: SOFT })))); }

// the little town between the two lines, lights on
const houses = [[330, 412], [395, 404], [560, 420], [610, 414], [790, 404], [850, 410], [1040, 420], [330, 532], [470, 540], [1120, 536], [1390, 530]];
houses.forEach(([x, y], i) => {
  const w = 26 + (i % 3) * 6, h = 18 + (i % 2) * 6;
  groundG.appendChild(rc.rectangle(x - w / 2, y - h, w, h, ink({ stroke: SOFT, strokeWidth: 1, fill: '#163334', fillStyle: 'solid' })));
  groundG.appendChild(rc.polygon([[x - w / 2 - 4, y - h], [x, y - h - 13], [x + w / 2 + 4, y - h]], ink({ stroke: SOFT, strokeWidth: 1, fill: i % 5 === 0 ? '#5a3a31' : '#1d4142', fillStyle: 'hachure', hachureGap: 4 })));
  const lit = rnd() < .7;
  const win = el('rect', { x: x - 4, y: y - h + 5, width: 8, height: 7, fill: lit ? LAMP : DIM, class: lit ? 'win' : '' }, groundG);
  if (lit) { win.style.animationDelay = (rnd() * 9).toFixed(1) + 's'; el('circle', { cx: x, cy: y - h + 9, r: 18, fill: 'url(#glow)', opacity: .5 }, groundG); }
});
// trees
const treeSpots = [[490, 396], [700, 400], [960, 390], [1180, 540], [260, 540], [1580, 640], [1570, 300], [40, 830], [300, 800], [560, 830], [1140, 800], [1300, 850], [1500, 790], [1420, 900], [980, 905], [200, 910]];
treeSpots.forEach(([x, y], i) => {
  groundG.appendChild(rc.line(x, y + 10, x, y + 24, ink({ strokeWidth: 1.2, stroke: SOFT })));
  groundG.appendChild(rc.circle(x, y, 26 + (i % 3) * 6, ink({ stroke: SOFT, strokeWidth: 1.1, fill: '#1f4a3f', fillStyle: 'cross-hatch', hachureGap: 5, fillWeight: .6 })));
});
// fireflies
for (let i = 0; i < 18; i++) {
  const c = el('circle', { cx: (rnd() * 1500 + 50).toFixed(0), cy: (rnd() * 380 + 400).toFixed(0), r: 1.6, fill: LAMP, class: 'fly' }, groundG);
  c.style.animationDelay = (rnd() * 8).toFixed(2) + 's'; c.style.animationDuration = (5 + rnd() * 6).toFixed(2) + 's';
}

// ---------- rails ----------
railsAlong(trackPath, L);
// buffer stop at the end of the line
{ const e = at(L - 4); railG.appendChild(rc.rectangle(e.x - 16, e.y - 12, 12, 24, ink({ fill: SIGNAL, fillStyle: 'hachure', hachureGap: 3 }))); }

// the siding: PRs waiting at a signal, branching off near llm4s Junction
const stOf = id => window.STATIONS.find(s => s.id === id);
const jS = nearest(stOf('llm4s').x + 80, stOf('llm4s').y);
const jP = at(jS);
const sidingPts = [[jP.x, jP.y], [jP.x + 40, jP.y + 40], [jP.x + 100, jP.y + 84], [jP.x + 180, jP.y + 104], [jP.x + 255, jP.y + 108]];
const sidingPath = el('path', { d: catmull(sidingPts), fill: 'none', stroke: 'none' }, railG);
const SL = sidingPath.getTotalLength();
const sidingG = el('g', { class: 'station siding', tabindex: 0, role: 'button', 'aria-label': `The siding: ${window.REVIEW.reduce((t, r) => t + r.n, 0)} pull requests in review`, 'data-scene': 'siding' }, stG);
sidingG.appendChild(railsAlong(sidingPath, SL, { step: 10 }));
{
  const e = sidingPath.getPointAtLength(SL);
  sidingG.appendChild(rc.rectangle(e.x + 2, e.y - 12, 10, 24, ink({ fill: SIGNAL, fillStyle: 'hachure', hachureGap: 3 })));
  // the signal: red lamp, waiting
  const sx = e.x + 34, sy = e.y + 8;
  sidingG.appendChild(rc.line(sx, sy, sx, sy - 40, ink()));
  sidingG.appendChild(rc.rectangle(sx - 9, sy - 64, 18, 28, ink({ fill: DEEP, fillStyle: 'solid' })));
  el('circle', { cx: sx, cy: sy - 57, r: 4.5, fill: SIGNAL, class: 'sig-red' }, sidingG);
  el('circle', { cx: sx, cy: sy - 44, r: 4.5, fill: '#2b3a36' }, sidingG);
  el('circle', { cx: sx, cy: sy - 57, r: 22, fill: SIGNAL, opacity: .12 }, sidingG);
  // wagons, one per repo with open pull requests
  const wag = window.REVIEW, gap = Math.min(66, (SL - 40) / wag.length);
  wag.forEach((r, i) => {
    const s = SL - 30 - i * gap, p = sidingPath.getPointAtLength(s), q = sidingPath.getPointAtLength(s + 1);
    let a = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
    if (Math.cos(a * Math.PI / 180) < 0) a += 180;
    const w = el('g', { transform: `translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) rotate(${a.toFixed(1)})` }, sidingG);
    const hw = Math.min(28, gap / 2 - 3);
    w.appendChild(rc.rectangle(-hw, -28, hw * 2, 22, ink({ fill: i % 2 ? '#2f4f4c' : '#3b4b3d', fillStyle: 'solid', strokeWidth: 1.3 })));
    w.appendChild(rc.circle(-hw + 10, -4, 8, ink({ strokeWidth: 1.2, fill: DEEP, fillStyle: 'solid' })));
    w.appendChild(rc.circle(hw - 10, -4, 8, ink({ strokeWidth: 1.2, fill: DEEP, fillStyle: 'solid' })));
    label(w, 0, -11, r.n, 'wagon-n');
  });
  label(sidingG, e.x + 48, e.y + 30, `${window.REVIEW.reduce((t, r) => t + r.n, 0)} in review`, 'label small', 'start');
}

// ---------- stations ----------
const kinds = {
  shed(g) { // the Engine Shed: two arched bays, an engine asleep in one
    g.appendChild(rc.rectangle(-66, -56, 132, 56, ink({ fill: '#1d4142', fillStyle: 'solid' })));
    g.appendChild(rc.path('M-72 -56 Q-36 -96 0 -60 Q36 -96 72 -56 Z', ink({ fill: '#5a3a31', fillStyle: 'hachure', hachureGap: 4 })));
    g.appendChild(rc.rectangle(-8, -98, 16, 20, ink({ fill: DEEP, fillStyle: 'solid', strokeWidth: 1.1 })));
    [-32, 32].forEach((x, i) => {
      g.appendChild(rc.path(`M${x - 24} 0 L${x - 24} -30 Q${x} -52 ${x + 24} -30 L${x + 24} 0`, ink({ fill: i ? LAMP : DEEP, fillStyle: 'solid', strokeWidth: 1.2 })));
      for (let k = -16; k <= 16; k += 8) el('line', { x1: x + k, y1: -34, x2: x + k, y2: 0, stroke: i ? '#d89f3a' : '#22403f', 'stroke-width': 1 }, g);
    });
    // a sleeping engine peeking out of the lit bay
    g.appendChild(rc.rectangle(14, -22, 36, 18, ink({ fill: '#24413f', fillStyle: 'solid', strokeWidth: 1.1 })));
    el('circle', { cx: 48, cy: -14, r: 3, fill: '#ffe3a1' }, g);
    label(g, 66, -102, 'z', 'zz').setAttribute('class', 'zz');
    label(g, 78, -116, 'z', 'zz').setAttribute('class', 'zz z2');
  },
  scanner(g) { // Kubescape: a watchtower with a sweeping searchlight
    const beam = el('g', { class: 'beam' }, g);
    el('path', { d: 'M0 -92 L-120 -150 L-110 -118 Z', fill: 'url(#beamfill)', opacity: .9 }, beam);
    if (!reduce) el('animateTransform', { attributeName: 'transform', type: 'rotate', values: '-18 0 -92; 22 0 -92; -18 0 -92', dur: '7s', repeatCount: 'indefinite' }, beam);
    g.appendChild(rc.line(-22, 0, -12, -70, ink({ strokeWidth: 1.4 })));
    g.appendChild(rc.line(22, 0, 12, -70, ink({ strokeWidth: 1.4 })));
    g.appendChild(rc.line(-18, -24, 16, -48, ink({ strokeWidth: .9, stroke: SOFT })));
    g.appendChild(rc.line(18, -24, -16, -48, ink({ strokeWidth: .9, stroke: SOFT })));
    g.appendChild(rc.rectangle(-24, -96, 48, 28, ink({ fill: '#1d4142', fillStyle: 'solid' })));
    g.appendChild(rc.polygon([[-30, -96], [0, -114], [30, -96]], ink({ fill: '#2a4f4d', fillStyle: 'hachure', hachureGap: 4 })));
    el('rect', { x: -16, y: -90, width: 32, height: 14, fill: LAMP, class: 'win' }, g);
    el('circle', { cx: 0, cy: -92, r: 4, fill: '#ffe3a1' }, g);
    label(g, 0, -60, '26', 'sign-n');
    // a small shield on the side: it's a security scanner
    g.appendChild(rc.path('M34 -40 L50 -46 L66 -40 Q66 -16 50 -8 Q34 -16 34 -40 Z', ink({ fill: '#2f6f55', fillStyle: 'solid', strokeWidth: 1.2 })));
    el('path', { d: 'M43 -28 l5 5 l9 -11', stroke: CHALK, 'stroke-width': 2.2, fill: 'none', 'stroke-linecap': 'round' }, g);
  },
  adk(g) { // Google ADK: an agents' office, flag up because the fix landed
    el('circle', { cx: 0, cy: -48, r: 74, class: 'halo' }, g);
    g.appendChild(rc.rectangle(-52, -62, 104, 62, ink({ fill: '#1d4142', fillStyle: 'solid' })));
    g.appendChild(rc.rectangle(-58, -72, 116, 12, ink({ fill: '#2a4f4d', fillStyle: 'solid' })));
    [['#7fb0f0', -36], [SIGNAL, -14], [LAMP, 8], ['#7fd1a6', 30]].forEach(([c, x]) => el('rect', { x, y: -50, width: 14, height: 14, fill: c, class: 'win' }, g));
    g.appendChild(rc.rectangle(-9, -24, 18, 24, ink({ strokeWidth: 1 })));
    // two little agents passing a note
    el('circle', { cx: -34, cy: -18, r: 5, fill: CHALK }, g); el('rect', { x: -39, y: -13, width: 10, height: 11, rx: 3, fill: CHALK }, g);
    el('circle', { cx: 34, cy: -18, r: 5, fill: CHALK }, g); el('rect', { x: 29, y: -13, width: 10, height: 11, rx: 3, fill: CHALK }, g);
    el('rect', { x: -6, y: -34, width: 10, height: 7, fill: LAMP, class: 'note-pass' }, g);
    // the flag on the roof
    g.appendChild(rc.line(40, -72, 40, -116, ink({ strokeWidth: 1.4 })));
    const f = el('g', { class: 'flag' }, g);
    f.appendChild(rc.path('M40 -116 L74 -108 L40 -98 Z', ink({ fill: LAMP, fillStyle: 'solid', strokeWidth: 1.2 })));
    label(g, -16, -84, 'merged', 'sign-n small-n');
  },
  fort(g) { // unused: a station house with a clock
    g.appendChild(rc.rectangle(-56, -58, 112, 58, ink({ fill: '#1d4142', fillStyle: 'solid' })));
    g.appendChild(rc.polygon([[-64, -58], [0, -92], [64, -58]], ink({ fill: '#5a3a31', fillStyle: 'hachure', hachureGap: 4 })));
    g.appendChild(rc.circle(0, -70, 16, ink({ fill: CHALK, fillStyle: 'solid', strokeWidth: 1.1 })));
    el('path', { d: 'M0 -70 L0 -76 M0 -70 L4 -68', stroke: DEEP, 'stroke-width': 1.4, fill: 'none' }, g);
    [-36, -12, 12, 36].forEach(x => { g.appendChild(rc.arc(x, -34, 14, 18, Math.PI, Math.PI * 2, false, ink({ strokeWidth: 1 }))); el('rect', { x: x - 6, y: -34, width: 12, height: 14, fill: LAMP, class: 'win' }, g); });
    g.appendChild(rc.rectangle(-8, -18, 16, 18, ink({ strokeWidth: 1 })));
  },
  trophy(g) {
    g.appendChild(rc.rectangle(-34, -42, 68, 42, ink({ fill: '#1d4142', fillStyle: 'solid' })));
    g.appendChild(rc.polygon([[-40, -42], [0, -60], [40, -42]], ink({ fill: '#2a4f4d', fillStyle: 'hachure', hachureGap: 4 })));
    // the cup on the roof
    g.appendChild(rc.path('M-12 -86 L12 -86 Q12 -68 0 -66 Q-12 -68 -12 -86 Z', ink({ fill: LAMP, fillStyle: 'solid', stroke: CHALK })));
    g.appendChild(rc.line(0, -66, 0, -60, ink()));
    g.appendChild(rc.arc(-14, -80, 10, 10, Math.PI / 2, Math.PI * 1.5, false, ink({ strokeWidth: 1 })));
    g.appendChild(rc.arc(14, -80, 10, 10, -Math.PI / 2, Math.PI / 2, false, ink({ strokeWidth: 1 })));
    el('rect', { x: -22, y: -30, width: 12, height: 12, fill: LAMP, class: 'win' }, g);
    el('rect', { x: 10, y: -30, width: 12, height: 12, fill: LAMP, class: 'win' }, g);
    // the rating tower
    g.appendChild(rc.polygon([[52, 0], [60, -96], [70, -96], [78, 0]], ink({ strokeWidth: 1.2 })));
    for (let y = -84; y < 0; y += 18) g.appendChild(rc.line(56, y + 18, 74, y, ink({ strokeWidth: .9, stroke: SOFT })));
    el('circle', { cx: 65, cy: -102, r: 5, fill: '#7fd1a6', class: 'blink' }, g);
  },
  booth(g) { // InterVue: an interview booth with a speech bubble
    g.appendChild(rc.rectangle(-34, -56, 68, 56, ink({ fill: '#1d4142', fillStyle: 'solid' })));
    g.appendChild(rc.rectangle(-40, -64, 80, 10, ink({ fill: '#5a3a31', fillStyle: 'solid' })));
    el('rect', { x: -22, y: -46, width: 44, height: 24, fill: LAMP, class: 'win' }, g);
    el('circle', { cx: -6, cy: -36, r: 5, fill: DEEP }, g); el('rect', { x: -12, y: -31, width: 12, height: 9, fill: DEEP }, g);
    el('circle', { cx: 8, cy: -36, r: 5, fill: DEEP }, g); el('rect', { x: 2, y: -31, width: 12, height: 9, fill: DEEP }, g);
    const b = el('g', { class: 'bob' }, g);
    b.appendChild(rc.path('M18 -94 Q18 -112 44 -112 Q70 -112 70 -94 Q70 -78 44 -78 L34 -78 L26 -70 L28 -79 Q18 -82 18 -94 Z', ink({ fill: CHALK, fillStyle: 'solid', strokeWidth: 1.2 })));
    label(b, 44, -88, 'why?', 'bubble');
  },
  stall(g) { // Nova: a market stall and a cart
    g.appendChild(rc.rectangle(-40, -44, 80, 44, ink({ fill: '#1d4142', fillStyle: 'solid' })));
    for (let i = 0; i < 5; i++) g.appendChild(rc.polygon([[-46 + i * 18.4, -44], [-46 + (i + 1) * 18.4, -44], [-46 + (i + 1) * 18.4 - 2, -66], [-46 + i * 18.4 + 2, -66]], ink({ strokeWidth: 1, fill: i % 2 ? CHALK : SIGNAL, fillStyle: i % 2 ? 'solid' : 'hachure', hachureGap: 3 })));
    for (let i = 0; i < 6; i++) el('circle', { cx: -30 + i * 12, cy: -24, r: 4.5, fill: [LAMP, SIGNAL, '#7fd1a6'][i % 3] }, g);
    g.appendChild(rc.line(-38, -16, 38, -16, ink({ strokeWidth: 1 })));
    const c = el('g', { class: 'cart', transform: 'translate(64,0)' }, g);
    c.appendChild(rc.path('M-16 -26 L-12 -10 L12 -10 L16 -24 Z', ink({ strokeWidth: 1.2 })));
    c.appendChild(rc.line(-16, -26, -22, -30, ink({ strokeWidth: 1.2 })));
    c.appendChild(rc.circle(-8, -5, 7, ink({ strokeWidth: 1 }))); c.appendChild(rc.circle(8, -5, 7, ink({ strokeWidth: 1 })));
  },
  planes(g) { // PaperPlanes: a reading room, planes circling
    g.appendChild(rc.rectangle(-40, -50, 80, 50, ink({ fill: '#1d4142', fillStyle: 'solid' })));
    g.appendChild(rc.polygon([[-46, -50], [0, -74], [46, -50]], ink({ fill: '#2a4f4d', fillStyle: 'hachure', hachureGap: 4 })));
    el('rect', { x: -28, y: -38, width: 22, height: 16, fill: LAMP, class: 'win' }, g);
    el('rect', { x: 6, y: -38, width: 22, height: 16, fill: LAMP, class: 'win' }, g);
    g.appendChild(rc.rectangle(-8, -18, 16, 18, ink({ strokeWidth: 1 })));
    const orbit = el('path', { d: 'M0 -110 a70 24 0 1 0 0.1 0', fill: 'none', stroke: 'none', id: 'orbit' }, g);
    const plane = el('g', { class: 'plane' }, g);
    plane.appendChild(rc.polygon([[-10, -4], [10, 0], [-10, 4], [-5, 0]], ink({ fill: CHALK, fillStyle: 'solid', strokeWidth: 1 })));
    if (!reduce) { const am = el('animateMotion', { dur: '9s', repeatCount: 'indefinite', rotate: 'auto' }, plane); el('mpath', { href: '#orbit' }, am); }
    else plane.setAttribute('transform', 'translate(60,-110)');
  },
  tower(g) { // villow AI: a tall control tower that routes tasks
    g.appendChild(rc.rectangle(-30, -96, 60, 96, ink({ fill: '#1d4142', fillStyle: 'solid' })));
    for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) {
      const w = el('rect', { x: -21 + c * 16, y: -86 + r * 16, width: 10, height: 9, fill: rnd() < .75 ? LAMP : DIM, class: 'win' }, g);
      w.style.animationDelay = (rnd() * 8).toFixed(1) + 's';
    }
    g.appendChild(rc.line(0, -96, 0, -118, ink()));
    g.appendChild(rc.line(-8, -108, 8, -108, ink({ strokeWidth: 1 })));
    el('circle', { cx: 0, cy: -121, r: 4, fill: SIGNAL, class: 'blink' }, g);
    // radio waves
    [10, 18].forEach((r, i) => el('path', { d: `M${-r} ${-128 - r * .3} A${r} ${r} 0 0 1 ${r} ${-128 - r * .3}`, stroke: SOFT, fill: 'none', 'stroke-width': 1.2, class: 'wave', style: `animation-delay:${i * .6}s` }, g));
  },
  desk(g) { // Mercor: a small office with a rubric board
    g.appendChild(rc.rectangle(-38, -48, 76, 48, ink({ fill: '#1d4142', fillStyle: 'solid' })));
    g.appendChild(rc.polygon([[-44, -48], [0, -68], [44, -48]], ink({ fill: '#5a3a31', fillStyle: 'hachure', hachureGap: 4 })));
    el('rect', { x: -26, y: -36, width: 18, height: 14, fill: LAMP, class: 'win' }, g);
    g.appendChild(rc.rectangle(46, -64, 40, 46, ink({ fill: CHALK, fillStyle: 'solid', strokeWidth: 1.1 })));
    g.appendChild(rc.line(66, -18, 66, 0, ink()));
    [-56, -44, -32].forEach((y, i) => {
      el('path', { d: `M51 ${y} l3 3 l6 -7`, stroke: i === 2 ? SIGNAL : '#2f6f55', 'stroke-width': 2, fill: 'none' }, g);
      el('line', { x1: 63, y1: y, x2: 81, y2: y, stroke: DEEP, 'stroke-width': 1.5 }, g);
    });
    g.appendChild(rc.rectangle(-2, -36, 30, 14, ink({ strokeWidth: 1 })));
  },
  junction(g) { // llm4s Junction: a big station and a water tower
    g.appendChild(rc.rectangle(-70, -66, 140, 66, ink({ fill: '#1d4142', fillStyle: 'solid' })));
    g.appendChild(rc.polygon([[-78, -66], [-40, -94], [40, -94], [78, -66]], ink({ fill: '#2a4f4d', fillStyle: 'hachure', hachureGap: 4 })));
    for (let i = 0; i < 5; i++) { g.appendChild(rc.arc(-48 + i * 24, -40, 14, 18, Math.PI, Math.PI * 2, false, ink({ strokeWidth: 1 }))); el('rect', { x: -54 + i * 24, y: -40, width: 12, height: 14, fill: LAMP, class: 'win' }, g); }
    g.appendChild(rc.rectangle(-10, -22, 20, 22, ink({ strokeWidth: 1 })));
    label(g, 0, -72, '86', 'sign-n');
    // water tower
    g.appendChild(rc.rectangle(-132, -96, 40, 30, ink({ fill: '#2a4f4d', fillStyle: 'hachure', hachureGap: 4 })));
    g.appendChild(rc.line(-128, -66, -132, 0, ink({ strokeWidth: 1.2 }))); g.appendChild(rc.line(-96, -66, -92, 0, ink({ strokeWidth: 1.2 })));
    g.appendChild(rc.line(-130, -40, -94, -20, ink({ strokeWidth: .9, stroke: SOFT })));
  },
  postbox(g) { // the terminus: a post box and a bench
    g.appendChild(rc.rectangle(-44, -50, 62, 50, ink({ fill: '#1d4142', fillStyle: 'solid' })));
    g.appendChild(rc.rectangle(-50, -58, 74, 10, ink({ fill: '#5a3a31', fillStyle: 'solid' })));
    el('rect', { x: -32, y: -40, width: 38, height: 18, fill: LAMP, class: 'win' }, g);
    const b = el('g', { class: 'mail' }, g);
    b.appendChild(rc.path('M34 0 L34 -38 Q34 -52 46 -52 Q58 -52 58 -38 L58 0 Z', ink({ fill: SIGNAL, fillStyle: 'solid' })));
    b.appendChild(rc.line(38, -34, 54, -34, ink({ strokeWidth: 2.2, stroke: DEEP })));
    const env = el('g', { class: 'env' }, b);
    env.appendChild(rc.rectangle(36, -64, 20, 13, ink({ fill: CHALK, fillStyle: 'solid', strokeWidth: 1 })));
    el('path', { d: 'M37 -63 L46 -56 L55 -63', stroke: DEEP, 'stroke-width': 1, fill: 'none' }, env);
  },
};

const stationEls = {};
window.STATIONS.forEach((st, i) => {
  st.s = nearest(st.x, st.y);
  const p = at(st.s);
  const up = st.side === 'up';
  const g = el('g', { class: 'station', tabindex: 0, role: 'button', 'aria-label': `Ride to ${st.name}`, id: 'st-' + st.id, 'data-scene': st.id }, stG);
  // platform beside the track
  const py = up ? p.y - 26 : p.y + 14;
  g.appendChild(rc.rectangle(p.x - 58, py, 116, 12, ink({ fill: '#2a4646', fillStyle: 'solid', strokeWidth: 1.1, roughness: .8 })));
  // lamp post
  const lx = p.x + 64, ly = up ? p.y - 22 : p.y + 24;
  el('circle', { cx: lx, cy: ly - 38, r: 46, fill: 'url(#glow)', class: 'lampglow' }, g);
  g.appendChild(rc.line(lx, ly, lx, ly - 36, ink({ strokeWidth: 1.2 })));
  g.appendChild(rc.circle(lx, ly - 40, 9, ink({ strokeWidth: 1, fill: LAMP, fillStyle: 'solid' })));
  // the building, lifted on hover
  const baseY = up ? p.y - 30 : p.y + 148;
  const lift = el('g', { class: 'lift' }, g);
  const b = el('g', { transform: `translate(${p.x.toFixed(1)},${baseY.toFixed(1)})` }, lift);
  kinds[st.kind](b);
  // name board
  const bb = b.getBBox();
  const ty = up ? baseY + bb.y - 16 : baseY + 32;
  const t = label(lift, p.x, ty, st.name, 'label');
  t.setAttribute('id', 'lbl-' + st.id);
  // invisible hit area so the whole station is easy to click
  el('rect', { x: p.x - 80, y: Math.min(ty - 30, p.y - 10), width: 160, height: Math.abs((up ? p.y + 10 : ty + 10) - Math.min(ty - 30, p.y - 10)), fill: 'transparent' }, g);
  stationEls[st.id] = g;
});

// ---------- the train ----------
const engine = el('g', { class: 'car engine' }, trainG);
const coaches = [el('g', { class: 'car' }, trainG), el('g', { class: 'car' }, trainG)];
const lampCone = el('ellipse', { cx: 92, cy: -18, rx: 70, ry: 22, fill: 'url(#headlamp)' }, engine);
engine.appendChild(rc.rectangle(-30, -38, 26, 32, ink({ fill: '#24413f', fillStyle: 'solid' })));       // cab
engine.appendChild(rc.rectangle(-33, -44, 32, 7, ink({ fill: SIGNAL, fillStyle: 'solid', strokeWidth: 1.1 }))); // cab roof
el('rect', { x: -24, y: -32, width: 13, height: 10, fill: LAMP }, engine);
engine.appendChild(rc.rectangle(-4, -28, 34, 22, ink({ fill: '#24413f', fillStyle: 'solid' })));        // boiler
engine.appendChild(rc.rectangle(17, -40, 8, 12, ink({ fill: DEEP, fillStyle: 'solid', strokeWidth: 1.1 }))); // chimney
engine.appendChild(rc.polygon([[30, -10], [40, -2], [30, -2]], ink({ strokeWidth: 1.1 })));            // cowcatcher
el('circle', { cx: 32, cy: -20, r: 3.4, fill: '#ffe3a1' }, engine);
[-20, -2, 18].forEach(x => engine.appendChild(rc.circle(x, -3, 11, ink({ fill: DEEP, fillStyle: 'solid', strokeWidth: 1.2 }))));
coaches.forEach((c, k) => {
  c.appendChild(rc.rectangle(-30, -34, 60, 28, ink({ fill: k ? '#3b3f35' : '#2f4f4c', fillStyle: 'solid' })));
  c.appendChild(rc.rectangle(-32, -38, 64, 6, ink({ fill: '#1b2b2b', fillStyle: 'solid', strokeWidth: 1 })));
  [-22, -8, 6].forEach(x => el('rect', { x, y: -28, width: 10, height: 10, fill: LAMP, class: 'cwin' }, c));
  label(c, 23, -18, k ? 'A' : 'S', 'coach-l');
  [-18, 18].forEach(x => c.appendChild(rc.circle(x, -3, 9, ink({ fill: DEEP, fillStyle: 'solid', strokeWidth: 1.1 }))));
});
const GAP = 68;
let pos = window.STATIONS[0].s, dir = 1, moving = false;
function place(g, s, d) {
  const p = at(s);
  let a = p.a + (d < 0 ? Math.PI : 0);
  const flip = Math.cos(a) < 0;
  g.setAttribute('transform', `translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) rotate(${(a * 180 / Math.PI).toFixed(1)})${flip ? ' scale(1,-1)' : ''}`);
  return { p, a, flip };
}
let chimney = { x: 0, y: 0 };
function drawTrain() {
  const e = place(engine, pos, dir);
  const lx = 21, ly = e.flip ? 40 : -40;
  chimney = { x: e.p.x + lx * Math.cos(e.a) - ly * Math.sin(e.a), y: e.p.y + lx * Math.sin(e.a) + ly * Math.cos(e.a) };
  coaches.forEach((c, k) => place(c, pos - dir * (k + 1) * GAP + dir * 8, dir));
  followOnSmallScreens();
}

// ---------- smoke ----------
const puffs = [];
let lastPuff = 0;
function puff(now) {
  if (reduce || document.hidden) return;
  if (now - lastPuff < (moving ? 140 : 650) || puffs.length > 40) return;
  lastPuff = now;
  const c = el('circle', { cx: chimney.x, cy: chimney.y, r: 3, class: 'puff' }, smokeG);
  puffs.push({ c, x: chimney.x, y: chimney.y, t: 0, vx: (moving ? -dir * .3 : 0) + (Math.random() - .5) * .3, life: moving ? 70 : 110 });
}
function tick(now) {
  puff(now);
  for (let i = puffs.length - 1; i >= 0; i--) {
    const q = puffs[i]; q.t++;
    q.x += q.vx; q.y -= .45;
    const k = q.t / q.life;
    q.c.setAttribute('cx', q.x.toFixed(1)); q.c.setAttribute('cy', q.y.toFixed(1));
    q.c.setAttribute('r', (3 + k * 12).toFixed(1)); q.c.setAttribute('opacity', (0.5 * (1 - k)).toFixed(2));
    if (q.t >= q.life) { q.c.remove(); puffs.splice(i, 1); }
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// keep the engine on screen when the map scrolls sideways (phones)
const wrap = G('mapwrap');
function followOnSmallScreens() {
  if (wrap.scrollWidth <= wrap.clientWidth + 4) return;
  const k = svg.clientWidth / 1600;
  const p = at(pos);
  wrap.scrollLeft = p.x * k - wrap.clientWidth / 2;
}

const ease = t => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
let rideId = 0;
function ride(to) {
  const id = ++rideId;
  const from = pos, dist = to - from;
  if (Math.abs(dist) < 2) { drawTrain(); return Promise.resolve(); }
  dir = Math.sign(dist);
  if (reduce) { pos = to; drawTrain(); return Promise.resolve(); }
  const dur = Math.min(3400, 700 + Math.abs(dist) * 1.05);
  moving = true; document.body.classList.add('riding');
  return new Promise(res => {
    const t0 = performance.now();
    const step = now => {
      if (id !== rideId) return res();
      const t = Math.min(1, (now - t0) / dur);
      pos = from + dist * ease(t);
      drawTrain();
      if (t < 1) requestAnimationFrame(step);
      else { moving = false; document.body.classList.remove('riding'); res(); }
    };
    requestAnimationFrame(step);
  });
}
drawTrain();
if (wrap.scrollWidth > wrap.clientWidth + 4) wrap.scrollLeft = 0;

// ---------- scenes ----------
const scenes = G('scenes');
let openId = null, lastFocus = null;
const sceneIds = [...window.STATIONS.map(s => s.id), 'siding'];
// timetable lists built from data.js
function showScene(id) {
  if (openId === id) return;
  if (openId) G('scene-' + openId).hidden = true;
  openId = id;
  scenes.hidden = false;
  const sec = G('scene-' + id);
  sec.hidden = false;
  scenes.scrollTop = 0;
  document.body.classList.add('reading');
  (window.SCENE_INIT[id] || (() => {}))();
  requestAnimationFrame(() => sec.querySelector('[data-back]').focus({ preventScroll: true }));
}
function hideScene() {
  if (!openId) return;
  G('scene-' + openId).hidden = true;
  scenes.hidden = true;
  document.body.classList.remove('reading');
  const back = stationEls[openId] || (openId === 'siding' ? sidingG : null);
  openId = null;
  if (back) back.focus({ preventScroll: true });
}
async function go(id) {
  const st = stOf(id) || (id === 'siding' ? stOf('llm4s') : null);
  if (!st) return;
  stopTour();
  await ride(st.s);
  if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
  showScene(id);
}
function fromHash(first) {
  const id = location.hash.slice(1);
  if (sceneIds.includes(id)) {
    const st = stOf(id) || stOf('llm4s');
    if (first) { pos = st.s; drawTrain(); }
    showScene(id);
  } else hideScene();
}
window.addEventListener('hashchange', () => fromHash(false));
window.addEventListener('popstate', () => fromHash(false));
// Wait until scenes.js has loaded too, so a shared link like #kubescape can open its scene.
document.addEventListener('DOMContentLoaded', () => fromHash(true));

const closeScene = () => { if (location.hash) history.pushState(null, '', location.pathname + location.search); hideScene(); };
document.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', closeScene));
scenes.addEventListener('click', e => { if (e.target === scenes || e.target.classList.contains('scene')) closeScene(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && openId) closeScene(); });

[...Object.values(stationEls), sidingG].forEach(g => {
  const id = g.dataset.scene;
  g.addEventListener('click', () => go(id));
  g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(id); } });
});
document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => go(b.dataset.open)));
// links like #nova anywhere on the page ride there too
document.querySelectorAll('a[href^="#"]').forEach(a => {
  const id = a.getAttribute('href').slice(1);
  if (!sceneIds.includes(id)) return;
  a.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); setTimeout(() => go(id), reduce ? 0 : 450); });
});

// ---------- the tour ----------
const cap = G('tour-cap'), capText = G('tour-cap-text'), tourBtn = G('tour-btn');
let touring = false, tourToken = 0;
const wait = (ms, tok) => new Promise((res, rej) => setTimeout(() => (tok === tourToken ? res() : rej(new Error('stop'))), ms));
function say(s) { capText.textContent = s; cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in'); }
function stopTour() {
  if (!touring) return;
  touring = false; tourToken++;
  cap.hidden = true; document.body.classList.remove('touring');
  document.querySelectorAll('.station.here').forEach(n => n.classList.remove('here'));
}
async function tour() {
  if (touring) return stopTour();
  closeScene();
  touring = true; const tok = ++tourToken;
  document.body.classList.add('touring');
  cap.hidden = false;
  scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  try {
    say("All aboard. Nine stations, about thirty seconds.");
    await ride(window.STATIONS[0].s); await wait(1800, tok);
    for (const st of window.STATIONS) {
      if (tok !== tourToken) return;
      await ride(st.s);
      if (tok !== tourToken) return;
      document.querySelectorAll('.station.here').forEach(n => n.classList.remove('here'));
      stationEls[st.id].classList.add('here');
      say(st.tour);
      await wait(st.id === 'kubescape' ? 2800 : 2400, tok);
      if (st.id === 'kubescape') { sidingG.classList.add('here'); say('On the siding, 28 more wait for review, from llm4s and Kubescape to Anthropic, NVIDIA and Vercel.'); await wait(2600, tok); }
    }
    say("That's the line. Pick any station to open its ticket.");
    await wait(2600, tok);
    stopTour();
  } catch { /* stopped */ }
}
tourBtn.addEventListener('click', tour);
G('tour-stop').addEventListener('click', stopTour);

// ---------- small things ----------
if (window.RESUME_URL) document.querySelectorAll('#resume-link, .resume-a').forEach(a => { a.href = window.RESUME_URL; a.hidden = false; });
document.querySelectorAll('.copy-btn').forEach(b => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'copied'; }
  catch { b.textContent = 'select it above'; }
  setTimeout(() => (b.textContent = 'copy'), 1800);
}));
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const openUrl = r => `https://github.com/${r.repo}/pulls?q=is%3Apr+is%3Aopen+author%3ADrakaarys`;
const kubeUrl = n => `https://github.com/kubescape/kubescape/pull/${n}`;
// Kubescape: three pull requests up front, the rest behind a "Show more" button.
const kubeAll = window.KUBE.flatMap(g => g.prs);
const kubeTop = (window.KUBE_TOP || []).map(n => kubeAll.find(p => p.n === n)).filter(Boolean);
const kubeRest = window.KUBE.map(g => ({ group: g.group, prs: g.prs.filter(p => !kubeTop.includes(p)) })).filter(g => g.prs.length);
const kubeRestCount = kubeRest.reduce((t, g) => t + g.prs.length, 0);
const kubeLi = p => `<li><a href="${kubeUrl(p.n)}" target="_blank" rel="noopener"><span class="t-num">#${p.n}</span>${esc(p.line)}</a></li>`;
const kubeTag = p => `<li><a href="${kubeUrl(p.n)}" target="_blank" rel="noopener"><span class="t-num">#${p.n}</span><span class="t-line">${esc(p.line)}</span><small>kubescape</small></a></li>`;
G('kube-list').innerHTML = `<li><h4>Three favourites</h4><ul>${kubeTop.map(kubeLi).join('')}</ul></li>`
  + kubeRest.map(g => `<li class="kube-extra" hidden><h4>${esc(g.group)}</h4><ul>${g.prs.map(kubeLi).join('')}</ul></li>`).join('');
G('tt-kube').innerHTML = kubeTop.map(kubeTag).join('')
  + kubeRest.flatMap(g => g.prs).map(p => kubeTag(p).replace('<li>', '<li class="kube-extra" hidden>')).join('');
['kube-list', 'tt-kube'].forEach(id => {
  const list = G(id);
  if (!kubeRestCount) return;
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'show-more'; btn.setAttribute('aria-expanded', 'false');
  btn.textContent = `Show ${kubeRestCount} more`;
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    list.querySelectorAll('.kube-extra').forEach(li => { li.hidden = !open; });
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Show fewer' : `Show ${kubeRestCount} more`;
  });
  list.after(btn);
});
G('siding-list').innerHTML = window.REVIEW.map(r => `<li><a href="${openUrl(r)}" target="_blank" rel="noopener"><b>${r.n}</b><span>${esc(r.repo)}</span><small>${esc(r.what)}</small></a></li>`).join('');
G('tt-wagons').innerHTML = window.REVIEW.map(r => `<li><a href="${openUrl(r)}" target="_blank" rel="noopener"><b>${r.n}</b>${esc(r.repo)}</a></li>`).join('');
G('tt-tags').innerHTML = window.PRS.map(p => `<li><a href="https://github.com/llm4s/llm4s/pull/${p.n}" target="_blank" rel="noopener"><span class="t-num">#${p.n}</span><span class="t-line">${p.line}</span><small>${p.short}</small></a></li>`).join('');
// a shooting star now and then
if (!reduce) setInterval(() => { if (!document.hidden && Math.random() < .5) { shoot.classList.remove('go'); void shoot.getBoundingClientRect(); shoot.classList.add('go'); } }, 7000);
}
