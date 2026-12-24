/* Gallery layout behaviour: fade blocks up as they scroll in, and run looping
   thumbnail videos only while visible (never for people who prefer reduced motion). */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Standard case studies (.g-page): reveal headings and media without extra markup
  if (document.body.classList.contains('g-page')) {
    document.querySelectorAll('.cs-hero-wide, .cs-section > h2, .cs-figure, .cs-video, .cs-gallery, .cs-row3, .cs-quote, .cs-statement')
      .forEach(function (e) { e.classList.add('rv'); });
  }
  var els = document.querySelectorAll('.rv');
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach(function (e) { e.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }
  // Thumbnail clips (Diversa): loop while on screen, with a Pause/Play button over the video.
  // The choice is remembered across pages. Reduced-motion users start paused.
  var vids = document.querySelectorAll('video.loop-thumb');
  if (!vids.length) return;
  var KEY = 'loop-thumbs-paused', stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) {}
  var paused = stored === null ? reduce : stored === '1';
  var buttons = [];
  function apply() {
    vids.forEach(function (v) {
      if (paused) v.pause();
      else if (v.dataset.visible === '1') { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    });
    buttons.forEach(function (b) {
      b.textContent = paused ? '\u25B6 Play' : '\u275A\u275A Pause';
      b.setAttribute('aria-pressed', paused ? 'true' : 'false');
    });
  }
  vids.forEach(function (v) {
    v.loop = true;
    var card = v.closest('a');
    if (card && card.parentNode) {
      // the button can't live inside the link, so wrap the link and overlay the button
      var wrap = document.createElement('div');
      wrap.className = 'loop-wrap';
      if (card.getAttribute('style')) { wrap.setAttribute('style', card.getAttribute('style')); card.removeAttribute('style'); }
      card.parentNode.insertBefore(wrap, card); wrap.appendChild(card);
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'loop-btn'; b.setAttribute('aria-label', 'Pause or play the looping Diversa clip');
      b.addEventListener('click', function () {
        paused = !paused;
        try { localStorage.setItem(KEY, paused ? '1' : '0'); } catch (e) {}
        apply();
      });
      wrap.appendChild(b); buttons.push(b);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          v.dataset.visible = e.isIntersecting ? '1' : '0';
          if (!e.isIntersecting) v.pause(); else if (!paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        });
      }, { threshold: 0.2 }).observe(v);
    } else { v.dataset.visible = '1'; }
  });
  apply();
})();

/* Party hedgehog: on click it hops and a shower of stars falls through the events card */
(function () {
  var btn = document.querySelector('.hog-btn');
  if (!btn) return;
  var card = btn.closest('.event-card');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var colors = ['#ffd97a', '#f6c6e0', '#aedcf9', '#c9bbf5', '#aef1d6', '#ffc9a8'];
  btn.addEventListener('click', function () {
    btn.classList.remove('party'); void btn.offsetWidth; btn.classList.add('party');
    if (!card || !card.animate) return;
    var w = card.clientWidth, h = card.clientHeight, n = reduce ? 10 : 34;
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span');
      s.className = 'party-star'; s.setAttribute('aria-hidden', 'true');
      s.textContent = Math.random() < 0.7 ? '\u2605' : '\u2726';
      s.style.setProperty('--c', colors[i % colors.length]);
      s.style.setProperty('--s', (14 + Math.random() * 20).toFixed(0) + 'px');
      var x = Math.random() * w;
      card.appendChild(s);
      var anim;
      if (reduce) {
        var y = 20 + Math.random() * (h - 40);
        anim = s.animate([{ transform: 'translate(' + x + 'px,' + y + 'px)', opacity: 0 },
                          { opacity: 1, offset: 0.3 },
                          { transform: 'translate(' + x + 'px,' + y + 'px)', opacity: 0 }],
                         { duration: 1200, delay: Math.random() * 300, easing: 'ease-out' });
      } else {
        var drift = (Math.random() - 0.5) * 120, spin = (Math.random() - 0.5) * 720;
        anim = s.animate([{ transform: 'translate(' + x + 'px,-20px) rotate(0deg)', opacity: 1 },
                          { transform: 'translate(' + (x + drift) + 'px,' + (h + 40) + 'px) rotate(' + spin + 'deg)', opacity: 0.9 }],
                         { duration: 1300 + Math.random() * 1200, delay: Math.random() * 450, easing: 'cubic-bezier(.35,.05,.6,1)', fill: 'backwards' });
      }
      anim.onfinish = (function (el) { return function () { el.remove(); }; })(s);
    }
  });
})();

