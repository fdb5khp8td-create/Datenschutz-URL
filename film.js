// Abschnitt „Film“: lautlose Vorschau, Film mit Ton an Ort und Stelle, Kapitel.
(() => {
  const root = document.querySelector('#film');
  if (!root) return;
  const box = root.querySelector('.cinema'), teaser = root.querySelector('.teaser'), film = root.querySelector('.full');
  const start = root.querySelector('.start'), hold = root.querySelector('.hold');
  const chapters = [...root.querySelectorAll('.chapters button')], at = chapters.map(b => +b.dataset.at), END = 59.4;
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), save = navigator.connection?.saveData;
  let seen = false, held = false;

  // Vorschau läuft nur, solange sie zu sehen ist
  function preview() {
    const run = seen && !held && !calm.matches && !save && box.dataset.state === 'idle';
    run ? teaser.play().catch(() => {}) : teaser.pause();
    hold.hidden = calm.matches || !!save;
  }
  new IntersectionObserver(e => {
    seen = e[0].isIntersecting; preview();
    if (!seen && !film.paused && !document.fullscreenElement && document.pictureInPictureElement !== film) film.pause();
  }, { threshold: .15 }).observe(box);
  calm.addEventListener('change', preview);
  hold.onclick = () => { held = !held; hold.setAttribute('aria-pressed', held); hold.setAttribute('aria-label', held ? 'Vorschau abspielen' : 'Vorschau anhalten'); preview(); };

  function play(second) {
    box.dataset.state = 'on'; preview(); film.controls = true;
    if (second != null) {
      const go = () => { film.currentTime = second + .35; };
      film.readyState ? go() : film.addEventListener('loadedmetadata', go, { once: true });
    }
    film.play().catch(() => {}); // Klick des Nutzers, daher mit Ton erlaubt
    film.focus({ preventScroll: true });
  }
  const show = () => box.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
  start.onclick = () => play();
  chapters.forEach((b, i) => b.onclick = () => { play(at[i]); const r = box.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) show(); });
  const hero = document.querySelector('#play');
  if (hero) hero.onclick = () => { play(); show(); };

  function progress() {
    const t = film.currentTime;
    chapters.forEach((b, i) => {
      const a = at[i], z = at[i + 1] ?? END;
      b.style.setProperty('--p', Math.min(1, Math.max(0, (t - a) / (z - a))));
      b.setAttribute('aria-current', box.dataset.state === 'on' && t >= a && t < z);
    });
  }
  film.addEventListener('timeupdate', progress);
  film.addEventListener('ended', () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    box.dataset.state = 'idle'; film.controls = false; film.currentTime = 0; progress(); preview();
  });

  if (window.gsap && window.ScrollTrigger) gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from('.filmhead > *', { y: 42, opacity: 0, duration: .85, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.filmhead', start: 'top 90%' } });
    if (matchMedia('(min-width: 801px)').matches) gsap.fromTo(box, { scale: .84, y: 60 }, { scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: box, start: 'top bottom', end: 'top 32%', scrub: .5 } });
  });
})();
