// "The irmandiño trebuchet": an original artillery game for the model, written from scratch. Set the throwing angle
// and the counterweight, let the stone fly (with the wind) and open a breach in the castle's defences before the
// stones run out. Three levels: the curtain wall, the gate tower, the keep. Opened from a door in Explore:
// Trabuquete.open({ lang, onClose }).
(function () {
  'use strict';
  const W = 960, H = 540, GY = 462, CELL = 10, G = 300;       // logical canvas size, ground line, masonry cell, gravity (px/s²)
  const PIV = [118, 362], ARM = 92;                            // the trebuchet's pivot and throwing arm
  // each level: the masonry (rects in cells, from the castle's left edge and the ground up), where it stands, the
  // wind (px/s², + blows towards the castle), the stones you have, and the share that must come down for a breach
  const LEVELS = [
    { x0: 600, parts: [[0, 0, 14, 13]], merl: true, wind: 0, stones: 8, need: 0.42 },
    { x0: 660, parts: [[0, 0, 7, 11], [7, 0, 8, 19], [15, 0, 6, 11]], merl: true, wind: 18, stones: 8, need: 0.45 },
    { x0: 700, parts: [[0, 0, 5, 9], [5, 0, 13, 26], [18, 0, 5, 9]], merl: true, wind: -24, stones: 10, need: 0.45, gust: true }
  ];
  const TX = {
    es: { title: 'El trabuquete irmandiño', sub: '1467: abre brecha en las defensas',
      intro: 'Un juego imaginado sobre la revuelta irmandiña: en 1467 los irmandiños tomaron el castillo de Vimianzo y lo derribaron (en realidad, a mano, con picos y palancas). Ajusta el ángulo y el contrapeso, ten en cuenta el viento y tira abajo la muralla antes de quedarte sin piedras.',
      angle: 'Ángulo', weight: 'Contrapeso', fire: '¡Lanzar!', keys: '← → ángulo · ↑ ↓ contrapeso · Espacio lanza',
      lv: ['Nivel 1: la muralla', 'Nivel 2: la torre de la puerta', 'Nivel 3: la torre del homenaje'],
      wind: w => w === 0 ? 'Sin viento' : (w > 0 ? 'Viento a favor ' : 'Viento en contra ') + '·'.repeat(Math.ceil(Math.abs(w) / 10)),
      stones: n => `Piedras: ${n}`, breach: p => `Brecha: ${p}%`,
      hit: '¡Impacto!', miss: 'Fallo: la piedra cayó en el foso.', short: 'Corto: sube el contrapeso o el ángulo.', long: 'Largo: baja el contrapeso.',
      win: '¡Brecha abierta! Las defensas caen.', lose: 'Sin piedras. Inténtalo otra vez.', all: '¡Has derribado el castillo entero, como en 1467!',
      next: 'Siguiente nivel', retry: 'Repetir', restart: 'Empezar de nuevo', close: 'Cerrar', trail: 'La línea de puntos marca tu tiro anterior.' },
    gl: { title: 'O trabuquete irmandiño', sub: '1467: abre brecha nas defensas',
      intro: 'Un xogo imaxinado sobre a revolta irmandiña: en 1467 os irmandiños tomaron o castelo de Vimianzo e derrubárono (en realidade, a man, con picos e pancas). Axusta o ángulo e o contrapeso, ten en conta o vento e derruba a muralla antes de quedares sen pedras.',
      angle: 'Ángulo', weight: 'Contrapeso', fire: 'Lanzar!', keys: '← → ángulo · ↑ ↓ contrapeso · Espazo lanza',
      lv: ['Nivel 1: a muralla', 'Nivel 2: a torre da porta', 'Nivel 3: a torre da homenaxe'],
      wind: w => w === 0 ? 'Sen vento' : (w > 0 ? 'Vento a favor ' : 'Vento en contra ') + '·'.repeat(Math.ceil(Math.abs(w) / 10)),
      stones: n => `Pedras: ${n}`, breach: p => `Brecha: ${p}%`,
      hit: 'Impacto!', miss: 'Fallo: a pedra caeu no foso.', short: 'Curto: sobe o contrapeso ou o ángulo.', long: 'Longo: baixa o contrapeso.',
      win: 'Brecha aberta! As defensas caen.', lose: 'Sen pedras. Téntao outra vez.', all: 'Derrubaches o castelo enteiro, coma en 1467!',
      next: 'Seguinte nivel', retry: 'Repetir', restart: 'Comezar de novo', close: 'Pechar', trail: 'A liña de puntos marca o teu tiro anterior.' },
    en: { title: 'The irmandiño trebuchet', sub: '1467: breach the defences',
      intro: 'An imagined game about the Irmandiño revolt: in 1467 the irmandiños took the castle of Vimianzo and pulled it down (in fact by hand, with picks and crowbars). Set the angle and the counterweight, mind the wind, and bring the wall down before you run out of stones.',
      angle: 'Angle', weight: 'Counterweight', fire: 'Throw!', keys: '← → angle · ↑ ↓ counterweight · Space throws',
      lv: ['Level 1: the curtain wall', 'Level 2: the gate tower', 'Level 3: the keep'],
      wind: w => w === 0 ? 'No wind' : (w > 0 ? 'Wind behind you ' : 'Wind against you ') + '·'.repeat(Math.ceil(Math.abs(w) / 10)),
      stones: n => `Stones: ${n}`, breach: p => `Breach: ${p}%`,
      hit: 'Hit!', miss: 'Missed: the stone fell in the moat.', short: 'Short: more counterweight or a higher angle.', long: 'Long: less counterweight.',
      win: 'Breach opened! The defences fall.', lose: 'Out of stones. Try again.', all: 'You have brought the whole castle down, as in 1467!',
      next: 'Next level', retry: 'Retry', restart: 'Start again', close: 'Close', trail: 'The dotted line shows your last throw.' }
  };
  const css = `
.tbq{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:#0b1214cc;padding:10px;font:16px/1.45 "Alegreya Sans",system-ui,sans-serif}
.tbq[hidden],.tbq [hidden]{display:none!important}
.tbq .card{width:min(97vw,940px);max-height:97vh;overflow:auto;background:#efe8da;color:#1d1f20;border-radius:14px;padding:12px 16px;box-shadow:0 10px 40px #0008}
.tbq h2{font-family:"Alegreya SC",Georgia,serif;font-size:28px;margin:0;line-height:1.05}
.tbq .sub{margin:0 0 4px;color:#6b4a2e;font-weight:500}
.tbq .intro{margin:0 0 6px;font-size:14px;line-height:1.35}
.tbq canvas{display:block;width:min(100%,calc((97vh - 280px) * 16 / 9));min-width:min(100%,420px);height:auto;margin:0 auto;aspect-ratio:16/9;border-radius:8px;touch-action:manipulation}
.tbq .ctl{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;justify-content:center;margin:8px 0 2px}
.tbq label{display:flex;gap:8px;align-items:center;font-weight:500}
.tbq input[type=range]{width:150px;accent-color:#b5573a}
.tbq output{min-width:2.6em;font-variant-numeric:tabular-nums}
.tbq button{font:inherit;font-weight:500;min-height:40px;padding:0 14px;border-radius:999px;border:1.5px solid #2c3a3c;background:#fff8;color:#1d1f20;cursor:pointer}
.tbq button.pri{background:#b5573a;border-color:#b5573a;color:#fff;min-width:110px}
.tbq button:disabled{opacity:.5;cursor:default}
.tbq button:focus-visible,.tbq input:focus-visible{outline:3px solid #1f9d55;outline-offset:2px}
.tbq .st{text-align:center;font-weight:700;min-height:1.45em;margin:2px 0}
.tbq .keys{text-align:center;font-size:13px;color:#555;margin:0}
.tbq .row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:4px 0 0}`;

  let root, cv, cx, el = {}, lang = 'es', onClose = null, raf = 0, lastT = 0;
  let L = 0, lev, cells, cols, rows, init = 0, left = 0, stones = 0, wind = 0, rock = null, arm = null, parts = [], dust = [], trail = [], prev = [], over = 0, msg = '', fall = 0;
  const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

  function build() {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    root = document.createElement('div'); root.className = 'tbq'; root.hidden = true;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'tbqT');
    root.innerHTML = `<div class="card"><h2 id="tbqT"></h2><p class="sub"></p><p class="intro"></p>
      <canvas width="${W}" height="${H}" role="img"></canvas>
      <p class="st" aria-live="polite"></p>
      <div class="ctl"><label><span class="la"></span><input type="range" min="20" max="75" value="45" class="ang"><output class="oa"></output></label>
        <label><span class="lw"></span><input type="range" min="1" max="10" value="5" class="wt"><output class="ow"></output></label>
        <button class="pri fire"></button></div>
      <p class="keys"></p>
      <div class="row"><button class="next" hidden></button><button class="retry"></button><button class="close"></button></div></div>`;
    document.body.appendChild(root);
    cv = root.querySelector('canvas'); cx = cv.getContext('2d');
    ['h2', '.sub', '.intro', '.st', '.la', '.lw', '.ang', '.wt', '.oa', '.ow', '.fire', '.keys', '.next', '.retry', '.close'].forEach(q => (el[q] = root.querySelector(q)));
    el['.ang'].addEventListener('input', vals); el['.wt'].addEventListener('input', vals);
    el['.fire'].addEventListener('click', fire);
    el['.next'].addEventListener('click', () => level(L + 1 < LEVELS.length ? L + 1 : 0));
    el['.retry'].addEventListener('click', () => level(over === 3 ? 0 : L));
    el['.close'].addEventListener('click', close);
    root.addEventListener('click', e => { if (e.target === root) close(); });
    addEventListener('keydown', e => {
      if (root.hidden) return; e.stopPropagation();
      const k = e.key, a = el['.ang'], w = el['.wt'];
      if (k === 'Escape') { e.preventDefault(); close(); return; }
      if (e.target.tagName === 'INPUT' && k.startsWith('Arrow')) return;   // a focused slider takes its own arrows
      if (k === 'ArrowLeft') { a.value = +a.value + 1; vals(); e.preventDefault(); }
      if (k === 'ArrowRight') { a.value = +a.value - 1; vals(); e.preventDefault(); }
      if (k === 'ArrowUp') { w.value = +w.value + 1; vals(); e.preventDefault(); }
      if (k === 'ArrowDown') { w.value = +w.value - 1; vals(); e.preventDefault(); }
      if (k === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); fire(); }
    }, true);
    addEventListener('keyup', e => { if (!root.hidden) e.stopPropagation(); }, true);
  }
  function vals() { el['.oa'].textContent = el['.ang'].value + '°'; el['.ow'].textContent = el['.wt'].value; }
  function texts() {
    const t = TX[lang]; root.setAttribute('lang', lang);
    el.h2.textContent = t.title; el['.sub'].textContent = t.sub; el['.intro'].textContent = t.intro;
    el['.la'].textContent = t.angle; el['.lw'].textContent = t.weight; el['.fire'].textContent = t.fire; el['.keys'].textContent = t.keys + ' · ' + t.trail;
    el['.next'].textContent = t.next; el['.retry'].textContent = over === 3 ? t.restart : t.retry; el['.close'].textContent = t.close;
    cv.setAttribute('aria-label', t.title + ' — ' + t.lv[L]);
    status();
  }
  function level(i) {
    L = i; lev = LEVELS[i]; over = 0; rock = null; arm = null; parts = []; dust = []; trail = []; prev = []; msg = ''; fall = 0;
    cols = 0; rows = 0; for (const [x, y, w, h] of lev.parts) { cols = Math.max(cols, x + w); rows = Math.max(rows, y + h + 1); }
    cells = new Uint8Array(cols * rows);
    for (const [x, y, w, h] of lev.parts) for (let c = x; c < x + w; c++) for (let r = y; r < y + h; r++) cells[r * cols + c] = 1;
    if (lev.merl) for (const [x, y, w, h] of lev.parts) for (let c = x; c < x + w; c += 2) cells[(y + h) * cols + c] = 1;   // merlons along the top
    init = left = cells.reduce((a, v) => a + v, 0); stones = lev.stones; wind = lev.wind;
    el['.next'].hidden = true; el['.fire'].disabled = false; texts();
  }
  const cellAt = (px, py) => { const c = Math.floor((px - lev.x0) / CELL), r = Math.floor((GY - py) / CELL); return c >= 0 && c < cols && r >= 0 && r < rows && cells[r * cols + c] ? r * cols + c : -1; };
  function fire() {
    if (over || rock || arm || !stones) return;
    stones--; arm = { t: 0, a: +el['.ang'].value * Math.PI / 180, v: 200 + 25 * +el['.wt'].value };
    prev = trail; trail = []; msg = ''; status(); el['.fire'].disabled = true;
    if (lev.gust) wind = lev.wind + Math.round((Math.random() - 0.5) * 30);   // the keep: a gusty wind, new for every stone
  }
  // the arm swings from its rest (counterweight up, sling down behind) to the release angle, then lets the stone go
  const REST = -2.3;
  function armAngle() { if (!arm) return REST; const k = Math.min(1, arm.t / 0.55), e = k * k * (3 - 2 * k), end = Math.PI / 2 - arm.a + 0.35; return REST + (end - REST) * e; }
  function tip(ang) { return [PIV[0] + Math.sin(ang) * ARM, PIV[1] - Math.cos(ang) * ARM]; }
  function impact(x, y, v) {
    const R = 1.6 + Math.min(1.6, v / 260);                       // a faster stone breaks more
    const c0 = (x - lev.x0) / CELL, r0 = (GY - y) / CELL; let n = 0;
    for (let r = Math.floor(r0 - R - 1); r <= r0 + R + 1; r++) for (let c = Math.floor(c0 - R - 1); c <= c0 + R + 1; c++) {
      if (c < 0 || c >= cols || r < 0 || r >= rows || !cells[r * cols + c]) continue;
      const d = Math.hypot(c + 0.5 - c0, r + 0.5 - r0);
      if (d < R || (d < R + 1 && hash(c, r + stones) > 0.45)) {
        cells[r * cols + c] = 0; n++;
        parts.push({ x: lev.x0 + (c + 0.5) * CELL, y: GY - (r + 0.5) * CELL, vx: (c + 0.5 - c0) * 40 + 60 + Math.random() * 60, vy: -80 - Math.random() * 140, s: 4 + Math.random() * 5, life: 1.6 });
      }
    }
    for (let i = 0; i < 14; i++) dust.push({ x, y, vx: (Math.random() - 0.5) * 90, vy: -Math.random() * 60, r: 6 + Math.random() * 10, life: 1 });
    left -= n; fall = 0.06; return n;
  }
  // unsupported masonry drops a cell at a time, column by column
  function settle() {
    let moved = false;
    for (let r = 1; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c; if (!cells[i] || cells[i - cols]) continue;
      const side = (c > 0 && cells[i - 1]) || (c < cols - 1 && cells[i + 1]);   // a stone held by both its neighbours stays (an arch, briefly)
      if (side && (c > 0 && cells[i - 1]) && (c < cols - 1 && cells[i + 1]) && hash(c, r) > 0.5) continue;
      cells[i - cols] = 1; cells[i] = 0; moved = true;
    }
    return moved;
  }
  const breach = () => Math.round(100 * (init - left) / init);
  function status() {
    const t = TX[lang]; let s = msg;
    if (over === 1) s = t.win; else if (over === 2) s = t.lose; else if (over === 3) s = t.all;
    el['.st'].textContent = s;
    el['.retry'].textContent = over === 3 ? t.restart : t.retry;
  }
  function endShot(hitN, landedX) {
    const t = TX[lang];
    if (hitN) msg = t.hit; else if (landedX !== null && landedX < lev.x0) msg = landedX > lev.x0 - 70 ? t.miss : t.short; else msg = t.long;
    if (breach() >= Math.round(lev.need * 100)) {
      over = L === LEVELS.length - 1 ? 3 : 1; el['.next'].hidden = over === 3; if (over === 1) el['.next'].focus();
    } else if (!stones) over = 2;
    el['.fire'].disabled = !!over; status();
  }
  function step(dt) {
    if (arm) {
      arm.t += dt;
      if (arm.t >= 0.55 && !rock) { const p = tip(armAngle()); rock = { x: p[0], y: p[1], vx: Math.cos(arm.a) * arm.v, vy: -Math.sin(arm.a) * arm.v }; }
      if (arm.t > 1.4) arm = null;
    }
    if (rock) {
      const n = 6, h = dt / n;
      for (let k = 0; k < n && rock; k++) {
        rock.vx += wind * h; rock.vy += G * h; rock.x += rock.vx * h; rock.y += rock.vy * h;
        if (k === 0) trail.push([rock.x, rock.y]);
        if (cellAt(rock.x, rock.y) >= 0) { const v = Math.hypot(rock.vx, rock.vy), c = impact(rock.x, rock.y, v); rock = null; endShot(c, null); break; }
        if (rock.y >= groundY(rock.x)) { const x = rock.x; for (let i = 0; i < 10; i++) dust.push({ x, y: groundY(x), vx: (Math.random() - 0.5) * 70, vy: -Math.random() * 50, r: 5 + Math.random() * 8, life: 0.9 }); rock = null; endShot(0, x); break; }
        if (rock.x > W + 40 || rock.x < -40) { const x = rock.x; rock = null; endShot(0, x); break; }
      }
    }
    fall -= dt; if (fall <= 0) { if (settle()) fall = 0.05; else fall = 0.2; }
    for (const p of parts) { p.vy += G * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > groundY(p.x) - 2) { p.y = groundY(p.x) - 2; p.vy *= -0.25; p.vx *= 0.6; } p.life -= dt; }
    parts = parts.filter(p => p.life > 0);
    for (const d of dust) { d.x += d.vx * dt; d.y += d.vy * dt; d.r += 14 * dt; d.life -= dt * 0.8; }
    dust = dust.filter(d => d.life > 0);
  }
  // the ground: a hill for the camp on the left, the moat's ditch in front of the castle
  function groundY(x) {
    const m0 = lev.x0 - 110, m1 = lev.x0 - 20;
    let y = GY - Math.max(0, 1 - x / 240) * 26;
    if (x > m0 && x < m1) y += Math.sin(Math.PI * (x - m0) / (m1 - m0)) * 34;
    return y;
  }
  function draw() {
    const g = cx, t = TX[lang];
    const sky = g.createLinearGradient(0, 0, 0, GY); sky.addColorStop(0, '#7fb2cf'); sky.addColorStop(1, '#d9e6e4'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    // far hills
    g.fillStyle = '#9fb58f'; g.beginPath(); g.moveTo(0, GY - 40); for (let x = 0; x <= W; x += 20) g.lineTo(x, GY - 60 - 28 * Math.sin(x / 140) - 14 * Math.sin(x / 47)); g.lineTo(W, GY + 40); g.lineTo(0, GY + 40); g.fill();
    // ground
    g.fillStyle = '#6f8f4a'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 6) g.lineTo(x, groundY(x)); g.lineTo(W, H); g.fill();
    g.fillStyle = '#5c7a3c'; g.fillRect(0, GY + 36, W, H);
    { const m0 = lev.x0 - 110, m1 = lev.x0 - 20; g.fillStyle = '#7d6a4b'; g.beginPath(); g.moveTo(m0, GY);   // the moat's ditch: bare earth
      for (let x = m0; x <= m1; x += 4) g.lineTo(x, groundY(x)); g.lineTo(m1, GY); g.fill(); }
    // the castle's masonry: granite blocks, the top row as merlons
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (!cells[r * cols + c]) continue;
      const x = lev.x0 + c * CELL, y = GY - (r + 1) * CELL, v = 150 + hash(c, r) * 40 | 0;
      g.fillStyle = `rgb(${v},${v - 4},${v - 14})`; g.fillRect(x, y, CELL, CELL);
      g.fillStyle = 'rgba(60,55,45,.35)'; g.fillRect(x, y + CELL - 1, CELL, 1); if ((r + c) % 2) g.fillRect(x + CELL - 1, y, 1, CELL);
    }
    // the trebuchet: an A-frame on the hill, the beam, the counterweight box and the sling
    const a = armAngle(), p = tip(a), cw = [PIV[0] - Math.sin(a) * 34, PIV[1] + Math.cos(a) * 34];
    g.strokeStyle = '#5a3b20'; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(PIV[0] - 44, groundY(PIV[0] - 44)); g.lineTo(PIV[0], PIV[1]); g.lineTo(PIV[0] + 44, groundY(PIV[0] + 44)); g.stroke();
    g.lineWidth = 6; g.beginPath(); g.moveTo(PIV[0] - 56, groundY(PIV[0]) - 2); g.lineTo(PIV[0] + 56, groundY(PIV[0]) - 2); g.stroke();
    g.strokeStyle = '#7a5130'; g.lineWidth = 7; g.beginPath(); g.moveTo(cw[0], cw[1]); g.lineTo(p[0], p[1]); g.stroke();
    g.fillStyle = '#4a3523'; g.fillRect(cw[0] - 15, cw[1] - 4, 30, 26 + +el['.wt'].value * 1.6);
    g.fillStyle = '#e7c66a'; g.beginPath(); g.arc(PIV[0], PIV[1], 5, 0, 7); g.fill();
    if (!rock && !(arm && arm.t >= 0.55) && !over && stones) {     // the stone in the sling
      const sx = p[0] + (arm ? 0 : -18), sy = p[1] + (arm ? 0 : 26);
      g.strokeStyle = '#3b2a17'; g.lineWidth = 2; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(sx, sy); g.stroke();
      g.fillStyle = '#7d776c'; g.beginPath(); g.arc(sx, sy, 7, 0, 7); g.fill();
    }
    // the aim: an arrow out of the sling for the chosen angle, its length the counterweight
    if (!arm && !rock && !over) {
      const an = +el['.ang'].value * Math.PI / 180, len = 30 + +el['.wt'].value * 7, b0 = [PIV[0] + 30, PIV[1] - 40];
      g.strokeStyle = 'rgba(181,87,58,.85)'; g.lineWidth = 4; g.setLineDash([8, 6]);
      g.beginPath(); g.moveTo(b0[0], b0[1]); g.lineTo(b0[0] + Math.cos(an) * len, b0[1] - Math.sin(an) * len); g.stroke(); g.setLineDash([]);
    }
    // last throw's path, this throw's path, the stone
    g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < prev.length; i += 2) { g.beginPath(); g.arc(prev[i][0], prev[i][1], 2, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(80,60,40,.5)'; for (let i = 0; i < trail.length; i += 2) { g.beginPath(); g.arc(trail[i][0], trail[i][1], 2, 0, 7); g.fill(); }
    if (rock) { g.fillStyle = '#6d675d'; g.beginPath(); g.arc(rock.x, rock.y, 7, 0, 7); g.fill(); }
    for (const q of parts) { g.globalAlpha = Math.min(1, q.life); g.fillStyle = '#8f897c'; g.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s); }
    for (const d of dust) { g.globalAlpha = 0.35 * d.life; g.fillStyle = '#d8cfbf'; g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    // the panel: level, stones, wind, breach
    g.fillStyle = 'rgba(29,40,42,.72)'; g.fillRect(12, 12, 330, 92); g.fillStyle = '#f3efe6'; g.font = '700 20px "Alegreya Sans",sans-serif';
    g.fillText(t.lv[L], 24, 38); g.font = '17px "Alegreya Sans",sans-serif';
    g.fillText(t.stones(stones), 24, 62); g.fillText(t.wind(wind), 150, 62);
    const need = Math.round(lev.need * 100), b = Math.min(need, breach());
    g.fillText(t.breach(breach()) + ' / ' + need + '%', 24, 88);
    g.fillStyle = '#555'; g.fillRect(170, 78, 160, 12); g.fillStyle = '#b5573a'; g.fillRect(170, 78, 160 * b / need, 12);
    // a wind flag over the castle
    const fx = lev.x0 + cols * CELL + 30, fy = GY - 150; g.strokeStyle = '#3b2a17'; g.lineWidth = 3; g.beginPath(); g.moveTo(fx, GY); g.lineTo(fx, fy); g.stroke();
    const fl = wind === 0 ? 4 : Math.min(40, 8 + Math.abs(wind)); g.fillStyle = '#d62828'; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + Math.sign(wind || 1) * fl, fy + 7); g.lineTo(fx, fy + 14); g.fill();
  }
  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now;
    step(dt); draw();
    if (!arm && !rock && !over && el['.fire'].disabled && stones) el['.fire'].disabled = false;
    raf = requestAnimationFrame(loop);
  }
  function open(o = {}) {
    if (!root) build();
    lang = TX[o.lang] ? o.lang : 'es'; onClose = o.onClose || null;
    root.hidden = false; vals(); level(0); texts();
    lastT = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    el['.fire'].focus();
  }
  function close() { if (!root || root.hidden) return; cancelAnimationFrame(raf); root.hidden = true; if (onClose) onClose(); }
  function setLang(l) { if (TX[l]) { lang = l; if (root && !root.hidden) texts(); } }
  window.Trabuquete = { open, close, setLang, get isOpen() { return !!root && !root.hidden; } };
})();
