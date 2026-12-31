// Shared behavior for the work pages: full-size image viewer and "On this page" highlighting.
(function () {
  // Image viewer. Links with class "zoom" or "view-full" point at the full image,
  // so they still work (opening the image) if this script doesn't run.
  var box = document.createElement('dialog');
  box.className = 'lightbox';
  box.innerHTML =
    '<button type="button" class="lb-close" aria-label="Close image">&times;</button>' +
    '<p class="lb-count" aria-live="polite"></p>' +
    '<button type="button" class="lb-nav lb-prev" aria-label="Previous image">&#8249;</button>' +
    '<button type="button" class="lb-nav lb-next" aria-label="Next image">&#8250;</button>' +
    '<div class="lb-scroll"><img alt=""></div>';
  document.body.appendChild(box);
  var boxImg = box.querySelector('img'), scroller = box.querySelector('.lb-scroll');
  var count = box.querySelector('.lb-count'), gallery = [], index = 0;

  // Every viewable image on the page, in page order. Images behind a closed password
  // gate are hidden, so they're skipped; two links to the same image count once.
  // A website viewer (.site-viewer) is its own gallery: its pages, in thumbnail order.
  var noun = 'Image';
  function collect(link) {
    var viewer = link.closest('.site-viewer');
    if (viewer) {
      noun = viewer.dataset.noun || 'Page';
      var vtabs = Array.prototype.slice.call(viewer.querySelectorAll('[role="tab"]'));
      if (viewer.classList.contains('sv-locked')) vtabs = vtabs.slice(0, 1);
      return vtabs.map(function (t) {
        return { href: t.dataset.src, alt: t.dataset.alt, tab: t };
      });
    }
    noun = 'Image';
    var seen = {};
    return Array.prototype.filter.call(document.querySelectorAll('a.zoom, a.view-full'), function (a) {
      var href = a.getAttribute('href');
      if (seen[href] || !a.getClientRects().length || a.closest('.site-viewer')) return false;
      seen[href] = true;
      return true;
    }).map(function (a) {
      var img = a.closest('figure, .frame').querySelector('img');
      return { href: a.getAttribute('href'), alt: img ? img.alt : '' };
    });
  }
  function show(i) {
    index = (i + gallery.length) % gallery.length;
    var item = gallery[index];
    boxImg.src = item.href;
    boxImg.alt = item.alt;
    scroller.scrollTop = 0;
    count.textContent = noun + ' ' + (index + 1) + ' of ' + gallery.length;
    // Keep the website viewer behind the lightbox on the same page.
    if (item.tab && item.tab.getAttribute('aria-selected') !== 'true') item.tab.click();
    // Load the neighbors ahead of time so stepping through feels instant.
    [index - 1, index + 1].forEach(function (n) {
      var next = gallery[(n + gallery.length) % gallery.length];
      if (next) new Image().src = next.href;
    });
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest('a.zoom, a.view-full');
    if (!link || typeof box.showModal !== 'function') return;
    e.preventDefault();
    gallery = collect(link);
    var href = link.getAttribute('href');
    var start = gallery.findIndex(function (a) { return a.href === href; });
    box.classList.toggle('single', gallery.length < 2);
    show(start < 0 ? 0 : start);
    box.showModal();
  });
  box.querySelector('.lb-close').addEventListener('click', function () { box.close(); });
  box.querySelector('.lb-prev').addEventListener('click', function () { show(index - 1); });
  box.querySelector('.lb-next').addEventListener('click', function () { show(index + 1); });
  box.addEventListener('click', function (e) {
    if (e.target === box || e.target === scroller) box.close();
  });
  box.addEventListener('keydown', function (e) {
    if (gallery.length < 2) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
  });
  // Swipe left or right on touch screens.
  var touchX = null, touchY = null;
  box.addEventListener('touchstart', function (e) {
    touchX = e.touches[0].clientX; touchY = e.touches[0].clientY;
  }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (touchX === null || gallery.length < 2) return;
    var dx = e.changedTouches[0].clientX - touchX, dy = e.changedTouches[0].clientY - touchY;
    touchX = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(index + (dx < 0 ? 1 : -1));
  });

  // Password gate for selected images. This only hides content from casual visitors:
  // it is still in the page source. One correct entry opens every gate on the page
  // and is remembered for the browser session.
  var gates = document.querySelectorAll('.cs-gate');
  var GATE_HASH = 2088285465, GATE_KEY = 'cs-gate-open';
  var gateHash = function (t) {
    var h = 5381;
    for (var i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0;
    return h;
  };
  var gateIsOpen = function () { try { return sessionStorage.getItem(GATE_KEY) === '1'; } catch (e) { return false; } };
  var openGates = function (focusFirst) {
    gates.forEach(function (g) { g.classList.add('is-open'); });
    try { sessionStorage.setItem(GATE_KEY, '1'); } catch (e) {}
    window.csGateOpen = true;
    document.dispatchEvent(new CustomEvent('gate:open'));
    if (focusFirst) {
      var c = focusFirst.querySelector('.cs-gate-content');
      c.setAttribute('tabindex', '-1');
      c.focus({ preventScroll: true });
    }
  };
  // Shared with other scripts (the website viewers) so one password unlocks everything.
  window.csGate = { check: function (pw) { return gateHash(String(pw).trim().toLowerCase()) === GATE_HASH; }, open: function () { openGates(); }, isOpen: function () { return window.csGateOpen === true || gateIsOpen(); } };
  if (gates.length) {
    gates.forEach(function (g, i) {
      var id = 'gate-pw-' + i;
      var box = document.createElement('form');
      box.className = 'cs-gate-box';
      box.innerHTML =
        '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>' +
        '<p class="cs-gate-title">Password protected</p>' +
        '<p class="cs-gate-note">Enter the password to access. Don’t have it? <a href="../contact.html?subject=password">Request the password</a>.</p>' +
        '<div class="cs-gate-row">' +
          '<label class="sr-only" for="' + id + '">Password</label>' +
          '<input id="' + id + '" type="password" autocomplete="off" placeholder="Password" aria-describedby="' + id + '-error">' +
          '<button type="submit" class="btn btn-fill">View</button>' +
        '</div>' +
        '<p class="cs-gate-error" id="' + id + '-error" role="alert"></p>';
      g.insertBefore(box, g.firstChild);
      box.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = box.querySelector('input');
        if (gateHash(input.value.trim().toLowerCase()) === GATE_HASH) openGates(g);
        else {
          box.querySelector('.cs-gate-error').textContent = 'That password isn’t right. Try again.';
          input.setAttribute('aria-invalid', 'true');
          input.select();
        }
      });
    });
    var remembered = false;
    try { remembered = sessionStorage.getItem(GATE_KEY) === '1'; } catch (e) {}
    if (remembered) openGates();
  }

  // Highlight the section currently in view in the "On this page" list.
  var links = document.querySelectorAll('.cs-toc a');
  if (!links.length || !('IntersectionObserver' in window)) return;
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      links.forEach(function (a) { a.classList.remove('active'); });
      var a = byId[entry.target.id];
      if (a) a.classList.add('active');
    });
  }, { rootMargin: '-20% 0px -70% 0px' });
  document.querySelectorAll('.cs-section[id]').forEach(function (s) { observer.observe(s); });
})();

