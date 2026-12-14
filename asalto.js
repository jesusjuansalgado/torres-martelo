// Asalto: the traditional European siege board game (public-domain rules), written from scratch for the model.
// Many attackers storm a fortress held by two captains. Here they are the irmandiños of the 1467 revolt, who took and
// pulled down the castle of Vimianzo, against its two captains. Opened from a door in Explore: Asalto.open({ lang, onClose }).
(function () {
  'use strict';
  const N = 7, OK = [], FORT = [];
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    OK[r * N + c] = (r >= 2 && r <= 4) || (c >= 2 && c <= 4);
    if (r <= 2 && c >= 2 && c <= 4) FORT.push(r * N + c);
  }
  const inFort = new Array(N * N).fill(false); FORT.forEach(i => (inFort[i] = true));
  const ORTH = [[-1, 0], [1, 0], [0, -1], [0, 1]], DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  // lines out of each point: orthogonal everywhere, diagonals only through the points where (row + col) is even
  const DIRS = [];
  for (let i = 0; i < N * N; i++) { const r = i / N | 0, c = i % N; DIRS[i] = (r + c) % 2 === 0 ? ORTH.concat(DIAG) : ORTH; }
  const at = (r, c) => (r >= 0 && r < N && c >= 0 && c < N && OK[r * N + c]) ? r * N + c : -1;
  const EMPTY = 0, REB = 1, OFF = 2, LIMIT = 40;          // LIMIT: moves the irmandiños have to take the fortress

  let START = [1 * N + 2, 1 * N + 4];   // the captains start inside, leaving the fortress's front row free: many first moves
  function initial() {
    const b = new Int8Array(N * N);
    for (let i = 0; i < N * N; i++) if (OK[i] && !inFort[i]) b[i] = REB;
    START.forEach(i => (b[i] = OFF));
    return { b, turn: REB, n: 0 };
  }
  // the moves of the side to play. A rebel: one step forward (towards the fortress, at the top) or sideways.
  // A captain: one step any way, or a chain of jumps over rebels; capturing is compulsory and a chain must be finished
  function moves(s) {
    const b = s.b, L = [];
    if (s.turn === REB) {
      for (let i = 0; i < N * N; i++) if (b[i] === REB) {
        const r = i / N | 0, c = i % N;
        for (const [dr, dc] of DIRS[i]) { if (dr > 0) continue; const j = at(r + dr, c + dc); if (j >= 0 && b[j] === EMPTY) L.push({ from: i, path: [j], caps: [] }); }
      }
      return L;
    }
    const caps = [];
    for (let i = 0; i < N * N; i++) if (b[i] === OFF) {
      const chain = (p, path, taken) => {
        const r = p / N | 0, c = p % N; let more = false;
        for (const [dr, dc] of DIRS[p]) {
          const m = at(r + dr, c + dc), t = at(r + 2 * dr, c + 2 * dc);
          if (m < 0 || t < 0 || b[m] !== REB || taken.includes(m) || (b[t] !== EMPTY && t !== i)) continue;
          more = true; chain(t, path.concat(t), taken.concat(m));
        }
        if (!more && taken.length) caps.push({ from: i, path, caps: taken });
      };
      chain(i, [], []);
    }
    if (caps.length) return caps.sort((a, b2) => b2.caps.length - a.caps.length);
    for (let i = 0; i < N * N; i++) if (b[i] === OFF) {
      const r = i / N | 0, c = i % N;
      for (const [dr, dc] of DIRS[i]) { const j = at(r + dr, c + dc); if (j >= 0 && b[j] === EMPTY) L.push({ from: i, path: [j], caps: [] }); }
    }
    return L;
  }
  function apply(s, m) {
    const b = s.b.slice(), who = b[m.from];
    b[m.from] = EMPTY; for (const k of m.caps) b[k] = EMPTY; b[m.path[m.path.length - 1]] = who;
    return { b, turn: s.turn === REB ? OFF : REB, n: s.n + 1 };
  }
  const count = (b, v) => { let n = 0; for (let i = 0; i < b.length; i++) if (b[i] === v) n++; return n; };
  // REB or OFF when the game is over, else 0 (and the moves, to save working them out twice)
  function outcome(s, L) {
    const b = s.b;
    if (count(b, REB) < FORT.length) return OFF;
    if (FORT.every(i => b[i] === REB)) return REB;
    if (!L.length) return s.turn === OFF ? REB : OFF;     // captains trapped / rebels stuck
    if (s.n >= 2 * LIMIT) return OFF;                    // help comes to the castle: the siege is lifted
    return 0;
  }
  // how good a position is for the rebels: their numbers first, then the fortress, their advance, few loose men, and
  // captains with little room
  function evaluate(s) {
    const b = s.b; let R = 0, F = 0, adv = 0, loose = 0, room = 0;
    for (let i = 0; i < N * N; i++) {
      if (b[i] === REB) { R++; if (inFort[i]) F++; adv += 6 - (i / N | 0); }
      else if (b[i] === OFF) {
        const r = i / N | 0, c = i % N;
        for (const [dr, dc] of DIRS[i]) {
          const m = at(r + dr, c + dc); if (m < 0) continue;
          if (b[m] === EMPTY) room++;
          else if (b[m] === REB) { const t = at(r + 2 * dr, c + 2 * dc); if (t >= 0 && b[t] === EMPTY) loose++; }
        }
      }
    }
    return 30 * R + 7 * F + 0.4 * adv - 1.2 * room - (s.turn === OFF ? 9 : 3) * loose;
  }
  // alpha-beta search, the rebels maximising; iterative deepening within a time budget
  function search(s, depth, a, bt, ply, t0, budget) {
    const L = moves(s), o = outcome(s, L);
    if (o) return o === REB ? 10000 - ply : -10000 + ply;
    if (depth === 0) return evaluate(s);
    if (performance.now() - t0 > budget) throw 0;
    if (s.turn === REB) {
      let v = -1e9;
      for (const m of L) { v = Math.max(v, search(apply(s, m), depth - 1, a, bt, ply + 1, t0, budget)); a = Math.max(a, v); if (a >= bt) break; }
      return v;
    }
    let v = 1e9;
    for (const m of L) { v = Math.min(v, search(apply(s, m), depth - 1, a, bt, ply + 1, t0, budget)); bt = Math.min(bt, v); if (a >= bt) break; }
    return v;
  }
  function best(s, budget) {
    const L = moves(s), t0 = performance.now(); let pick = L[0], ordered = L.slice();
    try {
      for (let d = 1; d <= 8; d++) {
        let bv = s.turn === REB ? -1e9 : 1e9, bm = ordered[0]; const sc = [];
        for (const m of ordered) {
          const v = search(apply(s, m), d - 1, -1e9, 1e9, 1, t0, budget) + Math.random() * 0.3;   // a little variety between equal moves
          sc.push([m, v]);
          if (s.turn === REB ? v > bv : v < bv) { bv = v; bm = m; }
        }
        pick = bm; ordered = sc.sort((x, y) => s.turn === REB ? y[1] - x[1] : x[1] - y[1]).map(x => x[0]);
        if (Math.abs(bv) > 9000) break;
      }
    } catch (e) { /* out of time: keep the deepest finished choice */ }
    return pick;
  }

  // ---------- texts ----------
  const TX = {
    es: { title: 'Asalto', sub: '1467: los irmandiños asaltan la fortaleza',
      intro: 'Un juego de tablero tradicional europeo: muchos atacantes asaltan una fortaleza defendida por dos capitanes. Aquí son los irmandiños de la revuelta de 1467, que tomaron y derribaron el castillo de Vimianzo, frente a sus dos capitanes.',
      rules: ['Los 24 irmandiños avanzan de un punto en un punto por las líneas, hacia la fortaleza (arriba) o de lado, nunca hacia atrás.',
        'Los 2 capitanes se mueven un punto en cualquier dirección, o capturan saltando sobre un irmandiño vecino al punto libre de detrás; pueden encadenar varios saltos. Capturar es obligatorio.',
        'Ganan los irmandiños si ocupan los 9 puntos de la fortaleza o si encierran a los dos capitanes sin movimiento.',
        'Ganan los capitanes si capturan tantos irmandiños que quedan menos de 9, si los irmandiños ya no pueden moverse o si pasan 40 movimientos de los irmandiños sin que tomen la fortaleza: llegan refuerzos y se levanta el asedio.',
        'Las diagonales solo valen donde están dibujadas.'],
      goalR: 'Tu objetivo: llena los 9 puntos del castillo (el cuadro de arriba) en 40 movimientos. Aro verde: pieza que puedes mover. Aro rojo: pieza que un capitán puede capturar.',
      goalO: 'Tu objetivo: captura irmandiños saltando sobre ellos y aguanta 40 movimientos sin que llenen el castillo. Aro verde: capitán que puedes mover.',
      stuck: 'Esa pieza no puede moverse ahora: elige una con aro verde.',
      reb: 'Jugar con los irmandiños', off: 'Jugar con los capitanes', choose: '¿Con quién juegas?',
      you: 'Tu turno: elige una pieza y luego su destino', think: 'El rival piensa…', must: 'Tienes que capturar', cont: 'Sigue saltando',
      rebWin: 'Los irmandiños toman la fortaleza.', offWin: 'Los capitanes resisten el asalto.', won: '¡Has ganado!', lost: 'Has perdido.',
      cnt: (r, f, m) => `Irmandiños: ${r} · en la fortaleza: ${f}/9 · movimiento ${m}/40`, again: 'Nueva partida', rulesB: 'Reglas', close: 'Cerrar',
      lRebs: 'irmandiño', lOff: 'capitán', lPt: 'punto' },
    gl: { title: 'Asalto', sub: '1467: os irmandiños asaltan a fortaleza',
      intro: 'Un xogo de taboleiro tradicional europeo: moitos atacantes asaltan unha fortaleza defendida por dous capitáns. Aquí son os irmandiños da revolta de 1467, que tomaron e derrubaron o castelo de Vimianzo, fronte aos seus dous capitáns.',
      rules: ['Os 24 irmandiños avanzan dun punto en punto polas liñas, cara á fortaleza (arriba) ou de lado, nunca cara atrás.',
        'Os 2 capitáns móvense un punto en calquera dirección, ou capturan saltando sobre un irmandiño veciño ao punto libre de detrás; poden encadear varios saltos. Capturar é obrigatorio.',
        'Gañan os irmandiños se ocupan os 9 puntos da fortaleza ou se encerran os dous capitáns sen movemento.',
        'Gañan os capitáns se capturan tantos irmandiños que quedan menos de 9, se os irmandiños xa non poden moverse ou se pasan 40 movementos dos irmandiños sen que tomen a fortaleza: chegan reforzos e levántase o asedio.',
        'As diagonais só valen onde están debuxadas.'],
      goalR: 'O teu obxectivo: enche os 9 puntos do castelo (o cadro de arriba) en 40 movementos. Aro verde: peza que podes mover. Aro vermello: peza que un capitán pode capturar.',
      goalO: 'O teu obxectivo: captura irmandiños saltando sobre eles e aguanta 40 movementos sen que enchan o castelo. Aro verde: capitán que podes mover.',
      stuck: 'Esa peza non pode moverse agora: escolle unha con aro verde.',
      reb: 'Xogar cos irmandiños', off: 'Xogar cos capitáns', choose: 'Con quen xogas?',
      you: 'A túa quenda: escolle unha peza e logo o seu destino', think: 'O rival pensa…', must: 'Tes que capturar', cont: 'Segue saltando',
      rebWin: 'Os irmandiños toman a fortaleza.', offWin: 'Os capitáns resisten o asalto.', won: 'Gañaches!', lost: 'Perdiches.',
      cnt: (r, f, m) => `Irmandiños: ${r} · na fortaleza: ${f}/9 · movemento ${m}/40`, again: 'Nova partida', rulesB: 'Regras', close: 'Pechar',
      lRebs: 'irmandiño', lOff: 'capitán', lPt: 'punto' },
    en: { title: 'Asalto', sub: '1467: the irmandiños storm the fortress',
      intro: 'A traditional European board game: many attackers storm a fortress held by two captains. Here they are the irmandiños of the 1467 revolt, who took and pulled down the castle of Vimianzo, against its two captains.',
      rules: ['The 24 irmandiños move one point at a time along the lines, towards the fortress (at the top) or sideways, never back.',
        'The 2 captains move one point in any direction, or capture by jumping over a neighbouring irmandiño onto the empty point beyond; they can chain several jumps. Capturing is compulsory.',
        'The irmandiños win if they fill all 9 points of the fortress, or if they trap both captains so they cannot move.',
        'The captains win if they capture so many irmandiños that fewer than 9 are left, if the irmandiños can no longer move, or if 40 irmandiño moves go by without the fortress falling: help arrives and the siege is lifted.',
        'Diagonals only count where they are drawn.'],
      goalR: 'Your goal: fill the 9 points of the castle (the square at the top) within 40 moves. Green ring: a piece you can move. Red ring: a piece a captain can capture.',
      goalO: 'Your goal: capture irmandiños by jumping over them, and hold out for 40 moves without them filling the castle. Green ring: a captain you can move.',
      stuck: 'That piece cannot move now: pick one with a green ring.',
      reb: 'Play the irmandiños', off: 'Play the captains', choose: 'Which side do you play?',
      you: 'Your turn: pick a piece, then where it goes', think: 'Your opponent is thinking…', must: 'You must capture', cont: 'Keep jumping',
      rebWin: 'The irmandiños take the fortress.', offWin: 'The captains hold out against the assault.', won: 'You win!', lost: 'You lose.',
      cnt: (r, f, m) => `Irmandiños: ${r} · in the fortress: ${f}/9 · move ${m}/40`, again: 'New game', rulesB: 'Rules', close: 'Close',
      lRebs: 'irmandiño', lOff: 'captain', lPt: 'point' }
  };

  // ---------- page ----------
  const css = `
.asg{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:#0b1214cc;padding:12px;font:16px/1.45 "Alegreya Sans",system-ui,sans-serif}
.asg[hidden],.asg [hidden]{display:none!important}
.asg .card{width:min(96vw,560px);max-height:96vh;overflow:auto;background:#efe8da;color:#1d1f20;border-radius:14px;padding:16px 18px 14px;box-shadow:0 10px 40px #0008}
.asg h2{font-family:"Alegreya SC",Georgia,serif;font-size:30px;margin:0;line-height:1.05}
.asg .sub{margin:2px 0 8px;color:#6b4a2e;font-weight:500}
.asg .intro{margin:0 0 6px;font-size:14.5px;line-height:1.35}
.asg ul{margin:0 0 8px;padding-left:20px;font-size:14.5px}.asg ul[hidden]{display:none}
.asg .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:6px 0}
.asg button{font:inherit;font-weight:500;min-height:40px;padding:0 14px;border-radius:999px;border:1.5px solid #2c3a3c;background:#fff8;color:#1d1f20;cursor:pointer}
.asg button.pri{background:#b5573a;border-color:#b5573a;color:#fff}
.asg button:focus-visible{outline:3px solid #1f9d55;outline-offset:2px}
.asg svg{display:block;width:100%;max-height:max(240px,calc(96vh - 290px));margin:4px auto;touch-action:manipulation;user-select:none}
.asg .goal{margin:0 0 4px;padding:6px 10px;border-radius:8px;background:#fff8;border-left:4px solid #1f9d55;font-size:14.5px;line-height:1.35}
.asg .st{text-align:center;font-weight:700;min-height:1.45em;margin:2px 0}
.asg .cnt{text-align:center;font-size:14px;color:#4a4a44}
.asg .pt{cursor:pointer}`;
  let root, svg, el = {}, lang = 'es', onClose = null, S = null, human = REB, sel = -1, part = null, busy = false, last = null, over = 0, timer = null;
  const NS = 'http://www.w3.org/2000/svg', X = c => 50 + c * 100, Y = r => 50 + r * 100;
  const mk = (tag, at2, parent) => { const e = document.createElementNS(NS, tag); for (const k in at2) e.setAttribute(k, at2[k]); if (parent) parent.appendChild(e); return e; };

  function build() {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    root = document.createElement('div'); root.className = 'asg'; root.hidden = true;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'asgT');
    root.innerHTML = `<div class="card"><h2 id="asgT"></h2><p class="sub"></p><p class="intro"></p><ul></ul><p class="goal" hidden></p>
      <div class="row pick"><span class="ch"></span><button class="pri" data-side="1"></button><button data-side="2"></button></div>
      <svg viewBox="0 0 700 700" role="img"></svg><p class="st" aria-live="polite"></p><p class="cnt"></p>
      <div class="row"><button data-a="new"></button><button data-a="rules" aria-expanded="false"></button><button data-a="close"></button></div></div>`;
    document.body.appendChild(root);
    svg = root.querySelector('svg');
    ['h2', '.sub', '.intro', 'ul', '.goal', '.pick', '.ch', '.st', '.cnt'].forEach(q => (el[q] = root.querySelector(q)));
    root.querySelectorAll('[data-side]').forEach(b => b.addEventListener('click', () => start(+b.dataset.side)));
    root.querySelector('[data-a=new]').addEventListener('click', () => { el['.pick'].hidden = false; el.ul.hidden = false; el['.goal'].hidden = true; reset(); });
    root.querySelector('[data-a=rules]').addEventListener('click', e => { const u = el.ul; u.hidden = !u.hidden; e.currentTarget.setAttribute('aria-expanded', !u.hidden); });
    root.querySelector('[data-a=close]').addEventListener('click', close);
    root.addEventListener('click', e => { if (e.target === root) close(); });
    svg.addEventListener('click', e => { const t = e.target.closest('[data-i]'); if (t) tap(+t.dataset.i); });
    // while open, the keys are the game's: nothing reaches the 3D view behind it
    addEventListener('keydown', e => { if (root.hidden) return; if (e.key === 'Escape') { e.preventDefault(); close(); } e.stopPropagation(); }, true);
    addEventListener('keyup', e => { if (!root.hidden) e.stopPropagation(); }, true);
  }
  function texts() {
    const t = TX[lang]; root.setAttribute('lang', lang);
    el.h2.textContent = t.title; el['.sub'].textContent = t.sub; el['.intro'].textContent = t.intro;
    el.ul.innerHTML = ''; t.rules.forEach(r => { const li = document.createElement('li'); li.textContent = r; el.ul.appendChild(li); });
    el['.ch'].textContent = t.choose;
    root.querySelector('[data-side="1"]').textContent = t.reb; root.querySelector('[data-side="2"]').textContent = t.off;
    root.querySelector('[data-a=new]').textContent = t.again; root.querySelector('[data-a=rules]').textContent = t.rulesB; root.querySelector('[data-a=close]').textContent = t.close;
    svg.setAttribute('aria-label', t.title + ' — ' + t.sub); goal();
    status();
  }
  function goal() { el['.goal'].textContent = TX[lang][human === REB ? 'goalR' : 'goalO']; }
  function reset() { clearTimeout(timer); S = initial(); sel = -1; part = null; busy = false; last = null; over = 0; draw(); status(); }
  function start(side) { human = side; el['.pick'].hidden = true; el.ul.hidden = true; el['.goal'].hidden = false; goal(); reset(); if (human !== S.turn) ai(); }

  function legalFor(i) {          // the moves the human may make with the piece at i (inside a chain: only its rest)
    if (part) return moves({ b: part.base, turn: OFF }).filter(m => m.from === part.from && part.path.every((p, k) => m.path[k] === p) && m.path.length > part.path.length);
    return moves(S).filter(m => m.from === i);
  }
  function tap(i) {
    if (busy || over || !S || S.turn !== human || !el['.pick'].hidden) return;
    const cur = part ? part.at : sel;
    if (cur >= 0) {
      const L = legalFor(cur), k = part ? part.path.length : 0, go = L.filter(m => m.path[k] === i);
      if (go.length) {
        if (part || go[0].caps.length) {                       // a jump: take it, then see if the chain goes on
          const p = part || { from: cur, path: [], caps: [], at: cur, base: S.b.slice() };
          const m0 = go[0], mid = m0.caps[k];
          S.b[p.at] = EMPTY; S.b[mid] = EMPTY; S.b[i] = OFF;
          p.path.push(i); p.caps.push(mid); p.at = i; part = p;
          const done = go.some(m => m.path.length === p.path.length);
          if (done) { const b = S.b; S = { b, turn: REB, n: S.n + 1 }; last = { from: p.from, path: p.path.slice() }; part = null; sel = -1; after(); return; }
          draw(); status(TX[lang].cont); return;
        }
        S = apply(S, go[0]); last = { from: cur, path: go[0].path }; sel = -1; after(); return;
      }
      if (part) return;                                         // in the middle of a chain: only its next jump
    }
    const mine = S.b[i] === human && moves(S).some(m => m.from === i);
    sel = mine ? i : -1; draw(); status(S.b[i] === human && !mine ? TX[lang].stuck : undefined);
  }
  function after() {
    draw();
    const o = outcome(S, moves(S));
    if (o) { over = o; status(); return; }
    status(); if (S.turn !== human) ai();
  }
  function ai() {
    busy = true; status();
    timer = setTimeout(() => {
      const m = best(S, S.turn === REB ? 150 : 450), from = m.from, who = S.b[from]; let k = 0;   // the rebels, who have the easier game, think less; who: the moving piece, read once (after the first jump its square is empty)
      const step = () => {                                      // show a chain of jumps one at a time
        const b = S.b, prev = k ? m.path[k - 1] : from;
        b[prev] = EMPTY; if (m.caps[k] !== undefined) b[m.caps[k]] = EMPTY; b[m.path[k]] = who; k++;
        last = { from, path: m.path.slice(0, k) }; draw();
        if (k < m.path.length) { timer = setTimeout(step, 420); return; }
        S = { b, turn: S.turn === REB ? OFF : REB, n: S.n + 1 }; busy = false; after();
      };
      step();
    }, 380);
  }
  function status(extra) {
    if (!S) return;
    const t = TX[lang], b = S.b;
    let msg;
    if (over) msg = (over === REB ? t.rebWin : t.offWin) + ' ' + (over === human ? t.won : t.lost);
    else if (!el['.pick'].hidden) msg = '';
    else if (busy || S.turn !== human) msg = t.think;
    else if (extra) msg = extra;
    else msg = human === OFF && moves(S).some(m => m.caps.length) ? t.must : t.you;
    el['.st'].textContent = msg;
    el['.cnt'].textContent = t.cnt(count(b, REB), FORT.filter(i => b[i] === REB).length, Math.min(LIMIT, Math.ceil(S.n / 2)));
  }
  function draw() {
    svg.innerHTML = '';
    const t = TX[lang];
    // the fortress: a paved, walled square at the top
    mk('rect', { x: X(2) - 42, y: Y(0) - 42, width: 284, height: 284, rx: 10, fill: '#c9bfae', stroke: '#6b5a44', 'stroke-width': 6 }, svg);
    for (let k = 0; k < 7; k++) mk('rect', { x: X(2) - 46 + k * 47, y: Y(0) - 58, width: 26, height: 18, fill: '#6b5a44' }, svg);   // merlons
    // the lines
    for (let i = 0; i < N * N; i++) if (OK[i]) {
      const r = i / N | 0, c = i % N;
      for (const [dr, dc] of DIRS[i]) { if (dr < 0 || (dr === 0 && dc < 0)) continue; const j = at(r + dr, c + dc); if (j < 0) continue;
        mk('line', { x1: X(c), y1: Y(r), x2: X(c + dc), y2: Y(r + dr), stroke: '#5a4a38', 'stroke-width': 4, 'stroke-linecap': 'round' }, svg); }
    }
    // the last move
    if (last) { let p = last.from; for (const q of last.path) { mk('line', { x1: X(p % N), y1: Y(p / N | 0), x2: X(q % N), y2: Y(q / N | 0), stroke: '#e8b33a', 'stroke-width': 9, 'stroke-linecap': 'round', opacity: 0.8 }, svg); p = q; } }
    const cur = part ? part.at : sel, targets = new Set(), can = new Set(), risk = new Set();
    if (S && !over && !busy && S.turn === human && el['.pick'].hidden && !part) moves(S).forEach(m => can.add(m.from));
    if (S && !over && human === REB) for (const m of moves({ b: S.b, turn: OFF })) m.caps.forEach(k => risk.add(k));   // the captains' threats
    if (cur >= 0) { const k = part ? part.path.length : 0; legalFor(cur).forEach(m => targets.add(m.path[k])); }
    for (let i = 0; i < N * N; i++) if (OK[i]) {
      const r = i / N | 0, c = i % N, v = S ? S.b[i] : 0, g = mk('g', { 'data-i': i, class: 'pt' }, svg);
      mk('circle', { cx: X(c), cy: Y(r), r: 46, fill: 'transparent' }, g);
      if (v === EMPTY) mk('circle', { cx: X(c), cy: Y(r), r: 9, fill: '#5a4a38' }, g);
      if (v === REB) {   // an irmandiño: a peasant's brown hood
        mk('circle', { cx: X(c), cy: Y(r), r: 31, fill: '#b98a52', stroke: '#3b2a17', 'stroke-width': 5 }, g);
        mk('path', { d: `M${X(c) - 13} ${Y(r) + 14} Q${X(c)} ${Y(r) - 26} ${X(c) + 13} ${Y(r) + 14} Z`, fill: '#5e3f22' }, g);
      }
      if (v === OFF) {   // a captain: red with a gold cross
        mk('circle', { cx: X(c), cy: Y(r), r: 34, fill: '#8a2418', stroke: '#e7c66a', 'stroke-width': 6 }, g);
        mk('path', { d: `M${X(c) - 5} ${Y(r) - 20}h10v15h15v10h-15v15h-10v-15h-15v-10h15z`, fill: '#e7c66a' }, g);
      }
      if (risk.has(i)) mk('circle', { cx: X(c), cy: Y(r), r: 41, fill: 'none', stroke: '#d62828', 'stroke-width': 6 }, g);
      else if (can.has(i) && i !== cur) mk('circle', { cx: X(c), cy: Y(r), r: 41, fill: 'none', stroke: '#1f9d55', 'stroke-width': 4, 'stroke-dasharray': '10 6' }, g);
      if (i === cur) mk('circle', { cx: X(c), cy: Y(r), r: 40, fill: 'none', stroke: '#1f9d55', 'stroke-width': 7 }, g);
      if (targets.has(i)) mk('circle', { cx: X(c), cy: Y(r), r: 17, fill: '#1f9d55', opacity: 0.85 }, g);
      const lab = v === REB ? t.lRebs : v === OFF ? t.lOff : t.lPt; g.setAttribute('aria-label', `${lab} ${r + 1}-${c + 1}`);
    }
  }
  function open(o = {}) {
    if (!root) build();
    lang = TX[o.lang] ? o.lang : 'es'; onClose = o.onClose || null;
    root.hidden = false; el['.pick'].hidden = false; el.ul.hidden = false; el['.goal'].hidden = true; texts(); reset();
    root.querySelector('[data-side="1"]').focus();
  }
  function close() { if (!root || root.hidden) return; clearTimeout(timer); busy = false; root.hidden = true; if (onClose) onClose(); }
  function setLang(l) { if (TX[l]) { lang = l; if (root && !root.hidden) { texts(); draw(); } } }
  window.Asalto = { open, close, setLang, get isOpen() { return !!root && !root.hidden; }, _t: { setStart: v => (START = v), setState: (v, h) => { S = v; human = h; el['.pick'].hidden = true; over = 0; part = null; sel = -1; draw(); status(); if (S.turn !== human) ai(); }, initial, moves, apply, outcome, best } };
})();
