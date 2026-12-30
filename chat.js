// "Ask about my work" chat panel. Answers come from a small Cloudflare Worker
// that only knows the public pages of this site.
// Usage: <script src="/chat.js" data-endpoint="https://…/chat" defer></script>
(function () {
  var script = document.currentScript;
  var ENDPOINT = script && script.getAttribute('data-endpoint');
  if (!ENDPOINT) return;

  var STARTERS = [
    'What has Allison built with AI?',
    'How has she led content design teams?',
    'What results did the Visa Commercial Solutions Hub have?'
  ];
  var history = []; // {role, content}
  var busy = false;
  // A random ID for this page visit only, so one conversation's questions can be read together.
  // It isn't saved in the browser and can't identify anyone.
  var SID = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Math.random()).slice(2);
  var turns = 0;

  // Usage events for Google Analytics (through Google Tag Manager). Question text is never sent.
  function track(action, extra) {
    try {
      window.dataLayer = window.dataLayer || [];
      var e = { event: 'ask_ai', ask_ai_action: action, ask_ai_page: location.pathname };
      for (var k in extra) e[k] = extra[k];
      window.dataLayer.push(e);
    } catch (err) {}
  }

  var root = document.createElement('div');
  root.className = 'askme';
  root.innerHTML =
    '<button class="askme-fab" type="button" aria-label="Ask AI about my work" aria-expanded="false" aria-controls="askme-panel">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4.5Q11 12 18.5 13Q11 14 10 21.5Q9 14 1.5 13Q9 12 10 4.5Z"/><path d="M18.5 1.5Q19 4.5 22 5Q19 5.5 18.5 8.5Q18 5.5 15 5Q18 4.5 18.5 1.5Z"/><path d="M19.5 16.5Q19.8 18.2 21.5 18.5Q19.8 18.8 19.5 20.5Q19.2 18.8 17.5 18.5Q19.2 18.2 19.5 16.5Z"/></svg>' +
      '<span>Ask AI</span></button>' +
    '<div class="askme-panel" id="askme-panel" role="dialog" aria-modal="false" aria-labelledby="askme-title" hidden>' +
      '<header class="askme-head">' +
        '<div><h2 id="askme-title">Ask about my work</h2>' +
        '<p>Answers come from this portfolio only, with links to the source.</p></div>' +
        '<button class="askme-close" type="button" aria-label="Close chat">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '</header>' +
      '<div class="askme-log" role="log" aria-label="Conversation"></div>' +
      '<div class="askme-starters"></div>' +
      '<form class="askme-form">' +
        '<label class="askme-sr" for="askme-input">Your question</label>' +
        '<textarea id="askme-input" rows="1" maxlength="600" placeholder="Ask a question…"></textarea>' +
        '<button type="submit" class="askme-send" aria-label="Send question">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button>' +
      '</form>' +
      '<p class="askme-note">AI answers can sometimes be wrong. Check the sources.</p>' +
      '<div class="askme-sr" aria-live="polite"></div>' +
    '</div>';
  document.body.appendChild(root);

  var fab = root.querySelector('.askme-fab');
  var panel = root.querySelector('.askme-panel');
  var log = root.querySelector('.askme-log');
  var starters = root.querySelector('.askme-starters');
  var form = root.querySelector('.askme-form');
  var input = root.querySelector('textarea');
  var live = root.querySelector('[aria-live]');

  var hello = document.createElement('div');
  hello.className = 'askme-msg askme-assistant';
  hello.innerHTML = '<p>Hi! I can answer questions about Allison’s projects, leadership and experience, using what’s on this site. Try one of these, or ask your own.</p>';
  log.appendChild(hello);

  STARTERS.forEach(function (q) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = q;
    b.addEventListener('click', function () { ask(q, true); });
    starters.appendChild(b);
  });

  function open() {
    panel.hidden = false;
    fab.setAttribute('aria-expanded', 'true');
    root.classList.add('is-open');
    input.focus();
    track('open');
  }
  function close() {
    panel.hidden = true;
    fab.setAttribute('aria-expanded', 'false');
    root.classList.remove('is-open');
    fab.focus();
    track('close', { ask_ai_questions: turns });
  }
  fab.addEventListener('click', function () { panel.hidden ? open() : close(); });
  root.querySelector('.askme-close').addEventListener('click', close);
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  input.addEventListener('input', grow);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); }
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = input.value.trim();
    if (q) ask(q);
  });
  function grow() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 120) + 'px'; }

  // Safe, tiny Markdown: escape everything, then allow **bold**, bullets and links to this site.
  function esc(s) { return s.replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function inline(s) {
    s = esc(s);
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\[([^\]]+)\]\((https:\/\/(?:www\.)?biesboerdesigns\.com\/[^\s)]*|\/[^\s)]*)\)/g, function (_, t, u) {
      var href = u.replace(/^https:\/\/(?:www\.)?biesboerdesigns\.com/, '');
      return '<a href="' + (href || '/') + '">' + t + '</a>';
    });
    return s;
  }
  function render(md) {
    var html = '', list = false;
    md.split('\n').forEach(function (line) {
      var m = line.match(/^\s*[-•*]\s+(.*)$/);
      if (m) { if (!list) { html += '<ul>'; list = true; } html += '<li>' + inline(m[1]) + '</li>'; return; }
      if (list) { html += '</ul>'; list = false; }
      if (line.trim()) html += '<p>' + inline(line) + '</p>';
    });
    if (list) html += '</ul>';
    return html;
  }

  function bubble(role, text) {
    var d = document.createElement('div');
    d.className = 'askme-msg askme-' + role;
    if (role === 'user') d.textContent = text; else d.innerHTML = render(text);
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }

  log.addEventListener('click', function (e) {
    var l = e.target.closest('a');
    if (l) track('source_link', { ask_ai_link: l.getAttribute('href') });
  });

  function ask(q, starter) {
    if (busy) return;
    busy = true;
    turns++;
    track('question', { ask_ai_turn: turns, ask_ai_suggested: starter ? 'yes' : 'no' });
    starters.hidden = true;
    input.value = ''; grow();
    bubble('user', q);
    history.push({ role: 'user', content: q });
    var a = bubble('assistant', '');
    a.classList.add('is-thinking');
    a.innerHTML = '<span class="askme-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="askme-sr">Thinking…</span>';
    var text = '';
    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: history.slice(-8), page: location.pathname, sid: SID, starter: !!starter })
    }).then(function (res) {
      if (!res.ok || !res.body) return res.text().then(function (t) { throw new Error(t || 'Request failed'); });
      var reader = res.body.getReader(), dec = new TextDecoder();
      function pump() {
        return reader.read().then(function (r) {
          if (r.done) return;
          text += dec.decode(r.value, { stream: true });
          a.classList.remove('is-thinking');
          a.innerHTML = render(text);
          log.scrollTop = log.scrollHeight;
          return pump();
        });
      }
      return pump();
    }).catch(function (err) {
      track('error');
      text = (err && err.message && err.message.length < 200) ? err.message : 'Sorry, the chat isn’t available right now. Please try the contact page.';
      a.classList.remove('is-thinking');
      a.innerHTML = render(text);
    }).then(function () {
      history.push({ role: 'assistant', content: text.slice(0, 4000) || '…' });
      live.textContent = text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*\*/g, '');
      busy = false;
      input.focus();
    });
  }
})();
