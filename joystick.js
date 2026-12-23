// joystick.js (window.Mando): touch controls shared by the mini-games.
// On a touch screen a game opens full screen (landscape where the browser allows it), its
// text becomes a panel over the board between rounds, and while playing the left of the
// screen is a floating thumb-stick (it appears where the thumb lands and follows it) and
// the right holds the game's action button. Keyboard and mouse play is unchanged.
(() => {
  const forced = /[?&]touch=1/.test(location.search);
  let touch = forced || matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && matchMedia('(hover: none)').matches);
  const TX = {
    es: { rot: 'Gira el teléfono para jugar a pantalla completa', tall: 'Pon el teléfono en vertical para jugar a pantalla completa', close: 'Cerrar', vr: '👓 Visor 3D', vx: 'Salir', vrot: 'Pon el teléfono en horizontal dentro del visor',
      h: { x: 'Inclina la cabeza para moverte · toca o cabecea arriba: acción', y: 'Mira arriba o abajo para moverte · toca o cabecea arriba: acción', '4': 'Inclina la cabeza o mira arriba/abajo para moverte · toca: acción', pads: 'Inclina la cabeza para mover la catapulta · toca o cabecea arriba: disparar' },
      go: 'Toca o cabecea hacia arriba para empezar · mira abajo para salir', out: 'Saliendo…' },
    gl: { rot: 'Xira o teléfono para xogar a pantalla completa', tall: 'Pon o teléfono en vertical para xogar a pantalla completa', close: 'Pechar', vr: '👓 Visor 3D', vx: 'Saír', vrot: 'Pon o teléfono en horizontal dentro do visor',
      h: { x: 'Inclina a cabeza para moverte · toca ou cabecea arriba: acción', y: 'Mira arriba ou abaixo para moverte · toca ou cabecea arriba: acción', '4': 'Inclina a cabeza ou mira arriba/abaixo para moverte · toca: acción', pads: 'Inclina a cabeza para mover a catapulta · toca ou cabecea arriba: disparar' },
      go: 'Toca ou cabecea cara arriba para comezar · mira abaixo para saír', out: 'Saíndo…' },
    en: { rot: 'Turn your phone sideways to play full screen', tall: 'Hold your phone upright to play full screen', close: 'Close', vr: '👓 3D viewer', vx: 'Leave', vrot: 'Put the phone sideways in the viewer',
      h: { x: 'Tilt your head to move · tap or nod up: action', y: 'Look up or down to move · tap or nod up: action', '4': 'Tilt your head or look up/down to move · tap: action', pads: 'Tilt your head to roll the catapult · tap or nod up: shoot' },
      go: 'Tap or nod upwards to start · look down to leave', out: 'Leaving…' }
  };
  let css = `
.mob:not(.desk) .mmenu .keys{display:none}
.desk .mhud .mzone,.desk .mrot,.desk .mvrb{display:none!important}
.desk .mmenu .keys{display:block!important;margin:8px 0 0}
.desk.tall .card{justify-content:center!important;padding:0!important}
.desk.tall canvas{height:100vh!important;height:100dvh!important;width:auto!important;aspect-ratio:3/5!important;max-height:100dvh}
.mob{padding:0!important;background:#000!important;place-items:stretch!important}
.mob .card{position:relative;width:100vw!important;height:100vh;height:100dvh;max-height:none!important;border-radius:0!important;padding:0!important;margin:0;background:#000!important;box-shadow:none!important;overflow:hidden!important;display:flex;flex-direction:column;align-items:center;justify-content:center}
.mob canvas{width:min(100vw,calc(100dvh * 16 / 9))!important;min-width:0!important;max-height:100dvh;border-radius:0!important;margin:0!important;flex:none}
.mob .card>.row,.mob .card>.keys{display:none!important}
.mob .mmenu{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,560px);max-height:92dvh;overflow:auto;background:#efe8daf2;color:#1d1f20;border-radius:14px;padding:12px 18px 14px;box-shadow:0 10px 40px #000a;z-index:3}
.mob .mmenu .row{display:flex!important;gap:10px;justify-content:center;margin:8px 0 0}
.mob .mmenu button{min-height:48px;font-size:18px}
.mob .mmenu .intro{font-size:15px}
.mob.playing .mmenu{display:none}
.mob .mmenu .pad,.mob .mmenu .jb{display:none!important}
.mob.after .mmenu{top:auto;bottom:calc(10px + env(safe-area-inset-bottom));transform:translateX(-50%);width:auto;padding:8px 12px;background:#efe8dacc}
.mob.after .mmenu>:not(.row){display:none}
.mob.after .mmenu .row{margin:0}
.mob:not(.playing) .mzone{display:none}
.mhud .mzone{position:absolute;top:0;bottom:0;touch-action:none;user-select:none;-webkit-user-select:none;z-index:2}
.mhud .mz-stick{left:0;width:58%}
.mhud .mz-act{right:0;width:42%}
.mhud .mz-stick.full{width:100%}
.mhud .mz-tap{left:0;right:0}
.mhud .mpad{top:auto;bottom:calc(34px + env(safe-area-inset-bottom));width:96px;height:96px;border-radius:50%;display:grid;place-items:center;font-size:40px;color:#fff;background:radial-gradient(circle at 40% 35%,#ffffff40,#ffffff18 70%);border:3px solid #fff8;box-shadow:0 4px 14px #0007;z-index:3}
.mhud .mpad.l{left:calc(8px + env(safe-area-inset-left))}.mhud .mpad.r{right:calc(8px + env(safe-area-inset-right))}
.mhud .mpad.on{background:radial-gradient(circle at 40% 35%,#f3c40fcc,#b5573acc 70%)}
.mhud .mbase{position:absolute;width:132px;height:132px;margin:-66px 0 0 -66px;border-radius:50%;background:radial-gradient(circle,#fff1 40%,#fff3 70%,#fff0 72%);border:2px solid #fff7;box-shadow:0 0 0 1px #0003 inset;opacity:.35;transition:opacity .15s;pointer-events:none}
.mhud .mbase.on{opacity:.95;transition:none}
.mhud .mbase.max{border-color:#f3c40f;box-shadow:0 0 16px #f3c40faa}
.mhud .mknob{position:absolute;left:50%;top:50%;width:62px;height:62px;margin:-31px 0 0 -31px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fffe,#d9cfbcdd 60%,#a99f8cdd);box-shadow:0 3px 10px #0007}
.mhud .mbase i{position:absolute;width:0;height:0;border:7px solid transparent;opacity:.8}
.mhud .mbase i.u{left:59px;top:5px;border-bottom-color:#fff}.mhud .mbase i.d{left:59px;bottom:5px;border-top-color:#fff}
.mhud .mbase i.l{top:59px;left:5px;border-right-color:#fff}.mhud .mbase i.r{top:59px;right:5px;border-left-color:#fff}
.mhud .mbtn{position:absolute;right:calc(26px + env(safe-area-inset-right));bottom:calc(30px + env(safe-area-inset-bottom));width:92px;height:92px;border-radius:50%;display:grid;place-items:center;font-size:40px;line-height:1;background:radial-gradient(circle at 40% 35%,#e07a58ee,#b5573aee 60%,#8a3f28ee);border:3px solid #fff8;box-shadow:0 4px 14px #0008;color:#fff;pointer-events:none;transition:transform .06s}
.mhud .mbtn.on{transform:scale(.9);filter:brightness(1.15)}
.mhud .mx{position:absolute;top:calc(8px + env(safe-area-inset-top));right:calc(10px + env(safe-area-inset-right));z-index:4;width:44px;height:44px;min-height:0!important;padding:0!important;border-radius:50%!important;border:2px solid #fff8!important;background:#0007!important;color:#fff!important;font-size:22px!important;line-height:1}
.mob .mrot{display:none;color:#f3efe6;font-size:15px;text-align:center;padding:10px 16px;opacity:.85}
@media (orientation:portrait){.mob:not(.tall) .mrot{display:block}}
.mob.tall .card{justify-content:flex-start;padding-top:calc(56px + env(safe-area-inset-top))!important;overflow-y:auto!important}
.mob.tall.playing .card{overflow:hidden!important}
.mob.tall canvas{width:auto!important;height:calc(100dvh - 230px)!important;aspect-ratio:auto!important}
.mob.tall.playing .card{padding:0!important;justify-content:center}
.mob.tall.playing canvas{height:100dvh!important}
.mob.tall .mmenu,.mob.tall.after .mmenu{position:static;transform:none;width:auto;max-width:min(560px,calc(100vw - 20px));max-height:none;overflow:visible;margin:10px 10px calc(16px + env(safe-area-inset-bottom));flex:none}
@media (orientation:landscape){.mob.tall .card{padding-top:calc(8px + env(safe-area-inset-top))!important}.mob.tall:not(.playing) canvas{height:calc(100dvh - 16px)!important}.mob.tall:not(.playing) .mrot{display:none!important}.mob.tall:not(.playing) .card{flex-direction:row;align-items:flex-start;justify-content:center;gap:12px;padding-right:64px!important}.mob.tall .mmenu,.mob.tall.after .mmenu{margin:0 0 calc(16px + env(safe-area-inset-bottom));max-width:min(460px,calc(100vw - 100dvh * 3 / 5 - 90px))}}
@media (orientation:landscape){.mob.tall .mrot{display:block;position:absolute;left:0;top:50%;width:calc(50vw - 100dvh * 3 / 10);transform:translateY(-50%)}}`;
  css += `
.mvr{position:fixed;inset:0;z-index:1000;background:#000;touch-action:none;user-select:none;-webkit-user-select:none}.mvr[hidden]{display:none}
.mvr canvas{position:absolute;inset:0;width:100%;height:100%}
.mvr .vx{position:absolute;top:calc(6px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);min-height:38px;padding:0 14px;border-radius:999px;border:1px solid #fff6;background:#0008;color:#fff;font:500 15px system-ui,sans-serif}
.mvr .vm{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);max-width:80vw;margin:0;padding:8px 14px;border-radius:10px;background:#000c;color:#fff;font:16px/1.3 system-ui,sans-serif;text-align:center}
.mvr .vm[hidden]{display:none}
.mmenu .mvrb{background:#2c3a3c!important;color:#fff!important}`;
  let styled = false;
  const style = () => { if (styled) return; styled = true; const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); };
  const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

  // the floating stick: o.mode '4' (four directions), 'x' or 'y' (one axis, analog), o.onDir(d|null), o.onAxis(x, y), o.repeat ms
  function stick(zone, o) {
    const R = 52, DEAD = 13;
    const base = document.createElement('div'); base.className = 'mbase';
    base.innerHTML = (o.mode === '4' || o.mode === 'xy' ? '<i class="u"></i><i class="d"></i><i class="l"></i><i class="r"></i>' : o.mode === 'x' ? '<i class="l"></i><i class="r"></i>' : '<i class="u"></i><i class="d"></i>') + '<div class="mknob"></div>';
    zone.appendChild(base);
    const knob = base.querySelector('.mknob');
    let id = null, ox = 0, oy = 0, dir = null, rep = 0;
    const rest = () => { const r = zone.getBoundingClientRect(); ox = Math.min(110, r.width * 0.3); oy = r.height - (zone.closest('.tall') ? 84 : Math.min(110, r.height * 0.3)); place(); knob.style.transform = ''; };
    const place = () => { base.style.left = ox + 'px'; base.style.top = oy + 'px'; };
    const setDir = d => {
      if (d === dir || (d && dir && d[0] === dir[0] && d[1] === dir[1])) return;
      dir = d; clearTimeout(rep);
      if (d) buzz(6);
      o.onDir && o.onDir(d);
      if (d && o.repeat) { const again = () => { if (dir === d) { o.onDir(d); rep = setTimeout(again, o.repeat); } }; rep = setTimeout(again, o.repeat * 1.6); }
    };
    const move = (x, y) => {
      let dx = x - ox, dy = y - oy; if (o.mode === 'x') dy = 0; if (o.mode === 'y') dx = 0;
      const L = Math.hypot(dx, dy);
      if (L > R) { ox += dx * (1 - R / L); oy += dy * (1 - R / L); dx *= R / L; dy *= R / L; place(); }   // the stick follows a thumb that keeps going
      knob.style.transform = `translate(${dx}px,${dy}px)`;
      const n = Math.min(1, Math.max(0, (Math.hypot(dx, dy) - DEAD) / (R - DEAD)));
      const ax = L ? dx / Math.hypot(dx, dy) * n : 0, ay = L ? dy / Math.hypot(dx, dy) * n : 0;
      base.classList.toggle('max', n > 0.96);   // pushed to the rim
      o.onAxis && o.onAxis(ax, ay);
      if (o.mode === '4') {
        if (Math.hypot(dx, dy) < DEAD) return setDir(null);
        // favour the direction already held a little, so a thumb near a diagonal does not flicker
        const hx = Math.abs(dx) * (dir && dir[0] ? 1.25 : 1), hy = Math.abs(dy) * (dir && dir[1] ? 1.25 : 1);
        setDir(hx > hy ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
      }
    };
    const pos = e => { const r = zone.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    zone.addEventListener('pointerdown', e => {
      if (id !== null) return; e.preventDefault(); id = e.pointerId; try { zone.setPointerCapture(id); } catch (er) {}
      [ox, oy] = pos(e); place(); base.classList.add('on'); knob.style.transform = '';
    });
    zone.addEventListener('pointermove', e => { if (e.pointerId === id) { e.preventDefault(); move(...pos(e)); } });
    const up = e => { if (e.pointerId !== id) return; id = null; base.classList.remove('on', 'max'); setDir(null); o.onAxis && o.onAxis(0, 0); rest(); };
    zone.addEventListener('pointerup', up); zone.addEventListener('pointercancel', up);
    return { rest, release: () => { if (id !== null) up({ pointerId: id }); } };
  }

  // o: { stick: {mode, onDir, onAxis, repeat}, action: {icon, label, onDown, onUp}, menuSel: [...], tall: a portrait board,
  //      pads: {on(side 'l'|'r', down), tap()} two edge buttons in place of the stick and the action button }
  function attach(root, o) { root._mandoCfg = o; }
  function build(root, o) {
    style();
    const card = root.querySelector('.card'), go = root.querySelector('.go'), close = root.querySelector('.close');
    // the title, intro and start/close buttons move into a panel over the board
    const menu = document.createElement('div'); menu.className = 'mmenu';
    ['h2', '.sub', '.intro'].forEach(q => { const n = card.querySelector(':scope > ' + q); if (n) menu.appendChild(n); });
    const row = go.parentNode; if (!row.contains(close)) row.appendChild(close); menu.appendChild(row); card.appendChild(menu);
    { const kk = card.querySelector(':scope > .keys'); if (kk) menu.insertBefore(kk, row); }   // the keyboard hints, shown in the panel on a computer
    const vb = document.createElement('button'); vb.className = 'mvrb'; vb.hidden = !window.DeviceOrientationEvent; row.insertBefore(vb, close);
    vb.addEventListener('click', () => VR.start(root));
    const rot = document.createElement('p'); rot.className = 'mrot'; card.appendChild(rot);
    const hud = document.createElement('div'); hud.className = 'mhud';
    let zs = null, za = null, btn = null;
    if (o.pads) {
      // two big buttons low on either edge, where the thumbs holding the phone already are: ◀ on the left, ▶ on the
      // right; a tap anywhere else is the game's action
      const zt = document.createElement('div'); zt.className = 'mzone mz-tap'; hud.appendChild(zt);
      zt.addEventListener('pointerdown', e => { e.preventDefault(); buzz(8); o.pads.tap && o.pads.tap(); });
      for (const [side, icon] of [['l', '◀'], ['r', '▶']]) {
        const b = document.createElement('div'); b.className = 'mzone mpad ' + side; b.textContent = icon; b.setAttribute('aria-hidden', 'true'); hud.appendChild(b);
        const ids = new Set();
        b.addEventListener('pointerdown', e => { e.preventDefault(); ids.add(e.pointerId); try { b.setPointerCapture(e.pointerId); } catch (er) {} b.classList.add('on'); buzz(6); o.pads.on(side, true); });
        const up = e => { if (!ids.delete(e.pointerId)) return; if (!ids.size) { b.classList.remove('on'); o.pads.on(side, false); } };
        b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
      }
    } else {
    zs = document.createElement('div'); zs.className = 'mzone mz-stick' + (o.action ? '' : ' full'); hud.appendChild(zs);
    }
    if (o.action && !o.pads) {
      za = document.createElement('div'); za.className = 'mzone mz-act';
      btn = document.createElement('div'); btn.className = 'mbtn'; btn.textContent = o.action.icon; btn.setAttribute('aria-hidden', 'true');
      za.appendChild(btn); hud.appendChild(za);
      const ids = new Set();
      za.addEventListener('pointerdown', e => { e.preventDefault(); ids.add(e.pointerId); btn.classList.add('on'); buzz(10); o.action.onDown && o.action.onDown(); });
      const up = e => { if (!ids.delete(e.pointerId)) return; if (!ids.size) { btn.classList.remove('on'); o.action.onUp && o.action.onUp(); } };
      za.addEventListener('pointerup', up); za.addEventListener('pointercancel', up);
    }
    const x = document.createElement('button'); x.className = 'mx'; x.textContent = '✕'; x.addEventListener('click', () => close.click());
    hud.appendChild(x);
    card.appendChild(hud);
    const st = zs ? stick(zs, o.stick || {}) : { rest() {}, release() { if (o.pads) { o.pads.on('l', false); o.pads.on('r', false); } } };
    // playing = the start button is hidden
    const sync = () => {
      const p = go.hidden; root.classList.toggle('playing', p); if (p) card.scrollTop = 0;
      if (p) m.played = true; root.classList.toggle('after', !p && !!m.played);
      if (!p) st.release(); else requestAnimationFrame(st.rest);
    };
    new MutationObserver(sync).observe(go, { attributes: true, attributeFilter: ['hidden'] });
    const m = { root, rot, x, sync, st, played: false, vb };
    root._mando = m;
    return m;
  }

  // full screen on touch screens, kept by whoever asked for it first: a game opened from Explore turns the phone
  // sideways while it lasts, but leaves Explore's full screen on when it closes
  let fsOwner = null, locked = null;
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  let orient = 'landscape';
  const lock = () => { try { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock(orient); p && p.catch && p.catch(() => {}); } catch (e) {} };
  function fs(on, owner, landscape) {
    if (on) {
      if (!touch || forced) return;
      if (landscape) locked = owner;
      if (fsEl()) { if (landscape) lock(); return; }
      const de = document.documentElement, rq = de.requestFullscreen || de.webkitRequestFullscreen; if (!rq) return;
      fsOwner = owner;
      try { const p = rq.call(de, { navigationUI: 'hide' }); if (p && p.then) p.then(() => { if (locked === owner) lock(); }).catch(() => { if (fsOwner === owner) fsOwner = null; }); } catch (e) { fsOwner = null; }
    } else {
      if (locked === owner) { locked = null; try { screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); } catch (e) {} }
      if (fsOwner !== owner) return; fsOwner = null;
      const ex = document.exitFullscreen || document.webkitExitFullscreen;
      if (fsEl() && ex) { try { const p = ex.call(document); p && p.catch && p.catch(() => {}); } catch (e) {} }
    }
  }
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(t => document.addEventListener(t, () => { if (!fsEl()) fsOwner = null; }));
  // on a computer too the game takes the whole window, its texts in the same panel over the board, without the
  // touch controls; a game that stands upright (the revolt) keeps its tall board, as high as the window
  function enter(root, lang) {
    if (!root) return;
    const desk = !touch;
    if (!root._mando && root._mandoCfg) build(root, root._mandoCfg);
    const m = root._mando; if (!m) return;
    const tall = !!root._mandoCfg.tall, t = TX[lang] || TX.es; m.rot.textContent = tall ? t.tall : t.rot; m.x.setAttribute('aria-label', t.close); m.vb.textContent = t.vr; m.lang = TX[lang] ? lang : 'es';
    root.classList.add('mob'); root.classList.toggle('tall', tall); root.classList.toggle('desk', desk); m.played = false; m.sync();
    orient = tall ? 'portrait' : 'landscape'; if (!desk) fs(true, root, true);
    addEventListener('resize', m.st.rest);
  }
  function exit(root) {
    if (VR.root === root) VR.stop(true);
    const m = root && root._mando; if (!m) return;
    m.st.release(); removeEventListener('resize', m.st.rest);
    fs(false, root);
  }

  // ---- the 3D viewer (a cardboard headset): the game's board drawn once for each eye, played with the head ----
  // the eyes sit as far apart as in the castle's own viewer (its setting, kept in vimianzo-ipd), so each board falls
  // under its lens; the board stays still in front of the eyes, like a slate held up. A tilt of the head (the eyes'
  // line tipped) moves sideways, looking up or down moves up or down, and a tap (the viewer's lever) or a quick nod
  // upwards is the game's action, or starts a round. Between rounds a long look at the floor leaves the game.
  const VR = { root: null, ui: null, cv: null, msg: null, lock: null, q: false, roll: 0, pitch: 0, pp: null, cj: 0, raf: 0, last: 0,
    dir: null, rep: 0, act: 0, dn: 0, onExit: null, msgT: 0, lx: 0 };
  let T3 = null;
  const PXMM = 6.0;
  function vOrient(e) {
    if (e.alpha == null && e.beta == null) return;
    const d = Math.PI / 180, o = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * d;
    if (!window.THREE) return;   // the castle page always has it
    if (!T3) T3 = { q: new THREE.Quaternion(), q1: new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5)), q0: new THREE.Quaternion(), z: new THREE.Vector3(0, 0, 1), e: new THREE.Euler(0, 0, 0, 'YXZ'), v: new THREE.Vector3() };
    T3.e.set((e.beta || 0) * d, (e.alpha || 0) * d, -(e.gamma || 0) * d, 'YXZ');
    T3.q.setFromEuler(T3.e).multiply(T3.q1).multiply(T3.q0.setFromAxisAngle(T3.z, -o));
    const r = T3.v.set(1, 0, 0).applyQuaternion(T3.q); VR.roll = Math.asin(Math.max(-1, Math.min(1, -r.y)));    // + : the right ear down
    const f = T3.v.set(0, 0, -1).applyQuaternion(T3.q); VR.pitch = Math.asin(Math.max(-1, Math.min(1, f.y)));    // + : looking up
    VR.q = true;
  }
  const cfgOf = () => VR.root && VR.root._mandoCfg || {};
  const goOf = () => VR.root && VR.root.querySelector('.go');
  const playing = () => { const g = goOf(); return !!g && g.hidden; };
  function vSay(txt, secs) { VR.msg.textContent = txt; VR.msg.hidden = !txt; VR.msgT = secs || 0; }
  function vSetDir(d) {
    const o = cfgOf().stick || {}; const dir = VR.dir;
    if (d === dir || (d && dir && d[0] === dir[0] && d[1] === dir[1])) return;
    VR.dir = d; clearTimeout(VR.rep);
    if (d) buzz(6);
    o.onDir && o.onDir(d);
    if (d && o.repeat) { const again = () => { if (VR.dir === d) { o.onDir(d); VR.rep = setTimeout(again, o.repeat); } }; VR.rep = setTimeout(again, o.repeat * 1.6); }
  }
  function vAction() {
    const o = cfgOf();
    if (!playing()) { const g = goOf(); if (g) g.click(); VR.cj = 0.6; return; }
    if (o.vr && o.vr.tap) { o.vr.tap(); return; }
    if (o.pads && o.pads.tap) { o.pads.tap(); return; }
    if (o.action) { o.action.onDown && o.action.onDown(); clearTimeout(VR.act); VR.act = setTimeout(() => o.action.onUp && o.action.onUp(), 160); }
  }
  function vRelease() {
    const o = cfgOf(), s = o.stick || {};
    vSetDir(null); s.onAxis && s.onAxis(0, 0); if (o.pads) { o.pads.on('l', false); o.pads.on('r', false); }
  }
  async function vWake(on) {
    try {
      if (on && navigator.wakeLock && !VR.lock) { VR.lock = await navigator.wakeLock.request('screen'); VR.lock.addEventListener('release', () => { VR.lock = null; }); }
      if (!on && VR.lock) { const l = VR.lock; VR.lock = null; await l.release(); }
    } catch (e) {}
  }
  document.addEventListener('visibilitychange', () => { if (VR.root && document.visibilityState === 'visible') vWake(true); });
  const lang = () => (VR.root && VR.root._mando && VR.root._mando.lang) || document.documentElement.lang || 'es';
  VR.start = async function (root, opt = {}) {
    if (!root || VR.root === root) return;
    if (VR.root) VR.stop(true);
    try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission(); } catch (e) {}
    style();
    if (!VR.ui) {
      VR.ui = document.createElement('div'); VR.ui.className = 'mvr'; VR.ui.hidden = true;
      VR.ui.innerHTML = '<canvas></canvas><button class="vx"></button><p class="vm" hidden></p>';
      document.body.appendChild(VR.ui); VR.cv = VR.ui.querySelector('canvas'); VR.msg = VR.ui.querySelector('.vm');
      VR.ui.addEventListener('pointerdown', e => { if (e.target.closest('.vx')) return; e.preventDefault(); vAction(); });
      VR.ui.querySelector('.vx').addEventListener('click', () => VR.stop());
    }
    Object.assign(VR, { root, q: false, pp: null, cj: 1.2, dn: 0, dir: null, onExit: opt.onExit || null, msgT: 0 });
    const t = TX[lang()] || TX.es; VR.ui.querySelector('.vx').textContent = '✕ ' + t.vx;
    addEventListener('deviceorientation', vOrient);
    if (root._mando) root._mando.st.release();
    VR.ui.hidden = false; vSay(innerHeight > innerWidth ? t.vrot : '', 6);
    const de = document.documentElement, rq = de.requestFullscreen || de.webkitRequestFullscreen;
    try { if (rq && !fsEl()) { const p = rq.call(de); p && p.catch && p.catch(() => {}); } } catch (e) {}
    try { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); p && p.catch && p.catch(() => {}); } catch (e) {}
    vWake(true);
    const o = root._mandoCfg || {}; if (o.vr && o.vr.start) o.vr.start();
    VR.last = performance.now(); cancelAnimationFrame(VR.raf); VR.raf = requestAnimationFrame(vLoop);
  };
  // quiet: the game is closing anyway; otherwise the game goes on out of the viewer (or, from the castle's viewer, closes)
  VR.stop = function (quiet) {
    const root = VR.root; if (!root) return;
    vRelease(); VR.root = null; cancelAnimationFrame(VR.raf); clearTimeout(VR.rep); clearTimeout(VR.act);
    removeEventListener('deviceorientation', vOrient); vWake(false); VR.ui.hidden = true; vSay('');
    const o = root._mandoCfg || {}; if (o.vr && o.vr.stop) o.vr.stop();
    const ex = VR.onExit; VR.onExit = null;
    if (!quiet && ex) { ex(); return; }
    if (!quiet && root.classList.contains('mob')) { orient = o.tall ? 'portrait' : 'landscape'; lock(); }
  };
  VR.active = root => !!root && VR.root === root;
  // the open game, whichever it is
  VR.openGame = () => { for (const r of document.querySelectorAll('.vac,.trr,.srt,.emi,.rvl,.drg')) if (!r.hidden) return r; return null; };
  function vLoop(now) {
    if (!VR.root) return;
    VR.raf = requestAnimationFrame(vLoop);
    const dt = Math.min(0.1, (now - VR.last) / 1000 || 0.016); VR.last = now;
    if (VR.msgT > 0 && (VR.msgT -= dt) <= 0) vSay('');
    const o = cfgOf(), s = o.stick || {}, mode = o.pads ? 'pads' : s.mode || 'x', p = playing();
    if (VR.q) {
      VR.cj = Math.max(0, VR.cj - dt);
      const nod = VR.pp !== null && (VR.pitch - VR.pp) / Math.max(dt, 1e-3) > 3.2 && VR.pp < 0.5 && VR.cj <= 0;
      VR.pp = VR.pitch;
      if (!p) {
        vRelease();
        if (nod) { VR.cj = 0.9; vAction(); }
        // a long look at the floor leaves
        if (VR.pitch < -0.75) { VR.dn += dt; if (VR.dn > 1.8) { VR.dn = 0; VR.stop(); return; } } else VR.dn = 0;
      } else {
        VR.dn = 0;
        const dz = (v, z) => Math.abs(v) < z ? 0 : (v - Math.sign(v) * z);
        if (o.vr && o.vr.roll) o.vr.roll(VR.roll);
        else if (mode === 'pads') { o.pads.on('r', VR.roll > 0.12); o.pads.on('l', VR.roll < -0.12); }
        else if (mode === 'x') { const ax = Math.max(-1, Math.min(1, dz(VR.roll, 0.06) / 0.25)); s.onAxis && s.onAxis(ax, 0); }
        else if (mode === 'y') { const ay = Math.max(-1, Math.min(1, -dz(VR.pitch, 0.15) / 0.2)); s.onAxis && s.onAxis(0, ay); }
        else {
          // four ways: the tilt or the look, whichever is the stronger (the one held keeps a little lead)
          const hx = Math.abs(VR.roll) / 0.22 * (VR.dir && VR.dir[0] ? 1.25 : 1), hy = Math.abs(VR.pitch) / 0.28 * (VR.dir && VR.dir[1] ? 1.25 : 1);
          vSetDir(Math.max(hx, hy) < 1 ? null : hx > hy ? [Math.sign(VR.roll), 0] : [0, VR.pitch > 0 ? -1 : 1]);
        }
        if (nod && mode !== '4') { VR.cj = 0.9; vAction(); }   // four ways: looking up is a way to go, the action is the tap
      }
    }
    vDraw(mode, p);
  }
  function vDraw(mode, p) {
    const c = VR.cv, src = VR.root.querySelector('canvas'), dpr = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    if (!src || !src.width) return;
    let ipd = 63; try { ipd = +localStorage.getItem('vimianzo-ipd') || 63; } catch (e) {}
    const d = Math.min(w / 2, ipd * PXMM), ew = d, t = TX[lang()] || TX.es;
    const help = p ? t.h[mode] : t.go, fs0 = Math.max(10, Math.min(14, ew / 28));
    const bh0 = h * 0.94 - (fs0 * 2.6 + 6), sc = Math.min(ew * 0.94 / src.width, bh0 / src.height), bw = src.width * sc, bh = src.height * sc;
    const top = (h - bh - fs0 * 2.6 - 6) / 2;
    g.font = `500 ${fs0}px system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    // the help, wrapped to the eye's width, under the board
    const words = help.split(' '), lines = [''];
    for (const wd of words) { const l = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + wd : wd; if (g.measureText(l).width > ew * 0.9 && lines[lines.length - 1]) lines.push(wd); else lines[lines.length - 1] = l; }
    for (const cx0 of [w / 2 - d / 2, w / 2 + d / 2]) {
      g.drawImage(src, cx0 - bw / 2, top, bw, bh);
      g.fillStyle = '#e8e2d4'; lines.slice(0, 2).forEach((l, i) => g.fillText(l, cx0, top + bh + 4 + fs0 * (0.7 + i * 1.25)));
      // what the head is doing: an arrow for a direction held, a bar filling for the look at the floor
      if (p && VR.dir) { g.fillStyle = '#f3c40fcc'; g.beginPath(); const ax = cx0 + VR.dir[0] * (bw / 2 - 12), ay = top + bh / 2 + VR.dir[1] * (bh / 2 - 12);
        g.arc(ax, ay, 7, 0, 7); g.fill(); }
      if (VR.dn > 0) { g.fillStyle = '#f3c40f'; g.fillRect(cx0 - bw / 2, top + bh - 4, bw * Math.min(1, VR.dn / 1.8), 4); }
    }
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  }
  // a phone that does not say it is one: the first real touch turns the touch layout on
  addEventListener('pointerdown', e => {
    if (touch || e.pointerType !== 'touch') return; touch = true;
    for (const r of document.querySelectorAll('.vac,.trr,.srt,.emi,.rvl,.drg')) if (!r.hidden && r._mandoCfg) enter(r, document.documentElement.lang || 'es');
  }, true);
  window.Mando = { get touch() { return touch; }, attach, enter, exit, stick, style, fs, vr: VR };
})();
