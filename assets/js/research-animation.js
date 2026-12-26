// Illustrative examples. Coordinates are in a 500 x 260 viewBox.
(() => {
  const reel = document.querySelector('.research-reel');
  if (!reel) return;

  const orange = '#ffa34e', blue = '#87d5ff', ink = '#0e2144';
  function draw(parent, tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    set(el, attrs);
    parent.append(el);
    return el;
  }
  function set(el, attrs) {
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  }
  const dot = (svg, cx, cy, r = 6, fill = orange) =>
    draw(svg, 'circle', {cx, cy, r, fill, stroke: ink, 'stroke-width': 2});
  const ease = t => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, t)))) / 2;

  function gaussianProcess(svg) {
    const xs = Array.from({length: 151}, (_, i) => 25 + i * 3);
    const samples = [[14,168], [51,65], [132,109], [98,192], [31,90]];
    const band = draw(svg, 'polygon', {fill: blue, 'fill-opacity': .21,
      stroke: blue, 'stroke-opacity': .48, 'stroke-width': 1});
    const curve = draw(svg, 'polyline', {stroke: blue, 'stroke-width': 3,
      'stroke-linecap': 'round', fill: 'none'});
    const markers = samples.map(([i,y]) => dot(svg, xs[i], y));

    // Each observation updates the mean and reduces the variance most near that point.
    // Precompute the five Gaussian process updates once, using a squared exponential kernel.
    const mean = xs.map(() => 130);
    const variance = xs.map(() => 37 ** 2);
    const factors = [];
    const states = samples.map(([at, y]) => {
      const cov = xs.map((x,i) => 37 ** 2 * Math.exp(-.5 * ((x - xs[at]) / 56) ** 2)
        - factors.reduce((sum,f) => sum + f[i] * f[at], 0));
      const sd = Math.sqrt(cov[at] + 5);
      const residual = (y - mean[at]) / sd;
      const factor = cov.map(c => c / sd);
      factors.push(factor);
      return xs.map((x,i) => {
        mean[i] += factor[i] * residual;
        variance[i] -= factor[i] ** 2;
        return [mean[i], variance[i]];
      });
    });

    return t => {
      const first = ease((t - .11) / .29);
      const second = ease((t - .47) / .29);
      const start = first < 1 ? 2 : 3;
      const amount = first < 1 ? first : second;
      set(markers[3], {opacity: Math.min(1, 6 * first)});
      set(markers[4], {opacity: Math.min(1, 6 * second)});
      const mid = [], upper = [], lower = [];
      xs.forEach((x,i) => {
        const [y0,v0] = states[start][i], [y1,v1] = states[start+1][i];
        const y = y0 + (y1-y0) * amount;
        const radius = 1.96 * Math.sqrt(v0 + (v1-v0) * amount);
        mid.push(x + ',' + y.toFixed(2));
        upper.push(x + ',' + (y-radius).toFixed(2));
        lower.push(x + ',' + (y+radius).toFixed(2));
      });
      set(curve, {points: mid.join(' ')});
      set(band, {points: upper.concat(lower.reverse()).join(' ')});
    };
  }

  function simplex(svg) {
    // The three probabilities are the weights of the three corners of the triangle.
    const xy = (a,b) => [376 - 126 * a - 252 * b, 234 - 218 * a];
    const vertices = [xy(1,0),xy(0,1),xy(0,0)];
    draw(svg, 'polygon', {points: vertices.join(' '), stroke: blue, 'stroke-width': 1.7,
      'stroke-opacity': .75, fill: blue, 'fill-opacity': .035});
    for (const p of [1/3, 2/3]) {
      const edges = [[xy(p,0),xy(p,1-p)], [xy(0,p),xy(1-p,p)], [xy(p,0),xy(0,p)]];
      for (const [[x1,y1],[x2,y2]] of edges) {
        draw(svg, 'line', {x1,y1,x2,y2, stroke: blue, opacity: .16});
      }
    }
    vertices.forEach(([x,y]) => dot(svg, x, y, 4, blue));
    const region = draw(svg, 'polygon', {fill: blue, 'fill-opacity': .26,
      stroke: blue, 'stroke-width': 2.5, 'stroke-linejoin': 'round'});
    const point = dot(svg, 0, 0);
    const corners = [[.74,.14], [.58,.38], [.13,.8], [.06,.5], [.16,.08], [.47,.04]];
    return t => {
      const progress = ease((t - .08) / .68);
      const scale = 1 - .46 * progress;
      const move = (a,b) => xy(.46 + (a-.46)*scale, .24 + (b-.24)*scale);
      set(region, {points: corners.map(([a,b]) => move(a,b)).join(' ')});
      const [cx,cy] = move(.21 + .32 * progress, .53 - .34 * progress);
      set(point, {cx,cy});
    };
  }

  function cooperation(svg) {
    // A symmetric game: only the full team creates value. Each player gets one third.
    const players = [0,120,240].map(angle => {
      const group = draw(svg, 'g', {transform: 'translate(250 132) rotate(' + angle + ')'});
      const sector = draw(group, 'path', {d: 'M0 0L-77.94 -45A90 90 0 0 1 77.94 -45Z',
        fill: blue, 'fill-opacity': .22, stroke: blue, 'stroke-width': 2, 'stroke-linejoin': 'round'});
      const player = dot(group, 0, -50);
      return {sector,player};
    });
    return t => {
      const join = ease((t - .08) / .26);
      const form = ease((t - .24) / .21);
      const share = ease((t - .54) / .22);
      for (const {sector,player} of players) {
        set(player, {cy: -111 + 61 * join - 20 * share});
        set(sector, {opacity: form,
          transform: 'translate(0 ' + (-20 * share) + ') scale(' + (.72 + .28 * form) + ')'});
      }
    };
  }

  function languageModel(svg) {
    const paper = '#edf5ff';
    const sentence = draw(svg, 'text', {y: 62, 'text-anchor': 'end', fill: paper,
      'font-family': 'Georgia, serif', 'font-size': 30, 'letter-spacing': 0});
    const clue = draw(sentence, 'tspan', {fill: blue});
    clue.textContent = 'With a key, ';
    const stem = draw(sentence, 'tspan', {});
    // Reserve the untyped letters so the sentence stays still as it appears.
    const pending = draw(sentence, 'tspan', {opacity: 0});
    const ending = draw(svg, 'g', {});
    const blank = draw(ending, 'line', {x1: 0, x2: 61, y1: 65, y2: 65, stroke: orange, 'stroke-width': 2});
    const answer = draw(ending, 'text', {y: 62, fill: orange, 'font-family': 'Georgia, serif',
      'font-size': 30, 'letter-spacing': 0});
    answer.textContent = 'door.';

    // Illustrative percentages [lower, example, upper]. The three example
    // probabilities sum to 100 both before and after the clue, and throughout the transition.
    const x = percent => 136 + 3.2 * percent;
    const rows = [
      ['door',  [18, 32, 60], [68, 77, 86]],
      ['book',  [12, 41, 60], [ 1,  5,  9]],
      ['other', [12, 27, 48], [12, 18, 29]]
    ].map(([word, before, after], i) => {
      const row = draw(svg, 'g', {transform: 'translate(0 ' + (113 + i * 48) + ')'});
      const label = draw(row, 'text', {x: 110, y: 7, 'text-anchor': 'end', fill: paper, 'font-size': 22});
      label.textContent = word;
      draw(row, 'line', {x1: x(0), x2: x(100), stroke: blue, 'stroke-opacity': .19, 'stroke-width': 1.5});
      const range = draw(row, 'path', {stroke: blue, 'stroke-width': 2.5, 'stroke-linecap': 'round'});
      const point = dot(row, 0, 0);
      return {row, before, after, range, point};
    });

    return t => {
      const slide = ease((t - .37) / .12);
      const context = ease((t - .45) / .22);
      const finish = ease((t - .68) / .09);
      const phrase = slide < .5 ? 'She opened the' : 'she opened the';
      const count = Math.floor(phrase.length * Math.min(1, t / .18));
      stem.textContent = phrase.slice(0, count);
      pending.textContent = phrase.slice(count);
      const end = 311 + 78 * slide;
      set(sentence, {x: end});
      set(clue, {opacity: ease((t - .42) / .09)});
      set(ending, {transform: 'translate(' + (end + 8) + ' 0)'});
      set(blank, {opacity: ease((t - .17) / .04) * (1 - finish)});
      set(answer, {opacity: finish});
      rows.forEach(({row, before, after, range, point}, i) => {
        const [lo, value, hi] = before.map((v,j) => x(v + (after[j] - v) * context));
        set(row, {opacity: ease((t - .18 - i * .025) / .08)});
        set(range, {d: 'M' + lo + ' -6v12M' + lo + ' 0H' + hi + 'M' + hi + ' -6v12'});
        set(point, {cx: value});
      });
    };
  }

  const panels = [...reel.querySelectorAll('.reel-scenes > div')];
  const tabs = [...reel.querySelectorAll('[aria-pressed]')];
  const play = reel.querySelector('.reel-play');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const render = [gaussianProcess, simplex, cooperation, languageModel]
    .map((init,i) => init(panels[i].querySelector('svg')));
  const duration = 8500;
  const holdAt = .8; // Keep the completed drawing still before fading to the next one.
  let current = 0, elapsed = 0, last = 0, frame;
  let paused = reduced.matches, visible = true;

  function tick(now) {
    if (!last) last = now;
    if (now - last >= 1000 / 30) {
      const drawing = elapsed < holdAt * duration;
      elapsed += now - last;
      last = now;
      if (elapsed >= duration) show((current + 1) % panels.length);
      else if (drawing) render[current](elapsed / duration);
    }
    frame = requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    last = 0;
    if (!paused && visible && !document.hidden) frame = requestAnimationFrame(tick);
    play.classList.toggle('is-paused', paused);
    play.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
  }
  function show(index) {
    current = index;
    elapsed = paused ? holdAt * duration : 0;
    render[current](elapsed / duration);
    panels.forEach((panel,i) => {
      panel.hidden = false;
      panel.classList.toggle('current', i === current);
      panel.setAttribute('aria-hidden', i !== current);
      tabs[i].setAttribute('aria-pressed', i === current);
    });
  }

  tabs.forEach((tab,i) => tab.addEventListener('click', () => show(i)));
  play.addEventListener('click', () => {
    paused = !paused;
    if (!paused && elapsed === holdAt * duration) show(current);
    schedule();
  });
  reduced.addEventListener('change', () => {
    paused = reduced.matches;
    show(current);
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(reel);
  show(0);
  reel.querySelector('.reel-fallback').hidden = true;
  reel.querySelector('.reel-content').hidden = false;
  schedule();
})();
