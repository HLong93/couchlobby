const toggle = document.querySelector('#party-theme');
function apply(theme) {
  document.documentElement.dataset.theme = theme;
  toggle.textContent = theme === 'paper' ? '☾  Midnight Velvet' : '☀  Sunlit Linen';
}
let theme = 'paper';
try { if (localStorage.getItem('cl_theme_v11') === 'plum') theme = 'plum'; } catch { /* private browsing */ }
apply(theme);
toggle.hidden = false;
toggle.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'paper' ? 'plum' : 'paper';
  apply(next);
  try { localStorage.setItem('cl_theme_v11', next); } catch { /* session only */ }
});
