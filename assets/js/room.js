/* MK Math: the host's page. It keeps the students, writes each one's next paper, prints the whole evening in one go and takes
   the marks back in. Everything is kept on the host's own device: nothing here is sent anywhere. Use one device, and back it up.

   What arrives as a link:   #a= a booking, from the email a booking sends        #m= a paper's marks, from the code on a student's phone */
(function (M) {
  'use strict';
  var B = window.BANK, U = window.TUTOR, S = window.SHEET, KEY = 'mkmath.room.v1', main = document.getElementById('main'), pack = document.getElementById('pack');
  var el = S.el, btn = S.btn, safe = S.safe, SPARE = [['f', 4], ['h', 5], ['h', 7]], evening = null;
  function clean(x) { return x && Array.isArray(x.students) && x.students.every(function (s) { return s && /^[0-9a-f]{8}$/.test(s.id) && typeof s.name === 'string' && (s.tier === 'f' || s.tier === 'h') && Array.isArray(s.papers) && Array.isArray(s.dates); }) ? x : null; }
  function load() { try { return clean(JSON.parse(localStorage.getItem(KEY))) || { students: [] }; } catch (x) { return { students: [] }; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(R)); } catch (x) { alert('This device can’t save. Turn off private browsing, or use another one.'); } }
  var R = load();
  function screen() { main.textContent = ''; window.scrollTo(0, 0); var b = el('div', 'yp'); main.appendChild(b); return b; }
  function find(id) { return R.students.filter(function (s) { return s.id === id; })[0]; }
  function low(s) { return s.trim().toLowerCase(); }
  function long(k) { return M.longDate(M.parseDate(k)); }
  function level(s) { return S.tier(s.tier) + (s.papers.some(function (p) { return p.marked; }) ? ', about grade ' + Math.round(U.overall(U.read(s), s.tier).grade) : s.grade ? ', grade ' + s.grade : ''); }
  function paperFor(s, k) { return s.papers.filter(function (p) { return p.date === k; })[0]; }
  function fresh(o) { return { id: S.id(), name: o.name || '', tier: o.tier, grade: o.grade || 0, dates: o.dates || [], papers: o.papers || [] }; }

  // The evening before today's, so late marks still have a place to go, and the next three.
  function evenings() {
    var today = M.dateKey(new Date()), all = M.upcoming(9, new Date(Date.now() - 21 * 864e5)).filter(function (o) { return !o.cancelled; }).map(function (o) { return { key: M.dateKey(o.date), s: o.session }; });
    var past = all.filter(function (o) { return o.key < today; }).slice(-1), next = all.filter(function (o) { return o.key >= today; }).slice(0, 3);
    return { list: past.concat(next), now: next[0] || past[0] };
  }

  // ---------- the evening ----------
  function home(note) {
    var E = evenings(), box = screen(); if (!evening || !E.list.some(function (o) { return o.key === evening.key; })) evening = E.now;
    if (note) { var n = el('p', 'r-note', note); n.setAttribute('role', 'status'); box.appendChild(n); }
    if (!evening) { box.appendChild(el('h1', '', 'No sessions set')); box.appendChild(el('p', 'lead', 'Add dates in assets/js/config.js.')); return; }
    var k = evening.key, here = R.students.filter(function (s) { return s.name && s.dates.indexOf(k) >= 0; }).sort(function (a, b) { return a.name.localeCompare(b.name); }), spare = R.students.filter(function (s) { return !s.name && s.dates.indexOf(k) >= 0; });
    var c = el('div', 'chips'); E.list.forEach(function (o) { var b = el('button', 'chip', M.shortDate(M.parseDate(o.key))); b.type = 'button'; b.setAttribute('aria-pressed', String(o.key === k)); b.addEventListener('click', function () { evening = o; home(); }); c.appendChild(b); }); box.appendChild(c);
    box.appendChild(el('h1', '', long(k))); box.appendChild(el('p', 'lead', evening.s.place + ', ' + M.timeRange(evening.s)));
    var ul = el('ul', 'r-list');
    here.forEach(function (s) { var p = paperFor(s, k), li = el('li'), b = el('button', '', '<strong>' + safe(s.name) + '</strong><span>' + level(s) + '</span><em' + (p && p.marked ? ' class="in"' : '') + '>' + (p ? p.marked ? S.score(p) + ' / ' + p.total : 'Printed' : 'To print') + '</em>'); b.type = 'button'; b.addEventListener('click', function () { student(s); }); li.appendChild(b); ul.appendChild(li); });
    box.appendChild(here.length ? ul : el('p', 'note', 'Nobody booked yet. Open the link in a booking email and the student appears here.'));
    var go = el('div', 'go'); go.appendChild(btn(here.length ? 'Print the evening' : 'Print 3 spare papers', function () { print(k); }, 'wide'));
    go.appendChild(btn('Add a student', function () { add(); }, 'quiet wide')); box.appendChild(go);
    box.appendChild(el('p', 'note', 'A4, one side: your host sheet, each student’s own paper, 3 spares, then the mark schemes.'));
    if (spare.length) { box.appendChild(el('h2', '', 'Spare papers')); var su = el('ul', 'r-list'); spare.forEach(function (s) { var li = el('li'), b = el('button', '', '<strong>' + S.tier(s.tier) + ', grade ' + s.grade + '</strong><span>For someone who just turns up</span><em>Give</em>'); b.type = 'button'; b.addEventListener('click', function () { who(s); }); li.appendChild(b); su.appendChild(li); }); box.appendChild(su); }
    box.appendChild(el('h2', '', 'Everything else')); var ev = el('div', 'btns r-more');
    ev.appendChild(btn('All students (' + R.students.filter(function (s) { return s.name; }).length + ')', all, 'quiet small')); ev.appendChild(btn('Print a poster', poster, 'quiet small')); ev.appendChild(btn('Back up', backup, 'quiet small')); ev.appendChild(btn('Restore', restore, 'quiet small')); box.appendChild(ev);
    box.appendChild(el('p', 'note', 'Students are kept on this device only. Back up after each evening.'));
  }
  function all() {
    var box = screen(), ul = el('ul', 'r-list'), list = R.students.filter(function (s) { return s.name; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
    box.appendChild(el('h1', '', 'All students')); list.forEach(function (s) { var n = s.papers.filter(function (p) { return p.marked; }).length, li = el('li'), b = el('button', '', '<strong>' + safe(s.name) + '</strong><span>' + level(s) + '</span><em>' + n + (n === 1 ? ' paper' : ' papers') + '</em>'); b.type = 'button'; b.addEventListener('click', function () { student(s); }); li.appendChild(b); ul.appendChild(li); });
    box.appendChild(list.length ? ul : el('p', 'lead', 'Nobody yet.')); box.appendChild(back());
  }
  function back(fn, words) { var g = el('div', 'go'); g.appendChild(btn(words || 'Back', fn || function () { home(); }, 'quiet wide')); return g; }

  // ---------- one student ----------
  function student(s, note) {
    var box = screen(), E = evenings(), due = s.papers.filter(function (p) { return !p.marked; }), marked = s.papers.filter(function (p) { return p.marked; });
    if (note) { var n = el('p', 'r-note', note); n.setAttribute('role', 'status'); box.appendChild(n); }
    box.appendChild(el('h1', '', safe(s.name))); box.appendChild(el('p', 'lead', level(s)));
    var go = el('div', 'go'); due.slice().reverse().forEach(function (p, i) { go.appendChild(btn('Enter marks for paper ' + p.no, function () { marks(s, p); }, 'wide' + (i ? ' quiet' : ''))); });
    if (marked.length) { var cp = btn('Copy their results link', function () { var u = S.at('../paper/') + '#r=' + S.packRecord(s); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { cp.textContent = 'Link copied'; }, function () { window.prompt('Copy this link', u); }); }, 'quiet wide'); go.appendChild(cp); }
    box.appendChild(go);
    var f = el('fieldset'), c = el('div', 'chips'); f.style.marginTop = '32px'; f.appendChild(el('legend', 'legend', 'Coming on')); E.list.forEach(function (o) { var l = el('label', 'chip'), i = el('input'); i.type = 'checkbox'; i.checked = s.dates.indexOf(o.key) >= 0; i.addEventListener('change', function () { s.dates = s.dates.filter(function (x) { return x !== o.key; }); if (i.checked) s.dates.push(o.key); save(); }); l.appendChild(i); l.appendChild(el('span', '', M.shortDate(M.parseDate(o.key)))); c.appendChild(l); }); f.appendChild(c); box.appendChild(f);
    if (marked.length) { box.appendChild(el('h2', '', 'Papers')); var hs = el('ul', 'hist'); marked.slice().reverse().forEach(function (p) { hs.appendChild(el('li', '', '<strong>' + (p.no ? 'Paper ' + p.no : 'Level check') + '</strong><span>' + M.shortDate(M.parseDate(p.date)) + '</span><strong>' + S.score(p) + ' / ' + p.total + '</strong>')); }); box.appendChild(hs); }
    box.appendChild(back()); var rm = btn('Delete ' + safe(s.name), function () { if (!rm.dataset.sure) { rm.dataset.sure = 1; rm.textContent = 'Delete ' + s.name + ' and every mark?'; return; } R.students.splice(R.students.indexOf(s), 1); save(); home(safe(s.name) + ' is deleted.'); }, 'quiet small'); rm.style.marginTop = '36px'; box.appendChild(rm);
  }
  function marks(s, p) { var box = screen(); box.appendChild(el('h1', '', safe(s.name) + ', paper ' + p.no)); box.appendChild(S.grid(p, function () { save(); student(s, 'Marks saved.'); }, 'Save')); box.appendChild(back(function () { student(s); })); }

  // ---------- people ----------
  function form(head, o, words, done) {
    var box = screen(), f = el('form'), tier = o.tier || 'h', grade = o.grade || 0, gr = el('div'), err = el('p', 'err'); f.noValidate = true; err.hidden = true; err.setAttribute('role', 'alert');
    box.appendChild(el('h1', '', head)); var n = el('label', 'field', '<span>First name</span><input type="text" autocomplete="off">'), inp = n.querySelector('input'); inp.value = o.name || ''; f.appendChild(n);
    function chips(label, name, list, on, fn) { var s = el('fieldset'), c = el('div', 'chips'); s.appendChild(el('legend', 'legend', label)); list.forEach(function (x) { var l = el('label', 'chip'), i = el('input'); i.type = 'radio'; i.name = name; i.checked = x[0] === on; i.addEventListener('change', function () { fn(x[0]); }); l.appendChild(i); l.appendChild(el('span', '', String(x[1]))); c.appendChild(l); }); s.appendChild(c); return s; }
    function grades() { gr.textContent = ''; gr.appendChild(chips('Working at grade', 'grade', [[0, 'Not sure']].concat((tier === 'h' ? [4, 5, 6, 7, 8, 9] : [1, 2, 3, 4, 5]).map(function (x) { return [x, x]; })), grade, function (v) { grade = v; })); }
    if (!o.fixed) { f.appendChild(chips('GCSE tier', 'tier', [['f', 'Foundation'], ['h', 'Higher']], tier, function (v) { tier = v; grade = 0; grades(); })); grades(); f.appendChild(gr); }
    f.appendChild(err); f.appendChild(el('button', 'btn wide', words)); f.addEventListener('submit', function (e) { e.preventDefault(); if (!inp.value.trim()) { err.textContent = 'Add their first name.'; err.hidden = false; inp.focus(); return; } done({ name: inp.value.trim().slice(0, 40), tier: tier, grade: grade }); });
    box.appendChild(f); box.appendChild(back()); inp.focus();
  }
  function add() { form('Add a student', {}, 'Add', function (o) { o.dates = [evening.key]; var s = fresh(o); R.students.push(s); save(); home(safe(s.name) + ' is on the list.'); }); }
  function who(s, then) { form('Who has this paper?', { fixed: true }, 'Save', function (o) { s.name = o.name; save(); if (then) then(); else home(safe(s.name) + ' has the ' + S.tier(s.tier) + ' spare.'); }); }

  function booked(b) {
    var same = R.students.filter(function (s) { return s.name && low(s.name) === low(b.name); });
    function put(s, isNew) {
      b.dates.forEach(function (x) { if (s.dates.indexOf(x) < 0) s.dates.push(x); }); if (isNew) R.students.push(s); save();
      var first = b.dates.slice().sort()[0]; if (first) evenings().list.forEach(function (o) { if (o.key === first) evening = o; });
      home(safe(s.name) + ' is on the list for ' + (b.dates.map(function (x) { return M.shortDate(M.parseDate(x)); }).join(', ') || 'a date to choose') + '.');
    }
    function make() { put(fresh({ name: b.name, tier: b.tier, grade: b.grade, papers: b.record && b.record.tier === b.tier ? b.record.papers : [] }), true); }
    if (!same.length) return make();
    if (same.length === 1 && b.dates.length && b.dates.every(function (x) { return same[0].dates.indexOf(x) >= 0; })) return put(same[0]);
    var box = screen(); box.appendChild(el('h1', '', 'Is this the same ' + safe(b.name) + '?')); var go = el('div', 'go');
    same.forEach(function (s) { go.appendChild(btn(safe(s.name) + ': ' + level(s), function () { put(s); }, 'wide')); }); go.appendChild(btn('No, someone new', make, 'quiet wide')); box.appendChild(go);
  }
  function arrived(m) {
    var s = find(m.id), p = s && s.papers.filter(function (p) { return p.no === m.no; })[0];
    if (!p || p.items.length !== m.got.length || p.items.some(function (q, i) { return m.got[i] > q[3]; })) return home('Those marks are for a paper this device didn’t print.');
    p.items.forEach(function (q, i) { q[2] = m.got[i]; }); p.marked = true; save();
    function done() { student(s, 'Marks in: ' + S.score(p) + ' out of ' + p.total + '. The next paper will be written from them.'); }
    if (s.name) done(); else who(s, done);
  }

  // ---------- the evening, printed ----------
  function write(s, k) {
    var p = paperFor(s, k); if (p) return p;
    var n = s.papers.filter(function (x) { return x.no; }).reduce(function (a, x) { return Math.max(a, x.no); }, 0) + 1;
    p = U.write(s, { marks: 50, calc: n % 2 === 0 }, window.crypto.getRandomValues(new Uint32Array(1))[0]); p.date = k; p.no = n; s.papers.push(p); return p;
  }
  function cover(s, p) {
    var c = el('div', 'cov'), old = s.papers.filter(function (x) { return x.marked && x !== p; }), last = old[old.length - 1], h = '';
    if (last) { var st = U.read(s); h = '<p class="last">' + (last.no ? 'Last paper' : 'Your level check') + ': <b>' + S.score(last) + ' out of ' + last.total + '</b>. Working at about grade <b>' + Math.round(U.overall(st, s.tier).grade) + '</b>. Your next marks: ' + U.wins(st, s.tier).slice(0, 3).map(function (w) { return w.name.toLowerCase(); }).join('; ') + '.</p>'; }
    c.innerHTML = '<div class="cov-in"><div><h1>' + (s.name ? safe(s.name) : 'Name') + '</h1><dl><dt>Paper</dt><dd>GCSE ' + S.tier(s.tier) + ', paper ' + p.no + '</dd><dt>Time</dt><dd>' + S.mins(p) + ' minutes</dd><dt>Marks</dt><dd>' + p.total + '</dd><dt>Calculator</dt><dd>' + (p.calc ? 'Yes' : 'No') + '</dd></dl></div>' +
      '<div class="cov-qr">' + S.qr(S.at('../paper/') + '#p=' + S.packPaper(s, p), 'Scan to add your marks') + '<span>After marking, scan this and tap in your marks</span></div></div>' + h + '<p>Written for you. Show your working: most of the marks are for method. Stuck? Move on and come back.</p><p class="tot">Total <i></i> out of ' + p.total + '</p>';
    if (!s.name) c.querySelector('h1').className = 'blank';
    return c;
  }
  function plan(k, list) {
    var o = evening, up = M.upcoming(9, M.parseDate(k)).filter(function (x) { return !x.cancelled && M.dateKey(x.date) > k; })[0], a = el('article', 'sheet-p');
    a.innerHTML = '<h1>' + long(k) + ', ' + safe(o.s.place) + '</h1>' +
      '<p>' + safe(o.s.venue || '') + '. ' + safe(o.s.under16 || '') + '</p>' +
      '<div class="who">' + (list.length ? list.map(function (s) { return '<span><i></i>' + safe(s.name) + '</span>'; }).join('') : '<span>Nobody booked yet</span>') + '</div>' +
      '<table><tr><th>5:45</th><td>One table, away from the boards. Put out the papers, face down, and a few spare pens. Students bring their own kit. Calculators only for papers that say yes.</td></tr>' +
      '<tr><th>6:00</th><td>Sign everyone in the usual MK Chess way. Under 16s need an emergency contact.</td></tr>' +
      '<tr><th>6:05</th><td><b>“This paper was written for you. Show your working. If you’re stuck, move on. You have 55 minutes.”</b> No help during the paper. You’re free to run the chess: look in every 15 minutes.</td></tr>' +
      '<tr><th>6:50</th><td>“Ten minutes left.”</td></tr>' +
      '<tr><th>7:00</th><td>Pens down. Swap papers, and give each marker the scheme for the paper in front of them. <b>“One mark for each line you can see. A right answer gets full marks, unless the question asks for working.”</b> They write the marks in the boxes.</td></tr>' +
      '<tr><th>7:12</th><td>Papers back. Each student scans the code on their cover, taps in their marks and shows you the code they get. Scan it with your camera. No phone? Write the marks here and enter them later.</td></tr>' +
      '<tr><th>7:18</th><td>Everyone fixes two questions they dropped, on their phone or from the scheme. Sit them with someone who got it right.</td></tr>' +
      '<tr><th>7:28</th><td>' + (up ? '<b>“Your next paper is on ' + M.longDate(up.date) + ' at ' + safe(up.session.place) + '. Book on the way out and it’ll be waiting.”</b>' : 'Say well done.') + '</td></tr></table>' +
      '<p>Students keep their papers. Stuck on a method? The scheme has every line. If it still isn’t clear, say you’ll find out.</p>';
    return a;
  }
  function scheme(s, p) {
    var a = el('article', 'ms'); a.appendChild(el('h2', '', (s.name ? safe(s.name) : S.tier(s.tier) + ' spare, grade ' + s.grade) + ': mark scheme, paper ' + p.no));
    a.appendChild(el('p', '', 'One mark for each line you can see in the working. A right answer gets full marks, unless the question says “show” or “prove”.'));
    var g = el('div', 'ms-in'); p.items.forEach(function (x, i) { g.appendChild(el('section', '', '<b>' + (i + 1) + '</b><ol>' + B.build(x[0], x[1]).steps.map(function (y) { return '<li><span>' + y[0] + '</span><i>1</i></li>'; }).join('') + '</ol>')); }); a.appendChild(g); return a;
  }
  function send(kind) { document.body.dataset.print = kind; (document.fonts && document.fonts.ready || Promise.resolve()).then(function () { window.print(); }); }
  function print(k) {
    var list = R.students.filter(function (s) { return s.name && s.dates.indexOf(k) >= 0; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
    SPARE.forEach(function (x) { if (!R.students.some(function (s) { return s.dates.indexOf(k) >= 0 && s.spare === x.join(''); })) { var s = fresh({ tier: x[0], grade: x[1], dates: [k] }); s.spare = x.join(''); R.students.push(s); } });
    // A spare nobody took is thrown away with its evening.
    R.students = R.students.filter(function (s) { return s.name || s.dates.some(function (x) { return x >= k || x >= M.dateKey(new Date(Date.now() - 21 * 864e5)); }); });
    var each = list.concat(R.students.filter(function (s) { return !s.name && s.dates.indexOf(k) >= 0; })); each.forEach(function (s) { write(s, k); }); save();
    pack.textContent = ''; pack.appendChild(plan(k, list));
    each.forEach(function (s) { var p = paperFor(s, k), ex = el('article', 'exam paper'); ex.appendChild(cover(s, p)); p.items.forEach(function (q, i) { ex.appendChild(S.question(B.build(q[0], q[1]), i, true)); }); ex.appendChild(el('p', 'end-q', 'End of paper. Check your work.')); pack.appendChild(ex); });
    each.forEach(function (s) { pack.appendChild(scheme(s, paperFor(s, k))); });
    home(); send('pack');
  }
  function poster() {
    var a = el('article', 'poster'), E = M.upcoming(9).filter(function (o) { return !o.cancelled; }).slice(0, 3), free = E.filter(function (o) { return M.dateKey(o.date) <= (M.freeTo || ''); }).length;
    a.innerHTML = '<p class="p-top">MK Math</p><h1>GCSE maths papers, in person.</h1><p class="p-lead">Yours is written for you. Sit it here, mark it the same evening, and go home knowing what to fix.</p><ul>' +
      E.map(function (o) { return '<li><strong>' + M.longDate(o.date) + '</strong><span>' + safe(o.session.place) + ', ' + M.timeRange(o.session) + '</span></li>'; }).join('') + '</ul><div class="p-end">' + S.qr(S.at('../') + '#join', 'Scan to book') + '<p><strong>Scan to book</strong>' + (free === E.length ? 'These sessions are free.' : (free ? 'Free in ' + M.MONTHS[M.parseDate(M.freeTo).getMonth()] + ', then ' : '') + M.prices.session + ' a session.') + '</p></div>';
    pack.textContent = ''; pack.appendChild(a); send('poster');
  }

  // ---------- a copy to keep ----------
  function backup() { var a = el('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(R)], { type: 'application/json' })); a.download = 'mk-math-' + M.dateKey(new Date()) + '.json'; document.body.appendChild(a); a.click(); a.remove(); }
  function restore() {
    var i = el('input'); i.type = 'file'; i.accept = '.json,application/json'; i.addEventListener('change', function () {
      if (!i.files[0]) return; i.files[0].text().then(function (t) {
        var x = null; try { x = clean(JSON.parse(t)); } catch (e) { /* not one of ours */ } if (!x) return home('That file isn’t an MK Math backup.');
        // Newest wins, student by student: a record with more marked papers is never replaced by an older one.
        var n = 0; x.students.forEach(function (s) { var o = find(s.id), c = function (z) { return z.papers.filter(function (p) { return p.marked; }).length; }; if (!o) { R.students.push(s); n++; } else if (c(s) > c(o)) { R.students[R.students.indexOf(o)] = s; n++; } }); save(); home(n + (n === 1 ? ' student' : ' students') + ' brought in.');
      });
    }); i.click();
  }

  function open() {
    var a = /^#a=([\w-]+)$/.exec(location.hash), m = /^#m=([\w-]+)$/.exec(location.hash); if (location.hash) history.replaceState(null, '', location.pathname);
    var b = a && S.readBooking(a[1]), r = m && S.readMarks(m[1]);
    if (b) booked(b); else if (r) arrived(r); else home(a || m ? 'That link didn’t come through whole. Try it again.' : '');
  }
  window.addEventListener('hashchange', function () { if (/^#[am]=/.test(location.hash)) { R = load(); open(); } });
  open();
})(window.MKM);
