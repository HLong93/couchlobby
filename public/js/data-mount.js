(function () {
  'use strict';
  const stage = document.querySelector('#stageView[data-sprint]');
  const guide = document.getElementById('clSprintGuide');
  const hint = document.getElementById('clSprintHint');
  const title = document.getElementById('gameTitle');
  const sprint = stage && guide && hint && title;
  const data = document.createElement('script');
  data.id = 'cl-data';
  data.type = 'application/json';

  // The lobby reads this snapshot before the social bundle is available.
  // Derive the English rules from the server-rendered page, not the E05 defaults.
  function sprintCopy(key, value) {
    if (!value || value.slug !== 'category-sprint' || !value.engine) return value;
    return Object.assign({}, value, {
      tagline: hint.textContent,
      howToPlay: Array.from(guide.querySelectorAll('ol li'), li => li.textContent),
      exampleRound: Object.assign({}, value.exampleRound, {
        setup: 'Fruits · A. Apple has already been said.',
        samplePrompts: ['Apricot', 'Apple', 'Banana'],
        outcome: guide.querySelector('#clSprintPractice p:nth-child(2)').textContent
      })
    });
  }
  data.textContent = JSON.stringify(window.CL_BOOT_DATA, sprint ? sprintCopy : undefined);
  document.body.appendChild(data);
  if (!sprint) return;

  const input = guide.querySelector('#clSprintAnswer');
  const feedback = guide.querySelector('#clSprintFeedback');
  const used = guide.querySelector('[data-sprint-used]').textContent.trim();
  const letter = guide.querySelector('[data-sprint-letter]').textContent.trim().toUpperCase();
  const normalize = word => word.trim().toLowerCase();
  const initialFeedback = feedback.textContent;
  function checkExample() {
    const word = normalize(input.value);
    if (!word) {
      feedback.textContent = 'Enter a fruit to try the example.';
    } else if (!word.startsWith(letter.toLowerCase())) {
      feedback.textContent = 'Wrong first letter — choose a fruit starting with ' + letter + '.';
    } else if (word === normalize(used)) {
      feedback.textContent = 'Duplicate — ' + used + ' has already been said this round.';
    } else if (word === normalize(input.defaultValue)) {
      feedback.textContent = initialFeedback;
    } else {
      feedback.textContent = 'Valid starting letter and no repeat — it counts if it’s a fruit.';
    }
  }
  input.addEventListener('input', checkExample);
  input.addEventListener('keydown', event => event.stopPropagation());
  input.addEventListener('keyup', event => event.stopPropagation());
  checkExample();

  // Keep the original stage nodes and listeners intact across lazy mounts and replay.
  // Detach the English additions when the shared stage switches game or language.
  const gameName = title.textContent.trim();
  const surface = document.getElementById('stageSurface');
  const originalTabIndex = surface.getAttribute('tabindex');
  function syncStage() {
    const english = window.CL_STATE?.lang !== 'zh' && !document.documentElement.lang.startsWith('zh');
    const active = english && title.textContent.trim() === gameName && stage.style.display !== 'none';
    if (active) {
      if (!stage.hasAttribute('data-sprint')) stage.setAttribute('data-sprint', '');
      if (title.nextElementSibling !== hint) title.after(hint);
      if (!guide.isConnected) stage.appendChild(guide);
      if (!surface.hasAttribute('tabindex')) surface.setAttribute('tabindex', originalTabIndex);
    } else if (stage.hasAttribute('data-sprint')) {
      stage.removeAttribute('data-sprint');
      hint.remove();
      guide.remove();
      if (surface.getAttribute('tabindex') === originalTabIndex) surface.removeAttribute('tabindex');
    }
  }
  const observer = new MutationObserver(syncStage);
  observer.observe(title, { childList: true, characterData: true, subtree: true });
  observer.observe(stage, { attributes: true, attributeFilter: ['style'], childList: true });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  document.addEventListener('DOMContentLoaded', syncStage, { once: true });
})();
