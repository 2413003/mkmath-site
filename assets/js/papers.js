/* Find your paper: level + exam board -> the papers in the exam, and where the official past papers are. */
(function (M) {
  'use strict';
  var form = document.getElementById('picker'); if (!form) return;
  var $ = function (id) { return document.getElementById(id); }, KEY = 'mkmath.paper.v1';
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var pick = { level: 'gh', board: 'aqa' };
  try { var was = JSON.parse(localStorage.getItem(KEY) || '{}'); if (M.spec(was.level, was.board)) pick = { level: was.level, board: was.board }; } catch (e) { /* start on the default */ }

  function calculator(ok) {
    return '<svg class="c-calc" viewBox="0 0 46 56" role="img" aria-label="' + (ok ? 'Calculator allowed' : 'No calculator') + '" fill="none" stroke="#16161a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="4" width="32" height="46" rx="4"/><rect x="12.500" y="10" width="21" height="9" rx="1"/><path d="M14 27h.1M23 27h.1M32 27h.1M14 35h.1M23 35h.1M32 35h.1M14 43h.1M23 43h.1M32 43h.1" stroke-width="3.600"/>' +
      (ok ? '' : '<path d="M3 52L43 3" stroke="#fff" stroke-width="7"/><path d="M3 52L43 3" stroke="#d92b1c" stroke-width="3"/>') + '</svg>';
  }

  function draw() {
    var level = M.levels[pick.level], boards = $('boards');
    if (!level.boards[pick.board]) pick.board = 'aqa';
    form.elements.level.value = pick.level;
    boards.textContent = '';
    Object.keys(level.boards).forEach(function (b) {
      var l = el('label', 'chip'), i = el('input'); i.type = 'radio'; i.name = 'board'; i.value = b; i.checked = b === pick.board;
      l.appendChild(i); l.appendChild(el('span', '', M.boards[b])); boards.appendChild(l);
    });
    var spec = level.boards[pick.board], name = M.boards[pick.board], list = $('covers'), t0 = M.midnight(), p0 = spec.papers[0];
    list.textContent = '';
    spec.papers.forEach(function (p) {
      var li = el('li', 'cover paper'), d = M.parseDate(p.date);
      li.appendChild(el('p', 'c-top', (level.exam === 'GCSE' ? level.name : 'A-level') + ' maths'));
      li.insertAdjacentHTML('beforeend', calculator(p.calc));
      li.appendChild(el('h2', '', p.name));
      li.appendChild(el('div', 'c-rule'));
      li.appendChild(el('p', '', p.topic || (p.calc ? 'Calculator allowed' : 'No calculator')));
      li.appendChild(el('p', '', M.length(p.mins) + ', ' + p.marks + ' marks'));
      if (d >= t0) li.appendChild(el('p', 'c-date', M.longDate(d) + ' ' + d.getFullYear()));
      var a = el('a', 'link tap', 'Log a score'); a.href = '../progress/#add-' + pick.level + '-' + pick.board + '-' + p.name.replace(/\D/g, ''); a.setAttribute('aria-label', 'Log a score for ' + p.name); li.appendChild(a);
      list.appendChild(li);
    });
    var same = spec.papers.every(function (p) { return p.marks === p0.marks; }), secs = Math.round(p0.mins * 60 / p0.marks);
    $('get-h').textContent = name + ' past papers and mark schemes';
    $('get-a').textContent = 'Get ' + name + ' past papers'; $('get-a').href = spec.url;
    $('get-p').textContent = (pick.board === 'edexcel' ? 'On Pearson’s site, choose ' + (level.exam === 'GCSE' ? 'GCSE' : 'A level') + ', then Mathematics, then a series. ' : pick.board === 'eduqas' ? 'On the Eduqas site, search for GCSE Mathematics past papers. ' : '') +
      'In the real exam you get about ' + secs + ' seconds a mark' + (same ? '' : ' on ' + p0.name) + '. In a session there’s no rush.';
    try { localStorage.setItem(KEY, JSON.stringify(pick)); } catch (e) { /* fine without */ }
  }
  form.addEventListener('change', function (e) {
    pick[e.target.name] = e.target.value; draw();
    var f = form.querySelector('[name="' + e.target.name + '"]:checked'); if (f) f.focus({ preventScroll: true });
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  draw();
})(window.MKM);
