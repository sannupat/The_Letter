(() => {
  'use strict';

  const app = (window.Theletter = window.Theletter || {});

  const EVENT = Object.freeze({

    PROGRESS: 'theletter:progress',

    ACCEPTED: 'theletter:accepted',

    LATER: 'theletter:later',
  });

  app.events = Object.freeze({
    EVENT,

    emit(name, detail) {
      document.dispatchEvent(new CustomEvent(name, { detail }));
    },

    on(name, handler) {
      document.addEventListener(name, (event) => handler(event.detail));
    },
  });

  app.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  app.byId = (id) => document.getElementById(id);
})();
