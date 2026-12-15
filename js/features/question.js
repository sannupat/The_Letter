(() => {
  'use strict';

  const DODGE_LIMIT = 2;
  const DODGE_DISTANCE_PX = 60;

  function createQuestion({ yes, later, onYes, onLater }) {
    let dodges = 0;

    function dodge() {
      if (dodges >= DODGE_LIMIT) return;
      dodges += 1;

      const roomOnEachSide = (later.parentElement.clientWidth - later.offsetWidth) / 2;
      const distance = Math.min(DODGE_DISTANCE_PX, Math.max(0, roomOnEachSide));
      const direction = dodges === 1 ? -1 : 1;

      later.style.transform = `translateX(${distance * direction}px)`;
      if (dodges === DODGE_LIMIT) later.disabled = true;
    }

    later.addEventListener('click', () => {
      onLater();
      dodge();
    });
    yes.addEventListener('click', onYes);
  }

  window.Theletter.createQuestion = createQuestion;
})();
