(function () {
  'use strict';

  var EMAIL_RE = /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[^\s@<>()[\]\\,;:"']{2,}$/;
  var DOMAIN_LABEL_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/;

  function isValidEmail(raw) {
    if (!raw || raw.length > 254 || /[\r\n\0\s]/.test(raw)) return false;
    var parts = raw.split('@');
    if (parts.length !== 2) return false;
    var local = parts[0];
    var domain = parts[1];
    if (!local || local.length > 64 || local.charAt(0) === '.' || local.charAt(local.length - 1) === '.' || local.indexOf('..') !== -1) return false;
    if (!domain || domain.length > 253 || domain.charAt(0) === '.' || domain.charAt(domain.length - 1) === '.' || domain.indexOf('..') !== -1) return false;
    var labels = domain.split('.');
    if (labels.length < 2) return false;
    for (var i = 0; i < labels.length; i++) {
      if (!DOMAIN_LABEL_RE.test(labels[i])) return false;
    }
    if (labels[labels.length - 1].length < 2) return false;
    return EMAIL_RE.test(raw);
  }

  function isNativeEmailValid(input) {
    if (!input) return true;
    if (input.validity) {
      if (input.validity.valid === false || input.validity.typeMismatch || input.validity.valueMissing || input.validity.badInput) {
        return false;
      }
    }
    if (typeof input.checkValidity === 'function' && !input.checkValidity()) {
      return false;
    }
    return true;
  }

  function setStatus(el, text, kind, linkHref, linkLabel) {
    if (!el) return;
    el.textContent = '';
    el.className = 'cl-email-guide-status' + (kind ? ' is-' + kind : '');
    if (text) el.appendChild(document.createTextNode(text));
    if (linkHref && linkLabel) {
      el.appendChild(document.createTextNode(' '));
      var a = document.createElement('a');
      a.href = linkHref;
      a.className = 'cl-email-guide-link';
      a.textContent = linkLabel;
      el.appendChild(a);
    }
  }

  function init() {
    var form = document.getElementById('clEmailGuideForm');
    if (!form || form.__clEmailBound) return;
    form.__clEmailBound = true;

    var emailInput = document.getElementById('clEmailGuideInput');
    var hpInput = document.getElementById('clEmailGuideWebsite');
    var optIn = document.getElementById('clEmailGuideOptIn');
    var submitBtn = document.getElementById('clEmailGuideSubmit');
    var statusEl = document.getElementById('clEmailGuideStatus');
    var defaultLabel = submitBtn ? submitBtn.textContent : 'Send Guide & Room Link';
    var inFlight = false;

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (inFlight) return;
      var email = emailInput ? String(emailInput.value || '').trim() : '';
      var website = hpInput ? String(hpInput.value || '') : '';

      if (!website && (!isNativeEmailValid(emailInput) || !isValidEmail(email))) {
        if (emailInput && typeof emailInput.setAttribute === 'function') emailInput.setAttribute('aria-invalid', 'true');
        setStatus(statusEl, 'Please enter a valid email address.', 'error');
        if (emailInput && typeof emailInput.focus === 'function') emailInput.focus();
        return;
      }

      if (emailInput && typeof emailInput.removeAttribute === 'function') emailInput.removeAttribute('aria-invalid');

      inFlight = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        if (typeof submitBtn.setAttribute === 'function') submitBtn.setAttribute('aria-busy', 'true');
        submitBtn.textContent = 'Sending...';
      }
      setStatus(statusEl, '', '');

      var payload = {
        email: email,
        website: website,
        source_path: (typeof location !== 'undefined' && location.pathname) ? location.pathname : '/',
        marketing_opt_in: Boolean(optIn && optIn.checked),
        summary: {
          guide: 'weekend-party-game-guide',
          games: ['word-mole', 'wit-duel', 'mind-dial', 'agent-grid']
        }
      };

      fetch('/api/email-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) {
            return { ok: res.ok, status: res.status, data: data || {} };
          });
        })
        .then(function (result) {
          if (result.ok && result.data.ok !== false) {
            if (emailInput) emailInput.value = '';
            if (optIn) optIn.checked = false;
            var hostUrl = typeof result.data.hostUrl === 'string' && result.data.hostUrl.indexOf('https://couchlobby.com/') === 0
              ? result.data.hostUrl
              : '';
            var msg = result.data.emailed
              ? 'Sent! Check your inbox for the Weekend Party Guide & room link.'
              : 'Saved! Your Weekend Party Guide & room link are ready.';
            setStatus(statusEl, msg, 'ok', hostUrl, hostUrl ? 'Open your room now' : '');
          } else {
            var errMsg = (result.data && result.data.error) || 'Could not send right now. Please try again.';
            setStatus(statusEl, errMsg, 'error');
          }
        })
        .catch(function () {
          setStatus(statusEl, 'Network error — please try again in a moment.', 'error');
        })
        .finally(function () {
          inFlight = false;
          if (submitBtn) {
            submitBtn.disabled = false;
            if (typeof submitBtn.removeAttribute === 'function') submitBtn.removeAttribute('aria-busy');
            submitBtn.textContent = defaultLabel;
          }
        });
    });

    // Unlock form and submit control only after the JS submit listener is bound.
    if (typeof form.setAttribute === 'function') form.setAttribute('data-email-ready', '1');
    if (typeof form.removeAttribute === 'function') form.removeAttribute('onsubmit');
    form.onsubmit = null;
    if (submitBtn) {
      submitBtn.disabled = false;
      if (typeof submitBtn.removeAttribute === 'function') submitBtn.removeAttribute('aria-disabled');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
