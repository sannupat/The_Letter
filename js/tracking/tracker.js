(() => {
  'use strict';

  const { events } = window.Theletter;

  const ENDPOINT_PATTERN = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;
  const DEFAULT_HEARTBEAT_MS = 5000;

  const ACCEPT_MAX_ATTEMPTS = 4;
  const ACCEPT_RETRY_BASE_MS = 1500;

  const EVENTS = Object.freeze({
    PROGRESS: 'progress',
    VISIBILITY: 'visibility',
    HEARTBEAT: 'heartbeat',
    LATER: 'later',
    ACCEPTED: 'accepted',
  });

  function createSessionId() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    return `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
  }

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function createTracker({ endpoint, heartbeatMs = DEFAULT_HEARTBEAT_MS, steps }) {
    const session = createSessionId();
    let sequence = 0;
    let inFlight = 0;
    let accepted = false;
    let laterClicks = 0;
    let position = { page: 'cover', step: 0, steps };

    async function post(event) {
      const body = JSON.stringify({
        session,
        seq: (sequence += 1),
        event,
        page: position.page,
        step: position.step,
        steps: position.steps,
        visible: !document.hidden,
        accepted,
        later: laterClicks,
      });

      inFlight += 1;
      try {
        await fetch(endpoint, {
          method: 'POST',
          mode: 'no-cors',
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          keepalive: true,
          body,
        });
        return true;
      } catch {
        return false;
      } finally {
        inFlight -= 1;
      }
    }

    async function postAcceptance() {
      for (let attempt = 1; attempt <= ACCEPT_MAX_ATTEMPTS; attempt += 1) {
        if (await post(EVENTS.ACCEPTED)) return;
        await wait(ACCEPT_RETRY_BASE_MS * attempt);
      }
    }

    function start() {
      events.on(events.EVENT.PROGRESS, (detail) => {
        position = detail;
        post(EVENTS.PROGRESS);
      });

      events.on(events.EVENT.LATER, () => {
        laterClicks += 1;
        post(EVENTS.LATER);
      });

      events.on(events.EVENT.ACCEPTED, () => {
        accepted = true;
        postAcceptance();
      });

      document.addEventListener('visibilitychange', () => post(EVENTS.VISIBILITY));
      window.addEventListener('pagehide', () => post(EVENTS.VISIBILITY));

      setInterval(() => {
        if (!document.hidden && inFlight === 0) post(EVENTS.HEARTBEAT);
      }, heartbeatMs);

      post(EVENTS.PROGRESS);
    }

    return { start };
  }

  function initTracking({ config, steps }) {
    const endpoint = config?.endpoint ?? '';
    if (!ENDPOINT_PATTERN.test(endpoint)) return;

    try {
      createTracker({ endpoint, heartbeatMs: config.heartbeatMs, steps }).start();
    } catch (error) {
      console.warn('Tracking disabled:', error);
    }
  }

  window.Theletter.initTracking = initTracking;
})();
