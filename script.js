/**
 * GRANTA AIRLINES — Ticket Landing Page
 * Interactive JavaScript
 */

'use strict';

/* ============================================================
   COUNTDOWN TIMER
   ============================================================ */
(function initCountdown() {
  const flightDate = new Date('2026-05-23T14:00:00+05:00');

  function updateCountdown() {
    const now = new Date();
    const diff = flightDate - now;

    if (diff <= 0) {
      document.getElementById('cd-days').textContent  = '00';
      document.getElementById('cd-hours').textContent = '00';
      document.getElementById('cd-mins').textContent  = '00';
      document.getElementById('cd-secs').textContent  = '00';
      return;
    }

    const days  = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins  = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs  = Math.floor((diff % (1000 * 60)) / 1000);

    const pad = n => String(n).padStart(2, '0');

    const els = {
      days:  document.getElementById('cd-days'),
      hours: document.getElementById('cd-hours'),
      mins:  document.getElementById('cd-mins'),
      secs:  document.getElementById('cd-secs'),
    };

    // Animate digit flip on change
    function setWithFlip(el, val) {
      if (el && el.textContent !== pad(val)) {
        el.style.transform = 'translateY(-4px)';
        el.style.opacity   = '0.5';
        setTimeout(() => {
          el.textContent   = pad(val);
          el.style.transform = 'translateY(0)';
          el.style.opacity   = '1';
        }, 120);
      }
    }

    setWithFlip(els.days,  days);
    setWithFlip(els.hours, hours);
    setWithFlip(els.mins,  mins);
    setWithFlip(els.secs,  secs);
  }

  // Add CSS transition to digit elements
  ['cd-days', 'cd-hours', 'cd-mins', 'cd-secs'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.transition = 'transform 0.12s ease, opacity 0.12s ease';
  });

  updateCountdown();
  setInterval(updateCountdown, 1000);
})();

/* ============================================================
   BACKGROUND CANVAS — ANIMATED PARTICLES
   ============================================================ */
