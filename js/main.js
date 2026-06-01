'use strict';

/* =========================================================
   MULLY — Main JS
   ========================================================= */

const isMobile = () => window.innerWidth <= 640;

/* ---- CURSOR ---- */
(function initCursor() {
  if (isMobile()) return;

  const dot    = document.querySelector('.cursor');
  const ring   = document.querySelector('.cursor-ring');
  if (!dot || !ring) return;

  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';
  });

  /* Ring lags behind smoothly */
  function tickRing() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(tickRing);
  }
  tickRing();

  /* Hover state on interactive elements */
  document.querySelectorAll('a, button, .product-card, .review-card, .benefit-feature-card, .step-card, .dg-item').forEach(el => {
    el.addEventListener('mouseenter', () => { dot.classList.add('hovering'); ring.classList.add('hovering'); });
    el.addEventListener('mouseleave', () => { dot.classList.remove('hovering'); ring.classList.remove('hovering'); });
  });
})();

/* ---- NAV ---- */
(function initNav() {
  const nav       = document.querySelector('nav');
  const links     = document.querySelectorAll('.nav-links a[data-section]');
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobile-nav');

  /* Scroll effect */
  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);

    /* Active section highlight */
    const sections = document.querySelectorAll('section[id], div[id]');
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 120) current = s.id;
    });
    links.forEach(a => a.classList.toggle('active', a.dataset.section === current));
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('open');
      hamburger.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    mobileNav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        hamburger.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }
})();

/* ---- SCROLL REVEAL ---- */
(function initReveal() {
  const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  if (!els.length) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => obs.observe(el));
})();

/* ---- STAT COUNTER ---- */
(function initCounters() {
  const cards = document.querySelectorAll('.stat-card[data-value]');
  if (!cards.length) return;

  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  function animateCounter(el, target, suffix, duration = 1600) {
    const start = performance.now();
    const isFloat = target % 1 !== 0;

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOut(progress);
      const value = target * eased;
      el.textContent = (isFloat ? value.toFixed(1) : Math.round(value)) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const card    = e.target;
      const valueEl = card.querySelector('.stat-value');
      const raw     = card.dataset.value;
      const suffix  = card.dataset.suffix || '';
      animateCounter(valueEl, parseFloat(raw), suffix);
      obs.unobserve(card);
    });
  }, { threshold: 0.5 });

  cards.forEach(c => obs.observe(c));
})();

/* ---- GALAXY PARALLAX + HOVER DIM ---- */
(function initGalaxy() {
  if (isMobile()) return;
  const galaxy  = document.getElementById('diffuser-galaxy');
  const items   = document.querySelectorAll('.dg-item');
  if (!galaxy || !items.length) return;

  /* Subtle whole-galaxy shift with mouse */
  document.addEventListener('mousemove', e => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;
    galaxy.style.transform = `translate(${dx * 10}px, ${dy * 7}px)`;
  });

  /* Hover: brighten hovered, dim others */
  items.forEach(item => {
    item.addEventListener('mouseenter', () => {
      items.forEach(other => {
        other.style.opacity = other === item ? '1' : '0.35';
        other.style.transition = 'opacity 0.4s ease';
      });
    });
    item.addEventListener('mouseleave', () => {
      items.forEach(other => { other.style.opacity = '1'; });
    });
  });
})();

/* ---- 3D TILT ON PRODUCT CARDS ---- */
(function initTilt() {
  if (isMobile()) return;
  document.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const cx = r.width / 2;
      const cy = r.height / 2;
      const rotX = ((y - cy) / cy) * -6;
      const rotY = ((x - cx) / cx) * 6;
      card.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

/* ---- MAGNETIC BUTTONS ---- */
(function initMagneticButtons() {
  if (isMobile()) return;
  document.querySelectorAll('.btn-primary, .btn-ghost').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r  = btn.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top  + r.height / 2;
      const dx = (e.clientX - cx) * 0.3;
      const dy = (e.clientY - cy) * 0.3;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
})();

/* ---- PRODUCT CARD BUTTONS ---- */
document.querySelectorAll('.product-btn').forEach(btn => {
  btn.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();
    const card = btn.closest('.product-card');
    if (card && card.href) window.open(card.href, '_blank');
  });
});

/* ---- TOAST ---- */
function showToast(msg) {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 3200);
}

/* ---- FORMS ---- */
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    showToast('Message sent! We\'ll be in touch shortly.');
    contactForm.reset();
  });
}

const subscribeForm = document.getElementById('subscribe-form');
if (subscribeForm) {
  subscribeForm.addEventListener('submit', e => {
    e.preventDefault();
    showToast('You\'re on the list! Exclusive offers incoming.');
    subscribeForm.reset();
  });
}

