// Selena, Bootsy, and Ruby, the site dachshunds, plus Dakiti the English bulldog.
// - Work pages: a dachshund in a see-through bar along the bottom whose body stretches as you scroll (reading progress).
// - Anywhere: type "selena", "bootsy", "ruby", "dakiti", "doxie" (the three dachshunds), or "dogs" (everyone)
//   to send them running across the screen; "yeehaw" (or the Konami code) also rains stars. Once per session a random one also runs across on its own.
// - Doxie.svg() also draws the dachshunds for the 404 page.
(function () {
  // Selena is a cream (blonde) shorthair; Bootsy is a black and tan dapple, about 28% bigger.
  // Ruby, the best girl, was a classic smooth red, a little smaller than Bootsy.
  var DOGS = {
    selena: { name: 'Selena', scale: 1, coat: '#e8c38e', shade: '#d3a76c', ear: '#c4935a', points: null, dapple: null },
    bootsy: { name: 'Bootsy', scale: 1.28, coat: '#2b2523', shade: '#1d1817', ear: '#3a312e', points: '#b8743c', dapple: '#9a948d' },
    ruby: { name: 'Ruby', scale: 1.2, coat: '#b5582c', shade: '#984522', ear: '#863b1c', points: null, dapple: null },
    // Dakiti was a butterscotch English bulldog: white with beige patches, and about 50 lb to the dachshunds' 13,
    // so he's drawn much bigger.
    dakiti: { name: 'Dakiti', scale: 2.1, coat: '#f6f1e8', patch: '#d8a35e', ear: '#c18843' }
  };
  var NOSE = '#2a1f1b';

  // Birthdays (month-day). On their day a dog wears a party hat everywhere it appears.
  // Add ?birthday=selena (or any name) to a page's address to preview the hat.
  var BIRTHDAYS = { selena: '11-23', bootsy: '07-21', ruby: '12-01', dakiti: '11-29' };
  var forcedBday = (location.search.match(/[?&]birthday=(\w+)/) || [])[1];
  function isBirthday(key) {
    if (forcedBday) return forcedBday === key;
    var n = new Date(), md = ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2);
    return BIRTHDAYS[key] === md;
  }
  // A striped party hat with a pom-pom, its brim centered on (x, y), tipped by `tilt` degrees.
  function partyHat(x, y, tilt) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + tilt + ')">' +
      '<path d="M-5 0L0 -13L5 0Z" fill="#a98df0"/>' +
      '<path d="M-3.4 -4L-1.9 -8.2M1 -1.2L2.8 -5.8" stroke="#f6c6e0" stroke-width="1.6" stroke-linecap="round"/>' +
      '<rect x="-5.6" y="-1.2" width="11.2" height="2.4" rx="1.2" fill="#f6c6e0"/>' +
      '<circle cx="0" cy="-13.5" r="2.2" fill="#ffd34d"/></g>';
  }

  // ---------- Legs and walk cycle ----------
  // Each leg has a thigh hinged at the hip and a lower leg hinged at the knee (hock on the back legs), plus a paw.
  // A walk is a four-beat cycle: each leg runs the same motion, offset by a quarter of the cycle
  // (near hind, near front, far hind, far front). While a leg swings forward, its lower leg folds up and back.
  var LEG_PHASE = { nearHind: 0, nearFront: 0.25, farHind: 0.5, farFront: 0.75 };
  function legPose(L, t) {
    var a = 2 * Math.PI * t, swing = Math.sin(a), lift = Math.max(0, Math.cos(a));
    return { hip: L.base.hip - L.amp * swing, knee: L.base.knee + L.amp * 1.6 * lift };
  }
  // A leg is drawn as one bent stroke with round caps (hip → knee → paw → toe), so it reads as a soft
  // bean shape with a little forward-pointing paw. L: hip (x, y), thigh and lower lengths, stroke width,
  // colors, base pose, swing amplitude, and either phase (a fixed point in the cycle) or dur (animate, seconds).
  function legPath(L, t) {
    var pose = t == null ? L.base : legPose(L, t);
    var a1 = pose.hip * Math.PI / 180, a2 = (pose.hip + pose.knee) * Math.PI / 180;
    var kx = L.x - Math.sin(a1) * L.ul, ky = L.y + Math.cos(a1) * L.ul;
    var fx = kx - Math.sin(a2) * L.ll, fy = ky + Math.cos(a2) * L.ll;
    var r = function (n) { return n.toFixed(1); };
    return { leg: 'M' + r(L.x) + ' ' + r(L.y) + 'L' + r(kx) + ' ' + r(ky) + 'L' + r(fx) + ' ' + r(fy) + 'L' + r(fx + L.toe) + ' ' + r(fy),
      sock: 'M' + r((kx + fx) / 2) + ' ' + r((ky + fy) / 2) + 'L' + r(fx) + ' ' + r(fy) + 'L' + r(fx + L.toe) + ' ' + r(fy) };
  }
  // values/keyTimes for a 13-step loop of anything that depends on the walk cycle.
  function cycle(f) {
    var v = [], k = [];
    for (var i = 0; i <= 12; i++) { v.push(f(i / 12)); k.push((i / 12).toFixed(3)); }
    return 'values="' + v.join(';') + '" keyTimes="' + k.join(';') + '"';
  }
  function jointLeg(L) {
    var t = L.dur ? L.offset : L.phase == null ? null : (L.phase + L.offset) % 1;
    var shape = legPath(L, t);
    function stroke(which, color) {
      var anim = L.dur ? '<animate attributeName="d" dur="' + L.dur + 's" repeatCount="indefinite" ' +
        cycle(function (c) { return legPath(L, (c + L.offset) % 1)[which]; }) + '/>' : '';
      return '<path d="' + shape[which] + '" fill="none" stroke="' + color + '" stroke-width="' + L.w + '" stroke-linecap="round" stroke-linejoin="round">' + anim + '</path>';
    }
    return stroke('leg', L.c) + (L.sock ? stroke('sock', L.sock) : '');
  }
  // Ears flop and tails wag on the walk cycle: a rotation around (cx, cy), `per` swings per stride.
  function swing(content, cx, cy, amp, per, shift, o) {
    var ang = function (t) { return (amp * Math.sin(2 * Math.PI * (t * per + shift))).toFixed(1); };
    if (o.dur) return '<g>' + content + '<animateTransform attributeName="transform" type="rotate" dur="' + o.dur + 's" repeatCount="indefinite" ' +
      cycle(function (t) { return ang(t) + ' ' + cx + ' ' + cy; }) + '/></g>';
    if (o.phase == null) return content;
    return '<g transform="rotate(' + ang(o.phase) + ' ' + cx + ' ' + cy + ')">' + content + '</g>';
  }

  // Side view facing right. len = body length; the drawing is len + 44 wide and 46 tall at scale 1.
  // opts.phase (0–1) poses the legs at that point in the walk; opts.dur (seconds) animates a continuous walk;
  // opts.sit sits the dog down (back legs folded, rear lowered) with a wagging tail.
  function svg(key, len, opts) {
    var d = DOGS[key], s = d.scale, o = opts || {};
    len = Math.max(len, 26);
    var bx = 10, fx = bx + len, hx = fx + 8;
    var W = len + 44, H = 46;
    var p = [];
    // Tail, then legs (back pair first, drawn darker), body, chest, head.
    var sit = !!o.sit;
    var wag = sit ? (reduce ? {} : { dur: 0.42 }) : o, still = sit ? {} : o;
    p.push(swing('<path d="M' + (bx + 4) + ' 22Q' + (bx - 6) + ' 20 ' + (bx - 8) + ' 10" fill="none" stroke="' + d.coat + '" stroke-width="3.2" stroke-linecap="round"/>', bx + 4, 22, sit ? 22 : 14, 1, 0, wag));
    function leg(x, which, far) {
      var hind = /Hind/.test(which);
      return jointLeg({ x: x, y: 30, ul: 6.6, ll: 6.4, w: 4.4, toe: 1.8,
        c: far ? d.shade : d.coat, sock: d.points,
        base: hind ? (sit ? { hip: -72, knee: 150 } : { hip: -18, knee: 34 }) : { hip: 6, knee: -16 }, amp: 22,
        offset: LEG_PHASE[which], phase: still.phase, dur: still.dur });
    }
    p.push(leg(bx + 11, 'farHind', true), leg(fx - 11, 'farFront', true));
    p.push('<rect x="' + bx + '" y="16" width="' + len + '" height="17" rx="8.5" fill="' + d.coat + '"/>');
    if (d.dapple) {
      [[0.18, 20, 2.6, 1.8], [0.42, 26, 3.6, 2.1], [0.55, 19, 1.8, 1.4], [0.78, 23, 3, 2]].forEach(function (sp) {
        var cx = bx + 8 + (len - 16) * sp[0];
        p.push('<ellipse cx="' + cx.toFixed(1) + '" cy="' + sp[1] + '" rx="' + sp[2] + '" ry="' + sp[3] + '" fill="' + d.dapple + '" opacity="0.7"/>');
      });
    }
    p.push('<ellipse cx="' + (fx - 4) + '" cy="28" rx="7" ry="5.5" fill="' + d.coat + '"/>');
    p.push(leg(bx + 6, 'nearHind', false), leg(fx - 6, 'nearFront', false));
    p.push('<path d="M' + (fx - 8) + ' 20Q' + (fx - 2) + ' 8 ' + (hx - 2) + ' 8L' + (hx + 4) + ' 16Q' + (fx + 2) + ' 22 ' + (fx - 2) + ' 28Z" fill="' + d.coat + '"/>');
    if (d.points) p.push('<ellipse cx="' + (fx + 0.5) + '" cy="26.5" rx="4.2" ry="3.8" fill="' + d.points + '"/>');
    p.push('<ellipse cx="' + hx + '" cy="13" rx="9" ry="8" fill="' + d.coat + '"/>');
    p.push('<path d="M' + (hx + 3) + ' 8.5L' + (hx + 21) + ' 12.5Q' + (hx + 24) + ' 15 ' + (hx + 21) + ' 17.5L' + (hx + 3) + ' 19.5Z" fill="' + (d.points || d.coat) + '"/>');
    p.push('<circle cx="' + (hx + 21.5) + '" cy="14" r="2" fill="' + NOSE + '"/>');
    if (d.points) p.push('<circle cx="' + (hx + 4) + '" cy="8.6" r="1.4" fill="' + d.points + '"/>');
    p.push('<circle cx="' + (hx + 4.5) + '" cy="11.5" r="1.4" fill="' + NOSE + '"/>');
    p.push('<circle cx="' + (hx + 4.9) + '" cy="11.1" r="0.45" fill="#fff"/>');
    var ear = '<path d="M' + (hx - 5) + ' 7Q' + (hx - 11) + ' 17 ' + (hx - 4) + ' 25Q' + (hx + 1) + ' 22 ' + (hx + 1) + ' 9Z" fill="' + d.ear + '"/>';
    if (d.dapple) ear += '<ellipse cx="' + (hx - 4) + '" cy="17" rx="1.6" ry="2.6" fill="' + d.dapple + '" opacity="0.7"/>';
    p.push(swing(ear, hx - 2, 8, 12, 2, 0.15, still));
    if (isBirthday(key)) p.push(partyHat(hx + 2, 6, 14));
    var body = p.join('');
    // Sitting: tip the whole dog back around its front paws so the rear rests on the ground.
    if (sit) body = '<g transform="rotate(' + (-Math.atan(9 / (len + 6)) * 180 / Math.PI).toFixed(2) + ' ' + (fx - 6) + ' 44)">' + body + '</g>';
    var flip = o.flip ? ' transform="translate(' + W + ' 0) scale(-1 1)"' : '';
    return '<svg class="dx-dog dx-' + key + (o.cls ? ' ' + o.cls : '') + '" width="' + (W * s * (o.size || 1)).toFixed(1) + '" height="' + (H * s * (o.size || 1)).toFixed(1) +
      '" viewBox="-10 0 ' + (W + 10) + ' ' + H + '" overflow="visible" aria-hidden="true" focusable="false"><g' + flip + '>' + body + '</g></svg>';
  }

  // Dakiti: a low, wide bulldog facing right, about 80 wide and 46 tall at scale 1.
  // Pear-shaped body (broad chest, narrower hips), short thick legs, stumpy tail, big low head with jowls and an underbite.
  function bulldog(opts) {
    var d = DOGS.dakiti, o = opts || {}, k = d.scale * (o.size || 1), p = [];
    function leg(x, which, far) {
      var hind = /Hind/.test(which), c = far ? '#e3d9cb' : d.coat;
      return jointLeg({ x: x, y: 30, ul: 6.4, ll: 6.4, w: 7, toe: 2.4, c: c,
        base: hind ? { hip: -12, knee: 22 } : { hip: 4, knee: -10 }, amp: 16,
        offset: LEG_PHASE[which], phase: o.phase, dur: o.dur });
    }
    p.push(leg(16, 'farHind', true), leg(50, 'farFront', true));
    p.push('<path d="M8 21Q8 14 17 14L44 12Q60 11 60 26Q60 38 48 38L20 33Q8 33 8 26Z" fill="' + d.coat + '"/>');
    p.push('<path d="M13 15.5L30 13.6Q33 22 25 26Q14 28 11 22Z" fill="' + d.patch + '"/>');
    // Stumpy tail: a short flap that hangs down over his rear.
    p.push(swing('<path d="M10.5 14.8Q5.2 15 5 19.6Q5 24.2 8.8 24.8Q10.8 24.6 11.2 21.4Q11.6 17.4 10.5 14.8Z" fill="' + d.patch + '"/>', 10.5, 15, 12, 2, 0, o));
    p.push('<ellipse cx="41" cy="17" rx="6" ry="3.6" fill="' + d.patch + '" opacity="0.85"/>');
    p.push(leg(12, 'nearHind', false), leg(54, 'nearFront', false));
    // Head in side profile, modeled on a bulldog photo: big round skull, a flat pushed-in face with the
    // nose at the very front, heavy jowls hanging down and back, and a lower jaw that juts out past them.
    var head = 'M47 22C47 10 55 5 63 5C70 5 74.5 8 76.5 13.5L78.3 18C80.5 22.5 80.5 28 78 31.5C75.5 35.5 70 37.5 63 37.5C54 37.5 47 32 47 22Z';
    p.push('<clipPath id="dx-dakiti-head"><path d="' + head + '"/></clipPath>');
    p.push('<path d="' + head + '" fill="' + d.patch + '"/>');
    // White muzzle, chin, and a thin blaze up the forehead.
    p.push('<g clip-path="url(#dx-dakiti-head)">' +
      '<path d="M71 14.5C74 13.5 76.5 14.5 77.5 17.5L81 30L64 39C63 30 66 20 71 14.5Z" fill="' + d.coat + '"/>' +
      '<path d="M66.5 5L70 5.5L74 15L71.5 15.5Z" fill="' + d.coat + '"/>' +
      '</g>');
    // Rose ear folded back on the side of the skull.
    p.push(swing('<path d="M56.5 9C60.5 6.5 64.5 8.5 63.6 13C62.8 16.6 59.2 17.6 56.8 15.4C58 13.2 58 11 56.5 9Z" fill="' + d.ear + '"/>', 57, 10, 9, 2, 0.15, o));
    p.push('<path d="M58.5 10.2C60.6 9.8 61.8 11.2 61 13.4" fill="none" stroke="#a87335" stroke-width="0.8" stroke-linecap="round"/>');
    // Eye close to the face, with a soft fold above it.
    p.push('<circle cx="70.6" cy="13.6" r="1.8" fill="' + NOSE + '"/><circle cx="71.1" cy="13.1" r="0.55" fill="#fff"/>');
    p.push('<path d="M68.4 11.2Q70.8 9.8 73 11.1" fill="none" stroke="#b9854a" stroke-width="0.8" stroke-linecap="round"/>');
    // Nose at the front of the face, then the jowl's lip line sweeping down and back.
    p.push('<path d="M75.6 15.2Q79 14.6 79.4 17.4Q79.6 19.6 77.4 19.8Q75.3 19.8 75 17.8Q74.8 16 75.6 15.2Z" fill="' + NOSE + '"/>');
    p.push('<path d="M78 20.5C80.2 23.5 80 28.5 75.5 30.6C72.6 31.8 70.2 30.2 70.6 27.6" fill="none" stroke="#d8c9b3" stroke-width="1" stroke-linecap="round"/>');
    // Underbite: the chin pokes out below the jowls.
    p.push('<path d="M74 31.2C77 30.8 80.2 31.4 80.2 33.6C79.8 35.8 75.5 36.4 72 35.4Z" fill="#ece3d6"/>');
    if (isBirthday('dakiti')) p.push(partyHat(64, 6.5, 10));
    return '<svg class="dx-dog dx-dakiti' + (o.cls ? ' ' + o.cls : '') + '" width="' + (83 * k).toFixed(1) + '" height="' + (46 * k).toFixed(1) +
      '" viewBox="0 0 83 46" overflow="visible" aria-hidden="true" focusable="false">' + p.join('') + '</svg>';
  }
  function draw(key, len, opts) { return key === 'dakiti' ? bulldog(opts) : svg(key, len, opts); }
  window.Doxie = { svg: svg };  // run() is added below

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var css = document.createElement('style');
  css.textContent =
    '.dx-run{position:fixed; left:0; bottom:10px; z-index:2000; pointer-events:none; display:flex; flex-direction:column; align-items:center;}' +
    '.dx-run .dx-say{font:700 13px Manrope, sans-serif; color:#3d3a52; background:#fff; padding:4px 10px; border-radius:999px; box-shadow:0 2px 8px rgba(61,58,82,.18); margin-bottom:4px; white-space:nowrap;}' +
    // A small up-and-down bob in time with the steps (two per walk cycle).
    '.dx-running .dx-dog{animation:dx-bob .27s ease-in-out infinite alternate;}' +
    '@keyframes dx-bob{from{transform:translateY(0)}to{transform:translateY(-1.5px)}}' +
    // Dakiti scurries: quicker little steps and a side-to-side waddle.
    '.dx-running .dx-dakiti{animation:dx-waddle .32s ease-in-out infinite alternate; transform-origin:50% 100%;}' +
    '@keyframes dx-waddle{from{transform:rotate(-3deg) translateY(0)}to{transform:rotate(3deg) translateY(-2px)}}' +
    '.dx-progress{position:fixed; left:0; right:0; bottom:0; z-index:40; height:46px; pointer-events:none; overflow:visible;' +
      ' background:rgba(238,240,247,0.72); -webkit-backdrop-filter:blur(8px); backdrop-filter:blur(8px); box-shadow:0 -4px 14px rgba(61,58,82,0.06);}' +
    '.dx-progress .dx-dog{position:absolute; left:12px; bottom:4px;}' +
    'body.dx-has-bar{padding-bottom:46px;}' +
    '.dx-has-bar .dx-run{bottom:56px;}' +
    '@media (prefers-reduced-motion:reduce){.dx-running .dx-dog{animation:none;}}';
  document.head.appendChild(css);

  // ---------- Reading progress on work pages ----------
  if (document.querySelector('.cs-body')) {
    var doxies = ['selena', 'bootsy', 'ruby'];
    var key = doxies.filter(isBirthday)[0] || doxies[Math.floor(Math.random() * 3)];
    var size = window.innerWidth < 700 ? 0.6 : 0.72;
    var bar = document.createElement('div');
    bar.className = 'dx-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    document.body.classList.add('dx-has-bar');
    var queued = false;
    var paint = function () {
      queued = false;
      var max = document.documentElement.scrollHeight - innerHeight;
      var t = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      var k = DOGS[key].scale * size;
      // At the top the dog is its normal length; at the bottom its nose reaches the right edge.
      var full = (bar.clientWidth - 24) / k - 54;
      // The legs swing with the distance scrolled, so the dog walks while you scroll and stands when you stop.
      // One full stride per 140px scrolled.
      var phase = reduce ? null : (scrollY / 140) % 1;
      // At the very end of the page the dog sits down and wags. Skip redrawing while it stays seated,
      // so the wag keeps going.
      var sit = max > 0 && max - scrollY < 4;
      if (sit && bar.getAttribute('data-sit')) return;
      bar.setAttribute('data-sit', sit ? '1' : '');
      bar.innerHTML = svg(key, 70 + (full - 70) * t, { size: size, phase: phase, sit: sit });
    };
    var queue = function () { if (!queued) { queued = true; requestAnimationFrame(paint); } };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    paint();
  }

  // ---------- Secret words ----------
  // say: optional message for the lead dog in place of the usual name bubbles (the rest run quietly),
  // or a list with one message per dog (blank entries run quietly).
  // Only one of each dog on screen at a time: a dog that's already running sits out a repeat trigger.
  var onScreen = {};
  function run(keys, say) {
    keys.forEach(function (k, i) {
      if (onScreen[k]) return;
      onScreen[k] = true;
      var done = function () { el.remove(); delete onScreen[k]; };
      var d = DOGS[k];
      var el = document.createElement('div');
      el.className = 'dx-run' + (reduce ? '' : ' dx-running');
      var line = say ? (Array.isArray(say) ? say[i] || '' : i ? '' : say) : isBirthday(k) ? 'It’s ' + d.name + '’s birthday! 🎉' : keys.length > 1 ? d.name + '!' : k === 'ruby' ? 'Ruby, the best girl ♥' : 'Hi, I’m ' + d.name + '!';
      el.innerHTML = (line ? '<span class="dx-say">' + line + '</span>' : '') + draw(k, 88, { size: 1, dur: reduce ? 0 : (k === 'dakiti' ? 0.62 : 0.54) });
      document.body.appendChild(el);
      var w = el.offsetWidth;
      if (reduce) {
        el.style.left = (24 + i * (w + 16)) + 'px';
        el.animate([{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 2600 }).onfinish = done;
        return;
      }
      // Speeds, fastest to slowest: Bootsy, Ruby, Selena, then Dakiti lumbering along at the back.
      var anim = el.animate([{ transform: 'translateX(' + (-w - 20) + 'px)' }, { transform: 'translateX(' + (innerWidth + 20) + 'px)' }],
        { duration: { bootsy: 3900, ruby: 4300, selena: 4700, dakiti: 5400 }[k], delay: i * 350, easing: 'linear', fill: 'backwards' });
      anim.onfinish = done;
    });
  }
  window.Doxie.run = run;
  window.Doxie.stars = function () { starShower(); };
  var typed = '';
  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (e.metaKey || e.ctrlKey || e.altKey || (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))) return;
    if (e.key.length !== 1) return;
    typed = (typed + e.key.toLowerCase()).slice(-12);
    if (/selena$/.test(typed)) { typed = ''; run(['selena']); }
    else if (/bootsy$/.test(typed)) { typed = ''; run(['bootsy']); }
    else if (/ruby$/.test(typed)) { typed = ''; run(['ruby']); }
    else if (/dakiti$/.test(typed)) { typed = ''; run(['dakiti']); }
    else if (/doxie$/.test(typed)) { typed = ''; run(['selena', 'bootsy', 'ruby']); }
    else if (/dogs$/.test(typed)) { typed = ''; run(['selena', 'bootsy', 'ruby', 'dakiti']); }
    else if (/yeehaw$/.test(typed)) { typed = ''; starShower(); run(['selena', 'bootsy', 'ruby', 'dakiti'], 'Yeehaw! ★'); }
  });

  // ---------- Surprise visit ----------
  // Once per browsing session, one of the four dogs, picked at random, runs across the screen on its own,
  // somewhere between 20 seconds and 1.5 minutes after a page loads. If they leave the page first, the next
  // page tries again. Skipped for people who prefer reduced motion, and held until the tab is visible.
  var VISITED = 'dx-visited';
  var visited = false;
  try { visited = sessionStorage.getItem(VISITED) === '1'; } catch (e) {}
  if (!reduce && !visited) {
    setTimeout(function visit() {
      if (document.hidden) { document.addEventListener('visibilitychange', visit, { once: true }); return; }
      var all = ['selena', 'bootsy', 'ruby', 'dakiti'];
      // On a dog's birthday, the birthday dog makes the visit.
      run([all.filter(isBirthday)[0] || all[Math.floor(Math.random() * all.length)]]);
      try { sessionStorage.setItem(VISITED, '1'); } catch (e) {}
    }, 20000 + Math.random() * 70000);
  }

  // ---------- Konami code ----------
  // ↑ ↑ ↓ ↓ ← → ← → B A rains stars down the screen and sends the whole pack running.
  var KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
  var kpos = 0;
  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    var k = e.key.toLowerCase();
    kpos = k === KONAMI[kpos] ? kpos + 1 : (k === KONAMI[0] ? 1 : 0);
    if (kpos === KONAMI.length) { kpos = 0; starShower(); run(['selena', 'bootsy', 'ruby', 'dakiti'], 'Cheat code unlocked! ★'); }
  });
  function starPath(r) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      pts.push((r + rr * Math.cos(a)).toFixed(1) + ',' + (r + rr * Math.sin(a)).toFixed(1));
    }
    return pts.join(' ');
  }
  function starShower() {
    var colors = ['#ffd34d', '#f5b25c', '#a98df0', '#c9bbf5', '#f39acb', '#aedcf9', '#ffffff'];
    var n = reduce ? 24 : 90;
    for (var i = 0; i < n; i++) {
      var r = 5 + Math.random() * 9, el = document.createElement('div');
      el.setAttribute('aria-hidden', 'true');
      el.style.cssText = 'position:fixed; top:0; left:' + (Math.random() * 100) + 'vw; z-index:2001; pointer-events:none; filter:drop-shadow(0 1px 1px rgba(61,58,82,.25));';
      el.innerHTML = '<svg width="' + 2 * r + '" height="' + 2 * r + '"><polygon points="' + starPath(r) + '" fill="' + colors[i % colors.length] + '"/></svg>';
      document.body.appendChild(el);
      var anim = reduce
        ? el.animate([{ opacity: 0, transform: 'translateY(' + (Math.random() * 90) + 'vh)' }, { opacity: 1, offset: 0.3 }, { opacity: 0, transform: 'translateY(' + (Math.random() * 90) + 'vh)' }], { duration: 1800 })
        : el.animate([{ transform: 'translate(0, -40px) rotate(0)' },
            { transform: 'translate(' + (Math.random() * 120 - 60) + 'px, 105vh) rotate(' + (Math.random() * 720 - 360) + 'deg)' }],
            { duration: 2200 + Math.random() * 1800, delay: Math.random() * 900, easing: 'cubic-bezier(.3,.1,.6,1)', fill: 'backwards' });
      anim.onfinish = (function (x) { return function () { x.remove(); }; })(el);
    }
  }
})();
