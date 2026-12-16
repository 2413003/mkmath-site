/* MK Math scores: saved in this browser only. Nothing is sent anywhere.
   A paper is { id, date, level, board, paper, series, score, total, how, unsure: [{ q, done }] }
   A share link carries the scores inside the link itself (after the #, so it never reaches a server). */
(function (M) {
  'use strict';
  var KEY = 'mkmath.scores.v1';
  var S = M.store = { ok: true };

  function clean(p) {     // only keep what we understand, whatever the source
    if (!p || typeof p !== 'object') return null;
    var score = +p.score, total = +p.total, date = String(p.date || '');
    if (!(total > 0) || !(score >= 0) || score > total || !/^\d{4}-\d\d-\d\d$/.test(date)) return null;
    return { id: String(p.id || S.id()).slice(0, 24), date: date, level: M.levels[p.level] ? p.level : 'x', board: M.boards[p.board] ? p.board : '',
      paper: String(p.paper || '').slice(0, 40), series: String(p.series || '').slice(0, 40), score: score, total: total, how: p.how === 'pair' ? 'pair' : 'solo',
      unsure: (Array.isArray(p.unsure) ? p.unsure : []).slice(0, 60).map(function (u) { return { q: String(u && u.q || '').slice(0, 8), done: !!(u && u.done) }; }).filter(function (u) { return u.q; }) };
  }
  S.id = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  S.sort = function (list) { return list.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.id < b.id ? -1 : 1; }); };
  S.load = function () {
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || '{}');
      return { papers: S.sort((Array.isArray(d.papers) ? d.papers : []).map(clean).filter(Boolean)), target: +d.target > 0 && +d.target <= 100 ? +d.target : 0 };
    } catch (e) { S.ok = false; return { papers: [], target: 0 }; }
  };
  S.save = function (d) { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, papers: d.papers, target: d.target })); S.ok = true; } catch (e) { S.ok = false; } return S.ok; };

  // ---------- sums ----------
  S.pct = function (p) { return Math.round(p.score / p.total * 100); };
  S.stats = function (papers) {
    var n = papers.length, o = { n: n };
    if (!n) return o;
    var pc = papers.map(S.pct);
    o.first = pc[0]; o.latest = pc[n - 1]; o.best = Math.max.apply(null, pc); o.bestAt = pc.indexOf(o.best);
    o.change = o.latest - o.first;
    o.marks = papers.reduce(function (t, p) { return t + p.score; }, 0);
    ['solo', 'pair'].forEach(function (h) { var l = papers.filter(function (p) { return p.how === h; }); o[h + 'N'] = l.length; o[h] = l.length ? Math.round(l.reduce(function (t, p) { return t + p.score / p.total * 100; }, 0) / l.length) : null; });
    return o;
  };
  function fullSet(papers) {   // every paper of one series, e.g. AQA Higher June 2024 Papers 1, 2 and 3
    var sets = {};
    papers.forEach(function (p) { if (p.series && M.spec(p.level, p.board)) { var k = [p.level, p.board, p.series.trim().toLowerCase()].join('|'); (sets[k] = sets[k] || {})[p.paper] = 1; } });
    return Object.keys(sets).some(function (k) { var a = k.split('|'); return M.spec(a[0], a[1]).papers.every(function (x) { return sets[k][x.name]; }); });
  }
  S.milestones = function (d) {
    var s = S.stats(d.papers), n = s.n, up = n > 1 ? s.best - s.first : 0;
    var list = [['First paper', n >= 1], ['3 papers', n >= 3], ['Full set', fullSet(d.papers), 'All the papers from one exam series'], ['5 papers', n >= 5], ['10 points up', up >= 10, 'Your best is 10 points above your first'],
      ['10 papers', n >= 10], ['20 points up', up >= 20, 'Your best is 20 points above your first'], ['20 papers', n >= 20]];
    if (d.target) list.splice(4, 0, ['Target hit', n > 0 && s.best >= d.target, 'Score ' + d.target + '% or more']);
    return list.map(function (m) { return { name: m[0], got: !!m[1], note: m[2] || '' }; });
  };

  // ---------- names ----------
  S.title = function (p) {
    var l = M.levels[p.level];
    if (!l) return p.paper || 'Maths paper';
    return (M.boards[p.board] ? M.boards[p.board] + ' ' : '') + l.tag + ' ' + p.paper;
  };
  S.meta = function (p) { return (p.series ? p.series + ', ' : '') + (p.how === 'pair' ? 'in a pair' : 'on your own'); };

  // ---------- share links ----------
  S.encode = function (d) {
    var rows = d.papers.map(function (p) { return [p.date, p.level, p.board, p.paper, p.series, p.score, p.total, p.how === 'pair' ? 1 : 0, p.unsure.map(function (u) { return (u.done ? '-' : '') + u.q; }).join(','), p.id]; });
    return btoa(unescape(encodeURIComponent(JSON.stringify([1, d.target || 0, rows])))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  S.decode = function (s) {
    try {
      var a = JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))));
      if (a[0] !== 1) return null;
      var papers = a[2].map(function (r) {
        return clean({ date: r[0], level: r[1], board: r[2], paper: r[3], series: r[4], score: r[5], total: r[6], how: r[7] ? 'pair' : 'solo', id: r[9],
          unsure: String(r[8] || '').split(',').filter(Boolean).map(function (q) { return q[0] === '-' ? { q: q.slice(1), done: true } : { q: q, done: false }; }) });
      }).filter(Boolean);
      return papers.length ? { papers: S.sort(papers), target: +a[1] > 0 && +a[1] <= 100 ? +a[1] : 0 } : null;
    } catch (e) { return null; }
  };

  // ---------- example scores, always labelled as an example where they appear ----------
  S.example = function (now) {
    var t = M.midnight(now), rows = [[33, 1, 'June 2022', 0, '9,14,17,21'], [37, 2, 'June 2022', 0, '12,18'], [36, 3, 'June 2022', 0, '8,19,20'], [43, 1, 'June 2023', 0, '15'], [47, 2, 'June 2023', 1, '17,22'], [45, 3, 'June 2023', 0, '11,16,19'], [52, 1, 'November 2023', 1, '20'], [55, 2, 'November 2023', 0, '18,23']];
    return { target: 70, papers: rows.map(function (r, i) {
      return { id: 'ex' + i, date: M.dateKey(new Date(t.getFullYear(), t.getMonth(), t.getDate() - 7 * (rows.length - 1 - i) - 2)), level: 'gh', board: 'aqa', paper: 'Paper ' + r[1], series: r[2], score: r[0], total: 80, how: r[3] ? 'pair' : 'solo',
        unsure: r[4].split(',').map(function (q) { return { q: q, done: i < 5 }; }) };
    }) };
  };
})(window.MKM);