(function initCanvas() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width, height, particles;

  function resize() {
    width  = canvas.width  = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x  = Math.random() * width;
      this.y  = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = (Math.random() - 0.5) * 0.3;
      this.r  = Math.random() * 1.5 + 0.3;
      this.alpha = Math.random() * 0.5 + 0.1;
      this.pulse = Math.random() * Math.PI * 2;
    }
    update() {
      this.x    += this.vx;
      this.y    += this.vy;
      this.pulse += 0.02;
      this.alpha = 0.1 + Math.sin(this.pulse) * 0.15;
      if (this.x < 0 || this.x > width || this.y < 0 || this.y > height) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(96,165,250,${this.alpha})`;
      ctx.fill();
    }
  }

  function initParticles() {
    const count = Math.min(Math.floor((width * height) / 8000), 120);
    particles = Array.from({ length: count }, () => new Particle());
  }

  function drawConnections() {
    const maxDist = 100;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.08;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(59,130,246,${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach(p => { p.update(); p.draw(); });
    drawConnections();
    requestAnimationFrame(animate);
  }

  resize();
  initParticles();
  animate();
  window.addEventListener('resize', () => { resize(); initParticles(); });
})();

/* ============================================================
   HEADER SCROLL EFFECT
   ============================================================ */
(function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  function onScroll() {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
})();

/* ============================================================
   SCROLL REVEAL ANIMATION
   ============================================================ */
(function initScrollReveal() {
  const sections = document.querySelectorAll('section, .boarding-pass, .info-card, .safety-card, .benefit-item');
  sections.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  sections.forEach(el => observer.observe(el));
})();

/* ============================================================
   BARCODE CANVAS (stub)
   ============================================================ */
(function initBarcode() {
  const canvas = document.getElementById('barcode-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);

  // Generate pseudo barcode stripes based on ETK string
  const etk    = '4212428265365C1';
  const chars   = etk.split('').map(c => c.charCodeAt(0));
  const barCount = 40;
  let x = 4;

  ctx.fillStyle = '#0a1628';
  for (let i = 0; i < barCount; i++) {
    const charVal  = chars[i % chars.length];
    const barWidth = ((charVal % 3) + 1) * 1.3;
    const gap      = ((charVal % 2) + 1);
    ctx.fillRect(x, 4, barWidth, h - 8);
    x += barWidth + gap;
    if (x > w - 4) break;
  }
})();

/* ============================================================
   QR CODE (simple visual approximation)
   ============================================================ */
(function initQR() {
  const canvas = document.getElementById('qr-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const size = canvas.width; // 160
  const cellCount = 21;
  const cell = Math.floor(size / cellCount);
  const seed = '4212428265365C1R386VY';

  // Simple deterministic pseudo-QR visual (not real QR, just aesthetic)
  function hashChar(s, i) {
    let h = 0;
    for (let j = 0; j < s.length; j++) h = (h * 31 + s.charCodeAt(j) + i) & 0xffff;
    return h;
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#0a1628';

  for (let row = 0; row < cellCount; row++) {
    for (let col = 0; col < cellCount; col++) {
      // Finder patterns (corners)
      const inFinder =
        (row < 7 && col < 7) ||
        (row < 7 && col >= cellCount - 7) ||
        (row >= cellCount - 7 && col < 7);

      if (inFinder) {
        const inner = row >= 1 && row <= 5 && col >= 1 && col <= 5;
        const innerInner = row >= 2 && row <= 4 && col >= 2 && col <= 4;
        if (
          (row === 0 || row === 6 || col === 0 || col === 6) ||
          (row >= cellCount - 7 && (row === cellCount - 7 || row === cellCount - 1 || col === 0 || col === 6)) ||
          (col >= cellCount - 7 && (col === cellCount - 7 || col === cellCount - 1 || row === 0 || row === 6))
        ) {
          ctx.fillRect(col * cell, row * cell, cell, cell);
        } else if (innerInner) {
          ctx.fillRect(col * cell, row * cell, cell, cell);
        }
      } else {
        const val = hashChar(seed, row * cellCount + col);
        if (val % 2 === 0) {
          ctx.fillRect(col * cell, row * cell, cell, cell);
        }
      }
    }
  }
})();

/* ============================================================
   SEAT MAP INTERACTION
   ============================================================ */
(function initSeatMap() {
  const seats = document.querySelectorAll('.seat--free');
  seats.forEach(seat => {
    seat.addEventListener('click', () => {
      const seatId = seat.dataset.seat;
      showToast(`Место ${seatId} — выбор места недоступен для купленного билета`);
    });
  });
})();

/* ============================================================
   MODAL (zoom boarding pass image)
   ============================================================ */
(function initModal() {
  const overlay   = document.getElementById('modal-overlay');
  const closeBtn  = document.getElementById('modal-close');
  const zoomBtn   = document.getElementById('btn-zoom-pass');

  function open()  { overlay && overlay.classList.add('active'); document.body.style.overflow = 'hidden'; }
  function close() { overlay && overlay.classList.remove('active'); document.body.style.overflow = ''; }

  if (zoomBtn)  zoomBtn.addEventListener('click', open);
  if (closeBtn) closeBtn.addEventListener('click', close);
  if (overlay)  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });

  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();

/* ============================================================
   COPY ETK
   ============================================================ */
(function initCopyETK() {
  const btn = document.getElementById('btn-copy-etk');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const etk = document.getElementById('etk-value').textContent;
    navigator.clipboard.writeText(etk).then(() => {
      showToast('ETK номер скопирован!');
    }).catch(() => {
      showToast('Не удалось скопировать');
    });
  });
})();

/* ============================================================
   PRINT
   ============================================================ */
(function initPrint() {
  const btn = document.getElementById('btn-print-pass');
  if (!btn) return;
  btn.addEventListener('click', () => window.print());
})();

/* ============================================================
   DOWNLOAD (download boarding pass image)
   ============================================================ */
(function initDownload() {
  const btns = [
    document.getElementById('btn-download-header'),
    document.getElementById('btn-boarding-pass'),
  ];
  btns.forEach(btn => {
    if (!btn) return;
    btn.addEventListener('click', () => {
      const a = document.createElement('a');
      a.href     = 'images/boarding-pass.png';
      a.download = 'granta-airlines-boarding-pass-R386VY.png';
      a.click();
    });
  });
})();

/* ============================================================
   CALENDAR
   ============================================================ */
(function initCalendar() {
  const btn = document.getElementById('btn-add-calendar');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const start   = '20260523T090000Z'; // 14:00 MSK = 09:00 UTC
    const end     = '20260523T113000Z'; // ~2.5h
    const title   = encodeURIComponent('Рейс R386VY: УФА → Камышлы — Granta Airlines');
    const details = encodeURIComponent('Место: 1A | Класс: Бизнес J | Выход: 1 | Посадка до 13:00 МСК');
    const location = encodeURIComponent('Аэропорт Уфа (UFA)');
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}&details=${details}&location=${location}`;
    window.open(url, '_blank');
  });
})();

