// "The Irmandiño revolt": an original brick-breaking game for the model, written from scratch. In 1467 the Irmandiños,
// the brotherhoods of Galicia, rose against the lords and pulled down their fortresses, this one among them (it was
// rebuilt afterwards). Here you bounce a stone off a wooden board to bring down the walls, a level at a time: the
// curtain, a tower, the gate, the whole castle and the keep. Opened from a door in Explore: Revolta.open({ lang, onClose }).
(function () {
  'use strict';
  const W = 960, H = 540, TOP = 50, PY = 492, COLS = 15, BW = 56, BH = 22, GX = 2, GY = 3, X0 = (W - COLS * (BW + GX) + GX) / 2, Y0 = 74;
  const SIDE = 34;                                                    // the stone pillars either side of the field
  // the levels: '#' rubble stone, 'G' dressed granite (two blows), 'W' timber (one), 'I' iron-bound gate (three),
  // 'F' a banner (always leaves a token behind), '.' nothing
  const LEVELS = [
    { name: { es: 'La muralla', gl: 'A muralla', en: 'The curtain wall' }, map: [
      '#.#.#.#.#.#.#.#',
      '###############',
      '#W#####W#####W#',
      '###############',
      'GGGGGGGGGGGGGGG'] },
    { name: { es: 'La torre', gl: 'A torre', en: 'The tower' }, map: [
      '....#.#.#.#....',
      '....#######....',
      '....###F###....',
      '....#GGGGG#....',
      '#.#.#######.#.#',
      '###############',
      '###GG#WIW#GG###'] },
    { name: { es: 'La puerta', gl: 'A porta', en: 'The gate' }, map: [
      '#.#.#.....#.#.#',
      '#####.....#####',
      '##F##.#.#.##F##',
      '#####WWWWW#####',
      'GGGGGWIIIWGGGGG',
      '#####WIIIW#####'] },
    { name: { es: 'El castillo', gl: 'O castelo', en: 'The castle' }, map: [
      '#.#.#.....#.#.#',
      '#####.....#####',
      '#GFG#.#.#.#GFG#',
      '#####WWWWW#####',
      '#G#G#######G#G#',
      '#####GGIGG#####',
      'WW###########WW'] },
    { name: { es: 'La torre del homenaje', gl: 'A torre da homenaxe', en: 'The keep' }, map: [
      '...#.#.#.#.#...',
      '...GGGGGGGGG...',
      '...#F#####F#...',
      '...#########...',
      '...#G#III#G#...',
      '#.#.#######.#.#',
      '###############',
      'IIIGGG#W#GGGIII'] }
  ];
  const KIND = {
    '#': { hp: 1, pts: 10 }, G: { hp: 2, pts: 20 }, W: { hp: 1, pts: 15 }, I: { hp: 3, pts: 30 }, F: { hp: 1, pts: 50 }
  };
  const TOKENS = {
    long: { icon: '🪵', col: '#b8793a' }, three: { icon: '🪨', col: '#7d7a72' }, slow: { icon: '⏳', col: '#3f7f8f' }, life: { icon: '♥', col: '#b83a2c' }
  };
  const TX = {
    es: { title: 'La revuelta irmandiña', sub: 'Derriba los muros con una piedra',
      intro: 'Un juego imaginado. En 1467 los irmandiños, las hermandades de Galicia, se alzaron contra los señores y derribaron sus fortalezas, entre ellas este castillo (luego lo volvieron a levantar). Con una tabla de madera haz rebotar la piedra y tira los muros, nivel a nivel. El granito labrado aguanta dos golpes y las puertas con herrajes tres. Recoge lo que cae: 🪵 tabla larga, 🪨 tres piedras, ⏳ más despacio, ♥ una vida.',
      keys: '← → o A D, o el ratón, para mover la tabla · Espacio o clic para lanzar · en el móvil, arrastra o usa el mando',
      start: 'Empezar', again: 'Jugar otra vez', close: 'Cerrar', level: n => `Nivel ${n}/5`, score: n => `Puntos: ${n}`,
      launch: 'Espacio o toca para lanzar', lost: '¡Se te ha escapado la piedra!', win: '¡Los muros han caído! El castillo es de los irmandiños.', lose: 'Sin piedras: la fortaleza resiste.',
      left: 'Izquierda', right: 'Derecha', throw: 'Lanzar', tok: { long: 'Tabla larga', three: 'Tres piedras', slow: 'Más despacio', life: '¡Una vida más!' } },
    gl: { title: 'A revolta irmandiña', sub: 'Derruba os muros cunha pedra',
      intro: 'Un xogo imaxinado. En 1467 os irmandiños, as irmandades de Galicia, alzáronse contra os señores e derrubaron as súas fortalezas, entre elas este castelo (despois volveron levantalo). Cunha táboa de madeira fai rebotar a pedra e tira os muros, nivel a nivel. O granito labrado aguanta dous golpes e as portas con ferraxes tres. Colle o que cae: 🪵 táboa longa, 🪨 tres pedras, ⏳ máis amodo, ♥ unha vida.',
      keys: '← → ou A D, ou o rato, para mover a táboa · Espazo ou clic para lanzar · no móbil, arrastra ou usa o mando',
      start: 'Comezar', again: 'Xogar outra vez', close: 'Pechar', level: n => `Nivel ${n}/5`, score: n => `Puntos: ${n}`,
      launch: 'Espazo ou toca para lanzar', lost: 'Escapouche a pedra!', win: 'Os muros caeron! O castelo é dos irmandiños.', lose: 'Sen pedras: a fortaleza resiste.',
      left: 'Esquerda', right: 'Dereita', throw: 'Lanzar', tok: { long: 'Táboa longa', three: 'Tres pedras', slow: 'Máis amodo', life: 'Unha vida máis!' } },
    en: { title: 'The Irmandiño revolt', sub: 'Bring the walls down with a stone',
      intro: 'An imagined game. In 1467 the Irmandiños, the brotherhoods of Galicia, rose against the lords and pulled down their fortresses, this castle among them (it was rebuilt afterwards). Bounce the stone off a wooden board and knock the walls down, level by level. Dressed granite takes two blows and the iron-bound gates three. Catch what falls: 🪵 long board, 🪨 three stones, ⏳ slower, ♥ an extra life.',
      keys: '← → or A D, or the mouse, to move the board · Space or click to launch · on a phone, drag or use the stick',
      start: 'Start', again: 'Play again', close: 'Close', level: n => `Level ${n}/5`, score: n => `Score: ${n}`,
      launch: 'Space or tap to launch', lost: 'The stone got away!', win: 'The walls are down! The castle belongs to the Irmandiños.', lose: 'Out of stones: the fortress holds.',
      left: 'Left', right: 'Right', throw: 'Launch', tok: { long: 'Long board', three: 'Three stones', slow: 'Slower', life: 'An extra life!' } }
  };
  const css = `
.rvl{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:#0b1214cc;padding:10px;font:16px/1.45 "Alegreya Sans",system-ui,sans-serif}
.rvl[hidden],.rvl [hidden]{display:none!important}
.rvl .card{width:min(97vw,940px);max-height:97vh;overflow:auto;background:#efe8da;color:#1d1f20;border-radius:14px;padding:12px 16px;box-shadow:0 10px 40px #0008}
.rvl h2{font-family:"Alegreya SC",Georgia,serif;font-size:28px;margin:0;line-height:1.05}
.rvl .sub{margin:0 0 4px;color:#6b4a2e;font-weight:500}
.rvl .intro{margin:0 0 6px;font-size:14px;line-height:1.35}
.rvl canvas{display:block;width:min(100%,calc((97vh - 250px) * 16 / 9));min-width:min(100%,420px);height:auto;margin:0 auto;aspect-ratio:16/9;border-radius:8px;touch-action:none;user-select:none}
.rvl .keys{text-align:center;font-size:13px;color:#555;margin:4px 0 0}
.rvl .row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:6px 0 0}
.rvl button{font:inherit;font-weight:500;min-height:42px;padding:0 16px;border-radius:999px;border:1.5px solid #2c3a3c;background:#fff8;color:#1d1f20;cursor:pointer;touch-action:manipulation}
.rvl button.pri{background:#b5573a;border-color:#b5573a;color:#fff}
.rvl button.pad{min-width:64px;font-size:20px}
.rvl button:focus-visible{outline:3px solid #1f9d55;outline-offset:2px}`;

  let root, cv, cx, el = {}, lang = 'es', onClose = null, raf = 0, lastT = 0, bg = null;
  let st = 'intro', level = 0, lives = 3, score = 0, bricks = [], balls = [], tokens = [], bits = [];
  let lt = 0, px = W / 2, pw = 120, longT = 0, slowT = 0, banner = '', bannerT = 0, ptr = null, axis = 0, shake = 0;
  const keys = new Set(), hold = { l: false, r: false };
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function build() {
    const s0 = document.createElement('style'); s0.textContent = css; document.head.appendChild(s0);
    root = document.createElement('div'); root.className = 'rvl'; root.hidden = true;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'rvlT');
    root.innerHTML = `<div class="card"><h2 id="rvlT"></h2><p class="sub"></p><p class="intro"></p>
      <canvas width="${W}" height="${H}" role="img"></canvas>
      <div class="row"><button class="pad bl">◀</button><button class="pad bt">🪨</button><button class="pad br">▶</button></div>
      <p class="keys"></p>
      <div class="row"><button class="pri go"></button><button class="close"></button></div></div>`;
    document.body.appendChild(root);
    cv = root.querySelector('canvas'); cx = cv.getContext('2d');
    ['h2', '.sub', '.intro', '.keys', '.go', '.close', '.bl', '.br', '.bt'].forEach(q => (el[q] = root.querySelector(q)));
    el['.go'].addEventListener('click', start);
    el['.close'].addEventListener('click', close);
    root.addEventListener('click', e => { if (e.target === root) close(); });
    const pad = (b, k) => {
      b.addEventListener('pointerdown', e => { e.preventDefault(); if (k === 't') launch(); else { hold[k] = true; ptr = null; } });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, () => { if (k !== 't') hold[k] = false; }));
    };
    pad(el['.bl'], 'l'); pad(el['.br'], 'r'); pad(el['.bt'], 't');
    // the mouse, or a finger on the board, leads the board; a click or a tap launches
    const toX = e => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; };
    cv.addEventListener('pointermove', e => { if (st === 'play' && (e.pointerType === 'mouse' || e.buttons)) ptr = toX(e); });
    cv.addEventListener('pointerdown', e => { if (st !== 'play') return; ptr = toX(e); launch(); });
    if (window.Mando) Mando.attach(root, { stick: { mode: 'x', onAxis: ax => { axis = Math.abs(ax) > 0.12 ? ax : 0; if (axis) ptr = null; } }, action: { icon: '🪨', onDown: () => launch(), onUp: () => {} } });
    addEventListener('keydown', e => {
      if (root.hidden) return; e.stopPropagation();
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (k === 'Escape') { e.preventDefault(); close(); return; }
      if (['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(k)) { keys.add(k); ptr = null; e.preventDefault(); }
      if (k === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); if (st === 'play') launch(); else if (!e.repeat) start(); }
    }, true);
    addEventListener('keyup', e => { if (root.hidden) return; e.stopPropagation(); keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key); }, true);
    bg = makeBg();
  }
  // the scene, drawn once: a summer sky, the hills of the Costa da Morte, the castle far off, grass; the granite
  // pillars either side with a red banner each, and the timber board across the top for the score
  function makeBg() {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); seed = 5;
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#6fa6c8'); sky.addColorStop(0.6, '#cfe0e2'); sky.addColorStop(1, '#dfe8dc'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.fillStyle = '#ffffffb0'; for (let i = 0; i < 6; i++) { const x = rnd() * W, y = 120 + rnd() * 160; for (let j = 0; j < 4; j++) { g.beginPath(); g.ellipse(x + j * 22, y - (j % 2) * 8, 26, 12, 0, 0, 7); g.fill(); } }
    const hill = (y, col, amp) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 20) g.lineTo(x, y - Math.sin(x / 140 + y) * amp - Math.sin(x / 53) * amp * 0.3); g.lineTo(W, H); g.fill(); };
    hill(400, '#9db59a', 18);
    // the castle in the distance: the keep, a curtain, the hip roof of the east tower
    g.fillStyle = '#8a9a92'; g.fillRect(640, 330, 150, 50); g.fillRect(660, 300, 34, 50);
    for (let k = 0; k < 5; k++) g.fillRect(656 + k * 9, 294, 5, 8);
    g.beginPath(); g.moveTo(740, 330); g.lineTo(765, 312); g.lineTo(790, 330); g.fill();
    hill(440, '#7fa06a', 14); hill(478, '#6f8f4a', 8);
    g.fillStyle = '#5c7a3c'; for (let i = 0; i < 400; i++) g.fillRect(rnd() * W, 470 + rnd() * 70, 2, 4);
    // pillars of granite ashlar
    for (const x0 of [0, W - SIDE]) {
      for (let y = TOP - 4, row = 0; y < H; y += 20, row++) for (let x = x0 - (row % 2) * 10; x < x0 + SIDE; ) {
        const w = 18 + rnd() * 10, v = 150 + rnd() * 40 | 0; g.fillStyle = `rgb(${v},${v - 5},${v - 15})`;
        const a = Math.max(x, x0), b = Math.min(x + w, x0 + SIDE); if (b > a + 2) g.fillRect(a + 1, y + 1, b - a - 2, 18); x += w;
      }
      g.fillStyle = '#9b2a20'; g.beginPath(); const bx = x0 + 6, bw = SIDE - 12; g.moveTo(bx, 70); g.lineTo(bx + bw, 70); g.lineTo(bx + bw, 170); g.lineTo(bx + bw / 2, 186); g.lineTo(bx, 170); g.fill();
      g.fillStyle = '#e1b54a'; g.fillRect(bx - 2, 66, bw + 4, 5); g.beginPath(); g.arc(bx + bw / 2, 120, 7, 0, 7); g.fill();
    }
    // the timber board for the score
    const wd = g.createLinearGradient(0, 0, 0, TOP - 8); wd.addColorStop(0, '#9a6532'); wd.addColorStop(1, '#6e4320'); g.fillStyle = wd; g.fillRect(0, 0, W, TOP - 8);
    g.strokeStyle = '#5a3416'; g.lineWidth = 1; for (let i = 0; i < 14; i++) { const y = 4 + rnd() * (TOP - 16); g.beginPath(); g.moveTo(rnd() * 200, y); g.lineTo(200 + rnd() * W, y + (rnd() - 0.5) * 3); g.stroke(); }
    g.fillStyle = '#3b2a17'; g.fillRect(0, TOP - 9, W, 3);
    for (const x of [14, W - 14]) { g.fillStyle = '#5a5f62'; g.beginPath(); g.arc(x, (TOP - 8) / 2, 5, 0, 7); g.fill(); }
    return c;
  }
  function texts() {
    const t = TX[lang]; root.setAttribute('lang', lang);
    el.h2.textContent = t.title; el['.sub'].textContent = t.sub; el['.intro'].textContent = t.intro; el['.keys'].textContent = t.keys;
    el['.go'].textContent = st === 'intro' ? t.start : t.again; el['.close'].textContent = t.close;
    el['.bl'].setAttribute('aria-label', t.left); el['.br'].setAttribute('aria-label', t.right); el['.bt'].setAttribute('aria-label', t.throw);
    cv.setAttribute('aria-label', t.title + ' — ' + t.sub);
  }
  function start() {
    st = 'play'; level = 0; lives = 3; score = 0; loadLevel(); el['.go'].hidden = true; cv.focus && cv.focus();
  }
  function loadLevel() {
    bricks = []; tokens = []; bits = []; longT = 0; slowT = 0; lt = 0; pw = 120; seed = 31 + level * 7;
    LEVELS[level].map.forEach((row, r) => [...row].forEach((ch, c) => {
      if (!KIND[ch]) return;
      bricks.push({ x: X0 + c * (BW + GX), y: Y0 + r * (BH + GY), k: ch, hp: KIND[ch].hp, tone: 140 + rnd() * 45 | 0, ph: rnd() });
    }));
    banner = TX[lang].level(level + 1) + ' · ' + LEVELS[level].name[lang]; bannerT = 2.2;
    serve();
  }
  // the stone quickens a little the longer a level lasts, so the last few blocks do not drag on
