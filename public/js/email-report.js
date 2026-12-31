(function () {
  'use strict';

  var EMAIL_RE = /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[^\s@<>()[\]\\,;:"']{2,}$/;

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
    if (!form) return;

    var emailInput = document.getElementById('clEmailGuideInput');
    var hpInput = document.getElementById('clEmailGuideWebsite');
    var optIn = document.getElementById('clEmailGuideOptIn');
    var submitBtn = document.getElementById('clEmailGuideSubmit');
    var statusEl = document.getElementById('clEmailGuideStatus');
    var defaultLabel = submitBtn ? submitBtn.textContent : 'Send Guide & Room Link';

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var email = emailInput ? String(emailInput.value || '').trim() : '';
      var website = hpInput ? String(hpInput.value || '') : '';

      if (!website && (!email || !EMAIL_RE.test(email))) {
        setStatus(statusEl, 'Please enter a valid email address.', 'error');
        if (emailInput && typeof emailInput.focus === 'function') emailInput.focus();
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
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
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = defaultLabel;
          }
        });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
