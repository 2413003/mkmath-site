/* MK Math data and dates: exam boards and papers, plus when sessions happen.
   Paper formats and summer 2027 dates come from the exam boards' own specifications and timetables (checked December 2026).
   Next year: update `date` on each paper. Dates that have passed are hidden automatically. */
(function (M) {
  'use strict';

  // ---------- exam boards and papers ----------
  function papers(list) { return list.map(function (p) { return { name: p[0], calc: p[1], mins: p[2], marks: p[3], date: p[4], topic: p[5] || '' }; }); }
  var G1 = '2027-05-14', G2 = '2027-05-27', G3 = '2027-06-14', A1 = '2027-05-26', A2 = '2027-06-09', A3 = '2027-06-16';
  var three80 = papers([['Paper 1', false, 90, 80, G1], ['Paper 2', true, 90, 80, G2], ['Paper 3', true, 90, 80, G3]]);
  var eduqas = papers([['Component 1', false, 135, 120, G1], ['Component 2', true, 135, 120, G2]]);
  var AQA = 'https://www.aqa.org.uk/subjects/mathematics/', OCR = 'https://www.ocr.org.uk/qualifications/', PEARSON = 'https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html';

  M.boards = { aqa: 'AQA', edexcel: 'Edexcel', ocr: 'OCR', mei: 'OCR MEI', eduqas: 'Eduqas' };
  M.levels = {
    gf: { name: 'GCSE Foundation', tag: 'Foundation', exam: 'GCSE', grades: 'Grades 1 to 5', boards: {
      aqa: { url: AQA + 'gcse/mathematics-8300/assessment-resources', papers: three80 },
      edexcel: { url: PEARSON, papers: three80 },
      ocr: { url: OCR + 'gcse/mathematics-j560-from-2015/assessment/', papers: papers([['Paper 1', true, 90, 100, G1], ['Paper 2', false, 90, 100, G2], ['Paper 3', true, 90, 100, G3]]) },
      eduqas: { url: 'https://www.eduqas.co.uk/', papers: eduqas } } },
    gh: { name: 'GCSE Higher', tag: 'Higher', exam: 'GCSE', grades: 'Grades 4 to 9', boards: {
      aqa: { url: AQA + 'gcse/mathematics-8300/assessment-resources', papers: three80 },
      edexcel: { url: PEARSON, papers: three80 },
      ocr: { url: OCR + 'gcse/mathematics-j560-from-2015/assessment/', papers: papers([['Paper 4', true, 90, 100, G1], ['Paper 5', false, 90, 100, G2], ['Paper 6', true, 90, 100, G3]]) },
      eduqas: { url: 'https://www.eduqas.co.uk/', papers: eduqas } } },
    al: { name: 'A-level', tag: 'A-level', exam: 'A-level', grades: '', boards: {
      aqa: { url: AQA + 'a-level/mathematics-7357/assessment-resources', papers: papers([['Paper 1', true, 120, 100, A1, 'Pure'], ['Paper 2', true, 120, 100, A2, 'Pure and mechanics'], ['Paper 3', true, 120, 100, A3, 'Pure and statistics']]) },
      edexcel: { url: PEARSON, papers: papers([['Paper 1', true, 120, 100, A1, 'Pure'], ['Paper 2', true, 120, 100, A2, 'Pure'], ['Paper 3', true, 120, 100, A3, 'Statistics and mechanics']]) },
      ocr: { url: OCR + 'as-and-a-level/mathematics-a-h230-h240-from-2017/assessment/', papers: papers([['Paper 1', true, 120, 100, A1, 'Pure'], ['Paper 2', true, 120, 100, A2, 'Pure and statistics'], ['Paper 3', true, 120, 100, A3, 'Pure and mechanics']]) },
      mei: { url: OCR + 'as-and-a-level/mathematics-b-mei-h630-h640-from-2017/assessment/', papers: papers([['Paper 1', true, 120, 100, A1, 'Pure and mechanics'], ['Paper 2', true, 120, 100, A2, 'Pure and statistics'], ['Paper 3', true, 120, 75, A3, 'Pure and comprehension']]) } } }
  };
  M.spec = function (level, board) { var l = M.levels[level]; return l && l.boards[board] || null; };
  M.length = function (mins) { var h = Math.floor(mins / 60), m = mins % 60; return (h ? h + ' hour' + (h > 1 ? 's' : '') : '') + (h && m ? ' ' : '') + (m ? m + ' minutes' : ''); };

  // ---------- dates ----------
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function key(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = String(s).split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function midnight(d) { d = d || new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function daysBetween(a, b) { return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5); }
  M.DAYS = DAYS; M.MONTHS = MONTHS; M.dateKey = key; M.parseDate = parse; M.midnight = midnight; M.daysBetween = daysBetween;
  M.longDate = function (d) { return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()]; };
  M.shortDate = function (d) { return d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0, 3); };

  // The first paper still to come for an exam: { name, date, days, weeks }
  M.nextExam = function (exam, now) {
    var t0 = midnight(now), best = null;
    var list = M.levels[exam === 'GCSE' ? 'gh' : 'al'].boards.edexcel.papers;
    list.forEach(function (p) { var d = parse(p.date), n = daysBetween(t0, d); if (n > 0 && (!best || n < best.days)) best = { name: p.name, date: d, days: n, weeks: Math.floor(n / 7) }; });
    return best;
  };

  // ---------- sessions (set in config.js) ----------
  var CLOSED = { '12-24': 'Christmas Eve', '12-25': 'Christmas Day', '12-26': 'Boxing Day', '12-31': "New Year's Eve", '01-01': "New Year's Day" };
  function occurs(rule, d) {
    var k = key(d), wd = d.getDay();
    if (rule.from && k < rule.from || rule.to && k > rule.to) return false;
    if (rule.type === 'dates') return rule.dates.indexOf(k) >= 0;
    if (wd !== rule.weekday) return false;
    if (rule.type === 'weekly') return true;
    if (rule.type === 'nthWeekday') return Math.ceil(d.getDate() / 7) === rule.n;
    if (rule.type === 'lastWeekday') return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7).getMonth() !== d.getMonth();
    return false;
  }
  function clock(t) { var p = t.split(':'), h = +p[0]; return (h % 12 || 12) + ':' + p[1] + (h < 12 ? 'am' : 'pm'); }
  M.timeRange = function (s) { var a = clock(s.start), b = clock(s.end); return (a.slice(-2) === b.slice(-2) ? a.slice(0, -2) : a) + '–' + b; };
  M.live = function () { return Object.keys(M.sessions || {}).length > 0; };
  M.upcoming = function (count, now) {
    now = now || new Date();
    var out = [], d = midnight(now), time = pad(now.getHours()) + ':' + pad(now.getMinutes());
    for (var i = 0; i < 370 && out.length < count; i++, d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
      Object.keys(M.sessions).map(function (id) { return { id: id, s: M.sessions[id] }; })
        .filter(function (o) { return occurs(o.s.rule, d) && !(i === 0 && o.s.end <= time); })
        .sort(function (a, b) { return a.s.start.localeCompare(b.s.start); })
        .forEach(function (o) { out.push({ id: o.id, session: o.s, date: d, cancelled: M.cancelled[key(d) + '|' + o.id] || CLOSED[key(d).slice(5)] || '' }); });
    }
    return out.slice(0, count);
  };

  // ---------- contact ----------
  M.address = function () {
    var h = M.mail, k = parseInt(h.substr(0, 2), 16), s = '';
    for (var i = 2; i < h.length; i += 2) s += String.fromCharCode(parseInt(h.substr(i, 2), 16) ^ k);
    return s;
  };
})(window.MKM);