/* Nova burst (VPDS): arm the start state, then explode once the image is well into view */
(function () {
  var wrap = document.querySelector('.nova-wrap');
  if (!wrap || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  wrap.classList.add('ready');
  // Explode when the image is about half on screen; reset once it has fully left the screen so it replays next time
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.intersectionRatio >= 0.5) wrap.classList.add('boom');
      else if (!e.isIntersecting) wrap.classList.remove('boom');
    });
  }, { threshold: [0, 0.5] });
  io.observe(wrap);
})();

/* Site viewer: thumbnails pick a page; the page scrolls inside a browser window
   with an always-visible custom scrollbar (native ones hide on Macs and phones). */
(function () {
  document.querySelectorAll('.site-viewer').forEach(function (el) {
    var tabs = Array.prototype.slice.call(el.querySelectorAll('[role="tab"]'));
    var vp = el.querySelector('.sv-vp'), img = vp.querySelector('img');
    var rail = el.querySelector('.sv-rail'), th = rail.querySelector('b'), pill = el.querySelector('.sv-pill');
    var url = el.querySelector('.sv-url span'), host = el.querySelector('.sv-url b'), full = el.querySelector('.sv-full'), cap = el.querySelector('figcaption');
    var thumbY = 0;
    // Optional animated overlay for a page (data-ov on its tab): a looping video placed by percentage over the screenshot.
    var page = document.createElement('div'), ov = null;
    var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    page.className = 'sv-page'; img.parentNode.insertBefore(page, img); page.appendChild(img);
    function setOverlay(d) {
      if (ov) { ov.remove(); ov = null; }
      if (!d.ov) return;
      ov = document.createElement('video');
      ov.className = 'sv-overlay'; ov.muted = true; ov.loop = true; ov.playsInline = true;
      ov.setAttribute('playsinline', ''); ov.setAttribute('aria-hidden', 'true');
      if (d.ovPoster) ov.poster = d.ovPoster;
      ov.src = d.ov;
      ov.style.left = d.ovX + '%'; ov.style.top = d.ovY + '%'; ov.style.width = d.ovW + '%';
      page.appendChild(ov);
      if (!reduceMotion) { var pr = ov.play(); if (pr && pr.catch) pr.catch(function () {}); }
    }
    // Password lock (data-locked): only the first page shows until the shared gate password is entered.
    var lockable = el.hasAttribute('data-locked') && window.csGate;
    var locked = lockable && !window.csGate.isOpen();
    var lock = null, cur = 0;
    if (lockable) {
      lock = document.createElement('form');
      lock.className = 'cs-gate-box sv-lock';
      lock.hidden = true;
      var lid = 'svlock-' + Math.random().toString(36).slice(2, 8);
      lock.innerHTML =
        '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>' +
        '<p class="cs-gate-title">Password protected</p>' +
        '<p class="cs-gate-note">Enter the password to see the rest of the site. Don’t have it? <a href="../contact.html?subject=password">Request the password</a>.</p>' +
        '<div class="cs-gate-row"><label class="sr-only" for="' + lid + '">Password</label>' +
        '<input id="' + lid + '" type="password" autocomplete="off" placeholder="Password" aria-describedby="' + lid + '-error">' +
        '<button type="submit" class="btn btn-fill">View</button></div>' +
        '<p class="cs-gate-error" id="' + lid + '-error" role="alert"></p>';
      el.querySelector('.sv-vpw').appendChild(lock);
      lock.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = lock.querySelector('input');
        if (window.csGate.check(input.value)) window.csGate.open();
        else {
          lock.querySelector('.cs-gate-error').textContent = 'That password isn’t right. Try again.';
          input.setAttribute('aria-invalid', 'true');
          input.select();
        }
      });
      document.addEventListener('gate:open', function () {
        locked = false; el.classList.remove('sv-locked');
        select(tabs[cur]);
      });
    }
    el.classList.toggle('sv-locked', !!locked);
    if (tabs[0]) setOverlay(tabs[0].dataset);
    function sync() {
      var H = rail.clientHeight, max = vp.scrollHeight - vp.clientHeight;
      var h = Math.max(36, H * vp.clientHeight / Math.max(1, vp.scrollHeight));
      thumbY = max > 0 ? (H - h) * vp.scrollTop / max : 0;
      th.style.height = h + 'px';
      th.style.transform = 'translateY(' + thumbY + 'px)';
      rail.style.visibility = max > 0 ? '' : 'hidden';
    }
    vp.addEventListener('scroll', function () { sync(); if (vp.scrollTop > 4) pill.style.opacity = 0; }, { passive: true });
    img.addEventListener('load', sync);
    window.addEventListener('resize', sync);
    sync();
    rail.addEventListener('pointerdown', function (e) {
      var R = rail.getBoundingClientRect(), h = th.offsetHeight, max = vp.scrollHeight - vp.clientHeight;
      var off = e.target === th ? e.clientY - R.top - thumbY : h / 2;
      function move(ev) { vp.scrollTop = max * Math.min(1, Math.max(0, (ev.clientY - R.top - off) / (R.height - h))); }
      move(e);
      rail.classList.add('drag');
      rail.setPointerCapture(e.pointerId);
      rail.onpointermove = move;
      rail.onpointerup = rail.onpointercancel = function () { rail.onpointermove = null; rail.classList.remove('drag'); };
    });
    function select(t, focus) {
      tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; });
      if (focus) t.focus();
      cur = tabs.indexOf(t);
      var d = t.dataset;
      url.textContent = d.path; if (d.host) host.textContent = d.host;
      vp.setAttribute('aria-labelledby', t.id);
      if (lock) {
        var hide = locked && cur > 0;
        lock.hidden = !hide; vp.hidden = hide; pill.hidden = hide; rail.hidden = hide; full.hidden = hide;
        cap.hidden = hide || !d.cap;
        if (hide) return;
      }
      img.src = d.src; img.alt = d.alt; img.width = d.w; img.height = d.h;
      setOverlay(d);
      url.textContent = d.path; if (d.host) host.textContent = d.host; full.href = d.src;
      cap.textContent = d.cap; cap.hidden = !d.cap;
      vp.setAttribute('aria-labelledby', t.id);
      vp.scrollTop = 0; pill.style.opacity = 1; sync();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (n === undefined) return;
        e.preventDefault();
        select(tabs[(n + tabs.length) % tabs.length], true);
      });
    });
  });
})();

