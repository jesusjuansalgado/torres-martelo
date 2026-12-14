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

  let root, cv, cx, el = {}, lang = 'es', onClose = null, raf = 0, lastT = 0, scenery = null, fx = [], lastStep = 0;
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
  // the scenery, drawn once in two layers that scroll at different speeds (both tile seamlessly every WW px):
  // far: sky, clouds, mountains and the castle on its hill; mid: hills with trees and the fiesta's tents
  const WW = 1920;
  function makeScenery() {
    const mk = () => { const c = document.createElement('canvas'); c.width = WW; c.height = H; return [c, c.getContext('2d')]; };
    let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const wrap = (g, x, f) => { for (const o of [-WW, 0, WW]) f(x + o); };
    // ---- far ----
    const [far, g] = mk();
    const sky = g.createLinearGradient(0, 0, 0, GY); sky.addColorStop(0, '#4f8fc4'); sky.addColorStop(0.55, '#9cc5df'); sky.addColorStop(1, '#f1e6cf');
    g.fillStyle = sky; g.fillRect(0, 0, WW, H);
    const sun = g.createRadialGradient(300, 90, 10, 300, 90, 260); sun.addColorStop(0, 'rgba(255,248,220,.9)'); sun.addColorStop(1, 'rgba(255,248,220,0)'); g.fillStyle = sun; g.fillRect(0, 0, 700, 400);
    for (let i = 0; i < 9; i++) {                                    // soft clouds
      const x = rnd() * WW, y = 40 + rnd() * 110, s0 = 0.6 + rnd() * 0.8;
      wrap(g, x, X => { for (let k = 0; k < 7; k++) { g.fillStyle = `rgba(255,255,255,${0.35 + 0.1 * (k % 3)})`; g.beginPath(); g.ellipse(X + (k - 3) * 26 * s0, y - Math.sin(k / 6 * Math.PI) * 18 * s0, 34 * s0, 20 * s0, 0, 0, 7); g.fill(); } });
    }
    const ridge = (col, base, amp, f1, f2) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= WW; x += 8) g.lineTo(x, base - amp * (0.6 * Math.sin(x / WW * Math.PI * 2 * f1) + 0.4 * Math.sin(x / WW * Math.PI * 2 * f2 + 1.3))); g.lineTo(WW, H); g.fill(); };
    ridge('#9db3c8', GY - 170, 40, 3, 7); ridge('#8aa59a', GY - 120, 30, 4, 9);
    // the castle on its rise, lit from the left
    const X0 = 1150, B = GY - 140;
    g.fillStyle = '#7f9b63'; g.beginPath(); g.ellipse(X0 + 170, B + 40, 330, 70, 0, Math.PI, 0); g.fill();
    const stone = (x, y, w, h, lit) => { const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, lit ? '#d9d3c6' : '#c2bcae'); gr.addColorStop(1, lit ? '#b8b1a3' : '#a29b8d'); g.fillStyle = gr; g.fillRect(x, y, w, h);
      g.fillStyle = 'rgba(80,70,55,.12)'; for (let yy = y + 6; yy < y + h; yy += 7) g.fillRect(x, yy, w, 1); };
    const merlons = (x, y, w, pointed) => { for (let mx = x; mx < x + w - 6; mx += 14) { g.fillStyle = '#c9c3b5'; if (pointed) { g.beginPath(); g.moveTo(mx, y); g.lineTo(mx + 8, y); g.lineTo(mx + 8, y - 6); g.lineTo(mx + 4, y - 11); g.lineTo(mx, y - 6); g.fill(); } else g.fillRect(mx, y - 7, 8, 7); } };
    stone(X0, B - 46, 340, 56, false); merlons(X0, B - 46, 340, true);                                     // curtain
    stone(X0 + 30, B - 150, 70, 160, true); merlons(X0 + 26, B - 150, 78, true);                           // the keep
    g.fillStyle = '#9a9384'; for (let k = 0; k < 6; k++) g.fillRect(X0 + 27 + k * 13, B - 146, 6, 8);      // corbels
    stone(X0 + 230, B - 96, 64, 106, false);                                                              // the east tower, roofed
    g.fillStyle = '#b05a3c'; g.beginPath(); g.moveTo(X0 + 222, B - 96); g.lineTo(X0 + 262, B - 128); g.lineTo(X0 + 302, B - 96); g.fill();
    g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.moveTo(X0 + 262, B - 128); g.lineTo(X0 + 302, B - 96); g.lineTo(X0 + 262, B - 96); g.fill();
    g.fillStyle = '#3b3a36'; g.fillRect(X0 + 62, B - 110, 5, 16); g.fillRect(X0 + 255, B - 70, 5, 12); g.fillRect(X0 + 140, B - 22, 18, 30);
    g.strokeStyle = '#4a3a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(X0 + 65, B - 161); g.lineTo(X0 + 65, B - 196); g.stroke();
    g.fillStyle = '#c0392b'; g.beginPath(); g.moveTo(X0 + 65, B - 196); g.lineTo(X0 + 92, B - 189); g.lineTo(X0 + 65, B - 182); g.fill();
    // ---- mid ----
    const [mid, m] = mk();
    m.fillStyle = '#6f9a4c'; m.beginPath(); m.moveTo(0, H); for (let x = 0; x <= WW; x += 8) m.lineTo(x, GY - 62 - 18 * Math.sin(x / WW * Math.PI * 6) - 8 * Math.sin(x / WW * Math.PI * 14)); m.lineTo(WW, H); m.fill();
    const tree = (x, y, r) => wrap(m, x, X => {
      m.fillStyle = '#5a4128'; m.fillRect(X - 3, y - 4, 6, 22);
      for (const [dx, dy, rr, c] of [[0, 0, 1, '#3f6b2c'], [-0.45, 0.15, 0.7, '#3a6328'], [0.45, 0.2, 0.7, '#3a6328'], [-0.2, -0.25, 0.65, '#5a8a3a'], [0.15, -0.35, 0.45, '#76a64c']]) { m.fillStyle = c; m.beginPath(); m.arc(X + dx * r, y - r * 0.6 + dy * r, rr * r, 0, 7); m.fill(); } });
    for (let i = 0; i < 22; i++) tree(rnd() * WW, GY - 60 + rnd() * 14, 16 + rnd() * 16);
    const tent = (x, c1, c2) => wrap(m, x, X => {                     // a striped pavilion with a pennant
      const y = GY - 46, w = 70, h = 46;
      for (let k = 0; k < 6; k++) { m.fillStyle = k % 2 ? c1 : c2; m.beginPath(); m.moveTo(X, y - h - 26); m.lineTo(X - w / 2 + k * w / 6, y - h); m.lineTo(X - w / 2 + (k + 1) * w / 6, y - h); m.fill(); m.fillRect(X - w / 2 + k * w / 6, y - h, w / 6 + 0.5, h); }
      m.fillStyle = 'rgba(0,0,0,.25)'; m.fillRect(X - 8, y - 30, 16, 30);
      for (let k = 0; k < 7; k++) { m.fillStyle = k % 2 ? c2 : c1; m.beginPath(); m.moveTo(X - w / 2 + k * w / 7, y - h); m.lineTo(X - w / 2 + (k + 1) * w / 7, y - h); m.lineTo(X - w / 2 + (k + 0.5) * w / 7, y - h + 8); m.fill(); }
      m.strokeStyle = '#4a3a2a'; m.lineWidth = 2; m.beginPath(); m.moveTo(X, y - h - 26); m.lineTo(X, y - h - 42); m.stroke();
      m.fillStyle = c1; m.beginPath(); m.moveTo(X, y - h - 42); m.lineTo(X + 18, y - h - 37); m.lineTo(X, y - h - 32); m.fill(); });
    [[200, '#c0392b', '#f3efe6'], [640, '#2e6fb5', '#e7c66a'], [1080, '#1f7a4a', '#f3efe6'], [1500, '#7b3fa0', '#e7c66a']].forEach(([x, a1, a2]) => tent(x, a1, a2));
    return { far, mid };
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
    frames = []; fx = [];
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
    for (const q of fx) { q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; if (q.dust) q.r += 14 * dt; }
    fx = fx.filter(q => q.life > 0);
    if (st !== 'ride') return;
    const mv = (keys.has('ArrowDown') || keys.has('s') || hold.d ? 1 : 0) - (keys.has('ArrowUp') || keys.has('w') || hold.u ? 1 : 0);
    lv = mv ? lv + mv * 1100 * dt : lv * Math.exp(-dt * 12); lv = Math.max(-260, Math.min(260, lv)); lance = clampL(lance + lv * dt);
    if (lance === 170 || lance === 360) lv = 0;
    wx += speed * dt; gal += dt * speed / 26;
    if (Math.floor(gal / Math.PI) !== lastStep) { lastStep = Math.floor(gal / Math.PI); for (let k = 0; k < 5; k++) fx.push({ x: HX - 30 + Math.random() * 70, y: GY + 18, vx: -speed * (0.4 + Math.random() * 0.4), vy: -20 - Math.random() * 40, life: 0.8, c: 'rgba(200,175,130,.55)', r: 5 + Math.random() * 7, g: -10, dust: true }); }
    const tx = HX + REACH, R = RUNS[run];
    for (const f of frames) {
      if (f.done) continue;
      const [rx, ry] = ring(f);
      if (rx <= tx) {                                              // the tip reaches the ring's line
        f.done = true; const d = Math.abs(tipY() - ry);
        if (d < R.r - 3) { f.got = true; inRun++; total++; const p = 100 + Math.round((R.r - 3 - d) * 12); score += p; msg = d < 3 ? TX[lang].perfect : TX[lang].got; speared.push(1); }
        if (f.got) for (let k = 0; k < 22; k++) { const an = Math.random() * 6.3, v = 60 + Math.random() * 160; fx.push({ x: rx, y: ry, vx: Math.cos(an) * v - speed * 0.3, vy: Math.sin(an) * v, life: 0.9, c: k % 3 ? '#ffd75e' : '#fff6d0', r: 2 + Math.random() * 2, g: 120 }); }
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
  // the horse in profile, galloping: each leg an upper and a lower segment swinging on its own phase
  function drawHorse(g, x, y) {
    const p = gal, up = Math.max(0, Math.sin(p)) * 7;
    g.save(); g.translate(x, y - up);
    const leg = (lx, ly, ph, front) => {
      const a1 = (front ? 0.55 : 0.45) * Math.sin(ph), a2 = front ? Math.max(0, -Math.sin(ph + 0.6)) * 1.5 : -Math.max(0, Math.sin(ph + 0.4)) * 1.2;
      const kx = lx + Math.sin(a1) * 26, ky = ly + Math.cos(a1) * 26, fx2 = kx + Math.sin(a1 + a2) * 28, fy2 = ky + Math.cos(a1 + a2) * 28;
      g.strokeStyle = '#5b3518'; g.lineWidth = front ? 9 : 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(lx, ly); g.lineTo(kx, ky); g.stroke();
      g.lineWidth = 6; g.beginPath(); g.moveTo(kx, ky); g.lineTo(fx2, fy2); g.stroke();
      g.fillStyle = '#2a1a0e'; g.beginPath(); g.ellipse(fx2 + 2, fy2 + 2, 5, 4, a1 + a2, 0, 7); g.fill();
    };
    // far legs, darker, behind the body
    g.globalAlpha = 0.75; leg(-36, 6, p + 1.1, false); leg(38, 4, p + 2.6, true); g.globalAlpha = 1;
    // tail
    g.strokeStyle = '#24150a'; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-58, -14); g.quadraticCurveTo(-86, -10 + Math.sin(p) * 8, -96, 14 + Math.sin(p * 0.5) * 6); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.moveTo(-60, -10); g.quadraticCurveTo(-82, 0 + Math.sin(p + 1) * 8, -88, 22); g.stroke();
    // body: barrel, chest and rump in one shape, shaded from the back down
    const bg = g.createLinearGradient(0, -36, 0, 26); bg.addColorStop(0, '#9a6232'); bg.addColorStop(0.6, '#7a4a24'); bg.addColorStop(1, '#5b3518');
    g.fillStyle = bg; g.beginPath();
    g.moveTo(-60, -8); g.bezierCurveTo(-62, -34, -30, -34, 0, -28); g.bezierCurveTo(26, -26, 44, -32, 54, -22);
    g.bezierCurveTo(66, -8, 62, 16, 44, 20); g.bezierCurveTo(16, 26, -20, 26, -44, 18); g.bezierCurveTo(-60, 14, -64, 4, -60, -8); g.fill();
    // neck and head
    g.beginPath(); g.moveTo(40, -24); g.bezierCurveTo(54, -50, 66, -66, 80, -72); g.lineTo(92, -60); g.bezierCurveTo(78, -48, 70, -26, 62, -6); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(80, -74); g.bezierCurveTo(96, -78, 112, -62, 116, -52); g.bezierCurveTo(118, -44, 108, -42, 100, -46); g.bezierCurveTo(94, -50, 88, -54, 84, -56); g.closePath(); g.fill();
    g.fillStyle = '#4a2a12'; g.beginPath(); g.moveTo(82, -76); g.lineTo(84, -90); g.lineTo(90, -76); g.fill();                     // ear
    g.fillStyle = '#111'; g.beginPath(); g.arc(94, -64, 2.4, 0, 7); g.fill(); g.fillStyle = '#2a1a0e'; g.beginPath(); g.arc(114, -50, 1.8, 0, 7); g.fill();
    // mane, flowing back
    g.strokeStyle = '#24150a'; g.lineWidth = 3;
    for (let k = 0; k < 7; k++) { const t0 = k / 6, bx = 44 + 36 * t0, by = -26 - 46 * t0; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx - 12, by - 4 + Math.sin(p + k) * 3, bx - 18, by + 6 + Math.sin(p + k) * 4); g.stroke(); }
    // bridle and reins
    g.strokeStyle = '#8a2418'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(86, -72); g.lineTo(104, -48); g.moveTo(92, -58); g.lineTo(112, -54); g.stroke();
    g.beginPath(); g.moveTo(104, -50); g.quadraticCurveTo(60, -40, 18, -58); g.stroke();
    // the caparison: quartered red and gold, scalloped edge, swaying with the gallop
    const sw = Math.sin(p) * 2;
    g.save(); g.beginPath(); g.moveTo(-52, -26); g.lineTo(40, -28); g.lineTo(46, 14 + sw);
    for (let k = 0; k <= 8; k++) g.quadraticCurveTo(46 - (k + 0.5) * 12.5, 24 + sw, 46 - (k + 1) * 12.5, 14 + sw);
    g.closePath(); g.clip();
    g.fillStyle = '#9b2a1c'; g.fillRect(-60, -40, 110, 70); g.fillStyle = '#d9a93a'; g.fillRect(-6, -40, 56, 32); g.fillRect(-60, -8, 54, 40);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-60, 6, 110, 30); g.restore();
    g.strokeStyle = '#e7c66a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-52, -26); g.lineTo(40, -28); g.stroke();
    // near legs, in front
    leg(-30, 8, p, false); leg(44, 6, p + 1.5, true);
    g.restore();
  }
  function drawRider(g, x, y) {
    const up = Math.max(0, Math.sin(gal)) * 7, Y = y - up;
    // saddle on the horse's back (Y is the seat), thigh forward over the caparison, shin down to the stirrup
    g.fillStyle = '#5a3b20'; g.beginPath(); g.moveTo(x - 24, Y - 8); g.quadraticCurveTo(x - 2, Y + 2, x + 18, Y - 8); g.lineTo(x + 16, Y + 4); g.lineTo(x - 22, Y + 4); g.closePath(); g.fill();
    g.strokeStyle = '#3b3a36'; g.lineWidth = 8; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(x - 4, Y - 4); g.lineTo(x + 12, Y + 12); g.lineTo(x + 6, Y + 30); g.stroke();
    g.strokeStyle = '#8a8f92'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 2, Y + 2); g.lineTo(x + 6, Y + 32); g.stroke();   // stirrup leather
    g.fillStyle = '#222'; g.beginPath(); g.ellipse(x + 9, Y + 33, 7, 4, 0, 0, 7); g.fill();
    // surcoat: blue with a gold cross, leaning forward
    g.save(); g.translate(x - 4, Y - 4); g.rotate(0.18);
    const sg = g.createLinearGradient(-14, 0, 14, 0); sg.addColorStop(0, '#2a5e9c'); sg.addColorStop(1, '#1d4677'); g.fillStyle = sg;
    g.beginPath(); g.moveTo(-14, 0); g.lineTo(14, 0); g.lineTo(11, -44); g.lineTo(-11, -44); g.closePath(); g.fill();
    g.fillStyle = '#e7c66a'; g.fillRect(-2.5, -38, 5, 28); g.fillRect(-9, -30, 18, 5);
    g.fillStyle = '#b9bec1'; g.beginPath(); g.arc(0, -46, 7, 0, 7); g.fill();                                       // mail at the neck
    // head and helmet with a red plume
    g.fillStyle = '#e2b48c'; g.beginPath(); g.arc(1, -56, 8, 0, 7); g.fill();
    const hg = g.createLinearGradient(-10, -70, 10, -56); hg.addColorStop(0, '#e8ecee'); hg.addColorStop(1, '#7d8589'); g.fillStyle = hg;
    g.beginPath(); g.arc(0, -59, 10, Math.PI, 0); g.fill(); g.fillRect(-13, -60, 26, 3);
    g.strokeStyle = '#c0392b'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -68); g.quadraticCurveTo(-14, -78 + Math.sin(gal) * 3, -26, -70 + Math.sin(gal * 1.3) * 3); g.stroke();
    g.restore();
    g.strokeStyle = '#1d4677'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 4, Y - 40); g.lineTo(x + 8, Y - 22); g.lineTo(x + 18, Y - 26); g.stroke();
    g.fillStyle = '#b9bec1'; g.beginPath(); g.arc(x + 19, Y - 26, 4.5, 0, 7); g.fill();   // gauntlet
  }
  function drawLance(g, hand, tip) {
    const dx = tip[0] - hand[0], dy = tip[1] - hand[1], L = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    g.save(); g.translate(hand[0], hand[1]); g.rotate(a);
    g.fillStyle = '#efe6d2'; g.fillRect(-46, -3.5, L + 40, 7);
    g.fillStyle = '#b5302a'; for (let s0 = -40; s0 < L - 20; s0 += 18) { g.beginPath(); g.moveTo(s0, -3.5); g.lineTo(s0 + 9, -3.5); g.lineTo(s0 + 3, 3.5); g.lineTo(s0 - 6, 3.5); g.fill(); }   // painted spiral
    const vg = g.createLinearGradient(0, -12, 0, 12); vg.addColorStop(0, '#e8ecee'); vg.addColorStop(1, '#6d7275'); g.fillStyle = vg;   // the hand guard
    g.beginPath(); g.moveTo(6, -12); g.lineTo(26, -4); g.lineTo(26, 4); g.lineTo(6, 12); g.closePath(); g.fill();
    g.fillStyle = '#9aa0a3'; g.beginPath(); g.moveTo(L + 12, 0); g.lineTo(L - 8, -5); g.lineTo(L - 8, 5); g.fill();                           // steel tip
    g.restore();
  }
  function drawFrame(g, f, R) {
    const fx0 = f.x - wx; if (fx0 < -300 || fx0 > W + 300) return;
    const post = x => { g.fillStyle = '#efe6d2'; g.fillRect(x, 92, 10, GY - 82); g.fillStyle = '#b5302a'; for (let y = 96; y < GY + 4; y += 22) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10, y + 8); g.lineTo(x + 10, y + 16); g.lineTo(x, y + 8); g.fill(); } };
    post(fx0 - 100); post(fx0 + 90);
    const bar = g.createLinearGradient(0, 84, 0, 98); bar.addColorStop(0, '#9a6a3a'); bar.addColorStop(1, '#5a3b20'); g.fillStyle = bar; g.fillRect(fx0 - 110, 84, 220, 14);
    for (let k = 0; k < 11; k++) { g.fillStyle = ['#c0392b', '#e7c66a', '#2e6fb5'][k % 3]; g.beginPath(); g.moveTo(fx0 - 104 + k * 19, 98); g.lineTo(fx0 - 85 + k * 19, 98); g.lineTo(fx0 - 94.5 + k * 19, 112 + Math.sin(time * 4 + k) * 2); g.fill(); }   // bunting
    for (const px of [fx0 - 95, fx0 + 95]) { g.strokeStyle = '#4a3a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, 84); g.lineTo(px, 56); g.stroke();
      g.fillStyle = '#c0392b'; g.beginPath(); g.moveTo(px, 56); g.quadraticCurveTo(px + 14, 58 + Math.sin(time * 6 + px) * 4, px + 28, 60); g.lineTo(px, 68); g.fill(); }
    if (!f.got) {
      const [rx, ry] = ring(f);
      g.strokeStyle = '#3b2a17'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(fx0, 98); g.lineTo(rx, ry - R.r); g.stroke();
      // ribbons hanging from the ring
      ['#c0392b', '#2e6fb5', '#1f9d55'].forEach((c, k) => { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.moveTo(rx - 4 + k * 4, ry + R.r); g.quadraticCurveTo(rx - 10 + k * 6 + Math.sin(time * 5 + k) * 4, ry + R.r + 16, rx - 6 + k * 5 + Math.sin(time * 4 + k) * 6, ry + R.r + 30); g.stroke(); });
      const rg = g.createLinearGradient(rx - R.r, ry - R.r, rx + R.r, ry + R.r); rg.addColorStop(0, '#fff1a8'); rg.addColorStop(0.5, '#e0a82e'); rg.addColorStop(1, '#8a5f14');
      g.strokeStyle = rg; g.lineWidth = 4.5; g.beginPath(); g.arc(rx, ry, R.r, 0, 7); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.5; g.beginPath(); g.arc(rx, ry, R.r, 3.7, 4.6); g.stroke();
    } else { g.strokeStyle = '#3b2a17'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(fx0, 98); g.lineTo(fx0 + Math.sin(time * 3 + f.ph) * 6, 98 + f.L * 0.7); g.stroke(); }
  }
  // spectators behind the barrier: a row of people, scrolled with the near ground
  function drawCrowd(g, off) {
    const cols = ['#c0392b', '#2e6fb5', '#e7c66a', '#1f7a4a', '#7b3fa0', '#d9822b', '#f3efe6'];
    for (let i = Math.floor(off / 22) - 1; i < Math.floor(off / 22) + W / 22 + 2; i++) {
      const h1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, x = i * 22 - off, by = GY - 34 + h1 * 6, hop = Math.max(0, Math.sin(time * 6 + i)) * (h1 > 0.7 ? 4 : 0);
      g.fillStyle = cols[i % 7 < 0 ? -(i % 7) : i % 7]; g.fillRect(x - 7, by - 18 - hop, 14, 20);
      g.fillStyle = ['#e2b48c', '#c68e64', '#f0cfa8'][Math.floor(h1 * 3)]; g.beginPath(); g.arc(x, by - 24 - hop, 6, 0, 7); g.fill();
      if (h1 > 0.85) { g.strokeStyle = '#4a3a2a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 6, by - 14 - hop); g.lineTo(x + 10, by - 44 - hop); g.stroke(); g.fillStyle = cols[(i + 3) % 7 < 0 ? 0 : (i + 3) % 7]; g.beginPath(); g.moveTo(x + 10, by - 44 - hop); g.lineTo(x + 26, by - 40 - hop); g.lineTo(x + 10, by - 36 - hop); g.fill(); }
    }
  }
  function draw() {
    const g = cx, t = TX[lang], R = RUNS[Math.min(run, RUNS.length - 1)];
    const lay = (img, k) => { const o = -((wx * k) % WW); g.drawImage(img, o, 0); g.drawImage(img, o + WW, 0); };
    lay(scenery.far, 0.05); lay(scenery.mid, 0.3);
    // the lists: grass, the crowd behind a barrier, the sandy track, foreground grass
    g.fillStyle = '#6a9446'; g.fillRect(0, GY - 40, W, H);
    drawCrowd(g, wx * 0.7);
    g.fillStyle = '#7a5130'; g.fillRect(0, GY - 14, W, 6); for (let x = -((wx * 0.7) % 70); x < W; x += 70) g.fillRect(x, GY - 26, 6, 22);
    const tr = g.createLinearGradient(0, GY - 6, 0, GY + 50); tr.addColorStop(0, '#d8c39a'); tr.addColorStop(1, '#b89c6c'); g.fillStyle = tr; g.fillRect(0, GY - 6, W, 56);
    g.fillStyle = 'rgba(110,85,50,.35)'; for (let x = -(wx % 46); x < W; x += 46) { g.beginPath(); g.ellipse(x, GY + 22 + (Math.floor((x + wx) / 46) % 2) * 8, 5, 2.5, 0, 0, 7); g.fill(); }   // hoof prints
    g.fillStyle = '#5f8a3e'; g.fillRect(0, GY + 50, W, H);
    g.strokeStyle = '#4f7a32'; g.lineWidth = 2; for (let x = -((wx * 1.3) % 34); x < W; x += 34) { g.beginPath(); g.moveTo(x, H); g.lineTo(x + 4, H - 16); g.moveTo(x + 8, H); g.lineTo(x + 6, H - 12); g.stroke(); }
    // frames, then the horse's shadow, dust, horse, rider and lance
    for (const f of frames) drawFrame(g, f, R);
    const hy = GY - 38;
    g.fillStyle = 'rgba(40,30,15,.25)'; g.beginPath(); g.ellipse(HX + 10, GY + 22, 80, 9, 0, 0, 7); g.fill();
    for (const q of fx) if (q.dust) { g.globalAlpha = Math.max(0, q.life); g.fillStyle = q.c; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    drawHorse(g, HX, hy);
    const up = Math.max(0, Math.sin(gal)) * 7, hand = [HX + 14, hy - 56 - up], tip = [HX + REACH, tipY()];
    drawLance(g, hand, tip);
    drawRider(g, HX - 4, hy - 30);
    speared.forEach((_, i) => { const k = (REACH - 40 - i * 14) / REACH, ax = hand[0] + (tip[0] - hand[0]) * k, ay = hand[1] + (tip[1] - hand[1]) * k; g.strokeStyle = '#e0a82e'; g.lineWidth = 3; g.beginPath(); g.ellipse(ax, ay, 4, 9, 0, 0, 7); g.stroke(); });
    for (const q of fx) if (!q.dust) { g.globalAlpha = Math.max(0, q.life); g.fillStyle = q.c; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    if (st === 'ride') { g.strokeStyle = 'rgba(255,255,255,.4)'; g.setLineDash([6, 8]); g.lineWidth = 2; g.beginPath(); g.moveTo(tip[0] + 14, tip[1]); g.lineTo(W, tip[1]); g.stroke(); g.setLineDash([]); }
    // the panel: a parchment strip
    const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    g.fillStyle = 'rgba(239,232,218,.92)'; rr(12, 12, 440, 36, 10); g.fill(); g.strokeStyle = '#8a6a3a'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#3b2a17'; g.font = '700 19px "Alegreya Sans",sans-serif';
    g.fillText(t.run(Math.min(run + 1, RUNS.length), RUNS.length) + '   ' + t.rings(total) + '   ' + t.score(score), 26, 37);
    let m = msgT > 0 ? msg : ''; if (st === 'intro') m = t.title;
    if (m) { g.font = '700 26px "Alegreya SC","Alegreya Sans",serif'; const w = g.measureText(m).width;
      g.fillStyle = 'rgba(139,36,24,.92)'; rr(W / 2 - w / 2 - 26, 200, w + 52, 50, 12); g.fill(); g.strokeStyle = '#e7c66a'; g.lineWidth = 3; g.stroke();
      g.fillStyle = '#fff6e0'; g.fillText(m, W / 2 - w / 2, 234); }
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
