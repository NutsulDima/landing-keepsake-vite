// The mobile menu works without JS (CSS :checked).
// This script only keeps aria-expanded on the toggle in sync with its state.
const toggle = document.getElementById('nav-toggle');

if (toggle) {
  toggle.addEventListener('change', () => {
    toggle.setAttribute('aria-expanded', String(toggle.checked));
  });
}
