(() => {
  'use strict';

  const { reducedMotion } = window.Theletter;

  const HINT_DELAY_MS = 450;
  const HINT_REVEAL_MS = 700;
  const SOFT_EASE = 'cubic-bezier(0.22, 0.61, 0.36, 1)';

  function createLetter({ elements, lines, timing, scale, pages }) {
    const { letter, heading, message, hint, heart } = elements;
    const canAnimate = () => !reducedMotion.matches;

    let lineIndex = -1;
    let busy = false;

    function renderLine() {
      const line = lines[lineIndex];
      const { text, style } = typeof line === 'string' ? { text: line } : line;

      message.textContent = text;
      message.classList.toggle('letter__highlight', style === 'highlight');
      pages.report(lineIndex + 1);

      if (!canAnimate() || !message.animate) return Promise.resolve();

      return message.animate(
        [
          { opacity: 0, transform: 'translateY(6px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        {
          duration: timing.textRevealMs,
          delay: timing.textBlankMs,
          fill: 'backwards',
          easing: SOFT_EASE,
        },
      ).finished.catch(() => {});
    }

    function revealHeart() {
      if (!canAnimate() || !heart.animate) return;

      heart.animate(
        [
          { opacity: 0, transform: 'translateY(4px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: timing.heartRevealMs, delay: timing.textBlankMs, fill: 'backwards', easing: SOFT_EASE },
      );
    }

    async function fadeOutCurrent() {
      const outgoing = lineIndex < 0 ? heading : message;

      if (canAnimate() && outgoing.animate) {
        const fade = outgoing.animate(
          [{ opacity: 1 }, { opacity: 0 }],
          { duration: timing.textFadeMs, easing: 'ease-in-out', fill: 'forwards' },
        );
        await fade.finished.catch(() => {});
        if (lineIndex < 0) letter.classList.remove('letter--title-only');
        fade.cancel();
      } else if (lineIndex < 0) {
        letter.classList.remove('letter--title-only');
      }
    }

    async function arrive(from) {
      const animated = canAnimate() && Boolean(letter.animate);
      busy = true;
      if (animated) letter.classList.add('letter--arriving');
      pages.show('note');

      try {
        if (animated) {
          const to = letter.getBoundingClientRect();
          const deltaX = from.left + from.width / 2 - (to.left + to.width / 2);
          const deltaY = from.top + from.height / 2 - (to.top + to.height / 2);

          await letter.animate(
            [
              { transform: `translate3d(${deltaX}px,${deltaY}px,0) scale(${from.width / to.width},${from.height / to.height})` },
              { transform: 'translate3d(0,0,0) scale(1)' },
            ],
            { duration: timing.landMs * scale, easing: 'cubic-bezier(.4,0,.22,1)' },
          ).finished.catch(() => {});
        }

        const headingReveal = animated && heading.animate?.(
          [
            { opacity: 0, transform: 'translateY(6px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          { duration: timing.headingRevealMs * scale, easing: SOFT_EASE },
        );
        if (animated) {
          hint.animate?.(
            [{ opacity: 0 }, { opacity: 1 }],
            { duration: HINT_REVEAL_MS, delay: HINT_DELAY_MS * scale, easing: 'ease-out', fill: 'backwards' },
          );
        }
        letter.classList.remove('letter--arriving');
        if (headingReveal) await headingReveal.finished.catch(() => {});
      } finally {
        busy = false;
      }
    }

    async function advance() {
      if (busy || pages.current !== 'note') return;

      busy = true;
      try {
        const isLastSentence = lineIndex + 1 === lines.length;
        if (isLastSentence) {
          await pages.leaveTo('ask');
          return;
        }

        const isFirstSentence = lineIndex < 0;
        await fadeOutCurrent();
        if (isFirstSentence) revealHeart();
        lineIndex += 1;
        await renderLine();
      } finally {
        busy = false;
      }
    }

    letter.addEventListener('click', advance);

    return { arrive };
  }

  window.Theletter.createLetter = createLetter;
})();
