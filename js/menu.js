/* ═══════════════════════════════════════════════════════
   ÉDEM EVENTOS — menu.js
   Responsável por:
   - Comportamento de scroll da navbar
   - Menu mobile (hamburguer)
   - Dark mode (toggle + persistência em localStorage)
   - Botão "voltar ao topo"
   ═══════════════════════════════════════════════════════ */

/* ── REFERÊNCIAS DOM ── */
const navbar    = document.getElementById('navbar');
const darkBtn   = document.getElementById('darkBtn');
const navToggle = document.getElementById('navToggle');
const navMobile = document.getElementById('navMobile');
const toTop     = document.getElementById('toTop');

/* ── SCROLL: navbar + botão de topo ── */
window.addEventListener('scroll', () => {
  if (navbar) navbar.classList.toggle('scrolled', scrollY > 60);
  if (toTop)  toTop.classList.toggle('show', scrollY > 400);
});

/* ── MENU MOBILE ── */
if (navToggle) {
  navToggle.addEventListener('click', () => {
    navMobile.classList.toggle('open');
  });
}

function closeMenu() {
  if (navMobile) navMobile.classList.remove('open');
}

/* ── DARK MODE ── */
function toggleDark() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const nextTheme = isDark ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', nextTheme);
  if (darkBtn) darkBtn.textContent = isDark ? '🌙' : '☀️';
  localStorage.setItem('edem_theme', nextTheme);
}

(function aplicarTemaInicial() {
  const tema = localStorage.getItem('edem_theme') || 'light';
  document.documentElement.setAttribute('data-theme', tema);
  if (darkBtn) darkBtn.textContent = tema === 'dark' ? '☀️' : '🌙';
})();
