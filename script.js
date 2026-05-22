/**
 * GRANTA AIRLINES — Ticket Landing v2
 * Full Interactive JavaScript
 */
'use strict';

/* ============================================================
   PAGE LOAD
   ============================================================ */
window.addEventListener('load', () => {
  document.body.classList.add('loaded');
});

/* ============================================================
   COUNTDOWN
   ============================================================ */
(function initCountdown() {
  const flightDate = new Date('2026-05-23T14:00:00+05:00');
  const pad = n => String(n).padStart(2, '0');

  function setWithFlip(el, val) {
    if (!el) return;
    const str = pad(val);
    if (el.textContent !== str) {
      el.style.transform = 'translateY(-4px)';
      el.style.opacity = '0.4';
      requestAnimationFrame(() => setTimeout(() => {
        el.textContent = str;
        el.style.transform = 'translateY(0)';
        el.style.opacity = '1';
      }, 100));
    }
  }

  function update() {
    const diff = flightDate - Date.now();
    if (diff <= 0) return;
    setWithFlip(document.getElementById('cd-days'), Math.floor(diff / 86400000));
    setWithFlip(document.getElementById('cd-hours'), Math.floor((diff % 86400000) / 3600000));
    setWithFlip(document.getElementById('cd-mins'), Math.floor((diff % 3600000) / 60000));
    setWithFlip(document.getElementById('cd-secs'), Math.floor((diff % 60000) / 1000));
  }
  update();
  setInterval(update, 1000);
})();

/* ============================================================
   BACKGROUND CANVAS PARTICLES
   ============================================================ */
(function initCanvas() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.vx = (Math.random() - 0.5) * 0.25;
      this.vy = (Math.random() - 0.5) * 0.25;
      this.r = Math.random() * 1.2 + 0.3;
      this.phase = Math.random() * Math.PI * 2;
    }
    update() {
      this.x += this.vx; this.y += this.vy;
      this.phase += 0.018;
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    get alpha() { return 0.08 + Math.sin(this.phase) * 0.12; }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(96,165,250,${this.alpha})`;
      ctx.fill();
    }
  }

  function init() {
    particles = Array.from({ length: Math.min(Math.floor(W * H / 9000), 100) }, () => new Particle());
  }

  function drawLines() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d = Math.hypot(dx, dy);
        if (d < 90) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(59,130,246,${(1 - d / 90) * 0.07})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    drawLines();
    requestAnimationFrame(animate);
  }

  resize(); init(); animate();
  window.addEventListener('resize', () => { resize(); init(); });
})();

/* ============================================================
   HEADER SCROLL
   ============================================================ */
(function initHeader() {
  const h = document.getElementById('header');
  window.addEventListener('scroll', () => {
    h && h.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
})();

/* ============================================================
   SCROLL REVEAL
   ============================================================ */
(function initReveal() {
  const els = document.querySelectorAll('.reveal, .ticket-card, .review-card, .benefit-item, .safety-card, .info-card');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.07, rootMargin: '0px 0px -30px 0px' });
  els.forEach((el, i) => {
    if (!el.classList.contains('reveal')) el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 4) * 55}ms`;
    io.observe(el);
  });
})();

/* ============================================================
   BARCODE DRAW
   ============================================================ */
(function drawBarcodes() {
  document.querySelectorAll('.barcode-canvas').forEach(canvas => {
    const etk = canvas.dataset.etk || 'ETK';
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0a1628';
    let x = 3;
    const chars = etk.split('').map(c => c.charCodeAt(0));
    for (let i = 0; i < 60 && x < w - 3; i++) {
      const c = chars[i % chars.length];
      const bw = ((c % 3) + 1) * 1.1;
      const gap = (c % 2) + 1;
      ctx.fillRect(x, 3, bw, h - 6);
      x += bw + gap;
    }
  });
})();

/* ============================================================
   BOARDING PASS 3D TILT
   ============================================================ */
