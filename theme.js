// Night mode: adds a moon/sun button to the header and remembers the choice across pages.
// The page sets data-theme before first paint with a tiny inline script in <head>, so there is no flash.
(function () {
  // Footer copyright year stays current (rolls to the new year on Jan 1).
  var yr = String(new Date().getFullYear());
  document.querySelectorAll('.cy').forEach(function (el) { el.textContent = yr; });

  var root = document.documentElement, KEY = 'theme';
  var inner = document.querySelector('.header-inner');
  if (!inner) return;

  var moon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.4 14.6A8.5 8.5 0 0 1 9.4 3.6a8.5 8.5 0 1 0 11 11z"/></svg>';
  var sun = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'theme-toggle';
  inner.appendChild(btn);

  function paint() {
    var dark = root.dataset.theme === 'dark';
    btn.innerHTML = dark ? sun : moon;
    btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to night mode');
    btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = dark ? '#18172a' : '#eef0f7';
  }

  btn.addEventListener('click', function () {
    var dark = root.dataset.theme !== 'dark';
    root.classList.add('theme-anim');
    if (dark) root.dataset.theme = 'dark'; else delete root.dataset.theme;
    try { localStorage.setItem(KEY, dark ? 'dark' : 'light'); } catch (e) {}
    paint();
    setTimeout(function () { root.classList.remove('theme-anim'); }, 450);
  });

  paint();
})();
