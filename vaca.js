// "The greedy cow": an original maze game for the model, written from scratch. The cow grazes her way round a maze of
// granite walls in the castle grounds while four farmers come out of the barn to catch her. Eating fills her moo; a
// full moo (Space) stuns the farmers near her for a few seconds. The four-leaf clovers in the corners turn her into a
// bull for a while: the farmers run, and the bull bowls over any it reaches (back to the barn, for points). Now and
// then an apple appears. Opened from a door in Explore: Vaca.open({ lang, onClose }).
(function () {
  'use strict';
  const TS = 40, OX = 20, OY = 10, W = 960, H = 540;
  // the maze, built from its left half (11 columns) + the middle column, mirrored. # wall, . grass, o clover,
  // - barn door (farmers only), B barn, ' ' bare ground
  // one maze for each meadow, in turn (the fifth is the first again, and so on); every one keeps the barn, its door, the
  // cow's starting square and a clover in each corner in the same places
  const HALVES = [
    [
      ['###########', '#'],
      ['#o.........', '#'],
      ['#.###.####.', '#'],
      ['#..........', '.'],
      ['#.###.#.###', '-'],
      ['#.....#.#BB', 'B'],
      ['###.#.#.###', '#'],
      ['#...#......', '.'],
      ['#.#.###.###', '#'],
      ['#.#.....#..', ' '],
      ['#.###.#.#.#', '#'],
      ['#o....#....', '.'],
      ['###########', '#']
    ],
    [
      ['###########', '#'],
      ['#o...#.....', '.'],
      ['#.##.#.###.', '#'],
      ['#..........', '.'],
      ['##.#.##.###', '-'],
      ['#..#..#.#BB', 'B'],
      ['#.##..#.###', '#'],
      ['#....#.....', '.'],
      ['#.##.#.#.##', '#'],
      ['#..#...#...', ' '],
      ['#..#.###.#.', '#'],
      ['#o.........', '.'],
      ['###########', '#']
    ],
    [
      ['###########', '#'],
      ['#o.........', '#'],
      ['#.#.#.###..', '#'],
      ['#.#.#......', '.'],
      ['#...#.#.###', '-'],
      ['###.#.#.#BB', 'B'],
      ['#...#.#.###', '#'],
      ['#.###.#....', '.'],
      ['#.....#.##.', '#'],
      ['#.#.....#..', ' '],
      ['#.#.#.#.#.#', '#'],
      ['#o..#......', '.'],
      ['###########', '#']
    ],
    [
      ['###########', '#'],
      ['#o..#......', '#'],
      ['#.#.#.##.#.', '#'],
      ['#.#........', '.'],
      ['#.#.#.#.###', '-'],
      ['#...#.#.#BB', 'B'],
      ['#.###.#.###', '#'],
      ['#.....#....', '.'],
      ['###.#.#.#.#', '#'],
      ['#...#...#..', ' '],
      ['#.#.#.#.#.#', '#'],
      ['#o..#......', '.'],
      ['###########', '#']
    ]
  ];
  const mazeOf = n => HALVES[n % HALVES.length].map(([l, m]) => (l + m + l.split('').reverse().join('')).split(''));
  let MAP = mazeOf(0);
  const COLS = MAP[0].length, ROWS = MAP.length, START = [11, 9], DOOR = [11, 4], OUT = [11, 3];
  const BARN = [[10, 5], [11, 5], [12, 5], [11, 5]];
  const TX = {
    es: { title: 'La vaca golosa', sub: 'Cómete toda la hierba sin que te atrapen',
      intro: 'Un juego imaginado en el recinto del castillo: eres una vaca con mucha hambre. Cómete todas las matas de hierba mientras cuatro labradores salen del establo para atraparte. Al comer se llena tu mugido: cuando esté lleno, pulsa Espacio y un gran ¡MUUU! deja aturdidos un rato a los labradores cercanos. Y si comes un trébol de cuatro hojas de las esquinas te conviertes en toro durante unos segundos: los labradores huyen y puedes llevártelos por delante.',
      keys: 'Flechas o W A S D para moverte · Espacio para mugir · en el móvil, desliza el dedo o usa los botones',
      start: 'Empezar', score: n => `Puntos: ${n}`, lives: 'Vacas', level: n => `Prado ${n}`, moo: 'Mugido',
      caught: '¡Te han atrapado!', clear: '¡Prado limpio! Al siguiente…', over: 'Fin: los labradores te llevan al establo.', mooing: '¡MUUUU!', bull: '¡Toro bravo!',
      again: 'Jugar otra vez', close: 'Cerrar', mooB: 'Mugir' },
    gl: { title: 'A vaca lambona', sub: 'Cómete toda a herba sen que te collan',
      intro: 'Un xogo imaxinado no recinto do castelo: es unha vaca con moita fame. Cómete todas as matas de herba mentres catro labregos saen da corte para collerte. Ao comer énchese o teu mungido: cando estea cheo, preme Espazo e un gran MUUU! deixa atordados un anaco aos labregos próximos. E se comes un trevo de catro follas das esquinas convérteste en touro durante uns segundos: os labregos foxen e podes levalos por diante.',
      keys: 'Frechas ou W A S D para moverte · Espazo para mungir · no móbil, esvara o dedo ou usa os botóns',
      start: 'Comezar', score: n => `Puntos: ${n}`, lives: 'Vacas', level: n => `Prado ${n}`, moo: 'Mungido',
      caught: 'Collérante!', clear: 'Prado limpo! Ao seguinte…', over: 'Fin: os labregos lévante á corte.', mooing: 'MUUUU!', bull: 'Touro bravo!',
      again: 'Xogar outra vez', close: 'Pechar', mooB: 'Mungir' },
    en: { title: 'The greedy cow', sub: 'Eat all the grass without getting caught',
      intro: 'An imagined game in the castle grounds: you are a very hungry cow. Eat every tuft of grass while four farmers come out of the barn to catch you. Eating fills your moo: when it is full, press Space and a great MOOO! leaves the farmers near you dazed for a while. And eat a four-leaf clover from a corner to turn into a bull for a few seconds: the farmers flee and you can bowl them over.',
      keys: 'Arrows or W A S D to move · Space to moo · on a phone, swipe or use the buttons',
      start: 'Start', score: n => `Score: ${n}`, lives: 'Cows', level: n => `Meadow ${n}`, moo: 'Moo',
      caught: 'Caught!', clear: 'Meadow cleared! On to the next…', over: 'Game over: the farmers lead you back to the barn.', mooing: 'MOOOO!', bull: 'Raging bull!',
      again: 'Play again', close: 'Close', mooB: 'Moo' }
  };
  const css = `
.vac{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:#0b1214cc;padding:10px;font:16px/1.45 "Alegreya Sans",system-ui,sans-serif}
.vac[hidden],.vac [hidden]{display:none!important}
.vac .card{width:min(97vw,940px);max-height:97vh;overflow:auto;background:#efe8da;color:#1d1f20;border-radius:14px;padding:12px 16px;box-shadow:0 10px 40px #0008}
.vac h2{font-family:"Alegreya SC",Georgia,serif;font-size:28px;margin:0;line-height:1.05}
.vac .sub{margin:0 0 4px;color:#6b4a2e;font-weight:500}
.vac .intro{margin:0 0 6px;font-size:14px;line-height:1.35}
.vac canvas{display:block;width:min(100%,calc((97vh - 250px) * 16 / 9));min-width:min(100%,420px);height:auto;margin:0 auto;aspect-ratio:16/9;border-radius:8px;touch-action:none;user-select:none}
.vac .keys{text-align:center;font-size:13px;color:#555;margin:4px 0 0}
.vac .row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;margin:6px 0 0}
.vac button{font:inherit;font-weight:500;min-height:42px;padding:0 16px;border-radius:999px;border:1.5px solid #2c3a3c;background:#fff8;color:#1d1f20;cursor:pointer;touch-action:manipulation}
.vac button.pri{background:#b5573a;border-color:#b5573a;color:#fff}
.vac button.pad{min-width:56px;font-size:20px}
.vac button:focus-visible{outline:3px solid #1f9d55;outline-offset:2px}`;

  let root, cv, cx, el = {}, lang = 'es', onClose = null, raf = 0, lastT = 0, bg = null;
  let st = 'intro', grid, left = 0, score = 0, lives = 3, lvl = 1, moo = 0, cow, farmers = [], pause = 0, banner = '', bannerT = 0, time = 0, apple = null, eaten = 0, mooFx = 0, want = null, wantAt = 0, bull = 0, combo = 0, pops = [];
  const held = new Set();
  const press = d => { want = d; wantAt = performance.now(); };
  const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
  const cell = (c, r) => (r >= 0 && r < ROWS && c >= 0 && c < COLS) ? grid[r][c] : '#';
  const cowCan = (c, r) => !'#-B'.includes(cell(c, r));
  const inBarn = (c, r) => '-B'.includes(cell(c, r));

  function build() {
    const s0 = document.createElement('style'); s0.textContent = css; document.head.appendChild(s0);
    root = document.createElement('div'); root.className = 'vac'; root.hidden = true;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'vacT');
    root.innerHTML = `<div class="card"><h2 id="vacT"></h2><p class="sub"></p><p class="intro"></p>
      <canvas width="${W}" height="${H}" role="img" tabindex="-1"></canvas>
      <div class="row"><button class="pad" data-d="ArrowLeft" aria-label="←">◀</button><button class="pad" data-d="ArrowUp" aria-label="↑">▲</button><button class="pad" data-d="ArrowDown" aria-label="↓">▼</button><button class="pad" data-d="ArrowRight" aria-label="→">▶</button><button class="pad moob">🐮</button></div>
      <p class="keys"></p>
      <div class="row"><button class="pri go"></button><button class="close"></button></div></div>`;
    document.body.appendChild(root);
    cv = root.querySelector('canvas'); cx = cv.getContext('2d');
    ['h2', '.sub', '.intro', '.keys', '.go', '.close', '.moob'].forEach(q => (el[q] = root.querySelector(q)));
    el['.go'].addEventListener('click', start);
    el['.close'].addEventListener('click', close);
    el['.moob'].addEventListener('pointerdown', e => { e.preventDefault(); doMoo(); });
    root.querySelectorAll('[data-d]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); press(DIRS[b.dataset.d]); }));
    root.addEventListener('click', e => { if (e.target === root) close(); });
    // swipe on the maze
    let sw = null;
    cv.addEventListener('pointerdown', e => { sw = [e.clientX, e.clientY]; });
    cv.addEventListener('pointerup', e => { if (!sw) return; const dx = e.clientX - sw[0], dy = e.clientY - sw[1]; sw = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return; press(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]); });
    if (window.Mando) Mando.attach(root, { stick: { mode: '4', onDir: d => d && press(d) }, action: { icon: '🐮', onDown: () => { if (st === 'play') doMoo(); } } });   // touch screens: full screen, thumb-stick and action button
    addEventListener('keydown', e => {
      if (root.hidden) return; e.stopPropagation();
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (k === 'Escape') { e.preventDefault(); close(); return; }
      if (DIRS[k]) { if (!e.repeat || want !== DIRS[k]) press(DIRS[k]); held.add(k); e.preventDefault(); }
      if (k === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); if (st === 'play') doMoo(); else if (!e.repeat && st !== 'play') start(); }
    }, true);
    addEventListener('keyup', e => { if (root.hidden) return; e.stopPropagation(); held.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key); }, true);
    bg = makeBg();
  }
  // the ground and walls, drawn once
  function makeBg() {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    g.fillStyle = '#5f7f3e'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2500; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(130,165,80,.35)' : 'rgba(55,80,35,.3)'; g.fillRect(rnd() * W, rnd() * H, 2, 3); }
    for (let r = 0; r < ROWS; r++) for (let c2 = 0; c2 < COLS; c2++) {
      const ch = MAP[r][c2], x = OX + c2 * TS, y = OY + r * TS;
      if (ch === '#') {
        g.fillStyle = '#8f897c'; g.fillRect(x, y, TS, TS);
        for (let k = 0; k < 4; k++) { const v = 150 + rnd() * 40 | 0; g.fillStyle = `rgb(${v},${v - 4},${v - 14})`; g.fillRect(x + (k % 2) * 20 + 1, y + (k >> 1) * 20 + 1, 18, 18); }
      } else if (ch === 'B' || ch === '-') {
        g.fillStyle = '#8a6a44'; g.fillRect(x, y, TS, TS); g.fillStyle = 'rgba(60,40,20,.35)'; for (let k = 0; k < TS; k += 8) g.fillRect(x + k, y, 2, TS);
        if (ch === '-') { g.fillStyle = '#5a3b20'; g.fillRect(x, y + TS / 2 - 3, TS, 6); }
      }
    }
    return c;
  }
  function texts() {
    const t = TX[lang]; root.setAttribute('lang', lang);
    el.h2.textContent = t.title; el['.sub'].textContent = t.sub; el['.intro'].textContent = t.intro; el['.keys'].textContent = t.keys;
    el['.go'].textContent = st === 'intro' ? t.start : t.again; el['.close'].textContent = t.close; el['.moob'].setAttribute('aria-label', t.mooB);
    cv.setAttribute('aria-label', t.title + ' — ' + t.sub);
  }
  // an animal or a person moving from one square's centre to the next
  const mover = (c, r) => ({ from: [c, r], to: [c, r], t: 1, dir: [0, 0] });
  const pos = m => [m.from[0] + (m.to[0] - m.from[0]) * Math.min(1, m.t), m.from[1] + (m.to[1] - m.from[1]) * Math.min(1, m.t)];
  function newMeadow() {
    MAP = mazeOf(lvl - 1); bg = makeBg();   // a new maze each meadow
    grid = MAP.map(r => r.slice()); left = 0;
    for (const r of grid) for (const ch of r) if (ch === '.' || ch === 'o') left++;
    grid[START[1]][START[0]] = ' '; left -= 0;
    apple = null; eaten = 0; place();
  }
  function place() {
    cow = mover(...START); cow.face = 1;
    const sp = 2.7 + 0.3 * Math.min(5, lvl - 1);   // the cow runs at 4.6 squares a second
    farmers = BARN.map((b, i) => Object.assign(mover(...b), { i, sp: sp - (i === 3 ? 0.3 : 0), wait: 2.5 + i * 3, stun: 0, col: ['#c0392b', '#2e6fb5', '#d98e04', '#6b3fa0'][i] }));
    farmers[3].from = [11, 6 - 1]; farmers[3].to = farmers[3].from.slice();
    want = null; time = 0; bull = 0;
  }
  function start() { st = 'play'; score = 0; lives = 3; lvl = 1; moo = 0; newMeadow(); pause = 1.2; banner = TX[lang].level(1); bannerT = 1.2; el['.go'].hidden = true; cv.focus(); }
  function doMoo() {
    if (st !== 'play' || moo < 1 || pause > 0) return;
    moo = 0; mooFx = 1; banner = TX[lang].mooing; bannerT = 0.9;
    const [cx0, cy0] = pos(cow);
    for (const f of farmers) { const [fx, fy] = pos(f); if (Math.hypot(fx - cx0, fy - cy0) < 4.2) f.stun = 4; }
  }
  // the distance, by the maze, from every square to (tc, tr)
  function field(tc, tr) {
    const D = Array.from({ length: ROWS }, () => new Array(COLS).fill(1e9)), q = [[tc, tr]]; D[tr][tc] = 0;
    while (q.length) { const [c, r] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = c + dx, m = r + dy; if (cell(n, m) === '#' || D[m][n] <= D[r][c] + 1) continue; D[m][n] = D[r][c] + 1; q.push([n, m]); } }
    return D;
  }
  function nearestOpen(c, r) {   // the cow's square ahead, kept inside the maze
    c = Math.max(1, Math.min(COLS - 2, c)); r = Math.max(1, Math.min(ROWS - 2, r));
    if (cowCan(c, r)) return [c, r];
    let best = [cow.to[0], cow.to[1]], bd = 1e9;
    for (let m = 1; m < ROWS - 1; m++) for (let n = 1; n < COLS - 1; n++) if (cowCan(n, m)) { const d = Math.abs(n - c) + Math.abs(m - r); if (d < bd) { bd = d; best = [n, m]; } }
    return best;
  }
  function farmerTarget(f) {
    const c = cow.to;
    if (inBarn(...f.to)) return OUT;
    if (f.i === 0) return c;                                                          // straight after her
    if (f.i === 1) return nearestOpen(c[0] + cow.dir[0] * 4, c[1] + cow.dir[1] * 4);   // heads her off
    if (f.i === 2) { const [fx, fy] = f.to; return Math.hypot(fx - c[0], fy - c[1]) > 6 ? c : [1, ROWS - 2]; }   // close in, then hang back
    return (Math.floor(time / 6) % 2) ? c : [[1, 1], [COLS - 2, 1], [COLS - 2, ROWS - 2], [1, ROWS - 2]][Math.floor(time / 12) % 4];   // roams, every other while
  }
  function stepMover(m, sp, dt, choose) {
    m.t += sp * dt;
    while (m.t >= 1) {
      const over = m.t - 1; m.from = m.to.slice();
      const d = choose(m);
      if (d) { m.dir = d; m.to = [m.from[0] + d[0], m.from[1] + d[1]]; m.t = over; } else { m.t = 1; m.to = m.from.slice(); break; }
    }
  }
  function step(dt) {
    bannerT -= dt; mooFx = Math.max(0, mooFx - dt * 1.5);
    if (st !== 'play') return;
    if (pause > 0) { pause -= dt; return; }
    time += dt;
    if (bull > 0) { bull -= dt; if (bull <= 0) { bull = 0; for (const f of farmers) f.fear = false; } }
    // the cow: turn back at once; otherwise take the wanted way at the next square, or keep going
    if (want && cow.t < 1 && want[0] === -cow.dir[0] && want[1] === -cow.dir[1] && (cow.dir[0] || cow.dir[1])) { const f = cow.from; cow.from = cow.to; cow.to = f; cow.t = 1 - cow.t; cow.dir = want; }
    // a turn pressed ahead of time waits for the first junction that allows it
    // a turn pressed just after passing a junction still counts: she steps back onto it and turns
    if (want && cow.t < 0.5 && (cow.dir[0] || cow.dir[1]) && want[0] !== cow.dir[0] && want[1] !== cow.dir[1] && cowCan(cow.from[0] + want[0], cow.from[1] + want[1])) {
      cow.to = [cow.from[0] + want[0], cow.from[1] + want[1]]; cow.dir = want;
    }
    if (cow.t >= 1 && cow.from[0] === cow.to[0] && cow.from[1] === cow.to[1]) cow.t = 1;
    stepMover(cow, 4.6, dt, m => {
      const [c, r] = m.from;
      graze(c, r);
      if (want && cowCan(c + want[0], r + want[1])) return want;
      if ((m.dir[0] || m.dir[1]) && cowCan(c + m.dir[0], r + m.dir[1])) return m.dir;
      return null;
    });
    if (cow.dir[0]) cow.face = cow.dir[0];
    // the farmers
    for (const f of farmers) {
      if (f.wait > 0) { f.wait -= dt; continue; }
      if (f.stun > 0) { f.stun -= dt; continue; }
      stepMover(f, f.fear ? f.sp * 0.55 : f.sp, dt, m => {
        const [c, r] = m.from, tg = f.fear ? cow.to : farmerTarget(f), D = field(tg[0], tg[1]), sg = f.fear ? -1 : 1;
        let best = null, bd = 1e9;
        for (const d of [[0, -1], [-1, 0], [0, 1], [1, 0]]) {
          const n = c + d[0], k = r + d[1];
          if (cell(n, k) === '#') continue;
          if (inBarn(n, k) && !inBarn(c, r)) continue;                                   // once out, they stay out
          if (d[0] === -m.dir[0] && d[1] === -m.dir[1] && (m.dir[0] || m.dir[1])) continue;   // no turning back
          const v = sg * D[k][n] + (f.i === 3 || f.fear ? Math.random() * 3 : 0);
          if (v < bd) { bd = v; best = d; }
        }
        if (!best) for (const d of [[0, -1], [-1, 0], [0, 1], [1, 0]]) if (cell(c + d[0], r + d[1]) !== '#' && !(inBarn(c + d[0], r + d[1]) && !inBarn(c, r))) { best = d; break; }
        return best;
      });
    }
    // caught?
    const [x0, y0] = pos(cow);
    for (const f of farmers) {
      if (f.wait > 0) continue; const [fx, fy] = pos(f);
      if (f.fear && Math.hypot(fx - x0, fy - y0) < 0.75) {   // the bull bowls him over: back to the barn
        const pts = 200 * 2 ** Math.min(3, combo++); score += pts; pops.push({ x: fx, y: fy, t: 1.2, txt: '+' + pts });
        Object.assign(f, mover(...BARN[f.i]), { wait: 2.5, fear: false, stun: 0 }); continue;
      }
      if (f.stun > 0) continue;
      if (Math.hypot(fx - x0, fy - y0) < 0.62) {
        lives--; if (lives <= 0) { st = 'over'; el['.go'].hidden = false; el['.go'].textContent = TX[lang].again; el['.go'].focus(); return; }
        banner = TX[lang].caught; bannerT = 1.6; pause = 1.6; place(); return;
      }
    }
    if (apple) { apple.t -= dt; if (apple.t <= 0) apple = null; }
    for (const q of pops) q.t -= dt; pops = pops.filter(q => q.t > 0);
  }
  function toBull() {
    bull = 0.7 * Math.max(3.5, 8 - 0.8 * (lvl - 1));   // 5.6 s on the first meadow, down to 2.45 s combo = 0; banner = TX[lang].bull; bannerT = 1.2;
    for (const f of farmers) if (f.wait <= 0 && !inBarn(...f.to)) {
      f.fear = true;
      if (f.t < 1 && (f.dir[0] || f.dir[1])) { const a = f.from; f.from = f.to; f.to = a; f.t = 1 - f.t; f.dir = [-f.dir[0], -f.dir[1]]; }   // turn and run
    }
  }
  function graze(c, r) {
    const ch = grid[r][c];
    if (ch === '.') { grid[r][c] = ' '; score += 10; left--; eaten++; moo = Math.min(1, moo + 1 / 28); }
    else if (ch === 'o') { grid[r][c] = ' '; score += 50; left--; toBull(); }
    if (eaten === 70 && !apple) apple = { c: START[0], r: START[1], t: 9 }, eaten++;
    if (apple && apple.c === c && apple.r === r) { score += 200; apple = null; }
    if (!left) { lvl++; banner = TX[lang].clear; bannerT = 1.8; pause = 1.8; newMeadow(); }
  }
  // ---------- drawing ----------
  function drawBull(g, x, y, face) {
    g.save(); g.translate(x, y); g.scale(face < 0 ? -1.2 : 1.2, 1.2);
    const bob = Math.sin(time * 18) * 1.5;
    g.fillStyle = '#2b1d14'; g.beginPath(); g.ellipse(-3, 2 + bob, 16, 10, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(4, -2 + bob, 9, 9, 0, 0, 7); g.fill();                                   // the hump
    g.fillStyle = '#3a2618'; g.beginPath(); g.ellipse(12, -3, 8, 7, 0, 0, 7); g.fill();               // head, lowered
    g.fillStyle = '#5a3b2a'; g.beginPath(); g.ellipse(17, 0, 5, 4, 0, 0, 7); g.fill();
    g.fillStyle = '#ff3b2a'; g.beginPath(); g.arc(13, -6, 1.8, 0, 7); g.fill();                       // angry eye
    g.strokeStyle = '#f1e6c8'; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(8, -9); g.quadraticCurveTo(4, -18, 12, -20); g.moveTo(14, -9); g.quadraticCurveTo(22, -14, 24, -20); g.stroke();   // long horns
    g.strokeStyle = '#c9a24a'; g.lineWidth = 1.5; g.beginPath(); g.arc(19, 1, 2.5, 0, 7); g.stroke();   // nose ring
    g.fillStyle = 'rgba(255,255,255,.6)'; for (let k = 0; k < 2; k++) { const a = (time * 3 + k * 0.5) % 1; g.beginPath(); g.arc(24 + a * 10, 2 - a * 4, 2 + a * 3, 0, 7); g.fill(); }   // snorts
    g.restore();
  }
  function drawCow(g, x, y, face) {
    if (bull > 0 && (bull > 1.5 || Math.floor(time * 8) % 2)) return drawBull(g, x, y, face);
    g.save(); g.translate(x, y); g.scale(face < 0 ? -1 : 1, 1);
    const bob = st === 'play' && pause <= 0 ? Math.sin(time * 14) * 1.2 : 0;
    g.fillStyle = '#f4f1ea'; g.beginPath(); g.ellipse(-3, 2 + bob, 15, 10, 0, 0, 7); g.fill();
    g.fillStyle = '#2a2622'; g.beginPath(); g.ellipse(-8, 0 + bob, 5, 4, 0.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(2, 6 + bob, 4, 3, 0, 0, 7); g.fill();
    g.fillStyle = '#f4f1ea'; g.beginPath(); g.ellipse(11, -4, 8, 7, 0, 0, 7); g.fill();               // head
    g.fillStyle = '#e8a8a0'; g.beginPath(); g.ellipse(16, -1, 5, 4, 0, 0, 7); g.fill();               // muzzle
    g.fillStyle = '#2a2622'; g.beginPath(); g.arc(12, -7, 1.6, 0, 7); g.fill();
    g.strokeStyle = '#d8c9a8'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(8, -10); g.lineTo(6, -15); g.moveTo(13, -10); g.lineTo(15, -15); g.stroke();   // horns
    g.fillStyle = '#c99a2e'; g.beginPath(); g.arc(9, 3, 2.5, 0, 7); g.fill();                         // a bell
    g.restore();
  }
  function drawFarmer(g, f, x, y) {
    const stun = f.stun > 0, fear = f.fear && bull > 0;
    g.fillStyle = fear ? (bull < 1.5 && Math.floor(time * 8) % 2 ? '#f3efe6' : '#7fa7c9') : f.col; g.fillRect(x - 8, y - 6, 16, 16);                                            // shirt
    g.fillStyle = '#e2b48c'; g.beginPath(); g.arc(x, y - 10, 7, 0, 7); g.fill();
    g.fillStyle = '#d9bf6a'; g.beginPath(); g.ellipse(x, y - 14, 12, 4, 0, 0, 7); g.fill(); g.fillRect(x - 6, y - 21, 12, 7);   // straw hat
    g.fillStyle = '#3b2a17'; g.fillRect(x - 6, y + 10, 4, 6); g.fillRect(x + 2, y + 10, 4, 6);
    if (fear) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 3, y - 10, 2.6, 0, 7); g.arc(x + 3, y - 10, 2.6, 0, 7); g.fill(); g.fillStyle = '#7fb8ff'; g.beginPath(); g.arc(x + 9, y - 6 + Math.sin(time * 9) * 2, 2, 0, 7); g.fill(); }   // wide eyes and a sweat drop
    if (stun) { g.fillStyle = '#f1d24a'; for (let k = 0; k < 3; k++) { const a = time * 5 + k * 2.1; g.beginPath(); g.arc(x + Math.cos(a) * 12, y - 24 + Math.sin(a) * 4, 2.5, 0, 7); g.fill(); } }
  }
  function draw() {
    const g = cx, t = TX[lang];
    g.drawImage(bg, 0, 0);
    // grass tufts, clovers, the apple
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const ch = grid ? grid[r][c] : MAP[r][c], x = OX + c * TS + TS / 2, y = OY + r * TS + TS / 2;
      if (ch === '.') { g.strokeStyle = '#a8d05a'; g.lineWidth = 2; g.beginPath(); for (const a of [-0.5, 0, 0.5]) { g.moveTo(x, y + 5); g.lineTo(x + a * 10, y - 5); } g.stroke(); }
      if (ch === 'o') { const p = 1 + 0.12 * Math.sin(time * 6); g.fillStyle = '#4cc85a'; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.785; g.beginPath(); g.arc(x + Math.cos(a) * 6 * p, y + Math.sin(a) * 6 * p, 5.5 * p, 0, 7); g.fill(); } g.strokeStyle = '#1f6e2e'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5, y + 12); g.stroke(); }
    }
    if (apple) { const x = OX + apple.c * TS + TS / 2, y = OY + apple.r * TS + TS / 2; g.fillStyle = '#d33a2c'; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); g.strokeStyle = '#3a5a1c'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 3, y - 15); g.stroke(); }
    if (cow) {
      for (const f of farmers) { const [fx, fy] = pos(f); drawFarmer(g, f, OX + fx * TS + TS / 2, OY + fy * TS + TS / 2); }
      const [x, y] = pos(cow), X = OX + x * TS + TS / 2, Y = OY + y * TS + TS / 2;
      if (mooFx > 0) { g.strokeStyle = `rgba(255,255,255,${mooFx})`; g.lineWidth = 4; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(X, Y, (1 - mooFx) * 160 + k * 18, 0, 7); g.stroke(); } }
      drawCow(g, X, Y, cow.face);
      g.font = '700 20px "Alegreya Sans",sans-serif'; g.fillStyle = '#ffe27a';
      for (const q of pops) g.fillText(q.txt, OX + q.x * TS + 2, OY + q.y * TS - (1.2 - q.t) * 30);
    } else drawCow(g, OX + START[0] * TS + TS / 2, OY + START[1] * TS + TS / 2, 1);
    // the panel over the top wall
    g.fillStyle = 'rgba(29,40,42,.78)'; g.fillRect(OX, OY, COLS * TS, TS); g.fillStyle = '#f3efe6'; g.font = '700 19px "Alegreya Sans",sans-serif';
    g.fillText(t.level(lvl) + '   ' + t.score(score) + '   ' + t.lives + ' ' + '🐄'.repeat(Math.max(0, lives)), OX + 12, OY + 27);
    const mx = OX + COLS * TS - 230; g.fillText(t.moo, mx, OY + 27); g.fillStyle = '#555'; g.fillRect(mx + 70, OY + 13, 140, 16);
    g.fillStyle = moo >= 1 ? `hsl(${45 + 10 * Math.sin(time * 8)},90%,55%)` : '#e8b33a'; g.fillRect(mx + 70, OY + 13, 140 * moo, 16);
    let msg = bannerT > 0 ? banner : ''; if (st === 'intro') msg = t.title; if (st === 'over') msg = t.over;
    if (msg) { g.font = '700 28px "Alegreya Sans",sans-serif'; const w = g.measureText(msg).width; g.fillStyle = 'rgba(29,40,42,.8)'; g.fillRect(W / 2 - w / 2 - 20, 300, w + 40, 50); g.fillStyle = '#f3efe6'; g.fillText(msg, W / 2 - w / 2, 334); }
  }
  function loop(now) { const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now; step(dt); draw(); raf = requestAnimationFrame(loop); }
  function open(o = {}) {
    if (!root) build();
    lang = TX[o.lang] ? o.lang : 'es'; onClose = o.onClose || null;
    st = 'intro'; MAP = mazeOf(0); if (bg) bg = makeBg(); grid = MAP.map(r => r.slice()); cow = null; farmers = []; score = 0; lives = 3; lvl = 1; moo = 0;
    root.hidden = false; el['.go'].hidden = false; texts(); if (window.Mando) Mando.enter(root, lang);
    lastT = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    el['.go'].focus();
  }
  function close() { held.clear(); if (!root || root.hidden) return; cancelAnimationFrame(raf); if (window.Mando) Mando.exit(root); root.hidden = true; if (onClose) onClose(); }
  function setLang(l) { if (TX[l]) { lang = l; if (root && !root.hidden) texts(); } }
  window.Vaca = { open, close, setLang, get isOpen() { return !!root && !root.hidden; }, _t: { get MAP() { return MAP; }, cow: () => cow && { from: cow.from, to: cow.to, t: cow.t, dir: cow.dir }, state: () => ({ farmers: farmers.map(f => [f.to, +f.wait.toFixed(1), +f.stun.toFixed(1)]), cow: cow && cow.to, time: +time.toFixed(1), score, lives, moo: +moo.toFixed(2), bull: +bull.toFixed(1), fear: farmers.map(f => !!f.fear) }), bull: () => toBull(), field: (c, r) => { grid = MAP.map(x => x.slice()); return field(c, r); } } };
})();
