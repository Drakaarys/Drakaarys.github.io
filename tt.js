// The timetable's own little line: a track down the left side, a train that rides it as you scroll,
// and a lamp at every stop that lights up once the train has passed.
{
const tt = document.getElementById('timetable');
const svg = document.getElementById('tt-track');
const train = document.getElementById('tt-train');
const NS = 'http://www.w3.org/2000/svg';
const CHALK = '#efe7d6', DIM = '#4f6a66', LAMP = '#ffc95e', BED = '#18393a', DEEP = '#0b1d1e', SIGNAL = '#ff6b4a';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rc = rough.svg(svg);
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };

// draw the engine once (side view, facing right)
{
  const ink = o => ({ stroke: CHALK, strokeWidth: 1.4, roughness: 1, ...o });
  const r = rough.svg(train);
  const g = el('g', { class: 'tt-engine' }, train);
  g.appendChild(r.rectangle(-30, -38, 26, 32, ink({ fill: '#24413f', fillStyle: 'solid' })));
  g.appendChild(r.rectangle(-33, -44, 32, 7, ink({ fill: SIGNAL, fillStyle: 'solid' })));
  el('rect', { x: -24, y: -32, width: 13, height: 10, fill: LAMP }, g);
  g.appendChild(r.rectangle(-4, -28, 34, 22, ink({ fill: '#24413f', fillStyle: 'solid' })));
  g.appendChild(r.rectangle(17, -40, 8, 12, ink({ fill: DEEP, fillStyle: 'solid' })));
  g.appendChild(r.polygon([[30, -10], [38, -2], [30, -2]], ink({})));
  el('circle', { cx: 32, cy: -20, r: 3.2, fill: '#ffe3a1' }, g);
  [-20, -2, 18].forEach(x => g.appendChild(r.circle(x, -3, 11, ink({ fill: DEEP, fillStyle: 'solid' }))));
  [0, 1, 2].forEach(i => el('circle', { cx: 21, cy: -44, r: 4, class: 'tt-puff', style: `animation-delay:${i * .5}s` }, g));
}

let path = null, L = 0, stops = [], H = 0, W = 0;
function build() {
  const rect = tt.getBoundingClientRect();
  H = tt.scrollHeight; W = svg.clientWidth || 100;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('height', H);
  svg.innerHTML = '';
  // a gentle wiggle down the page
  const cx = W / 2, amp = Math.min(22, W * .22);
  const pts = [];
  for (let y = -20, i = 0; y <= H + 40; y += 300, i++) pts.push([cx + (i % 2 ? amp : -amp) * (i === 0 ? 0 : 1), y]);
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
  }
  path = el('path', { d, fill: 'none', stroke: 'none' }, svg);
  L = path.getTotalLength();
  const samples = [];
  for (let s = 0; s <= L; s += 14) {
    const p = path.getPointAtLength(s), q = path.getPointAtLength(Math.min(L, s + 1)), r = path.getPointAtLength(Math.max(0, s - 1));
    samples.push([p.x, p.y, Math.atan2(q.y - r.y, q.x - r.x)]);
  }
  svg.appendChild(rc.curve(samples.map(([x, y]) => [x, y]), { stroke: BED, strokeWidth: 24, roughness: .4 }));
  samples.forEach(([x, y, a]) => {
    const nx = -Math.sin(a) * 11, ny = Math.cos(a) * 11;
    el('line', { x1: x - nx, y1: y - ny, x2: x + nx, y2: y + ny, stroke: DIM, 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
  });
  for (const side of [-5.5, 5.5]) svg.appendChild(rc.curve(samples.map(([x, y, a]) => [x - Math.sin(a) * side, y + Math.cos(a) * side]), { stroke: CHALK, strokeWidth: 1.3, roughness: .6, bowing: .4 }));

  // one stop per section, level with its sign
  stops = [...tt.querySelectorAll('.stop')].map(sec => {
    const sign = sec.querySelector('.sign');
    const y = sign.getBoundingClientRect().top - rect.top + sign.offsetHeight / 2;
    // the length along the track at that height
    let best = 0;
    for (let s = 0; s <= L; s += 6) if (path.getPointAtLength(s).y <= y) best = s;
    const p = path.getPointAtLength(best);
    const g = el('g', { class: 'tt-stop' }, svg);
    g.appendChild(rc.line(p.x + 14, p.y, Math.max(p.x + 24, W - 4), p.y, { stroke: CHALK, strokeWidth: 1.4, roughness: .9 }));
    el('circle', { cx: p.x - 20, cy: p.y - 30, r: 26, class: 'tt-glow' }, g);
    g.appendChild(rc.line(p.x - 20, p.y - 4, p.x - 20, p.y - 26, { stroke: CHALK, strokeWidth: 1.2 }));
    el('circle', { cx: p.x - 20, cy: p.y - 30, r: 5.5, class: 'tt-lamp', stroke: CHALK, 'stroke-width': 1.2 }, g);
    return { s: best, g, sec };
  });
  move();
}

let last = -1;
function move() {
  if (!path) return;
  const top = tt.getBoundingClientRect().top + scrollY;
  // the train sits a little above the middle of the screen while you scroll the timetable
  const y = scrollY + innerHeight * .42 - top;
  const k = Math.max(0, Math.min(1, y / H));
  const s = k * L;
  if (Math.abs(s - last) < .5) return;
  const dir = s >= last ? 1 : -1;
  last = s;
  const p = path.getPointAtLength(s), q = path.getPointAtLength(Math.min(L, s + 2));
  const tilt = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI - 90; // small lean into the curves
  train.style.transform = `translate(${p.x - 40}px, ${p.y - 40}px) rotate(${(-tilt * .6).toFixed(1)}deg) scaleX(${dir})`;
  train.style.opacity = y > 40 ? 1 : 0;
  stops.forEach(st => { const on = s >= st.s - 4; st.g.classList.toggle('on', on); st.sec.classList.toggle('arrived', on); });
}
let ticking = false;
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; move(); }); } }, { passive: true });
const ro = new ResizeObserver(() => { clearTimeout(ro.t); ro.t = setTimeout(build, 120); });
ro.observe(tt);
document.fonts && document.fonts.ready.then(build);
build();

// cards drift in as they come into view
if (!reduce && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  tt.querySelectorAll('.note, .tix, .luggage li, .medals li, .postcard, .idcard, .suitcase, .envelope, .wagon-row li').forEach(n => { n.classList.add('drift'); io.observe(n); });
}
}
