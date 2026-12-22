/* MK Math: your paper. Choose a tier, sit the paper, mark it a line at a time, then get the next one.
   The questions are in bank.js and the thinking is in tutor.js. Everything stays on this device unless the student sends their link. */
(function (M) {
  'use strict';
  var B = window.BANK, U = window.TUTOR, KEY = 'mkmath.personal.v1', MARKS = 50, MINS = 55, main = document.getElementById('main'), timer = 0, shared = null;
  var IDS = Object.keys(B.items);      // links store a question by its place in this list, so only ever add questions at the end of bank.js
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function load() { try { var d = JSON.parse(localStorage.getItem(KEY)); return d && Array.isArray(d.papers) && (d.tier === 'f' || d.tier === 'h') ? d : null; } catch (x) { return null; } }
  function save() { if (!shared) try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (x) { /* private browsing: it works, but isn't kept */ } }
  var d = load();
  function now() { return d.papers[d.papers.length - 1]; }
  function screen(name) { clearInterval(timer); main.textContent = ''; document.body.dataset.screen = name; window.scrollTo(0, 0); }
  function focus() { var h = main.querySelector('h1, h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  function btn(words, fn, cls) { var b = el('button', 'btn' + (cls ? ' ' + cls : ''), words); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function day(s) { return M.shortDate(M.parseDate(s)); }
  function g(x) { return Math.round(x); }

  // ---------- the link: a whole record, inside the address itself ----------
  function pack() {
    var a = [1, d.tier === 'h' ? 1 : 0, d.grade || 0]; var done = d.papers.filter(function (p) { return p.marked; }).slice(-12);
    done.forEach(function (p) { var n = Math.round((M.parseDate(p.date) - new Date(2026, 0, 1)) / 864e5); a.push(n >> 8, n & 255, p.calc ? 1 : 0, p.items.length); p.items.forEach(function (q) { a.push(IDS.indexOf(q[0]), q[1] >>> 24, q[1] >>> 16 & 255, q[1] >>> 8 & 255, q[1] & 255, q[2] << 4 | q[3]); }); });
    return location.href.split('#')[0] + '#r=' + btoa(String.fromCharCode.apply(null, a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function unpack(s) {
    try {
      var a = atob(s.replace(/-/g, '+').replace(/_/g, '/')).split('').map(function (c) { return c.charCodeAt(0); }), i = 3, o = { tier: a[1] ? 'h' : 'f', grade: a[2] || 0, papers: [] };
      if (a[0] !== 1) return null;
      while (i < a.length) {
        var p = { date: M.dateKey(new Date(2026, 0, 1 + (a[i] << 8 | a[i + 1]))), calc: !!a[i + 2], marked: true, items: [], total: 0 }, n = a[i + 3]; i += 4;
        while (n--) { var id = IDS[a[i]], q = [id, (a[i + 1] << 24 | a[i + 2] << 16 | a[i + 3] << 8 | a[i + 4]) >>> 0, a[i + 5] >> 4, a[i + 5] & 15]; if (!id || q[2] > q[3]) return null; p.items.push(q); p.total += q[3]; i += 6; }
        o.papers.push(p);
      }
      return o.papers.length ? o : null;
    } catch (x) { return null; }
  }

  // ---------- 1. start ----------
  function start() {
    screen('start');
    var box = el('div', 'yp'), f = el('form'), tier = 'h', grade = 0; f.noValidate = true;
    box.appendChild(el('h1', '', 'An exam paper written for you.')); box.appendChild(el('p', 'lead', '50 marks in 55 minutes, at your level. Mark it, and the next one goes after the marks you dropped.'));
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
    box.appendChild(el('ol', 'three', '<li><strong>Sit it</strong><span>On paper, in one go. Print it, or read it on your phone and write in a book.</span></li><li><strong>Swap and mark</strong><span>Tick each line of the mark scheme, the way an examiner does.</span></li><li><strong>See what to fix</strong><span>The topics that would win you the most marks in the real exam.</span></li>'));
    main.appendChild(box);
  }

  // ---------- 2. the paper ----------
  function next() {
    var n = d.papers.length, seed = window.crypto ? window.crypto.getRandomValues(new Uint32Array(1))[0] : Date.now() >>> 0;
    var p = U.write(d, { marks: MARKS, calc: n % 2 === 1 }, seed); p.date = M.dateKey(new Date()); d.papers.push(p); save(); sit(true);
  }
  function question(q, i, h) {
    var a = el('section', 'q'), w = el('div', 'q-in'), t = el('div'); w.appendChild(el('strong', '', String(i + 1)));
    q.text.forEach(function (x, j) { x = x.replace(/(\d) (cm|km|m|g|g\/cm|km\/h|minutes|litres?)(?=[³²\/ .,°]|$)/g, '$1&nbsp;$2'); t.appendChild(/<table/.test(x) ? el('div', '', x) : el('p', '', x)); if (!j && q.fig) t.insertAdjacentHTML('beforeend', q.fig); });
    w.appendChild(t); a.appendChild(w); a.style.setProperty('--m', q.marks); a.appendChild(el('div', 'q-space')); a.appendChild(el('p', 'q-m', '(' + q.marks + (q.marks === 1 ? ' mark)' : ' marks)'))); return a;
  }
  function sit(f) {
    screen('sit');
    var p = now(), n = d.papers.length, back = 0, seen = {};
    d.papers.slice(0, -1).forEach(function (o) { o.items.forEach(function (q) { seen[q[0]] = q[2] < q[3]; }); }); p.items.forEach(function (q) { if (seen[q[0]]) back++; });
    var desk = el('div', 'desk squared'), ex = el('div', 'exam paper'), cov = el('div', 'cov');
    cov.innerHTML = '<h1>Your paper ' + n + '</h1><dl><dt>Tier</dt><dd>' + (d.tier === 'h' ? 'Higher' : 'Foundation') + '</dd><dt>Time</dt><dd>' + Math.round(p.total * 1.1) + ' minutes</dd><dt>Marks</dt><dd>' + p.total + '</dd><dt>Calculator</dt><dd>' + (p.calc ? 'Yes' : 'No') + '</dd></dl>' +
      '<p>' + (n === 1 ? 'This first paper finds your level. Some of it should feel easy and some should feel hard.' : back ? 'It brings back ' + back + (back === 1 ? ' skill' : ' skills') + ' you dropped marks on, with new numbers.' : 'Written from your last ' + (n === 2 ? 'paper' : n - 1 + ' papers') + '.') + ' Show your working: most of the marks are for method.</p>';
    ex.appendChild(cov); p.items.forEach(function (q, i) { ex.appendChild(question(B.build(q[0], q[1]), i)); }); ex.appendChild(el('p', 'end-q', 'Total for this paper: ' + p.total + ' marks')); desk.appendChild(ex); main.appendChild(desk);
    var bar = el('div', 'bar'), out = el('output', '', ''), acts = el('div', 'btns'), t = btn('Start ' + Math.round(p.total * 1.1) + ' min', begin, 'small'), pr = btn('Print', function () { window.print(); }, 'quiet small'), fin = btn('Finish and mark', function () { mark(0); }, 'small');
    function tick() { var left = Math.max(0, p.end - Date.now()), m = Math.ceil(left / 1000); out.textContent = m ? Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2) : 'Time’s up'; if (!m) clearInterval(timer); }
    function run() { pr.hidden = t.hidden = true; fin.hidden = false; tick(); timer = setInterval(tick, 500); }
    function begin() { p.end = Date.now() + Math.round(p.total * 1.1) * 6e4; save(); run(); if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () { /* the screen dims as usual */ }); }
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

  // ---------- 4. results ----------
  function results(f) {
    screen('results');
    var ps = d.papers.filter(function (p) { return p.marked; }), p = ps[ps.length - 1], s = U.read(d), o = U.overall(s, d.tier), wins = U.wins(s, d.tier), box = el('div', 'yp'), h = d.tier === 'h', lo = h ? 3 : 1, hi = h ? 9 : 5;
    function score(x) { return x.items.reduce(function (a, q) { return a + q[2]; }, 0); }
    if (shared) { var b = el('div', 'shared-b', 'Someone sent you this record.'); box.appendChild(b); }
    box.appendChild(el('h1', 'sr', 'Paper ' + ps.length + ' results')); box.appendChild(el('p', 'sc', score(p) + '<small>out of ' + p.total + '</small>'));
    var a = Math.max(lo, o.grade - o.sd), z = Math.min(hi, o.grade + o.sd), W = hi - lo + 1, pos = function (v) { return (v - lo + 0.5) / W * 100; };
    var lev = el('div', 'lev', '<strong>Working at about grade&nbsp;' + g(o.grade) + '</strong><p>Our estimate from ' + (ps.length === 1 ? 'one paper' : ps.length + ' papers') + '. ' + (ps.length < 3 ? 'It gets steadier with each one.' : 'It isn’t a predicted grade: your school has more to go on.') + '</p>'), sc = el('div', 'scale'); sc.setAttribute('aria-hidden', 'true');
    for (var n = lo; n <= hi; n++) sc.appendChild(el('span', '', n)); var br = el('i'); br.style.left = Math.max(0, pos(a)) + '%'; br.style.right = Math.max(0, 100 - pos(z)) + '%'; sc.appendChild(br); lev.appendChild(sc); box.appendChild(lev);
    box.appendChild(el('h2', '', 'Where your next marks are'));
    var ul = el('ol', 'wins'); wins.slice(0, 3).forEach(function (w) {
      var qs = p.items.filter(function (q) { return B.items[q[0]].t === w.t; }), lost = qs.reduce(function (t, q) { return t + q[3] - q[2]; }, 0), m = Math.max(1, Math.round(w.win));
      ul.appendChild(el('li', '', '<strong>' + w.name + '</strong><b>+' + m + (m === 1 ? ' mark' : ' marks') + '</b><span>' + (qs.length ? lost ? 'You dropped ' + lost + ' here in this paper.' : 'Full marks here this time. Now for harder ones.' : 'Not in this paper. It’s next.') + '</span>')); });
    box.appendChild(ul); box.appendChild(el('p', 'note', 'What going up one grade in that topic is worth, out of the 240 marks in the real exam.'));
    var all = el('details', 'all', '<summary>See every topic</summary>'), li = el('ul'); U.losses(s, d.tier).sort(function (x, y) { return y.level - x.level; }).forEach(function (x) { li.appendChild(el('li', '', '<span>' + x.name + '</span><div class="b"><i style="width:' + Math.max(4, Math.min(100, (x.level - lo + 1) / (hi - lo + 1) * 100)) + '%"></i></div>')); }); all.appendChild(li); box.appendChild(all);
    var go = el('div', 'go');
    if (shared) go.appendChild(btn('Carry on from here on this device', function () { shared = null; save(); history.replaceState(null, '', location.pathname); results(true); }, 'wide'));
    else {
      go.appendChild(btn('Write my next paper', next, 'wide')); var cp = btn('Copy a link for a parent or teacher', function () { var u = pack(); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { cp.textContent = 'Link copied'; }, function () { window.prompt('Copy this link', u); }); }, 'quiet wide'); go.appendChild(cp);
    }
    box.appendChild(go);
    if (ps.length > 1) { box.appendChild(el('h2', '', 'Your papers')); var hs = el('ul', 'hist'); ps.slice().reverse().forEach(function (x, j) { hs.appendChild(el('li', '', '<strong>Paper ' + (ps.length - j) + '</strong><span>' + day(x.date) + '</span><strong>' + score(x) + ' / ' + x.total + '</strong>')); }); box.appendChild(hs); }
    if (!shared) { var rs = btn('Start again', function () { if (rs.dataset.sure) { d = null; try { localStorage.removeItem(KEY); } catch (x) { /* nothing kept */ } start(); } else { rs.dataset.sure = 1; rs.textContent = 'Delete my papers and start again'; } }, 'quiet small'); rs.style.marginTop = '36px'; box.appendChild(rs); }
    main.appendChild(box); if (f) focus();
  }

  var link = /^#r=([\w-]+)$/.exec(location.hash), got = link && unpack(link[1]);
  if (got) { shared = got; d = got; results(); }
  else if (!d || !d.papers.length) start();
  else if (now().marked) results();
  else if (now().ticks) mark(0);
  else sit();
})(window.MKM);
