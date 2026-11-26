// Slide picker for Keynote HTML exports: previous/next buttons, a "Slide 3 of 77" counter,
// and a panel of slide thumbnails to jump to any slide. Uses the player's gShowController.
(function () {
  var bar, panel, grid, counter, current = 0, count = 0, slides = [];

  function controller() { return window.gShowController; }

  function build() {
    bar = document.createElement('nav');
    bar.id = 'slidePicker';
    bar.setAttribute('aria-label', 'Slide navigation');
    bar.innerHTML =
      '<button type="button" class="sp-btn sp-prev" aria-label="Previous slide">&#8249;</button>' +
      '<button type="button" class="sp-count" aria-haspopup="true" aria-expanded="false" aria-controls="slidePickerPanel">' +
        '<span class="sp-text">Slide 1</span><svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>' +
      '</button>' +
      '<button type="button" class="sp-btn sp-next" aria-label="Next slide">&#8250;</button>' +
      '<span class="sp-hint">Click the slide or press &rarr; to advance</span>';
    counter = bar.querySelector('.sp-text');

    panel = document.createElement('div');
    panel.id = 'slidePickerPanel';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Jump to a slide');
    panel.innerHTML =
      '<div class="sp-head"><span>Jump to a slide</span>' +
      '<button type="button" class="sp-close" aria-label="Close slide list">&times;</button></div>' +
      '<div class="sp-grid"></div>';
    grid = panel.querySelector('.sp-grid');

    bar.querySelector('.sp-prev').addEventListener('click', function () { var c = controller(); if (c) c.goBackToPreviousBuild('onKeyPress'); });
    bar.querySelector('.sp-next').addEventListener('click', function () { var c = controller(); if (c) c.advanceToNextBuild('onKeyPress'); });
    bar.querySelector('.sp-count').addEventListener('click', function () { setOpen(panel.hidden); });
    panel.querySelector('.sp-close').addEventListener('click', function () { setOpen(false); });
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-slide]');
      if (!b) return;
      var c = controller();
      if (c) c.jumpToSlide(+b.getAttribute('data-slide'));
      setOpen(false);
    });

    // Keep clicks, scrolls and keys on the picker from also advancing the slideshow.
    ['click', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'wheel', 'keydown'].forEach(function (type) {
      bar.addEventListener(type, function (e) { e.stopPropagation(); });
      panel.addEventListener(type, function (e) { e.stopPropagation(); });
    });
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setOpen(false); bar.querySelector('.sp-count').focus(); } });

    document.body.appendChild(bar);
    document.body.appendChild(panel);
  }

  function setOpen(open) {
    if (open && !grid.childElementCount) fill();
    panel.hidden = !open;
    bar.querySelector('.sp-count').setAttribute('aria-expanded', String(open));
    if (open) {
      var cur = grid.querySelector('[aria-current="true"]') || grid.querySelector('button');
      if (cur) { cur.scrollIntoView({ block: 'center' }); cur.focus({ preventScroll: true }); }
    }
  }

  function fill() {
    grid.innerHTML = slides.map(function (id, i) {
      return '<button type="button" data-slide="' + (i + 1) + '" aria-label="Slide ' + (i + 1) + '"' + (i === current ? ' aria-current="true"' : '') + '>' +
        '<img src="assets/' + id + '/thumbnail.jpeg" alt="" loading="lazy"><span>' + (i + 1) + '</span></button>';
    }).join('');
  }

  function update() {
    counter.textContent = 'Slide ' + (current + 1) + (count ? ' of ' + count : '');
    grid.querySelectorAll('button[data-slide]').forEach(function (b, i) {
      if (i === current) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
  }

  document.addEventListener('ShowController:SlideIndexDidChangeEvent', function (e) {
    current = e.detail.slideIndex;
    update();
  });
  // Close the list with Escape even when focus is on the slide.
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) setOpen(false); }, true);

  build();
  // The slide list arrives once the player has loaded the deck.
  (function waitForScript() {
    var c = controller();
    if (c && c.script && c.script.slideList) {
      slides = c.script.slideList;
      count = slides.length;
      update();
    } else setTimeout(waitForScript, 200);
  })();
})();
