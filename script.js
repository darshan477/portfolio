/* ============================================================
   DHARSHAN J — PORTFOLIO
   Interactions:
   - boot sequence (skippable, skipped for reduced motion)
   - reveal-on-scroll (IntersectionObserver)
   - decrypt scramble on hero name + typewriter tagline
   - starfield canvas (twinkle + occasional shooting star)
   - scroll progress hairline + nebula parallax (scroll + cursor)
   - cursor reticle trail, telemetry HUD, rail-nav section sync
   - project hover preview that follows the cursor
   - mobile nav, active-section highlighting, copy-email, mailto form
   ============================================================ */
(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  /* ---- Footer year ---------------------------------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---- Boot sequence -------------------------------------- */
  const bootOverlay = document.getElementById('bootOverlay');
  const bootLines = ['bootLine1', 'bootLine2', 'bootLine3', 'bootLine4']
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const bootBar = document.getElementById('bootBarFill');

  let bootDone = false;
  function finishBoot() {
    if (bootDone) return;
    bootDone = true;
    if (bootOverlay) bootOverlay.classList.add('is-done');
    startHeroFx();
    if (bootOverlay) setTimeout(() => bootOverlay.remove(), 600);
  }

  if (bootOverlay && !prefersReduced) {
    document.body.classList.add('is-booting');
    let i = 0;
    const step = () => {
      if (bootDone) return;
      if (i < bootLines.length) {
        bootLines[i].classList.add('is-in');
        if (bootBar) bootBar.style.width = ((i + 1) / bootLines.length * 100) + '%';
        i++;
        setTimeout(step, i === bootLines.length ? 320 : 260);
      } else {
        finishBoot();
      }
    };
    setTimeout(step, 180);
    const skip = () => { finishBoot(); window.removeEventListener('pointerdown', skip); window.removeEventListener('keydown', skip); };
    window.addEventListener('pointerdown', skip);
    window.addEventListener('keydown', skip);
  } else {
    if (bootOverlay) bootOverlay.remove();
    document.body.classList.add('is-booting'); // to be removed below via rAF
    requestAnimationFrame(() => { document.body.classList.remove('is-booting'); startHeroFx(); });
  }
  // safety: never trap the user behind the overlay
  setTimeout(finishBoot, 4000);

  /* ---- Reveal on scroll ----------------------------------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---- Hero FX: scramble + typewriter --------------------- */
  let heroFxStarted = false;
  function startHeroFx() {
    if (heroFxStarted) return;
    heroFxStarted = true;

    if (!prefersReduced) {
      const GLYPHS = '!<>-_\\/[]{}—=+*^?#____XYZ0123456789';
      document.querySelectorAll('[data-scramble]').forEach((el) => {
        const target = el.dataset.scramble;
        let frame = 0;
        const total = 28;
        const tick = () => {
          frame++;
          const resolved = Math.floor((frame / total) * target.length);
          let out = '';
          for (let c = 0; c < target.length; c++) {
            const ch = target[c];
            if (ch === ' ' || ch === '.') { out += ch; continue; }
            out += c < resolved ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
          el.innerHTML = out.replace('.', '<span class="accent">.</span>');
          // preserve the accent dot styling for "J."
          if (target === 'J.') el.innerHTML = out.charAt(0) + '<span class="accent">.</span>';
          if (frame < total) requestAnimationFrame(tick);
          else el.innerHTML = target === 'J.' ? 'J<span class="accent">.</span>' : target;
        };
        tick();
      });

      const tw = document.querySelector('[data-typewriter]');
      if (tw) {
        const text = tw.dataset.typewriter;
        tw.textContent = '';
        tw.classList.add('is-typing');
        let idx = 0;
        const typeStep = () => {
          idx++;
          tw.textContent = text.slice(0, idx);
          if (idx < text.length) setTimeout(typeStep, 26 + Math.random() * 30);
          else setTimeout(() => tw.classList.remove('is-typing'), 1200);
        };
        setTimeout(typeStep, 450);
      }
    }
  }

  /* ---- Starfield canvas ----------------------------------- */
  const canvas = document.getElementById('starfield');
  const ctx = canvas ? canvas.getContext('2d') : null;
  let stars = [];
  let meteors = [];
  let W = 0, H = 0;

  function sizeCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(220, Math.floor(W * H / 9000));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.4 + 0.3,
      base: Math.random() * 0.55 + 0.15,
      speed: Math.random() * 0.02 + 0.004,
      phase: Math.random() * Math.PI * 2,
      warm: Math.random() > 0.82,
    }));
  }

  function spawnMeteor() {
    const fromTop = Math.random() > 0.5;
    meteors.push({
      x: Math.random() * W * 0.7 + W * 0.15,
      y: fromTop ? -20 : Math.random() * H * 0.3,
      vx: -(Math.random() * 5 + 4),
      vy: Math.random() * 3.5 + 2.5,
      life: 1,
      decay: Math.random() * 0.008 + 0.006,
    });
  }

  let starRunning = false;
  function drawStars(t) {
    if (!ctx || prefersReduced) return;
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      const tw = 0.65 + 0.35 * Math.sin(s.phase + t * 0.001 * s.speed * 60);
      const a = s.base * tw;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.warm ? 'rgba(240,180,120,' + a.toFixed(3) + ')' : 'rgba(235,238,255,' + a.toFixed(3) + ')';
      ctx.fill();
    }
    if (Math.random() < 0.0035 && meteors.length < 2) spawnMeteor();
    meteors = meteors.filter((m) => m.life > 0);
    for (const m of meteors) {
      m.x += m.vx; m.y += m.vy; m.life -= m.decay;
      const len = 90;
      const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * len * 0.14, m.y - m.vy * len * 0.14);
      grad.addColorStop(0, 'rgba(255,230,200,' + (0.9 * m.life).toFixed(3) + ')');
      grad.addColorStop(1, 'rgba(255,230,200,0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.vx * len * 0.14, m.y - m.vy * len * 0.14);
      ctx.stroke();
    }
    if (starRunning) requestAnimationFrame(drawStars);
  }

  if (canvas && ctx && !prefersReduced) {
    sizeCanvas();
    window.addEventListener('resize', sizeCanvas);
    starRunning = true;
    requestAnimationFrame(drawStars);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) starRunning = false;
      else if (!starRunning) { starRunning = true; requestAnimationFrame(drawStars); }
    });
  } else if (canvas && ctx && prefersReduced) {
    sizeCanvas();
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(235,238,255,' + (s.base * 0.8).toFixed(3) + ')'; ctx.fill();
    }
  }

  /* ---- Scroll progress + parallax + HUD scroll ------------ */
  const progressEl = document.getElementById('scrollProgress');
  const nebulaImg = document.getElementById('nebulaImg');
  const hudScroll = document.getElementById('hudScroll');
  let mouseNX = 0, mouseNY = 0; // -1..1

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const travelled = window.scrollY;
      const progress = max > 0 ? travelled / max : 0;

      if (progressEl) progressEl.style.width = (progress * 100).toFixed(2) + '%';
      if (hudScroll) hudScroll.textContent = String(Math.round(progress * 100)).padStart(3, '0') + '%';

      if (nebulaImg && !prefersReduced) {
        const sy = Math.min(travelled * 0.045, 110);
        nebulaImg.style.transform =
          'scale(1.07) translate3d(' + (mouseNX * -14).toFixed(1) + 'px,' +
          (sy + mouseNY * -8).toFixed(1) + 'px,0)';
      }
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- Cursor: reticle + HUD coords + parallax cue -------- */
  const reticle = document.getElementById('reticle');
  const hudCursor = document.getElementById('hudCursor');
  if (finePointer && !prefersReduced) {
    let rx = -100, ry = -100, tx = -100, ty = -100, reticleRaf = null;
    const reticleTick = () => {
      rx += (tx - rx) * 0.16; ry += (ty - ry) * 0.16;
      if (reticle) reticle.style.transform = 'translate(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px)';
      if (Math.abs(tx - rx) > 0.4 || Math.abs(ty - ry) > 0.4) reticleRaf = requestAnimationFrame(reticleTick);
      else reticleRaf = null;
    };
    window.addEventListener('pointermove', (e) => {
      tx = e.clientX; ty = e.clientY;
      mouseNX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseNY = (e.clientY / window.innerHeight) * 2 - 1;
      if (reticle && !reticle.classList.contains('is-on')) reticle.classList.add('is-on');
      if (hudCursor) {
        hudCursor.textContent =
          'X ' + String(Math.round(e.clientX)).padStart(4, '0') +
          ' · Y ' + String(Math.round(e.clientY)).padStart(4, '0');
      }
      if (!reticleRaf) reticleRaf = requestAnimationFrame(reticleTick);
      onScroll();
    }, { passive: true });
  }

  /* ---- HUD clock (UTC) ------------------------------------ */
  const hudClock = document.getElementById('hudClock');
  if (hudClock) {
    const pad = (n) => String(n).padStart(2, '0');
    const updateClock = () => {
      const d = new Date();
      hudClock.textContent = pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds());
    };
    updateClock();
    setInterval(updateClock, 1000);
  }

  /* ---- Mobile nav ------------------------------------------ */
  const navToggle = document.getElementById('navToggle');
  const siteNav = document.getElementById('siteNav');

  function closeNav() {
    if (!siteNav || !navToggle) return;
    siteNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const open = siteNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeNav);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeNav();
    });
    window.matchMedia('(min-width: 721px)').addEventListener('change', (event) => {
      if (event.matches) closeNav();
    });
  }

  /* ---- Active section: top nav + rail + HUD --------------- */
  const navLinks = document.querySelectorAll('[data-nav]');
  const railLinks = document.querySelectorAll('[data-rail]');
  const hudSection = document.getElementById('hudSection');
  const sectionIds = ['top', 'about', 'skills', 'work', 'education', 'hobbies', 'contact'];
  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.dataset.nav === id);
            });
            railLinks.forEach((link) => {
              link.classList.toggle('is-active', link.dataset.rail === id);
            });
            if (hudSection) {
              hudSection.textContent = id === 'top' ? 'HOME' : id.toUpperCase();
            }
          }
        });
      },
      { rootMargin: '-40% 0px -55% 0px' }
    );
    sections.forEach((section) => sectionObserver.observe(section));
  } else {
    if (railLinks[0]) railLinks[0].classList.add('is-active');
  }

  /* ---- Project hover preview ------------------------------ */
  const preview = document.getElementById('projectPreview');
  const previewImg = document.getElementById('previewImg');
  const previewNum = document.getElementById('previewNum');
  const previewTitle = document.getElementById('previewTitle');

  if (preview && finePointer && !prefersReduced) {
    let px = 0, py = 0, pvx = 0, pvy = 0, previewRaf = null;
    const previewTick = () => {
      pvx += (px - pvx) * 0.12; pvy += (py - pvy) * 0.12;
      preview.style.transform =
        'translate(' + (pvx - 150).toFixed(1) + 'px,' + (pvy - 210).toFixed(1) + 'px) rotate(-2deg)';
      if (preview.classList.contains('is-on')) previewRaf = requestAnimationFrame(previewTick);
      else previewRaf = null;
    };
    const startPreview = () => { if (!previewRaf) previewRaf = requestAnimationFrame(previewTick); };

    document.querySelectorAll('.project-row').forEach((row) => {
      row.addEventListener('pointerenter', (e) => {
        const meta = row.dataset.preview || '';
        const [num, title] = meta.split(' · ');
        if (previewNum) previewNum.textContent = num || '';
        if (previewTitle) previewTitle.textContent = title || '';
        if (previewImg) previewImg.style.setProperty('--hue', row.style.getPropertyValue('--hue') || '24');
        px = pvx = e.clientX; py = pvy = e.clientY;
        preview.classList.add('is-on');
        startPreview();
      });
      row.addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; });
      row.addEventListener('pointerleave', () => preview.classList.remove('is-on'));
    });
  }

  /* ---- Copy email ------------------------------------------ */
  const copyBtn = document.getElementById('copyEmail');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = 'darshannn80@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        copyBtn.textContent = 'Copied';
        copyBtn.classList.add('is-copied');
        setTimeout(() => {
          copyBtn.textContent = 'Copy';
          copyBtn.classList.remove('is-copied');
        }, 2000);
      } catch {
        copyBtn.textContent = email;
      }
    });
  }

  /* ---- Contact form -> mailto ------------------------------ */
  const form = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const subject = form.subject.value.trim();
      const message = form.message.value.trim();

      if (!name || !email || !subject || !message) {
        if (formStatus) formStatus.textContent = 'Please complete all fields.';
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (formStatus) formStatus.textContent = 'That email address doesn’t look right.';
        form.email.focus();
        return;
      }

      const mailSubject = encodeURIComponent('[Portfolio] ' + subject);
      const mailBody = encodeURIComponent(
        'Hi Dharshan,\n\n' + message + '\n\n— ' + name + ' (' + email + ')'
      );
      window.location.href =
        'mailto:darshannn80@gmail.com?subject=' + mailSubject + '&body=' + mailBody;

      if (formStatus) {
        formStatus.textContent = 'Opening your email client…';
      }
    });
  }
})();
