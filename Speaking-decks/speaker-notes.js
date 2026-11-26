// Speaker notes panel for Keynote HTML exports. Expects SPEAKER_NOTES (one string per slide) from the deck's notes.js.
(function () {
  var panel, body, toggle;
  var closed = false;
  var current = 0;

  function build() {
    panel = document.createElement('aside');
    panel.id = 'speakerNotes';
    panel.setAttribute('aria-label', 'Speaker notes');
    panel.innerHTML =
      '<div class="sn-head"><span class="sn-label">Speaker notes</span>' +
      '<button type="button" class="sn-close" aria-label="Close speaker notes">&times;</button></div>' +
      '<div class="sn-body"></div>';
    body = panel.querySelector('.sn-body');

    toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.id = 'speakerNotesToggle';
    toggle.textContent = 'Show notes';

    panel.querySelector('.sn-close').addEventListener('click', function () { closed = true; render(); });
    toggle.addEventListener('click', function () { closed = false; render(); });

    // Keep clicks, scrolls and taps inside the notes from advancing the slideshow.
    ['click', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'wheel', 'keydown'].forEach(function (type) {
      panel.addEventListener(type, function (e) { e.stopPropagation(); });
      toggle.addEventListener(type, function (e) { e.stopPropagation(); });
    });

    document.body.appendChild(panel);
    document.body.appendChild(toggle);
  }

  function render() {
    var text = SPEAKER_NOTES[current] || '';
    body.textContent = '';
    text.split(/\n\s*\n/).forEach(function (para) {
      var p = document.createElement('p');
      p.textContent = para.trim();
      body.appendChild(p);
    });
    body.scrollTop = 0;
    panel.hidden = closed || !text;
    toggle.hidden = !closed || !text;
  }

  document.addEventListener('ShowController:SlideIndexDidChangeEvent', function (e) {
    current = e.detail.slideIndex;
    render();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !closed) { closed = true; render(); }
  });

  build();
  render();
})();
