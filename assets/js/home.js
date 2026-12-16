/* Homepage: the hero paper, prices, example graph, upcoming sessions, weeks to go and the sign-up form. */
(function (M) {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var TICK = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 17l8 9L27 6"/></svg>';

  // ---------- hero: the same question done solo, in a pair, or with a teacher ----------
  var MODES = {
    solo: ['Your own pace, in a room where everyone’s working.', 'An exam question about the area of a rectangle, worked through in blue pen by one student and marked 4 out of 4.'],
    pair: ['One paper, two pens. Talk it through and go for every mark.', 'The same question worked through by two students in blue and green pen. One spots that x cannot be minus 10, and they score 4 out of 4.'],
    teacher: ['An extra: a teacher marks it and shows you what you missed.', 'The same question with a sign error, marked 3 out of 4 in red by a teacher who explains how to fix it.']
  };
  var sheet = $('sheet');
  document.querySelectorAll('[data-mode-to]').forEach(function (b) {
    b.addEventListener('click', function () {
      var m = b.dataset.modeTo;
      document.querySelectorAll('[data-mode-to]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      sheet.dataset.mode = m; sheet.setAttribute('aria-label', MODES[m][1]);
      $('hero-cap').textContent = MODES[m][0];
    });
  });

  // ---------- prices ----------
  document.querySelectorAll('[data-price]').forEach(function (p) { var v = M.prices[p.dataset.price]; if (v) { p.textContent = v; p.hidden = false; } });

  // ---------- example graph ----------
  var ex = M.store.example(); ex.note = 'Example scores';
  M.graph($('pg-graph'), ex);

  // ---------- upcoming sessions ----------
  var picked = null;
  function when(o) { return M.longDate(o.date) + ', ' + M.timeRange(o.session) + ', ' + o.session.place; }
  if (M.live()) {
    var list = $('session-list'), month = -1;
    $('sessions').hidden = false;
    M.upcoming(8).forEach(function (o) {
      if (o.date.getMonth() !== month) { month = o.date.getMonth(); list.appendChild(el('li', 'month', M.MONTHS[month])); }
      var li = el('li', 'row' + (o.cancelled ? ' is-off' : '')), d = el('span', 'row-date'), main = el('span', 'row-main');
      d.appendChild(el('span', '', M.DAYS[o.date.getDay()].slice(0, 3))); d.appendChild(el('strong', '', o.date.getDate()));
      main.appendChild(el('strong', '', o.session.place));
      main.appendChild(el('span', '', o.cancelled ? 'Cancelled: ' + o.cancelled : o.session.title + ', ' + M.timeRange(o.session)));
      if (o.session.address && !o.cancelled) main.appendChild(el('span', '', o.session.address));
      li.appendChild(d); li.appendChild(main);
      if (!o.cancelled) {
        var a = el('a', 'btn small', o.session.book ? 'Book' : 'Join'); a.setAttribute('aria-label', a.textContent + ' ' + when(o));
        a.href = o.session.book || '#join';
        if (!o.session.book) a.addEventListener('click', function () { picked = when(o); $('picked').textContent = picked; $('picked').hidden = false; });
        li.appendChild(a);
      }
      list.appendChild(li);
    });
    document.querySelectorAll('[data-cta]').forEach(function (a) { a.textContent = 'See upcoming sessions'; });
    $('join-h').textContent = 'Join a session';
    $('join-p').textContent = 'Tell us a little about what you’re working towards and we’ll save you a seat.';
    $('join-when').hidden = $('join-where').hidden = true;
  }

  // ---------- weeks to go ----------
  function weeks(exam) {
    var x = M.nextExam(exam), big = $('weeks-h'), p = $('weeks-p'), ul = $('minis');
    document.querySelectorAll('[data-exam]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.exam === exam)); });
    ul.textContent = '';
    if (!x) { big.textContent = 'Start with one paper'; p.textContent = 'The earlier you begin, the more papers you’ll have behind you on the day.'; return; }
    var n = x.weeks, soon = n < 2;
    big.textContent = soon ? (x.days === 1 ? '1 day' : x.days + ' days') + ' until ' + exam + ' ' + x.name : n + ' weeks until ' + exam + ' ' + x.name;
    p.textContent = soon ? 'It’s on ' + M.longDate(x.date) + '. There’s still time for one more paper.' : 'It’s on ' + M.longDate(x.date) + '. One paper a week from now is ' + n + ' papers.';
    for (var i = 0; i < Math.max(1, Math.min(n, 52)); i++) { var li = el('li', i ? '' : 'now'); if (!i) li.innerHTML = TICK; ul.appendChild(li); }
  }
  document.querySelectorAll('[data-exam]').forEach(function (b) { b.addEventListener('click', function () { weeks(b.dataset.exam); }); });
  weeks('GCSE');

  // ---------- sign-up ----------
  var form = $('join'), out = $('join-after'), direct = !!M.signupUrl;
  $('join-email').hidden = !direct; $('join-send').textContent = direct ? 'Put my name down' : 'Write my email';
  $('join-how').textContent = direct ? '' : 'This opens your email app with everything filled in. Just press send.';
  document.querySelectorAll('[data-add-teacher]').forEach(function (a) { a.addEventListener('click', function () { form.elements.teacher.checked = true; }); });

  function vals(name) { return Array.prototype.filter.call(form.querySelectorAll('[name="' + name + '"]'), function (i) { return i.checked; }).map(function (i) { return i.value; }); }
  function message() {
    var f = form.elements, rows = [];
    function add(k, v) { if (v) rows.push(k + ': ' + v); }
    add('Session', picked); add('Student', f.student.value.trim()); add('Level', vals('level')[0]); add('Exam board', f.board.value);
    if (!M.live()) { add('Best times', vals('time').join(', ')); add('Best place', vals('place').join(', ')); }
    add('Working', f.pair.checked ? 'In a pair' : ''); add('Teacher time', f.teacher.checked ? 'Yes please' : '');
    return 'Hi MK Math,\n\nI’d like to ' + (M.live() ? 'join a session' : 'join the first session') + '.\n\n' + rows.join('\n') + '\n\nThanks';
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, err = $('join-err'), need = !f.student.value.trim() ? ['Add the student’s first name.', f.student] : direct && !/^\S+@\S+\.\S+$/.test(f.email.value.trim()) ? ['Add an email address so we can reply.', f.email] : null;
    err.hidden = !need;
    if (need) { err.textContent = need[0]; need[1].focus(); return; }
    var text = message();
    if (direct) {
      var b = $('join-send'); b.disabled = true; b.textContent = 'Sending…';
      fetch(M.signupUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ email: f.email.value.trim(), message: text }) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); form.reset(); b.textContent = 'You’re on the list'; M.celebrate({ title: 'You’re on the list', text: 'We’ll email you with the details.' }); })
        .catch(function () { b.disabled = false; b.textContent = 'Put my name down'; fallback(text, 'That didn’t send. Copy your message and email it to '); });
      return;
    }
    fallback(text, 'Email app not opening? Copy your message and send it to ');
    location.href = 'mailto:' + M.address() + '?subject=' + encodeURIComponent('MK Math: ' + f.student.value.trim()) + '&body=' + encodeURIComponent(text);
  });
  function fallback(text, lead) {
    out.hidden = false; $('join-lead').textContent = lead + M.address();
    $('join-copy').textContent = 'Copy message';
    $('join-copy').onclick = function () {
      var b = this, done = function () { b.textContent = 'Copied'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, manual); else manual();
      function manual() { var t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); try { if (document.execCommand('copy')) done(); } catch (x) { /* leave the button as it was */ } t.remove(); }
    };
  }
})(window.MKM);
