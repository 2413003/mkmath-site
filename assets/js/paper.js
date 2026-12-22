/* MK Math: one page, two jobs.
   1. Find your level: anyone can sit one paper here, mark it a line at a time, and see where their next marks are.
      The papers after that are printed for them and sat at a session.
   2. After a session: the code on a printed paper opens it here. The student adds their marks, shows the host a code, and
      fixes the questions they dropped.
   The questions are in bank.js, the thinking is in tutor.js and the shared parts are in sheet.js. Everything stays on this device
   unless the student sends their link. */
(function (M) {
  'use strict';
  var B = window.BANK, U = window.TUTOR, S = window.SHEET, KEY = 'mkmath.personal.v1', MARKS = 50, main = document.getElementById('main'), timer = 0, shared = null;
  var el = S.el, btn = S.btn, question = S.question, score = S.score;
  function load() { try { var d = JSON.parse(localStorage.getItem(KEY)); return d && Array.isArray(d.papers) && (d.tier === 'f' || d.tier === 'h') ? d : null; } catch (x) { return null; } }
  function save() { if (!shared) try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (x) { /* private browsing: it works, but isn't kept */ } }
  var d = load();
  function now() { return d.papers[d.papers.length - 1]; }
  function screen(name) { clearInterval(timer); main.textContent = ''; document.body.dataset.screen = name; window.scrollTo(0, 0); }
  function focus() { var h = main.querySelector('h1, h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  function day(s) { return M.shortDate(M.parseDate(s)); }
  function g(x) { return Math.round(x); }

  function link() { return location.href.split('#')[0] + '#r=' + S.packRecord(d); }
  function nextUp() { return M.live() ? M.upcoming(6).filter(function (o) { return !o.cancelled; })[0] : null; }

  // ---------- 1. start ----------
  function start() {
    screen('start');
    var box = el('div', 'yp'), f = el('form'), tier = 'h', grade = 0; f.noValidate = true;
    box.appendChild(el('h1', '', 'Find your level.')); box.appendChild(el('p', 'lead', 'One GCSE maths paper, written for you. About 50 marks in 55 minutes. Mark it and see where your next marks are.'));
    function chips(label, name, list, on, fn) {
      var s = el('fieldset'), c = el('div', 'chips'); s.appendChild(el('legend', 'legend', label));
      list.forEach(function (x) { var l = el('label', 'chip'), i = el('input'); i.type = 'radio'; i.name = name; i.checked = x[0] === on; i.addEventListener('change', function () { fn(x[0]); }); l.appendChild(i); l.appendChild(el('span', '', x[1])); c.appendChild(l); }); s.appendChild(c); return s;
    }
    var gr = el('div');
    function grades() { gr.textContent = ''; grade = 0; gr.appendChild(chips('What grade are you working at? <small>From a mock, or your teacher</small>', 'grade', [[0, 'Not sure']].concat((tier === 'h' ? [4, 5, 6, 7, 8, 9] : [1, 2, 3, 4, 5]).map(function (n) { return [n, String(n)]; })), 0, function (v) { grade = v; })); }
    f.appendChild(chips('GCSE tier', 'tier', [['f', 'Foundation'], ['h', 'Higher']], 'h', function (v) { tier = v; grades(); })); grades(); f.appendChild(gr);
    var go = el('button', 'btn wide', 'Write my paper'); f.appendChild(go);
    f.addEventListener('submit', function (e) { e.preventDefault(); d = { tier: tier, grade: grade, papers: [] }; next(); });
    box.appendChild(f);
    box.appendChild(el('ol', 'three', '<li><strong>Sit it</strong><span>On paper, in one go. Print it, or read it here and write in a book.</span></li><li><strong>Mark it</strong><span>Tick each line of the mark scheme, the way an examiner does.</span></li><li><strong>Do the next one with us</strong><span>It’s written from the marks you dropped, and printed for you at a <a class="link" href="../#sessions">session</a>.</span></li>'));
    main.appendChild(box);
  }

  // ---------- 2. the paper ----------
  function next() {
    var n = d.papers.length, seed = window.crypto ? window.crypto.getRandomValues(new Uint32Array(1))[0] : Date.now() >>> 0;
    var p = U.write(d, { marks: MARKS, calc: n % 2 === 1 }, seed); p.date = M.dateKey(new Date()); d.papers.push(p); save(); sit(true);
  }
  function sit(f) {
    screen('sit');
    var p = now();
    var desk = el('div', 'desk squared'), ex = el('div', 'exam paper'), cov = el('div', 'cov');
    cov.innerHTML = '<h1>Your paper</h1><dl><dt>Tier</dt><dd>' + S.tier(d.tier) + '</dd><dt>Time</dt><dd>' + S.mins(p) + ' minutes</dd><dt>Marks</dt><dd>' + p.total + '</dd><dt>Calculator</dt><dd>' + (p.calc ? 'Yes' : 'No') + '</dd></dl>' +
      '<p>This paper finds your level. Some of it should feel easy and some should feel hard. Show your working: most of the marks are for method.</p>';
    ex.appendChild(cov); p.items.forEach(function (q, i) { ex.appendChild(question(B.build(q[0], q[1]), i)); }); ex.appendChild(el('p', 'end-q', 'Total for this paper: ' + p.total + ' marks')); desk.appendChild(ex); main.appendChild(desk);
    var bar = el('div', 'bar'), out = el('output', '', ''), acts = el('div', 'btns'), t = btn('Start ' + S.mins(p) + ' min', begin, 'small'), pr = btn('Print', function () { window.print(); }, 'quiet small'), fin = btn('Finish and mark', function () { mark(0); }, 'small');
    function tick() { var left = Math.max(0, p.end - Date.now()), m = Math.ceil(left / 1000); out.textContent = m ? Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2) : 'Time’s up'; if (!m) clearInterval(timer); }
    function run() { pr.hidden = t.hidden = true; fin.hidden = false; tick(); timer = setInterval(tick, 500); }
    function begin() { p.end = Date.now() + S.mins(p) * 6e4; save(); run(); if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () { /* the screen dims as usual */ }); }
    acts.appendChild(pr); acts.appendChild(t); acts.appendChild(fin); bar.appendChild(out); bar.appendChild(acts); main.appendChild(bar);
    if (p.end) run(); else { var skip = btn('Mark it', function () { mark(0); }, 'quiet small'); fin.hidden = true; out.replaceWith(skip); t.addEventListener('click', function () { skip.replaceWith(out); }); }
    if (f) focus();
  }

  // ---------- 3. marking, one line of the scheme at a time ----------
  var TICK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 11l4.5 4.5L17 4.500"/></svg>';
  function mark(i) {
    screen('mark');
    var p = now(), it = p.items[i], q = B.build(it[0], it[1]), box = el('div', 'yp'); p.ticks = p.ticks || {}; var on = p.ticks[i] || (p.ticks[i] = q.steps.map(function () { return 0; }));
    box.appendChild(el('div', 'steps-i', p.items.map(function (x, j) { return '<i' + (j <= i ? ' class="on"' : '') + '></i>'; }).join('')));
    if (!i) box.appendChild(el('p', 'lead', 'Swap papers with someone if you can. Tick every line you can see in the working.'));
    var card = el('div', 'mk paper'); card.appendChild(question(q, i)); if (!i) card.style.marginTop = '20px'; box.appendChild(card);
    var h = el('h2', 'sr', 'Mark question ' + (i + 1)); box.insertBefore(h, box.firstChild);
    var ul = el('div', 'sch'), rows = q.steps.map(function (s, j) { var b = el('button', '', '<i class="t">' + TICK + '</i><span>' + s[0] + '</span>'); b.type = 'button'; b.addEventListener('click', function () { on[j] = on[j] ? 0 : 1; show(); }); ul.appendChild(b); return b; });
    box.appendChild(ul); var full = btn('', function () { var all = got() === q.marks; on.forEach(function (x, j) { on[j] = all ? 0 : 1; }); show(); }, 'quiet small quickm'); box.appendChild(full);
    function got() { return on.reduce(function (a, b) { return a + b; }, 0); }
    var nav = el('div', 'nav2'), nx = btn('', function () { it[2] = got(); save(); if (i + 1 < p.items.length) mark(i + 1); else { p.marked = true; delete p.ticks; delete p.end; save(); results(true); } });
    function show() { rows.forEach(function (b, j) { b.setAttribute('aria-pressed', String(!!on[j])); }); full.textContent = got() === q.marks ? 'Clear' : 'Right answer: full marks'; nx.textContent = got() + ' out of ' + q.marks + (i + 1 < p.items.length ? '. Next' : '. Finish'); save(); }
    nav.appendChild(btn('Back', function () { if (i) mark(i - 1); else sit(true); }, 'quiet')); nav.appendChild(nx); box.appendChild(nav); main.appendChild(box); show(); focus();
  }

  // ---------- 3b. marks from a printed paper ----------
  function enter(p) {
    screen('enter');
    var box = el('div', 'yp'); box.appendChild(el('h1', '', 'Add your marks')); box.appendChild(el('p', 'lead', 'Paper ' + p.no + ', ' + M.longDate(M.parseDate(p.date)) + '. Tap what you got for each question.'));
    box.appendChild(S.grid(p, function () { save(); results(true); }, 'Finish')); main.appendChild(box); focus();
  }

  // ---------- 4. results ----------
  function results(f) {
    screen('results');
    var ps = d.papers.filter(function (p) { return p.marked; }), p = ps[ps.length - 1], s = U.read(d), o = U.overall(s, d.tier), wins = U.wins(s, d.tier), box = el('div', 'yp'), h = d.tier === 'h', lo = h ? 3 : 1, hi = h ? 9 : 5;
    if (shared) box.appendChild(el('div', 'shared-b', 'Someone sent you this record.'));
    box.appendChild(el('h1', 'sr', 'Paper ' + (p.no || ps.length) + ' results'));
    if (d.id && !shared) {
      var host = el('div', 'to-host', S.qr(S.at('../room/') + '#m=' + S.packMarks(d.id, p), 'A code with your marks, for your host') + '<div><strong>Show this to your host</strong><p>Your next paper will be written from it.</p></div>'); box.appendChild(host);
    }
    box.appendChild(el('p', 'sc', score(p) + '<small>out of ' + p.total + '</small>'));
    var a = Math.max(lo, o.grade - o.sd), z = Math.min(hi, o.grade + o.sd), W = hi - lo + 1, pos = function (v) { return (v - lo + 0.5) / W * 100; };
    var lev = el('div', 'lev', '<strong>Working at about grade&nbsp;' + g(o.grade) + '</strong><p>Our estimate from ' + (ps.length === 1 ? 'one paper' : ps.length + ' papers') + '. ' + (ps.length < 3 ? 'It gets steadier with each one.' : 'It isn’t a predicted grade: your school has more to go on.') + '</p>'), sc = el('div', 'scale'); sc.setAttribute('aria-hidden', 'true');
    for (var n = lo; n <= hi; n++) sc.appendChild(el('span', '', n)); var br = el('i'); br.style.left = Math.max(0, pos(a)) + '%'; br.style.right = Math.max(0, 100 - pos(z)) + '%'; sc.appendChild(br); lev.appendChild(sc); box.appendChild(lev);
    if (!shared && fixes(p).length) { var fx = btn(p.fixed ? 'Fix another' : 'Fix a question you dropped', function () { fix(0); }, 'wide'); fx.style.marginTop = '24px'; box.appendChild(fx); if (p.fixed) box.appendChild(el('p', 'note', p.fixed + (p.fixed === 1 ? ' question' : ' questions') + ' fixed so far.')); }
    box.appendChild(el('h2', '', 'Where your next marks are'));
    var ul = el('ol', 'wins'); wins.slice(0, 3).forEach(function (w) {
      var qs = p.items.filter(function (q) { return B.items[q[0]].t === w.t; }), lost = qs.reduce(function (t, q) { return t + q[3] - q[2]; }, 0), m = Math.max(1, Math.round(w.win));
      ul.appendChild(el('li', '', '<strong>' + w.name + '</strong><b>+' + m + (m === 1 ? ' mark' : ' marks') + '</b><span>' + (qs.length ? lost ? 'You dropped ' + lost + ' here in this paper.' : 'Full marks here this time. Now for harder ones.' : 'Not in this paper. It’s next.') + '</span>')); });
    box.appendChild(ul); box.appendChild(el('p', 'note', 'What going up one grade in that topic is worth, out of the 240 marks in the real exam.'));
    var all = el('details', 'all', '<summary>See every topic</summary>'), li = el('ul'); U.losses(s, d.tier).sort(function (x, y) { return y.level - x.level; }).forEach(function (x) { li.appendChild(el('li', '', '<span>' + x.name + '</span><div class="b"><i style="width:' + Math.max(4, Math.min(100, (x.level - lo + 1) / (hi - lo + 1) * 100)) + '%"></i></div>')); }); all.appendChild(li); box.appendChild(all);
    var up = nextUp();
    if (up) {
      var free = M.dateKey(up.date) <= (M.freeTo || '') ? ' It’s free.' : '';
      box.appendChild(el('div', 'next-up', '<h2>' + (d.id ? 'Your next paper' : 'Do your next one with us') + '</h2><p>Written from the marks you dropped here, printed, and waiting for you.</p><p><strong>' + M.longDate(up.date) + ', ' + M.timeRange(up.session) + '</strong><br>' + up.session.place + '.' + free + '</p><a class="btn wide" href="../#join">Book your place</a>'));
    }
    var go = el('div', 'go');
    if (shared) go.appendChild(btn('Keep this record on this device', function () { shared = null; save(); history.replaceState(null, '', location.pathname); results(true); }, 'quiet wide'));
    else { var cp = btn('Copy a link for a parent or teacher', function () { var u = link(); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { cp.textContent = 'Link copied'; }, function () { window.prompt('Copy this link', u); }); }, 'quiet wide'); go.appendChild(cp); }
    box.appendChild(go);
    if (ps.length > 1) { box.appendChild(el('h2', '', 'Your papers')); var hs = el('ul', 'hist'); ps.slice().reverse().forEach(function (x, j) { hs.appendChild(el('li', '', '<strong>Paper ' + (x.no || ps.length - j) + '</strong><span>' + day(x.date) + '</span><strong>' + score(x) + ' / ' + x.total + '</strong>')); }); box.appendChild(hs); }
    if (!shared) { var rs = btn('Delete my record', function () { if (rs.dataset.sure) { d = null; try { localStorage.removeItem(KEY); } catch (x) { /* nothing kept */ } start(); } else { rs.dataset.sure = 1; rs.textContent = 'Delete it from this device?'; } }, 'quiet small'); rs.style.marginTop = '36px'; box.appendChild(rs); }
    main.appendChild(box); if (f) focus();
  }

  // ---------- 5. fix a question: how it's done, then one more like it ----------
  // The ones nearly in reach come first: that is where a few minutes wins the most.
  function fixes(p) {
    var s = U.read(d); p.done = p.done || [];
    return p.items.map(function (q, i) { return { q: q, i: i }; }).filter(function (x) { return x.q[2] < x.q[3] && p.done.indexOf(x.i) < 0; })
      .sort(function (a, b) { function v(x) { var t = B.items[x.q[0]]; return Math.abs(U.chance(s.mu[U.topics.indexOf(t.t)], t.g) - 0.6) - 0.05 * (x.q[3] - x.q[2]); } return v(a) - v(b); });
  }
  function lines(q) { return el('ol', 'way', q.steps.map(function (x) { return '<li>' + x[0] + '</li>'; }).join('')); }
  function fix(again) {
    var list = fixes(now()); if (!list.length) return results(true);
    screen('fix');
    var p = now(), x = list[0], q = B.build(x.q[0], x.q[1]), n = B.build(x.q[0], window.crypto.getRandomValues(new Uint32Array(1))[0]), box = el('div', 'yp');
    box.appendChild(el('h1', '', 'Fix question ' + (x.i + 1)));
    if (!again) { var c1 = el('div', 'mk paper'); c1.appendChild(question(q, x.i)); box.appendChild(el('p', 'lead', 'Here’s how it’s done.')); box.appendChild(c1); box.appendChild(lines(q)); }
    box.appendChild(el('h2', '', again ? 'Try another' : 'Now try one like it'));
    var c2 = el('div', 'mk paper'); c2.appendChild(question(n, 0)); c2.querySelector('.q-in > strong').textContent = ''; box.appendChild(c2);
    var acts = el('div', 'go'); box.appendChild(acts);
    acts.appendChild(btn('Show the answer', function () {
      box.insertBefore(lines(n), acts); acts.textContent = '';
      acts.appendChild(btn('I got it right', function () { p.done.push(x.i); p.fixed = (p.fixed || 0) + 1; save(); results(true); }, 'wide'));
      acts.appendChild(btn('Not yet. Give me another', function () { fix(1); }, 'quiet wide'));
    }, 'wide'));
    acts.appendChild(btn('Back to my results', function () { results(true); }, 'quiet wide'));
    main.appendChild(box); focus();
  }

  // ---------- what this address asks for ----------
  window.addEventListener('hashchange', function () { if (/^#[rp]=/.test(location.hash)) location.reload(); });
  var rec = /^#r=([\w-]+)$/.exec(location.hash), pap = /^#p=([\w-]+)$/.exec(location.hash), got = rec && S.readRecord(rec[1]), one = pap && S.readPaper(pap[1]);
  if (got) { shared = got; d = got; results(); }
  else if (one) {
    // A record on this phone with no student number is this student's own level check, so the paper joins it. Another student's stays apart.
    if (!d || d.id && d.id !== one.id || d.tier !== one.tier) d = { tier: one.tier, grade: one.grade, papers: [] };
    d.id = one.id; d.papers = d.papers.filter(function (p) { return p.marked; });
    var had = d.papers.filter(function (p) { return p.no === one.paper.no && p.date === one.paper.date; })[0];
    history.replaceState(null, '', location.pathname);
    if (had) { d.papers.splice(d.papers.indexOf(had), 1); d.papers.push(had); save(); results(); } else { d.papers.push(one.paper); save(); enter(one.paper); }
  }
  else if (!d || !d.papers.length) start();
  else if (now().marked) results();
  else if (now().no) enter(now());
  else if (now().ticks) mark(0);
  else sit();
})(window.MKM);
