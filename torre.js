// "Defend the tower": an original wave game for the model, written from scratch. You are on the wall walk behind the
// merlons, seen from outside; attackers set ladders in the crenels and climb, and you knock them off with apples. Some
// carry a shield over their heads; from the second wave, slingers on the ground throw stones at you (a merlon covers
// you). Five waves. Opened from a door in Explore: Torre.open({ lang, onClose }).
(function () {
  'use strict';
  const W = 960, H = 540, WALK = 104, GROUND = 500, TOPY = 118;     // canvas, the defender's feet, the ground, where a climber gets in
  const MER = [], CREN = [];                                       // merlons [x0, x1] and the crenels' centres
  for (let k = 0; k < 9; k++) { const x = 40 + k * 100; MER.push([x, x + 52]); if (k < 8) CREN.push(x + 76); }
  MER.push([940, 990]);
  const WAVES = [
    { n: 8, shield: 0, sling: 0, speed: 34, gap: 2.2 },
    { n: 11, shield: 0.15, sling: 1, speed: 38, gap: 1.9 },
    { n: 14, shield: 0.25, sling: 2, speed: 42, gap: 1.7 },
    { n: 17, shield: 0.32, sling: 2, speed: 46, gap: 1.5 },
    { n: 21, shield: 0.4, sling: 3, speed: 50, gap: 1.3 }
  ];
  const TX = {
    es: { title: 'Defiende la torre', sub: 'Manzanas desde el adarve',
      intro: 'Un juego imaginado: los asaltantes apoyan escalas en las almenas y suben. Tú estás tras el parapeto con un cesto de manzanas: tíralas para hacerlos caer de las escalas (solo los tiran al suelo, sin más daño). Los que llevan escudo necesitan dos manzanas. Desde la segunda oleada, unos honderos te lanzan piedras: escóndete tras un merlón.',
      keys: '← → o A D para moverte · Espacio para tirar · en el móvil, los botones o toca donde quieras tirar',
      start: 'Empezar', wave: n => `Oleada ${n}/5`, score: n => `Puntos: ${n}`, lives: 'Torre',
      waveIn: n => `Oleada ${n}`, hurt: '¡Te ha dado una piedra!', inside: '¡Uno ha llegado arriba!',
      win: '¡Has defendido la torre! Los asaltantes se retiran.', lose: 'Han tomado la torre.', again: 'Jugar otra vez', close: 'Cerrar', left: 'Izquierda', right: 'Derecha', throw: 'Tirar' },
    gl: { title: 'Defende a torre', sub: 'Mazás dende o adarve',
      intro: 'Un xogo imaxinado: os asaltantes apoian escadas nas ameas e soben. Ti estás tras o parapeto cun cesto de mazás: tíraas para facelos caer das escadas (só os tiran ao chan, sen máis dano). Os que levan escudo precisan dúas mazás. Dende a segunda vaga, uns fondeiros lánzanche pedras: agóchate tras un merlón.',
      keys: '← → ou A D para moverte · Espazo para tirar · no móbil, os botóns ou toca onde queiras tirar',
      start: 'Comezar', wave: n => `Vaga ${n}/5`, score: n => `Puntos: ${n}`, lives: 'Torre',
      waveIn: n => `Vaga ${n}`, hurt: 'Deuche unha pedra!', inside: 'Un chegou arriba!',
      win: 'Defendiches a torre! Os asaltantes retíranse.', lose: 'Tomaron a torre.', again: 'Xogar outra vez', close: 'Pechar', left: 'Esquerda', right: 'Dereita', throw: 'Tirar' },
    en: { title: 'Defend the tower', sub: 'Apples from the wall walk',
      intro: 'An imagined game: the attackers set ladders against the battlements and climb. You are behind the parapet with a basket of apples: throw them to knock the climbers off their ladders (they just drop to the ground, no worse). Those with a shield take two apples. From the second wave, slingers throw stones at you: hide behind a merlon.',
      keys: '← → or A D to move · Space to throw · on a phone, the buttons, or tap where you want to throw',
      start: 'Start', wave: n => `Wave ${n}/5`, score: n => `Score: ${n}`, lives: 'Tower',
      waveIn: n => `Wave ${n}`, hurt: 'A stone hit you!', inside: 'One got to the top!',
      win: 'You held the tower! The attackers fall back.', lose: 'They have taken the tower.', again: 'Play again', close: 'Close', left: 'Left', right: 'Right', throw: 'Throw' }
  };
  const css = `
.trr{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:#0b1214cc;padding:10px;font:16px/1.45 "Alegreya Sans",system-ui,sans-serif}
.trr[hidden],.trr [hidden]{display:none!important}
.trr .card{width:min(97vw,940px);max-height:97vh;overflow:auto;background:#efe8da;color:#1d1f20;border-radius:14px;padding:12px 16px;box-shadow:0 10px 40px #0008}
.trr h2{font-family:"Alegreya SC",Georgia,serif;font-size:28px;margin:0;line-height:1.05}
.trr .sub{margin:0 0 4px;color:#6b4a2e;font-weight:500}
.trr .intro{margin:0 0 6px;font-size:14px;line-height:1.35}
.trr canvas{display:block;width:min(100%,calc((97vh - 250px) * 16 / 9));min-width:min(100%,420px);height:auto;margin:0 auto;aspect-ratio:16/9;border-radius:8px;touch-action:none;user-select:none}
.trr .keys{text-align:center;font-size:13px;color:#555;margin:4px 0 0}
.trr .row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:6px 0 0}
.trr button{font:inherit;font-weight:500;min-height:42px;padding:0 16px;border-radius:999px;border:1.5px solid #2c3a3c;background:#fff8;color:#1d1f20;cursor:pointer;touch-action:manipulation}
.trr button.pri{background:#b5573a;border-color:#b5573a;color:#fff}
.trr button.pad{min-width:64px;font-size:20px}
.trr button:focus-visible{outline:3px solid #1f9d55;outline-offset:2px}`;

  let root, cv, cx, el = {}, lang = 'es', onClose = null, raf = 0, lastT = 0, wallImg = null;
  let st = 'intro', wave = 0, toSpawn = 0, spawnT = 0, lives = 5, score = 0, px = W / 2, face = 0, faceT = 0, walkPh = 0, throwT = 0, target = null, queued = false, cool = 0, hurtT = 0, banner = '', bannerT = 0, shake = 0;
  let climbers = [], apples = [], stones = [], slingers = [], bits = [];
  const keys = new Set(), hold = { l: false, r: false, t: false };

  function build() {
    const s0 = document.createElement('style'); s0.textContent = css; document.head.appendChild(s0);
    root = document.createElement('div'); root.className = 'trr'; root.hidden = true;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'trrT');
    root.innerHTML = `<div class="card"><h2 id="trrT"></h2><p class="sub"></p><p class="intro"></p>
      <canvas width="${W}" height="${H}" role="img"></canvas>
      <div class="row"><button class="pad bl">◀</button><button class="pad bt">🍎</button><button class="pad br">▶</button></div>
      <p class="keys"></p>
      <div class="row"><button class="pri go"></button><button class="close"></button></div></div>`;
    document.body.appendChild(root);
    cv = root.querySelector('canvas'); cx = cv.getContext('2d');
    ['h2', '.sub', '.intro', '.keys', '.go', '.close', '.bl', '.br', '.bt'].forEach(q => (el[q] = root.querySelector(q)));
    el['.go'].addEventListener('click', start);
    el['.close'].addEventListener('click', close);
    root.addEventListener('click', e => { if (e.target === root) close(); });
    const pad = (b, k) => {
      b.addEventListener('pointerdown', e => { e.preventDefault(); hold[k] = true; target = null; if (k === 't') throwApple(); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, () => (hold[k] = false)));
    };
    pad(el['.bl'], 'l'); pad(el['.br'], 'r'); pad(el['.bt'], 't');
    // tap or click on the scene: walk there and throw
    cv.addEventListener('pointerdown', e => {
      if (st !== 'play') return; const r = cv.getBoundingClientRect();
      target = (e.clientX - r.left) / r.width * W; queued = true;
    });
    if (window.Mando) Mando.attach(root, { stick: { mode: 'x', onAxis: ax => { hold.l = ax < -0.2; hold.r = ax > 0.2; if (ax) target = null; } }, action: { icon: '🍎', onDown: () => { hold.t = true; if (st === 'play') throwApple(); }, onUp: () => (hold.t = false) } });   // touch screens: full screen, thumb-stick and action button
    addEventListener('keydown', e => {
      if (root.hidden) return; e.stopPropagation();
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (k === 'Escape') { e.preventDefault(); close(); return; }
      if (['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(k)) { keys.add(k); target = null; e.preventDefault(); }
      if (k === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); if (st === 'play') throwApple(); else if (!e.repeat) start(); }
    }, true);
    addEventListener('keyup', e => { if (root.hidden) return; e.stopPropagation(); keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key); }, true);
    wallImg = makeWall();
  }
  // the tower's face, drawn once: granite courses, lichen, the battlements' top
  function makeWall() {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, 120); sky.addColorStop(0, '#7fb2cf'); sky.addColorStop(1, '#cfe0e2'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.fillStyle = '#a49e92'; g.fillRect(0, 100, W, GROUND - 100);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let y = 100, row = 0; y < GROUND; y += 26, row++) for (let x = -(row % 2) * 30; x < W; ) {
      const w = 44 + rnd() * 34, v = 150 + rnd() * 40 | 0;
      g.fillStyle = `rgb(${v},${v - 5},${v - 15})`; g.fillRect(x + 1, y + 1, w - 2, 24);
      if (rnd() > 0.9) { g.fillStyle = 'rgba(215,215,200,.3)'; g.beginPath(); g.arc(x + rnd() * w, y + rnd() * 24, 1.5 + rnd() * 2, 0, 7); g.fill(); }
      x += w;
    }
    const foot = g.createLinearGradient(0, GROUND - 60, 0, GROUND); foot.addColorStop(0, 'rgba(90,70,50,0)'); foot.addColorStop(1, 'rgba(90,70,50,.35)'); g.fillStyle = foot; g.fillRect(0, GROUND - 60, W, 60);
    g.fillStyle = '#6f8f4a'; g.fillRect(0, GROUND, W, H - GROUND); g.fillStyle = '#5c7a3c'; for (let i = 0; i < 300; i++) g.fillRect(rnd() * W, GROUND + rnd() * 40, 2, 4);
    g.fillStyle = '#c4beb2'; g.fillRect(0, 98, W, 8);   // the coping under the battlements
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
    st = 'play'; wave = 0; lives = 5; score = 0; px = W / 2; climbers = []; apples = []; stones = []; slingers = []; bits = []; hurtT = 0; shake = 0;
    nextWave(); el['.go'].hidden = true; cv.focus && cv.focus();
  }
  function nextWave() {
    const w = WAVES[wave]; toSpawn = w.n; spawnT = 1.5; banner = TX[lang].waveIn(wave + 1); bannerT = 2;
    slingers = []; for (let i = 0; i < w.sling; i++) slingers.push({ x: 120 + Math.random() * 720, t: 2 + Math.random() * 3, wind: 0, dir: Math.random() < 0.5 ? -1 : 1 });
  }
  function spawn() {
    const w = WAVES[wave];
    // a crenel that is not crowded at the foot of its ladder
    const free = CREN.filter(x => !climbers.some(c => c.x === x && c.y > GROUND - 120));
    if (!free.length) return false;
    const x = free[Math.random() * free.length | 0];
    climbers.push({ x, y: GROUND - 20, hp: Math.random() < w.shield ? 2 : 1, shield: false, v: w.speed * (0.85 + Math.random() * 0.3), fall: false, vy: 0, a: 1, ph: Math.random() * 6 });
    const c = climbers[climbers.length - 1]; c.shield = c.hp === 2;
    return true;
  }
  function throwApple() {
    if (st !== 'play' || cool > 0) return;
    apples.push({ x: px + (face || 1) * 12, y: WALK - 34, vx: 0, vy: 80, r: 0 }); cool = 0.3; throwT = 0.28;
  }
  const behindMerlon = x => MER.some(([a, b]) => x > a + 4 && x < b - 4);
  function hit() { if (hurtT > 0) return; lives--; hurtT = 1.3; shake = 0.35; if (lives <= 0) end(false); }
  function end(won) { st = won ? 'won' : 'lost'; el['.go'].hidden = false; el['.go'].textContent = TX[lang].again; el['.go'].focus(); }
  function step(dt) {
    bannerT -= dt; shake = Math.max(0, shake - dt); hurtT = Math.max(0, hurtT - dt); cool = Math.max(0, cool - dt);
    for (const b of bits) { b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; }
    bits = bits.filter(b => b.life > 0 && b.y < H);
    if (st !== 'play') return;
    // the defender
    let mv = (keys.has('ArrowRight') || keys.has('d') || hold.r ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') || hold.l ? 1 : 0);
    if (target !== null && !mv) { const d = target - px; if (Math.abs(d) < 6) { target = null; if (queued) { queued = false; throwApple(); } } else mv = Math.sign(d); }
    const ox = px; px = Math.max(30, Math.min(W - 30, px + mv * 330 * dt));
    if (px !== ox) { face = Math.sign(px - ox); faceT = 0.7; walkPh += dt * 14; } else if ((faceT -= dt) <= 0) face = 0;   // walking: in profile, the way he goes; standing a while: facing out
    throwT = Math.max(0, throwT - dt);
    if (hold.t) throwApple();
    // the wave
    if (toSpawn > 0 && (spawnT -= dt) <= 0) { if (spawn()) toSpawn--; spawnT = WAVES[wave].gap * (0.6 + Math.random() * 0.8); }
    for (const c of climbers) {
      if (c.fall) { c.vy += 900 * dt; c.y += c.vy * dt; c.a -= dt * 1.2; continue; }
      c.y -= c.v * dt; c.ph += dt * 8;
      if (c.y <= TOPY) { c.fall = true; c.vy = -60; c.a = 0.6; banner = TX[lang].inside; bannerT = 1.2; hit(); }
    }
    climbers = climbers.filter(c => !(c.fall && (c.y > GROUND + 10 || c.a <= 0)));
    for (const a of apples) {
      a.vy += 900 * dt; a.y += a.vy * dt; a.r += dt * 9;
      for (const c of climbers) if (!c.fall && Math.abs(a.x - c.x) < 22 && Math.abs(a.y - (c.y - 20)) < 26) {
        a.dead = true;
        for (let i = 0; i < 6; i++) bits.push({ x: a.x, y: a.y, vx: (Math.random() - 0.5) * 160, vy: -Math.random() * 160, life: 0.7, c: i % 2 ? '#d33a2c' : '#f1e3b0' });
        if (c.shield) { c.shield = false; c.hp = 1; score += 5; for (let i = 0; i < 5; i++) bits.push({ x: c.x, y: c.y - 44, vx: (Math.random() - 0.5) * 200, vy: -Math.random() * 120, life: 0.8, c: '#8a5a2b' }); }
        else { c.fall = true; c.vy = 40; score += 10 + wave * 2; }
        break;
      }
      if (a.y > GROUND) { a.dead = true; for (let i = 0; i < 5; i++) bits.push({ x: a.x, y: GROUND, vx: (Math.random() - 0.5) * 140, vy: -Math.random() * 120, life: 0.6, c: '#d33a2c' }); }
    }
    apples = apples.filter(a => !a.dead);
    // the slingers: whirl, then let fly at where you stand; a merlon stops the stone
    for (const s of slingers) {
      s.x += s.dir * 30 * dt; if (s.x < 60 || s.x > W - 60) s.dir *= -1;
      s.t -= dt; s.wind = s.t < 0.8 ? s.wind + dt * 18 : 0;
      if (s.t <= 0) { const tt = 1.15, dx = px - s.x, dy = (WALK - 34) - (GROUND - 40); stones.push({ x: s.x, y: GROUND - 40, vx: dx / tt, vy: dy / tt - 0.5 * 500 * tt }); s.t = 2.6 + Math.random() * 2.4; }
    }
    for (const s of stones) {
      s.vy += 500 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.y < 106 && s.y > 40 && behindMerlon(s.x) && s.vy < 200) { s.dead = true; for (let i = 0; i < 4; i++) bits.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 120, vy: Math.random() * 60, life: 0.5, c: '#77716a' }); continue; }
      if (Math.abs(s.x - px) < 16 && s.y > WALK - 60 && s.y < WALK) { s.dead = true; if (!behindMerlon(px)) { banner = TX[lang].hurt; bannerT = 1.2; hit(); } }
      if (s.y > H || (s.vy > 0 && s.y > GROUND)) s.dead = true;
    }
    stones = stones.filter(s => !s.dead);
    if (st === 'play' && !toSpawn && !climbers.length) { wave++; if (wave >= WAVES.length) end(true); else nextWave(); }
  }
  // ---------- drawing ----------
  function person(g, x, y, tunic, hood, climbing, ph) {   // y: feet
    const sw = climbing ? Math.sin(ph) * 4 : 0;
    g.fillStyle = tunic; g.fillRect(x - 9, y - 34, 18, 22);
    g.strokeStyle = tunic; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - 5, y - 12); g.lineTo(x - 6, y + sw); g.moveTo(x + 5, y - 12); g.lineTo(x + 6, y - sw); g.stroke();   // legs
    g.beginPath(); g.moveTo(x - 8, y - 30); g.lineTo(x - 13, y - 44 - sw); g.moveTo(x + 8, y - 30); g.lineTo(x + 13, y - 44 + sw); g.stroke();   // arms up the ladder
    g.fillStyle = '#e2b48c'; g.beginPath(); g.arc(x, y - 42, 8, 0, 7); g.fill();
    g.fillStyle = hood; g.beginPath(); g.arc(x, y - 44, 9, Math.PI, 0); g.fill();
  }
  // the defender: a quilted red gambeson, a leather belt, an iron kettle hat with a broad brim, the apple basket
  // on his hip. Walking he is seen in profile, the way he goes, his arms swinging and his step bobbing; standing
  // a while he turns to face out; throwing, his arm comes up over the parapet. headOnly: just the head (it is
  // drawn again over the merlons when he stands in a crenel)
  function defender(g, headOnly) {
    const x = px, f = face, bob = f ? Math.abs(Math.sin(walkPh)) * -2 : 0, y = WALK + bob, sw = f ? Math.sin(walkPh) : 0, thr = throwT > 0 ? throwT / 0.28 : 0;
    const hy = y - 52, skin = '#e4b48b', iron = '#5d6366';
    if (!headOnly) {
      // the basket, on the hip behind him (or on his left, facing out)
      const bx = x - (f || -1) * 17, by = y - 22;
      g.fillStyle = '#b08848'; g.beginPath(); g.moveTo(bx - 11, by - 6); g.lineTo(bx + 11, by - 6); g.lineTo(bx + 8, by + 8); g.lineTo(bx - 8, by + 8); g.closePath(); g.fill();
      g.strokeStyle = '#7a5a2a'; g.lineWidth = 1; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(bx - 10, by - 2 + k * 3.5); g.lineTo(bx + 10, by - 2 + k * 3.5); g.stroke(); }
      g.fillStyle = '#d33a2c'; for (const [ax, ay] of [[-5, -8], [1, -9], [6, -7]]) { g.beginPath(); g.arc(bx + ax, by + ay, 3.6, 0, 7); g.fill(); }
      // the body: wider at the shoulders, the gambeson's quilting, the belt
      const sh = f ? 10 : 14, wa = f ? 9 : 11;
      g.fillStyle = '#8f2a1c'; g.beginPath(); g.moveTo(x - sh, y - 42); g.lineTo(x + sh, y - 42); g.lineTo(x + wa, y - 2); g.lineTo(x - wa, y - 2); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(40,10,6,.35)'; g.lineWidth = 1;
      for (let k = 1; k < 4; k++) { const yy = y - 42 + k * 10; g.beginPath(); g.moveTo(x - sh + k * 0.8, yy); g.lineTo(x + sh - k * 0.8, yy); g.stroke(); }
      if (!f) { g.beginPath(); g.moveTo(x, y - 42); g.lineTo(x, y - 2); g.stroke(); }
      g.fillStyle = '#4a2e18'; g.fillRect(x - wa - 0.5, y - 14, wa * 2 + 1, 4); g.fillStyle = '#c9a54a'; g.fillRect(x - 2 + f * 3, y - 14, 4, 4);
      // the arms: swinging as he walks; the throwing one raised
      g.lineCap = 'round'; g.lineWidth = 6;
      const arm = (sx, ex, ey, hand) => { g.strokeStyle = '#7a2216'; g.beginPath(); g.moveTo(sx, y - 39); g.lineTo(ex, ey); g.stroke(); if (hand) { g.fillStyle = skin; g.beginPath(); g.arc(ex, ey, 3.2, 0, 7); g.fill(); } };
      if (f) {
        arm(x - f * 3, x - f * 3 - sw * 7, y - 20, true);                                          // the far arm, behind
        if (thr) arm(x + f * 3, x + f * (8 + 6 * thr), y - 44 - 20 * thr, true);                  // up and over
        else arm(x + f * 3, x + f * 3 + sw * 7, y - 20, true);
      } else {
        arm(x - 12, x - 15, y - 18, true);
        if (thr) arm(x + 12, x + 16, y - 60 * thr - 4, true); else arm(x + 12, x + 15, y - 18, true);
      }
      if (thr) { g.fillStyle = '#d33a2c'; g.beginPath(); g.arc(x + (f || 1) * (10 + 6 * thr), y - 48 - 20 * thr, 4, 0, 7); g.fill(); }
    }
    // the head: neck, face, the kettle hat
    g.fillStyle = skin; g.fillRect(x - 3, hy + 6, 6, 6);
    g.beginPath(); g.ellipse(x + f * 1.5, hy, 8.5, 9.5, 0, 0, 7); g.fill();
    if (f) { g.beginPath(); g.moveTo(x + f * 8, hy - 1); g.lineTo(x + f * 11.5, hy + 3); g.lineTo(x + f * 8, hy + 4); g.fill();    // the nose, in profile
      g.fillStyle = '#2a1d14'; g.beginPath(); g.arc(x + f * 5, hy - 1, 1.3, 0, 7); g.fill();
      g.fillStyle = '#6b4a2a'; g.beginPath(); g.ellipse(x + f * 2, hy + 7, 6, 3, 0, 0, Math.PI); g.fill(); }                       // the beard
    else { g.fillStyle = '#2a1d14'; g.beginPath(); g.arc(x - 3.2, hy - 1, 1.3, 0, 7); g.arc(x + 3.2, hy - 1, 1.3, 0, 7); g.fill();
      g.fillStyle = '#6b4a2a'; g.beginPath(); g.ellipse(x, hy + 6.5, 7, 3.5, 0, 0, Math.PI); g.fill();
      g.strokeStyle = '#8a5a3a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - 2.5, hy + 4); g.lineTo(x + 2.5, hy + 4); g.stroke(); }
    g.fillStyle = iron; g.beginPath(); g.arc(x, hy - 4, 9.5, Math.PI, 0); g.fill();                                     // the hat's crown
    g.beginPath(); g.ellipse(x, hy - 4, 15, 3.2, 0, 0, 7); g.fill();                                                       // and its brim
    g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(x - 3, hy - 10, 3.5, 2, -0.5, 0, 7); g.fill();
    g.fillStyle = '#7a8184'; g.fillRect(x - 0.8, hy - 13.5, 1.6, 9.5);                                                    // the ridge
  }
  function draw() {
    const g = cx, t = TX[lang];
    g.save(); if (shake) g.translate((Math.random() - 0.5) * 10 * shake / 0.35, (Math.random() - 0.5) * 6 * shake / 0.35);
    g.drawImage(wallImg, 0, 0);
    // ladders, then the climbers on them
    const ladders = new Set(climbers.filter(c => !c.fall).map(c => c.x));
    g.strokeStyle = '#7a5130'; g.lineWidth = 5;
    for (const x of ladders) { g.beginPath(); g.moveTo(x - 16, GROUND); g.lineTo(x - 13, 104); g.moveTo(x + 16, GROUND); g.lineTo(x + 13, 104); g.stroke();
      g.lineWidth = 3; for (let y = GROUND - 14; y > 110; y -= 22) { g.beginPath(); g.moveTo(x - 15, y); g.lineTo(x + 15, y); g.stroke(); } g.lineWidth = 5; }
    for (const c of climbers) {
      g.globalAlpha = Math.max(0, Math.min(1, c.a));
      person(g, c.x, c.y, '#7a5a34', '#5e3f22', !c.fall, c.ph);
      if (c.shield) { g.fillStyle = '#8a5a2b'; g.beginPath(); g.ellipse(c.x, c.y - 56, 19, 7, 0, 0, 7); g.fill(); g.strokeStyle = '#4a3020'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#c9a05a'; g.beginPath(); g.arc(c.x, c.y - 57, 3, 0, 7); g.fill(); }
      g.globalAlpha = 1;
    }
    // slingers on the ground
    for (const s of slingers) {
      person(g, s.x, GROUND + 8, '#6b5a3a', '#40301c', false, 0);
      const a = s.wind, hx = s.x + 10, hy = GROUND - 38; g.strokeStyle = '#3b2a17'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + Math.cos(a) * 16, hy + Math.sin(a) * 16); g.stroke();
    }
    // the defender, behind the parapet: only his upper half shows over the wall walk's edge
    if (!(hurtT > 0 && Math.floor(hurtT * 10) % 2)) defender(g, false);
    // the merlons, in front of the defender
    for (const [a, b] of MER) { g.fillStyle = '#b3ada2'; g.fillRect(a, 44, b - a, 62); g.fillStyle = '#c4beb2'; g.fillRect(a - 3, 40, b - a + 6, 7); g.strokeStyle = 'rgba(60,55,45,.35)'; g.lineWidth = 1; g.strokeRect(a + 0.5, 47.5, b - a - 1, 57); }
    g.fillStyle = '#9f998d'; g.fillRect(0, 100, W, 8);
    // where you are: a gold marker over your head, and your head over the parapet whenever you stand in a crenel
    if (st === 'play' || st === 'intro') {
      if (!behindMerlon(px) && !(hurtT > 0 && Math.floor(hurtT * 10) % 2)) defender(g, true);
      g.fillStyle = '#e8b33a'; g.beginPath(); g.moveTo(px - 10, 14); g.lineTo(px + 10, 14); g.lineTo(px, 28); g.fill();
    }
    // apples, stones, bits
    for (const a of apples) { g.fillStyle = '#d33a2c'; g.beginPath(); g.arc(a.x, a.y, 7, 0, 7); g.fill(); g.strokeStyle = '#3a5a1c'; g.lineWidth = 2; g.beginPath(); g.moveTo(a.x, a.y - 6); g.lineTo(a.x + Math.cos(a.r) * 4, a.y - 10); g.stroke(); }
    for (const s of stones) { g.fillStyle = '#6d675d'; g.beginPath(); g.arc(s.x, s.y, 5, 0, 7); g.fill(); }
    for (const b of bits) { g.globalAlpha = Math.max(0, b.life / 0.7); g.fillStyle = b.c; g.fillRect(b.x - 2, b.y - 2, 4, 4); }
    g.globalAlpha = 1; g.restore();
    // the panel
    g.fillStyle = 'rgba(29,40,42,.72)'; g.fillRect(12, GROUND + 6, 470, 30); g.fillStyle = '#f3efe6'; g.font = '700 18px "Alegreya Sans",sans-serif';
    g.fillText(t.wave(Math.min(wave + 1, 5)) + '   ' + t.score(score) + '   ' + t.lives + ' ' + '♥'.repeat(Math.max(0, lives)) + '♡'.repeat(5 - Math.max(0, lives)), 24, GROUND + 27);
    // messages
    let msg = bannerT > 0 ? banner : '';
    if (st === 'intro') msg = t.title; if (st === 'won') msg = t.win; if (st === 'lost') msg = t.lose;
    if (msg) { g.font = '700 30px "Alegreya Sans",sans-serif'; const w = g.measureText(msg).width; g.fillStyle = 'rgba(29,40,42,.75)'; g.fillRect(W / 2 - w / 2 - 20, 250, w + 40, 52); g.fillStyle = '#f3efe6'; g.fillText(msg, W / 2 - w / 2, 286); }
  }
  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now;
    step(dt); draw(); raf = requestAnimationFrame(loop);
  }
  function open(o = {}) {
    if (!root) build();
    lang = TX[o.lang] ? o.lang : 'es'; onClose = o.onClose || null;
    st = 'intro'; climbers = []; apples = []; stones = []; slingers = []; bits = []; lives = 5; score = 0; wave = 0;
    root.hidden = false; el['.go'].hidden = false; texts(); if (window.Mando) Mando.enter(root, lang);
    lastT = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    el['.go'].focus();
  }
  function close() { if (!root || root.hidden) return; cancelAnimationFrame(raf); keys.clear(); if (window.Mando) Mando.exit(root); root.hidden = true; if (onClose) onClose(); }
  function setLang(l) { if (TX[l]) { lang = l; if (root && !root.hidden) texts(); } }
  window.Torre = { open, close, setLang, get isOpen() { return !!root && !root.hidden; } };
})();
