// "The messenger": an original lane-crossing game for the model, written from scratch. A messenger runs from the
// village to the castle with a sealed letter for the lord: across a road busy with horses, bulls and ox carts, over
// the river on drifting logs and boats, and in through the gate while the drawbridge is down. Three letters a level;
// a candle burns down for each one. Opened from a door in Explore: Emisario.open({ lang, onClose }).
(function () {
  'use strict';
  const W = 960, H = 540, CW = 48, RH = 45, GATE = 10 * CW + CW / 2, START_R = 11, CANDLE = 45;
  const TX = {
    es: { title: 'El emisario', sub: 'Lleva el mensaje al señor del castillo',
      intro: 'Un juego imaginado en los alrededores del castillo: eres un emisario con una carta sellada para el señor de Vimianzo. Cruza el camino sin que te arrollen los caballos, los toros ni los carros de bueyes; pasa el río saltando sobre troncos y barcas (¡no caigas al agua!) y entra por la puerta cuando el puente levadizo esté bajado. Tres cartas por nivel, y la vela no espera.',
      keys: 'Flechas o W A S D para saltar · en el móvil, desliza el dedo o usa los botones',
      start: 'Empezar', again: 'Jugar otra vez', close: 'Cerrar', score: 'Puntos', lives: 'Vidas', level: n => `Nivel ${n}`, letters: 'Cartas',
      hit: ['¡Te arrolló un caballo!', '¡Te embistió un toro!', '¡Bajo las ruedas del carro!', '¡Cuidado con el burro!'], splash: '¡Al agua!', late: 'Se apagó la vela…',
      over: 'Fin: el mensaje no llegó.', up: '¡Nivel superado!', bridge: 'Espera a que baje el puente',
      msgs: ['«La cosecha de trigo está a salvo»', '«Llegan barcos con sal a Camariñas»', '«La feria de San Martín será el domingo»', '«El molino del río vuelve a moler»', '«Los canteros piden más piedra»', '«Se ha visto un lobo en el monte»'],
      got: 'Mensaje entregado' },
    gl: { title: 'O emisario', sub: 'Leva a mensaxe ao señor do castelo',
      intro: 'Un xogo imaxinado nos arredores do castelo: es un emisario cunha carta selada para o señor de Vimianzo. Cruza o camiño sen que te atropelen os cabalos, os touros nin os carros de bois; pasa o río brincando sobre troncos e barcas (non caias á auga!) e entra pola porta cando a ponte levadiza estea baixada. Tres cartas por nivel, e a vela non espera.',
      keys: 'Frechas ou W A S D para brincar · no móbil, esvara o dedo ou usa os botóns',
      start: 'Comezar', again: 'Xogar outra vez', close: 'Pechar', score: 'Puntos', lives: 'Vidas', level: n => `Nivel ${n}`, letters: 'Cartas',
      hit: ['Atropelouche un cabalo!', 'Embestiuche un touro!', 'Baixo as rodas do carro!', 'Coidado co burro!'], splash: 'Á auga!', late: 'Apagouse a vela…',
      over: 'Fin: a mensaxe non chegou.', up: 'Nivel superado!', bridge: 'Agarda a que baixe a ponte',
      msgs: ['«A colleita de trigo está a salvo»', '«Chegan barcos con sal a Camariñas»', '«A feira de San Martiño será o domingo»', '«O muíño do río volve moer»', '«Os canteiros piden máis pedra»', '«Viuse un lobo no monte»'],
      got: 'Mensaxe entregada' },
    en: { title: 'The messenger', sub: 'Carry the letter to the lord of the castle',
      intro: 'An imagined game around the castle: you are a messenger with a sealed letter for the lord of Vimianzo. Cross the road without being run down by horses, bulls or ox carts; get over the river by hopping on logs and boats (don\'t fall in!) and go in through the gate while the drawbridge is down. Three letters a level, and the candle won\'t wait.',
      keys: 'Arrows or W A S D to hop · on a phone, swipe or use the buttons',
      start: 'Start', again: 'Play again', close: 'Close', score: 'Score', lives: 'Lives', level: n => `Level ${n}`, letters: 'Letters',
      hit: ['Run down by a horse!', 'Tossed by a bull!', 'Under the cart wheels!', 'Mind the donkey!'], splash: 'In the river!', late: 'The candle went out…',
      over: 'Game over: the letter never arrived.', up: 'Level cleared!', bridge: 'Wait for the bridge to come down',
      msgs: ['"The wheat harvest is safe"', '"Ships with salt are coming into Camariñas"', '"The St Martin\'s fair will be on Sunday"', '"The river mill is grinding again"', '"The masons ask for more stone"', '"A wolf has been seen on the hill"'],
      got: 'Letter delivered' }
  };
  // the lanes, top to bottom: kind, row, speed (px/s, sign = way), length, count, spacing
  const LANES = [
    { row: 3, kind: 'log', v: 45, len: 150, n: 4, sp: 300 },
    { row: 4, kind: 'boat', v: -62, len: 118, n: 5, sp: 250 },
    { row: 5, kind: 'log', v: 85, len: 118, n: 4, sp: 290 },
    { row: 7, kind: 'bulls', v: -80, len: 132, n: 3, sp: 400 },
    { row: 8, kind: 'ox', v: 40, len: 168, n: 3, sp: 420 },
    { row: 9, kind: 'horse', v: -140, len: 78, n: 4, sp: 320 },
    { row: 10, kind: 'donkey', v: 70, len: 104, n: 4, sp: 300 }
  ];
  const HITK = { horse: 0, bulls: 1, ox: 2, donkey: 3 };
  const css = `
.emi{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:#0b1214cc;padding:10px;font:16px/1.45 "Alegreya Sans",system-ui,sans-serif}
.emi[hidden],.emi [hidden]{display:none!important}
.emi .card{width:min(97vw,940px);max-height:97vh;overflow:auto;background:#efe8da;color:#1d1f20;border-radius:14px;padding:12px 16px;box-shadow:0 10px 40px #0008}
.emi h2{font-family:"Alegreya SC",Georgia,serif;font-size:28px;margin:0;line-height:1.05}
.emi .sub{margin:0 0 4px;color:#6b4a2e;font-weight:500}
.emi .intro{margin:0 0 6px;font-size:14px;line-height:1.35}
.emi canvas{display:block;width:min(100%,calc((97vh - 250px) * 16 / 9));min-width:min(100%,420px);height:auto;margin:0 auto;aspect-ratio:16/9;border-radius:8px;touch-action:none;user-select:none}
.emi .keys{text-align:center;font-size:13px;color:#555;margin:4px 0 0}
.emi .row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;margin:6px 0 0}
.emi button{font:inherit;font-weight:500;min-height:42px;padding:0 16px;border-radius:999px;border:1.5px solid #2c3a3c;background:#fff8;color:#1d1f20;cursor:pointer;touch-action:manipulation}
.emi button.pri{background:#b5573a;border-color:#b5573a;color:#fff}
.emi button.pad{min-width:56px;font-size:20px}
.emi button:focus-visible{outline:3px solid #1f9d55;outline-offset:2px}`;

  let root, cv, cx, el = {}, lang = 'es', onClose = null, raf = 0, lastT = 0, bg = null;
  let st = 'intro', lanes = [], P = null, score = 0, lives = 3, lvl = 1, done = 0, best = START_R, candle = CANDLE, time = 0;
  let pause = 0, banner = '', bannerT = 0, sub2 = '', death = null, apple = null, fx = [], msgN = 0;
  const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
  const cy = r => r * RH + RH / 2;
  const river = r => r >= 3 && r <= 5;

  function build() {
    const s0 = document.createElement('style'); s0.textContent = css; document.head.appendChild(s0);
    root = document.createElement('div'); root.className = 'emi'; root.hidden = true;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'emiT');
    root.innerHTML = `<div class="card"><h2 id="emiT"></h2><p class="sub"></p><p class="intro"></p>
      <canvas width="${W}" height="${H}" role="img" tabindex="-1"></canvas>
      <div class="row"><button class="pad" data-d="ArrowLeft" aria-label="←">◀</button><button class="pad" data-d="ArrowUp" aria-label="↑">▲</button><button class="pad" data-d="ArrowDown" aria-label="↓">▼</button><button class="pad" data-d="ArrowRight" aria-label="→">▶</button></div>
      <p class="keys"></p>
      <div class="row"><button class="pri go"></button><button class="close"></button></div></div>`;
    document.body.appendChild(root);
    cv = root.querySelector('canvas'); cx = cv.getContext('2d');
    ['h2', '.sub', '.intro', '.keys', '.go', '.close'].forEach(q => (el[q] = root.querySelector(q)));
    el['.go'].addEventListener('click', start);
    el['.close'].addEventListener('click', close);
    root.querySelectorAll('[data-d]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); hop(DIRS[b.dataset.d]); }));
    root.addEventListener('click', e => { if (e.target === root) close(); });
    let sw = null;
    cv.addEventListener('pointerdown', e => { sw = [e.clientX, e.clientY]; });
    cv.addEventListener('pointerup', e => { if (!sw) return; const dx = e.clientX - sw[0], dy = e.clientY - sw[1]; sw = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) { hop([0, -1]); return; } hop(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]); });
    if (window.Mando) Mando.attach(root, { stick: { mode: '4', repeat: 260, onDir: d => d && hop(d) } });   // touch screens: full screen, thumb-stick and action button
    addEventListener('keydown', e => {
      if (root.hidden) return; e.stopPropagation();
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (k === 'Escape') { e.preventDefault(); close(); return; }
      if (DIRS[k]) { e.preventDefault(); if (!e.repeat) hop(DIRS[k]); }
      if ((k === ' ' || k === 'Enter') && st !== 'play' && e.target.tagName !== 'BUTTON') { e.preventDefault(); start(); }
    }, true);
    addEventListener('keyup', e => { if (!root.hidden) e.stopPropagation(); }, true);
    bg = makeBg();
  }
  // ---------- the landscape, drawn once ----------
  function makeBg() {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const grass = (y0, h, a = '#6f9a45', b = '#5d8838') => {
      const gr = g.createLinearGradient(0, y0, 0, y0 + h); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, y0, W, h);
      for (let i = 0; i < W * h / 40; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(160,200,100,.35)' : 'rgba(40,70,25,.3)'; g.fillRect(rnd() * W, y0 + rnd() * h, 1.5, 3); }
    };
    // row 0: the castle wall, with a gate in the middle, two flanking towers and hanging banners
    g.fillStyle = '#a49e90'; g.fillRect(0, 0, W, RH + 4);
    for (let y = 0; y < RH + 4; y += 9) for (let x = (y / 9) % 2 ? -14 : 0; x < W; x += 28) { const v = 150 + rnd() * 40 | 0; g.fillStyle = `rgb(${v},${v - 3},${v - 12})`; g.fillRect(x + 1, y + 1, 26, 7); }
    g.fillStyle = 'rgba(70,90,40,.35)'; for (let i = 0; i < 14; i++) { const x = rnd() * W; g.beginPath(); g.ellipse(x, RH, 10 + rnd() * 14, 6 + rnd() * 8, 0, 0, 7); g.fill(); }   // ivy and damp at the foot
    for (const tx of [GATE - 64, GATE + 64]) {   // flanking towers, slightly proud of the wall
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(tx - 22, 0, 46, RH + 6); g.fillStyle = '#b3ad9f'; g.fillRect(tx - 24, 0, 46, RH + 4);
      for (let y = 2; y < RH; y += 9) { g.strokeStyle = 'rgba(90,80,65,.35)'; g.beginPath(); g.moveTo(tx - 24, y); g.lineTo(tx + 22, y); g.stroke(); }
      g.fillStyle = '#1a1512'; g.fillRect(tx - 3, 12, 4, 14);   // arrow slit
    }
    g.fillStyle = '#211913'; g.beginPath(); g.moveTo(GATE - 26, RH + 4); g.lineTo(GATE - 26, 20); g.quadraticCurveTo(GATE, -2, GATE + 26, 20); g.lineTo(GATE + 26, RH + 4); g.fill();   // the gateway
    g.strokeStyle = '#d8d1bf'; g.lineWidth = 3; g.beginPath(); g.moveTo(GATE - 28, RH + 4); g.lineTo(GATE - 28, 20); g.quadraticCurveTo(GATE, -4, GATE + 28, 20); g.lineTo(GATE + 28, RH + 4); g.stroke();
    g.strokeStyle = '#4a4038'; g.lineWidth = 2; for (let x = GATE - 22; x <= GATE + 22; x += 8) { g.beginPath(); g.moveTo(x, 10); g.lineTo(x, 18); g.stroke(); }   // the portcullis, raised
    for (const bx of [110, 300, 660, 850]) {   // banners of the house: red and gold
      g.fillStyle = '#5a3b20'; g.fillRect(bx - 14, 2, 28, 3);
      g.fillStyle = '#a8261c'; g.beginPath(); g.moveTo(bx - 11, 5); g.lineTo(bx + 11, 5); g.lineTo(bx + 11, 34); g.lineTo(bx, 28); g.lineTo(bx - 11, 34); g.fill();
      g.fillStyle = '#e2b23c'; g.fillRect(bx - 2, 9, 4, 15); g.fillRect(bx - 7, 13, 14, 4);
    }
    // row 1: the moat, dark and still
    const mo = g.createLinearGradient(0, RH, 0, 2 * RH); mo.addColorStop(0, '#24403a'); mo.addColorStop(1, '#335a4c'); g.fillStyle = mo; g.fillRect(0, RH + 4, W, RH - 4);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, RH + 4, W, 5);
    for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(90,140,60,.55)'; const x = rnd() * W; g.beginPath(); g.ellipse(x, RH + 14 + rnd() * 24, 5 + rnd() * 6, 2.5, 0, 0, 7); g.fill(); }   // duckweed
    // row 2: the bank, grass and flowers, reeds at the river's edge
    grass(2 * RH, RH);
    for (let i = 0; i < 60; i++) { g.fillStyle = ['#f3efe6', '#f1d24a', '#d77fb0'][i % 3]; g.beginPath(); g.arc(rnd() * W, 2 * RH + 6 + rnd() * 30, 1.8, 0, 7); g.fill(); }
    g.strokeStyle = '#557a2e'; g.lineWidth = 2; for (let x = 4; x < W; x += 11 + rnd() * 10) { g.beginPath(); g.moveTo(x, 3 * RH); g.lineTo(x - 2 + rnd() * 4, 3 * RH - 10 - rnd() * 8); g.stroke(); }
    // rows 3-5: the river bed (the water moves, drawn each frame)
    // row 6: a meadow, with a cruceiro at its west end
    grass(6 * RH, RH, '#78a24b', '#678f3f');
    g.fillStyle = '#5d8838'; g.fillRect(0, 6 * RH, W, 4); g.fillRect(0, 7 * RH - 4, W, 4);
    { const x = 34, y = 7 * RH - 6; g.fillStyle = '#9d9789'; g.fillRect(x - 10, y - 4, 20, 4); g.fillRect(x - 6, y - 8, 12, 4); g.fillStyle = '#b7b1a3'; g.fillRect(x - 2, y - 38, 4, 30); g.fillRect(x - 8, y - 34, 16, 4); }
    // rows 7-10: the road, packed earth with ruts and stones
    const rd = g.createLinearGradient(0, 7 * RH, 0, 11 * RH); rd.addColorStop(0, '#b49a6e'); rd.addColorStop(1, '#a58b60'); g.fillStyle = rd; g.fillRect(0, 7 * RH, W, 4 * RH);
    for (let i = 0; i < 900; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(90,70,40,.25)' : 'rgba(230,210,170,.3)'; g.fillRect(rnd() * W, 7 * RH + rnd() * 4 * RH, 2, 2); }
    for (let r = 7; r < 11; r++) { g.fillStyle = 'rgba(90,70,40,.22)'; g.fillRect(0, r * RH + 30, W, 3); g.fillRect(0, r * RH + 38, W, 3); }   // ruts
    for (let r = 8; r < 11; r++) for (let x = 0; x < W; x += 36) { g.fillStyle = 'rgba(120,95,60,.45)'; g.fillRect(x, r * RH - 1, 18, 2); }   // between the lanes
    for (let i = 0; i < 50; i++) { const v = 130 + rnd() * 50 | 0; g.fillStyle = `rgb(${v},${v - 6},${v - 18})`; g.beginPath(); g.ellipse(rnd() * W, 7 * RH + rnd() * 4 * RH, 3, 2, 0, 0, 7); g.fill(); }
    // row 11: the village edge, grass, a hórreo and a cottage at the sides
    grass(11 * RH, RH);
    { const x = 70, y = 12 * RH - 4;   // hórreo: granite feet, a slatted granary, a tiled roof with a cross
      g.fillStyle = '#9d9789'; for (const fx2 of [x - 36, x - 12, x + 12, x + 36]) { g.fillRect(fx2 - 3, y - 12, 6, 12); g.fillRect(fx2 - 6, y - 15, 12, 3); }
      g.fillStyle = '#b7b1a3'; g.fillRect(x - 44, y - 30, 88, 15); g.fillStyle = '#4a3a2a'; for (let k = x - 42; k < x + 42; k += 6) g.fillRect(k, y - 28, 2, 11);
      g.fillStyle = '#a5503a'; g.beginPath(); g.moveTo(x - 50, y - 30); g.lineTo(x, y - 42); g.lineTo(x + 50, y - 30); g.fill();
      g.fillStyle = '#b7b1a3'; g.fillRect(x - 47, y - 41, 3, 9); g.fillRect(x - 49, y - 38, 7, 3); }
    { const x = W - 80, y = 12 * RH - 4;   // a stone cottage with a red roof
      g.fillStyle = '#a9a293'; g.fillRect(x - 40, y - 26, 80, 26); g.fillStyle = '#3b2a17'; g.fillRect(x - 8, y - 18, 14, 18); g.fillStyle = '#1d1712'; g.fillRect(x + 18, y - 20, 10, 8);
      g.fillStyle = '#b0563f'; g.beginPath(); g.moveTo(x - 46, y - 26); g.lineTo(x, y - 42); g.lineTo(x + 46, y - 26); g.fill(); }
    return c;
  }
  // ---------- the game ----------
  function texts() {
    const t = TX[lang]; root.setAttribute('lang', lang);
    el.h2.textContent = t.title; el['.sub'].textContent = t.sub; el['.intro'].textContent = t.intro; el['.keys'].textContent = t.keys;
    el['.go'].textContent = st === 'intro' ? t.start : t.again; el['.close'].textContent = t.close;
    cv.setAttribute('aria-label', t.title + ' — ' + t.sub);
  }
  function makeLanes() {
    const k = 1 + 0.15 * (lvl - 1);
    lanes = LANES.map(L => ({ ...L, v: L.v * k, period: L.n * L.sp, items: Array.from({ length: L.n }, (_, i) => ({ x: i * L.sp + Math.random() * 40, v: L.v * k, ch: 2 + Math.random() * 5, warn: 0, run: 0, ph: Math.random() * 6 })) }));
  }
  let queued = null;
  function spawn() { queued = null; P = { x: GATE, r: START_R, fx: GATE, fr: START_R, t: 1, face: -1 }; best = START_R; candle = CANDLE; death = null; }
  function start() { st = 'play'; score = 0; lives = 3; lvl = 1; done = 0; time = 0; msgN = Math.floor(Math.random() * 6); makeLanes(); spawn(); pause = 1.2; banner = TX[lang].level(1); sub2 = ''; bannerT = 1.2; apple = null; fx = []; el['.go'].hidden = true; cv.focus(); }
  const bridgeA = () => { const c = time % 7; return c < 4 ? 1 : c < 4.6 ? 1 - (c - 4) / 0.6 : c < 6.4 ? 0 : (c - 6.4) / 0.6; };   // 1 = down
  function hop(d) {
    if (st === 'play' && P && P.t < 0.6 && !death) { queued = d; return; }   // a press during a hop is kept for its end
    if (st !== 'play' || pause > 0 || death || P.t < 0.6) return;
    let x = P.x + d[0] * CW, r = P.r + d[1];
    if (r === 1) {   // up from the bank: only across the bridge, and only when it is down
      if (Math.abs(P.x - GATE) < 30 && bridgeA() > 0.95) return deliver();
      if (Math.abs(P.x - GATE) < 30) { banner = TX[lang].bridge; sub2 = ''; bannerT = 1; }
      return;
    }
    if (r > START_R || r < 2 || x < CW / 2 - 4 || x > W - CW / 2 + 4) return;
    if (!river(r)) x = Math.round((x - CW / 2) / CW) * CW + CW / 2;   // back on firm ground: onto the grid again
    P.fx = P.x; P.fr = P.r; P.x = x; P.r = r; P.t = 0; if (d[0]) P.face = d[0];
    if (r < best) { score += 10; best = r; }
  }
  function deliver() {
    const t = TX[lang]; done++; score += 200 + Math.ceil(candle) * 5;
    banner = t.got; sub2 = t.msgs[msgN++ % t.msgs.length]; bannerT = 2.4; pause = 2.4;
    for (let k = 0; k < 30; k++) fx.push({ x: GATE, y: RH, vx: (Math.random() - 0.5) * 240, vy: -Math.random() * 160, life: 1.2, c: ['#f1d24a', '#fff1a8', '#c0392b'][k % 3] });
    if (done % 3 === 0) { lvl++; banner = t.up + ' ' + t.level(lvl); makeLanes(); }
    spawn();
  }
  function die(kind) {
    const t = TX[lang]; death = { kind, t: 1.1, x: P.x, r: P.r };
    banner = kind === 'water' ? t.splash : kind === 'late' ? t.late : t.hit[HITK[kind]]; sub2 = ''; bannerT = 1.4;
    if (kind === 'water') for (let k = 0; k < 18; k++) fx.push({ x: P.x, y: cy(P.r), vx: (Math.random() - 0.5) * 120, vy: -60 - Math.random() * 120, life: 0.8, c: '#d8eef5', g: 1 });
  }
  function step(dt) {
    bannerT -= dt;
    for (const q of fx) { q.x += q.vx * dt; q.y += q.vy * dt; if (q.g) q.vy += 400 * dt; q.life -= dt; } fx = fx.filter(q => q.life > 0);
    if (st !== 'play') { time += dt; moveLanes(dt); return; }
    if (pause > 0) { pause -= dt; return; }
    time += dt; moveLanes(dt);
    P.t = Math.min(1, P.t + dt / 0.12);
    if (queued && P.t >= 0.6) { const q = queued; queued = null; hop(q); }
    if (death) { death.t -= dt; if (death.t <= 0) { lives--; if (lives <= 0) { st = 'over'; el['.go'].hidden = false; el['.go'].textContent = TX[lang].again; el['.go'].focus(); return; } spawn(); } return; }
    candle -= dt; if (candle <= 0) return die('late');
    // apples now and then on a log or a boat: a bonus
    if (!apple && Math.random() < dt / 9) { const L = lanes[Math.floor(Math.random() * 3)]; apple = { L, it: L.items[Math.floor(Math.random() * L.n)], t: 9 }; }
    if (apple) { apple.t -= dt; if (apple.t <= 0) apple = null; }
    const lane = lanes.find(L => L.row === P.r);
    if (river(P.r) && P.t >= 1) {
      const on = lane.items.find(it => P.x > it.x + 6 && P.x < it.x + lane.len - 6);
      if (!on) return die('water');
      P.x += on.v * dt; P.fx = P.x;
      if (P.x < 8 || P.x > W - 8) return die('water');
      if (apple && apple.it === on && Math.abs(P.x - (on.x + lane.len / 2)) < 30) { score += 100; fx.push({ x: P.x, y: cy(P.r) - 20, vx: 0, vy: -40, life: 1, txt: '+100' }); apple = null; }
    } else if (lane && !river(P.r) && P.t > 0.5) {
      for (const it of lane.items) if (P.x + 13 > it.x + 6 && P.x - 13 < it.x + lane.len - 6) return die(lane.kind);
    }
  }
  function moveLanes(dt) {
    for (const L of lanes) for (const it of L.items) {
      let v = it.v;
      if (L.kind === 'bulls') {   // now and then the bulls snort and charge
        if (it.run > 0) { it.run -= dt; v *= 2.3; } else if (it.warn > 0) { it.warn -= dt; v *= 0.3; if (it.warn <= 0) it.run = 1.1; } else if ((it.ch -= dt) <= 0) { it.warn = 0.8; it.ch = 3 + Math.random() * 5; }
      }
      it.x += v * dt; it.ph += dt * Math.abs(v) / 18;
      if (v > 0 && it.x > W + 40) it.x -= L.period; if (v < 0 && it.x + L.len < -40) it.x += L.period;
      it.cur = v;
    }
  }
  // ---------- drawing ----------
  function drawRiver(g) {
    const y0 = 3 * RH, h = 3 * RH, gr = g.createLinearGradient(0, y0, 0, y0 + h); gr.addColorStop(0, '#3c7fa3'); gr.addColorStop(0.5, '#4a93b5'); gr.addColorStop(1, '#3a789c');
    g.fillStyle = gr; g.fillRect(0, y0, W, h);
    g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 2;
    for (const L of lanes.slice(0, 3)) { const o = (time * L.v * 0.6) % 80; for (let x = -80 + o; x < W + 80; x += 80) { const y = cy(L.row) + Math.sin(x * 0.05 + L.row) * 8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 4, x + 20, y); g.stroke(); } }
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, y0, W, 4); g.fillRect(0, y0 + h - 3, W, 3);
  }
  function drawLog(g, x, y, len) {
    g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(x + len / 2, y + 12, len / 2, 5, 0, 0, 7); g.fill();
    const gr = g.createLinearGradient(0, y - 13, 0, y + 13); gr.addColorStop(0, '#9a6a3e'); gr.addColorStop(0.5, '#7a4e2a'); gr.addColorStop(1, '#55341a');
    g.fillStyle = gr; g.beginPath(); g.roundRect(x, y - 13, len, 26, 12); g.fill();
    g.strokeStyle = 'rgba(40,24,10,.5)'; g.lineWidth = 1.5; for (let k = 14; k < len - 14; k += 17) { g.beginPath(); g.moveTo(x + k, y - 9); g.lineTo(x + k + 9, y - 6); g.moveTo(x + k + 5, y + 3); g.lineTo(x + k + 13, y + 7); g.stroke(); }
    g.fillStyle = '#d2ae7c'; g.beginPath(); g.ellipse(x + len - 5, y, 6, 12, 0, 0, 7); g.fill(); g.strokeStyle = '#8f6a3e'; g.beginPath(); g.ellipse(x + len - 5, y, 3.5, 7, 0, 0, 7); g.stroke();
    g.fillStyle = '#4e8a2e'; g.beginPath(); g.ellipse(x + len * 0.3, y - 11, 6, 3, -0.3, 0, 7); g.fill();   // a sprig
  }
  function drawBoat(g, x, y, len, dir, ph) {   // a small dorna, with a boatman at the oar
    g.save(); g.translate(x + len / 2, y); g.scale(dir, 1);
    g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(0, 13, len / 2, 5, 0, 0, 7); g.fill();
    g.fillStyle = '#2f6f8f'; g.beginPath(); g.moveTo(-len / 2, -6); g.quadraticCurveTo(-len / 2 + 6, 12, -len / 2 + 22, 12); g.lineTo(len / 2 - 18, 12); g.quadraticCurveTo(len / 2 - 2, 10, len / 2 + 4, -10); g.lineTo(len / 2 - 6, -4); g.lineTo(-len / 2 + 4, -4); g.closePath(); g.fill();
    g.fillStyle = '#e8dcc0'; g.fillRect(-len / 2 + 4, -6, len - 8, 3); g.fillStyle = '#c0392b'; g.fillRect(-len / 2 + 8, 2, len - 22, 3);
    g.fillStyle = '#7a5130'; g.fillRect(-len / 2 + 8, -4, len - 16, 6);   // the planks you stand on
    const a = Math.sin(ph * 0.5) * 0.5;   // the boatman at the stern, rowing
    g.fillStyle = '#3b4a5a'; g.fillRect(-len / 2 + 10, -22, 9, 16); g.fillStyle = '#e2b48c'; g.beginPath(); g.arc(-len / 2 + 14.5, -26, 5, 0, 7); g.fill();
    g.fillStyle = '#2a2a2a'; g.beginPath(); g.ellipse(-len / 2 + 14.5, -29, 6, 2.5, 0, 0, 7); g.fill();
    g.strokeStyle = '#5a3b20'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-len / 2 + 18, -16); g.lineTo(-len / 2 - 6 + Math.cos(a) * 4, 10 + Math.sin(a) * 6); g.stroke();
    g.restore();
  }
  const legs = (g, xs, y, ph, col, len = 13) => { g.strokeStyle = col; g.lineWidth = 3.5; g.lineCap = 'round'; xs.forEach((lx, k) => { const a = Math.sin(ph + k * 1.6) * 0.45; g.beginPath(); g.moveTo(lx, y); g.lineTo(lx + Math.sin(a) * len, y + Math.cos(a) * len); g.stroke(); }); };
  function drawBull(g, x, y, ph, warn) {   // facing +x
    g.save(); g.translate(x, 0);
    legs(g, [-14, -8, 12, 18], y + 2, ph, '#1b1410', 13);
    g.fillStyle = '#211813'; g.beginPath(); g.ellipse(0, y - 4, 24, 11, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(10, y - 9, 12, 10, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(27, y - 3, 8, 7, 0.4, 0, 7); g.fill();
    g.fillStyle = '#4a352a'; g.beginPath(); g.ellipse(33, y, 4, 3.5, 0, 0, 7); g.fill();
    g.strokeStyle = '#efe4c6'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(24, y - 8); g.quadraticCurveTo(26, y - 18, 34, y - 18); g.stroke();
    g.fillStyle = warn ? '#ff4433' : '#eee'; g.beginPath(); g.arc(29, y - 5, 1.6, 0, 7); g.fill();
    g.strokeStyle = '#211813'; g.lineWidth = 2; g.beginPath(); g.moveTo(-23, y - 6); g.quadraticCurveTo(-30, y, -28 + Math.sin(ph) * 3, y + 8); g.stroke();
    if (warn) { g.fillStyle = 'rgba(255,255,255,.7)'; for (let k = 0; k < 2; k++) { g.beginPath(); g.arc(38 + k * 6, y + 2 - k * 2, 3 + k, 0, 7); g.fill(); } }
    g.restore();
  }
  function drawHorse(g, x, y, ph, col) {   // a rider at the gallop, facing +x
    legs(g, [-16, -10, 14, 20], y + 2, ph * 1.3, '#4a2a12', 15);
    g.strokeStyle = '#2a1a0e'; g.lineWidth = 5; g.beginPath(); g.moveTo(-24, y - 8); g.quadraticCurveTo(-36, y - 6 + Math.sin(ph) * 4, -38, y + 6); g.stroke();
    g.fillStyle = '#7a4a24'; g.beginPath(); g.ellipse(0, y - 5, 25, 10, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(16, y - 10); g.lineTo(28, y - 30); g.lineTo(36, y - 26); g.lineTo(26, y - 4); g.fill();
    g.beginPath(); g.ellipse(36, y - 25, 9, 5, 0.5, 0, 7); g.fill();
    g.fillStyle = '#2a1a0e'; for (let k = 0; k < 4; k++) g.fillRect(17 + k * 3, y - 14 - k * 5, 4, 5);
    g.fillStyle = col; g.fillRect(-12, y - 16, 22, 8);   // saddle cloth
    g.fillStyle = col; g.fillRect(-6, y - 36, 12, 20); g.fillStyle = '#e2b48c'; g.beginPath(); g.arc(1, y - 41, 5.5, 0, 7); g.fill();
    g.fillStyle = '#2a2a2a'; g.beginPath(); g.ellipse(1, y - 45, 7, 3, 0, 0, 7); g.fill();
    g.strokeStyle = '#3b3a36'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y - 18); g.lineTo(6, y - 10); g.stroke();
  }
  function drawOxCart(g, x, y, ph, len) {   // a Galician ox cart: two oxen under a yoke, a solid-wheeled cart with hay; facing +x
    const ox = (ox0, oy, shade) => { const Y = y + oy; legs(g, [ox0 - 12, ox0 - 7, ox0 + 9, ox0 + 14], Y + 3, ph * 0.6 + oy, '#4a2f18', 12);
      g.fillStyle = shade; g.beginPath(); g.ellipse(ox0, Y - 4, 20, 11, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(ox0 + 22, Y - 4, 8, 7, 0.3, 0, 7); g.fill();
      g.strokeStyle = '#efe4c6'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(ox0 + 20, Y - 10); g.quadraticCurveTo(ox0 + 22, Y - 19, ox0 + 30, Y - 18); g.stroke(); };
    const front = len / 2 - 34;
    ox(front + 3, -5, '#6e4422'); ox(front, 0, '#a86c36');   // the far ox a step behind and in shadow
    g.fillStyle = '#5a3b20'; g.fillRect(front + 14, y - 16, 6, 6);   // the yoke
    g.strokeStyle = '#5a3b20'; g.lineWidth = 4; g.beginPath(); g.moveTo(front - 14, y - 4); g.lineTo(-len / 2 + 70, y - 4); g.stroke();   // the pole
    const cx0 = -len / 2 + 36;
    g.fillStyle = '#d9b24a'; g.beginPath(); g.ellipse(cx0, y - 24, 34, 15, 0, 0, 7); g.fill();   // hay
    g.strokeStyle = 'rgba(150,110,30,.7)'; g.lineWidth = 1.5; for (let k = -24; k < 26; k += 7) { g.beginPath(); g.moveTo(cx0 + k, y - 34); g.lineTo(cx0 + k + 4, y - 14); g.stroke(); }
    g.fillStyle = '#7a5130'; g.fillRect(cx0 - 34, y - 14, 68, 8);
    g.save(); g.translate(cx0, y + 4); g.rotate(-ph * 0.25);   // the solid wheel, turning
    g.fillStyle = '#6a4626'; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill(); g.strokeStyle = '#3b2a17'; g.lineWidth = 2; g.stroke();
    g.beginPath(); g.moveTo(-13, 0); g.lineTo(13, 0); g.stroke(); g.fillStyle = '#3b2a17'; g.fillRect(-5, -8, 3, 5); g.fillRect(2, 3, 3, 5); g.restore();
    // the drover walking alongside, with a goad
    g.fillStyle = '#6b3fa0'; g.fillRect(front + 34, y - 22, 9, 18); g.fillStyle = '#e2b48c'; g.beginPath(); g.arc(front + 38.5, y - 26, 5, 0, 7); g.fill();
    g.strokeStyle = '#5a3b20'; g.lineWidth = 2; g.beginPath(); g.moveTo(front + 36, y - 16); g.lineTo(front + 20, y - 38); g.stroke();
  }
  function drawDonkey(g, x, y, ph, len) {   // a grey donkey pulling a little cart of apples and barrels; facing +x
    const dx = len / 2 - 22;
    legs(g, [dx - 10, dx - 5, dx + 8, dx + 12], y + 3, ph, '#5e5a55', 12);
    g.fillStyle = '#8d8a84'; g.beginPath(); g.ellipse(dx, y - 4, 16, 9, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(dx + 10, y - 8); g.lineTo(dx + 20, y - 22); g.lineTo(dx + 26, y - 18); g.lineTo(dx + 18, y - 4); g.fill();
    g.beginPath(); g.ellipse(dx + 25, y - 18, 7, 5, 0.6, 0, 7); g.fill();
    g.fillStyle = '#6e6a64'; g.beginPath(); g.ellipse(dx + 18, y - 31, 2.5, 8, -0.2, 0, 7); g.fill(); g.beginPath(); g.ellipse(dx + 22, y - 30, 2.5, 8, 0.2, 0, 7); g.fill();   // long ears
    g.fillStyle = '#f0ece4'; g.beginPath(); g.ellipse(dx + 29, y - 15, 3, 2.5, 0, 0, 7); g.fill();
    g.strokeStyle = '#5a3b20'; g.lineWidth = 3; g.beginPath(); g.moveTo(dx - 12, y - 6); g.lineTo(-len / 2 + 52, y - 6); g.stroke();
    const c0 = -len / 2 + 26;
    g.fillStyle = '#8a5a30'; g.fillRect(c0 - 26, y - 18, 52, 12);
    g.fillStyle = '#6a4626'; g.beginPath(); g.ellipse(c0 + 10, y - 26, 8, 9, 0, 0, 7); g.fill(); g.strokeStyle = '#3b2a17'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(c0 + 2, y - 26); g.lineTo(c0 + 18, y - 26); g.stroke();   // a barrel
    g.fillStyle = '#c0392b'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(c0 - 18 + k * 5, y - 20 - (k % 2) * 4, 3.5, 0, 7); g.fill(); }   // apples
    g.save(); g.translate(c0, y + 2); g.rotate(ph * 0.4); g.strokeStyle = '#3b2a17'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.stroke();
    for (let k = 0; k < 3; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(-9, 0); g.lineTo(9, 0); g.stroke(); } g.restore();
  }
  function drawLane(g, L) {
    for (const it of L.items) {
      const x = it.x, y = cy(L.row) + (L.kind === 'log' || L.kind === 'boat' ? 0 : 6), dir = Math.sign(it.cur || L.v);
      if (x > W + 60 || x + L.len < -60) continue;
      if (L.kind === 'log') { drawLog(g, x, y, L.len); continue; }
      if (L.kind === 'boat') { drawBoat(g, x, y, L.len, Math.sign(L.v), it.ph); continue; }
      g.save(); g.translate(x + L.len / 2, 0); g.scale(dir, 1);
      g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(0, y + 15, L.len / 2, 5, 0, 0, 7); g.fill();
      if (L.kind === 'bulls') { drawBull(g, -L.len / 4 - 6, y, it.ph, it.warn > 0); drawBull(g, L.len / 4 + 4, y, it.ph + 1.3, it.warn > 0); }
      if (L.kind === 'horse') drawHorse(g, 0, y, it.ph, ['#2e6fb5', '#1f7a4a', '#a8261c', '#7b3fa0'][L.items.indexOf(it) % 4]);
      if (L.kind === 'ox') drawOxCart(g, 0, y, it.ph, L.len);
      if (L.kind === 'donkey') drawDonkey(g, 0, y, it.ph, L.len);
      g.restore();
      if (L.kind === 'bulls' && it.warn > 0) { g.fillStyle = '#ff4433'; g.font = '700 22px "Alegreya Sans",sans-serif'; g.fillText('!', x + (dir < 0 ? 4 : L.len - 14), y - 22); }
    }
  }
  function drawMessenger(g, x, y, face, t) {   // the messenger: green cap with a feather, blue tunic, the sealed letter under an arm
    const j = Math.sin(t * Math.PI) * 10;
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, y + 15, 11, 4, 0, 0, 7); g.fill();
    g.save(); g.translate(x, y - j); g.scale(face, 1);
    g.fillStyle = '#3b2a17'; g.fillRect(-6, 6, 4, 9); g.fillRect(2, 6, 4, 9);
    g.fillStyle = '#2e5f9c'; g.beginPath(); g.moveTo(-9, -10); g.lineTo(9, -10); g.lineTo(11, 8); g.lineTo(-11, 8); g.fill();
    g.fillStyle = '#7a5130'; g.fillRect(-10, 0, 20, 3);
    g.fillStyle = '#e2b48c'; g.beginPath(); g.arc(0, -16, 7, 0, 7); g.fill();
    g.fillStyle = '#1f7a4a'; g.beginPath(); g.ellipse(0, -21, 9, 4, 0, 0, 7); g.fill(); g.fillRect(-6, -26, 12, 5);
    g.strokeStyle = '#c0392b'; g.lineWidth = 2; g.beginPath(); g.moveTo(4, -24); g.quadraticCurveTo(12, -32, 16, -28); g.stroke();
    g.fillStyle = '#f2e6c4'; g.fillRect(6, -8, 12, 7); g.fillStyle = '#b0261c'; g.beginPath(); g.arc(12, -4.5, 2.6, 0, 7); g.fill();   // the letter and its seal
    g.restore();
  }
  function drawGate(g) {
    const a = bridgeA(), Lb = (RH - 2) * a;
    // the lord waiting in the gateway: red cloak, gold chain
    g.fillStyle = '#8a1f16'; g.beginPath(); g.moveTo(GATE - 11, RH + 2); g.lineTo(GATE - 8, 24); g.lineTo(GATE + 8, 24); g.lineTo(GATE + 11, RH + 2); g.fill();
    g.fillStyle = '#e2b48c'; g.beginPath(); g.arc(GATE, 19, 6, 0, 7); g.fill(); g.fillStyle = '#6b6b6b'; g.beginPath(); g.arc(GATE, 16, 6, Math.PI, 0); g.fill();
    g.strokeStyle = '#e2b23c'; g.lineWidth = 2; g.beginPath(); g.arc(GATE, 25, 6, 0.2, Math.PI - 0.2); g.stroke();
    if (st === 'play' && pause > 0 && banner === TX[lang].got) { g.strokeStyle = '#e2b48c'; g.lineWidth = 3; g.beginPath(); g.moveTo(GATE + 8, 28); g.lineTo(GATE + 16, 18 + Math.sin(time * 12) * 3); g.stroke(); }   // waving
    // the drawbridge, hinged at the gate: its shadow, the planks, the chains
    const bw = 54;
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(GATE - bw / 2 + 3, RH + 6, bw, Lb);
    const pg = g.createLinearGradient(GATE - bw / 2, 0, GATE + bw / 2, 0); pg.addColorStop(0, '#6a4626'); pg.addColorStop(0.5, '#8a5e34'); pg.addColorStop(1, '#6a4626');
    g.fillStyle = pg; g.fillRect(GATE - bw / 2, RH + 2, bw, Lb);
    g.strokeStyle = 'rgba(40,25,10,.6)'; g.lineWidth = 1.5; for (let y = RH + 9; y < RH + 2 + Lb; y += 7) { g.beginPath(); g.moveTo(GATE - bw / 2, y); g.lineTo(GATE + bw / 2, y); g.stroke(); }
    g.strokeStyle = '#3a3a3a'; g.lineWidth = 2; g.setLineDash([3, 2]); g.beginPath(); g.moveTo(GATE - 28, 14); g.lineTo(GATE - bw / 2 + 2, RH + Lb); g.moveTo(GATE + 28, 14); g.lineTo(GATE + bw / 2 - 2, RH + Lb); g.stroke(); g.setLineDash([]);
    if (a < 0.05) { g.fillStyle = '#5a3b20'; g.fillRect(GATE - bw / 2, RH - 2, bw, 6); }   // raised: its edge against the gate
  }
  function draw() {
    const g = cx, t = TX[lang];
    g.drawImage(bg, 0, 0);
    if (!lanes.length) makeLanes();
    drawRiver(g);
    drawGate(g);
    for (const L of lanes) drawLane(g, L);
    if (apple) { const L = apple.L, x = apple.it.x + L.len / 2, y = cy(L.row) - 14; g.fillStyle = '#d33a2c'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.strokeStyle = '#3a5a1c'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + 2, y - 11); g.stroke(); }
    if (P && st !== 'intro') {
      // on a log or a boat the messenger stands on top of it, a few pixels up, not with the feet in the water
      const lift = r => { const L = lanes.find(L => L.row === r); return L && L.kind === 'log' ? 10 : L && L.kind === 'boat' ? 11 : 0; };
      const k = P.t, x = P.fx + (P.x - P.fx) * k, y = cy(P.fr) - lift(P.fr) + (cy(P.r) - lift(P.r) - cy(P.fr) + lift(P.fr)) * k;
      if (death) {
        const d = death, X = d.x, Y = cy(d.r);
        if (d.kind === 'water') { g.strokeStyle = `rgba(255,255,255,${d.t})`; g.lineWidth = 3; for (let q = 0; q < 3; q++) { g.beginPath(); g.ellipse(X, Y, (1.1 - d.t) * 40 + q * 8, (1.1 - d.t) * 12 + q * 3, 0, 0, 7); g.stroke(); } }
        else if (d.kind === 'late') { g.globalAlpha = d.t; drawMessenger(g, X, Y, P.face, 0); g.globalAlpha = 1; }
        else { g.save(); g.translate(X, Y); g.rotate((1.1 - d.t) * 6); g.translate(-X, -Y); drawMessenger(g, X, Y, P.face, 0); g.restore(); g.fillStyle = '#f1d24a'; for (let q = 0; q < 5; q++) { const a = time * 6 + q * 1.25; g.beginPath(); g.arc(X + Math.cos(a) * 18, Y - 20 + Math.sin(a) * 6, 2.5, 0, 7); g.fill(); } }
      } else drawMessenger(g, x, y, P.face, k);
    } else drawMessenger(g, GATE, cy(START_R), -1, 1);
    for (const q of fx) { g.globalAlpha = Math.max(0, Math.min(1, q.life)); if (q.txt) { g.fillStyle = '#ffe27a'; g.font = '700 20px "Alegreya Sans",sans-serif'; g.fillText(q.txt, q.x - 18, q.y); } else { g.fillStyle = q.c; g.beginPath(); g.arc(q.x, q.y, 3, 0, 7); g.fill(); } }
    g.globalAlpha = 1;
    // the panel on the wall: parchment, top left; the candle top right
    g.fillStyle = 'rgba(243,234,210,.94)'; g.beginPath(); g.roundRect(8, 6, 330, 30, 8); g.fill(); g.strokeStyle = '#8a6a3a'; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = '#3b2a17'; g.font = '700 17px "Alegreya Sans",sans-serif';
    g.fillText(`${t.level(lvl)}  ·  ${t.score} ${score}  ·  ${t.letters} ${done % 3}/3  ·  ${'❤'.repeat(Math.max(0, lives))}`, 18, 27);
    { const x = W - 190, w = 170; g.fillStyle = 'rgba(243,234,210,.94)'; g.beginPath(); g.roundRect(x - 10, 6, w + 20, 30, 8); g.fill(); g.strokeStyle = '#8a6a3a'; g.stroke();
      const f = Math.max(0, candle / CANDLE); g.fillStyle = '#e9dfc4'; g.fillRect(x, 16, w - 20, 10); g.fillStyle = f < 0.25 ? '#c0392b' : '#f3ead2'; g.fillRect(x, 16, (w - 20) * f, 10); g.strokeStyle = '#8a6a3a'; g.strokeRect(x, 16, w - 20, 10);
      const fxl = x + (w - 20) * f + 4; g.fillStyle = '#3b2a17'; g.fillRect(fxl - 1, 12, 2, 5);
      g.fillStyle = `hsl(${40 + 10 * Math.sin(time * 20)},95%,55%)`; g.beginPath(); g.ellipse(fxl, 9 + Math.sin(time * 17), 3, 5, 0, 0, 7); g.fill(); }
    let msg = bannerT > 0 ? banner : '', m2 = bannerT > 0 ? sub2 : ''; if (st === 'intro') { msg = t.title; m2 = ''; } if (st === 'over') { msg = t.over; m2 = ''; }
    if (msg) {
      g.font = '700 28px "Alegreya Sans",sans-serif'; const w1 = g.measureText(msg).width; g.font = 'italic 20px "Alegreya Sans",sans-serif'; const w2 = m2 ? g.measureText(m2).width : 0;
      const w = Math.max(w1, w2) + 48, h = m2 ? 84 : 52, y0 = 6 * RH + RH / 2 - h / 2;
      g.fillStyle = '#8a1f16'; g.beginPath(); g.roundRect(W / 2 - w / 2, y0, w, h, 10); g.fill(); g.strokeStyle = '#e2b23c'; g.lineWidth = 3; g.stroke();
      g.fillStyle = '#fff6dc'; g.font = '700 28px "Alegreya Sans",sans-serif'; g.fillText(msg, W / 2 - w1 / 2, y0 + 36);
      if (m2) { g.font = 'italic 20px "Alegreya Sans",sans-serif'; g.fillStyle = '#f1d98a'; g.fillText(m2, W / 2 - w2 / 2, y0 + 68); }
    }
  }
  function loop(now) { const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now; step(dt); draw(); raf = requestAnimationFrame(loop); }
  function open(o = {}) {
    if (!root) build();
    lang = TX[o.lang] ? o.lang : 'es'; onClose = o.onClose || null;
    st = 'intro'; P = null; score = 0; lives = 3; lvl = 1; done = 0; fx = []; apple = null; death = null; bannerT = 0; makeLanes();
    root.hidden = false; el['.go'].hidden = false; texts(); if (window.Mando) Mando.enter(root, lang);
    lastT = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    el['.go'].focus();
  }
  function close() { if (!root || root.hidden) return; cancelAnimationFrame(raf); if (window.Mando) Mando.exit(root); root.hidden = true; if (onClose) onClose(); }
  function setLang(l) { if (TX[l]) { lang = l; if (root && !root.hidden) texts(); } }
  window.Emisario = { open, close, setLang, get isOpen() { return !!root && !root.hidden; },
    _t: { state: () => ({ st, P: P && { x: Math.round(P.x), r: P.r }, score, lives, lvl, done, candle: +candle.toFixed(1), bridge: +bridgeA().toFixed(2), death: death && death.kind }),
      lanes: () => lanes.map(L => ({ row: L.row, len: L.len, xs: L.items.map(it => Math.round(it.x)), v: L.items.map(it => Math.round(it.cur || it.v)) })), hop: (dx, dy) => hop([dx, dy]) } };
})();