/* ---- FLAVOR SHOWCASE ---- */
(function initFlavorShowcase() {
  const flavors = [
    {
      name:    'Mullein Mint',
      tag:     'Refreshing · 500 Puffs · $19.99',
      href:    'https://mully.org/products/mullein-mint-500-puffs',
      img:     'https://mully.org/cdn/shop/files/Untitled_design_3.svg?v=1737043782',
      emoji:   '🌿',
      color:   '#2ddc7a',
      glow:    'rgba(45,220,122,0.14)',
    },
    {
      name:    'Mullein Peach',
      tag:     'Sweet & Fruity · 500 Puffs · $19.99',
      href:    'https://mully.org/products/peach-diffuser',
      img:     'https://mully.org/cdn/shop/files/MULLY_9b1c961e-7625-4ff2-a551-3332f286d65e.svg?v=1743117632',
      emoji:   '🍑',
      color:   '#ff7e5f',
      glow:    'rgba(255,126,95,0.14)',
    },
    {
      name:    'Mullein Menthol',
      tag:     'Cool & Crisp · 500 Puffs · $19.99',
      href:    'https://mully.org/products/mullein-menthol-diffuser',
      img:     'https://mully.org/cdn/shop/files/MULLY_2_72c15355-01f6-4994-98dd-fba28cc3cdd2.png?v=1743206571',
      emoji:   '❄️',
      color:   '#38d4e8',
      glow:    'rgba(56,212,232,0.14)',
    },
    {
      name:    'Mullein Tobacco',
      tag:     'Smooth & Warm · 500 Puffs · $19.99',
      href:    'https://mully.org/products/mullein-tobacco-diffuser',
      img:     'https://mully.org/cdn/shop/files/MULLY_3_6d8a0ec1-80ab-4f33-80ad-0933270f38ea.png?v=1743206802',
      emoji:   '🍂',
      color:   '#c8914a',
      glow:    'rgba(200,145,74,0.14)',
    },
  ];

  const showcase  = document.getElementById('flavor-showcase');
  const glowEl    = document.getElementById('fs-glow');
  const ringEl    = showcase?.querySelector('.fs-ring');
  const imgEl     = document.getElementById('fs-img');
  const emojiEl   = document.getElementById('fs-emoji');
  const nameEl    = document.getElementById('fs-flavor-name');
  const tagEl     = document.getElementById('fs-flavor-tag');
  const shopBtn   = document.getElementById('fs-shop-btn');
  const tabs      = document.querySelectorAll('.fs-tab');
  const product   = document.getElementById('fs-product');
  const progressBar = document.getElementById('fs-progress-bar');

  if (!showcase) return;

  let current   = 0;
  let timer     = null;
  let progAnim  = null;
  const DURATION = 3500;

  function applyFlavor(idx) {
    const f = flavors[idx];

    /* Color vars */
    showcase.style.setProperty('--fs-active-color', f.color);
    showcase.style.setProperty('--fs-color', f.glow);

    /* Glow */
    glowEl.style.background = `radial-gradient(circle, ${f.glow}, transparent 65%)`;

    /* Ring dot */
    if (ringEl) {
      ringEl.style.setProperty('--fs-color', f.color);
    }

    /* Tabs */
    tabs.forEach((t, i) => {
      const isActive = i === idx;
      t.classList.toggle('active', isActive);
      t.setAttribute('aria-selected', isActive);
    });

    /* Info text */
    nameEl.textContent = f.name;
    tagEl.textContent  = f.tag;
    shopBtn.href       = f.href;
    shopBtn.style.borderColor = f.color;
    shopBtn.style.color       = f.color;

    /* Image swap with animation */
    product.classList.add('exiting');
    setTimeout(() => {
      imgEl.src = f.img;
      imgEl.alt = f.name + ' Diffuser';
      imgEl.style.display = 'block';
      emojiEl.style.display = 'none';

      imgEl.onerror = () => {
        imgEl.style.display = 'none';
        emojiEl.textContent = f.emoji;
        emojiEl.style.display = 'block';
      };

      /* Update drop shadow color */
      imgEl.style.filter = `drop-shadow(0 24px 48px rgba(0,0,0,0.65)) drop-shadow(0 0 40px ${f.glow})`;

      product.classList.remove('exiting');
      product.classList.add('entering');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => { product.classList.remove('entering'); });
      });
    }, 260);
  }

  function startProgress() {
    cancelAnimationFrame(progAnim);
    progressBar.style.transition = 'none';
    progressBar.style.width = '0%';

    let start = null;
    function step(ts) {
      if (!start) start = ts;
      const pct = Math.min(((ts - start) / DURATION) * 100, 100);
      progressBar.style.width = pct + '%';
      if (pct < 100) progAnim = requestAnimationFrame(step);
    }
    progAnim = requestAnimationFrame(step);
  }

  function advance() {
    current = (current + 1) % flavors.length;
    applyFlavor(current);
    startProgress();
  }

  function startTimer() {
    clearInterval(timer);
    timer = setInterval(advance, DURATION);
  }

  function stopTimer() {
    clearInterval(timer);
    cancelAnimationFrame(progAnim);
  }

  /* Tab click */
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      current = i;
      applyFlavor(current);
      stopTimer();
      startProgress();
      startTimer();
    });
  });

  /* Pause on hover */
  showcase.addEventListener('mouseenter', stopTimer);
  showcase.addEventListener('mouseleave', () => { startProgress(); startTimer(); });

  /* Init */
  applyFlavor(0);
  startProgress();
  startTimer();
})();

/* ---- TICKER PAUSE ---- */
const tickerTrack = document.querySelector('.ticker-track');
if (tickerTrack) {
  const wrap = tickerTrack.parentElement;
  wrap.addEventListener('mouseenter', () => tickerTrack.style.animationPlayState = 'paused');
  wrap.addEventListener('mouseleave', () => tickerTrack.style.animationPlayState = 'running');
}

/* ---- SMOOTH HERO ORB MOUSE TRACK ---- */
(function initOrbFollow() {
  const orbs = document.querySelectorAll('.hero-orb, .hero-ring');
  if (!orbs.length || isMobile()) return;
  document.addEventListener('mousemove', e => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;
    orbs.forEach((orb, i) => {
      const factor = (i + 1) * 4;
      orb.style.transform = `translate(${dx * factor}px, ${dy * factor}px)`;
    });
  });
})();
