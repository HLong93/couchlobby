/* CouchLobby — aggregate measurement. No visitor or game state is persisted. */
(function (root) {
  'use strict';
  if (root.CL_MEASUREMENT) return;

  const analyticsTags = {
    plausible: { src: 'https://plausible.shipsolo.io/js/script.js', domain: 'couchlobby.com' }
  };
  const production = location.origin === 'https://couchlobby.com';
  const hosted = location.protocol === 'https:' || location.protocol === 'http:';
  const probe = navigator.webdriver === true || root.__SHIPSITE_PROBE__ === true;
  const names = new Set([
    'page_view', 'task_start', 'task_complete', 'task_error', 'export',
    'pricing_view', 'sample_open', 'checkout_click', 'auth_wall_hit', 'waffo_redirect', 'pricing_exit_survey'
  ]);
  const pricingEvents = new Set([
    'pricing_view', 'sample_open', 'checkout_click', 'auth_wall_hit', 'waffo_redirect', 'pricing_exit_survey'
  ]);
  const reasons = new Set(['engine_unavailable', 'engine_mount_failed']);
  const exitReasons = new Set(['too_expensive', 'want_sample', 'no_google_login', 'one_time_only', 'just_browsing']);
  const skus = new Set(['weekend']);
  const surfaces = new Set(['pricing_page', 'host_pass_modal', 'post_round1', 'ai_pack', 'account_checkout']);
  let consent;
  let ready = false;
  let viewed = false;
  let vendorStarted = false;
  let path = '/';

  function allowed() {
    if (!hosted || (!production && !probe)) return false;
    if (navigator.globalPrivacyControl === true || [navigator.doNotTrack, navigator.msDoNotTrack, root.doNotTrack].some(v => /^(1|yes)$/i.test(String(v)))) return false;
    if (consent === false) return false;
    const mode = root.runtimePrivacy?.analytics;
    if (mode === 'none' || (mode === 'session' && consent !== true)) return false;
    if (consent === undefined) {
      if (root.__SHIPSITE_ANALYTICS_CONSENT__ === false) return false;
      const queue = root.dataLayer;
      if (Array.isArray(queue)) {
        for (let i = queue.length - 1; i >= 0; i--) {
          const entry = queue[i];
          if (entry?.[0] !== 'consent' || !['default', 'update'].includes(entry[1])) continue;
          const storage = entry[2]?.analytics_storage;
          if (storage === 'denied') return false;
          if (storage === 'granted') break;
        }
      }
    }
    return true;
  }

  function pagePath() {
    const slug = location.pathname.replace(/^\/|\/$/g, '');
    if (slug === 'pricing' || slug === 'host-pass') return '/' + slug;
    if (!/^[a-z][a-z0-9-]{1,59}$/.test(slug)) return '/';
    const games = root.CL_BOOT_DATA?.games;
    return slug === 'quiz-showdown' || (Array.isArray(games) && games.some(g => g.slug === slug)) ? '/' + slug : '/';
  }

  function entranceProps() {
    const props = {};
    try {
      if (root.performance?.getEntriesByType?.('navigation')[0]?.type === 'reload') return props;
      if (document.referrer) {
        const previous = new URL(document.referrer);
        if (!['https:', 'http:'].includes(previous.protocol) || previous.hostname === location.hostname) return props;
      }
      props.entrance = true;
      const params = new URLSearchParams(location.search);
      for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
        const values = params.getAll(key);
        if (values.length !== 1) continue;
        const value = values[0];
        const pattern = key === 'utm_content' ? /^ss_[a-z0-9]{1,24}$/ : /^[a-z][a-z0-9_-]{0,31}$/i;
        if ((!pattern.test(value) && !(key === 'utm_source' && value === 'chatgpt.com')) || /[0-9]{7}|[a-f0-9]{16}/i.test(value)) continue;
        props[key] = value;
      }
    } catch (_) { /* Malformed referrers are not entrances. */ }
    return props;
  }

  function loadPlausible() {
    if (!production || !allowed() || vendorStarted) return;
    const tag = analyticsTags.plausible;
    if (Array.from(document.scripts).some(s => s.src === tag.src || s.getAttribute('data-domain') === tag.domain && /plausible/i.test(s.src))) {
      vendorStarted = true;
      return;
    }
    const script = document.createElement("script");
    script.async = true;
    script.src = tag.src;
    script.setAttribute('data-domain', analyticsTags.plausible.domain);
    script.referrerPolicy = 'no-referrer';
    vendorStarted = true;
    document.head.appendChild(script);
  }

  function track(name, details) {
    try {
      if (!names.has(name) || !allowed()) return;
      if (!ready) {
        if (!pricingEvents.has(name)) return;
        path = pagePath();
      }
      if (name === 'page_view') {
        if (viewed) return;
        viewed = true;
      }
      const props = name === 'page_view' ? entranceProps() : {};
      if (name === 'task_start' && details?.retry === true) props.retry = true;
      if (name === 'task_error') {
        if (!reasons.has(details?.reason)) return;
        props.reason = details.reason;
      }
      if (pricingEvents.has(name)) {
        if (details?.sku && skus.has(details.sku)) props.sku = details.sku;
        if (details?.surface && surfaces.has(details.surface)) props.surface = details.surface;
        if (name === 'pricing_exit_survey') {
          if (!exitReasons.has(details?.reason)) return;
          props.reason = details.reason;
        }
      }
      if (probe) props.probe = 1;
      const version = root.__SHIPSITE_EVENT_VERSION__ ||
        document.documentElement?.dataset?.shipsiteVersionId ||
        document.querySelector('meta[name="shipsite-version"]')?.content;
      if (typeof version === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(version)) props.site_version_id = version;
      const eventPath = path || pagePath();
      if (!root.__shipsiteEvents) root.__shipsiteEvents = [];
      if (Array.isArray(root.__shipsiteEvents)) root.__shipsiteEvents.push({ name, path: eventPath, props: { ...props }, at: new Date().toISOString() });
      const endpoint = name === 'pricing_exit_survey' ? '/api/events' : '/api/_site/events';
      fetch(endpoint, {
        method: 'POST', mode: 'same-origin', credentials: 'omit', redirect: 'error',
        referrerPolicy: 'no-referrer', keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, path: eventPath, props, sid: '' })
      }).catch(() => {});
      // First-party D1 pricing funnel events stay strictly on-site (no 3rd-party vendors or cookies).
      if (!production || probe || name === 'page_view' || pricingEvents.has(name)) return;
      const vendorProps = {};
      if (props.retry) vendorProps.retry = true;
      if (props.reason) vendorProps.reason = props.reason;
      try { if (typeof root.gtag === 'function') root.gtag('event', name, vendorProps); } catch (_) { /* optional vendor */ }
      try { if (typeof root.plausible === 'function') root.plausible(name, { props: vendorProps }); } catch (_) { /* optional vendor */ }
      try {
        if (typeof root.clarity === 'function') {
          root.clarity('event', name);
          root.clarity('set', 'funnel_step', name);
        }
      } catch (_) { /* optional vendor */ }
    } catch (_) { /* Measurement must never interrupt play. */ }
  }

  function start() {
    if (!ready || !allowed()) return;
    try { loadPlausible(); } catch (_) { /* First-party reporting is independent. */ }
    track('page_view');
  }

  root.CL_MEASUREMENT = Object.freeze({ track });
  root.addEventListener('shipsite:analytics-consent', event => {
    if (typeof event.detail !== 'boolean') return;
    consent = event.detail;
    if (consent) start();
  });
  document.addEventListener('click', event => {
    if (!event.isTrusted || event.defaultPrevented) return;
    const control = event.target?.closest?.('a[download], [data-shipsite-export]');
    if (control && !control.matches(':disabled, [aria-disabled="true"]')) track('export');
  });
  function boot() {
    path = pagePath();
    ready = true;
    start();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})(window);