(function initTilt() {
  document.querySelectorAll('.boarding-pass').forEach(pass => {
    pass.addEventListener('mousemove', e => {
      const r = pass.getBoundingClientRect();
      const dx = (e.clientX - r.left - r.width / 2) / (r.width / 2);
      const dy = (e.clientY - r.top - r.height / 2) / (r.height / 2);
      pass.style.transform = `translateY(-3px) perspective(700px) rotateX(${dy * -3}deg) rotateY(${dx * 3}deg)`;
    });
    pass.addEventListener('mouseleave', () => {
      pass.style.transition = 'transform 0.5s ease';
      pass.style.transform = 'translateY(0) perspective(700px) rotateX(0) rotateY(0)';
      setTimeout(() => { pass.style.transition = ''; }, 500);
    });
  });
})();

/* ============================================================
   MODAL
   ============================================================ */
(function initModal() {
  const overlay = document.getElementById('modal-overlay');
  const closeBtn = document.getElementById('modal-close');
  const img = document.getElementById('modal-img');

  function open(src) {
    if (!overlay) return;
    img.src = src;
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
  function close() {
    overlay && overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.btn-zoom').forEach(btn => {
    btn.addEventListener('click', () => open(btn.dataset.img));
  });
  closeBtn && closeBtn.addEventListener('click', close);
  overlay && overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();

/* ============================================================
   COPY ETK
   ============================================================ */
(function initCopy() {
  document.querySelectorAll('.btn-copy-etk').forEach(btn => {
    btn.addEventListener('click', () => {
      navigator.clipboard.writeText(btn.dataset.etk)
        .then(() => showToast('ETK скопирован: ' + btn.dataset.etk))
        .catch(() => showToast('Не удалось скопировать'));
    });
  });
})();

/* ============================================================
   DOWNLOAD BOARDING PASS
   ============================================================ */
(function initDownload() {
  const files = ['images/boarding-pass.png', 'images/boarding-pass-2.png'];

  document.getElementById('btn-download-header')?.addEventListener('click', () => {
    files.forEach((f, i) => setTimeout(() => {
      const a = document.createElement('a');
      a.href = f; a.download = `granta-boarding-pass-R386VY-p${i + 1}.png`; a.click();
    }, i * 300));
  });

  document.querySelectorAll('[data-pass]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.pass) - 1;
      const a = document.createElement('a');
      a.href = files[idx];
      a.download = `granta-boarding-pass-R386VY-p${btn.dataset.pass}.png`;
      a.click();
    });
  });
})();

/* ============================================================
   CALENDAR
   ============================================================ */
(function initCalendar() {
  document.getElementById('btn-add-calendar')?.addEventListener('click', () => {
    const s = '20260523T090000Z', e = '20260523T113000Z';
    const title = encodeURIComponent('Рейс R386VY: УФА → Камышлы — Granta Airlines');
    const details = encodeURIComponent('Пассажиры: MAGDANOVA SABINA (1A) · AHMETSHINA ALINA (2C) | Выход: 1 | 13:00 посадка');
    const loc = encodeURIComponent('Аэропорт Уфа (UFA)');
    window.open(`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${s}/${e}&details=${details}&location=${loc}`, '_blank');
  });
})();

/* ============================================================
   SHARE
   ============================================================ */
(function initShare() {
  document.getElementById('btn-share')?.addEventListener('click', async () => {
    const d = { title: 'Granta Airlines R386VY', text: 'УФА → Камышлы · 23.05.2026', url: location.href };
    if (navigator.share) { try { await navigator.share(d); } catch (_) { } }
    else navigator.clipboard.writeText(location.href).then(() => showToast('Ссылка скопирована!'));
  });
})();

/* ============================================================
   LOYALTY
   ============================================================ */
document.getElementById('btn-loyalty')?.addEventListener('click', () => {
  showToast('Wing Club — скоро открытие! 🚀');
});

// /* =========================================================
//    PILOT SWIPE — JS
// ========================================================= */

// (function initPilotSwipe() {

//   const cardsContainer = document.getElementById('pilot-cards');

//   if (!cardsContainer) return;

//   const nopeBtn = document.getElementById('btn-pilot-nope');
//   const likeBtn = document.getElementById('btn-pilot-like');

//   let cards = Array.from(
//     cardsContainer.querySelectorAll('.pilot-card')
//   );

//   let isDragging = false;
//   let startX = 0;
//   let startY = 0;
//   let currentX = 0;

//   let activeCard = null;
//   let animating = false;

