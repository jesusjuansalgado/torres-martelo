// joystick.js (window.Mando): touch controls shared by the mini-games.
// On a touch screen a game opens full screen (landscape where the browser allows it), its
// text becomes a panel over the board between rounds, and while playing the left of the
// screen is a floating thumb-stick (it appears where the thumb lands and follows it) and
// the right holds the game's action button. Keyboard and mouse play is unchanged.
(() => {
  const forced = /[?&]touch=1/.test(location.search);
  let touch = forced || matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && matchMedia('(hover: none)').matches);
  const TX = {
    es: { rot: 'Gira el teléfono para jugar a pantalla completa', tall: 'Pon el teléfono en vertical para jugar a pantalla completa', close: 'Cerrar' },
    gl: { rot: 'Xira o teléfono para xogar a pantalla completa', tall: 'Pon o teléfono en vertical para xogar a pantalla completa', close: 'Pechar' },
    en: { rot: 'Turn your phone sideways to play full screen', tall: 'Hold your phone upright to play full screen', close: 'Close' }
  };
  const css = `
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
    const m = { root, rot, x, sync, st, played: false };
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
  function enter(root, lang) {
    if (!root || !touch) return;
    if (!root._mando && root._mandoCfg) build(root, root._mandoCfg);
    const m = root._mando; if (!m) return;
    const tall = !!root._mandoCfg.tall, t = TX[lang] || TX.es; m.rot.textContent = tall ? t.tall : t.rot; m.x.setAttribute('aria-label', t.close);
    root.classList.add('mob'); root.classList.toggle('tall', tall); m.played = false; m.sync();
    orient = tall ? 'portrait' : 'landscape'; fs(true, root, true);
    addEventListener('resize', m.st.rest);
  }
  function exit(root) {
    const m = root && root._mando; if (!m) return;
    m.st.release(); removeEventListener('resize', m.st.rest);
    fs(false, root);
  }
  // a phone that does not say it is one: the first real touch turns the touch layout on
  addEventListener('pointerdown', e => {
    if (touch || e.pointerType !== 'touch') return; touch = true;
    for (const r of document.querySelectorAll('.vac,.trr,.srt,.emi,.rvl,.drg')) if (!r.hidden && r._mandoCfg) enter(r, document.documentElement.lang || 'es');
  }, true);
  window.Mando = { get touch() { return touch; }, attach, enter, exit, stick, style, fs };
})();
