// "The greedy dragon": an original snake-style game for the model, written from scratch. Galician legends have
// no shortage of serpents and dragons, and this one is hungry: you steer it across the castle's meadows on a grid
// and it eats cows, sheep, hens and knights, its tail growing with every bite. Walls, oaks, granaries, towers and
// its own tail are to be avoided; knights are best taken from the side or behind, for head on their lance hurts.
// Its breath roasts whatever is just ahead. Ten fields. Opened from a door in Explore: Dragon.open({ lang, onClose }).
(function () {
  'use strict';
  const W = 960, H = 540, C = 30, COLS = 30, ROWS = 15, OX = 30, OY = 66, TOP = 40;   // canvas, cell, grid, field corner, timber board
  const SX = 6, SY = 7;                                                // where the dragon starts each field, heading east
  const GOALS = [8, 10, 12, 14, 16, 16, 18, 18, 20, 22];                                   // bites to clear each field
  // the fields: '#' a dry-stone wall, 'T' an oak, 'H' a granary (hórreo, a run along a row), 'K' a tower (2x2), '.' grass
  const LEVELS = [
    { name: { es: 'El prado', gl: 'O prado', en: 'The meadow' }, pop: 4, mix: { cow: 3, sheep: 3, hen: 2 }, map: [
      '..............................',
      '..............................',
      '....T....................T....',
      '..............................',
      '..............................',
      '.............###..............',
      '..............................',
      '..............................',
      '..............................',
      '..............................',
      '.............###..............',
      '..............................',
      '....T....................T....',
      '..............................',
      '..............................'] },
    { name: { es: 'La era y los hórreos', gl: 'A eira e os hórreos', en: 'The granaries' }, pop: 5, mix: { cow: 3, sheep: 3, hen: 2, knight: 1 }, map: [
      '..............................',
      '..............................',
      '.....HHHHH..........T.........',
      '..............................',
      '..............................',
      '..T.......................#...',
      '..........................#...',
      '..............................',
      '..............................',
      '...........................T..',
      '..............................',
      '..............................',
      '........T..........HHHHH......',
      '..............................',
      '..............................'] },
    { name: { es: 'Los muros de piedra', gl: 'Os muros de pedra', en: 'The stone walls' }, pop: 5, mix: { cow: 2, sheep: 2, hen: 3, knight: 2 }, map: [
      '..............................',
      '..............................',
      '...#######..........#######...',
      '..............................',
      '..............................',
      '....................#.........',
      '....................#.........',
      '....................#.........',
      '....................#.........',
      '..............................',
      '..............................',
      '.........#..........#.........',
      '...#######..........#######...',
      '..............................',
      '..............................'] },
    { name: { es: 'El patio del castillo', gl: 'O patio do castelo', en: 'The castle yard' }, pop: 6, mix: { cow: 2, sheep: 2, hen: 2, knight: 3 }, map: [
      '..............................',
      '..............................',
      '..............................',
      '.............########KK.......',
      '.............#.......KK.......',
      '.............#................',
      '..............................',
      '..............................',
      '..............................',
      '.............#................',
      '.............#.......KK.......',
      '.............########KK.......',
      '..............................',
      '....T.....................T...',
      '..............................'] },
    { name: { es: 'Las cuatro torres', gl: 'As catro torres', en: 'The four towers' }, pop: 6, mix: { cow: 1, sheep: 2, hen: 3, knight: 4 }, map: [
      '..............................',
      '..KK......................KK..',
      '..KK....##############....KK..',
      '..............................',
      '..............................',
      '.....#..................#.....',
      '.....#......######......#.....',
      '..............................',
      '.....#......######......#.....',
      '.....#..................#.....',
      '..............................',
      '..............................',
      '..KK....##############....KK..',
      '..KK......................KK..',
      '..............................'] },
    { name: { es: 'El robledal', gl: 'A carballeira', en: 'The oak wood' }, pop: 6, mix: { cow: 2, sheep: 3, hen: 3, knight: 3 }, map: [
      '..............................',
      '..T......T.......T......T.....',
      '..............................',
      '......T.......T.......T....T..',
      '..............................',
      '..T.......T.........T.........',
      '..............................',
      '................T.......T.....',
      '..............................',
      '..T.......T.........T......T..',
      '..............................',
      '......T.......T.......T.......',
      '..............................',
      '..T......T.......T......T.....',
      '..............................'] },
    { name: { es: 'El laberinto', gl: 'O labirinto', en: 'The maze' }, pop: 6, mix: { cow: 2, sheep: 2, hen: 3, knight: 4 }, map: [
      '..............................',
      '..########....######....####..',
      '..#......................#....',
      '..#....####......####....#....',
      '.......#..............#.......',
      '.......#..............#.......',
      '..............................',
      '..............................',
      '..............................',
      '.......#..............#.......',
      '.......#..............#.......',
      '..#....####......####....#....',
      '..#......................#....',
      '..########....######....####..',
      '..............................'] },
    { name: { es: 'La aldea', gl: 'A aldea', en: 'The village' }, pop: 7, mix: { cow: 2, sheep: 2, hen: 3, knight: 4 }, map: [
      '..............................',
      '...HHHH.....HHHH.....HHHH.....',
      '..............................',
      '..............................',
      '..T.....#.........#.......T...',
      '........#.........#...........',
      '........#.........#...........',
      '..............................',
      '..............................',
      '...........KK........KK.......',
      '...........KK........KK.......',
      '..............................',
      '.....HHHH.........HHHH........',
      '..............................',
      '..............................'] },
    { name: { es: 'Las murallas', gl: 'As murallas', en: 'The ramparts' }, pop: 7, mix: { cow: 1, sheep: 2, hen: 3, knight: 5 }, map: [
      '..............................',
      '..KK......................KK..',
      '..KK######.......#########KK..',
      '...#......................#...',
      '...#.....##########.......#...',
      '...#.....#................#...',
      '...#.....#................#...',
      '..............................',
      '...#.....#......KK........#...',
      '...#.....#......KK........#...',
      '...#.....##########.......#...',
      '...#......................#...',
      '..KK######.......#########KK..',
      '..KK......................KK..',
      '..............................'] },
    { name: { es: 'El castillo de Vimianzo', gl: 'O castelo de Vimianzo', en: 'Vimianzo castle' }, pop: 8, mix: { cow: 1, sheep: 2, hen: 3, knight: 6 }, map: [
      '..............................',
      '..............................',
      '....KK..##########..KK........',
      '....KK..............KK........',
      '....#................#........',
      '....#....HHHH........#...T....',
      '....#................#........',
      '..............................',
      '....#................#........',
      '....#.....###........#...T....',
      '....#................#........',
      '....KK..............KK........',
      '....KK..##########..KK........',
      '..............................',
      '..T......T.........T......T...'] }
  ];
  // what there is to eat: points, how much it adds to the tail, how often it may take a step and how likely it does
  const FOOD = {
    cow: { pts: 10, grow: 2, every: 2.4, p: 0.4 }, sheep: { pts: 15, grow: 1, every: 1, p: 0.55 },
    hen: { pts: 25, grow: 1, every: 0.3, p: 0.8 }, knight: { pts: 30, grow: 2, every: 0.62, p: 1 }, chest: { pts: 50, grow: 1 }
  };
  const TX = {
    es: { title: 'El dragón glotón', sub: 'Cómete todo lo que pilles en el prado',
      intro: 'Un juego imaginado. En las leyendas de Galicia no faltan serpientes y dragones, y este tiene mucha hambre. Guíalo por los prados del castillo y cómete vacas, ovejas, gallinas y caballeros: con cada bocado la cola se le alarga. No choques con los muros, los árboles ni con tu propia cola. A los caballeros, mejor de lado o por detrás: de frente te pinchan con la lanza. Con el fuego 🔥 asas lo que tengas delante (hasta 3 casillas) y ya no se mueve. Si aparece un cofre, ¡corre!',
      keys: '← ↑ ↓ → o WASD para girar · Espacio para echar fuego · en el móvil, desliza el dedo o usa el mando',
      start: 'Empezar', again: 'Jugar otra vez', close: 'Cerrar', level: n => `Nivel ${n}/${LEVELS.length}`, score: n => `Puntos: ${n}`, eaten: (a, b) => `Bocados: ${a}/${b}`,
      crash: '¡Ay! Te has dado un golpe.', bit: '¡Te has mordido la cola!', lance: '¡Lanzazo! De frente, no.', roast: '¡Asado!', chest: '¡Un tesoro!',
      win: '¡Qué banquete! El dragón se echa la siesta en la torre.', lose: 'Sin vidas: el dragón vuelve a su cueva con hambre.',
      left: 'Izquierda', up: 'Arriba', down: 'Abajo', right: 'Derecha', fire: 'Fuego' },
    gl: { title: 'O dragón lambón', sub: 'Cómeo todo no prado do castelo',
      intro: 'Un xogo imaxinado. Nas lendas de Galicia non faltan serpes e dragóns, e este ten moita fame. Guíao polos prados do castelo e come vacas, ovellas, galiñas e cabaleiros: con cada bocado o rabo faise máis longo. Non choques cos muros, coas árbores nin co teu propio rabo. Aos cabaleiros, mellor de lado ou por detrás: de fronte pícante coa lanza. Co lume 🔥 asas o que teñas diante (ata 3 casas) e xa non se move. Se aparece un cofre, corre!',
      keys: '← ↑ ↓ → ou WASD para virar · Espazo para botar lume · no móbil, arrastra o dedo ou usa o mando',
      start: 'Comezar', again: 'Xogar outra vez', close: 'Pechar', level: n => `Nivel ${n}/${LEVELS.length}`, score: n => `Puntos: ${n}`, eaten: (a, b) => `Bocados: ${a}/${b}`,
      crash: 'Ai! Batiches contra algo.', bit: 'Mordiches o rabo!', lance: 'Lanzada! De fronte, non.', roast: 'Asado!', chest: 'Un tesouro!',
      win: 'Que banquete! O dragón durme a sesta na torre.', lose: 'Sen vidas: o dragón volve á súa cova con fame.',
      left: 'Esquerda', up: 'Arriba', down: 'Abaixo', right: 'Dereita', fire: 'Lume' },
    en: { title: 'The greedy dragon', sub: 'Eat everything in the meadow',
      intro: 'An imagined game. Galician legends have no shortage of serpents and dragons, and this one is very hungry. Steer it across the castle meadows and eat cows, sheep, hens and knights: every bite makes its tail longer. Do not crash into the walls, the trees or your own tail. Take the knights from the side or from behind: head on, their lance will prick you. Your fire 🔥 roasts whatever is just ahead (up to 3 squares) and it stops moving. If a chest appears, hurry!',
      keys: '← ↑ ↓ → or WASD to turn · Space to breathe fire · on a phone, swipe or use the stick',
      start: 'Start', again: 'Play again', close: 'Close', level: n => `Level ${n}/${LEVELS.length}`, score: n => `Score: ${n}`, eaten: (a, b) => `Bites: ${a}/${b}`,
      crash: 'Ouch! You hit something.', bit: 'You bit your own tail!', lance: 'A lance! Not head on.', roast: 'Roasted!', chest: 'Treasure!',
      win: 'What a feast! The dragon takes a nap on the tower.', lose: 'Out of lives: the dragon goes back to its cave, still hungry.',
      left: 'Left', up: 'Up', down: 'Down', right: 'Right', fire: 'Fire' }
  };
  const css = `
.drg{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:#0b1214cc;padding:10px;font:16px/1.45 "Alegreya Sans",system-ui,sans-serif}
.drg[hidden],.drg [hidden]{display:none!important}
.drg .card{width:min(97vw,940px);max-height:97vh;overflow:auto;background:#efe8da;color:#1d1f20;border-radius:14px;padding:12px 16px;box-shadow:0 10px 40px #0008}
.drg h2{font-family:"Alegreya SC",Georgia,serif;font-size:28px;margin:0;line-height:1.05}
.drg .sub{margin:0 0 4px;color:#6b4a2e;font-weight:500}
.drg .intro{margin:0 0 6px;font-size:14px;line-height:1.35}
.drg canvas{display:block;width:min(100%,calc((97vh - 250px) * 16 / 9));min-width:min(100%,420px);height:auto;margin:0 auto;aspect-ratio:16/9;border-radius:8px;touch-action:none;user-select:none}
.drg .keys{text-align:center;font-size:13px;color:#555;margin:4px 0 0}
.drg .row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:6px 0 0}
.drg button{font:inherit;font-weight:500;min-height:42px;padding:0 16px;border-radius:999px;border:1.5px solid #2c3a3c;background:#fff8;color:#1d1f20;cursor:pointer;touch-action:manipulation}
.drg button.pri{background:#b5573a;border-color:#b5573a;color:#fff}
.drg button.pad{min-width:64px;font-size:20px}
.drg button:focus-visible{outline:3px solid #1f9d55;outline-offset:2px}`;

  let root, cv, cx, el = {}, lang = 'es', onClose = null, raf = 0, lastT = 0, bg = null, fieldImg = null;
  let st = 'intro', level = 0, lives = 3, score = 0, eaten = 0, grid = [];
  let segs = [], prev = [], dir = [1, 0], pdir = [1, 0], queue = [], grow = 0, acc = 0, wait = 0, dead = 0;
  let mobs = [], bits = [], pops = [], spawnT = 0, chestT = 0, cool = 0, flame = 0, reach = 0, tm = 0;
  let banner = '', bannerT = 0, shake = 0, swipe = null;
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cxp = x => OX + x * C + C / 2, cyp = y => OY + y * C + C / 2;
  const wall = (x, y) => x < 0 || y < 0 || x >= COLS || y >= ROWS || grid[y][x] !== '.';
  const onDragon = (x, y) => segs.some(s => s.x === x && s.y === y);
  const mobAt = (x, y) => mobs.find(m => m.x === x && m.y === y);

  function build() {
    const s0 = document.createElement('style'); s0.textContent = css; document.head.appendChild(s0);
    root = document.createElement('div'); root.className = 'drg'; root.hidden = true;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'drgT');
    root.innerHTML = `<div class="card"><h2 id="drgT"></h2><p class="sub"></p><p class="intro"></p>
      <canvas width="${W}" height="${H}" role="img"></canvas>
      <div class="row"><button class="pad bl">◀</button><button class="pad bu">▲</button><button class="pad bd">▼</button><button class="pad br">▶</button><button class="pad bf">🔥</button></div>
      <p class="keys"></p>
      <div class="row"><button class="pri go"></button><button class="close"></button></div></div>`;
    document.body.appendChild(root);
    cv = root.querySelector('canvas'); cx = cv.getContext('2d');
    ['h2', '.sub', '.intro', '.keys', '.go', '.close', '.bl', '.bu', '.bd', '.br', '.bf'].forEach(q => (el[q] = root.querySelector(q)));
    el['.go'].addEventListener('click', start);
    el['.close'].addEventListener('click', close);
    root.addEventListener('click', e => { if (e.target === root) close(); });
    const pad = (b, d) => b.addEventListener('pointerdown', e => { e.preventDefault(); if (d) turn(d); else fire(); });
    pad(el['.bl'], [-1, 0]); pad(el['.bu'], [0, -1]); pad(el['.bd'], [0, 1]); pad(el['.br'], [1, 0]); pad(el['.bf'], null);
    // a swipe on the board turns the dragon (several turns in one drag), a tap or a click breathes fire
    cv.addEventListener('pointerdown', e => {
      if (st !== 'play') return; e.preventDefault();
      swipe = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    });
    cv.addEventListener('pointermove', e => {
      if (!swipe || e.pointerId !== swipe.id) return;
      const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
      if (Math.hypot(dx, dy) > 22) { turn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]); swipe.x = e.clientX; swipe.y = e.clientY; swipe.moved = true; }
    });
    const up = e => { if (!swipe || e.pointerId !== swipe.id) return; if (!swipe.moved && e.type === 'pointerup') fire(); swipe = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    if (window.Mando) Mando.attach(root, { stick: { mode: '4', onDir: d => { if (d) turn(d); } }, action: { icon: '🔥', onDown: () => fire(), onUp: () => {} } });   // touch screens: full screen, thumb-stick and fire button
    const KD = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] };
    addEventListener('keydown', e => {
      if (root.hidden) return; e.stopPropagation();
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (k === 'Escape') { e.preventDefault(); close(); return; }
      if (KD[k]) { e.preventDefault(); turn(KD[k]); }
      if (k === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); if (st === 'play') { if (!e.repeat) fire(); } else if (!e.repeat) start(); }
    }, true);
    addEventListener('keyup', e => { if (root.hidden) return; e.stopPropagation(); }, true);
    bg = makeBg();
  }
  // ---------- the scene, drawn once: a mown meadow inside a granite wall with a red-roofed turret at each corner,
  // and the timber board across the top for the score ----------
  function ashlar(g, x0, y0, w, h, rowH) {
    for (let y = y0, row = 0; y < y0 + h; y += rowH, row++) for (let x = x0 - (row % 2) * 11; x < x0 + w; ) {
      const bw = 18 + rnd() * 16, v = 150 + rnd() * 40 | 0; g.fillStyle = `rgb(${v},${v - 5},${v - 15})`;
      const a = Math.max(x, x0), b = Math.min(x + bw, x0 + w), hh = Math.min(rowH - 2, y0 + h - y - 1);
      if (b > a + 2 && hh > 1) g.fillRect(a + 1, y + 1, b - a - 2, hh);
      x += bw;
    }
  }
  function roof(g, x, y, s) {                                          // a square hip roof of red tiles seen from above
    const cx0 = x + s / 2, cy0 = y + s / 2, faces = [['#c0623f', [x, y], [x + s, y]], ['#a64e33', [x + s, y], [x + s, y + s]], ['#8f4029', [x + s, y + s], [x, y + s]], ['#b2593a', [x, y + s], [x, y]]];
    for (const [col, a, b] of faces) {
      g.fillStyle = col; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(cx0, cy0); g.fill();
      g.strokeStyle = '#00000022'; g.lineWidth = 1;                    // tile courses, parallel to the eaves
      for (let k = 1; k < 6; k++) { const t = k / 6; g.beginPath(); g.moveTo(a[0] + (cx0 - a[0]) * t, a[1] + (cy0 - a[1]) * t); g.lineTo(b[0] + (cx0 - b[0]) * t, b[1] + (cy0 - b[1]) * t); g.stroke(); }
    }
    g.strokeStyle = '#e8d9b8aa'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y + s); g.moveTo(x + s, y); g.lineTo(x, y + s); g.stroke();
    g.fillStyle = '#d9c9a8'; g.beginPath(); g.arc(cx0, cy0, 2.5, 0, 7); g.fill();
  }
  function makeBg() {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); seed = 5;
    g.fillStyle = '#7a9f55'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) { g.fillStyle = rnd() < 0.5 ? '#86aa5e55' : '#6c914a55'; g.beginPath(); g.ellipse(rnd() * W, OY + rnd() * ROWS * C, 30 + rnd() * 60, 14 + rnd() * 24, rnd() * 3, 0, 7); g.fill(); }
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if ((x + y) % 2) { g.fillStyle = '#ffffff0c'; g.fillRect(OX + x * C, OY + y * C, C, C); }   // mowing
    for (let i = 0; i < 900; i++) { g.fillStyle = rnd() < 0.5 ? '#5f8540' : '#93b768'; g.fillRect(OX + rnd() * COLS * C, OY + rnd() * ROWS * C, 1.5, 3 + rnd() * 2); }
    for (let i = 0; i < 70; i++) { g.fillStyle = ['#f4f1e4', '#f0d24a', '#e8e0f0'][i % 3]; g.beginPath(); g.arc(OX + rnd() * COLS * C, OY + rnd() * ROWS * C, 1.6, 0, 7); g.fill(); }
    // the wall around the field: granite ashlar with a coping, and its shadow on the grass
    g.fillStyle = '#4a4740'; g.fillRect(0, TOP, W, OY - TOP); g.fillRect(0, OY + ROWS * C, W, H - OY - ROWS * C); g.fillRect(0, TOP, OX, H); g.fillRect(W - OX, TOP, OX, H);
    ashlar(g, 0, TOP, W, OY - TOP - 2, 12); ashlar(g, 0, OY + ROWS * C + 2, W, H - OY - ROWS * C - 2, 11);
    ashlar(g, 0, OY - 2, OX - 2, ROWS * C + 4, 15); ashlar(g, W - OX + 2, OY - 2, OX - 2, ROWS * C + 4, 15);
    g.fillStyle = '#00000030'; g.fillRect(OX, OY, COLS * C, 5); g.fillRect(OX, OY, 5, ROWS * C);
    // corner turrets
    for (const [x, y] of [[-3, TOP - 2], [W - OX - 5, TOP - 2], [-3, H - 36], [W - OX - 5, H - 36]]) { g.fillStyle = '#0005'; g.fillRect(x + 3, y + 3, 38, 38); g.fillStyle = '#a39d91'; g.fillRect(x, y, 38, 38); roof(g, x + 2, y + 2, 34); }
    // the timber board for the score
    const wd = g.createLinearGradient(0, 0, 0, TOP); wd.addColorStop(0, '#9a6532'); wd.addColorStop(1, '#6e4320'); g.fillStyle = wd; g.fillRect(0, 0, W, TOP);
    g.strokeStyle = '#5a3416'; g.lineWidth = 1; for (let i = 0; i < 14; i++) { const y = 4 + rnd() * (TOP - 8); g.beginPath(); g.moveTo(rnd() * 200, y); g.lineTo(200 + rnd() * W, y + (rnd() - 0.5) * 3); g.stroke(); }
    g.fillStyle = '#3b2a17'; g.fillRect(0, TOP - 3, W, 3);
    for (const x of [10, W - 10]) { g.fillStyle = '#5a5f62'; g.beginPath(); g.arc(x, TOP / 2, 4, 0, 7); g.fill(); }
    return c;
  }
  // the field's obstacles on top of the scene, drawn once per field
  function makeField() {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); seed = 77 + level * 13;
    g.drawImage(bg, 0, 0);
    const at = (x, y) => (x < 0 || y < 0 || x >= COLS || y >= ROWS) ? '' : grid[y][x];
    // shadows first
    g.fillStyle = '#00000030';
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const k = grid[y][x]; if (k === '#' || k === 'H' || k === 'K') g.fillRect(OX + x * C + 4, OY + y * C + 5, C, C);
      if (k === 'T') { g.beginPath(); g.ellipse(cxp(x) + 6, cyp(y) + 7, 19, 16, 0, 0, 7); g.fill(); }
    }
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const k = grid[y][x], X = OX + x * C, Y = OY + y * C;
      if (k === '#') {                                                 // a dry-stone wall: fieldstones packed tight
        g.fillStyle = '#5e5a52'; g.fillRect(X, Y, C, C);
        for (let i = 0; i < 6; i++) {
          const v = 135 + rnd() * 50 | 0, sx = X + 2 + (i % 3) * 9 + rnd() * 2, sy = Y + 2 + (i / 3 | 0) * 14 + rnd() * 2;
          g.fillStyle = `rgb(${v},${v - 4},${v - 12})`; g.beginPath(); g.ellipse(sx + 4.5, sy + 6, 5 + rnd(), 6 + rnd(), rnd(), 0, 7); g.fill();
          g.fillStyle = '#ffffff30'; g.beginPath(); g.ellipse(sx + 3.5, sy + 4, 2.5, 2, 0, 0, 7); g.fill();
        }
        if (rnd() < 0.3) { g.fillStyle = '#8fa86a90'; g.fillRect(X + 4 + rnd() * 18, Y + 20, 8, 3); }   // a little moss
      }
      if (k === 'T') {                                                 // an oak, its crown spreading past its square
        const x0 = cxp(x), y0 = cyp(y);
        for (const [col, n, r0] of [['#3c6229', 9, 17], ['#4c7a33', 7, 12], ['#68984a', 5, 6]]) for (let i = 0; i < n; i++) {
          const a = i / n * 6.283 + rnd(), d = r0 * 0.55 * rnd(); g.fillStyle = col; g.beginPath(); g.arc(x0 + Math.cos(a) * d - (col === '#68984a' ? 4 : 0), y0 + Math.sin(a) * d - (col === '#68984a' ? 4 : 0), r0 * 0.6 + rnd() * 3, 0, 7); g.fill();
        }
      }
      if (k === 'H' && at(x - 1, y) !== 'H') {                         // a granary: a long gabled roof on stone piers
        let n = 1; while (at(x + n, y) === 'H') n++;
        const L = n * C;
        g.fillStyle = '#9b958a'; for (const px of [X + 2, X + L - 8]) for (const py of [Y - 1, Y + C - 5]) g.fillRect(px, py, 6, 6);
        g.fillStyle = '#b5573a'; g.fillRect(X + 1, Y + 2, L - 2, C / 2 - 2); g.fillStyle = '#93432c'; g.fillRect(X + 1, Y + C / 2, L - 2, C / 2 - 2);
        g.strokeStyle = '#00000026'; g.lineWidth = 1; for (let tx = X + 5; tx < X + L - 2; tx += 5) { g.beginPath(); g.moveTo(tx, Y + 2); g.lineTo(tx, Y + C - 2); g.stroke(); }
        g.fillStyle = '#d9cfba'; g.fillRect(X, Y + C / 2 - 2, L, 4);   // the granite ridge
        g.fillStyle = '#c9c0ae'; g.fillRect(X - 1, Y + 1, 4, C - 2); g.fillRect(X + L - 3, Y + 1, 4, C - 2);   // gable ends
        g.strokeStyle = '#e8e0cc'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X + 1, Y + C / 2 - 7); g.lineTo(X + 1, Y + C / 2 + 7); g.moveTo(X - 4, Y + C / 2); g.lineTo(X + 6, Y + C / 2); g.stroke();   // the cross
        g.fillStyle = '#e8e0cc'; g.beginPath(); g.arc(X + L - 1, Y + C / 2, 4, 0, 7); g.fill();   // and the pinnacle
      }
      if (k === 'K' && at(x - 1, y) !== 'K' && at(x, y - 1) !== 'K') {  // a tower, two squares a side, with a hip roof
        g.fillStyle = '#8f897d'; g.fillRect(X, Y, 2 * C, 2 * C);
        g.save(); g.beginPath(); g.rect(X, Y, 2 * C, 2 * C); g.clip(); ashlar(g, X, Y, 2 * C, 2 * C, 10); g.restore();
        roof(g, X + 5, Y + 5, 2 * C - 10);
      }
    }
    return c;
  }
  function texts() {
    const t = TX[lang]; root.setAttribute('lang', lang);
    el.h2.textContent = t.title; el['.sub'].textContent = t.sub; el['.intro'].textContent = t.intro; el['.keys'].textContent = t.keys;
    el['.go'].textContent = st === 'intro' ? t.start : t.again; el['.close'].textContent = t.close;
    el['.bl'].setAttribute('aria-label', t.left); el['.bu'].setAttribute('aria-label', t.up); el['.bd'].setAttribute('aria-label', t.down);
    el['.br'].setAttribute('aria-label', t.right); el['.bf'].setAttribute('aria-label', t.fire);
    cv.setAttribute('aria-label', t.title + ' — ' + t.sub);
  }
  function start() {
    st = 'play'; level = 0; lives = 3; score = 0; loadLevel(); el['.go'].hidden = true; cv.focus && cv.focus();
  }
  function loadLevel() {
    grid = LEVELS[level].map.map(r => [...r]); fieldImg = makeField();
    mobs = []; bits = []; pops = []; eaten = 0; spawnT = 0.3; chestT = 14 + Math.random() * 6; cool = 0; flame = 0;
    placeDragon(); wait = 1.8;
    banner = TX[lang].level(level + 1) + ' · ' + LEVELS[level].name[lang]; bannerT = 2;
    for (let i = 0; i < LEVELS[level].pop; i++) spawn();
  }
  function placeDragon() {
    segs = [0, 1, 2, 3].map(i => ({ x: SX - i, y: SY })); prev = segs.map(s => ({ ...s }));
    dir = [1, 0]; pdir = [1, 0]; queue = []; grow = 0; acc = 0; dead = 0;
    mobs = mobs.filter(m => !(m.y === SY && m.x <= SX + 6) && !(m.k === 'knight' && m.y === SY));   // clear the runway
  }
  const stepT = () => Math.max(0.075, 0.19 - Math.min(level, 5) * 0.016 - Math.max(0, level - 5) * 0.006 - (segs.length - 4) * 0.0022);   // quicker each field, gently after the fifth
  function turn(d) {
    if (st !== 'play' || dead > 0) return;
    const last = queue.length ? queue[queue.length - 1] : dir;
    if ((d[0] === last[0] && d[1] === last[1]) || (d[0] === -last[0] && d[1] === -last[1])) return;
    if (queue.length < 2) queue.push(d);
    if (wait > 0.3) wait = 0.3;                                        // a turn at the start sets off sooner
  }
  function pick(mix) { let n = 0; for (const k in mix) n += mix[k]; let r = Math.random() * n; for (const k in mix) if ((r -= mix[k]) < 0) return k; return 'cow'; }
  function freeCell(far) {
    const h = segs[0];
    for (let tries = 0; tries < 200; tries++) {
      const x = Math.random() * COLS | 0, y = Math.random() * ROWS | 0;
      if (wall(x, y) || onDragon(x, y) || mobAt(x, y)) continue;
      if (Math.abs(x - h.x) + Math.abs(y - h.y) < far) continue;
      if (y === h.y && Math.sign(x - h.x) === dir[0] && dir[0]) continue;   // not straight in the dragon's path
      if (x === h.x && Math.sign(y - h.y) === dir[1] && dir[1]) continue;
      return [x, y];
    }
    return null;
  }
  function spawn(kind) {
    const p = freeCell(5); if (!p) return;
    const k = kind || pick(LEVELS[level].mix), D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    mobs.push({ k, x: p[0], y: p[1], px: p[0], py: p[1], d: D[Math.random() * 4 | 0], t: Math.random() * 2, mt: 9, born: 0, roast: false, ph: Math.random() * 6, v: Math.random() < 0.4 ? 1 : 0, life: 9 });
  }
  function crash(msg) {
    lives--; dead = 1.3; shake = 0.35; banner = msg; bannerT = 1.3; queue = [];
    const h = segs[0]; burst(cxp(h.x), cyp(h.y), '#c99a3e', 10);
  }
  function burst(x, y, col, n = 7) { for (let i = 0; i < n; i++) bits.push({ x, y, vx: (Math.random() - 0.5) * 200, vy: (Math.random() - 0.5) * 200, life: 0.6, c: col }); }
  function tick() {
    pdir = dir; if (queue.length) dir = queue.shift();
    const h = segs[0], nx = h.x + dir[0], ny = h.y + dir[1];
    if (wall(nx, ny)) return crash(TX[lang].crash);
    const body = segs.slice(0, grow > 0 ? segs.length : segs.length - 1);
    if (body.some(s => s.x === nx && s.y === ny)) return crash(TX[lang].bit);
    const m = mobAt(nx, ny);
    if (m && m.k === 'knight' && !m.roast && m.d[0] === -dir[0] && m.d[1] === -dir[1]) return crash(TX[lang].lance);
    const old = segs.map(s => ({ x: s.x, y: s.y }));
    segs.unshift({ x: nx, y: ny }); if (grow > 0) grow--; else segs.pop();
    prev = segs.map((s, i) => i === 0 ? old[0] : (old[i] || old[i - 1]));
    if (m) eat(m);
  }
  function eat(m) {
    mobs.splice(mobs.indexOf(m), 1);
    const F = FOOD[m.k], pts = F.pts + level * 2 + (m.roast ? 5 : 0);
    score += pts; grow += F.grow; eaten++;
    pops.push({ x: cxp(m.x), y: cyp(m.y) - 10, t: 1, txt: '+' + pts });
    const col = { cow: '#c98a45', sheep: '#f1ede2', hen: '#f4ead6', knight: '#9a9ea2', chest: '#e1b54a' }[m.k];
    burst(cxp(m.x), cyp(m.y), m.roast ? '#7a4a26' : col, 9);
    if (m.k === 'chest') { banner = TX[lang].chest; bannerT = 1.1; }
    if (eaten >= GOALS[level]) { level++; score += 100; if (level >= LEVELS.length) end(true); else loadLevel(); }
  }
  // breath of fire: reaches up to three squares ahead, stopped by a wall; the first creature in it is roasted on the spot
  function fire() {
    if (st !== 'play' || dead > 0 || cool > 0) return;
    cool = 1.6; flame = 0.5; reach = 0;
    const h = segs[0], d = dir;
    for (let i = 1; i <= 3; i++) {
      const x = h.x + d[0] * i, y = h.y + d[1] * i; if (wall(x, y) || onDragon(x, y)) break; reach = i;
      const m = mobAt(x, y);
      if (m && m.k !== 'chest') {
        if (!m.roast) { m.roast = true; score += 5; pops.push({ x: cxp(x), y: cyp(y) - 12, t: 1, txt: TX[lang].roast }); burst(cxp(x), cyp(y), '#f3a53a', 8); }
        break;
      }
    }
  }
  function end(won) { st = won ? 'won' : 'lost'; dead = 0; el['.go'].hidden = false; el['.go'].textContent = TX[lang].again; el['.go'].focus(); }
  function moveMob(m) {
    const D = [[1, 0], [-1, 0], [0, 1], [0, -1]], h = segs[0];
    const ok = d => {
      const x = m.x + d[0], y = m.y + d[1];
      if (wall(x, y) || onDragon(x, y) || mobAt(x, y)) return false;
      if (m.k === 'knight' && x === h.x + dir[0] && y === h.y + dir[1]) return false;   // fair play: no stepping right under the dragon's nose
      return true;
    };
    let d = null;
    if (m.k === 'knight') {
      if (ok(m.d) && Math.random() > 0.12) d = m.d;
      else { const opts = D.filter(o => ok(o) && !(o[0] === -m.d[0] && o[1] === -m.d[1])); d = opts.length ? opts[Math.random() * opts.length | 0] : (ok([-m.d[0], -m.d[1]]) ? [-m.d[0], -m.d[1]] : null); }
    } else if (m.k === 'hen' && Math.abs(m.x - h.x) + Math.abs(m.y - h.y) <= 4) {   // a hen runs from the dragon, a little at random
      const opts = D.filter(ok).map(o => [o, Math.abs(m.x + o[0] - h.x) + Math.abs(m.y + o[1] - h.y) + Math.random() * 1.5]).sort((a, b) => b[1] - a[1]);
      d = opts.length ? opts[0][0] : null;
    } else { const opts = D.filter(ok); d = opts.length ? opts[Math.random() * opts.length | 0] : null; }
    if (!d) return;
    m.px = m.x; m.py = m.y; m.x += d[0]; m.y += d[1]; m.d = d; m.mt = 0;
  }
  function step(dt) {
    tm += dt; bannerT -= dt; shake = Math.max(0, shake - dt); cool = Math.max(0, cool - dt); flame = Math.max(0, flame - dt);
    for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 0.92; b.vy *= 0.92; b.life -= dt; }
    bits = bits.filter(b => b.life > 0);
    for (const p of pops) { p.t -= dt; p.y -= 30 * dt; }
    pops = pops.filter(p => p.t > 0);
    if (st !== 'play') return;
    if (dead > 0) { dead -= dt; if (dead <= 0) { if (lives <= 0) end(false); else { placeDragon(); wait = 1.2; } } return; }
    if (wait > 0) wait -= dt;
    else {
      acc += dt;
      const lv = level;
      while (acc >= stepT()) { acc -= stepT(); tick(); if (dead > 0 || st !== 'play' || lv !== level) break; }
      if (dead > 0 || st !== 'play' || lv !== level) return;
    }
    // the creatures
    for (const m of mobs) {
      m.mt += dt; m.ph += dt; m.born = Math.min(1, m.born + dt * 3);
      if (m.k === 'chest') { m.life -= dt; if (m.life <= 0) { m.dead = true; burst(cxp(m.x), cyp(m.y), '#e1b54a', 6); } continue; }
      if (m.roast) continue;
      if ((m.t -= dt) > 0) continue;
      const F = FOOD[m.k]; m.t = F.every * (0.7 + Math.random() * 0.6);
      if (Math.random() < F.p) moveMob(m);
    }
    mobs = mobs.filter(m => !m.dead);
    if (mobs.filter(m => m.k !== 'chest').length < LEVELS[level].pop && (spawnT -= dt) <= 0) { spawn(); spawnT = 0.8; }
    if ((chestT -= dt) <= 0) { chestT = 15 + Math.random() * 8; if (!mobs.some(m => m.k === 'chest')) spawn('chest'); }
  }
  // ---------- drawing ----------
  function ol(g) { g.strokeStyle = '#00000045'; g.lineWidth = 1.2; g.stroke(); }
  function drawCow(g, m, ro) {
    const b = ro ? '#7a4a26' : '#c98a45', dk = ro ? '#5a3418' : '#a86c30', hx = 12 + Math.sin(m.ph * 1.7) * 1.5;
    g.strokeStyle = dk; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(-12, 0); g.quadraticCurveTo(-17, Math.sin(m.ph * 3) * 4, -19, 2); g.stroke();
    g.fillStyle = b; g.beginPath(); g.ellipse(-1, 0, 13, 9, 0, 0, 7); g.fill(); ol(g);
    g.fillStyle = ro ? '#8a5a32' : '#dca466'; g.beginPath(); g.ellipse(-3, -1, 7, 4, 0.2, 0, 7); g.fill();
    g.strokeStyle = ro ? '#c9b494' : '#f1e6cc'; g.lineWidth = 2.2;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(hx - 1, s * 3); g.quadraticCurveTo(hx - 3, s * 10, hx + 3, s * 11); g.stroke(); }
    g.fillStyle = dk; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(hx - 3, s * 6.5, 3, 1.8, 0, 0, 7); g.fill(); }
    g.beginPath(); g.ellipse(hx, 0, 6.5, 5, 0, 0, 7); g.fill();
    g.fillStyle = ro ? '#9a6a4a' : '#ecc4ac'; g.beginPath(); g.ellipse(hx + 5, 0, 3, 4, 0, 0, 7); g.fill();
  }
  function drawSheep(g, m, ro) {
    const wo = ro ? '#a5764a' : '#f1ede2';
    const P = [[-7, -4], [-7, 4], [-1, -6], [-1, 6], [5, -4], [5, 4], [-10, 0], [0, 0]];
    g.fillStyle = ro ? '#6a4628' : '#c4bca9'; for (const [x, y] of P) { g.beginPath(); g.arc(x, y, 6.5, 0, 7); g.fill(); }
    g.fillStyle = wo; for (const [x, y] of P) { g.beginPath(); g.arc(x, y, 5.5, 0, 7); g.fill(); }
    g.fillStyle = '#2d2a27'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(9, s * 5, 3, 1.6, s * 0.5, 0, 7); g.fill(); }
    g.beginPath(); g.ellipse(12 + Math.sin(m.ph * 2) * 0.8, 0, 5, 4, 0, 0, 7); g.fill();
  }
  function drawHen(g, m, ro) {
    const b = ro ? '#9a6334' : m.v ? '#b8692e' : '#efe6d2', leg = Math.sin(m.ph * 20) * 2;
    g.fillStyle = '#e8b33a'; g.fillRect(-1 + leg, -4, 3, 1.5); g.fillRect(-1 - leg, 2.5, 3, 1.5);
    g.fillStyle = ro ? '#5a3418' : '#3d3a36'; g.beginPath(); g.moveTo(-6, 0); g.lineTo(-12, -4); g.lineTo(-11, 4); g.fill();
    g.fillStyle = b; g.beginPath(); g.ellipse(0, 0, 7.5, 6, 0, 0, 7); g.fill(); ol(g);
    g.beginPath(); g.arc(7, 0, 4, 0, 7); g.fill(); ol(g);
    g.fillStyle = '#d33a2c'; g.beginPath(); g.ellipse(6.5, 0, 3, 1.3, 0, 0, 7); g.fill();
    g.fillStyle = '#e8b33a'; g.beginPath(); g.moveTo(10.5, -1.6); g.lineTo(14, 0); g.lineTo(10.5, 1.6); g.fill();
  }
  function drawKnight(g, m, ro) {
    const sw = Math.sin(m.ph * 9) * 1.5;
    g.lineCap = 'round';
    g.strokeStyle = ro ? '#4a3020' : '#7a5130'; g.lineWidth = 3; g.beginPath(); g.moveTo(-9, 7); g.lineTo(24, 7); g.stroke();   // the lance, couched forward
    g.fillStyle = ro ? '#5a5652' : '#d5d8da'; g.beginPath(); g.moveTo(23, 3.5); g.lineTo(32, 7); g.lineTo(23, 10.5); g.fill();
    g.fillStyle = ro ? '#5a2a14' : '#e1b54a'; g.beginPath(); g.moveTo(17, 7); g.lineTo(11, 12 + sw); g.lineTo(13, 7); g.fill();   // pennant
    g.fillStyle = ro ? '#4a2414' : '#8a2418'; g.beginPath(); g.ellipse(-1, 0, 7.5, 11, 0, 0, 7); g.fill(); ol(g);   // surcoat over the shoulders
    g.fillStyle = ro ? '#6a4a2a' : '#e1b54a'; g.fillRect(-7, -1, 12, 2);
    g.fillStyle = ro ? '#5a3418' : '#e1b54a'; g.beginPath(); g.ellipse(1, -10, 8, 4.5, 0, 0, 7); g.fill(); ol(g);   // the shield on the left arm
    g.fillStyle = ro ? '#3a2418' : '#9b2a20'; g.fillRect(-1, -14, 4, 8);
    const hg = g.createRadialGradient(0, -2, 1, 1, 0, 7); hg.addColorStop(0, ro ? '#7a7672' : '#e4e7e9'); hg.addColorStop(1, ro ? '#3a3632' : '#7d8286');
    g.fillStyle = hg; g.beginPath(); g.arc(1, 0, 6.5, 0, 7); g.fill(); ol(g);   // the helm
    g.strokeStyle = '#1d1f20'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(6.5, -3); g.lineTo(6.5, 3); g.stroke();
    g.fillStyle = ro ? '#3a2418' : '#c8392c'; g.beginPath(); g.ellipse(-5, 0, 4, 2, 0, 0, 7); g.fill();   // the plume
  }
  function drawChest(g, m) {
    if (m.life < 3 && Math.floor(m.life * 6) % 2) return;
    g.fillStyle = '#00000030'; g.fillRect(-10, -6, 24, 18);
    g.fillStyle = '#8a5a2b'; g.fillRect(-12, -9, 24, 18); g.fillStyle = '#6e4320'; g.fillRect(-12, -9, 24, 6);
    g.fillStyle = '#e1b54a'; g.fillRect(-12, -3.5, 24, 2); g.fillRect(-8, -9, 3, 18); g.fillRect(5, -9, 3, 18);
    g.fillStyle = '#f6e7a8'; g.fillRect(-2, -4, 4, 5);
    const a = m.ph * 3; g.strokeStyle = '#fff6c8'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(10 + Math.cos(a) * 5, -12 + Math.sin(a) * 5); g.lineTo(10 - Math.cos(a) * 5, -12 - Math.sin(a) * 5); g.moveTo(10 - Math.sin(a) * 5, -12 + Math.cos(a) * 5); g.lineTo(10 + Math.sin(a) * 5, -12 - Math.cos(a) * 5); g.stroke();
  }
  const DRAW = { cow: drawCow, sheep: drawSheep, hen: drawHen, knight: drawKnight, chest: drawChest };
  function drawMob(g, m) {
    const md = Math.min(0.28, (FOOD[m.k].every || 1) * 0.8), f = Math.min(1, m.mt / md);
    const x = cxp(m.px) + (cxp(m.x) - cxp(m.px)) * f, y = cyp(m.py) + (cyp(m.y) - cyp(m.py)) * f, s = (0.4 + 0.6 * m.born) * (m.k === 'chest' ? 1.1 : 1.3);
    g.save(); g.translate(x, y); g.scale(s, s);
    if (m.k !== 'chest') { g.fillStyle = '#00000028'; g.beginPath(); g.ellipse(3, 4, 13, 10, 0, 0, 7); g.fill(); g.rotate(Math.atan2(m.d[1], m.d[0])); }
    DRAW[m.k](g, m, m.roast);
    g.restore();
    if (m.roast) {                                                     // a wisp of steam off the roast
      g.strokeStyle = '#ffffff70'; g.lineWidth = 2; g.lineCap = 'round';
      for (const o of [-4, 4]) { const k = (tm * 0.8 + (o > 0 ? 0.5 : 0)) % 1; g.globalAlpha = 1 - k; g.beginPath(); g.moveTo(x + o, y - 6 - k * 14); g.quadraticCurveTo(x + o + 4, y - 10 - k * 14, x + o, y - 14 - k * 14); g.stroke(); }
      g.globalAlpha = 1;
    }
  }
  function lerpAng(a, b, t) { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * t; }
  function drawDragon(g, f) {
    if (dead > 0 && Math.floor(dead * 10) % 2) return;
    const P = segs.map((s, i) => { const p = prev[i] || s; return [cxp(p.x) + (cxp(s.x) - cxp(p.x)) * f, cyp(p.y) + (cyp(s.y) - cyp(p.y)) * f]; });
    const n = P.length, R = i => 12.5 - 7 * (i / Math.max(1, n - 1));
    const seg = (col, extra, dx, dy) => { g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; for (let i = n - 1; i >= 1; i--) { g.lineWidth = 2 * R(i) + extra; g.beginPath(); g.moveTo(P[i][0] + dx, P[i][1] + dy); g.lineTo(P[i - 1][0] + dx, P[i - 1][1] + dy); g.stroke(); } };
    seg('#00000028', 0, 4, 5);                                         // shadow
    // the wings, at the shoulders, flapping
    const a1 = Math.atan2(P[0][1] - P[1][1], P[0][0] - P[1][0]), fl = 0.78 + 0.22 * Math.sin(tm * 8);
    g.save(); g.translate(P[1][0], P[1][1]); g.rotate(a1);
    for (const s of [-1, 1]) {
      const sp = 30 * fl;
      g.fillStyle = '#4c7232'; g.strokeStyle = '#22391a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(6, s * 6); g.lineTo(-1, s * (6 + sp)); g.quadraticCurveTo(-5, s * (5 + sp * 0.6), -9, s * (6 + sp * 0.8)); g.quadraticCurveTo(-12, s * (5 + sp * 0.45), -17, s * (6 + sp * 0.55)); g.quadraticCurveTo(-13, s * 11, -10, s * 5); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#d6a64a'; g.lineWidth = 1.8; g.beginPath();
      for (const [tx, ty] of [[-1, 6 + sp], [-9, 6 + sp * 0.8], [-17, 6 + sp * 0.55]]) { g.moveTo(4, s * 6); g.lineTo(tx, s * ty); } g.stroke();
    }
    g.restore();
    seg('#2c4a22', 3, 0, 0); seg('#5b8a3c', 0, 0, 0);
    g.lineWidth = 1.2;
    for (let i = n - 1; i >= 1; i--) {                                 // a bronze plate down the spine, and scales either side
      const [x, y] = P[i], a = Math.atan2(P[i - 1][1] - y, P[i - 1][0] - x), r = R(i);
      g.save(); g.translate(x, y); g.rotate(a);
      g.strokeStyle = '#3f6a2c'; for (const s of [-1, 1]) { g.beginPath(); g.arc(-2, s * r * 0.5, r * 0.4, 0, Math.PI, s < 0); g.stroke(); }
      g.fillStyle = '#c99a3e'; g.beginPath(); g.moveTo(r * 0.65, 0); g.lineTo(0, -r * 0.3); g.lineTo(-r * 0.65, 0); g.lineTo(0, r * 0.3); g.fill();
      g.strokeStyle = '#7a5a20'; g.stroke();
      g.restore();
    }
    { // the spade at the tip of the tail
      const [x, y] = P[n - 1], a = Math.atan2(y - P[n - 2][1], x - P[n - 2][0]);
      g.save(); g.translate(x, y); g.rotate(a);
      g.fillStyle = '#c99a3e'; g.beginPath(); g.moveTo(2, 0); g.lineTo(9, -7); g.lineTo(17, 0); g.lineTo(9, 7); g.closePath(); g.fill(); g.strokeStyle = '#7a5a20'; g.lineWidth = 1.2; g.stroke();
      g.restore();
    }
    // the head
    const ang = lerpAng(Math.atan2(pdir[1], pdir[0]), Math.atan2(dir[1], dir[0]), wait > 0 ? 1 : Math.min(1, f * 1.6));
    g.save(); g.translate(P[0][0], P[0][1]); g.rotate(ang); g.scale(1.15, 1.15);
    g.fillStyle = '#d8b25a'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-3, s * 5); g.quadraticCurveTo(-13, s * 8, -20, s * 15); g.lineTo(-7, s * 10); g.closePath(); g.fill(); g.strokeStyle = '#7a5a20'; g.lineWidth = 1; g.stroke(); }
    const headPath = () => { g.beginPath(); g.ellipse(-1, 0, 12, 11, 0, 0, 7); g.moveTo(4, -7.5); g.lineTo(17, -6); g.quadraticCurveTo(22, -5, 22, 0); g.quadraticCurveTo(22, 5, 17, 6); g.lineTo(4, 7.5); g.closePath(); };
    headPath(); g.strokeStyle = '#2c4a22'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#5b8a3c'; headPath(); g.fill();
    g.fillStyle = '#6f9e4a'; g.beginPath(); g.ellipse(2, 0, 8, 4, 0, 0, 7); g.fill();   // the brow, catching the light
    g.fillStyle = '#c99a3e'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-10, s * 8); g.lineTo(-15, s * 12); g.lineTo(-8, s * 11); g.fill(); }
    for (const s of [-1, 1]) {
      g.fillStyle = '#f3d23a'; g.beginPath(); g.ellipse(5, s * 6.5, 3.4, 2.5, 0, 0, 7); g.fill(); g.strokeStyle = '#2c4a22'; g.lineWidth = 1; g.stroke();
      g.fillStyle = '#1d1f20'; g.beginPath(); g.ellipse(5.8, s * 6.5, 0.9, 2.1, 0, 0, 7); g.fill();
      g.fillStyle = '#23361a'; g.beginPath(); g.arc(18.5, s * 2.8, 1.3, 0, 7); g.fill();
    }
    g.restore();
  }
  function drawFire(g, f) {
    if (flame <= 0 || !segs.length) return;
    const s = segs[0], p = prev[0] || s, x = cxp(p.x) + (cxp(s.x) - cxp(p.x)) * f, y = cyp(p.y) + (cyp(s.y) - cyp(p.y)) * f;
    const L = Math.max(14, reach * C + 6) * Math.min(1, (0.5 - flame) * 10 + 0.3);
    g.save(); g.translate(x, y); g.rotate(Math.atan2(dir[1], dir[0])); g.globalAlpha = Math.min(1, flame * 4);
    for (let i = 0; i < 26; i++) {
      const t = Math.random(), r = 3 + t * 8 * Math.random() + 2;
      g.fillStyle = t < 0.25 ? '#fff3b0' : t < 0.6 ? '#f3a53a' : '#d9481e';
      g.beginPath(); g.arc(20 + L * t, (Math.random() - 0.5) * (6 + t * 18), r, 0, 7); g.fill();
    }
    g.restore();
  }
  function flameIcon(g, x, y, k) {                                     // the fire gauge on the board
    const path = () => { g.beginPath(); g.moveTo(x, y + 10); g.quadraticCurveTo(x - 9, y + 8, x - 7, y - 1); g.quadraticCurveTo(x - 5, y - 6, x - 1, y - 12); g.quadraticCurveTo(x + 1, y - 4, x + 4, y - 6); g.quadraticCurveTo(x + 10, y + 2, x + 7, y + 7); g.quadraticCurveTo(x + 4, y + 10, x, y + 10); };
    path(); g.fillStyle = '#3b2a17'; g.fill();
    g.save(); path(); g.clip(); g.fillStyle = k >= 1 ? '#f3a53a' : '#a8743a'; g.fillRect(x - 12, y + 10 - 22 * k, 24, 22 * k); g.restore();
    path(); g.strokeStyle = '#f3efe6'; g.lineWidth = 1.2; g.stroke();
  }
  function draw() {
    const g = cx, t = TX[lang], f = (wait > 0 || dead > 0 || st !== 'play') ? 1 : Math.min(1, acc / stepT());
    g.save(); if (shake) g.translate((Math.random() - 0.5) * 10 * shake / 0.35, (Math.random() - 0.5) * 6 * shake / 0.35);
    g.drawImage(fieldImg || bg, 0, 0);
    for (const m of mobs) drawMob(g, m);
    drawDragon(g, f);
    drawFire(g, f);
    for (const b of bits) { g.globalAlpha = Math.max(0, b.life / 0.6); g.fillStyle = b.c; g.fillRect(b.x - 2, b.y - 2, 4, 4); }
    g.globalAlpha = 1;
    g.font = '700 17px "Alegreya Sans",sans-serif'; g.textAlign = 'center';
    for (const p of pops) { g.globalAlpha = Math.min(1, p.t * 2); g.fillStyle = '#3b2a17'; g.fillText(p.txt, p.x + 1, p.y + 1); g.fillStyle = '#ffe9a0'; g.fillText(p.txt, p.x, p.y); }
    g.globalAlpha = 1; g.textAlign = 'left'; g.restore();
    // the board across the top: field, score, bites; lives and the fire gauge on the right
    g.fillStyle = '#f3efe6'; g.font = '700 19px "Alegreya Sans",sans-serif';
    const lv = Math.min(level, LEVELS.length - 1);
    g.fillText(t.level(lv + 1) + ' · ' + LEVELS[lv].name[lang] + '    ' + t.score(score) + '    ' + t.eaten(Math.min(eaten, GOALS[lv]), GOALS[lv]), 22, 27);
    g.font = '22px sans-serif'; for (let i = 0; i < 3; i++) { g.fillStyle = i < lives ? '#e0533a' : '#00000040'; g.fillText('♥', W - 150 + i * 24, 29); }
    flameIcon(g, W - 32, 21, st === 'play' ? 1 - cool / 1.6 : 1);
    // messages
    let msg = bannerT > 0 ? banner : '';
    if (st === 'intro') msg = t.title; if (st === 'won') msg = t.win; if (st === 'lost') msg = t.lose;
    if (msg) { g.font = '700 28px "Alegreya Sans",sans-serif'; const w = g.measureText(msg).width; g.fillStyle = 'rgba(29,40,42,.75)'; g.fillRect(W / 2 - w / 2 - 20, 250, w + 40, 50); g.fillStyle = '#f3efe6'; g.fillText(msg, W / 2 - w / 2, 284); }
  }
  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now;
    step(dt); draw(); raf = requestAnimationFrame(loop);
  }
  function open(o = {}) {
    if (!root) build();
    lang = TX[o.lang] ? o.lang : 'es'; onClose = o.onClose || null;
    st = 'intro'; level = 0; lives = 3; score = 0; swipe = null;
    loadLevel(); bannerT = 0; wait = 0;                                // the first field, set out for show
    root.hidden = false; el['.go'].hidden = false; texts(); if (window.Mando) Mando.enter(root, lang);
    lastT = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    el['.go'].focus();
  }
  function close() { if (!root || root.hidden) return; cancelAnimationFrame(raf); swipe = null; if (window.Mando) Mando.exit(root); root.hidden = true; if (onClose) onClose(); }
  function setLang(l) { if (TX[l]) { lang = l; if (root && !root.hidden) texts(); } }
  window.Dragon = { open, close, setLang, get isOpen() { return !!root && !root.hidden; },
    get state() { return { st, level, lives, score, eaten, len: segs.length, head: segs[0] && [segs[0].x, segs[0].y], dir, mobs: mobs.map(m => [m.k, m.x, m.y, m.roast]) }; } };
})();
