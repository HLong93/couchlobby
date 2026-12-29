// HLO-379 v1: one Weekend Pass offer per surface, no identifiers or vendor SDKs.
(() => {
  if (window.CL_WEEKEND_FUNNEL) return;
  const link = document.querySelector('#weekend-pass a[href="/?pass=weekend"]');
  const seen = new Set();
  let choice, offer, observer, timer;

  function allowed() {
    try {
      if (document.visibilityState !== 'visible' || navigator.globalPrivacyControl ||
          [navigator.doNotTrack, navigator.msDoNotTrack, window.doNotTrack].some(v => /^(1|yes)$/i.test(v)) ||
          window.__SHIPSITE_ANALYTICS_CONSENT__ === false || window.__shipsiteAnalyticsConsent === false ||
          window.runtimePrivacy?.analytics === 'none' || choice === false) return false;
      const probe = navigator.webdriver === true || window.__SHIPSITE_PROBE__ === true;
      if (location.origin === 'https://couchlobby.com' ? probe : !probe) return false;
      // A more recent consent-manager denial overrides the stored site choice.
      const queue = window.dataLayer;
      if (Array.isArray(queue)) {
        for (let i = queue.length - 1; i >= 0; i--) {
          const entry = queue[i];
          if (entry?.[0] !== 'consent' || !['default', 'update'].includes(entry[1])) continue;
          const setting = entry[2]?.analytics_storage;
          if (setting === 'denied') return false;
          if (setting === 'granted') break;
        }
      }
      if (location.hash || (location.search && location.search !== '?pass=weekend')) return false;
      if (!/^\/(?:pricing\/?|host-pass\/?)?$/.test(location.pathname)) return false;
      const stored = localStorage.getItem('analytics-choice-v2');
      if (stored === 'no') return false;
      if (window.runtimePrivacy?.analytics === 'session') return choice === true;
      return choice === true || stored === 'yes';
    } catch { return false; }
  }

  function payload(surface, click) {
    const hit = { v: 1, event: click ? 'paywall_cta_click' : 'paywall_impression', surface };
    if (click) hit.cta_kind = surface === 'page' ? 'nav_pricing_click' : 'buy_cta_click';
    return JSON.stringify(hit);
  }

  function send(click) {
    try {
      if (!offer || !allowed() || !offer.control.isConnected || offer.control.disabled) return;
      const body = payload(offer.surface, click);
      if (seen.has(body)) return;
      seen.add(body);
      void fetch('/_funnel', {
        method: 'POST', mode: 'same-origin', credentials: 'omit', referrerPolicy: 'no-referrer',
        headers: { 'X-Shipsite-Analytics-Consent': '1' }, redirect: 'error', keepalive: true, body
      }).catch(() => {});
    } catch { /* Analytics cannot interrupt navigation or checkout. */ }
  }

  function stop() {
    clearTimeout(timer);
    timer = undefined;
    observer?.disconnect();
    observer = undefined;
  }

  function observe() {
    stop();
    if (!offer || !allowed() || typeof window.IntersectionObserver !== 'function') return;
    const { surface, control, card } = offer;
    if (seen.has(payload(surface, false)) || seen.has(payload(surface, true))) return;
    const visible = new Set();
    observer = new IntersectionObserver((entries, source) => {
      if (source !== observer) return;
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.5) visible.add(entry.target);
        else {
          visible.delete(entry.target);
          clearTimeout(timer);
          timer = undefined;
        }
      }
      if (visible.size === 2 && timer === undefined && allowed()) {
        timer = setTimeout(() => {
          if (source !== observer) return;
          const options = { visibilityProperty: true, opacityProperty: true };
          if (card.checkVisibility?.(options) !== false && control.checkVisibility?.(options) !== false) send(false);
          stop();
        }, 1000);
      }
    }, { threshold: 0.5 });
    observer.observe(card);
    observer.observe(control);
  }

  function bind(surface, control, card) {
    if (offer?.control === control) return;
    offer = control && card ? { surface, control, card } : null;
    observe();
  }

  function activate(event, control) {
    if (!event?.isTrusted || event.defaultPrevented || !offer || offer.control !== control) return;
    stop(); // Fast clicks count without backfilling an impression.
    send(true);
  }

  function updateConsent(value) {
    choice = value === true;
    if (!choice) seen.clear();
    observe();
  }
  window.addEventListener('cl:analytics-choice', e => updateConsent(e.detail));
  window.addEventListener('shipsite:analytics-consent', e => updateConsent(e.detail));
  window.addEventListener('storage', e => {
    if (e.key !== 'analytics-choice-v2' && e.key !== null) return;
    if (e.newValue === 'yes' && window.runtimePrivacy?.analytics === 'session') return;
    updateConsent(e.newValue === 'yes');
  });
  document.addEventListener('visibilitychange', observe);
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', e => { if (e.persisted) observe(); });
  link?.addEventListener('click', event => activate(event, link));
  window.CL_WEEKEND_FUNNEL = Object.freeze({
    pricingAvailable(available) {
      if (link) bind('page', available ? link : null, link.closest('#weekend-pass'));
    },
    panel(button) { bind('panel', button, button?.closest('.cl-hp-card')); },
    buy(event, button) { activate(event, button); }
  });
})();
