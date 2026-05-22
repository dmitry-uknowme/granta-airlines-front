/**
 * GRANTA AIRLINES — Pilot Swipe (Tinder-style)
 * Standalone module, included after script.js
 *
 * Fixes:
 *  1. Wrong card behind: cards are now fully rendered by JS with
 *     explicit z-index driven by currentIndex — no stale data-index.
 *  2. Abrupt appearance: next card animates forward IN SYNC
 *     with the drag, not after the swipe completes.
 */
(function PilotSwipe() {
  'use strict';

  /* ── Data ─────────────────────────────────────────────── */
  const PILOTS = [
    {
      name: 'Шамиль Д.',
      meta: 'Старший пилот · 3200+ часов',
      img: 'images/pilot-1.jpg',
      tags: ['Lada Granta', 'УФА', '🎧 Музыка'],
    },
    {
      name: 'Щамиль Н.',
      meta: 'Командир воздушного судна · 850+ часов',
      img: 'images/pilot-3.jpg',
      tags: ['Lada Granta', 'Мелкие опоздания', '☕ Кофе'],
    },
    {
      name: 'Чанган К.',
      meta: 'Командир воздушного судна · 1600+ часов',
      img: 'images/pilot-2.jpg',
      tags: ['Huiloo Pro Max', 'Мелкие опоздания', '☕ Кофе'],
    },
    {
      name: 'Серега В.',
      meta: 'Командир воздушного судна · 300+ часов',
      img: 'images/pilot-4.jpg',
      tags: ['Changan Ultra Zaebis', 'Без опозданий', '☕ Без кофе ('],
    },
    {
      name: 'Камиль Я.',
      meta: 'Командир воздушного судна · 8600+ часов',
      img: 'images/pilot-5.jpg',
      tags: ['УФА', 'Lada Granta', 'Без опозданий', '☕ Кофе', '🎧 Музыка'],
    },
  ];

  /* ── State ────────────────────────────────────────────── */
  let current = 0;      // index of the top card
  let animating = false;
  let drag = { on: false, startX: 0, startY: 0, dx: 0 };
  let dragCard = null;

  /* ── DOM refs ─────────────────────────────────────────── */
  const wrap = document.getElementById('pilot-cards');
  const dotsWrap = document.getElementById('pilot-dots');
  const resultEl = document.getElementById('pilot-result');
  const resultTxt = document.getElementById('pilot-result-text');
  const nopeBtn = document.getElementById('btn-pilot-nope');
  const likeBtn = document.getElementById('btn-pilot-like');

  if (!wrap) return; // section not on page

  /* ── Build dots ───────────────────────────────────────── */
  function buildDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = PILOTS
      .map((_, i) => `<span class="pilot-dot${i === 0 ? ' pilot-dot--active' : ''}"></span>`)
      .join('');
  }

  /* ── Build cards ──────────────────────────────────────── */
  /*
   * All cards are created once and stay in the DOM.
   * We control visibility purely through z-index / transform / opacity.
   * Cards are appended in REVERSE order so that PILOTS[0] is the last
   * child → highest natural paint order → then we override with z-index.
   */
  function buildCards() {
    wrap.innerHTML = '';
    for (let i = PILOTS.length - 1; i >= 0; i--) {
      wrap.appendChild(makeCard(PILOTS[i], i));
    }
    stackAll(false);
  }

  function makeCard(pilot, idx) {
    const el = document.createElement('div');
    el.className = 'pilot-card';
    el.dataset.pi = idx;            // permanent index, never changes
    el.innerHTML = `
      <div class="pilot-card__img-wrap">
        <img src="${pilot.img}" alt="${pilot.name}" class="pilot-card__img" draggable="false"/>
        <div class="pilot-card__gradient"></div>
      </div>
      <div class="pilot-card__info">
        <h3 class="pilot-card__name">${pilot.name}</h3>
        <p class="pilot-card__meta">${pilot.meta}</p>
        <div class="pilot-card__tags">
          ${pilot.tags.map(t => `<span class="pilot-tag">${t}</span>`).join('')}
        </div>
      </div>
      <div class="pilot-card__like-stamp">ВЫБРАТЬ</div>
      <div class="pilot-card__nope-stamp">ДАЛЕЕ</div>`;
    return el;
  }

  /* ── Card lookup ──────────────────────────────────────── */
  const card = (i) => wrap.querySelector(`.pilot-card[data-pi="${i}"]`);

  /* ── Stack positioning ────────────────────────────────── */
  /*
   * rel = pilotIndex - current
   *   0  → top card        (z 100, scale 1,    y 0)
   *   1  → next card       (z  99, scale 0.95, y 14px)
   *   2+ → hidden below    (z  98-, scale 0.9, opacity 0)
   *  <0  → already swiped  (hidden)
   */
  function stackAll(animated) {
    for (let i = 0; i < PILOTS.length; i++) {
      const el = card(i);
      if (!el) continue;
      const rel = i - current;

      el.style.transition = animated
        ? 'transform 0.35s cubic-bezier(.4,0,.2,1), opacity 0.35s ease'
        : 'none';

      if (rel < 0) {
        // already swiped
        Object.assign(el.style, {
          zIndex: '0', opacity: '0',
          transform: 'scale(0.85) translateY(20px)',
          pointerEvents: 'none',
        });
      } else if (rel === 0) {
        // TOP
        Object.assign(el.style, {
          zIndex: '100', opacity: '1',
          transform: 'scale(1) translateY(0)',
          pointerEvents: 'auto', cursor: 'grab',
        });
      } else if (rel === 1) {
        // NEXT — peeks behind top card
        Object.assign(el.style, {
          zIndex: '99', opacity: '1',
          transform: 'scale(0.95) translateY(14px)',
          pointerEvents: 'none',
        });
      } else {
        // further back — fully hidden
        Object.assign(el.style, {
          zIndex: String(100 - rel), opacity: '0',
          transform: 'scale(0.9) translateY(28px)',
          pointerEvents: 'none',
        });
      }
    }
    syncDots();
  }

  /* ── Sync dots with current ───────────────────────────── */
  function syncDots() {
    dotsWrap?.querySelectorAll('.pilot-dot')
      .forEach((d, i) => d.classList.toggle('pilot-dot--active', i === current));
  }

  /* ── During drag: nudge next card toward top-position ─── */
  function nudgeNext(ratio /* 0–1 */) {
    const n = card(current + 1);
    if (!n) return;
    n.style.transition = 'none';
    n.style.transform = `scale(${0.95 + ratio * 0.05}) translateY(${14 - ratio * 14}px)`;
    n.style.opacity = '1';
  }

  /* ── Snap next card back to "behind" state ────────────── */
  function unNudgeNext() {
    const n = card(current + 1);
    if (!n) return;
    n.style.transition = 'transform 0.3s cubic-bezier(.4,0,.2,1)';
    n.style.transform = 'scale(0.95) translateY(14px)';
  }

  /* ── Result banner ────────────────────────────────────── */
  function showResult(liked, name) {
    if (!resultEl) return;
    resultEl.style.display = 'flex';
    resultTxt.textContent = liked ? `${name} поведёт ваш самолёт ✈️` : 'Смотрим дальше...';
    resultEl.style.borderColor = liked ? 'rgba(74,222,128,.4)' : 'rgba(248,113,113,.4)';
    resultTxt.style.color = liked ? 'var(--green-glow)' : '#f87171';
    if ('vibrate' in navigator) navigator.vibrate(liked ? [30, 10, 60] : [60]);
  }

  /* ── All swiped ───────────────────────────────────────── */
  function allDone() {
    wrap.innerHTML = `
      <div class="pilot-all-done">
        <div style="font-size:48px;margin-bottom:12px">🛫</div>
        <p style="font-size:15px;color:var(--text-secondary);margin-bottom:16px">
          Вы просмотрели всех пилотов!
        </p>
        <button onclick="location.reload()"
          style="padding:10px 24px;background:var(--blue-600);color:#fff;border:none;
                 border-radius:8px;font-size:13px;font-weight:700;cursor:pointer;
                 font-family:Inter,sans-serif">
          Смотреть снова
        </button>
      </div>`;
    if (nopeBtn) nopeBtn.disabled = true;
    if (likeBtn) likeBtn.disabled = true;
  }

  /* ── Core swipe ───────────────────────────────────────── */
  function swipe(dir) {
    if (animating || current >= PILOTS.length) return;
    animating = true;

    const top = card(current);
    if (!top) { animating = false; return; }

    const liked = dir === 'right';
    const goX = liked ? window.innerWidth + 300 : -(window.innerWidth + 300);
    const rot = liked ? 28 : -28;

    // Show full stamp
    const stamp = top.querySelector(liked ? '.pilot-card__like-stamp' : '.pilot-card__nope-stamp');
    if (stamp) stamp.style.opacity = '1';

    // 1. Fly top card out
    top.style.transition = 'transform 0.44s cubic-bezier(.4,0,.8,.2), opacity 0.44s ease';
    top.style.transform = `translateX(${goX}px) rotate(${rot}deg)`;
    top.style.opacity = '0';
    top.style.pointerEvents = 'none';

    // 2. Bring next card forward SIMULTANEOUSLY (not after timeout)
    const nxt = card(current + 1);
    if (nxt) {
      nxt.style.transition = 'transform 0.42s cubic-bezier(.4,0,.2,1)';
      nxt.style.transform = 'scale(1) translateY(0)';
      nxt.style.zIndex = '100';
    }

    // 3. After animation finishes: update state, re-stack silently
    setTimeout(() => {
      const name = PILOTS[current]?.name || 'Пилот';
      current++;
      stackAll(false);          // snap everything to correct positions
      showResult(liked, name);
      typeof showToast === 'function' && showToast(liked ? 'Пилот выбран! ✈️' : 'Следующий!');
      if (current >= PILOTS.length) allDone();
      setTimeout(() => { animating = false; }, 80);
    }, 460);
  }

  /* ── Drag / touch handlers ────────────────────────────── */
  function onDown(e) {
    if (animating || current >= PILOTS.length) return;
    const top = card(current);
    if (!top) return;
    drag.on = true;
    drag.startX = (e.touches?.[0] || e).clientX;
    drag.startY = (e.touches?.[0] || e).clientY;
    drag.dx = 0;
    dragCard = top;
    top.style.transition = 'none';
    top.style.cursor = 'grabbing';
  }

  function onMove(e) {
    if (!drag.on || !dragCard || animating) return;
    const t = e.touches?.[0] || e;
    drag.dx = t.clientX - drag.startX;
    const dy = t.clientY - drag.startY;

    dragCard.style.transform =
      `translateX(${drag.dx}px) translateY(${dy * 0.08}px) rotate(${drag.dx * 0.07}deg)`;

    const ratio = Math.min(Math.abs(drag.dx) / 100, 1);
    const ls = dragCard.querySelector('.pilot-card__like-stamp');
    const ns = dragCard.querySelector('.pilot-card__nope-stamp');

    if (drag.dx > 15) {
      if (ls) ls.style.opacity = String(ratio);
      if (ns) ns.style.opacity = '0';
    } else if (drag.dx < -15) {
      if (ns) ns.style.opacity = String(ratio);
      if (ls) ls.style.opacity = '0';
    } else {
      if (ls) ls.style.opacity = '0';
      if (ns) ns.style.opacity = '0';
    }

    nudgeNext(ratio);  // ← live next-card animation
  }

  function onUp() {
    if (!drag.on || !dragCard) return;
    drag.on = false;

    if (drag.dx > 80) {
      swipe('right');
    } else if (drag.dx < -80) {
      swipe('left');
    } else {
      // Snap back
      dragCard.style.transition = 'transform 0.3s cubic-bezier(.4,0,.2,1)';
      dragCard.style.transform = 'scale(1) translateY(0)';
      dragCard.style.cursor = 'grab';
      dragCard.querySelectorAll('.pilot-card__like-stamp, .pilot-card__nope-stamp')
        .forEach(s => { s.style.opacity = '0'; });
      unNudgeNext();
    }
    dragCard = null;
  }

  /* ── Bind events ──────────────────────────────────────── */
  wrap.addEventListener('mousedown', onDown);
  wrap.addEventListener('touchstart', onDown, { passive: true });
  document.addEventListener('mousemove', onMove);
  document.addEventListener('touchmove', onMove, { passive: true });
  document.addEventListener('mouseup', onUp);
  document.addEventListener('touchend', onUp);

  nopeBtn?.addEventListener('click', () => swipe('left'));
  likeBtn?.addEventListener('click', () => swipe('right'));

  /* ── Init ─────────────────────────────────────────────── */
  buildDots();
  buildCards();

}());
