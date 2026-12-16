/* Your progress: add papers, see the graph, tick off questions to go over, collect milestones, share a link. */
(function (M) {
  'use strict';
  var add = document.getElementById('add'); if (!add) return;
  var S = M.store, $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var MARK = { solo: '<svg viewBox="0 0 14 14" aria-hidden="true"><circle class="gr-solo" cx="7" cy="7" r="6"/></svg>', pair: '<svg viewBox="0 0 14 14" aria-hidden="true"><path class="gr-pair" d="M7 0l7 7-7 7-7-7z"/></svg>' };
  var TICK = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 17l8 9L27 6"/></svg>';
  var mine = S.load(), view = mine, mode = 'mine', editing = null;      // mode: mine | example | shared
  var graph = M.graph($('graph'), { papers: [], target: 0 });

  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function save() { if (!S.save(mine)) $('saved').textContent = 'This browser isn’t letting us save scores (it may be in private mode). Copy your link before you leave so you don’t lose them.'; }

  // ---------- drawing the page ----------
  function draw() {
    var d = view, s = S.stats(d.papers), n = s.n;
    graph.set({ papers: d.papers, target: d.target, note: mode === 'example' ? 'Example scores' : '' });

    var line = !n ? 'Add a paper to plot your first point.' : n === 1 ? 'First point plotted. One more and you’ll have a line.'
      : s.latest === s.best && s.change > 0 ? 'Your latest paper is your best yet, up ' + plural(s.change, 'point') + ' on your first.'
      : s.change > 0 ? 'Up ' + plural(s.change, 'point') + ' since your first paper. Beat ' + s.best + '% for a new best.'
      : 'Beat ' + s.best + '% for a new best.';
    if (mode === 'example') line = 'This is an example, not your scores. ' + line;
    $('line').textContent = line;

    var nums = $('nums'); nums.textContent = '';
    var cells = !n ? [] : [['Latest', s.latest + '%'], ['Best', s.best + '%'], ['Papers', n], ['Marks earned', s.marks]];
    if (s.soloN > 1 && s.pairN > 1) cells[3] = ['Solo / pair average', s.solo + '% / ' + s.pair + '%'];
    cells.forEach(function (c) { var li = el('li'); li.appendChild(el('span', '', c[0])); li.appendChild(el('strong', '', c[1])); nums.appendChild(li); });
    nums.hidden = !n;

    // papers, newest first
    var list = $('plist'); list.textContent = ''; $('papers-sec').hidden = !n;
    d.papers.slice().reverse().forEach(function (p) {
      var li = el('li'), b = el('button'), k = el('span', 'p-mark'), m = el('span', 'p-main'), r = el('span', 'p-score'), t = el('strong', '', S.title(p));
      b.type = 'button'; k.innerHTML = MARK[p.how];
      if (n > 1 && p === d.papers[s.bestAt]) t.appendChild(el('span', 'best', 'Best'));
      m.appendChild(t); m.appendChild(el('span', '', M.shortDate(M.parseDate(p.date)) + ', ' + S.meta(p)));
      r.appendChild(el('strong', '', S.pct(p) + '%')); r.appendChild(el('span', '', p.score + '/' + p.total));
      b.appendChild(k); b.appendChild(m); b.appendChild(r);
      if (mode === 'mine') { b.setAttribute('aria-label', 'Edit ' + S.title(p) + ', ' + S.meta(p) + ', ' + p.score + ' out of ' + p.total); b.addEventListener('click', function () { open(p); }); } else b.disabled = true;
      li.appendChild(b); list.appendChild(li);
    });

    // questions to go over: open ones first, then the ones ticked off most recently
    var over = $('over'), items = []; over.textContent = '';
    d.papers.slice().reverse().forEach(function (p) { p.unsure.forEach(function (u) { items.push([p, u]); }); });
    var left = items.filter(function (i) { return !i[1].done; }), done = items.filter(function (i) { return i[1].done; });
    left.concat(done.slice(0, 3)).forEach(function (i) {
      var li = el('li'), l = el('label'), c = el('input'), t = el('span'); c.type = 'checkbox'; c.checked = i[1].done; c.disabled = mode !== 'mine';
      t.appendChild(el('strong', '', 'Question ' + i[1].q)); t.appendChild(el('span', '', S.title(i[0]) + (i[0].series ? ', ' + i[0].series : '')));
      c.addEventListener('change', function () { i[1].done = c.checked; save(); setTimeout(draw, 350); });
      l.appendChild(c); l.appendChild(t); li.appendChild(l); over.appendChild(li);
    });
    $('over-none').hidden = items.length > 0; $('over-go').hidden = !left.length;

    var miles = $('miles'); miles.textContent = '';
    S.milestones(d).forEach(function (m) { var li = el('li', m.got ? 'got' : ''); if (m.got) li.innerHTML = TICK; li.appendChild(document.createTextNode(m.name)); if (m.note) li.title = m.note; li.appendChild(el('span', 'sr', m.got ? ', reached' : ', not yet')); miles.appendChild(li); });

    $('target').textContent = mine.target ? 'Target: ' + mine.target + '%' : 'Set a target';
    $('target').hidden = mode !== 'mine' || !n;
    add.hidden = mode === 'shared';
    $('example').hidden = mode === 'shared' || (mode === 'mine' && n > 0);
    $('example').textContent = mode === 'example' ? 'Clear the example' : 'See an example';
    $('share').disabled = !mine.papers.length; $('share-sec').hidden = mode !== 'mine';
  }

  // ---------- add or edit a paper ----------
  var dlg = $('dlg'), f = $('f').elements;
  function options(sel, list, value) { sel.textContent = ''; list.forEach(function (o) { var x = el('option', '', o[1]); x.value = o[0]; sel.appendChild(x); }); if (list.some(function (o) { return o[0] === value; })) sel.value = value; }
  function fillBoards(v) { var l = M.levels[f.level.value]; $('w-board').hidden = $('w-paper').hidden = !l; $('w-name').hidden = !!l; if (l) options(f.board, Object.keys(l.boards).map(function (b) { return [b, M.boards[b]]; }), v); }
  function fillPapers(v) { var s = M.spec(f.level.value, f.board.value); if (s) options(f.paper, s.papers.map(function (p) { return [p.name, p.name + (p.topic ? ': ' + p.topic : p.calc ? ' (calculator)' : ' (no calculator)')]; }), v); }
  function fillTotal() { var s = M.spec(f.level.value, f.board.value), p = s && s.papers.filter(function (x) { return x.name === f.paper.value; })[0]; if (p) f.total.value = p.marks; }
  f.level.addEventListener('change', function () { fillBoards(f.board.value); fillPapers(); if (f.level.value === 'x') f.total.value = ''; fillTotal(); });
  f.board.addEventListener('change', function () { fillPapers(f.paper.value); fillTotal(); });
  f.paper.addEventListener('change', fillTotal);
  (function () { var y = new Date().getFullYear(), l = $('series'); for (var i = y - 1; i >= 2017; i--) ['November ', 'June '].forEach(function (m) { if (m + i === 'June 2020' || m + i === 'June 2021') return; var o = el('option'); o.value = m + i; l.appendChild(o); }); })();

  function open(p, preset) {
    var last = mine.papers[mine.papers.length - 1] || {}, d = p || preset || last;
    editing = p || null;
    $('dlg-h').textContent = p ? 'Edit paper' : 'Add a paper'; $('f-save').textContent = p ? 'Save changes' : 'Save paper'; $('f-del').hidden = !p; $('f-err').hidden = true;
    f.level.value = M.levels[d.level] ? d.level : p ? 'x' : 'gh';
    fillBoards(d.board); fillPapers(d.paper);
    f.name.value = p && !M.levels[p.level] ? p.paper : '';
    f.series.value = p ? p.series : ''; f.score.value = p ? p.score : ''; f.total.value = ''; fillTotal(); if (p) f.total.value = p.total;
    f.how.value = p ? p.how : 'solo';
    f.unsure.value = p ? p.unsure.map(function (u) { return u.q; }).join(', ') : '';
    f.date.value = p ? p.date : M.dateKey(new Date()); f.date.max = M.dateKey(new Date()); dlg.dataset.date = f.date.value;
    dlg.showModal(); dlg.scrollTop = 0;
    if (preset) f.score.focus();
  }
  function closer(d, x) { x.addEventListener('click', function () { d.close(); }); d.addEventListener('click', function (e) { if (e.target === d) d.close(); }); }
  closer(dlg, $('dlg-x'));
  add.addEventListener('click', function () { if (mode === 'example') show('mine'); open(); });

  $('f').addEventListener('submit', function (e) {
    e.preventDefault();
    var num = function (v) { return /^\d+(\.5)?$/.test(v.trim()) ? +v : NaN; }, score = num(f.score.value), total = num(f.total.value), other = f.level.value === 'x', today = M.dateKey(new Date());
    if (!editing && f.date.value === dlg.dataset.date) f.date.value = today;        // form left open past midnight
    var bad = other && !f.name.value.trim() ? ['Give the paper a name.', f.name] : isNaN(score) ? ['Add your score as a number.', f.score] : !(total > 0) ? ['Add the total marks for the paper.', f.total]
      : score > total ? ['The score can’t be more than ' + total + '.', f.score] : !f.date.value || f.date.value > today ? ['Pick a date up to today.', f.date] : null;
    $('f-err').hidden = !bad;
    if (bad) { $('f-err').textContent = bad[0]; bad[1].focus(); return; }
    var before = S.stats(mine.papers), had = S.milestones(mine), old = editing ? editing.unsure : [];
    var qs = f.unsure.value.split(/[,;\s]+/).map(function (q) { return q.replace(/^q/i, '').slice(0, 8); }).filter(function (q, i, a) { return q && a.indexOf(q) === i; });
    var p = { id: editing ? editing.id : S.id(), date: f.date.value, level: other ? 'x' : f.level.value, board: other ? '' : f.board.value, paper: other ? f.name.value.trim() : f.paper.value, series: f.series.value.trim().replace(/^[a-z]/, function (c) { return c.toUpperCase(); }), score: score, total: total, how: f.how.value,
      unsure: qs.map(function (q) { var o = old.filter(function (u) { return u.q === q; })[0]; return { q: q, done: !!(o && o.done) }; }) };
    var fresh = !editing;
    mine.papers = S.sort(mine.papers.filter(function (x) { return x !== editing; }).concat([p]));
    save(); dlg.close(); draw();
    if (!fresh) { M.toast('Changes saved'); return; }
    var now = S.milestones(mine), won = now.filter(function (m, i) { return m.got && !(had.filter(function (h) { return h.name === m.name; })[0] || {}).got; }), pc = S.pct(p), best = before.n > 0 && pc > before.best, r = $('graph').getBoundingClientRect();
    if (best || won.length) M.celebrate({ big: best && won.length > 0, x: r.left + r.width / 2, y: Math.max(160, r.top + r.height / 2), title: best ? 'New best: ' + pc + '%' : won[won.length - 1].name, text: best ? (won.length ? 'And a milestone: ' + won[won.length - 1].name + '.' : 'That beats ' + before.best + '%.') : before.n ? 'Milestone reached.' : 'Your graph starts here.' });
    else M.toast('Paper saved');
    $('graph').scrollIntoView({ block: 'center' });
  });
  $('f-del').addEventListener('click', function () {
    var gone = editing, kept = mine.papers; dlg.close();
    mine.papers = mine.papers.filter(function (x) { return x !== gone; }); save(); draw();
    M.toast('Paper deleted', 'Undo', function () { mine.papers = kept; save(); draw(); });
  });

  // ---------- target ----------
  var tdlg = $('tdlg'); closer(tdlg, $('t-x'));
  $('target').addEventListener('click', function () { $('t-in').value = mine.target || ''; $('t-clear').hidden = !mine.target; $('t-err').hidden = true; tdlg.showModal(); $('t-in').select(); });
  $('t').addEventListener('submit', function (e) { e.preventDefault(); var v = parseInt($('t-in').value, 10); if (!(v >= 1 && v <= 100)) { $('t-err').textContent = 'Pick a number from 1 to 100.'; $('t-err').hidden = false; return; } mine.target = v; save(); tdlg.close(); draw(); });
  $('t-clear').addEventListener('click', function () { mine.target = 0; save(); tdlg.close(); draw(); });

  // ---------- example, sharing ----------
  function show(m, d) { mode = m; view = m === 'mine' ? mine : d; $('shared').hidden = m !== 'shared'; document.querySelector('.tool-top h1').textContent = m === 'shared' ? 'Shared progress' : 'Your progress'; draw(); }
  $('example').addEventListener('click', function () { if (mode === 'example') show('mine'); else show('example', S.example()); });
  $('share').addEventListener('click', function () {
    var b = this, url = location.href.split('#')[0] + '#s-' + S.encode(mine), ok = function () { b.textContent = 'Link copied'; setTimeout(function () { b.textContent = 'Copy my link'; }, 2500); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, manual); else manual();
    function manual() { var t = el('textarea'); t.value = url; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); try { if (document.execCommand('copy')) ok(); } catch (x) { /* leave the button as it was */ } t.remove(); }
  });
  function plainUrl() { try { history.replaceState(null, '', location.href.split('#')[0]); } catch (e) { location.hash = ''; } }
  function leave() { plainUrl(); show('mine'); }
  $('shared-close').addEventListener('click', leave);
  $('shared-save').addEventListener('click', function () {
    var have = {}; mine.papers.forEach(function (p) { have[p.id] = 1; });
    var extra = view.papers.filter(function (p) { return !have[p.id]; });
    mine.papers = S.sort(mine.papers.concat(extra)); if (!mine.target) mine.target = view.target;
    save(); leave(); M.toast(extra.length ? plural(extra.length, 'paper') + ' added to this device' : 'You already have all of these');
  });

  // links into this page: #add-gh-aqa-1 opens the form for that paper, #s-... shows shared scores
  function route() {
    var h = location.hash.slice(1), a = h.match(/^add-(gf|gh|al)-([a-z]+)-(\d)$/);
    if (a && M.spec(a[1], a[2])) {
      var p = M.spec(a[1], a[2]).papers.filter(function (x) { return x.name.slice(-1) === a[3]; })[0];
      plainUrl();
      if (mode !== 'mine') show('mine');
      if (p && !dlg.open) open(null, { level: a[1], board: a[2], paper: p.name });
    } else if (h.slice(0, 2) === 's-') {
      var d = S.decode(h.slice(2));
      if (d) { $('shared-p').textContent = 'These scores were shared with you. They’re not saved here yet.'; show('shared', d); }
      else { leave(); M.toast('That link is incomplete. Ask for it to be copied again.'); }
    }
  }
  window.addEventListener('hashchange', route);
  window.addEventListener('storage', function () { mine = S.load(); if (mode === 'mine') { view = mine; draw(); } });
  draw(); route();
})(window.MKM);
