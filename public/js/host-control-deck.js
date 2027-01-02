/* ==========================================================================
   CouchLobby — Host One-Click Control Deck
   Host-only floating/collapsible console with 5 high-frequency controls:
   1. 3-Act Night Queue (Act 1 -> Act 2 -> Act 3 keeping 4-letter room code)
   2. Eyes-Up Bell & Timer Boost (+30s / Pause / Skip)
   3. 1-Click Team Shuffler (2-4 balanced teams with crests)
   4. Office-Safe PG Lock
   5. Ad-Free TV Stage & Gazette Crest
   Plus 1-click push of the active AI Party Pack deck.
   Never rendered for player, audience, or tv roles.
   ========================================================================== */
(function (global) {
  'use strict';

  var DECK_ID = 'clHostControlDeck';
  var BANNER_ID = 'clSyncedTeamBanner';
  var DEFAULT_ACTS = ['word-mole', 'wit-duel', 'split-dilemma'];
  var CREST_OPTIONS = [
    { value: '', label: 'None' },
    { value: '★', label: '★' },
    { value: '♛', label: '♛' },
    { value: '◆', label: '◆' },
    { value: '☀', label: '☀' }
  ];

  var state = {
    open: false,
    actSlugs: DEFAULT_ACTS.slice(),
    teamCount: 2,
    statusText: '',
    statusTone: ''
  };

  var rootEl = null;
  var bannerEl = null;
  var observer = null;
  var liveBound = false;

  function esc(raw) {
    return String(raw == null ? '' : raw)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getLive() {
    return global.CL_LIVE || null;
  }

  function getBridge() {
    return global.CL_HOST_BRIDGE || null;
  }

  function getRole() {
    var live = getLive();
    var st = live && typeof live.getStatus === 'function' ? live.getStatus() : null;
    if (st && st.connected && st.role) return st.role;
    var bridge = getBridge();
    if (bridge && typeof bridge.getLiveMode === 'function') {
      var mode = bridge.getLiveMode();
      if (mode === 'controller') return 'player';
      if (mode === 'tv' || mode === 'audience') return mode;
    }
    return 'host';
  }

  function isHostAllowed() {
    var bridge = getBridge();
    if (!bridge || typeof bridge.isRoomOrStageVisible !== 'function') return false;
    if (!bridge.isRoomOrStageVisible()) return false;
    return getRole() === 'host';
  }

  function hasWeekendPass() {
    var live = getLive();
    if (live && typeof live.hasWeekendPass === 'function') {
      return Boolean(live.hasWeekendPass());
    }
    return Boolean(global.CL_V10 && typeof global.CL_V10.weekendActive === 'function' && global.CL_V10.weekendActive());
  }

  function getCatalogOptions() {
    var bridge = getBridge();
    var games = bridge && typeof bridge.getGames === 'function' ? bridge.getGames() : [];
    var live = getLive();
    var list = games.filter(function (g) {
      return g && g.slug && g.engine !== 'E09' && (!live || !live.isSlugLiveSynced || live.isSlugLiveSynced(g.slug));
    });
    if (!list.length) {
      return [
        { slug: 'word-mole', name: 'Word Mole' },
        { slug: 'wit-duel', name: 'Wit Duel' },
        { slug: 'split-dilemma', name: 'Split Dilemma' },
        { slug: 'hot-take-court', name: 'Hot-Take Court' },
        { slug: 'most-likely-deck', name: 'Most Likely Deck' }
      ];
    }
    return list;
  }

  function setStatus(msg, tone) {
    state.statusText = msg || '';
    state.statusTone = tone || '';
    renderDeck();
  }

  function renderBanner() {
    if (!bannerEl) return;
    var live = getLive();
    var st = live && typeof live.getStatus === 'function' ? live.getStatus() : null;
    var ctrl = (st && st.hostControls) || (live && live.getHostControls && live.getHostControls()) || null;
    var role = getRole();
    var teams = ctrl && Array.isArray(ctrl.teams) ? ctrl.teams : null;
    var crest = (ctrl && ctrl.gazetteCrest) || '';
    var pgLock = Boolean(ctrl && ctrl.pgLock);
    var shouldShow = Boolean((role === 'player' || role === 'tv' || role === 'audience') && (teams || crest || pgLock));
    if (!shouldShow) {
      bannerEl.hidden = true;
      bannerEl.innerHTML = '';
      return;
    }
    var parts = [];
    if (crest) parts.push('<span class="cl-synced-team-chip">' + esc(crest) + ' Gazette</span>');
    if (pgLock) parts.push('<span class="cl-synced-team-chip">PG Locked</span>');
    if (teams && teams.length) {
      teams.forEach(function (tm) {
        var count = Array.isArray(tm.members) ? tm.members.length : 0;
        parts.push('<span class="cl-synced-team-chip">' + esc(tm.crest || '') + ' ' + esc(tm.name) + ' (' + count + ')</span>');
      });
    }
    bannerEl.innerHTML = parts.join('');
    bannerEl.hidden = false;
  }

  function renderDeck() {
    renderBanner();
    if (!rootEl) return;
    if (!isHostAllowed()) {
      rootEl.hidden = true;
      rootEl.innerHTML = '';
      return;
    }
    rootEl.hidden = false;

    var live = getLive();
    var st = live && typeof live.getStatus === 'function' ? live.getStatus() : null;
    var bridge = getBridge();
    var roomCode = (st && st.roomCode) || (bridge && bridge.getActiveRoomCode && bridge.getActiveRoomCode()) || '----';
    var passActive = hasWeekendPass();
    var queue = (live && live.getHostQueue && live.getHostQueue()) || null;
    var ctrl = (live && live.getHostControls && live.getHostControls()) || {
      pgLock: false,
      adFreeStage: false,
      gazetteCrest: '',
      timerPaused: false,
      teams: null
    };
    var injectedDeck = (live && live.getCustomDeck && live.getCustomDeck()) || null;
    var pendingDeck = global.__CL_PENDING_LIVE_DECK__ || (global.CL_AI_PARTY_PACK && global.CL_AI_PARTY_PACK.getLastLiveRoomCards && global.CL_AI_PARTY_PACK.getLastLiveRoomCards()) || null;

    if (!state.open) {
      rootEl.innerHTML =
        '<button type="button" class="cl-hcd-fab" data-hcd-toggle="1" aria-expanded="false" aria-controls="clHcdPanel">' +
          '<span aria-hidden="true">' + esc(ctrl.gazetteCrest || '✦') + '</span>' +
          '<span>Host Deck</span>' +
          '<span class="cl-hcd-badge">' + esc(roomCode) + '</span>' +
        '</button>';
      return;
    }

    var options = getCatalogOptions();
    var actLabels = ['Act 1 · Warm', 'Act 2 · Main', 'Act 3 · Final'];
    var disPaid = passActive ? '' : ' disabled';

    var teamsHtml = '';
    if (Array.isArray(ctrl.teams) && ctrl.teams.length) {
      teamsHtml = '<div class="cl-hcd-teams">' +
        ctrl.teams.map(function (tm) {
          var memberNames = Array.isArray(tm.members) && tm.members.length
            ? tm.members.map(function (m) { return m.name; }).join(', ')
            : 'No players yet';
          return (
            '<div class="cl-hcd-team-card" style="border-left:3px solid ' + esc(tm.color || '#F4C35C') + ';">' +
              '<strong>' + esc((tm.crest || '') + ' ' + tm.name) + '</strong>' +
              '<span>' + esc(memberNames) + '</span>' +
            '</div>'
          );
        }).join('') +
      '</div>';
    }

    var queueLabel = queue && Array.isArray(queue.acts) && queue.acts.length
      ? 'Act ' + (queue.currentIndex + 1) + '/' + queue.acts.length + ' · ' + (queue.acts[queue.currentIndex] ? queue.acts[queue.currentIndex].name : '')
      : 'Not queued';

    rootEl.innerHTML =
      '<aside id="clHcdPanel" class="cl-hcd-panel" role="region" aria-label="Host Control Deck">' +
        '<div class="cl-hcd-head">' +
          '<div>' +
            '<h2 class="cl-hcd-title">' + esc((ctrl.gazetteCrest ? ctrl.gazetteCrest + ' ' : '') + 'Host Control Deck') + '</h2>' +
            '<span class="cl-hcd-sub">Room ' + esc(roomCode) + ' · ' + (passActive ? 'Weekend Pass Active' : 'Free Room (Eyes-Up Bell ready)') + '</span>' +
          '</div>' +
          '<button type="button" class="cl-hcd-close" data-hcd-toggle="1" aria-label="Collapse Host Control Deck">&times;</button>' +
        '</div>' +

        (!passActive
          ? '<p class="cl-hcd-note">Eyes-Up Bell stays free in every room. An active Weekend Pass enables custom deck push, 3-Act queue, timer boost, team shuffler, PG lock, and ad-free TV stage.</p>'
          : '') +

        '<section class="cl-hcd-section" aria-label="3-Act Night Queue">' +
          '<div class="cl-hcd-sec-head">' +
            '<h3 class="cl-hcd-sec-title">1 · 3-Act Night Queue</h3>' +
            '<span class="cl-hcd-sub">' + esc(queueLabel) + '</span>' +
          '</div>' +
          '<div class="cl-hcd-queue-grid">' +
            [0, 1, 2].map(function (i) {
              var selectedSlug = state.actSlugs[i] || DEFAULT_ACTS[i];
              return (
                '<label class="cl-hcd-act-row">' +
                  '<span class="cl-hcd-act-label">' + esc(actLabels[i]) + '</span>' +
                  '<select class="cl-hcd-select" data-hcd-act-idx="' + i + '"' + disPaid + '>' +
                    options.map(function (g) {
                      return '<option value="' + esc(g.slug) + '"' + (g.slug === selectedSlug ? ' selected' : '') + '>' + esc(g.name) + '</option>';
                    }).join('') +
                  '</select>' +
                '</label>'
              );
            }).join('') +
          '</div>' +
          '<div class="cl-hcd-row">' +
            '<button type="button" class="cl-hcd-btn cl-hcd-btn--gold" data-hcd-queue-start="1"' + disPaid + '>Set &amp; Start Act 1</button>' +
            '<button type="button" class="cl-hcd-btn" data-hcd-queue-next="1"' + (passActive && queue && queue.acts.length ? '' : ' disabled') + '>Next Act &rsaquo;</button>' +
          '</div>' +
        '</section>' +

        '<section class="cl-hcd-section" aria-label="Eyes-Up Bell and Timer Boost">' +
          '<div class="cl-hcd-sec-head">' +
            '<h3 class="cl-hcd-sec-title">2 · Bell &amp; Timer Boost</h3>' +
            '<span class="cl-hcd-sub">' + (ctrl.timerPaused ? 'Paused' : 'Live') + '</span>' +
          '</div>' +
          '<div class="cl-hcd-row">' +
            '<button type="button" class="cl-hcd-btn" data-hcd-eyes-up="1">Eyes-Up Bell</button>' +
            '<button type="button" class="cl-hcd-btn" data-hcd-timer-add="30"' + disPaid + '>+30s</button>' +
            '<button type="button" class="cl-hcd-btn' + (ctrl.timerPaused ? ' cl-hcd-btn--active' : '') + '" data-hcd-timer-pause="1"' + disPaid + '>' + (ctrl.timerPaused ? 'Resume' : 'Pause') + '</button>' +
            '<button type="button" class="cl-hcd-btn" data-hcd-timer-skip="1"' + disPaid + '>Skip</button>' +
          '</div>' +
        '</section>' +

        '<section class="cl-hcd-section" aria-label="1-Click Team Shuffler">' +
          '<div class="cl-hcd-sec-head">' +
            '<h3 class="cl-hcd-sec-title">3 · 1-Click Team Shuffler</h3>' +
            '<span class="cl-hcd-sub">' + state.teamCount + ' Teams</span>' +
          '</div>' +
          '<div class="cl-hcd-row">' +
            [2, 3, 4].map(function (n) {
              return '<button type="button" class="cl-hcd-pill' + (state.teamCount === n ? ' is-active' : '') + '" data-hcd-team-count="' + n + '"' + disPaid + '>' + n + '</button>';
            }).join('') +
            '<button type="button" class="cl-hcd-btn cl-hcd-btn--gold" data-hcd-shuffle="1"' + disPaid + '>Shuffle Teams</button>' +
            (ctrl.teams ? '<button type="button" class="cl-hcd-btn" data-hcd-clear-teams="1"' + disPaid + '>Clear</button>' : '') +
          '</div>' +
          teamsHtml +
        '</section>' +

        '<section class="cl-hcd-section" aria-label="Office-Safe PG Lock">' +
          '<div class="cl-hcd-sec-head">' +
            '<h3 class="cl-hcd-sec-title">4 · Office-Safe PG Lock</h3>' +
            '<span class="cl-hcd-sub">' + (ctrl.pgLock ? 'Enforced' : 'Standard') + '</span>' +
          '</div>' +
          '<div class="cl-hcd-row">' +
            '<button type="button" class="cl-hcd-btn' + (ctrl.pgLock ? ' cl-hcd-btn--active' : '') + '" data-hcd-pg-lock="1" aria-pressed="' + (ctrl.pgLock ? 'true' : 'false') + '"' + disPaid + '>' +
              (ctrl.pgLock ? 'PG Lock: ON (Filtering)' : 'Enable Office-Safe PG Lock') +
            '</button>' +
          '</div>' +
        '</section>' +

        '<section class="cl-hcd-section" aria-label="Ad-Free TV Stage and Gazette Crest">' +
          '<div class="cl-hcd-sec-head">' +
            '<h3 class="cl-hcd-sec-title">5 · TV Stage &amp; Crest</h3>' +
          '</div>' +
          '<div class="cl-hcd-row" style="margin-bottom:7px;">' +
            '<button type="button" class="cl-hcd-btn' + (ctrl.adFreeStage ? ' cl-hcd-btn--active' : '') + '" data-hcd-ad-free="1" aria-pressed="' + (ctrl.adFreeStage ? 'true' : 'false') + '"' + disPaid + '>' +
              (ctrl.adFreeStage ? 'Ad-Free Stage: ON' : 'Enable Ad-Free Stage') +
            '</button>' +
          '</div>' +
          '<div class="cl-hcd-row" role="group" aria-label="Gazette Crest">' +
            CREST_OPTIONS.map(function (c) {
              var active = (ctrl.gazetteCrest || '') === c.value;
              return '<button type="button" class="cl-hcd-pill' + (active ? ' is-active' : '') + '" data-hcd-crest="' + esc(c.value) + '"' + disPaid + '>' + esc(c.label) + '</button>';
            }).join('') +
          '</div>' +
        '</section>' +

        '<section class="cl-hcd-section" aria-label="Live Custom Deck">' +
          '<div class="cl-hcd-sec-head">' +
            '<h3 class="cl-hcd-sec-title">Custom / AI Deck</h3>' +
            '<span class="cl-hcd-sub">' + esc(injectedDeck ? injectedDeck.deckName : 'None pushed') + '</span>' +
          '</div>' +
          '<div class="cl-hcd-row">' +
            '<button type="button" class="cl-hcd-btn" data-hcd-push-deck="1"' + (passActive && pendingDeck ? '' : ' disabled') + '>Push Active AI Pack</button>' +
            (injectedDeck ? '<button type="button" class="cl-hcd-btn" data-hcd-clear-deck="1"' + disPaid + '>Clear</button>' : '') +
          '</div>' +
        '</section>' +

        (state.statusText ? '<p class="cl-hcd-status' + (state.statusTone === 'is-error' ? ' is-error' : '') + '" role="status" aria-live="polite">' + esc(state.statusText) + '</p>' : '') +
      '</aside>';
  }

  function handleAction(e) {
    var btn = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!btn || !rootEl || !rootEl.contains(btn)) return;
    var live = getLive();
    var bridge = getBridge();

    if (btn.dataset.hcdToggle) {
      state.open = !state.open;
      renderDeck();
      return;
    }
    if (btn.dataset.hcdEyesUp) {
      if (bridge && typeof bridge.triggerEyesUp === 'function') bridge.triggerEyesUp();
      else if (live && typeof live.sendEyesUp === 'function') live.sendEyesUp('Eyes on the big screen!', '抬头看客厅大屏！');
      setStatus('Eyes-Up Bell rung for all connected players.', 'is-ok');
      return;
    }
    if (!hasWeekendPass()) {
      setStatus('Active Weekend Pass required for this host control.', 'is-error');
      return;
    }
    if (btn.dataset.hcdQueueStart) {
      var labels = ['Act 1 · Warmup', 'Act 2 · Main Show', 'Act 3 · Finale'];
      var acts = state.actSlugs.map(function (slug, idx) {
        return { act: idx + 1, label: labels[idx], slug: slug };
      });
      if (live && typeof live.setNightQueue === 'function') {
        live.setNightQueue(acts, true);
        setStatus('3-Act Night Queue launched at Act 1.', 'is-ok');
      }
      return;
    }
    if (btn.dataset.hcdQueueNext) {
      if (live && typeof live.advanceNightQueue === 'function') {
        live.advanceNightQueue();
        setStatus('Advancing to the next act (room code preserved).', 'is-ok');
      }
      return;
    }
    if (btn.dataset.hcdTimerAdd) {
      var delta = parseInt(btn.dataset.hcdTimerAdd, 10) || 30;
      if (live && typeof live.sendHostControl === 'function') {
        live.sendHostControl('timer_boost', { deltaSec: delta });
        setStatus('Added +' + delta + 's to active round timer.', 'is-ok');
      }
      return;
    }
    if (btn.dataset.hcdTimerPause) {
      var ctrlNow = live && live.getHostControls ? live.getHostControls() : { timerPaused: false };
      var nextPaused = !ctrlNow.timerPaused;
      if (live && typeof live.sendHostControl === 'function') {
        live.sendHostControl('timer_boost', { paused: nextPaused });
        setStatus(nextPaused ? 'Round timer paused.' : 'Round timer resumed.', 'is-ok');
      }
      return;
    }
    if (btn.dataset.hcdTimerSkip) {
      if (live && typeof live.sendHostControl === 'function') {
        live.sendHostControl('timer_boost', { skipRound: true });
        setStatus('Skipped to next round.', 'is-ok');
      }
      return;
    }
    if (btn.dataset.hcdTeamCount) {
      state.teamCount = Math.max(2, Math.min(4, parseInt(btn.dataset.hcdTeamCount, 10) || 2));
      renderDeck();
      return;
    }
    if (btn.dataset.hcdShuffle) {
      if (live && typeof live.sendHostControl === 'function') {
        live.sendHostControl('shuffle_teams', { teamCount: state.teamCount });
        setStatus('Shuffled players into ' + state.teamCount + ' balanced teams.', 'is-ok');
      }
      return;
    }
    if (btn.dataset.hcdClearTeams) {
      if (live && typeof live.sendHostControl === 'function') {
        live.sendHostControl('clear_teams', {});
        setStatus('Teams cleared.', 'is-ok');
      }
      return;
    }
    if (btn.dataset.hcdPgLock) {
      var curPg = live && live.getHostControls ? Boolean(live.getHostControls().pgLock) : false;
      if (live && typeof live.sendHostControl === 'function') {
        live.sendHostControl('pg_lock', { enabled: !curPg });
        setStatus(!curPg ? 'Office-Safe PG Lock enabled.' : 'Office-Safe PG Lock turned off.', 'is-ok');
      }
      return;
    }
    if (btn.dataset.hcdAdFree) {
      var curStyle = live && live.getHostControls ? live.getHostControls() : { adFreeStage: false, gazetteCrest: '' };
      if (live && typeof live.sendHostControl === 'function') {
        live.sendHostControl('stage_style', { adFreeStage: !curStyle.adFreeStage, gazetteCrest: curStyle.gazetteCrest || '' });
        setStatus(!curStyle.adFreeStage ? 'Ad-Free TV Stage enabled.' : 'Standard stage restored.', 'is-ok');
      }
      return;
    }
    if (btn.dataset.hcdCrest !== undefined) {
      var curSt = live && live.getHostControls ? live.getHostControls() : { adFreeStage: false };
      var crestVal = btn.dataset.hcdCrest;
      if (live && typeof live.sendHostControl === 'function') {
        live.sendHostControl('stage_style', { adFreeStage: Boolean(curSt.adFreeStage), gazetteCrest: crestVal });
        setStatus(crestVal ? 'Gazette Crest set to ' + crestVal + '.' : 'Gazette Crest cleared.', 'is-ok');
      }
      return;
    }
    if (btn.dataset.hcdPushDeck) {
      var deck = global.__CL_PENDING_LIVE_DECK__ || (global.CL_AI_PARTY_PACK && global.CL_AI_PARTY_PACK.getLastLiveRoomCards && global.CL_AI_PARTY_PACK.getLastLiveRoomCards());
      if (deck && live && typeof live.injectCustomDeck === 'function') {
        live.injectCustomDeck(deck);
        setStatus('Custom deck pushed to room phones.', 'is-ok');
      }
      return;
    }
    if (btn.dataset.hcdClearDeck) {
      if (live && typeof live.clearCustomDeck === 'function') {
        live.clearCustomDeck();
        setStatus('Cleared live custom deck.', 'is-ok');
      }
    }
  }

  function handleChange(e) {
    var sel = e.target;
    if (!sel || !sel.dataset || sel.dataset.hcdActIdx === undefined) return;
    var idx = parseInt(sel.dataset.hcdActIdx, 10);
    if (!isNaN(idx) && idx >= 0 && idx < 3 && sel.value) {
      state.actSlugs[idx] = sel.value;
    }
  }

  function bindLive() {
    if (liveBound) return;
    var live = getLive();
    if (!live || typeof live.on !== 'function') return;
    liveBound = true;
    ['status', 'roster', 'custom_deck_sync', 'host_queue_sync', 'host_control'].forEach(function (evt) {
      live.on(evt, renderDeck);
    });
    live.on('error', function (err) {
      if (err && (err.code === 'weekend_pass_required' || err.code === 'host_only' || err.code === 'unsafe_deck_content' || err.code === 'payload_too_large')) {
        setStatus(err.message || 'Host control rejected.', 'is-error');
      }
    });
  }

  function mount() {
    if (typeof document === 'undefined' || !document.body) return;
    bindLive();
    if (!rootEl) {
      rootEl = document.createElement('div');
      rootEl.id = DECK_ID;
      rootEl.className = 'cl-hcd-root';
      rootEl.hidden = true;
      rootEl.addEventListener('click', handleAction);
      rootEl.addEventListener('change', handleChange);
      document.body.appendChild(rootEl);
    }
    if (!bannerEl) {
      bannerEl = document.createElement('div');
      bannerEl.id = BANNER_ID;
      bannerEl.className = 'cl-synced-team-banner';
      bannerEl.hidden = true;
      document.body.appendChild(bannerEl);
    }
    renderDeck();

    if (!observer && typeof MutationObserver === 'function') {
      var targets = [document.getElementById('roomView'), document.getElementById('stageView')].filter(Boolean);
      if (targets.length) {
        observer = new MutationObserver(function () { renderDeck(); });
        targets.forEach(function (t) {
          observer.observe(t, { attributes: true, attributeFilter: ['style', 'class'] });
        });
      }
    }
  }

  global.CL_HOST_DECK = {
    mount: mount,
    render: renderDeck,
    isHostAllowed: isHostAllowed,
    setOpen: function (v) { state.open = Boolean(v); renderDeck(); }
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mount);
    } else {
      mount();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
