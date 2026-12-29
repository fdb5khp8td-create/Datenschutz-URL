// WorkBadge Home: Abendszene mit Home-Station, Räume mit wechselnden Anzeigen.
(() => {
  const $ = (s, r = document) => r.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const wait = ms => new Promise(ok => setTimeout(ok, ms));

  // Menü
  const burger = $('#burger'), menu = $('nav');
  const toggle = open => { burger.setAttribute('aria-expanded', open); menu.classList.toggle('open', open); };
  burger.onclick = () => toggle(!menu.classList.contains('open'));
  document.addEventListener('click', e => { if (!burger.contains(e.target)) toggle(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { toggle(false); burger.focus(); } });

  // Anzeige perspektivisch auf das Schild legen: Abbildung von 1000 × 488 auf die vier Bildecken
  function solve(A, b) {
    const n = b.length;
    for (let i = 0; i < n; i++) {
      let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
      for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; }
    }
    for (let i = n - 1; i >= 0; i--) { for (let c = i + 1; c < n; c++) b[i] -= A[i][c] * b[c]; b[i] /= A[i][i]; }
    return b;
  }
  function fit(screen) {
    const box = screen.parentElement, w = box.clientWidth, h = box.clientHeight;
    if (!w) return;
    const from = [[0, 0], [1000, 0], [1000, 488], [0, 488]], to = JSON.parse(screen.dataset.quad).map(([x, y]) => [x * w / 100, y * h / 100]);
    const A = [], b = [];
    from.forEach(([x, y], i) => { const [u, v] = to[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(u, v); });
    const m = solve(A, b);
    screen.style.transform = `matrix3d(${[m[0], m[3], 0, m[6], m[1], m[4], 0, m[7], 0, 0, 1, 0, m[2], m[5], 0, 1]})`;
  }
  const resize = new ResizeObserver(es => es.forEach(e => all(':scope > .screen', e.target).forEach(fit)));
  all('.screen').forEach(s => { fit(s); resize.observe(s.parentElement); });
  function ink(screen, change) {
    if (calm.matches) return change();
    screen.classList.remove('refresh'); void screen.offsetWidth; screen.classList.add('refresh');
    setTimeout(change, 200);
  }

  // Räume
  all('.room').forEach(room => {
    const picks = all('.picks button', room), screen = $('.screen', room), inks = all('.ink', screen), shot = $('.shot', room), pan = $('.pan', room);
    let at = 0, seen = false, held = false, timer;
    const names = picks.map(p => $('b', p).firstChild.textContent.trim());
    function run() {
      clearTimeout(timer);
      const go = seen && !held && !calm.matches && !document.hidden;
      room.classList.toggle('run', go);
      if (go) timer = setTimeout(() => show((at + 1) % picks.length), 5400);
    }
    function show(i) {
      if (i !== at) ink(screen, () => inks.forEach((el, n) => el.classList.toggle('now', n === i)));
      at = i;
      picks.forEach((p, n) => p.setAttribute('aria-pressed', n === i));
      shot.setAttribute('aria-label', shot.dataset.alt + '. Anzeige: ' + names[i]);
      run();
    }
    picks.forEach((p, i) => p.onclick = () => { held = true; show(i); });
    new IntersectionObserver(e => { seen = e[0].isIntersecting; run(); }, { threshold: .4 }).observe(shot);
    document.addEventListener('visibilitychange', run);
    if (!calm.matches) {
      // Bild bewegt sich beim Scrollen minimal mit
      const move = () => { const r = shot.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const p = (r.top + r.height / 2) / innerHeight - .5; pan.style.transform = `scale(var(--z)) translateY(${(-p * 3).toFixed(2)}%)`; };
      addEventListener('scroll', move, { passive: true }); move();
    }
  });

  // Abendszene
  const hero = $('#abend'), stage = $('.stage'), sets = all('.set'), state = { l: 1, h: 1, t: 1 };
  const switches = all('.switches [data-dev]'), pause = $('#ruhe');
  const svg = 'http://www.w3.org/2000/svg';
  sets.forEach(set => {
    const g = set.geo = JSON.parse(set.dataset.geo);
    set.style.setProperty('--lx', g.lamp[0] + '%'); set.style.setProperty('--ly', g.lamp[1] + '%');
    set.style.setProperty('--tx', g.thermo[0] + '%'); set.style.setProperty('--ty', g.thermo[1] + '%');
    set.style.setProperty('--tw', (g.thermoR[0] - g.thermo[0]) * 2 + '%');
    const dial = document.createElementNS(svg, 'svg'); dial.setAttribute('viewBox', '-50 -50 100 100'); dial.setAttribute('class', 'dial');
    for (let i = 0; i < 27; i++) { const l = document.createElementNS(svg, 'line'), a = (135 + i * 270 / 26) * Math.PI / 180; l.setAttribute('x1', Math.cos(a) * 32); l.setAttribute('y1', Math.sin(a) * 32); l.setAttribute('x2', Math.cos(a) * 40); l.setAttribute('y2', Math.sin(a) * 40); dial.append(l); }
    const t = document.createElementNS(svg, 'text'); t.setAttribute('y', 7); dial.append(t); set.dial = dial; set.insertBefore(dial, $('.screen', set));
  });
  const mix = (a, b, p) => a.map((v, i) => Math.round(v + (b[i] - v) * p));
  function turn(p) { // 0 = kühl, 1 = warm
    const c = `rgb(${mix([115, 184, 255], [255, 153, 66], p)})`, fill = (.28 + .52 * p) * 27;
    sets.forEach(({ dial }) => {
      all('line', dial).forEach((l, i) => l.style.stroke = i < fill ? c : '#ffffff33');
      $('text', dial).textContent = (Math.round((19 + 2.5 * p) * 2) / 2).toFixed(1).replace('.', ',') + '°';
    });
  }
  turn(1);
  function lights() {
    hero.dataset.l = state.l;
    const key = `${state.l}${state.h}`;
    sets.forEach(set => all('.state', set).forEach(el => {
      const on = el.dataset.state === key;
      if (on) { el.style.zIndex = 1; el.classList.add('on'); } else if (el.classList.contains('on')) { el.style.zIndex = 0; setTimeout(() => { if (el.dataset.state !== `${state.l}${state.h}`) el.classList.remove('on'); }, 820); }
    }));
    switches.forEach(b => b.setAttribute('aria-pressed', !!state[b.dataset.dev]));
  }
  lights();
  const bits = dev => all('.screen', stage).forEach(s => ink(s, () => all(`.bit[data-bit^="${dev}"]`, s).forEach(el => el.classList.toggle('now', el.dataset.bit === dev + state[dev]))));

  // Lichtpunkt fliegt vom Gerät zum Schild
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d'); stage.append(canvas); canvas.style.zIndex = 5;
  let dot = null, frame = 0, visible = true;
  const dust = Array.from({ length: 16 }, () => ({ x: Math.random(), y: Math.random(), s: .4 + Math.random(), r: .6 + Math.random() * 1.1 }));
  const live = () => sets.find(s => s.clientWidth);
  function size() { const d = Math.min(2, devicePixelRatio); canvas.width = stage.clientWidth * d; canvas.height = stage.clientHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
  new ResizeObserver(size).observe(stage); size();
  function paint(now) {
    ctx.clearRect(0, 0, stage.clientWidth, stage.clientHeight);
    const set = live();
    if (set) {
      const x0 = set.offsetLeft - (set.classList.contains('set-m') ? set.clientWidth / 2 : 0), y0 = set.offsetTop, W = set.clientWidth, H = set.clientHeight, at = ([x, y]) => [x0 + x * W / 100, y0 + y * H / 100];
      ctx.globalCompositeOperation = 'lighter';
      if (state.l) { const [lx, ly] = at(set.geo.lamp); dust.forEach((m, i) => { const t = now / 1000 * m.s, x = lx + (m.x - .5 + Math.sin(t * .23 + i) * .05) * W * .34, y = ly + (((m.y - t * .012) % 1 + 1) % 1 - .3) * H * .5; ctx.globalAlpha = .1 + .22 * (1 + Math.sin(t * .7 + i * 2)) / 2; ctx.fillStyle = '#ffd68f'; ctx.beginPath(); ctx.arc(x, y, m.r, 0, 7); ctx.fill(); }); }
      if (dot) {
        const p = Math.min(1, (now - dot.start) / 950), q = set.geo.display, end = at([(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2]), a = at(set.geo[dot.from]), lift = dot.from === 'house' ? .10 : .16, c = [(a[0] + end[0]) / 2 + W * .06, Math.min(a[1], end[1]) - H * lift * (dot.from === 'thermo' ? -.6 : 1)];
        for (let i = 0; i < 44; i++) {
          const u = p - i * .0065; if (u < 0) break;
          const e = u * u * (3 - 2 * u), k = 1 - e, x = k * k * a[0] + 2 * k * e * c[0] + e * e * end[0], y = k * k * a[1] + 2 * k * e * c[1] + e * e * end[1], f = 1 - i / 44;
          ctx.fillStyle = '#ffdb8c'; ctx.globalAlpha = .6 * f; ctx.beginPath(); ctx.arc(x, y, 3.2 * f, 0, 7); ctx.fill(); ctx.globalAlpha = .05 * f; ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fill();
        }
        if (p === 1) { const done = dot.done; dot = null; done(); }
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    frame = visible && !calm.matches ? requestAnimationFrame(paint) : 0;
  }
  const start = () => { if (!frame && visible && !calm.matches) frame = requestAnimationFrame(paint); };
  const fly = from => calm.matches || !visible ? Promise.resolve() : new Promise(done => { if (dot) dot.done(); dot = { from, start: performance.now(), done }; start(); });
  let turning = 0;
  function heat(to) {
    cancelAnimationFrame(turning);
    if (calm.matches) { turn(to); return Promise.resolve(); }
    const s = performance.now();
    (function step(now) { const u = Math.min(1, Math.max(0, (now - s) / 1500)), e = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; turn(to ? e : 1 - e); if (u < 1) turning = requestAnimationFrame(step); })(s);
    return wait(1600);
  }
  async function flip(dev) {
    state[dev] = 1 - state[dev];
    if (dev === 't') { switches.forEach(b => b.setAttribute('aria-pressed', !!state[b.dataset.dev])); await heat(state.t); } else { lights(); await wait(calm.matches ? 0 : 320); }
    await fly({ l: 'lamp', h: 'house', t: 'thermo' }[dev]);
    bits(dev);
  }
  // Ablauf: Heizung, Lampe, Küche, nie alles zugleich aus – wartet, wenn jemand selbst schaltet oder anhält
  let stopped = false, quiet = 0;
  (async () => {
    await wait(2200);
    for (let i = 0; ; i++) {
      while (stopped || !visible || document.hidden || calm.matches || performance.now() < quiet) await wait(400);
      await flip('tllhht'[i % 6]);
      await wait(2400);
    }
  })();
  let busy = Promise.resolve();
  switches.forEach(b => b.onclick = () => { quiet = performance.now() + 12000; busy = busy.then(() => flip(b.dataset.dev)); });
  pause.onclick = () => { stopped = !stopped; pause.setAttribute('aria-pressed', stopped); pause.textContent = stopped ? 'Abspielen' : 'Anhalten'; stage.style.animationPlayState = stopped ? 'paused' : ''; };
  new IntersectionObserver(e => { visible = e[0].isIntersecting; start(); }).observe(hero);
  start();
})();
