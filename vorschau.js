// Abschnitt „App“: Die App-Oberfläche liegt perspektivisch auf dem iPhone und lässt sich bedienen.
(() => {
  const desk = document.querySelector('.desk');
  if (!desk) return;
  const $ = s => desk.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const ios = $('.ios'), plate = $('.plate'), scroll = $('.iscroll'), tiles = [...desk.querySelectorAll('.tiles button')], send = $('.isend');
  const geo = JSON.parse(desk.dataset.geo), tall = matchMedia('(max-width:800px),(max-aspect-ratio:1/1)');
  const src = id => `media/app/${id}.webp`;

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
  const canvas = $('canvas'), ctx = canvas.getContext('2d');
  function layout() {
    const g = geo[tall.matches ? 'm' : 'd'];
    place(ios, 390, 849, g.phone); place(plate, 1000, 488, g.badge);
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

  let chosen = 'name', shown = 'name', job = 0;
  const wait = ms => new Promise(ok => setTimeout(ok, ms));
  const look = down => { scroll.style.transform = down ? `translate3d(0,${-($('.ipv').offsetTop + $('.ipv').offsetHeight - 524)}px,0)` : 'none'; };
  const pill = (text, ok) => { $('.ipl').textContent = text; $('.ipl').classList.toggle('ok', ok); };
  function choose(tile) {
    if (ios.classList.contains('busy')) return;
    chosen = tile.dataset.id; job++;
    tiles.forEach(el => el.setAttribute('aria-pressed', el === tile));
    ios.classList.remove('hint', 'done'); ios.classList.toggle('call', chosen !== shown);
    $('.iname').textContent = tile.querySelector('b').textContent; $('.isub').textContent = tile.dataset.sub;
    $('.iin').style.clipPath = ''; $('.iin').src = $('.igh').src = src(chosen);
    chosen === shown ? pill('✓ Auf dem Schild', true) : pill('Noch nicht gesendet', false);
    const id = job; setTimeout(() => { if (id === job) look(true); }, calm.matches ? 0 : 320);
  }
  tiles.forEach(t => t.onclick = () => choose(t));

  send.onclick = async () => {
    if (ios.classList.contains('busy')) return;
    const id = ++job, what = chosen; look(true);
    ios.classList.remove('hint', 'call', 'done'); ios.classList.add('busy'); send.setAttribute('aria-disabled', 'true');
    pill('Wird übertragen …', true); $('.is1').textContent = 'Bild wird übertragen …';
    const s = performance.now(), D = calm.matches ? 300 : 1700; setTimeout(fly, D * .36);
    await new Promise(ok => (function step(now) { // Bild baut sich zeilenweise auf
      const p = Math.min(1, Math.max(0, (now - s) / D)); ios.style.setProperty('--p', p); $('.is2').textContent = Math.round(p * 100) + ' %'; $('.iin').style.clipPath = `inset(0 0 ${100 - p * 100}% 0)`;
      p < 1 ? requestAnimationFrame(step) : ok();
    })(s));
    $('.is1').textContent = 'Display wird aktualisiert …'; $('.is2').textContent = 'E-Ink';
    const next = new Image(); next.alt = ''; next.src = src(what); await next.decode?.().catch(() => {});
    if (!calm.matches) { plate.classList.remove('refresh'); void plate.offsetWidth; plate.classList.add('refresh'); await wait(200); }
    plate.querySelectorAll('img').forEach(el => el.remove()); next.className = 'now'; plate.prepend(next); shown = what;
    await wait(calm.matches ? 0 : 750);
    ios.classList.remove('busy'); ios.classList.add('done'); send.removeAttribute('aria-disabled');
    pill('✓ Auf dem Schild', true); $('.is1').textContent = '✓ Auf dem Schild angezeigt'; $('.is2').textContent = '';
    await wait(3200); if (id === job) { ios.classList.remove('done'); look(false); }
  };
  ios.classList.add('hint');
  // Übrige Bilder erst laden, wenn der Abschnitt näher kommt
  const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { io.disconnect(); tiles.forEach(t => { new Image().src = src(t.dataset.id); }); } }, { rootMargin: '600px' }); io.observe(desk);
})();
