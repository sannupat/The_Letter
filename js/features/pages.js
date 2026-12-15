(() => {
  'use strict';

  const { events, byId, reducedMotion } = window.Theletter;

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function createPages({ card, letter, steps, fadeOutMs }) {
    const pages = document.querySelectorAll('.page');
    let current = 'cover';

    function report(step = 0) {
      events.emit(events.EVENT.PROGRESS, { page: current, step, steps });
    }

    function show(id) {
      current = id;
      pages.forEach((page) => { page.hidden = page.id !== id; });

      card.classList.remove('card--opening');
      card.classList.toggle('card--reading', id === 'note');

      const focusTarget = id === 'note' ? letter : byId(id).querySelector('h2');
      if (id !== 'note') focusTarget.tabIndex = -1;
      focusTarget.focus({ preventScroll: true });

      window.scrollTo(0, 0);
      report(0);
    }

    async function leaveTo(id) {
      const outgoing = byId(current);

      if (!reducedMotion.matches && outgoing.animate) {
        const fade = outgoing.animate(
          [{ opacity: 1 }, { opacity: 0 }],
          { duration: fadeOutMs, easing: 'ease-in', fill: 'forwards' },
        );

        await Promise.race([fade.finished.catch(() => {}), wait(fadeOutMs + 150)]);
        fade.cancel();
      }
      show(id);
    }

    return {
      show,
      leaveTo,
      report,

      get current() { return current; },
    };
  }

  window.Theletter.createPages = createPages;
})();
