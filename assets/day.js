// Abschnitt „Ein Tag mit WorkBadge“: Anzeige, Himmel und Text laufen gemeinsam durch den Tag.
(() => {
  const root = document.querySelector('#alltag');
  if (!root) return;
  const buttons = [...root.querySelectorAll('.daybar button')];
  const texts = [...root.querySelectorAll('.daytext > div')];
  const screen = root.querySelector('#dayscreen'), clock = root.querySelector('#dayclock');
  const orb = root.querySelector('.orb'), pause = root.querySelector('#daypause');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const STEP = 5000;
  let step = 0, visible = false, stopped = false, timer = 0, swap = 0, clockFrame = 0;

  const minutes = t => { const [h, m] = t.split(':'); return h * 60 + +m; };
  const label = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m % 60)).padStart(2, '0');

  buttons.forEach(b => {
    // Bilder und Alternativtexte vorab laden, damit der Wechsel nicht flackert.
    b.ready = fetch(b.dataset.src).then(r => r.text()).then(t => {
      b.alt = (t.match(/aria-label="([^"]+)"/) || [])[1] || b.getAttribute('aria-label');
    }).catch(() => { b.alt = b.getAttribute('aria-label'); });
  });

  function place(i) {
    const x = i / (buttons.length - 1);
    orb.style.setProperty('--x', 10 + x * 80 + '%');
    orb.style.setProperty('--y', 56 - Math.sin(Math.PI * Math.min(x * 1.12, 1)) * 40 - (i === buttons.length - 1 ? 34 : 0) + '%');
  }

  function flash(el, change) {
    if (calm.matches) { change(); return 0; }
    el.classList.remove('eink'); void el.offsetWidth; el.classList.add('eink');
    return setTimeout(change, 300); // Bildwechsel, während das Display schwarz ist
  }

  function runClock(to) {
    cancelAnimationFrame(clockFrame);
    const from = minutes(clock.textContent), end = minutes(to), start = performance.now();
    if (calm.matches || end < from) { clock.textContent = to; return; }
    (function tick(now) {
      const p = Math.min(1, Math.max(0, (now - start) / 900));
      clock.textContent = p === 1 ? to : label(Math.floor(from + (end - from) * p));
      if (p < 1) clockFrame = requestAnimationFrame(tick);
    })(start);
  }

  function show(i) {
    step = (i + buttons.length) % buttons.length;
    const b = buttons[step];
    root.dataset.step = step;
    buttons.forEach((el, n) => { el.setAttribute('aria-pressed', n === step); el.classList.toggle('done', n < step); });
    texts.forEach((el, n) => n === step ? el.removeAttribute('aria-hidden') : el.setAttribute('aria-hidden', 'true'));
    place(step);
    runClock(b.textContent.trim());
    clearTimeout(swap);
    swap = flash(screen, () => { screen.src = b.dataset.src; b.ready.then(() => { if (buttons[step] === b) screen.alt = b.alt; }); });
    schedule();
  }

  function schedule() {
    clearTimeout(timer);
    const run = visible && !stopped && !calm.matches && !document.hidden;
    root.classList.toggle('playing', run);
    if (run) timer = setTimeout(() => show(step + 1), STEP);
  }

  buttons.forEach((b, i) => b.addEventListener('click', () => { setStopped(true); show(i); }));
  function setStopped(v) { stopped = v; pause.textContent = v ? 'Abspielen' : 'Anhalten'; schedule(); }
  pause.hidden = calm.matches;
  pause.addEventListener('click', () => setStopped(!stopped));
  calm.addEventListener('change', () => { pause.hidden = calm.matches; schedule(); });
  document.addEventListener('visibilitychange', schedule);
  new IntersectionObserver(e => { visible = e[0].isIntersecting; schedule(); }, { threshold: .35 }).observe(root.querySelector('.sky'));
  place(0);

  // Kleine Schilder auf den Karten: wechseln versetzt, nur solange sie zu sehen sind.
  const minis = [...root.querySelectorAll('.mini')];
  let cardsVisible = false, turn = 0;
  new IntersectionObserver(e => { cardsVisible = e[0].isIntersecting; }).observe(root.querySelector('.cans'));
  setInterval(() => {
    if (!cardsVisible || stopped || calm.matches || document.hidden) return;
    const mini = minis[turn++ % minis.length], images = [...mini.children];
    const now = images.findIndex(el => el.classList.contains('on'));
    flash(mini, () => images.forEach((el, n) => el.classList.toggle('on', n === (now + 1) % images.length)));
  }, 1700);
})();
