(() => {
  'use strict';

  const { reducedMotion } = window.Theletter;

  const HEART_COUNT = 24;
  const HEART_COLORS = ['#e998b6', '#95c2dd', '#e7bbce'];
  const RAIN_DURATION_MS = 7000;

  const randomBetween = (min, max) => min + Math.random() * (max - min);

  function createCelebration({ container }) {

    function buildHeart(index) {
      const heart = document.createElement('span');
      heart.className = 'rain__heart';
      heart.textContent = '♥';
      heart.style.left = `${((index + Math.random()) * 100) / HEART_COUNT}%`;

      const cssVariables = {
        '--heart-color': HEART_COLORS[index % HEART_COLORS.length],
        '--heart-size': `${randomBetween(14, 28)}px`,
        '--fall-delay': `${index === 0 ? 0 : randomBetween(0, 1.8)}s`,
        '--fall-duration': `${randomBetween(2, 3.1)}s`,
        '--drift': `${randomBetween(-28, 28)}px`,
      };
      Object.entries(cssVariables).forEach(([name, value]) => heart.style.setProperty(name, value));

      return heart;
    }

    return {
      play() {
        if (reducedMotion.matches) return;

        const hearts = document.createDocumentFragment();
        for (let i = 0; i < HEART_COUNT; i += 1) hearts.append(buildHeart(i));

        container.replaceChildren(hearts);
        setTimeout(() => container.replaceChildren(), RAIN_DURATION_MS);
      },
    };
  }

  window.Theletter.createCelebration = createCelebration;
})();
