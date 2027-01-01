(function () {
  'use strict';

  var EMAIL_RE = /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[^\s@<>()[\]\\,;:"']{2,}$/;
  var DOMAIN_LABEL_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/;
  var HOST_URL_RE = /^https:\/\/couchlobby\.com\/\?host=([A-HJ-NP-Z2-9]{4})$/;
  var BANNED_ROOM_CODES = new Set([
    'FUCK', 'SHIT', 'CUNT', 'DICK', 'COCK', 'PISS', 'DAMN', 'HELL',
    'SLUT', 'WHOR', 'NAZI', 'RAPE', 'PORN', 'TWAT', 'BICH', 'JIZZ',
    'POOP', 'CRAP', 'SUCK', 'KILL', 'DEAD', 'DOOM', 'SEXY', 'ANUS',
    'ARSE', 'BOOB', 'FART', 'TURD', 'WANK', 'KYSX', 'FAGS', 'NIGG',
  ]);

  function getValidHostUrl(raw) {
    if (typeof raw !== 'string') return '';
    var match = HOST_URL_RE.exec(raw);
    if (!match || BANNED_ROOM_CODES.has(match[1])) return '';
    return raw;
  }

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

  function setStatus(el, text, kind, hostUrl) {
    if (!el) return;
    el.textContent = '';
    el.className = 'cl-email-guide-status' + (kind ? ' is-' + kind : '');
    if (text) el.appendChild(document.createTextNode(text));
    var validHostUrl = getValidHostUrl(hostUrl);
    if (!validHostUrl) return;

    var live = typeof window !== 'undefined' && window.CL_LIVE?.getStatus?.();
    if (live && live.connected) {
      el.appendChild(document.createTextNode(" Opening this link in a new tab won't replace your current room."));
    }
    el.appendChild(document.createElement('br'));
    var link = document.createElement('a');
    link.href = validHostUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'cl-email-guide-link';
    link.textContent = 'Open your new guide room';
    el.appendChild(link);
    el.appendChild(document.createTextNode(' '));

    var copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'cl-btn cl-btn-sm';
    copy.textContent = 'Copy link';
    var manual;
    copy.onclick = async function () {
      try {
        await navigator.clipboard.writeText(validHostUrl);
        copy.textContent = 'Copied!';
      } catch (_) {
        if (!manual) {
          manual = document.createElement('input');
          manual.readOnly = true;
          manual.className = 'cl-input';
          manual.setAttribute('aria-label', 'New guide room link — copy manually');
          manual.value = validHostUrl;
          el.appendChild(manual);
        }
        copy.textContent = 'Select link to copy';
        manual.focus();
        manual.select();
      }
    };
    el.appendChild(copy);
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
            var data = result.data;
            var hostUrl = getValidHostUrl(data.hostUrl);
            if (data.emailed !== true && data.persisted !== true) {
              setStatus(statusEl, hostUrl
                ? "Email wasn't sent and couldn't be saved, but your new room link is ready below — copy it now."
                : 'Could not send or save your email. Please try again.', 'error', hostUrl);
              return;
            }
            if (emailInput) emailInput.value = '';
            if (optIn) optIn.checked = false;
            var msg = data.emailed === true
              ? 'Sent! Check your inbox for the Weekend Party Guide & room link.'
              : "Saved! Your email was saved, but the guide wasn't sent.";
            setStatus(statusEl, msg, 'ok', hostUrl);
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