/* ============================================================
   SHARE
   ============================================================ */
(function initShare() {
  const btn = document.getElementById('btn-share');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    const data = {
      title: 'Мой рейс — Granta Airlines R386VY',
      text:  'УФА → Камышлы · 23 мая 2026 · Место 1A',
      url:   window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(data);
      } catch (_) {}
    } else {
      navigator.clipboard.writeText(window.location.href).then(() => {
        showToast('Ссылка скопирована!');
      });
    }
  });
})();

/* ============================================================
   LOYALTY BUTTON
   ============================================================ */
(function initLoyalty() {
  const btn = document.getElementById('btn-loyalty');
  if (!btn) return;
  btn.addEventListener('click', () => {
    showToast('Wing Club — скоро открытие! Следите за обновлениями.');
  });
})();

/* ============================================================
   BOARDING PASS — HOVER 3D TILT EFFECT
   ============================================================ */
(function initTilt() {
  const pass = document.getElementById('boarding-pass');
  if (!pass) return;

  pass.addEventListener('mousemove', e => {
    const rect = pass.getBoundingClientRect();
    const cx   = rect.left + rect.width  / 2;
    const cy   = rect.top  + rect.height / 2;
    const dx   = (e.clientX - cx) / (rect.width  / 2);
    const dy   = (e.clientY - cy) / (rect.height / 2);
    const tiltX = dy * -4;
    const tiltY = dx *  4;
    pass.style.transform = `translateY(-4px) perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
  });

  pass.addEventListener('mouseleave', () => {
    pass.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
    pass.style.transform  = 'translateY(0) perspective(800px) rotateX(0) rotateY(0)';
    setTimeout(() => { pass.style.transition = ''; }, 500);
  });
})();

/* ============================================================
   PROMO IMAGE PARALLAX
   ============================================================ */
(function initParallax() {
  const wrap = document.getElementById('promo-brochure-wrap');
  if (!wrap) return;

  window.addEventListener('scroll', () => {
    const rect = wrap.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
      const offset   = (progress - 0.5) * 40;
      const img      = wrap.querySelector('.promo-image');
      if (img) img.style.transform = `scale(1.1) translateY(${offset}px)`;
    }
  }, { passive: true });
})();

/* ============================================================
   TOAST NOTIFICATION
   ============================================================ */
function showToast(message, duration = 3000) {
  const toast     = document.getElementById('toast');
  const toastText = document.getElementById('toast-text');
  if (!toast || !toastText) return;

  toastText.textContent = message;
  toast.classList.add('show');

  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove('show');
  }, duration);
}

/* ============================================================
   STAGGERED INFO CARDS ANIMATION
   ============================================================ */
(function initCardStagger() {
  const cards = document.querySelectorAll('.info-card, .safety-card');
  cards.forEach((card, i) => {
    card.style.transitionDelay = `${i * 60}ms`;
  });
})();

/* ============================================================
   BENEFIT ITEMS STAGGER
   ============================================================ */
(function initBenefitStagger() {
  const items = document.querySelectorAll('.benefit-item');
  items.forEach((item, i) => {
    item.style.transitionDelay = `${i * 80}ms`;
  });
})();

/* ============================================================
   FLIGHT STATUS LIVE UPDATE (simulation)
   ============================================================ */
(function initFlightStatus() {
  const statusEl = document.querySelector('.status-on-time');
  if (!statusEl) return;

  const statuses = [
    { text: 'По расписанию', cls: 'status-on-time', color: 'var(--green-glow)' },
  ];

  // Simulate occasional updates
  let idx = 0;
  function cycleStatus() {
    const s = statuses[idx % statuses.length];
    statusEl.textContent  = s.text;
    statusEl.style.color  = s.color;
    idx++;
  }

  setInterval(cycleStatus, 30000);
})();

/* ============================================================
   KEYBOARD SHORTCUTS INFO
   ============================================================ */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const overlay = document.getElementById('modal-overlay');
    if (overlay && overlay.classList.contains('active')) {
      overlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  }
});

/* ============================================================
   PAGE LOAD ANIMATION
   ============================================================ */
window.addEventListener('load', () => {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.5s ease';
  requestAnimationFrame(() => {
    document.body.style.opacity = '1';
  });
});
