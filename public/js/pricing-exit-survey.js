/* CouchLobby — Pricing 5-step micro-funnel wiring + non-blocking 1-tap exit reason bubble.
 * First-party D1 only (zero cookies, zero PII, max 1 display per browser session).
 */
(function (root) {
  'use strict';
  if (root.CL_PRICING_SURVEY) return;

  const SESSION_SHOWN_KEY = 'cl_pricing_exit_survey_v1';
  const SESSION_CHECKOUT_KEY = 'cl_pricing_checkout_clicked_v1';
  const DEFAULT_DWELL_MS = 15000;
  const AUTO_HIDE_MS = 1500;
  const SURFACES = new Set(['pricing_page', 'host_pass_modal', 'post_round1', 'ai_pack']);
  const EXIT_OPTIONS = Object.freeze([
    { reason: 'too_expensive', label: 'Price feels high' },
    { reason: 'want_sample', label: 'Want to see a full sample first' },
    { reason: 'no_google_login', label: "Don't want to sign in first" },
    { reason: 'just_browsing', label: 'Just exploring for now' },
  ]);
  const VALID_REASONS = new Set(EXIT_OPTIONS.map(o => o.reason));

  let memShown = null;
  let memCheckout = false;
  let armed = false;
  let activeSurface = 'pricing_page';
  let armedAt = 0;
  let dwellReady = false;
  let dwellTimer = null;
  let autoHideTimer = null;
  let bubbleEl = null;
  let bubbleInnerEl = null;
  let answered = false;
  let pricingViewTracked = false;
  let sampleOpenTracked = false;
  let checkoutTracked = false;
  let maxScrollY = 0;
  let lastScrollY = 0;
  let upwardStartY = 0;
  let upwardStartAt = 0;
  let listenersBound = false;

  function readSession(key) {
    try {
      return root.sessionStorage?.getItem?.(key) ?? null;
    } catch {
      return key === SESSION_SHOWN_KEY ? memShown : (memCheckout ? '1' : null);
    }
  }

  function writeSession(key, value) {
    if (key === SESSION_SHOWN_KEY) memShown = value;
    if (key === SESSION_CHECKOUT_KEY) memCheckout = value === '1';
    try {
      root.sessionStorage?.setItem?.(key, value);
    } catch { /* Private mode fallback kept in memory. */ }
  }

  function isPrivateRoomRoute() {
    try {
      const p = String(root.location?.pathname || '/');
      const s = String(root.location?.search || '');
      if (/^\/(?:room|join)(?:\/|$)/i.test(p)) return true;
      if (/[?&](?:join|tv)=/i.test(s)) return true;
      return false;
    } catch {
      return false;
    }
  }

  function isPricingRoute() {
    try {
      return /^\/(?:pricing|host-pass)\/?$/i.test(String(root.location?.pathname || ''));
    } catch {
      return false;
    }
  }

  function resolveEventPath() {
    try {
      const slug = String(root.location?.pathname || '/').replace(/^\/|\/$/g, '').toLowerCase();
      if (slug === 'pricing' || slug === 'host-pass') return '/' + slug;
      if (/^[a-z][a-z0-9-]{1,59}$/.test(slug)) {
        const games = root.CL_BOOT_DATA?.games;
        if (slug === 'quiz-showdown' || (Array.isArray(games) && games.some(g => g.slug === slug))) {
          return '/' + slug;
        }
      }
      return '/';
    } catch {
      return '/';
    }
  }

  function dwellMs() {
    const custom = root.__CL_EXIT_SURVEY_DWELL_MS__;
    return typeof custom === 'number' && isFinite(custom) && custom >= 0 ? custom : DEFAULT_DWELL_MS;
  }

  function privacyAllowed() {
    try {
      const loc = root.location;
      const hosted = loc?.protocol === 'https:' || loc?.protocol === 'http:';
      const production = loc?.origin === 'https://couchlobby.com';
      const isProbe = root.navigator?.webdriver === true || root.__SHIPSITE_PROBE__ === true;
      if (!hosted || (!production && !isProbe)) return false;
      if (root.navigator?.globalPrivacyControl === true ||
          [root.navigator?.doNotTrack, root.navigator?.msDoNotTrack, root.doNotTrack].some(v => /^(1|yes)$/i.test(String(v)))) {
        return false;
      }
      if (root.__SHIPSITE_ANALYTICS_CONSENT__ === false || root.__shipsiteAnalyticsConsent === false) return false;
      if (root.runtimePrivacy?.analytics === 'none') return false;
      return true;
    } catch {
      return false;
    }
  }

  function sendDirectEvent(name, details) {
    try {
      if (!privacyAllowed()) return;
      const props = {};
      if (details?.sku === 'weekend') props.sku = 'weekend';
      if (details?.surface && SURFACES.has(details.surface)) props.surface = details.surface;
      if (name === 'pricing_exit_survey') {
        if (!VALID_REASONS.has(details?.reason)) return;
        props.reason = details.reason;
      }
      if (root.navigator?.webdriver === true || root.__SHIPSITE_PROBE__ === true) props.probe = 1;
      const version = root.__SHIPSITE_EVENT_VERSION__ ||
        root.document?.documentElement?.dataset?.shipsiteVersionId ||
        root.document?.querySelector?.('meta[name="shipsite-version"]')?.content;
      if (typeof version === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(version)) {
        props.site_version_id = version;
      }
      const endpoint = name === 'pricing_exit_survey' ? '/api/events' : '/api/_site/events';
      const eventPath = resolveEventPath();
      if (typeof root.fetch === 'function') {
        void root.fetch(endpoint, {
          method: 'POST',
          mode: 'same-origin',
          credentials: 'omit',
          redirect: 'error',
          referrerPolicy: 'no-referrer',
          keepalive: true,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, path: eventPath, props, sid: '' }),
        }).catch(() => {});
      }
    } catch { /* Telemetry must never interrupt UX. */ }
  }

  function trackPricingEvent(name, details) {
    if (root.CL_MEASUREMENT && typeof root.CL_MEASUREMENT.track === 'function') {
      root.CL_MEASUREMENT.track(name, details);
      return;
    }
    sendDirectEvent(name, details);
  }

  function hasShownInSession() {
    return Boolean(readSession(SESSION_SHOWN_KEY));
  }

  function hasClickedCheckout() {
    return memCheckout || readSession(SESSION_CHECKOUT_KEY) === '1';
  }

  function ownsWeekendPass() {
    try {
      return Boolean(root.CL_V10?.weekendActive?.());
    } catch {
      return false;
    }
  }

  function isDwellElapsed() {
    if (!armed) return false;
    if (dwellReady) return true;
    return Date.now() - armedAt >= dwellMs();
  }

  function removeBubble() {
    if (autoHideTimer) {
      clearTimeout(autoHideTimer);
      autoHideTimer = null;
    }
    if (bubbleEl) {
      if (typeof bubbleEl.remove === 'function') bubbleEl.remove();
      bubbleEl = null;
      bubbleInnerEl = null;
    }
  }

  function dismissBubble(reasonState) {
    writeSession(SESSION_SHOWN_KEY, reasonState || 'dismissed');
    removeBubble();
  }

  function markCheckoutClicked() {
    writeSession(SESSION_CHECKOUT_KEY, '1');
    if (dwellTimer) {
      clearTimeout(dwellTimer);
      dwellTimer = null;
    }
    if (bubbleEl) removeBubble();
  }

  function canShow() {
    if (!armed || bubbleEl) return false;
    if (isPrivateRoomRoute() || ownsWeekendPass()) return false;
    if (hasClickedCheckout() || hasShownInSession()) return false;
    if (!isDwellElapsed()) return false;
    return Boolean(root.document && root.document.body);
  }

  function handleReasonSelect(reason) {
    if (answered || !VALID_REASONS.has(reason)) return;
    answered = true;
    writeSession(SESSION_SHOWN_KEY, 'answered');
    trackPricingEvent('pricing_exit_survey', {
      reason,
      sku: 'weekend',
      surface: activeSurface,
    });
    if (!bubbleEl) return;
    const inner = bubbleInnerEl || bubbleEl.querySelector?.('.cl-exit-survey-inner');
    if (inner) {
      inner.innerHTML =
        '<div class="cl-exit-thanks" role="status" aria-live="polite">' +
          '<span class="cl-exit-check" aria-hidden="true">&#10003;</span>' +
          '<span>Thanks &mdash; noted!</span>' +
        '</div>';
    }
    autoHideTimer = setTimeout(() => {
      if (bubbleEl?.classList?.add) bubbleEl.classList.add('is-leaving');
      autoHideTimer = setTimeout(removeBubble, 220);
    }, AUTO_HIDE_MS);
  }

  function showBubble() {
    if (!canShow()) return false;
    writeSession(SESSION_SHOWN_KEY, 'shown');
    answered = false;
    const doc = root.document;
    const aside = doc.createElement('aside');
    aside.id = 'clPricingExitSurvey';
    aside.className = 'cl-exit-survey';
    aside.setAttribute('role', 'dialog');
    aside.setAttribute('aria-modal', 'false');
    aside.setAttribute('aria-labelledby', 'clExitSurveyTitle');
    const inner = doc.createElement('div');
    inner.className = 'cl-exit-survey-inner';
    inner.innerHTML =
      '<div class="cl-exit-survey-head">' +
        '<h2 id="clExitSurveyTitle" class="cl-exit-survey-title">Quick 1-tap question: What held you back?</h2>' +
        '<button type="button" class="cl-exit-survey-close" data-exit-close="1" aria-label="Dismiss question">&times;</button>' +
      '</div>' +
      '<div class="cl-exit-survey-options" role="group" aria-label="Select one reason">' +
        EXIT_OPTIONS.map(opt =>
          '<button type="button" class="cl-exit-pill" data-exit-reason="' + opt.reason + '">' + opt.label + '</button>'
        ).join('') +
      '</div>';
    aside.appendChild(inner);

    aside.addEventListener('click', event => {
      const btn = event.target?.closest?.('button');
      if (!btn) return;
      if (btn.hasAttribute?.('data-exit-close') || btn.dataset?.exitClose === '1') {
        dismissBubble('dismissed');
        return;
      }
      const reason = btn.getAttribute?.('data-exit-reason') || btn.dataset?.exitReason;
      if (reason) handleReasonSelect(reason);
    });

    doc.body.appendChild(aside);
    bubbleEl = aside;
    bubbleInnerEl = inner;
    return true;
  }

  function onMouseOut(event) {
    if (!canShow()) return;
    if (event.relatedTarget) return;
    if (typeof event.clientY === 'number' && event.clientY > 12) return;
    showBubble();
  }

  function onMouseLeave(event) {
    if (!canShow()) return;
    if (typeof event.clientY === 'number' && event.clientY > 12) return;
    showBubble();
  }

  function onScroll() {
    const y = Math.max(0, Number(root.scrollY ?? root.pageYOffset ?? root.document?.documentElement?.scrollTop ?? 0) || 0);
    if (y > maxScrollY) maxScrollY = y;
    const now = Date.now();
    if (y < lastScrollY) {
      if (!upwardStartAt || now - upwardStartAt > 1200) {
        upwardStartY = lastScrollY;
        upwardStartAt = now;
      }
      const upwardDelta = upwardStartY - y;
      const reachedTop = maxScrollY >= 180 && y <= 60;
      const quickSwipeUp = maxScrollY >= 140 && upwardDelta >= 80;
      if ((reachedTop || quickSwipeUp) && canShow()) {
        showBubble();
      }
    } else if (y > lastScrollY) {
      upwardStartY = y;
      upwardStartAt = 0;
    }
    lastScrollY = y;
  }

  function onKeyDown(event) {
    if (event.key === 'Escape' && bubbleEl) {
      dismissBubble('dismissed');
    }
  }

  function bindGlobalListeners() {
    if (listenersBound || !root.document) return;
    listenersBound = true;
    root.document.addEventListener?.('mouseout', onMouseOut);
    root.document.documentElement?.addEventListener?.('mouseleave', onMouseLeave);
    root.addEventListener?.('scroll', onScroll, { passive: true });
    root.document.addEventListener?.('keydown', onKeyDown);
  }

  function armSurface(surface) {
    if (isPrivateRoomRoute() || ownsWeekendPass()) return false;
    if (hasClickedCheckout() || hasShownInSession()) return false;
    if (surface && SURFACES.has(surface)) activeSurface = surface;
    bindGlobalListeners();
    if (!armed) {
      armed = true;
      armedAt = Date.now();
      dwellReady = false;
      const wait = dwellMs();
      if (wait === 0) {
        dwellReady = true;
      } else {
        dwellTimer = setTimeout(() => {
          dwellReady = true;
          dwellTimer = null;
        }, wait);
      }
    }
    return true;
  }

  function notifyPaywallDismissed(surface) {
    if (surface && SURFACES.has(surface)) activeSurface = surface;
    return showBubble();
  }

  function wirePricingPage() {
    const doc = root.document;
    if (!doc || !isPricingRoute()) return;

    if (!pricingViewTracked) {
      pricingViewTracked = true;
      trackPricingEvent('pricing_view', { sku: 'weekend', surface: 'pricing_page' });
    }

    const buyCta = doc.querySelector?.('#weekend-pass a[href="/?pass=weekend"]');
    if (buyCta) {
      buyCta.addEventListener?.('click', () => {
        markCheckoutClicked();
        if (!checkoutTracked) {
          checkoutTracked = true;
          trackPricingEvent('checkout_click', { sku: 'weekend', surface: 'pricing_page' });
        }
      });
    }

    const sampleNodes = doc.querySelectorAll?.('[data-pricing-sample-open]') || [];
    for (const node of sampleNodes) {
      const fireSample = () => {
        if (sampleOpenTracked) return;
        sampleOpenTracked = true;
        trackPricingEvent('sample_open', { sku: 'weekend', surface: 'pricing_page' });
      };
      if (String(node.tagName || '').toUpperCase() === 'DETAILS') {
        node.addEventListener?.('toggle', () => {
          if (node.open) fireSample();
        });
      } else {
        node.addEventListener?.('click', fireSample);
      }
    }

    armSurface('pricing_page');
  }

  function boot() {
    if (isPricingRoute()) wirePricingPage();
  }

  root.CL_PRICING_SURVEY = Object.freeze({
    OPTIONS: EXIT_OPTIONS,
    armSurface,
    markCheckoutClicked,
    notifyPaywallDismissed,
    dismiss: () => dismissBubble('dismissed'),
    isVisible: () => Boolean(bubbleEl && bubbleEl.isConnected !== false),
    isDwellElapsed,
    tryShow: showBubble,
  });

  if (root.document) {
    if (root.document.readyState === 'loading') {
      root.document.addEventListener('DOMContentLoaded', boot, { once: true });
    } else {
      boot();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
