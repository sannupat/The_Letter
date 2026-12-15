(() => {
  'use strict';

  const { reducedMotion } = window.Theletter;

  function createBackdrop({ video, source }) {
    if (!source || reducedMotion.matches) return;

    video.src = source;
    video.hidden = false;

    video.play().catch(() => {});
  }

  window.Theletter.createBackdrop = createBackdrop;
})();
