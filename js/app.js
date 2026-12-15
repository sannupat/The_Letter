(() => {
  'use strict';

  const app = window.Theletter;
  const content = window.LETTER_CONTENT;
  const { byId, events } = app;

  function bindContent() {
    const lookup = (path) => path.split('.').reduce((node, key) => node?.[key], content);

    document.querySelectorAll('[data-text]').forEach((node) => {
      node.textContent = lookup(node.dataset.text) ?? '';
    });
    byId('envelope').setAttribute('aria-label', content.cover.envelopeLabel);
  }

  function readEnvelopeScale() {
    const scale = content.animation.envelopeScale;
    return Number.isFinite(scale) && scale > 0 ? scale : 1;
  }

  function start() {
    bindContent();

    const lines = content.letter.lines;
    const envelopeScale = readEnvelopeScale();

    app.createBackdrop({ video: byId('backdrop'), source: content.assets.background });
    const music = app.createMusic({
      audio: byId('song'),
      toggle: byId('musicToggle'),
      source: content.assets.music,
      labels: { play: content.ui.musicPlay, pause: content.ui.musicPause, retry: content.ui.musicRetry },
    });

    const pages = app.createPages({
      card: document.querySelector('.card'),
      letter: byId('letter'),
      steps: lines.length,
      fadeOutMs: content.animation.pageFadeOutMs,
    });

    const letter = app.createLetter({
      elements: {
        letter: byId('letter'),
        heading: byId('letterHeading'),
        message: byId('letterMessage'),
        hint: byId('letterHint'),
        heart: document.querySelector('#letter .page-heart'),
      },
      lines,
      timing: content.animation,
      scale: envelopeScale,
      pages,
    });

    app.createEnvelope({
      elements: {
        card: document.querySelector('.card'),
        cover: byId('cover'),
        envelope: byId('envelope'),
        paper: document.querySelector('.envelope__paper'),
      },
      scale: envelopeScale,
      letter,
      onOpen: music.startGently,
    });

    const celebration = app.createCelebration({ container: byId('rain') });

    app.createQuestion({
      yes: byId('yes'),
      later: byId('later'),
      onLater() {
        events.emit(events.EVENT.LATER);
      },
      onYes() {
        if (pages.current === 'end') return;
        pages.show('end');
        events.emit(events.EVENT.ACCEPTED);
        celebration.play();
      },
    });

    app.initTracking({ config: window.LETTER_TRACKING, steps: lines.length });
  }

  start();
})();
