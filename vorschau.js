// Abschnitt „App“: Die App-Oberfläche liegt perspektivisch auf dem iPhone und lässt sich bedienen.
(() => {
  const desk = document.querySelector('.desk');
  if (!desk) return;
  const $ = s => desk.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const ios = $('.ios'), plate = $('.plate'), tiles = [...desk.querySelectorAll('.tiles button')], send = $('.isend');
  const areas = [...document.querySelectorAll('.areas button')];
  const geo = JSON.parse(desk.dataset.geo), tall = matchMedia('(max-width:800px),(max-aspect-ratio:1/1)');

  // Rechteck w × h auf vier Bildecken abbilden
  function place(el, w, h, quad) {
    const W = desk.clientWidth, H = desk.clientHeight, A = [], b = [];
    if (!W) return;
    [[0, 0], [w, 0], [w, h], [0, h]].forEach(([x, y], i) => {
      const u = quad[i][0] * W / 100, v = quad[i][1] * H / 100;
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(u, v);
    });
    for (let i = 0; i < 8; i++) {
      let p = i; for (let r = i + 1; r < 8; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
      for (let r = i + 1; r < 8; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < 8; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; }
    }
    for (let i = 7; i >= 0; i--) { for (let c = i + 1; c < 8; c++) b[i] -= A[i][c] * b[c]; b[i] /= A[i][i]; }
    el.style.transform = `matrix3d(${[b[0], b[3], 0, b[6], b[1], b[4], 0, b[7], 0, 0, 1, 0, b[2], b[5], 0, 1]})`;
  }
  const canvas = $('.spark'), ctx = canvas.getContext('2d');
  function layout() {
    const g = geo[tall.matches ? 'm' : 'd'];
    place(ios, 402, 874, g.phone); place(plate, 1000, 488, g.badge);
    const d = Math.min(2, devicePixelRatio); canvas.width = desk.clientWidth * d; canvas.height = desk.clientHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    desk.classList.add('ready');
  }
  new ResizeObserver(layout).observe(desk); tall.addEventListener('change', layout); layout();

  // Lichtpunkt vom iPhone zum Schild
  function fly() {
    if (calm.matches) return;
    const g = geo[tall.matches ? 'm' : 'd'], W = desk.clientWidth / 100, H = desk.clientHeight / 100, q = g.phone, z = g.badge;
    const a = tall.matches ? [(q[0][0] + q[1][0]) / 2 * W, (q[2][1] - 14) * H] : [q[1][0] * W, (q[1][1] * .4 + q[2][1] * .6) * H], e = [(z[0][0] + z[1][0]) / 2 * W, (z[0][1] + z[1][1]) / 2 * H];
    const c = tall.matches ? [e[0] + 26 * W, a[1] + (e[1] - a[1]) * .3] : [(a[0] + e[0]) / 2 + 2 * W, Math.min(a[1], e[1]) - 16 * H], s = performance.now();
    (function draw(now) {
      const p = (now - s) / 1150; ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (p >= 1.3) return;
      for (let i = 0; i < 60; i++) {
        const u = p - i * .0048; if (u < 0 || u > 1) continue;
        const k = u * u * (3 - 2 * u), m = 1 - k, x = m * m * a[0] + 2 * m * k * c[0] + k * k * e[0], y = m * m * a[1] + 2 * m * k * c[1] + k * k * e[1], f = 1 - i / 60;
        ctx.fillStyle = '#ffe3a3'; ctx.globalAlpha = .75 * f; ctx.beginPath(); ctx.arc(x, y, 3.4 * f, 0, 7); ctx.fill();
        ctx.fillStyle = '#ffc861'; ctx.globalAlpha = .07 * f; ctx.beginPath(); ctx.arc(x, y, 13 * f, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1; requestAnimationFrame(draw);
    })(s);
  }

  // ---- Bildschirm zeichnen ----
  // Kein HTML, sondern Bildfläche: So bleibt die App hell wie auf dem echten iPhone, egal was der Browser umfärbt.
  const K = 2.5, screen = $('.iscreen'), c = screen.getContext('2d'), pc = plate.getContext('2d');
  // Maße aus der App 1.96.2. LOOK: Scrollweg oben (Automatik), Kacheln, Vorschaukarte
  const AREAS = {
    home: { base: '244,244,240', tint: '#344280', card: 1166.9, chosen: 'morgenblatt' },
    work: { base: '245,245,237', tint: '#0f6654', card: 949.9, chosen: 'j-name' }
  };
  const look2 = a => a.card + 305.2 - 675;
  const pics = {}, UI = ['grund', 'inhalt', 'aktiv', 'tab', 'knopf'];
  const load = name => pics[name] ||= new Promise(ok => { const i = new Image(); i.onload = () => { pics[name].img = i; ok(i); }; i.onerror = () => ok(); i.src = `media/app/${name}.webp?v=3`; });
  const loadArea = id => Promise.all(UI.map(n => load(`ui-${id}-${n}`)));
  const pic = name => pics[name]?.img;
  const s = { area: 'home', chosen: 'morgenblatt', shown: 'morgenblatt', y: 0, p: 1, st: 0, a: '', b: '', bar: false, pill: '✓ Auf dem Schild', ok: true, fade: 0 };
  const tile = id => tiles.find(t => t.dataset.id === id && t.parentElement.dataset.area === s.area);
  const before = document.createElement('canvas'); before.width = screen.width; before.height = screen.height;

  const box = (x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const put = (name, x, y) => { const i = pic(name); if (i) c.drawImage(i, x, y, i.naturalWidth / K, i.naturalHeight / K); };
  const text = (t, x, y, size, weight, color, align = 'left', room = 300) => { c.font = `${weight} ${size}px Inter, Arial, sans-serif`; if ('letterSpacing' in c) c.letterSpacing = -size * .025 + 'px'; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillStyle = color; c.fillText(t, x, y, room); };

  let queued = false;
  const paint = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  function draw() {
    queued = false;
    const A = AREAS[s.area], ui = `ui-${s.area}-`;
    if (!pic(ui + 'grund')) return;
    const t = tile(s.chosen), x = parseFloat(t.style.left), y = parseFloat(t.style.top), card = A.card;
    c.setTransform(K, 0, 0, K, 0, 0); c.fillStyle = '#050606'; c.fillRect(0, 0, 402, 874);
    c.save(); box(1.5, 1.5, 399, 871, 50.5); c.clip();
    put(ui + 'grund', 0, 0);
    // Scrollender Inhalt, gewählte Kachel aus der zweiten Fassung
    c.save(); c.translate(0, -s.y); put(ui + 'inhalt', 0, 122);
    const on = pic(ui + 'aktiv');
    if (on) c.drawImage(on, (x - 1) * K, (y - 605) * K, 117.7 * K, 101 * K, x - 1, y - 1, 117.7, 101);
    // Vorschaukarte
    put('ui-karte', 0, card - 11.9);
    const signs = pic('ui-symbole'); if (signs) c.drawImage(signs, tiles.indexOf(t) * 50, 0, 50, 50, 29.5, card + 12.4, 20, 20);
    text(t.dataset.name, 32, card + 53, 20, 700, '#000'); text(t.dataset.sub, 201, card + 287.5, 13, 400, '#7c7c82', 'center');
    c.font = '600 12.5px Inter, Arial, sans-serif'; if ('letterSpacing' in c) c.letterSpacing = '-.3px';
    const w = c.measureText(s.pill).width + 20; c.fillStyle = s.ok ? '#d6f4dd' : '#ffeacc'; box(327 - w, card + 14, w, 26, 13); c.fill();
    text(s.pill, 337 - w, card + 31.4, 12.5, 600, s.ok ? '#1f8a3b' : '#a85a00');
    const ink = pic(s.chosen), iy = card + 97.5;
    if (ink) { // Bild baut sich zeilenweise auf
      if (s.p < 1) { c.globalAlpha = .22; c.drawImage(ink, 57.4, iy, 287.3, 140.2); c.globalAlpha = 1; }
      const h = ink.naturalHeight * s.p; if (h >= 1) c.drawImage(ink, 0, 0, ink.naturalWidth, h, 57.4, iy, 287.3, 140.2 * s.p);
    }
    c.restore();
    // Kopfzeile: oben durchsichtig, beim Scrollen hell hinterlegt
    const veil = Math.min(1, s.y / 40), v = c.createLinearGradient(0, 0, 0, 124);
    v.addColorStop(0, `rgba(${A.base},${veil})`); v.addColorStop(.88, `rgba(${A.base},${veil})`); v.addColorStop(1, `rgba(${A.base},0)`); c.fillStyle = v; c.fillRect(0, 0, 402, 124);
    put('ui-oben', 0, 0);
    // Leiste mit Knopf und Fortschritt
    const e = s.st, top = 700 - e;
    c.save(); c.shadowColor = '#1c254a22'; c.shadowBlur = 24 * K; c.shadowOffsetY = 8 * K; c.fillStyle = '#ffffffeb'; box(16, top, 370, 772 - top, 27); c.fill(); c.restore();
    if (e > 4) {
      c.globalAlpha = Math.min(1, e / 27); text(s.a, 31, top + 25, 13, 620, A.tint); text(s.b, 371, top + 25, 13, 620, A.tint, 'right');
      if (s.bar) { c.fillStyle = '#0f665426'; box(30, top + 38, 342, 5, 2.5); c.fill(); c.save(); c.clip(); c.fillStyle = A.tint; c.fillRect(30, top + 38, 342 * s.p, 5); c.restore(); }
      c.globalAlpha = 1;
    }
    if (s.bar) c.globalAlpha = .55; put(ui + 'knopf', 28, 710); c.globalAlpha = 1;
    put(ui + 'tab', 0, 764);
    const l = c.createLinearGradient(0, 0, 250, 150); l.addColorStop(0, '#ffffff26'); l.addColorStop(1, '#ffffff00'); c.fillStyle = l; c.fillRect(0, 0, 402, 874); // Glas
    c.restore();
    if (s.fade) { c.globalAlpha = s.fade; c.drawImage(before, 0, 0, 402, 874); c.globalAlpha = 1; } // Bereich überblenden
  }

  // Schild: Tinte und E-Ink-Wechsel
  function ink(flash = 0) {
    const i = pic(s.shown); pc.clearRect(0, 0, 1000, 488);
    if (i) pc.drawImage(i, 0, 0, 1000, 488);
    if (flash) { pc.globalAlpha = flash; pc.fillStyle = '#262826'; pc.fillRect(0, 0, 1000, 488); pc.globalAlpha = 1; }
  }
  const run = (ms, step) => new Promise(ok => { // Zeitgeber für alle Bewegungen
    if (calm.matches || !ms) { step(1); return ok(); }
    const from = performance.now();
    requestAnimationFrame(function go(now) { const p = Math.min(1, Math.max(0, (now - from) / ms)); step(p); p < 1 ? requestAnimationFrame(go) : ok(); });
  });
  const wait = ms => new Promise(ok => setTimeout(ok, ms));
  const soft = p => p < .5 ? 8 * p ** 4 : 1 - 8 * (1 - p) ** 4;
  const flashAt = p => { const k = [[0, 0], [.16, .94], [.3, .94], [.44, .06], [.54, .06], [.66, .5], [.74, .5], [1, 0]]; const i = Math.max(1, k.findIndex(a => a[0] >= p)); const [a, b] = [k[i - 1], k[i]]; return a[1] + (b[1] - a[1]) * (p - a[0]) / (b[0] - a[0]); };

  let job = 0, move = 0;
  const layers = [...desk.querySelectorAll('.tiles')];
  const shift = y => { s.y = y; layers.forEach(el => { el.style.transform = `translate3d(0,${-y}px,0)`; }); paint(); };
  function look(to) { // 0 = ganz oben, 1 = Kacheln, 2 = Vorschau
    const id = ++move, from = s.y, y = to === 2 ? look2(AREAS[s.area]) : to ? 446.9 : 0;
    if (from !== y) run(to === 1 && !from ? 1100 : 850, p => { if (id === move) shift(from + (y - from) * soft(p)); });
  }
  let grow = 0;
  function status(h) { const id = ++grow, from = s.st; run(280, p => { if (id !== grow) return; s.st = from + (h - from) * soft(p); paint(); }); }

  function choose(t, stay) {
    if (s.bar) return;
    s.chosen = AREAS[s.area].chosen = t.dataset.id; const id = ++job;
    [...t.parentElement.children].forEach(el => el.setAttribute('aria-pressed', el === t));
    ios.classList.remove('hint'); ios.classList.toggle('call', s.chosen !== s.shown); status(0);
    s.ok = s.chosen === s.shown; s.pill = s.ok ? '✓ Auf dem Schild' : 'Nicht gesendet'; s.p = 1; load(s.chosen).then(paint); paint();
    if (stay) { ++move; return shift(446.9); }
    setTimeout(() => { if (id === job) look(2); }, calm.matches ? 0 : 320);
  }
  tiles.forEach(t => t.onclick = () => choose(t));

  // WorkBadge oder Home: Farben, Texte und Kacheln wechseln wie in der App
  areas.forEach(b => b.onclick = async () => {
    const area = b.dataset.area;
    if (s.bar || area === s.area) return;
    before.getContext('2d').drawImage(screen, 0, 0);
    s.area = ios.dataset.area = area;
    areas.forEach(el => el.setAttribute('aria-pressed', el === b)); layers.forEach(el => { el.hidden = el.dataset.area !== area; });
    s.fade = 1; choose(tile(AREAS[area].chosen), true);
    await loadArea(area); if (s.area === area) run(240, p => { s.fade = 1 - p; paint(); });
  });

  send.onclick = async () => {
    if (s.bar) return;
    const id = ++job, what = s.chosen; look(2);
    ios.classList.remove('hint', 'call'); send.setAttribute('aria-disabled', 'true');
    s.bar = true; s.ok = true; s.pill = 'Wird übertragen …'; s.a = 'Bild wird übertragen …'; status(40);
    const D = calm.matches ? 0 : 1700; setTimeout(fly, D * .36);
    await run(D, p => { s.p = p; s.b = Math.round(p * 100) + ' %'; paint(); });
    s.a = 'Display wird aktualisiert …'; s.b = 'E-Ink'; paint(); await load(what);
    await run(840, p => { if (p > .22) s.shown = what; ink(p < 1 ? flashAt(p) : 0); });
    plate.setAttribute('aria-label', 'Schild zeigt: ' + tile(what).dataset.name);
    s.bar = false; send.removeAttribute('aria-disabled'); s.pill = s.a = '✓ Auf dem Schild'; s.a += ' angezeigt'; s.b = ''; status(27); paint();
    await wait(3200); if (id === job) { status(0); look(1); }
  };
  ios.classList.add('hint');
  // Bilder erst laden, wenn der Abschnitt näher kommt
  const start = async () => {
    await Promise.all([load(s.shown), loadArea('home'), ...['karte', 'oben', 'symbole'].map(n => load('ui-' + n)), document.fonts?.load('700 19px Inter').catch(() => {})]);
    ink(); paint(); loadArea('work'); tiles.forEach(t => load(t.dataset.id).then(paint));
    if (calm.matches) return look(1);
    // Erst die Automatik zeigen, dann zu den Kacheln gleiten
    const seen = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { seen.disconnect(); const id = job; setTimeout(() => { if (id === job) look(1); }, 2200); } }, { threshold: .5 }); seen.observe(ios);
  };
  const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '900px' }); io.observe(desk);
})();
