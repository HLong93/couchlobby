(() => {
  // Language changes are ordinary links. Only remember whether the bar is open.
  const bar = document.querySelector('.cl-languages');
  const key = 'cl-language-bar-closed';
  try { bar.open = localStorage.getItem(key) !== '1'; } catch { /* storage is optional */ }
  bar.addEventListener('toggle', () => {
    try {
      if (bar.open) localStorage.removeItem(key);
      else localStorage.setItem(key, '1');
    } catch { /* native details still works */ }
  });

  const host = document.getElementById('open-room');
  if (!host) return;
  const status = document.getElementById('room-status');
  host.addEventListener('click', async event => {
    event.preventDefault();
    if (host.hasAttribute('aria-busy')) return;
    host.setAttribute('aria-busy', 'true');
    status.textContent = host.dataset.busy;
    try {
      const response = await fetch('/api/room/create', {
        method: 'POST', signal: window.AbortSignal?.timeout?.(10000),
      });
      if (!response.ok) throw new Error('Room unavailable');
      const { ok, roomCode } = await response.json();
      if (!ok || typeof roomCode !== 'string' || !/^[A-HJ-NP-Z2-9]{4}$/.test(roomCode)) throw new Error('Invalid room');
      location.assign('/?host=' + roomCode);
    } catch {
      status.textContent = host.dataset.error;
      host.removeAttribute('aria-busy');
    }
  });
  // Keep duplicate clicks locked until navigation, including a return via bfcache.
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      host.removeAttribute('aria-busy');
      status.textContent = '';
    }
  });
})();
