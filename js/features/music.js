(() => {
  'use strict';

  const VOLUME = 0.38;
  const FADE_IN_MS = 2500;
  const FADE_TICK_MS = 50;

  function createMusic({ audio, toggle, source, labels }) {
    let readerChoseMusic = false;
    let fadeTimer;

    function setState(state) {
      const label = { playing: labels.pause, paused: labels.play, retry: labels.retry }[state];
      toggle.dataset.state = state;
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
    }

    function fadeIn() {
      clearInterval(fadeTimer);
      audio.volume = 0;

      const startedAt = performance.now();
      fadeTimer = setInterval(() => {
        const progress = Math.min(1, (performance.now() - startedAt) / FADE_IN_MS);
        audio.volume = VOLUME * progress;
        if (progress === 1) clearInterval(fadeTimer);
      }, FADE_TICK_MS);
    }

    function play({ fade = false } = {}) {
      if (fade) {
        fadeIn();
      } else {
        clearInterval(fadeTimer);
        audio.volume = VOLUME;
      }

      audio.play().catch(() => {
        clearInterval(fadeTimer);
        audio.volume = VOLUME;
        setState('retry');
      });
    }

    audio.src = source;
    audio.volume = VOLUME;
    setState('paused');

    audio.addEventListener('playing', () => setState('playing'));
    audio.addEventListener('pause', () => setState('paused'));

    toggle.addEventListener('click', () => {
      readerChoseMusic = true;
      if (audio.paused) play();
      else audio.pause();
    });

    return {

      startGently() {
        if (!readerChoseMusic) play({ fade: true });
      },
    };
  }

  window.Theletter.createMusic = createMusic;
})();