/* Laptop + phone thumbnails: work out where the phone and laptop are drawn (the images are
   letterboxed with object-fit: contain) and set the carousel offsets in pixels. */
(function () {
  var stacks = document.querySelectorAll('.dev-stack');
  if (!stacks.length) return;
  var PHONE_TO = { x: 0.55, y: 0.57 }, LAPTOP = { x: 0.42, y: 0.45 };
  function place(st) {
    var img = st.querySelector('img');
    if (!img || !img.naturalWidth) return;
    var bw = st.clientWidth, bh = st.clientHeight, k = Math.min(bw / img.naturalWidth, bh / img.naturalHeight);
    var dw = img.naturalWidth * k, dh = img.naturalHeight * k, x0 = (bw - dw) / 2, y0 = (bh - dh) / 2;
    var px = x0 + dw * parseFloat(st.dataset.ox), py = y0 + dh * parseFloat(st.dataset.oy);
    st.style.setProperty('--pdx', ((PHONE_TO.x - parseFloat(st.dataset.ox)) * dw) + 'px');
    st.style.setProperty('--pdy', ((PHONE_TO.y - parseFloat(st.dataset.oy)) * dh) + 'px');
    st.style.setProperty('--ldx', (-0.13 * dw) + 'px');
    st.style.setProperty('--ldy', (-0.06 * dh) + 'px');
    st.querySelector('.dev-p .dev-y').style.transformOrigin = px + 'px ' + py + 'px';
    st.querySelector('.dev-l .dev-y').style.transformOrigin = (x0 + dw * LAPTOP.x) + 'px ' + (y0 + dh * LAPTOP.y) + 'px';
  }
  stacks.forEach(function (st) {
    var img = st.querySelector('img');
    if (img.complete) place(st); else img.addEventListener('load', function () { place(st); });
  });
  window.addEventListener('resize', function () { stacks.forEach(place); });
})();

/* Defined terms: tap or click toggles the definition card (iOS doesn't focus buttons on tap); tap elsewhere or Esc closes */
(function(){
  if(!document.querySelector('.def')) return;
  function closeAll(except){ document.querySelectorAll('.def.open').forEach(function(d){ if(d!==except){ d.classList.remove('open'); d.querySelector('.def-term').setAttribute('aria-expanded','false'); } }); }
  document.querySelectorAll('.def-term').forEach(function(b){ b.setAttribute('aria-expanded','false'); });
  document.addEventListener('click',function(e){
    var b=e.target.closest('.def-term');
    if(!b){ closeAll(null); return; }
    var d=b.parentNode, open=!d.classList.contains('open');
    closeAll(d); d.classList.toggle('open',open); b.setAttribute('aria-expanded',String(open));
  });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') closeAll(null); });
})();
