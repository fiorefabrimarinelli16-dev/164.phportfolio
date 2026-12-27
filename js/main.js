// main.js – animazioni GSAP + ScrollTrigger.
// Con "riduci movimento" attivo nel sistema non parte nessuna animazione.
gsap.registerPlugin(ScrollTrigger);

const mm = gsap.matchMedia();

mm.add('(prefers-reduced-motion: no-preference)', () => {
  // 1. Ingresso: testi dell'apertura uno dopo l'altro, poi la foto
  const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
  intro
    .from('.js-hero', { y: 40, autoAlpha: 0, duration: 0.9, stagger: 0.12 })
    .from('.js-hero-img', { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'power4.inOut' }, 0.2)
    .from('.js-hero-img img', { scale: 1.15, duration: 1.6 }, 0.2);

  // 2. Blocchi che salgono quando entrano nello schermo, a gruppi
  gsap.set('.reveal', { y: 48, autoAlpha: 0 });
  ScrollTrigger.batch('.reveal', {
    start: 'top 88%',
    once: true,
    onEnter: (els) => gsap.to(els, { y: 0, autoAlpha: 1, duration: 0.9, ease: 'power3.out', stagger: 0.12, overwrite: true }),
  });

  // 4. Loghi dei software: entrano a cascata
  gsap.from('.software li', {
    y: 24, autoAlpha: 0, duration: 0.6, ease: 'back.out(1.6)', stagger: 0.06,
    scrollTrigger: { trigger: '.software', start: 'top 85%', once: true },
  });

  // 5. Contatti: le lettere di "Scriviamoci" salgono una alla volta, i contatti scorrono da destra
  document.querySelectorAll('.js-split').forEach((el) => {
    el.setAttribute('aria-label', el.textContent);
    el.innerHTML = [...el.textContent].map((c) => `<span class="ch" aria-hidden="true">${c}</span>`).join('');
  });
  gsap.from('.js-split .ch', {
    yPercent: 110, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.035,
    scrollTrigger: { trigger: '.footer', start: 'top 80%', once: true },
  });
  gsap.from('.contacts li', {
    x: 40, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.1,
    scrollTrigger: { trigger: '.contacts', start: 'top 92%', once: true },
  });
});

// 6. Video: si apre come un sipario e si allarga mentre arriva al centro dello schermo.
//    Su telefono l'effetto è più ampio, altrimenti su uno schermo stretto non si nota.
mm.add({
  small: '(max-width: 991.98px) and (prefers-reduced-motion: no-preference)',
  large: '(min-width: 992px) and (prefers-reduced-motion: no-preference)',
}, (ctx) => {
  const { small } = ctx.conditions;
  gsap.fromTo('.js-video',
    { scale: small ? 0.72 : 0.86, borderRadius: small ? 32 : 24, clipPath: small ? 'inset(12% 0 12% 0)' : 'inset(0% 0 0% 0)' },
    { scale: 1, borderRadius: 0, clipPath: 'inset(0% 0 0% 0)', ease: 'none',
      scrollTrigger: { trigger: '.js-video', start: 'top bottom', end: small ? 'center 55%' : 'center center', scrub: 0.6 } });
});

// Le immagini lazy cambiano l'altezza della pagina: ricalcola i trigger a ogni foto caricata
window.addEventListener('load', () => ScrollTrigger.refresh());
document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
  if (!img.complete) img.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
});

// Menù a panino (telefono e tablet): apre e chiude il pannello con le sezioni
(() => {
  const btn = document.querySelector('.burger');
  const nav = document.querySelector('#menu');
  if (!btn || !nav) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const toggle = (open) => {
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Chiudi il menù' : 'Apri il menù');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    if (open && !reduce) gsap.fromTo(nav.children, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out', stagger: 0.05 });
  };

  btn.addEventListener('click', () => toggle(btn.getAttribute('aria-expanded') !== 'true'));
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => toggle(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggle(false); });
  matchMedia('(min-width: 992px)').addEventListener('change', (e) => { if (e.matches) toggle(false); });
})();

// Foto Imola a tutto schermo: clic per aprire, frecce o tastiera per scorrere, Esc o clic fuori per chiudere
(() => {
  const links = [...document.querySelectorAll('.js-lightbox')];
  const box = document.querySelector('.lightbox');
  if (!links.length || !box) return;
  const img = box.querySelector('img');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0;

  const show = (n) => {
    i = (n + links.length) % links.length;
    img.src = links[i].getAttribute('href');
    img.alt = links[i].querySelector('img').alt;
    if (!reduce) gsap.fromTo(img, { autoAlpha: 0, scale: 0.96 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'power2.out' });
  };

  links.forEach((a, n) => a.addEventListener('click', (e) => {
    e.preventDefault();
    box.showModal();
    show(n);
  }));
  box.querySelector('.lb-close').addEventListener('click', () => box.close());
  box.querySelector('.lb-prev').addEventListener('click', () => show(i - 1));
  box.querySelector('.lb-next').addEventListener('click', () => show(i + 1));
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });
})();

// Un video alla volta: quando ne parte uno, gli altri vanno in pausa
(() => {
  const videos = [...document.querySelectorAll('video')];
  videos.forEach((v) => v.addEventListener('play', () => videos.forEach((o) => { if (o !== v) o.pause(); })));
})();
