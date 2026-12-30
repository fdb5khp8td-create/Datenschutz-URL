// Abschnitt „Alltag“: Beim Scrollen wandert das Licht, und das Schild wechselt die Anzeige.
(() => {
  const root = document.querySelector('#alltag');
  if (!root) return;
  const words = [...root.querySelectorAll('.words > div')];
  const inks = [...root.querySelectorAll('.ink')];
  const steps = [...root.querySelectorAll('.steps button')];
  const tag = root.querySelector('.tag'), hang = root.querySelector('.hang');
  const starts = [0, .36, .69, 1];
  let scene = 0, swap;

  // Manche Browser färben helle Seiten dunkel um: Schrift wird hell, die Fotos bleiben hell.
  // Dann bekommt der Text einen dunklen Verlauf, damit er lesbar bleibt.
  const probe = root.appendChild(document.createElement('i')); probe.className = 'probe'; probe.setAttribute('aria-hidden', 'true');
  function checkColor() {
    const [r, g, b] = (getComputedStyle(probe).color.match(/[\d.]+/g) || [0, 0, 0]).map(Number);
    root.classList.toggle('recolored', r + g + b > 330);
  }
  checkColor(); setTimeout(checkColor, 1500);

  function show(next, calm) {
    if (next === scene) return;
    checkColor();
    scene = next;
    root.dataset.scene = next;
    words.forEach((el, i) => {
      el.classList.toggle('now', i === next);
      i === next ? el.removeAttribute('aria-hidden') : el.setAttribute('aria-hidden', 'true');
    });
    steps.forEach((el, i) => el.setAttribute('aria-pressed', i === next));
    tag.setAttribute('aria-label', inks[next].dataset.alt);
    const change = () => inks.forEach((el, i) => el.classList.toggle('now', i === next));
    clearTimeout(swap);
    if (calm) return change();
    // E-Ink: Das Display wird kurz schwarz, dahinter wechselt das Bild.
    hang.classList.remove('refresh'); void hang.offsetWidth; hang.classList.add('refresh');
    swap = setTimeout(change, 200);
  }

  const canScroll = window.gsap && window.ScrollTrigger;
  const media = canScroll && gsap.matchMedia();
  const query = '(prefers-reduced-motion: no-preference) and (min-height: 600px)';
  let trigger = null;

  if (media) media.add(query, () => {
    root.classList.remove('still');
    const line = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: root, start: () => 'top ' + root.querySelector('.moment').offsetTop + 'px',
        end: 'bottom bottom', scrub: .5,
        onUpdate({ progress }) {
          show(progress < starts[1] ? 0 : progress < starts[2] ? 1 : 2);
          steps.forEach((el, i) => el.style.setProperty('--p', Math.min(1, Math.max(0, (progress - starts[i]) / (starts[i + 1] - starts[i])))));
        }
      }
    });
    trigger = line.scrollTrigger;
    line.fromTo('.wall', { xPercent: 3 }, { xPercent: -3, duration: 1 }, 0)
      .fromTo('.lamp', { opacity: 1 }, { opacity: 0, duration: .12 }, .26)
      .fromTo('.dusk', { opacity: .93 }, { opacity: 0, duration: .14 }, .29)
      .fromTo('.warm', { opacity: 1 }, { opacity: 0, duration: .2 }, .6)
      .fromTo(hang, { rotationY: -13, rotationX: 5, rotation: 2.5, yPercent: 4 }, { rotationY: 6, rotationX: -2, rotation: -1, yPercent: -1, duration: .5, ease: 'sine.inOut' }, 0)
      .to(hang, { rotationY: -5, rotationX: 2, rotation: 1.2, yPercent: 0, duration: .5, ease: 'sine.inOut' }, .5);
    return () => { trigger = null; root.classList.add('still'); };
  });
  if (!trigger) root.classList.add('still');

  const lights = { warm: [1, 1, 0], dusk: [.93, 0, 0], lamp: [1, 0, 0] };
  steps.forEach((el, i) => el.addEventListener('click', () => {
    if (trigger) {
      const at = i === 0 ? .12 : (starts[i] + starts[i + 1]) / 2;
      return scrollTo({ top: trigger.start + (trigger.end - trigger.start) * at, behavior: 'smooth' });
    }
    show(i, true);
    for (const name in lights) root.querySelector('.' + name).style.opacity = lights[name][i];
  }));
})();