//   /* =========================================================
//      LAYOUT STACK
//   ========================================================= */

//   function layoutCards() {

//     cards.forEach((card, index) => {

//       card.style.zIndex = 100 - index;

//       if (index === 0) {
//         card.style.transform =
//           'translate3d(0px,0px,0px) scale(1)';
//       }

//       else if (index === 1) {
//         card.style.transform =
//           'translate3d(0px,12px,0px) scale(0.96)';
//       }

//       else if (index === 2) {
//         card.style.transform =
//           'translate3d(0px,24px,0px) scale(0.92)';
//       }

//       else {
//         card.style.transform =
//           'translate3d(0px,36px,0px) scale(0.88)';
//       }

//     });

//   }

//   layoutCards();

//   /* =========================================================
//      HELPERS
//   ========================================================= */

//   function getTopCard() {
//     return cards[0];
//   }

//   function resetStamps(card) {

//     const likeStamp =
//       card.querySelector('.pilot-card__like-stamp');

//     const nopeStamp =
//       card.querySelector('.pilot-card__nope-stamp');

//     if (likeStamp) {
//       likeStamp.style.opacity = '0';
//     }

//     if (nopeStamp) {
//       nopeStamp.style.opacity = '0';
//     }

//   }

//   /* =========================================================
//      SWIPE
//   ========================================================= */

//   function swipeCard(direction) {

//     if (animating) return;

//     const card = getTopCard();

//     if (!card) return;

//     animating = true;

//     const isLike = direction === 'right';

//     const moveX =
//       isLike
//         ? window.innerWidth + 300
//         : -window.innerWidth - 300;

//     const rotate =
//       isLike ? 28 : -28;

//     const stamp = card.querySelector(
//       isLike
//         ? '.pilot-card__like-stamp'
//         : '.pilot-card__nope-stamp'
//     );

//     if (stamp) {
//       stamp.style.opacity = '1';
//     }

//     card.style.transition =
//       'transform 0.45s cubic-bezier(0.4,0,0.2,1), opacity 0.45s ease';

//     card.style.transform =
//       `translate3d(${moveX}px,0,0) rotate(${rotate}deg)`;

//     card.style.opacity = '0';

//     card.addEventListener('transitionend', () => {

//       card.remove();

//       cards.shift();

//       if (cards.length > 0) {

//         requestAnimationFrame(() => {
//           layoutCards();
//         });

//       } else {

//         cardsContainer.innerHTML = `
//           <div class="pilot-all-done">
//             <div style="font-size:56px;margin-bottom:16px;">
//               ✈️
//             </div>

//             <div style="
//               color:white;
//               font-size:22px;
//               font-weight:700;
//               margin-bottom:12px;
//             ">
//               Все пилоты просмотрены
//             </div>

//             <div style="
//               color:rgba(255,255,255,0.65);
//               font-size:14px;
//               margin-bottom:24px;
//             ">
//               Можно начать заново
//             </div>

//             <button
//               onclick="location.reload()"
//               style="
//                 height:48px;
//                 padding:0 22px;
//                 border:none;
//                 border-radius:14px;
//                 background:#2563eb;
//                 color:white;
//                 font-weight:700;
//                 cursor:pointer;
//               "
//             >
//               Смотреть снова
//             </button>
//           </div>
//         `;

//       }

//       animating = false;

//     }, { once: true });

//   }

//   /* =========================================================
//      POINTER DOWN
//   ========================================================= */

//   function onPointerDown(e) {

//     if (animating) return;

//     const card = getTopCard();

//     if (!card) return;

//     activeCard = card;

//     isDragging = true;

//     startX =
//       e.touches
//         ? e.touches[0].clientX
//         : e.clientX;

//     startY =
//       e.touches
//         ? e.touches[0].clientY
//         : e.clientY;

//     currentX = 0;

//     card.style.transition = 'none';

//   }

//   /* =========================================================
//      POINTER MOVE
//   ========================================================= */

//   function onPointerMove(e) {

//     if (!isDragging || !activeCard) return;

//     const clientX =
//       e.touches
//         ? e.touches[0].clientX
//         : e.clientX;

//     const clientY =
//       e.touches
//         ? e.touches[0].clientY
//         : e.clientY;

