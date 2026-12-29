// Progressive enhancement only: the Worker rendered all canonical links.
// There is no functional-storage opt-in, so dismiss only for this document.
(() => {
  const nav = document.querySelector('.cl-languages');
  const slot = document.getElementById('clLocaleHint');
  if (!nav || !slot) return;
  const details = nav.querySelector('details');
  const trigger = details.querySelector('summary');
  const list = details.querySelector('ul');
  const words = {
    en: ['Would you prefer this page in English?', 'Switch to English', 'Close'],
    es: ['¿Prefieres ver esta página en español?', 'Cambiar a Español', 'Cerrar'],
    de: ['Möchtest du diese Seite auf Deutsch lesen?', 'Zu Deutsch wechseln', 'Schließen'],
  };
  let dismissed = false;

  function closeButton(label, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = '×';
    button.setAttribute('aria-label', label);
    button.onclick = action;
    return button;
  }

  function suggest() {
    slot.replaceChildren();
    const lang = (navigator.language || '').toLowerCase().split('-')[0];
    const choice = Array.from(list.querySelectorAll('a')).find(a => a.hreflang === lang);
    if (dismissed || !choice || choice.hasAttribute('aria-current')) return;
    const [question, action, close] = words[lang];
    const aside = document.createElement('aside');
    aside.lang = lang;
    aside.setAttribute('aria-label', question);
    const text = document.createElement('span');
    const link = choice.cloneNode(false);
    link.textContent = action;
    text.append(question, ' ', link);
    aside.append(text, closeButton(close, () => {
      dismissed = true;
      slot.replaceChildren();
      document.querySelector('#localBrand, #btnHome')?.focus({ preventScroll: true });
    }));
    slot.append(aside);
  }
  suggest();
  window.addEventListener('languagechange', suggest);

  function outside(event) {
    if (details.open && !details.contains(event.target)) details.open = false;
  }
  document.addEventListener('pointerdown', outside);
  document.addEventListener('focusin', outside);
  details.addEventListener('keydown', event => {
    if (event.key === 'Escape' && details.open) {
      details.open = false;
      trigger.focus();
    }
  });

  // Use the same list on mobile. Without dialog support or JS, the disclosure
  // remains usable, including its links and current-page announcement.
  if (!window.HTMLDialogElement?.prototype.showModal || !window.matchMedia) return;
  const narrow = matchMedia('(max-width: 640px)');
  const sheet = document.createElement('dialog');
  const label = nav.getAttribute('aria-label');
  sheet.setAttribute('aria-label', label);
  const header = document.createElement('div');
  header.append(label, closeButton(nav.dataset.close, () => sheet.close()));
  sheet.append(header);
  nav.append(sheet);
  trigger.addEventListener('click', event => {
    if (!narrow.matches) return;
    event.preventDefault();
    sheet.append(list);
    sheet.showModal();
  });
  sheet.addEventListener('click', event => {
    if (event.target === sheet && event.clientY < sheet.getBoundingClientRect().top) sheet.close();
  });
  sheet.addEventListener('close', () => {
    details.append(list);
    trigger.focus({ preventScroll: true });
  });
  narrow.addEventListener('change', () => {
    details.open = false;
    sheet.close();
  });
})();
