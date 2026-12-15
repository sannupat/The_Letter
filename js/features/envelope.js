(() => {
  'use strict';

  const { reducedMotion } = window.Theletter;

  const FALLBACK_HAND_OFF_MS = 1900;

  const SETTLE_MS = 600;

  function createEnvelope({ elements, scale, letter, onOpen }) {
    const { card, cover, envelope, paper } = elements;
    let opened = false;

    function settle() {
      const frozenPose = getComputedStyle(envelope).transform;
      envelope.style.animation = 'none';
      envelope.style.transform = frozenPose === 'none' ? '' : frozenPose;
      void envelope.offsetWidth;
      envelope.style.transition = `transform ${SETTLE_MS * scale}ms cubic-bezier(0.3, 0.7, 0.3, 1)`;
      envelope.style.transform = 'none';
    }

    function readHandOffMs() {
      const raw = getComputedStyle(document.documentElement).getPropertyValue('--t-handoff');
      const value = parseFloat(raw);
      return Number.isFinite(value) ? value : FALLBACK_HAND_OFF_MS;
    }

    function handOffToLetter() {

      letter.arrive(paper.getBoundingClientRect());
    }

    function open() {
      if (opened) return;
      opened = true;
      onOpen();

      if (reducedMotion.matches) {
        handOffToLetter();
        return;
      }

      card.style.setProperty('--envelope-scale', scale);
      settle();
      card.classList.add('card--opening');
      cover.classList.add('is-opening');
      envelope.classList.add('is-open');
      setTimeout(handOffToLetter, readHandOffMs() * scale);
    }

    envelope.addEventListener('click', open);
  }

  window.Theletter.createEnvelope = createEnvelope;
})();