const speed = () => (330 + level * 28) * (1 + Math.min(0.35, lt / 110)) * (slowT > 0 ? 0.7 : 1);
  function serve() { balls = [{ x: px, y: PY - 9, vx: 0, vy: 0, held: true }]; }
  function launch() {
    if (st !== 'play') return;
    for (const b of balls) if (b.held) { b.held = false; const a = (Math.random() - 0.5) * 0.6; b.vx = Math.sin(a) * speed(); b.vy = -Math.cos(a) * speed(); }
  }
  function end(won) { st = won ? 'won' : 'lost'; el['.go'].hidden = false; el['.go'].textContent = TX[lang].again; el['.go'].focus(); }
  function burst(x, y, col, n = 7) { for (let i = 0; i < n; i++) bits.push({ x, y, vx: (Math.random() - 0.5) * 220, vy: -Math.random() * 180, life: 0.8, c: col }); }
  function hitBrick(b) {
    b.hp--; shake = Math.max(shake, 0.08);
    const col = b.k === 'W' ? '#b8793a' : b.k === 'I' ? '#5a4a3a' : b.k === 'F' ? '#9b2a20' : `rgb(${b.tone},${b.tone - 5},${b.tone - 15})`;
    burst(b.x + BW / 2, b.y + BH / 2, col, b.hp > 0 ? 3 : 8);
    if (b.hp > 0) return;
    b.dead = true; score += KIND[b.k].pts + level * 2;
    if (b.k === 'F' || Math.random() < 0.11) {
      const r = Math.random(), k = r < 0.08 ? 'life' : r < 0.4 ? 'three' : r < 0.72 ? 'long' : 'slow';
      tokens.push({ x: b.x + BW / 2, y: b.y + BH / 2, k });
    }
  }
  function take(k) {
    const t = TX[lang].tok; banner = t[k]; bannerT = 1.2;
    if (k === 'long') longT = 15;
    if (k === 'slow') slowT = 12;
    if (k === 'life') lives = Math.min(5, lives + 1);
    if (k === 'three') { const src = balls.find(b => !b.held) || balls[0]; const s = speed(); for (const a of [-0.5, 0.5]) balls.push({ x: src.x, y: src.y, vx: Math.sin(a) * s, vy: -Math.cos(a) * s, held: false }); }
  }
  function step(dt) {
    bannerT -= dt; shake = Math.max(0, shake - dt);
    for (const b of bits) { b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; }
    bits = bits.filter(b => b.life > 0 && b.y < H);
    if (st !== 'play') return;
    // the board
    longT = Math.max(0, longT - dt); slowT = Math.max(0, slowT - dt); lt += dt;
    { const s = speed(); for (const b of balls) { const v = Math.hypot(b.vx, b.vy); if (v > 1) { const k = 1 + (s / v - 1) * Math.min(1, dt * 3); b.vx *= k; b.vy *= k; } } }
    pw += ((longT > 0 ? 180 : 120) - pw) * Math.min(1, dt * 6);
    const mv = (keys.has('ArrowRight') || keys.has('d') || hold.r ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') || hold.l ? 1 : 0) + axis;
    if (mv) px += Math.max(-1, Math.min(1, mv)) * 620 * dt;
    else if (ptr !== null) px += (ptr - px) * Math.min(1, dt * 18);
    px = Math.max(SIDE + pw / 2, Math.min(W - SIDE - pw / 2, px));
    // the stones, in small steps so they never skip through a block
    for (const b of balls) {
      if (b.held) { b.x = px; b.y = PY - 9; continue; }
      const n = Math.ceil(Math.hypot(b.vx, b.vy) * dt / 4);
      for (let i = 0; i < n && !b.dead; i++) {
        b.x += b.vx * dt / n; b.y += b.vy * dt / n;
        if (b.x < SIDE + 7) { b.x = SIDE + 7; b.vx = Math.abs(b.vx); }
        if (b.x > W - SIDE - 7) { b.x = W - SIDE - 7; b.vx = -Math.abs(b.vx); }
        if (b.y < TOP + 7) { b.y = TOP + 7; b.vy = Math.abs(b.vy); }
        // the board: the further out from its middle, the more slanting the bounce
        if (b.vy > 0 && b.y > PY - 7 && b.y < PY + 8 && Math.abs(b.x - px) < pw / 2 + 6) {
          const off = Math.max(-1, Math.min(1, (b.x - px) / (pw / 2))), a = off * 1.05, s = Math.hypot(b.vx, b.vy);
          b.vx = Math.sin(a) * s; b.vy = -Math.cos(a) * s; b.y = PY - 8;
        }
        for (const k of bricks) {
          if (k.dead) continue;
          const nx = Math.max(k.x, Math.min(k.x + BW, b.x)), ny = Math.max(k.y, Math.min(k.y + BH, b.y)), dx = b.x - nx, dy = b.y - ny;
          if (dx * dx + dy * dy > 49) continue;
          // bounce off the face it came in through: the smaller overlap
          const ox = Math.min(b.x + 7 - k.x, k.x + BW - (b.x - 7)), oy = Math.min(b.y + 7 - k.y, k.y + BH - (b.y - 7));
          if (ox < oy) { b.vx = b.x < k.x + BW / 2 ? -Math.abs(b.vx) : Math.abs(b.vx); }
          else { b.vy = b.y < k.y + BH / 2 ? -Math.abs(b.vy) : Math.abs(b.vy); }
          hitBrick(k); break;
        }
        // never too flat: a stone going nearly sideways would take for ever
        const s = Math.hypot(b.vx, b.vy); if (Math.abs(b.vy) < s * 0.25) { b.vy = Math.sign(b.vy || -1) * s * 0.25; b.vx = Math.sign(b.vx) * Math.sqrt(s * s - b.vy * b.vy); }
        if (b.y > H + 10) b.dead = true;
      }
    }
    bricks = bricks.filter(k => !k.dead);
    balls = balls.filter(b => !b.dead);
    if (!balls.length) {
      lives--; shake = 0.3;
      if (lives <= 0) { end(false); return; }
      banner = TX[lang].lost; bannerT = 1.4; longT = 0; slowT = 0; tokens = []; serve();
    }
    // what falls from the broken blocks
    for (const t of tokens) {
      t.y += 150 * dt;
      if (t.y > PY - 12 && t.y < PY + 14 && Math.abs(t.x - px) < pw / 2 + 12) { t.dead = true; take(t.k); burst(t.x, PY, '#e1b54a', 6); }
      if (t.y > H) t.dead = true;
    }
    tokens = tokens.filter(t => !t.dead);
    if (!bricks.length) { level++; score += 100; if (level >= LEVELS.length) end(true); else loadLevel(); }
  }
  // ---------- drawing ----------
  function brick(g, b) {
    const { x, y } = b, hp0 = KIND[b.k].hp;
    if (b.k === 'W' || b.k === 'I') {                                  // timber: planks, and iron straps on a gate
      g.fillStyle = b.k === 'I' ? '#7a5130' : '#b8793a'; g.fillRect(x, y, BW, BH);
      g.fillStyle = b.k === 'I' ? '#6a4426' : '#a3672e'; g.fillRect(x, y + BH / 2 - 1, BW, 2);
      g.fillStyle = '#ffffff22'; g.fillRect(x, y, BW, 3);
      if (b.k === 'I') { g.fillStyle = '#3d3a36'; for (const sx of [8, BW - 12]) g.fillRect(x + sx, y, 4, BH); g.fillStyle = '#8b877e'; for (const sx of [10, BW - 10]) for (const sy of [5, BH - 5]) { g.beginPath(); g.arc(x + sx, y + sy, 1.6, 0, 7); g.fill(); } }
    } else if (b.k === 'F') {                                          // a red banner hung on the stones
      const v = b.tone; g.fillStyle = `rgb(${v},${v - 5},${v - 15})`; g.fillRect(x, y, BW, BH);
      g.fillStyle = '#9b2a20'; g.beginPath(); g.moveTo(x + 14, y); g.lineTo(x + BW - 14, y); g.lineTo(x + BW - 14, y + BH - 4); g.lineTo(x + BW / 2, y + BH + 4); g.lineTo(x + 14, y + BH - 4); g.fill();
      g.fillStyle = '#e1b54a'; g.beginPath(); g.arc(x + BW / 2, y + BH / 2 - 1, 4, 0, 7); g.fill();
    } else {                                                           // granite: rubble, or dressed blocks with a crisp edge
      const v = b.k === 'G' ? b.tone + 18 : b.tone; g.fillStyle = `rgb(${v},${v - 5},${v - 15})`; g.fillRect(x, y, BW, BH);
      g.fillStyle = '#ffffff30'; g.fillRect(x, y, BW, 3); g.fillStyle = '#00000026'; g.fillRect(x, y + BH - 3, BW, 3);
      if (b.k === '#') { g.strokeStyle = '#00000030'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + BW * (0.3 + b.ph * 0.4), y + 3); g.lineTo(x + BW * (0.3 + b.ph * 0.4) + 3, y + BH - 3); g.stroke(); }
      if (b.ph > 0.7) { g.fillStyle = '#8fa86a90'; g.fillRect(x + 4 + b.ph * 30, y + BH - 5, 10, 3); }   // a little moss
    }
    // cracks as it weakens
    if (b.hp < hp0) {
      g.strokeStyle = '#1d1f20aa'; g.lineWidth = 1.5; g.beginPath();
      g.moveTo(x + BW * 0.45, y); g.lineTo(x + BW * 0.38, y + BH * 0.45); g.lineTo(x + BW * 0.55, y + BH * 0.6); g.lineTo(x + BW * 0.5, y + BH);
      if (hp0 - b.hp > 1) { g.moveTo(x + BW * 0.38, y + BH * 0.45); g.lineTo(x + BW * 0.15, y + BH * 0.7); g.moveTo(x + BW * 0.55, y + BH * 0.6); g.lineTo(x + BW * 0.85, y + BH * 0.35); }
      g.stroke();
    }
    g.strokeStyle = '#3b352c66'; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, BW - 1, BH - 1);
  }
  function draw() {
    const g = cx, t = TX[lang];
    g.save(); if (shake) g.translate((Math.random() - 0.5) * 8 * Math.min(1, shake / 0.2), (Math.random() - 0.5) * 5 * Math.min(1, shake / 0.2));
    g.drawImage(bg, 0, 0);
    for (const b of bricks) brick(g, b);
    // the board: a timber plank with iron caps at the ends
    const bx = px - pw / 2;
    g.fillStyle = '#00000030'; g.beginPath(); g.ellipse(px, PY + 20, pw / 2, 5, 0, 0, 7); g.fill();
    const wd = g.createLinearGradient(0, PY, 0, PY + 14); wd.addColorStop(0, '#d39a55'); wd.addColorStop(1, '#8a5a2b'); g.fillStyle = wd; g.fillRect(bx + 8, PY, pw - 16, 14);
    g.fillStyle = '#7a4c22'; g.fillRect(bx + 8, PY + 6, pw - 16, 1.5);
    g.fillStyle = '#6d6f6e'; g.fillRect(bx, PY - 1, 10, 16); g.fillRect(bx + pw - 10, PY - 1, 10, 16);
    g.fillStyle = '#b9bbb6'; for (const sx of [5, pw - 5]) { g.beginPath(); g.arc(bx + sx, PY + 7, 2, 0, 7); g.fill(); }
    // tokens, stones, bits
    for (const k of tokens) {
      const T = TOKENS[k.k]; g.fillStyle = '#e1b54a'; g.beginPath(); g.arc(k.x, k.y, 14, 0, 7); g.fill(); g.fillStyle = T.col; g.beginPath(); g.arc(k.x, k.y, 11, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.font = '14px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(T.icon, k.x, k.y + 1); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    }
    for (const b of balls) {
      const sg = g.createRadialGradient(b.x - 2, b.y - 3, 1, b.x, b.y, 8); sg.addColorStop(0, '#e9e6df'); sg.addColorStop(1, '#7d7a72');
      g.fillStyle = sg; g.beginPath(); g.arc(b.x, b.y, 7, 0, 7); g.fill();
    }
    for (const b of bits) { g.globalAlpha = Math.max(0, b.life / 0.8); g.fillStyle = b.c; g.fillRect(b.x - 2, b.y - 2, 4, 4); }
    g.globalAlpha = 1; g.restore();
    // the board across the top: level, score, stones left
    g.fillStyle = '#f3efe6'; g.font = '700 20px "Alegreya Sans",sans-serif';
    g.fillText(t.level(Math.min(level + 1, 5)) + '   ' + t.score(score), 34, 28);
    g.fillStyle = '#e2cfa8'; for (let i = 0; i < lives; i++) { const x = W - 50 - i * 26, y = 21; const sg = g.createRadialGradient(x - 2, y - 3, 1, x, y, 9); sg.addColorStop(0, '#e9e6df'); sg.addColorStop(1, '#7d7a72'); g.fillStyle = sg; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); }
    // messages
    let msg = bannerT > 0 ? banner : (st === 'play' && balls.some(b => b.held) ? t.launch : '');
    if (st === 'intro') msg = t.title; if (st === 'won') msg = t.win; if (st === 'lost') msg = t.lose;
    if (msg) { g.font = '700 26px "Alegreya Sans",sans-serif'; const w = g.measureText(msg).width; g.fillStyle = 'rgba(29,40,42,.75)'; g.fillRect(W / 2 - w / 2 - 18, 330, w + 36, 46); g.fillStyle = '#f3efe6'; g.fillText(msg, W / 2 - w / 2, 361); }
  }
  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now;
    step(dt); draw(); raf = requestAnimationFrame(loop);
  }
  function open(o = {}) {
    if (!root) build();
    lang = TX[o.lang] ? o.lang : 'es'; onClose = o.onClose || null;
    st = 'intro'; level = 0; lives = 3; score = 0; bricks = []; tokens = []; bits = []; px = W / 2; ptr = null; axis = 0;
    seed = 31; LEVELS[0].map.forEach((row, r) => [...row].forEach((ch, c) => { if (KIND[ch]) bricks.push({ x: X0 + c * (BW + GX), y: Y0 + r * (BH + GY), k: ch, hp: KIND[ch].hp, tone: 140 + rnd() * 45 | 0, ph: rnd() }); }));
    balls = [{ x: px, y: PY - 9, vx: 0, vy: 0, held: true }];
    root.hidden = false; el['.go'].hidden = false; texts(); if (window.Mando) Mando.enter(root, lang);
    lastT = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    el['.go'].focus();
  }
  function close() { if (!root || root.hidden) return; cancelAnimationFrame(raf); keys.clear(); if (window.Mando) Mando.exit(root); root.hidden = true; if (onClose) onClose(); }
  function setLang(l) { if (TX[l]) { lang = l; if (root && !root.hidden) texts(); } }
  window.Revolta = { open, close, setLang, get isOpen() { return !!root && !root.hidden; }, get state() { return { st, level, lives, score, left: bricks.length, balls: balls.map(b => [b.x, b.y, b.vy]) }; } };
})();