// Stat links from the home page land on the sentence that backs the number up
// and highlight it until the visitor clicks, scrolls, or presses a key.
(function () {
  var target = location.hash && document.getElementById(location.hash.slice(1));
  if (!target || !target.classList.contains('stat-cite')) return;
  target.classList.add('is-lit');
  // Land with the nearest heading above the stat at the top of the screen, just under the
  // sticky header with some breathing room. If the stat would then fall below the fold, line up
  // the stat itself instead.
  requestAnimationFrame(function () {
    var heads = document.querySelectorAll('.cs-body h2, .cs-body h3'), head = null;
    for (var i = 0; i < heads.length; i++) {
      if (heads[i].compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING) head = heads[i];
    }
    var bar = document.querySelector('header'), top = (bar ? bar.getBoundingClientRect().height : 0) + 32;
    var y = (head || target).getBoundingClientRect().top + scrollY - top;
    if (target.getBoundingClientRect().bottom + scrollY - y > innerHeight - 40) {
      y = target.getBoundingClientRect().top + scrollY - top;
    }
    scrollTo({ top: y, behavior: 'instant' });
  });
  var events = ['scroll', 'wheel', 'touchstart', 'keydown', 'click'];
  function clear() {
    target.classList.remove('is-lit');
    events.forEach(function (e) { removeEventListener(e, clear, true); });
  }
  // Wait for the landing scroll to settle so it doesn't clear the highlight right away.
  setTimeout(function () {
    events.forEach(function (e) { addEventListener(e, clear, { capture: true, passive: true }); });
  }, 600);
})();

// Looping clips autoplay muted; respect reduced-motion by pausing them on the poster frame.
(function () {
  if (!window.matchMedia || !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // Everyone else gets a pause button, since the clip would otherwise loop with no way to stop it.
    document.querySelectorAll('.cs-loop video').forEach(function (v) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cs-loop-btn';
      var label = function () { b.textContent = v.paused ? 'Play video' : 'Pause video'; };
      b.addEventListener('click', function () { if (v.paused) v.play(); else v.pause(); });
      v.addEventListener('play', label);
      v.addEventListener('pause', label);
      label();
      v.parentNode.appendChild(b);
    });
    return;
  }
  document.querySelectorAll('.cs-loop video').forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); v.controls = true; });
})();

// Program timeline: click it (or its Expand button) to open a larger, easier-to-read copy.
// Links inside the timeline still work as links.
(function () {
  var tl = document.querySelector('.program-timeline:not(.hl-timeline)');
  if (!tl || typeof HTMLDialogElement !== 'function') return;
  var copy = tl.cloneNode(true);
  copy.removeAttribute('role');
  copy.removeAttribute('aria-labelledby');
  copy.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });

  var box = document.createElement('dialog');
  box.className = 'lightbox tl-dialog';
  box.setAttribute('aria-label', tl.querySelector('.tl-title').textContent);
  box.innerHTML =
    '<button type="button" class="lb-close" aria-label="Close timeline">&times;</button>' +
    '<div class="lb-scroll"><div class="cs-body"></div></div>';
  box.querySelector('.cs-body').appendChild(copy);
  document.body.appendChild(box);

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'tl-expand';
  btn.setAttribute('aria-label', 'Expand timeline');
  btn.setAttribute('aria-haspopup', 'dialog');
  btn.innerHTML =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>Expand';
  tl.appendChild(btn);
  tl.classList.add('can-expand');

  tl.addEventListener('click', function (e) {
    if (e.target.closest('a') || String(getSelection())) return;
    box.showModal();
  });
  box.querySelector('.lb-close').addEventListener('click', function () { box.close(); });
  box.addEventListener('click', function (e) {
    if (!e.target.closest('.program-timeline')) box.close();
  });
})();
