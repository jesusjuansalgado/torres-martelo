// "The ring tilt" (corrida de sortija): the traditional horseback game, adapted and written from scratch for the model.
// You gallop across the esplanade below the castle with a lance and must thread its tip through the rings hanging
// from cords on wooden frames. The gallop rocks the lance and the wind swings the rings: raise and lower the lance
// to meet them. Five runs, each faster, with smaller rings. Opened from a door in Explore: Sortija.open({ lang, onClose }).
(function () {
  'use strict';
  const W = 960, H = 540, GY = 452, HX = 230, REACH = 175;          // canvas, ground line, the horse's place on screen, lance reach ahead
  const RUNS = [
    { speed: 260, r: 17, sway: 0.10, n: 3 },
    { speed: 300, r: 15, sway: 0.16, n: 3 },
    { speed: 340, r: 13, sway: 0.22, n: 3 },
    { speed: 380, r: 11.5, sway: 0.28, n: 3 },
    { speed: 420, r: 10, sway: 0.34, n: 3 }
  ];
  const TX = {
    es: { title: 'La sortija', sub: 'Ensarta las anillas al galope',
      intro: 'Un juego medieval que aún se corre en fiestas: a caballo y al galope, hay que ensartar con la punta de la lanza una anilla que cuelga de una cuerda. Aquí corres por la explanada al pie del castillo. El galope mueve la lanza y el viento balancea las anillas: súbela y bájala para acertar. Cinco carreras, cada vez más rápidas y con anillas más pequeñas.',
      keys: '↑ ↓ o W S para subir y bajar la lanza (o arrastra arriba y abajo sobre el dibujo) · Espacio para salir al galope',
      go: 'Salir al galope', run: (n, m) => `Carrera ${n}/${m}`, rings: n => `Anillas: ${n}`, score: n => `Puntos: ${n}`,
      got: '¡Ensartada!', perfect: '¡En el centro!', near: '¡Por poco!', miss: 'Fallada',
      done: (n, m) => `Fin de la carrera: ${n} de ${m}`, end: (n, s) => `Fin: ${n} anillas, ${s} puntos.`,
      medal: n => n >= 13 ? '¡Campeona/campeón de la sortija! 🥇' : n >= 9 ? 'Muy buena carrera 🥈' : n >= 5 ? 'Bien, sigue practicando 🥉' : 'El caballo necesita práctica…',
      again: 'Volver a correr', close: 'Cerrar', up: 'Subir la lanza', down: 'Bajar la lanza' },
    gl: { title: 'A sortella', sub: 'Enfía as argolas ao galope',
      intro: 'Un xogo medieval que aínda se corre en festas: a cabalo e ao galope, hai que enfiar coa punta da lanza unha argola que colga dunha corda. Aquí corres pola explanada ao pé do castelo. O galope move a lanza e o vento abanea as argolas: súbea e báixaa para acertar. Cinco carreiras, cada vez máis rápidas e con argolas máis pequenas.',
      keys: '↑ ↓ ou W S para subir e baixar a lanza (ou arrastra arriba e abaixo sobre o debuxo) · Espazo para saír ao galope',
      go: 'Saír ao galope', run: (n, m) => `Carreira ${n}/${m}`, rings: n => `Argolas: ${n}`, score: n => `Puntos: ${n}`,
      got: 'Enfiada!', perfect: 'No centro!', near: 'Por pouco!', miss: 'Fallada',
      done: (n, m) => `Fin da carreira: ${n} de ${m}`, end: (n, s) => `Fin: ${n} argolas, ${s} puntos.`,
      medal: n => n >= 13 ? 'Campioa/campión da sortella! 🥇' : n >= 9 ? 'Moi boa carreira 🥈' : n >= 5 ? 'Ben, segue practicando 🥉' : 'O cabalo precisa práctica…',
      again: 'Correr outra vez', close: 'Pechar', up: 'Subir a lanza', down: 'Baixar a lanza' },
    en: { title: 'The ring tilt', sub: 'Spear the rings at a gallop',
      intro: 'A medieval game still run at fiestas: on horseback, at a gallop, you must thread the tip of your lance through a ring hanging from a cord. Here you ride across the esplanade below the castle. The gallop rocks the lance and the wind swings the rings: raise and lower the lance to meet them. Five runs, each faster, with smaller rings.',
      keys: '↑ ↓ or W S to raise and lower the lance (or drag up and down on the picture) · Space to set off',
      go: 'Set off', run: (n, m) => `Run ${n}/${m}`, rings: n => `Rings: ${n}`, score: n => `Score: ${n}`,
      got: 'Speared!', perfect: 'Dead centre!', near: 'So close!', miss: 'Missed',
      done: (n, m) => `End of the run: ${n} of ${m}`, end: (n, s) => `Done: ${n} rings, ${s} points.`,
      medal: n => n >= 13 ? 'Champion of the ring tilt! 🥇' : n >= 9 ? 'A very good ride 🥈' : n >= 5 ? 'Good, keep practising 🥉' : 'The horse needs practice…',
      again: 'Ride again', close: 'Close', up: 'Raise the lance', down: 'Lower the lance' }
  };
  const css = `
.srt{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:#0b1214cc;padding:10px;font:16px/1.45 "Alegreya Sans",system-ui,sans-serif}
.srt[hidden],.srt [hidden]{display:none!important}
.srt .card{width:min(97vw,940px);max-height:97vh;overflow:auto;background:#efe8da;color:#1d1f20;border-radius:14px;padding:12px 16px;box-shadow:0 10px 40px #0008}
.srt h2{font-family:"Alegreya SC",Georgia,serif;font-size:28px;margin:0;line-height:1.05}
.srt .sub{margin:0 0 4px;color:#6b4a2e;font-weight:500}
.srt .intro{margin:0 0 6px;font-size:14px;line-height:1.35}
.srt canvas{display:block;width:min(100%,calc((97vh - 250px) * 16 / 9));min-width:min(100%,420px);height:auto;margin:0 auto;aspect-ratio:16/9;border-radius:8px;touch-action:none;user-select:none}
.srt .keys{text-align:center;font-size:13px;color:#555;margin:4px 0 0}
.srt .row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;margin:6px 0 0}
.srt button{font:inherit;font-weight:500;min-height:42px;padding:0 16px;border-radius:999px;border:1.5px solid #2c3a3c;background:#fff8;color:#1d1f20;cursor:pointer;touch-action:manipulation}
.srt button.pri{background:#b5573a;border-color:#b5573a;color:#fff}
.srt button.pad{min-width:64px;font-size:20px}
.srt button:focus-visible{outline:3px solid #1f9d55;outline-offset:2px}`;

  let root, cv, cx, el = {}, lang = 'es', onClose = null, raf = 0, lastT = 0, scenery = null;
  let st = 'intro', run = 0, total = 0, inRun = 0, score = 0, wx = 0, speed = 0, lance = 300, lv = 0, gal = 0, frames = [], speared = [], msg = '', msgT = 0, time = 0, wind = 0;
  const keys = new Set(), hold = { u: false, d: false };
  let drag = null;

  function build() {
    const s0 = document.createElement('style'); s0.textContent = css; document.head.appendChild(s0);
    root = document.createElement('div'); root.className = 'srt'; root.hidden = true;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'srtT');
    root.innerHTML = `<div class="card"><h2 id="srtT"></h2><p class="sub"></p><p class="intro"></p>
      <canvas width="${W}" height="${H}" role="img"></canvas>
      <div class="row"><button class="pad bu">▲</button><button class="pri go"></button><button class="pad bd">▼</button></div>
      <p class="keys"></p>
      <div class="row"><button class="close"></button></div></div>`;
    document.body.appendChild(root);
    cv = root.querySelector('canvas'); cx = cv.getContext('2d');
    ['h2', '.sub', '.intro', '.keys', '.go', '.close', '.bu', '.bd'].forEach(q => (el[q] = root.querySelector(q)));
    el['.go'].addEventListener('click', go);
    el['.close'].addEventListener('click', close);
    root.addEventListener('click', e => { if (e.target === root) close(); });
    const pad = (b, k) => { b.addEventListener('pointerdown', e => { e.preventDefault(); hold[k] = true; });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, () => (hold[k] = false))); };
    pad(el['.bu'], 'u'); pad(el['.bd'], 'd');
    // drag on the picture: the lance's tip follows the finger up and down
    const yOf = e => { const r = cv.getBoundingClientRect(); return (e.clientY - r.top) / r.height * H; };
    cv.addEventListener('pointerdown', e => { drag = { y0: yOf(e), l0: lance }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (drag) lance = clampL(drag.l0 + (yOf(e) - drag.y0)); });
    ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => (drag = null)));
    addEventListener('keydown', e => {
      if (root.hidden) return; e.stopPropagation();
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (k === 'Escape') { e.preventDefault(); close(); return; }
      if (['ArrowUp', 'ArrowDown', 'w', 's'].includes(k)) { keys.add(k); e.preventDefault(); }
      if (k === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); if (!e.repeat) go(); }
    }, true);
    addEventListener('keyup', e => { if (root.hidden) return; e.stopPropagation(); keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key); }, true);
    scenery = makeScenery();
  }
  const clampL = y => Math.max(170, Math.min(360, y));
  // the far view: sky, hills and the castle on its rise, drawn once and scrolled slowly
  function makeScenery() {
    const c = document.createElement('canvas'); c.width = W * 2; c.height = H; const g = c.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, GY); sky.addColorStop(0, '#78acd0'); sky.addColorStop(1, '#dbe7e3'); g.fillStyle = sky; g.fillRect(0, 0, c.width, H);
    g.fillStyle = '#a6bb93'; g.beginPath(); g.moveTo(0, GY);
    for (let x = 0; x <= c.width; x += 16) g.lineTo(x, GY - 90 - 30 * Math.sin(x / 170) - 12 * Math.sin(x / 53)); g.lineTo(c.width, GY); g.fill();
    // the castle: curtain with merlons, the keep and a roofed tower, in granite grey
    const cx0 = 760, base = GY - 120;
    g.fillStyle = '#b1ab9f'; g.fillRect(cx0, base - 70, 360, 70);
    for (let x = cx0; x < cx0 + 360; x += 22) g.fillRect(x, base - 82, 12, 12);
    g.fillRect(cx0 + 40, base - 170, 80, 170); for (let x = cx0 + 36; x < cx0 + 124; x += 18) g.fillRect(x, base - 184, 10, 14);
    g.fillRect(cx0 + 260, base - 120, 70, 120); g.fillStyle = '#a9573a'; g.beginPath(); g.moveTo(cx0 + 252, base - 120); g.lineTo(cx0 + 295, base - 150); g.lineTo(cx0 + 338, base - 120); g.fill();
    g.fillStyle = '#3b3a36'; g.fillRect(cx0 + 74, base - 120, 8, 22); g.fillRect(cx0 + 170, base - 40, 26, 40);
    for (let i = 0; i < 26; i++) { const x = (i * 97) % c.width, y = GY - 70 - (i * 37) % 40; g.fillStyle = '#4f6b35'; g.beginPath(); g.arc(x, y, 18 + (i % 3) * 6, 0, 7); g.fill(); }
    return c;
  }
  function texts() {
    const t = TX[lang]; root.setAttribute('lang', lang);
    el.h2.textContent = t.title; el['.sub'].textContent = t.sub; el['.intro'].textContent = t.intro; el['.keys'].textContent = t.keys;
    el['.go'].textContent = st === 'end' ? t.again : t.go; el['.close'].textContent = t.close;
    el['.bu'].setAttribute('aria-label', t.up); el['.bd'].setAttribute('aria-label', t.down);
    cv.setAttribute('aria-label', t.title + ' — ' + t.sub);
  }
  function go() {
    if (st === 'ride') return;
    if (st === 'end' || st === 'intro') { run = 0; total = 0; score = 0; } else run++;
    const R = RUNS[run]; st = 'ride'; wx = 0; speed = R.speed; inRun = 0; speared = []; msg = ''; wind = (Math.random() - 0.5) * 2;
    frames = [];
    for (let i = 0; i < R.n; i++) frames.push({ x: 700 + i * 620 + Math.random() * 120, L: 120 + Math.random() * 90, ph: Math.random() * 6, w: 1.6 + Math.random() * 0.9, done: false, got: false });
    el['.go'].hidden = true;
  }
  // a ring's place: hanging from a crossbar at y 96 on its cord, swinging in the wind
  function ring(f) {
    const R = RUNS[run], a = R.sway * Math.sin(time * f.w + f.ph) + wind * 0.05;
    return [f.x - wx + Math.sin(a) * f.L, 96 + Math.cos(a) * f.L];
  }
  const tipY = () => lance + Math.sin(gal) * (6 + run * 1.5);     // the gallop rocks the lance's tip
  function step(dt) {
    time += dt; msgT -= dt;
    if (st !== 'ride') return;
    const mv = (keys.has('ArrowDown') || keys.has('s') || hold.d ? 1 : 0) - (keys.has('ArrowUp') || keys.has('w') || hold.u ? 1 : 0);
    lv = mv ? lv + mv * 1100 * dt : lv * Math.exp(-dt * 12); lv = Math.max(-260, Math.min(260, lv)); lance = clampL(lance + lv * dt);
    if (lance === 170 || lance === 360) lv = 0;
    wx += speed * dt; gal += dt * speed / 26;
    const tx = HX + REACH, R = RUNS[run];
    for (const f of frames) {
      if (f.done) continue;
      const [rx, ry] = ring(f);
      if (rx <= tx) {                                              // the tip reaches the ring's line
        f.done = true; const d = Math.abs(tipY() - ry);
        if (d < R.r - 3) { f.got = true; inRun++; total++; const p = 100 + Math.round((R.r - 3 - d) * 12); score += p; msg = d < 3 ? TX[lang].perfect : TX[lang].got; speared.push(1); }
        else msg = d < R.r + 6 ? TX[lang].near : TX[lang].miss;
        msgT = 1.1;
      }
    }
    if (frames.every(f => f.done) && frames[frames.length - 1].x - wx < -200) {
      if (run === RUNS.length - 1) { st = 'end'; msg = TX[lang].end(total, score) + ' ' + TX[lang].medal(total); msgT = 1e9; }
      else { st = 'between'; msg = TX[lang].done(inRun, RUNS[run].n); msgT = 1e9; }
      el['.go'].hidden = false; el['.go'].textContent = st === 'end' ? TX[lang].again : TX[lang].go; el['.go'].focus();
    }
  }
  // ---------- drawing ----------
  function drawHorse(g, x, y) {
    const p = gal, up = Math.abs(Math.sin(p)) * 6;
    g.save(); g.translate(x, y - up);
    // legs
    g.strokeStyle = '#5a3b20'; g.lineWidth = 7; g.lineCap = 'round';
    const leg = (lx, a) => { g.beginPath(); g.moveTo(lx, 0); g.lineTo(lx + Math.sin(a) * 16, 34); g.lineTo(lx + Math.sin(a) * 22, 52); g.stroke(); };
    leg(-40, p); leg(-28, p + 2.2); leg(34, p + 1.0); leg(46, p + 3.1);
    // body, neck, head, tail
    g.fillStyle = '#7a4a26'; g.beginPath(); g.ellipse(0, -4, 58, 24, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(40, -18); g.lineTo(70, -58); g.lineTo(84, -52); g.lineTo(58, -6); g.fill();
    g.beginPath(); g.ellipse(86, -56, 20, 10, 0.5, 0, 7); g.fill();
    g.fillStyle = '#2a1a0e'; g.beginPath(); g.moveTo(44, -26); g.lineTo(68, -64); g.lineTo(74, -58); g.lineTo(52, -20); g.fill();   // mane
    g.strokeStyle = '#2a1a0e'; g.lineWidth = 6; g.beginPath(); g.moveTo(-56, -12); g.quadraticCurveTo(-80, -4 + Math.sin(p) * 6, -86, 20); g.stroke();
    // the caparison: a red cloth with a gold edge
    g.fillStyle = '#8a2418'; g.beginPath(); g.moveTo(-50, -22); g.lineTo(30, -22); g.lineTo(36, 12); g.lineTo(-54, 12); g.fill();
    g.fillStyle = '#e7c66a'; g.fillRect(-54, 9, 90, 4);
    // the rider
    g.fillStyle = '#2e6fb5'; g.fillRect(-14, -66, 24, 42);
    g.fillStyle = '#e2b48c'; g.beginPath(); g.arc(-2, -76, 10, 0, 7); g.fill();
    g.fillStyle = '#6d7275'; g.beginPath(); g.arc(-2, -79, 11, Math.PI, 0); g.fill(); g.fillRect(-14, -80, 24, 4);
    g.restore();
  }
  function draw() {
    const g = cx, t = TX[lang], R = RUNS[Math.min(run, RUNS.length - 1)];
    const sx = -((wx * 0.15) % W);
    g.drawImage(scenery, sx, 0); g.drawImage(scenery, sx + W * 2 - 1, 0);
    // the esplanade: grass, a sandy track, fence posts going by
    g.fillStyle = '#6f8f4a'; g.fillRect(0, GY - 30, W, H); g.fillStyle = '#c9b48a'; g.fillRect(0, GY + 4, W, 40);
    g.fillStyle = 'rgba(120,95,60,.4)'; for (let x = -((wx) % 60); x < W; x += 60) g.fillRect(x, GY + 16, 26, 3);
    g.fillStyle = '#7a5130'; for (let x = -((wx * 1.0) % 140); x < W; x += 140) { g.fillRect(x, GY + 44, 6, 26); g.fillRect(x - 70, GY + 52, 140, 4); }
    // the frames with their rings
    for (const f of frames) {
      const fx = f.x - wx; if (fx < -300 || fx > W + 300) continue;
      g.fillStyle = '#7a5130'; g.fillRect(fx - 100, 90, 10, GY - 90 + 10); g.fillRect(fx + 90, 90, 10, GY - 90 + 10); g.fillRect(fx - 106, 86, 212, 12);
      g.fillStyle = '#d62828'; g.fillRect(fx - 100, 98, 10, 30); g.fillStyle = '#e7c66a'; g.fillRect(fx + 90, 98, 10, 30);   // ribbons
      if (!f.got) { const [rx, ry] = ring(f); g.strokeStyle = '#3b2a17'; g.lineWidth = 2; g.beginPath(); g.moveTo(fx, 96); g.lineTo(rx, ry - R.r); g.stroke();
        g.strokeStyle = '#e8b33a'; g.lineWidth = 4; g.beginPath(); g.arc(rx, ry, R.r, 0, 7); g.stroke(); g.strokeStyle = '#fff6'; g.lineWidth = 1.5; g.beginPath(); g.arc(rx, ry, R.r - 2, 3.6, 5.2); g.stroke(); }
      else { g.strokeStyle = '#3b2a17'; g.lineWidth = 2; g.beginPath(); g.moveTo(fx, 96); g.lineTo(fx + Math.sin(time * 3 + f.ph) * 6, 96 + f.L * 0.7); g.stroke(); }
    }
    // horse, rider and the lance: from the rider's hand to its tip
    const hy = GY - 34; drawHorse(g, HX, hy);
    const up = Math.abs(Math.sin(gal)) * 6, hand = [HX + 6, hy - 50 - up], tip = [HX + REACH, tipY()];
    g.strokeStyle = '#d9c49a'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(hand[0] - 40, hand[1] + (hand[1] - tip[1]) * 40 / REACH); g.lineTo(tip[0], tip[1]); g.stroke();
    g.fillStyle = '#9aa0a3'; g.beginPath(); g.moveTo(tip[0] + 10, tip[1]); g.lineTo(tip[0] - 6, tip[1] - 5); g.lineTo(tip[0] - 6, tip[1] + 5); g.fill();
    speared.forEach((_, i) => { const ax = tip[0] - 30 - i * 14, ay = tip[1] + (hand[1] - tip[1]) * (30 + i * 14) / (REACH + 40); g.strokeStyle = '#e8b33a'; g.lineWidth = 3; g.beginPath(); g.ellipse(ax, ay, 4, 9, 0, 0, 7); g.stroke(); });
    // where the tip will meet the next ring: a faint guide line
    if (st === 'ride') { g.strokeStyle = 'rgba(255,255,255,.35)'; g.setLineDash([6, 8]); g.lineWidth = 2; g.beginPath(); g.moveTo(tip[0] + 12, tip[1]); g.lineTo(W, tip[1]); g.stroke(); g.setLineDash([]); }
    // the panel
    g.fillStyle = 'rgba(29,40,42,.75)'; g.fillRect(12, 12, 420, 34); g.fillStyle = '#f3efe6'; g.font = '700 19px "Alegreya Sans",sans-serif';
    g.fillText(t.run(Math.min(run + 1, RUNS.length), RUNS.length) + '   ' + t.rings(total) + '   ' + t.score(score), 24, 36);
    let m = msgT > 0 ? msg : ''; if (st === 'intro') m = t.title;
    if (m) { g.font = '700 26px "Alegreya Sans",sans-serif'; const w = g.measureText(m).width; g.fillStyle = 'rgba(29,40,42,.8)'; g.fillRect(W / 2 - w / 2 - 20, 210, w + 40, 46); g.fillStyle = '#f3efe6'; g.fillText(m, W / 2 - w / 2, 242); }
  }
  function loop(now) { const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now; step(dt); draw(); raf = requestAnimationFrame(loop); }
  function open(o = {}) {
    if (!root) build();
    lang = TX[o.lang] ? o.lang : 'es'; onClose = o.onClose || null;
    st = 'intro'; run = 0; total = 0; score = 0; wx = 0; frames = []; speared = []; lance = 300; msg = ''; msgT = 0;
    root.hidden = false; el['.go'].hidden = false; texts();
    lastT = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    el['.go'].focus();
  }
  function close() { if (!root || root.hidden) return; cancelAnimationFrame(raf); keys.clear(); root.hidden = true; if (onClose) onClose(); }
  function setLang(l) { if (TX[l]) { lang = l; if (root && !root.hidden) texts(); } }
  window.Sortija = { open, close, setLang, get isOpen() { return !!root && !root.hidden; }, _t: { state: () => ({ st, run, total, score, lance: Math.round(lance), frames: frames.map(f => [f.done, f.got]) }), aim: v => (lance = v), ring: () => frames.filter(f => !f.done).map(ring)[0] } };
})();
