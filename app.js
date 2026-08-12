/**
 * Akshat ♥ Sanskrati — apology/love flow
 * Vanilla JS, no dependencies, no build step.
 */

(() => {
  'use strict';

  const STAGE_ORDER = ['intro', '1', '2', '3', '4', 'final', 'celebration'];
  const NEXT_STAGE = { intro: '1', 1: '2', 2: '3', 3: '4', 4: 'final' };

  const stageEls = {};
  STAGE_ORDER.forEach((id) => {
    stageEls[id] = document.getElementById(`stage-${id}`);
  });

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -----------------------------------------------------
     Stage navigation
     ----------------------------------------------------- */

  function showStage(stageId) {
    STAGE_ORDER.forEach((id) => {
      const el = stageEls[id];
      if (!el) return;
      el.classList.toggle('active', id === stageId);
    });

    if (stageId === 'final') {
      startRunawayButton();
    } else {
      stopRunawayButton();
    }

    if (stageId === 'celebration') {
      celebrate();
    }
  }

  function goToNextStage(currentStage) {
    const next = NEXT_STAGE[currentStage];
    if (next) showStage(next);
  }

  document.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      const action = event.currentTarget.getAttribute('data-action');
      const stageSection = event.currentTarget.closest('.stage');
      const currentStage = stageSection ? stageSection.getAttribute('data-stage') : null;

      switch (action) {
        case 'intro-no':
        case 'stage-no':
        case 'final-no':
          showStage('celebration');
          break;
        case 'intro-yes':
        case 'stage-yes':
          goToNextStage(currentStage);
          break;
        case 'final-yes':
          // Only reachable via keyboard/assistive tech, since the mouse/touch
          // version of this button runs away before it can be pressed.
          showStage('celebration');
          break;
        default:
          break;
      }
    });
  });

  /* -----------------------------------------------------
     Personal photo support — prefers assets/images/stageN.*
     over the bundled SVG placeholder if a real photo exists.
     ----------------------------------------------------- */

  function preferPhotoOverSvg(imgEl, stageNumber) {
    if (!imgEl) return;
    const extensions = ['jpg', 'jpeg', 'png', 'webp'];
    const svgFallback = imgEl.getAttribute('src');

    let index = 0;
    const tryNext = () => {
      if (index >= extensions.length) {
        imgEl.setAttribute('src', svgFallback);
        return;
      }
      const candidate = `assets/images/stage${stageNumber}.${extensions[index]}`;
      index += 1;

      const probe = new Image();
      probe.onload = () => {
        imgEl.setAttribute('src', candidate);
      };
      probe.onerror = tryNext;
      probe.src = candidate;
    };

    tryNext();
  }

  [1, 2, 3, 4].forEach((n) => {
    preferPhotoOverSvg(document.getElementById(`stage-image-${n}`), n);
  });

  /* -----------------------------------------------------
     Floating hearts — soft ambient background
     ----------------------------------------------------- */

  const floatingHeartsLayer = document.getElementById('floatingHearts');
  const HEART_GLYPHS = ['♥', '❤', '💕'];

  function spawnFloatingHeart() {
    if (reduceMotion || !floatingHeartsLayer) return;

    const heart = document.createElement('span');
    heart.className = 'floating-heart';
    heart.textContent = HEART_GLYPHS[Math.floor(Math.random() * HEART_GLYPHS.length)];

    const size = Math.random() * 18 + 14;
    const duration = Math.random() * 6 + 7;
    const drift = (Math.random() - 0.5) * 160;
    const left = Math.random() * 100;

    heart.style.left = `${left}%`;
    heart.style.fontSize = `${size}px`;
    heart.style.setProperty('--drift', `${drift}px`);
    heart.style.animationDuration = `${duration}s`;

    heart.addEventListener('animationend', () => heart.remove());
    floatingHeartsLayer.appendChild(heart);
  }

  if (!reduceMotion) {
    setInterval(spawnFloatingHeart, 700);
    for (let i = 0; i < 5; i += 1) {
      setTimeout(spawnFloatingHeart, i * 250);
    }
  }

  /* -----------------------------------------------------
     Confetti burst for the celebration ending
     ----------------------------------------------------- */

  const confettiLayer = document.getElementById('confettiLayer');
  const CONFETTI_COLORS = ['#F1A7A1', '#F9D6B8', '#D68F8E', '#B87378', '#FCE8E3'];
  const CONFETTI_GLYPHS = ['♥', '❤', '✦', '●'];
  let celebrationStarted = false;

  function spawnConfettiPiece() {
    if (!confettiLayer) return;

    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    const isGlyph = Math.random() > 0.4;

    if (isGlyph) {
      piece.textContent = CONFETTI_GLYPHS[Math.floor(Math.random() * CONFETTI_GLYPHS.length)];
      piece.style.color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
      piece.style.fontSize = `${Math.random() * 16 + 14}px`;
    } else {
      const size = Math.random() * 10 + 7;
      piece.style.width = `${size}px`;
      piece.style.height = `${size * 0.5}px`;
      piece.style.background = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
      piece.style.borderRadius = '2px';
    }

    const left = Math.random() * 100;
    const duration = Math.random() * 2.5 + 2.5;
    const delay = Math.random() * 0.4;

    piece.style.left = `${left}%`;
    piece.style.animationDuration = `${duration}s`;
    piece.style.animationDelay = `${delay}s`;

    piece.addEventListener('animationend', () => piece.remove());
    confettiLayer.appendChild(piece);
  }

  function celebrate() {
    if (celebrationStarted || reduceMotion) return;
    celebrationStarted = true;

    for (let i = 0; i < 100; i += 1) {
      setTimeout(spawnConfettiPiece, i * 25);
    }
  }

  /* -----------------------------------------------------
     Runaway "Yes" button — the whole point of stage FINAL.
     Dodges on hover, pointer proximity, and touch.
     ----------------------------------------------------- */

  const finalYesBtn = document.getElementById('finalYesBtn');
  const finalNoBtn = document.getElementById('finalNoBtn');
  const DODGE_PROXIMITY_PX = 110;

  let runawayActive = false;
  let pointerMoveHandler = null;
  let lastDodgeTime = 0;
  const DODGE_THROTTLE_MS = 90;

  function getViewportSafeArea() {
    const margin = 16;
    const btnWidth = finalYesBtn.offsetWidth || 140;
    const btnHeight = finalYesBtn.offsetHeight || 56;
    return {
      minX: margin,
      minY: margin,
      maxX: Math.max(margin, window.innerWidth - btnWidth - margin),
      maxY: Math.max(margin, window.innerHeight - btnHeight - margin),
    };
  }

  function dodgeToRandomPosition() {
    if (!finalYesBtn) return;
    const { minX, minY, maxX, maxY } = getViewportSafeArea();
    const x = minX + Math.random() * (maxX - minX);
    const y = minY + Math.random() * (maxY - minY);

    finalYesBtn.style.left = `${x}px`;
    finalYesBtn.style.top = `${y}px`;
  }

  function distanceToButton(clientX, clientY) {
    const rect = finalYesBtn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.hypot(clientX - cx, clientY - cy);
  }

  function handlePointerProximity(event) {
    const now = Date.now();
    if (now - lastDodgeTime < DODGE_THROTTLE_MS) return;

    const clientX = event.clientX;
    const clientY = event.clientY;
    if (clientX === undefined || clientY === undefined) return;

    if (distanceToButton(clientX, clientY) < DODGE_PROXIMITY_PX) {
      lastDodgeTime = now;
      dodgeToRandomPosition();
    }
  }

  function handleTouchNear(event) {
    if (event.touches && event.touches.length > 0) {
      event.preventDefault();
      dodgeToRandomPosition();
    }
  }

  function handleDirectHover() {
    dodgeToRandomPosition();
  }

  function startRunawayButton() {
    if (runawayActive || !finalYesBtn) return;
    runawayActive = true;

    if (reduceMotion) {
      // Respect reduced motion: keep the button reachable but still playful.
      finalYesBtn.style.position = 'static';
      return;
    }

    finalYesBtn.style.position = 'fixed';
    dodgeToRandomPosition();

    pointerMoveHandler = handlePointerProximity;
    document.addEventListener('pointermove', pointerMoveHandler, { passive: true });
    document.addEventListener('touchmove', handleTouchNear, { passive: false });

    finalYesBtn.addEventListener('mouseover', handleDirectHover);
    finalYesBtn.addEventListener('touchstart', handleTouchNear, { passive: false });
    window.addEventListener('resize', dodgeToRandomPosition);
  }

  function stopRunawayButton() {
    if (!runawayActive || !finalYesBtn) return;
    runawayActive = false;

    if (pointerMoveHandler) {
      document.removeEventListener('pointermove', pointerMoveHandler);
      pointerMoveHandler = null;
    }
    document.removeEventListener('touchmove', handleTouchNear);
    finalYesBtn.removeEventListener('mouseover', handleDirectHover);
    finalYesBtn.removeEventListener('touchstart', handleTouchNear);
    window.removeEventListener('resize', dodgeToRandomPosition);

    finalYesBtn.style.position = '';
    finalYesBtn.style.left = '';
    finalYesBtn.style.top = '';
  }

  // Keep the No button reachable/static at all times (only Yes runs away).
  if (finalNoBtn) {
    finalNoBtn.style.position = 'static';
  }

  showStage('intro');
})();