//     currentX = clientX - startX;

//     const currentY =
//       clientY - startY;

//     const rotate =
//       currentX * 0.08;

//     activeCard.style.transform =
//       `translate3d(${currentX}px,${currentY * 0.08}px,0)
//        rotate(${rotate}deg)`;

//     const likeStamp =
//       activeCard.querySelector('.pilot-card__like-stamp');

//     const nopeStamp =
//       activeCard.querySelector('.pilot-card__nope-stamp');

//     const opacity =
//       Math.min(Math.abs(currentX) / 120, 1);

//     if (currentX > 20) {

//       if (likeStamp) {
//         likeStamp.style.opacity = opacity;
//       }

//       if (nopeStamp) {
//         nopeStamp.style.opacity = 0;
//       }

//     }

//     else if (currentX < -20) {

//       if (nopeStamp) {
//         nopeStamp.style.opacity = opacity;
//       }

//       if (likeStamp) {
//         likeStamp.style.opacity = 0;
//       }

//     }

//     else {

//       resetStamps(activeCard);

//     }

//   }

//   /* =========================================================
//      POINTER UP
//   ========================================================= */

//   function onPointerUp() {

//     if (!isDragging || !activeCard) return;

//     isDragging = false;

//     const threshold = 100;

//     if (currentX > threshold) {

//       swipeCard('right');

//     }

//     else if (currentX < -threshold) {

//       swipeCard('left');

//     }

//     else {

//       activeCard.style.transition =
//         'transform 0.35s cubic-bezier(0.4,0,0.2,1)';

//       activeCard.style.transform =
//         'translate3d(0px,0px,0px) rotate(0deg)';

//       resetStamps(activeCard);

//     }

//     activeCard = null;

//   }

//   /* =========================================================
//      EVENTS
//   ========================================================= */

//   cardsContainer.addEventListener(
//     'mousedown',
//     onPointerDown
//   );

//   cardsContainer.addEventListener(
//     'touchstart',
//     onPointerDown,
//     { passive: true }
//   );

//   document.addEventListener(
//     'mousemove',
//     onPointerMove
//   );

//   document.addEventListener(
//     'touchmove',
//     onPointerMove,
//     { passive: true }
//   );

//   document.addEventListener(
//     'mouseup',
//     onPointerUp
//   );

//   document.addEventListener(
//     'touchend',
//     onPointerUp
//   );

//   /* =========================================================
//      BUTTONS
//   ========================================================= */

//   nopeBtn?.addEventListener('click', () => {
//     swipeCard('left');
//   });

//   likeBtn?.addEventListener('click', () => {
//     swipeCard('right');
//   });

// })();

/* ============================================================
   SEAT MAP INTERACTION
   ============================================================ */
(function initSeatMap() {
  document.querySelectorAll('.seat--free').forEach(s => {
    s.addEventListener('click', () => showToast('Место ' + s.dataset.seat + ' — изменение недоступно'));
  });
})();

/* ============================================================
   PROMO PARALLAX
   ============================================================ */
(function initParallax() {
  const wrap = document.getElementById('promo-brochure-wrap');
  if (!wrap) return;
  window.addEventListener('scroll', () => {
    const r = wrap.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) {
      const p = (window.innerHeight - r.top) / (window.innerHeight + r.height);
      const off = (p - 0.5) * 36;
      const img = wrap.querySelector('.promo-image');
      if (img) img.style.transform = `scale(1.1) translateY(${off}px)`;
    }
  }, { passive: true });
})();

/* ============================================================
   TOAST
   ============================================================ */
function showToast(msg, ms = 3000) {
  const t = document.getElementById('toast');
  const tx = document.getElementById('toast-text');
  if (!t || !tx) return;
  tx.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove('show'), ms);
}

/* ============================================================
   KEYBOARD
   ============================================================ */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const o = document.getElementById('modal-overlay');
    if (o?.classList.contains('active')) { o.classList.remove('active'); document.body.style.overflow = ''; }
  }
  if (e.key === 'ArrowLeft') document.getElementById('btn-pilot-nope')?.click();
  if (e.key === 'ArrowRight') document.getElementById('btn-pilot-like')?.click();
});
