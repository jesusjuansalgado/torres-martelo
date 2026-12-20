// "The Irmandiño revolt": an original brick-breaking game for the model, written from scratch. In 1467 the Irmandiños,
// the brotherhoods of Galicia, rose against the lords and pulled down their fortresses, this one among them (it was
// rebuilt afterwards). Here a catapult rolls from side to side along a track before the walls: its wooden mantlet stops the
// stone, the arm takes it back in its bucket and hurls it again, a level at a time: the curtain, a tower, the gate,
// the whole castle and the keep. Opened from a door in Explore: Revolta.open({ lang, onClose }).
(function () {
  'use strict';
  // a tall board seen from above: the walls at the top, the catapult rolling along its track at the foot
  const W = 540, TOP = 50, COLS = 15, BW = 30, BH = 22, GX = 2, GY = 3, X0 = (W - COLS * (BW + GX) + GX) / 2, Y0 = TOP + 26;
  const SIDE = 22;                                                    // the stone pillars either side of the field
  // the board's height: 900 on a computer; on a phone held upright it takes the screen's own shape, with a band of
  // meadow under the catapult (BAND) where the thumb-stick and the button sit, so they never cover the play
  let H = 900, BAND = 0, CY = H - 84, FRONT = CY - 50, PIV = CY + 10;   // the catapult: its middle, its mantlet, the arm's pivot
  const ARM = 46;
  const A_REST = 1.2, A_BACK = Math.PI - 0.12, A_OUT = 0.55;        // the arm: upright at rest, laid back when loaded, let go here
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
    long: { icon: '🛡', col: '#b8793a' }, three: { icon: '🪨', col: '#7d7a72' }, slow: { icon: '⏳', col: '#3f7f8f' }, life: { icon: '♥', col: '#b83a2c' }
  };
  const TX = {
    es: { title: 'La revuelta irmandiña', sub: 'Derriba los muros con una piedra',
      intro: 'Un juego imaginado. En 1467 los irmandiños, las hermandades de Galicia, se alzaron contra los señores y derribaron sus fortalezas, entre ellas este castillo (luego lo volvieron a levantar). Mueve la catapulta a un lado y a otro: su mantelete de madera para la piedra, el brazo la recoge y al instante la vuelve a lanzar contra los muros, nivel a nivel. Cuanto más lejos del centro la pares, más sesgado sale el tiro, y si la catapulta va rodando al disparar, la piedra se lleva parte de ese impulso. El granito labrado aguanta dos golpes y las puertas con herrajes tres. Recoge lo que cae: 🛡 mantelete grande, 🪨 tres piedras, ⏳ más despacio, ♥ una vida.',
      keys: '← → o A D, o el ratón, para mover la catapulta · Espacio o clic para el primer disparo · en el móvil, arrastra o usa el mando',
      start: 'Empezar', again: 'Jugar otra vez', close: 'Cerrar', level: n => `Nivel ${n}/5`, score: n => `Puntos: ${n}`,
      launch: 'Espacio o toca para disparar', lost: '¡Se te ha escapado la piedra!', win: '¡Los muros han caído! El castillo es de los irmandiños.', lose: 'Sin piedras: la fortaleza resiste.',
      left: 'Izquierda', right: 'Derecha', throw: 'Disparar', vr: '👓 Visor 3D', vrHelp: 'Inclina la cabeza a un lado y a otro para mover la catapulta. Toca la pantalla (o la palanca del visor) o da un cabezazo hacia arriba para disparar y para empezar.', vrGo: 'Toca o cabecea hacia arriba para empezar', vrShot: 'Toca o cabecea hacia arriba para disparar', vrRot: 'Pon el teléfono en horizontal dentro del visor', vrExit: 'Salir del visor', tok: { long: 'Mantelete grande', three: 'Tres piedras', slow: 'Más despacio', life: '¡Una vida más!' } },
    gl: { title: 'A revolta irmandiña', sub: 'Derruba os muros cunha pedra',
      intro: 'Un xogo imaxinado. En 1467 os irmandiños, as irmandades de Galicia, alzáronse contra os señores e derrubaron as súas fortalezas, entre elas este castelo (despois volveron levantalo). Move a catapulta dun lado a outro: o seu mantelete de madeira para a pedra, o brazo recóllea e ao momento vólvea lanzar contra os muros, nivel a nivel. Canto máis lonxe do centro a pares, máis sesgado sae o tiro, e se a catapulta vai rodando ao disparar, a pedra leva parte dese impulso. O granito labrado aguanta dous golpes e as portas con ferraxes tres. Colle o que cae: 🛡 mantelete grande, 🪨 tres pedras, ⏳ máis amodo, ♥ unha vida.',
      keys: '← → ou A D, ou o rato, para mover a catapulta · Espazo ou clic para o primeiro disparo · no móbil, arrastra ou usa o mando',
      start: 'Comezar', again: 'Xogar outra vez', close: 'Pechar', level: n => `Nivel ${n}/5`, score: n => `Puntos: ${n}`,
      launch: 'Espazo ou toca para disparar', lost: 'Escapouche a pedra!', win: 'Os muros caeron! O castelo é dos irmandiños.', lose: 'Sen pedras: a fortaleza resiste.',
      left: 'Esquerda', right: 'Dereita', throw: 'Disparar', vr: '👓 Visor 3D', vrHelp: 'Inclina a cabeza dun lado a outro para mover a catapulta. Toca a pantalla (ou a panca do visor) ou dá un cabezazo cara arriba para disparar e para comezar.', vrGo: 'Toca ou cabecea cara arriba para comezar', vrShot: 'Toca ou cabecea cara arriba para disparar', vrRot: 'Pon o teléfono en horizontal dentro do visor', vrExit: 'Saír do visor', tok: { long: 'Mantelete grande', three: 'Tres pedras', slow: 'Máis amodo', life: 'Unha vida máis!' } },
    en: { title: 'The Irmandiño revolt', sub: 'Bring the walls down with a stone',
      intro: 'An imagined game. In 1467 the Irmandiños, the brotherhoods of Galicia, rose against the lords and pulled down their fortresses, this castle among them (it was rebuilt afterwards). Roll the catapult from side to side: its wooden mantlet stops the stone, the arm takes it up and at once hurls it back at the walls, level by level. The further from the middle you stop it, the more slanting the shot, and if the catapult is rolling as it shoots, the stone carries some of its way. Dressed granite takes two blows and the iron-bound gates three. Catch what falls: 🛡 big mantlet, 🪨 three stones, ⏳ slower, ♥ an extra life.',
      keys: '← → or A D, or the mouse, to move the catapult · Space or click for the first shot · on a phone, drag or use the stick',
      start: 'Start', again: 'Play again', close: 'Close', level: n => `Level ${n}/5`, score: n => `Score: ${n}`,
      launch: 'Space or tap to shoot', lost: 'The stone got away!', win: 'The walls are down! The castle belongs to the Irmandiños.', lose: 'Out of stones: the fortress holds.',
      left: 'Left', right: 'Right', throw: 'Shoot', vr: '👓 3D viewer', vrHelp: 'Tilt your head from side to side to move the catapult. Tap the screen (or the viewer\'s lever) or nod upwards to shoot and to start.', vrGo: 'Tap or nod upwards to start', vrShot: 'Tap or nod upwards to shoot', vrRot: 'Put the phone sideways in the viewer', vrExit: 'Leave the viewer', tok: { long: 'Big mantlet', three: 'Three stones', slow: 'Slower', life: 'An extra life!' } }
  };
  const css = `
.rvl{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:#0b1214cc;padding:10px;font:16px/1.45 "Alegreya Sans",system-ui,sans-serif}
.rvl[hidden],.rvl [hidden]{display:none!important}
.rvl .card{width:min(97vw,560px);max-height:97vh;overflow:auto;background:#efe8da;color:#1d1f20;border-radius:14px;padding:12px 16px;box-shadow:0 10px 40px #0008}
.rvl h2{font-family:"Alegreya SC",Georgia,serif;font-size:28px;margin:0;line-height:1.05}
.rvl .sub{margin:0 0 4px;color:#6b4a2e;font-weight:500}
.rvl .intro{margin:0 0 6px;font-size:14px;line-height:1.35}
.rvl canvas{display:block;width:min(100%,calc((97vh - 250px) * 3 / 5));min-width:min(100%,300px);height:auto;margin:0 auto;aspect-ratio:3/5;border-radius:8px;touch-action:none;user-select:none}
@media (min-width:720px) and (min-height:520px){.rvl:not(.mob) .card{width:auto;max-width:97vw;display:grid;grid-template-columns:auto minmax(240px,340px);column-gap:20px;align-content:start}
.rvl:not(.mob) .card>*{grid-column:2}.rvl:not(.mob) .card>canvas{grid-column:1;grid-row:1/span 8;width:auto;min-width:0;height:min(calc(97vh - 30px),900px)}
.rvl:not(.mob) .row{justify-content:flex-start}.rvl:not(.mob) .keys{text-align:left}}
.rvl .keys{text-align:center;font-size:13px;color:#555;margin:4px 0 0}
.rvl .row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:6px 0 0}
.rvl button{font:inherit;font-weight:500;min-height:42px;padding:0 16px;border-radius:999px;border:1.5px solid #2c3a3c;background:#fff8;color:#1d1f20;cursor:pointer;touch-action:manipulation}
.rvl button.pri{background:#b5573a;border-color:#b5573a;color:#fff}
.rvl button.pad{min-width:64px;font-size:20px}
.rvlvr{position:fixed;inset:0;z-index:1000;background:#000;touch-action:none;user-select:none;-webkit-user-select:none}
.rvlvr canvas{position:absolute;inset:0;width:100%;height:100%}
.rvlvr .vx{position:absolute;top:calc(6px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);min-height:38px;padding:0 14px;border-radius:999px;border:1px solid #fff6;background:#0008;color:#fff;font:500 15px system-ui,sans-serif}
.rvlvr .vm{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);max-width:90vw;margin:0;padding:6px 12px;border-radius:10px;background:#000b;color:#fff;font:15px/1.3 system-ui,sans-serif;text-align:center}
.rvl button:focus-visible{outline:3px solid #1f9d55;outline-offset:2px}`;

  let root, cv, cx, el = {}, lang = 'es', onClose = null, raf = 0, lastT = 0, bg = null;
  let st = 'intro', level = 0, lives = 3, score = 0, bricks = [], balls = [], tokens = [], bits = [];
  let lt = 0, px = W / 2, pxLast = W / 2, pv = 0, pw = 120, longT = 0, slowT = 0, banner = '', bannerT = 0, ptr = null, axis = 0, shake = 0;
  // the arm: its angle, what it is doing ('rest', 'cock' snatching a stone back, 'held' loaded and waiting for the
  // first shot, 'throw'), the stone in it
  let arm = A_REST, armSt = 'rest', load = null, heldT = 0, aim = 0;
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
      <div class="row"><button class="pri go"></button><button class="vrb" hidden></button><button class="close"></button></div></div>`;
    document.body.appendChild(root);
    cv = root.querySelector('canvas'); cx = cv.getContext('2d');
    ['h2', '.sub', '.intro', '.keys', '.go', '.close', '.bl', '.br', '.bt', '.vrb'].forEach(q => (el[q] = root.querySelector(q)));
    el['.go'].addEventListener('click', start);
    el['.close'].addEventListener('click', close);
    el['.vrb'].hidden = !(window.DeviceOrientationEvent && matchMedia('(pointer:coarse)').matches);
    el['.vrb'].addEventListener('click', vrStart);
    root.addEventListener('click', e => { if (e.target === root) close(); });
    const pad = (b, k) => {
      b.addEventListener('pointerdown', e => { e.preventDefault(); if (k === 't') launch(); else { hold[k] = true; ptr = null; } });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, () => { if (k !== 't') hold[k] = false; }));
    };
    pad(el['.bl'], 'l'); pad(el['.br'], 'r'); pad(el['.bt'], 't');
    // the mouse, or a finger on the field, leads the catapult; a click or a tap shoots
    const toX = e => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; };
    cv.addEventListener('pointermove', e => { if (st === 'play' && (e.pointerType === 'mouse' || e.buttons)) ptr = toX(e); });
    cv.addEventListener('pointerdown', e => { if (st !== 'play') return; ptr = toX(e); launch(); });
    if (window.Mando) Mando.attach(root, { tall: true, pads: { on: (side, down) => { hold[side] = down; if (down) ptr = null; }, tap: () => launch() } });   // ◀ ▶ low on the edges, a tap for the first shot
    addEventListener('keydown', e => {
      if (root.hidden) return; e.stopPropagation();
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (k === 'Escape') { e.preventDefault(); if (vr.on) vrStop(); else close(); return; }
      if (['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(k)) { keys.add(k); ptr = null; e.preventDefault(); }
      if (k === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); if (st === 'play') launch(); else if (!e.repeat) start(); }
    }, true);
    addEventListener('keyup', e => { if (root.hidden) return; e.stopPropagation(); keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key); }, true);
    bg = makeBg();
    addEventListener('resize', () => { if (!root.hidden) fit(); });
  }
  function fit() {
    const tall = root.classList.contains('mob') && root.classList.contains('tall') && innerHeight > innerWidth;
    const h = vr.on ? 760 : tall ? Math.max(760, Math.min(1300, Math.round(W * innerHeight / innerWidth))) : 900, band = tall && !vr.on ? Math.round(150 * W / innerWidth) : 0;
    if (h === H && band === BAND) return;
    H = h; BAND = band; CY = H - 84 - BAND; FRONT = CY - 50; PIV = CY + 10;
    cv.height = H; bg = makeBg();
    if (load) { const k = bucket(); load.x = k.x; load.y = k.y; }
    for (const b of balls) if (!b.held && b.y > FRONT - 14) b.y = FRONT - 20;
  }
  // the field from above, drawn once: a meadow, the dry ditch at the foot of the walls, the cart track with its ruts
  // where the catapult rolls, granite pillars either side with a banner each, and the timber board across the top
  function makeBg() {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); seed = 5;
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#93ad66'); gr.addColorStop(1, '#7f9f58'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { g.fillStyle = rnd() < 0.5 ? '#86a85e' : '#6f8f4a'; g.beginPath(); g.ellipse(rnd() * W, TOP + rnd() * (H - TOP), 10 + rnd() * 30, 6 + rnd() * 14, rnd() * 3, 0, 7); g.fill(); }
    g.fillStyle = '#5c7a3c'; for (let i = 0; i < 900; i++) g.fillRect(rnd() * W, TOP + rnd() * (H - TOP), 2, 4);
    for (let i = 0; i < 24; i++) { const x = SIDE + rnd() * (W - 2 * SIDE), y = 330 + rnd() * 380; g.fillStyle = ['#f3efe6', '#e8c64a', '#c8b6e2'][i % 3]; g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); }
    // the ditch before the walls
    const dy = Y0 + 8 * (BH + GY) + 22;
    const dt = g.createLinearGradient(0, dy - 20, 0, dy + 26); dt.addColorStop(0, '#93ad6600'); dt.addColorStop(0.5, '#6d7f4a'); dt.addColorStop(1, '#93ad6600');
    g.fillStyle = dt; g.fillRect(0, dy - 20, W, 46);
    // the track
    const tk = g.createLinearGradient(0, CY - 48, 0, CY + 48); tk.addColorStop(0, '#a88d64'); tk.addColorStop(0.5, '#bba078'); tk.addColorStop(1, '#a88d64');
    g.fillStyle = tk; g.fillRect(0, CY - 48, W, 96);
    g.fillStyle = '#8f7550'; for (const y of [CY - 36, CY + 28]) g.fillRect(0, y, W, 8);
    g.fillStyle = '#9a8060'; for (let i = 0; i < 140; i++) g.fillRect(rnd() * W, CY - 46 + rnd() * 92, 3, 2);
    // pillars of granite ashlar
    for (const x0 of [0, W - SIDE]) {
      for (let y = TOP - 4, row = 0; y < H; y += 20, row++) for (let x = x0 - (row % 2) * 10; x < x0 + SIDE; ) {
        const w = 14 + rnd() * 10, v = 150 + rnd() * 40 | 0; g.fillStyle = `rgb(${v},${v - 5},${v - 15})`;
        const a = Math.max(x, x0), b = Math.min(x + w, x0 + SIDE); if (b > a + 2) g.fillRect(a + 1, y + 1, b - a - 2, 18); x += w;
      }
      g.fillStyle = '#9b2a20'; g.beginPath(); const bx = x0 + 4, bw = SIDE - 8; g.moveTo(bx, 360); g.lineTo(bx + bw, 360); g.lineTo(bx + bw, 450); g.lineTo(bx + bw / 2, 464); g.lineTo(bx, 450); g.fill();
      g.fillStyle = '#e1b54a'; g.fillRect(bx - 2, 356, bw + 4, 5); g.beginPath(); g.arc(bx + bw / 2, 400, 5, 0, 7); g.fill();
    }
    // the timber board for the score
    const wd = g.createLinearGradient(0, 0, 0, TOP - 8); wd.addColorStop(0, '#9a6532'); wd.addColorStop(1, '#6e4320'); g.fillStyle = wd; g.fillRect(0, 0, W, TOP - 8);
    g.strokeStyle = '#5a3416'; g.lineWidth = 1; for (let i = 0; i < 10; i++) { const y = 4 + rnd() * (TOP - 16); g.beginPath(); g.moveTo(rnd() * 100, y); g.lineTo(100 + rnd() * W, y + (rnd() - 0.5) * 3); g.stroke(); }
    g.fillStyle = '#3b2a17'; g.fillRect(0, TOP - 9, W, 3);
    for (const x of [12, W - 12]) { g.fillStyle = '#5a5f62'; g.beginPath(); g.arc(x, (TOP - 8) / 2, 5, 0, 7); g.fill(); }
    return c;
  }
  function texts() {
    const t = TX[lang]; root.setAttribute('lang', lang);
    el.h2.textContent = t.title; el['.sub'].textContent = t.sub; el['.intro'].textContent = t.intro; el['.keys'].textContent = t.keys;
    el['.go'].textContent = st === 'intro' ? t.start : t.again; el['.close'].textContent = t.close; el['.vrb'].textContent = t.vr; if (vr.ui) { vr.ui.querySelector('.vx').textContent = '✕ ' + t.vrExit; }
    el['.bl'].setAttribute('aria-label', t.left); el['.br'].setAttribute('aria-label', t.right); el['.bt'].setAttribute('aria-label', t.throw);
    cv.setAttribute('aria-label', t.title + ' — ' + t.sub);
  }
  function start() {
    st = 'play'; level = 0; lives = 3; score = 0; loadLevel(); el['.go'].hidden = true; cv.focus && cv.focus();
  }
  function layBricks() {
    bricks = [];
    LEVELS[level].map.forEach((row, r) => [...row].forEach((ch, c) => {
      if (!KIND[ch]) return;
      bricks.push({ x: X0 + c * (BW + GX), y: Y0 + r * (BH + GY), k: ch, hp: KIND[ch].hp, tone: 140 + rnd() * 45 | 0, ph: rnd() });
    }));
  }
  function loadLevel() {
    tokens = []; bits = []; longT = 0; slowT = 0; lt = 0; pw = 120; seed = 31 + level * 7; layBricks();
    banner = TX[lang].level(level + 1) + ' · ' + LEVELS[level].name[lang]; bannerT = 2.2;
    serve();
  }
  // the stone quickens a little the longer a level lasts, so the last few blocks do not drag on
  const speed = () => (380 + level * 30) * (1 + Math.min(0.35, lt / 110)) * (slowT > 0 ? 0.7 : 1);
  // where the bucket is, seen from above: the arm swings in the upright plane, so it looks shorter when it stands up,
  // and the bucket rides higher (drawn a little up the board, and bigger)
  const bucket = () => { const h = ARM * Math.sin(arm); return { x: px, y: PIV - ARM * Math.cos(arm) - h * 0.3, h }; };
  // a new stone sits loaded in the bucket and waits for the first shot
  function serve() { const k0 = (arm = A_BACK, bucket()); const b = { x: k0.x, y: k0.y, vx: 0, vy: 0, held: true, serve: true }; balls = [b]; load = b; armSt = 'held'; heldT = 0; aim = (Math.random() - 0.5) * 0.5; }
  // the shot carries some of the catapult's own way: rolling right as it lets go sends the stone further right
  const shot = a => Math.max(-1.15, Math.min(1.15, a + Math.max(-1, Math.min(1, pv / 480)) * 0.45));
  function launch() { if (st === 'play' && armSt === 'held' && load) armSt = 'throw'; }
  function end(won) { st = won ? 'won' : 'lost'; el['.go'].hidden = false; el['.go'].textContent = TX[lang].again; el['.go'].focus({ preventScroll: true }); }
  function burst(x, y, col, n = 7) { for (let i = 0; i < n; i++) bits.push({ x, y, vx: (Math.random() - 0.5) * 220, vy: (Math.random() - 0.5) * 220, life: 0.6, c: col }); }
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
    if (k === 'three') {
      const src = balls.find(b => !b.held), s = speed();
      const [x, y] = src ? [src.x, src.y] : [px, FRONT - 14];
      for (const a of [-0.5, 0.5]) balls.push({ x, y, vx: Math.sin(a) * s, vy: -Math.cos(a) * s, held: false });
    }
  }
  function step(dt) {
    bannerT -= dt; shake = Math.max(0, shake - dt);
    for (const b of bits) { b.vx *= 1 - dt * 3; b.vy *= 1 - dt * 3; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; }
    bits = bits.filter(b => b.life > 0);
    if (st !== 'play') return;
    longT = Math.max(0, longT - dt); slowT = Math.max(0, slowT - dt); lt += dt;
    { const s = speed(); for (const b of balls) { if (b.held) continue; const v = Math.hypot(b.vx, b.vy); if (v > 1) { const k = 1 + (s / v - 1) * Math.min(1, dt * 3); b.vx *= k; b.vy *= k; } } }
    // the catapult rolls along its track
    pw += ((longT > 0 ? 180 : 120) - pw) * Math.min(1, dt * 6);
    const mv = (keys.has('ArrowRight') || keys.has('d') || hold.r ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') || hold.l ? 1 : 0) + axis;
    if (mv) px += Math.max(-1, Math.min(1, mv)) * 480 * dt;
    else if (ptr !== null) px += (ptr - px) * Math.min(1, dt * 18);
    { px = Math.max(SIDE + pw / 2, Math.min(W - SIDE - pw / 2, px)); }
    pv += ((px - pxLast) / Math.max(dt, 1e-3) - pv) * Math.min(1, dt * 12); pxLast = px;   // how fast the catapult rolls, smoothed
    // the arm
    // a stone the mantlet stops goes straight back: the arm snatches it and swings forward again at once
    if (armSt === 'cock') { arm += 30 * dt; if (arm >= A_BACK) { arm = A_BACK; armSt = 'throw'; } }
    else if (armSt === 'held') heldT += dt;
    else if (armSt === 'throw') {
      arm -= 24 * dt;
      if (arm <= A_OUT && load) {
        // away it goes, from the bucket over the mantlet; the aim was set where the mantlet stopped it
        const b = load, s = speed(), a = shot(aim); load = null; b.held = false; b.serve = false;
        b.x = px; b.y = Math.min(bucket().y, FRONT - 14); b.vx = Math.sin(a) * s; b.vy = -Math.cos(a) * s; shake = Math.max(shake, 0.06);
      }
      if (arm <= A_OUT - 0.15) armSt = 'rest';
    } else if (armSt === 'rest') arm += (A_REST - arm) * Math.min(1, dt * 8);
    // the stones, in small steps so they never skip through a block
    for (const b of balls) {
      if (b.held) { const k = bucket(); b.x = k.x; b.y = k.y; continue; }
      const n = Math.ceil(Math.hypot(b.vx, b.vy) * dt / 4);
      for (let i = 0; i < n && !b.dead && !b.held; i++) {
        b.x += b.vx * dt / n; b.y += b.vy * dt / n;
        if (b.x < SIDE + 7) { b.x = SIDE + 7; b.vx = Math.abs(b.vx); }
        if (b.x > W - SIDE - 7) { b.x = W - SIDE - 7; b.vx = -Math.abs(b.vx); }
        if (b.y < TOP + 7) { b.y = TOP + 7; b.vy = Math.abs(b.vy); }
        // the mantlet: an empty arm takes the stone (the further out from the middle, the more slanting the next
        // shot); a busy one just knocks it back the same way
        if (b.vy > 0 && b.y > FRONT - 14 && b.y < FRONT + 8 && Math.abs(b.x - px) < pw / 2 + 6) {
          const off = Math.max(-1, Math.min(1, (b.x - px) / (pw / 2))), a = off * 1.0;
          burst(b.x, FRONT - 4, '#c79a5e', 4);
          if (!load && armSt !== 'throw') { b.held = true; b.vx = b.vy = 0; load = b; aim = a; armSt = 'cock'; }
          else { const s = Math.hypot(b.vx, b.vy), a2 = shot(a); b.vx = Math.sin(a2) * s; b.vy = -Math.cos(a2) * s; b.y = FRONT - 14; }
          break;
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
        const s = Math.hypot(b.vx, b.vy); if (Math.abs(b.vy) < s * 0.3) { b.vy = Math.sign(b.vy || -1) * s * 0.3; b.vx = Math.sign(b.vx) * Math.sqrt(s * s - b.vy * b.vy); }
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
    // what comes loose from the broken blocks falls towards the catapult
    for (const t of tokens) {
      t.y += 150 * dt;
      if (t.y > FRONT - 14 && t.y < CY + 30 && Math.abs(t.x - px) < pw / 2 + 12) { t.dead = true; take(t.k); burst(t.x, FRONT, '#e1b54a', 6); }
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
      if (b.k === 'I') { g.fillStyle = '#3d3a36'; for (const sx of [5, BW - 9]) g.fillRect(x + sx, y, 4, BH); g.fillStyle = '#8b877e'; for (const sx of [7, BW - 7]) for (const sy of [5, BH - 5]) { g.beginPath(); g.arc(x + sx, y + sy, 1.5, 0, 7); g.fill(); } }
    } else if (b.k === 'F') {                                          // a red banner hung on the stones
      const v = b.tone; g.fillStyle = `rgb(${v},${v - 5},${v - 15})`; g.fillRect(x, y, BW, BH);
      g.fillStyle = '#9b2a20'; g.beginPath(); g.moveTo(x + 6, y); g.lineTo(x + BW - 6, y); g.lineTo(x + BW - 6, y + BH - 4); g.lineTo(x + BW / 2, y + BH + 4); g.lineTo(x + 6, y + BH - 4); g.fill();
      g.fillStyle = '#e1b54a'; g.beginPath(); g.arc(x + BW / 2, y + BH / 2 - 1, 3.5, 0, 7); g.fill();
    } else {                                                           // granite: rubble, or dressed blocks with a crisp edge
      const v = b.k === 'G' ? b.tone + 18 : b.tone; g.fillStyle = `rgb(${v},${v - 5},${v - 15})`; g.fillRect(x, y, BW, BH);
      g.fillStyle = '#ffffff30'; g.fillRect(x, y, BW, 3); g.fillStyle = '#00000026'; g.fillRect(x, y + BH - 3, BW, 3);
      if (b.k === '#') { g.strokeStyle = '#00000030'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + BW * (0.3 + b.ph * 0.4), y + 3); g.lineTo(x + BW * (0.3 + b.ph * 0.4) + 3, y + BH - 3); g.stroke(); }
      if (b.ph > 0.7) { g.fillStyle = '#8fa86a90'; g.fillRect(x + 3 + (b.ph - 0.7) * 40, y + BH - 5, 8, 3); }   // a little moss
    }
    // cracks as it weakens
    if (b.hp < hp0) {
      g.strokeStyle = '#1d1f20aa'; g.lineWidth = 1.5; g.beginPath();
      g.moveTo(x + BW * 0.45, y); g.lineTo(x + BW * 0.38, y + BH * 0.45); g.lineTo(x + BW * 0.55, y + BH * 0.6); g.lineTo(x + BW * 0.5, y + BH);
      if (hp0 - b.hp > 1) { g.moveTo(x + BW * 0.38, y + BH * 0.45); g.lineTo(x + BW * 0.1, y + BH * 0.7); g.moveTo(x + BW * 0.55, y + BH * 0.6); g.lineTo(x + BW * 0.9, y + BH * 0.35); }
      g.stroke();
    }
    g.strokeStyle = '#3b352c66'; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, BW - 1, BH - 1);
  }
  const wood = (g, x, y, w, h, a = '#c08a4c', b = '#7f5328') => { const gr = g.createLinearGradient(x, y, x + w, y + h * 0.2); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(x, y, w, h); g.strokeStyle = '#4a2f15'; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); };
  function stone(g, x, y, r) { const sg = g.createRadialGradient(x - r * 0.3, y - r * 0.4, 1, x, y, r + 1); sg.addColorStop(0, '#ece9e2'); sg.addColorStop(1, '#7d7a72'); g.fillStyle = sg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  // the catapult from above: a wheeled timber frame, the twisted rope skein the arm turns in, the crossbar that stops
  // the arm, the arm and its bucket, and in front the mantlet, a screen of planks the stones come back against
  function catapult(g) {
    const fw = 56, fl = 78, x0 = px - fw / 2, y0 = CY - fl / 2 + 6;
    g.fillStyle = '#00000030'; g.beginPath(); g.ellipse(px + 6, CY + 10, fw / 2 + 18, fl / 2 + 8, 0, 0, 7); g.fill();
    // wheels: seen from above, a tread with spokes rolling as it moves
    const roll = (px / 6) % 1;
    for (const wy of [CY - 14, CY + 26]) for (const s of [-1, 1]) {
      const wx = px + s * (fw / 2 + 5); g.fillStyle = '#3a2814'; g.fillRect(wx - 5, wy - 15, 10, 30);
      g.fillStyle = '#6b4a28'; g.fillRect(wx - 4, wy - 13, 8, 26);
      g.fillStyle = '#3a2814'; for (let k = 0; k < 4; k++) g.fillRect(wx - 4, wy - 13 + ((k + roll) % 4) * 6.5, 8, 2);
      g.fillStyle = '#5a5f62'; g.fillRect(wx - 5, wy - 15, 10, 2); g.fillRect(wx - 5, wy + 13, 10, 2);
    }
    // the frame
    wood(g, x0, y0, 10, fl, '#c08a4c', '#7f5328'); wood(g, x0 + fw - 10, y0, 10, fl, '#c08a4c', '#7f5328');
    wood(g, x0 + 8, y0, fw - 16, 9, '#a8743e', '#6e4520'); wood(g, x0 + 8, y0 + fl - 9, fw - 16, 9, '#a8743e', '#6e4520');
    g.fillStyle = '#5a5f62'; for (const [ax, ay] of [[x0 + 5, y0 + 4], [x0 + fw - 5, y0 + 4], [x0 + 5, y0 + fl - 4], [x0 + fw - 5, y0 + fl - 4]]) { g.beginPath(); g.arc(ax, ay, 2, 0, 7); g.fill(); }
    // the rope skein across the frame, twisted
    g.fillStyle = '#b39a6a'; g.fillRect(x0 + 4, PIV - 6, fw - 8, 12);
    g.strokeStyle = '#7d6a44'; g.lineWidth = 1.5; for (let x = x0 + 6; x < x0 + fw - 6; x += 5) { g.beginPath(); g.moveTo(x, PIV - 6); g.lineTo(x + 4, PIV + 6); g.stroke(); }
    // the crossbar, standing up on two posts, padded where the arm strikes
    wood(g, x0 - 2, CY - 30, fw + 4, 10, '#d39a55', '#8a5a2b');
    g.fillStyle = '#c9b48a'; g.fillRect(px - 8, CY - 31, 16, 12); g.strokeStyle = '#8f7a52'; g.lineWidth = 1; for (let x = px - 7; x < px + 8; x += 3) { g.beginPath(); g.moveTo(x, CY - 31); g.lineTo(x, CY - 19); g.stroke(); }
    // the arm and its bucket
    const k = bucket(), sc = 1 + k.h / 90;
    g.fillStyle = '#00000025'; g.beginPath(); g.ellipse(px + 5, k.y + k.h * 0.3 + 3, 9, 7, 0, 0, 7); g.fill();
    g.strokeStyle = '#5c3a1a'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, PIV); g.lineTo(k.x, k.y); g.stroke();
    g.strokeStyle = '#b07a40'; g.lineWidth = 5; g.beginPath(); g.moveTo(px, PIV); g.lineTo(k.x, k.y); g.stroke(); g.lineCap = 'butt';
    g.fillStyle = '#5c3a1a'; g.beginPath(); g.arc(k.x, k.y, 11 * sc, 0, 7); g.fill();
    g.fillStyle = '#3a2412'; g.beginPath(); g.arc(k.x, k.y, 8 * sc, 0, 7); g.fill();
    g.fillStyle = '#5a5f62'; g.beginPath(); g.arc(px, PIV, 3.5, 0, 7); g.fill();
    if (load) stone(g, load.x, load.y, 7 * sc);
    // the mantlet: planks side by side, iron bands, a little shadow behind
    const mx = px - pw / 2;
    g.fillStyle = '#00000030'; g.fillRect(mx + 4, FRONT + 2, pw, 6);
    for (let x = mx, i = 0; x < mx + pw - 0.5; x += pw / 6, i++) wood(g, x, FRONT - 8, pw / 6, 10, i % 2 ? '#c99252' : '#b98446', '#8a5a2b');
    g.fillStyle = '#4b4e50'; for (const f of [0.18, 0.82]) g.fillRect(mx + pw * f - 2, FRONT - 9, 4, 12);
    g.fillStyle = '#b9bbb6'; for (const f of [0.18, 0.82]) { g.beginPath(); g.arc(mx + pw * f, FRONT - 3, 1.5, 0, 7); g.fill(); }
    // where the first stone of a turn will go
    if (armSt === 'held') {
      g.strokeStyle = '#fff8e0c0'; g.lineWidth = 2; g.setLineDash([6, 8]); g.lineDashOffset = -lt * 40;
      const L = 160, sy = FRONT - 16; g.beginPath(); g.moveTo(px, sy); g.lineTo(px + Math.sin(shot(aim)) * L, sy - Math.cos(shot(aim)) * L); g.stroke(); g.setLineDash([]);
    }
  }
  function draw() {
    const g = cx, t = TX[lang];
    g.save(); if (shake) g.translate((Math.random() - 0.5) * 8 * Math.min(1, shake / 0.2), (Math.random() - 0.5) * 5 * Math.min(1, shake / 0.2));
    g.drawImage(bg, 0, 0);
    for (const b of bricks) brick(g, b);
    catapult(g);
    // tokens, stones in flight, bits
    for (const k of tokens) {
      const T = TOKENS[k.k]; g.fillStyle = '#e1b54a'; g.beginPath(); g.arc(k.x, k.y, 14, 0, 7); g.fill(); g.fillStyle = T.col; g.beginPath(); g.arc(k.x, k.y, 11, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.font = '14px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(T.icon, k.x, k.y + 1); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    }
    for (const b of balls) if (!b.held) { g.fillStyle = '#00000030'; g.beginPath(); g.ellipse(b.x + 4, b.y + 5, 7, 5, 0, 0, 7); g.fill(); stone(g, b.x, b.y, 7); }
    for (const b of bits) { g.globalAlpha = Math.max(0, b.life / 0.6); g.fillStyle = b.c; g.fillRect(b.x - 2, b.y - 2, 4, 4); }
    g.globalAlpha = 1; g.restore();
    // the board across the top: level, score, stones left
    g.fillStyle = '#f3efe6'; g.font = '700 19px "Alegreya Sans",sans-serif';
    const hud = t.level(Math.min(level + 1, 5)) + '   ' + t.score(score), tw = g.measureText(hud).width; g.fillText(hud, 26, 28);
    for (let i = 0; i < lives; i++) stone(g, 26 + tw + 24 + i * 24, 21, 8);   // the stones left, on the left: a phone's ✕ sits top right
    // messages, wrapped to the board's width
    let msg = bannerT > 0 ? banner : (st === 'play' && load && load.serve ? t.launch : '');
    if (st === 'intro') msg = t.title; if (st === 'won') msg = t.win; if (st === 'lost') msg = t.lose;
    if (vr.on) { if (st === 'play' && load && load.serve && bannerT <= 0) msg = t.vrShot; else if (st === 'intro') msg = t.vrHelp; else if (st !== 'play') msg += ' ' + t.vrGo; }
    if (msg) {
      g.font = '700 24px "Alegreya Sans",sans-serif'; const lines = [];
      for (const w of msg.split(' ')) { const l = lines.length ? lines[lines.length - 1] + ' ' + w : w; if (lines.length && g.measureText(l).width < W - 100) lines[lines.length - 1] = l; else lines.push(w); }
      const bw = Math.max(...lines.map(l => g.measureText(l).width)) + 36, bh = lines.length * 30 + 16, y0 = Math.round((Y0 + FRONT) / 2 + 40);
      g.fillStyle = 'rgba(29,40,42,.75)'; g.fillRect(W / 2 - bw / 2, y0, bw, bh); g.fillStyle = '#f3efe6'; g.textAlign = 'center';
      lines.forEach((l, i) => g.fillText(l, W / 2, y0 + 32 + i * 30)); g.textAlign = 'left';
    }
  }
  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now;
    if (vr.on) vrStep(dt);
    step(dt); draw(); if (vr.on) vrDraw(); raf = requestAnimationFrame(loop);
  }

  // ---- the 3D viewer: the board drawn once for each eye, a tilt of the head rolls the catapult, a tap or a nod shoots ----
  // the eyes sit as far apart as in the castle's own viewer (the same setting, kept in vimianzo-ipd), so the two boards
  // fall under the lenses; the board stays still in front of the eyes, like a slate held up
  const VR_PXMM = 6.0;
  const vr = { on: false, ui: null, cv: null, msg: null, lock: null, q: null, roll: 0, pitch: 0, pp: null, cj: 0, t0: 0, msgT: 0 };
  let T3 = null;
  function vrOrient(e) {
    if (e.alpha == null && e.beta == null) return;
    const d = Math.PI / 180, o = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * d;
    if (window.THREE) {
      if (!T3) T3 = { q: new THREE.Quaternion(), q1: new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5)), q0: new THREE.Quaternion(), z: new THREE.Vector3(0, 0, 1), e: new THREE.Euler(0, 0, 0, 'YXZ'), v: new THREE.Vector3() };
      T3.e.set((e.beta || 0) * d, (e.alpha || 0) * d, -(e.gamma || 0) * d, 'YXZ');
      T3.q.setFromEuler(T3.e).multiply(T3.q1).multiply(T3.q0.setFromAxisAngle(T3.z, -o));
      const r = T3.v.set(1, 0, 0).applyQuaternion(T3.q); vr.roll = Math.asin(Math.max(-1, Math.min(1, -r.y)));   // the eyes' line tipped: + to the right
      const f = T3.v.set(0, 0, -1).applyQuaternion(T3.q); vr.pitch = Math.asin(Math.max(-1, Math.min(1, f.y)));    // + looking up
      vr.q = true;
    }
  }
  function vrSay(txt, secs) { if (!vr.msg) return; vr.msg.textContent = txt; vr.msg.hidden = !txt; vr.msgT = secs || 0; }
  function vrTap() { if (st === 'play') launch(); else start(); }
  async function vrStart() {
    if (vr.on) return;
    try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission(); } catch (e) {}
    if (!vr.ui) {
      vr.ui = document.createElement('div'); vr.ui.className = 'rvlvr'; vr.ui.hidden = true;
      vr.ui.innerHTML = '<canvas></canvas><button class="vx"></button><p class="vm" hidden></p>';
      document.body.appendChild(vr.ui); vr.cv = vr.ui.querySelector('canvas'); vr.msg = vr.ui.querySelector('.vm');
      vr.ui.addEventListener('pointerdown', e => { if (e.target.closest('.vx')) return; e.preventDefault(); vrTap(); });
      vr.ui.querySelector('.vx').addEventListener('click', vrStop);
    }
    vr.ui.querySelector('.vx').textContent = '✕ ' + TX[lang].vrExit;
    addEventListener('deviceorientation', vrOrient);
    Object.assign(vr, { on: true, q: null, pp: null, cj: 1.2, t0: performance.now() });
    vr.ui.hidden = false; keys.clear(); hold.l = hold.r = false; ptr = null; fit();
    const de = document.documentElement, rq = de.requestFullscreen || de.webkitRequestFullscreen;
    try { if (rq && !(document.fullscreenElement || document.webkitFullscreenElement)) { const p = rq.call(de); p && p.catch && p.catch(() => {}); } } catch (e) {}
    try { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); p && p.catch && p.catch(() => {}); } catch (e) {}
    vrWake(true);
    const t = TX[lang]; vrSay(innerHeight > innerWidth ? t.vrRot : '', 8);
  }
  function vrStop() {
    if (!vr.on) return;
    vr.on = false; removeEventListener('deviceorientation', vrOrient); vrWake(false); vr.ui.hidden = true; vrSay(''); ptr = null;
    if (root.classList.contains('mob')) { try { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock('portrait'); p && p.catch && p.catch(() => {}); } catch (e) {} }
    fit();
  }
  async function vrWake(on) {
    try {
      if (on && navigator.wakeLock && !vr.lock) { vr.lock = await navigator.wakeLock.request('screen'); vr.lock.addEventListener('release', () => { vr.lock = null; }); }
      if (!on && vr.lock) { const l = vr.lock; vr.lock = null; await l.release(); }
    } catch (e) {}
  }
  document.addEventListener('visibilitychange', () => { if (vr.on && document.visibilityState === 'visible') vrWake(true); });
  function vrStep(dt) {
    if (vr.msgT > 0 && (vr.msgT -= dt) <= 0) vrSay('');
    if (!vr.q) return;
    // about 20 degrees of tilt reaches either end of the track
    const span = W / 2 - SIDE - pw / 2; ptr = W / 2 + Math.max(-1, Math.min(1, vr.roll / 0.35)) * span;
    // a quick nod upwards (from looking ahead or down) shoots, or starts
    vr.cj = Math.max(0, vr.cj - dt);
    if (vr.pp !== null) { const pv = (vr.pitch - vr.pp) / Math.max(dt, 1e-3); if (pv > 3.2 && vr.cj <= 0 && vr.pp < 0.6) { vr.cj = 0.9; vrTap(); } }
    vr.pp = vr.pitch;
  }
  function vrDraw() {
    const c = vr.cv, dpr = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    let ipd = 63; try { ipd = +localStorage.getItem('vimianzo-ipd') || 63; } catch (e) {}
    const d = Math.min(w / 2, ipd * VR_PXMM), ew = d;
    // each eye's board fits its half, a little inside, the same picture for both: it reads as a slate at arm's length
    const s = Math.min(ew * 0.94 / W, h * 0.94 / H), bw = W * s, bh = H * s;
    for (const cx0 of [w / 2 - d / 2, w / 2 + d / 2]) { g.drawImage(cv, cx0 - bw / 2, (h - bh) / 2, bw, bh); }
  }
  function open(o = {}) {
    if (!root) build();
    lang = TX[o.lang] ? o.lang : 'es'; onClose = o.onClose || null;
    st = 'intro'; level = 0; lives = 3; score = 0; tokens = []; bits = []; px = pxLast = W / 2; pv = 0; ptr = null; axis = 0; pw = 120;
    seed = 31; layBricks(); serve();
    root.hidden = false; el['.go'].hidden = false; texts(); if (window.Mando) Mando.enter(root, lang); fit();
    lastT = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    el['.go'].focus({ preventScroll: true });
  }
  function close() { if (!root || root.hidden) return; vrStop(); cancelAnimationFrame(raf); keys.clear(); if (window.Mando) Mando.exit(root); root.hidden = true; if (onClose) onClose(); }
  function setLang(l) { if (TX[l]) { lang = l; if (root && !root.hidden) texts(); } }
  window.Revolta = { open, close, setLang, get isOpen() { return !!root && !root.hidden; }, get state() { return { st, level, lives, score, left: bricks.length, px, arm: armSt, aim, balls: balls.map(b => [b.x, b.y, b.vx, b.vy, b.held]) }; } };
})();
