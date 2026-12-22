/* MK Math question bank for personal papers. All questions are our own, not from past papers.
   Each one is made fresh from a seed, so the same skill never comes back with the same numbers.

   ITEMS[id] = { t: topic, g: the GCSE grade it is pitched at, tier: 'f', 'h' or 'b' (both), make: function (r) }
   make returns { marks, text[], fig (svg), steps[[line, 'M1' or 'A1' or 'B1']], calc }.
   The number of steps always equals the marks, because the marks are ticked off one line at a time.
   Grades are our judgement until enough students have sat each question to measure them. */
(function () {
  'use strict';
  var old = window.MKMQuestion.bank, rng = window.MKMQuestion.rng;
  function gcd(a, b) { return b ? gcd(b, a % b) : Math.abs(a); }
  function lcm(a, b) { return a * b / gcd(a, b); }
  function T(n) { return String(Math.round(n * 1e6) / 1e6).replace('-', '−'); }
  function money(n) { return '£' + (Math.abs(n - Math.round(n)) < 1e-9 ? commas(Math.round(n)) : n.toFixed(2)); }
  function commas(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function fr(a, b) { return '<span class="fr"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function low(a, b) { var g = gcd(a, b); return b / g === 1 ? T(a / g) : fr(a / g, b / g); }
  function v(s) { return '<i>' + s + '</i>'; }
  function rt(s) { return '√<span class="rt">' + s + '</span>'; }
  function k(n, l) { return (n === 1 ? '' : n === -1 ? '−' : T(n)) + l; }                       // 1x -> x
  function pm(n, l) { return (n < 0 ? ' − ' : ' + ') + (l ? k(Math.abs(n), l) : Math.abs(n)); }   // + 3x, − 5
  function sf(n, d) { var s = n.toPrecision(d); return (/e/.test(s) ? T(+s) : s).replace('-', '−'); }          // keeps 36.0 and −0.380
  var X = v('x'), Y = v('y'), N = v('n');
  function svg(w, h, body) { return '<svg class="fig" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="Diagram, not drawn to scale">' + body + '</svg>'; }
  function tx(x, y, s, a) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || 'middle') + '">' + s + '</text>'; }
  function pa(d) { return '<path d="' + d + '"/>'; }
  var NOT = 'The diagram is not drawn to scale.';
  var NAMES = ['Amir', 'Beth', 'Chloe', 'Dev', 'Ella', 'Femi', 'Grace', 'Hassan', 'Isla', 'Jay', 'Kezia', 'Leo', 'Maya', 'Noah', 'Priya', 'Sam', 'Zara'];

  // topic: [name, strand, share of Foundation marks, share of Higher marks]. Strand totals follow the Edexcel and AQA specifications.
  var TOPICS = {
    calc: ['Fractions and decimals', 'Number', 9, 4], powers: ['Factors, powers and roots', 'Number', 9, 6], round: ['Rounding and standard form', 'Number', 7, 5],
    percent: ['Percentages', 'Ratio', 9, 7], ratio: ['Ratio', 'Ratio', 8, 6], rates: ['Speed, density and rates', 'Ratio', 5, 4], prop: ['Proportion', 'Ratio', 3, 3],
    expr: ['Expressions and formulae', 'Algebra', 6, 9], eqn: ['Equations and inequalities', 'Algebra', 6, 7], quad: ['Quadratics', 'Algebra', 1, 7], seq: ['Sequences', 'Algebra', 4, 3], graph: ['Straight-line graphs', 'Algebra', 3, 4],
    angle: ['Angles', 'Geometry', 5, 4], area: ['Area, perimeter and circles', 'Geometry', 5, 4], volume: ['Volume', 'Geometry', 2, 4], trig: ['Pythagoras and trigonometry', 'Geometry', 3, 5], similar: ['Similar shapes and vectors', 'Geometry', 0, 3],
    avg: ['Averages and data', 'Statistics', 8, 7], prob: ['Probability', 'Statistics', 7, 8]
  };

  var I = {};
  // The question-of-the-day bank, tagged.
  [['sale', 'percent', 3, 'f'], ['ratio', 'ratio', 3.5, 'f'], ['equation', 'eqn', 4, 'b'], ['speed', 'rates', 4, 'b'], ['mean', 'avg', 4, 'b'], ['rectangle', 'area', 4.5, 'b'], ['counters', 'prob', 4, 'b'], ['recipe', 'prop', 2.5, 'f'],
    ['sequence', 'seq', 4, 'f'], ['buses', 'powers', 3.5, 'f'], ['isosceles', 'angle', 2.5, 'f'], ['ladder', 'trig', 4.5, 'b']].forEach(function (x) { I[x[0]] = { t: x[1], g: x[2], tier: x[3], make: find(old.f, x[0]) }; });
  [['reverse', 'percent', 5.5, 'b'], ['tickets', 'eqn', 5, 'b'], ['quadratic', 'quad', 7, 'h'], ['interest', 'percent', 5, 'b'], ['sector', 'area', 5.5, 'h'], ['similar', 'similar', 7, 'h'], ['twoCounters', 'prob', 6, 'h'], ['quadSequence', 'seq', 6.5, 'h'],
    ['proportion', 'prop', 7, 'h'], ['line', 'graph', 5.5, 'b'], ['indices', 'powers', 7, 'h'], ['trig', 'trig', 5, 'b']].forEach(function (x) { I[x[0]] = { t: x[1], g: x[2], tier: x[3], make: find(old.h, x[0]) }; });
  function find(list, name) { return list.filter(function (f) { return f.name === name; })[0]; }
  function add(id, t, g, tier, make) { I[id] = { t: t, g: g, tier: tier, make: make }; }

  // ---------- Number ----------
  add('fracAdd', 'calc', 3.5, 'f', function (r) {
    var b, d, a, c, op, L, n; do { b = r.int(3, 9); d = r.int(3, 9); a = r.int(1, b - 1); c = r.int(1, d - 1); op = r.pick([1, -1]); L = lcm(b, d); n = a * L / b + op * c * L / d; } while (b === d || gcd(a, b) > 1 || gcd(c, d) > 1 || n <= 0 || L > 40 || n === L);
    var s = op > 0 ? ' + ' : ' − ', big = n > L;
    return { marks: 2, text: ['Work out &nbsp;' + fr(a, b) + s + fr(c, d), 'Give your answer ' + (big ? 'as a mixed number ' : '') + 'in its simplest form.'],
      steps: [[fr(a * L / b, L) + s + fr(c * L / d, L), 'M1'], ['= ' + (big ? fr(n, L) + ' = 1 ' + low(n - L, L) : fr(n, L) + (gcd(n, L) > 1 ? ' = ' + low(n, L) : '')), 'A1']] };
  });
  add('fracOf', 'calc', 2.5, 'f', function (r) {
    var f = r.pick([[3, 5], [2, 7], [5, 8], [3, 8], [4, 9], [5, 6], [2, 9], [7, 10]]), u = r.int(4, 12), n = f[1] * u, w = r.pick([['books on a shelf', 'fiction'], ['cars in a car park', 'electric'], ['people at a match', 'under 16'], ['trees in a park', 'oak']]);
    return { marks: 3, text: ['There are ' + n + ' ' + w[0] + '.', fr(f[0], f[1]) + ' of them are ' + w[1] + '.', 'Work out how many are <b>not</b> ' + w[1] + '.'],
      steps: [[n + ' ÷ ' + f[1] + ' = ' + u, 'M1'], [f[0] + ' × ' + u + ' = ' + f[0] * u, 'M1'], [n + ' − ' + f[0] * u + ' = ' + (n - f[0] * u), 'A1']] };
  });
  add('mixedDiv', 'calc', 5, 'b', function (r) {
    var w, b, a, w2, d, c, n, m; do { w = r.int(1, 3); b = r.int(3, 6); a = r.int(1, b - 1); w2 = r.int(1, 2); d = r.int(3, 8); c = r.int(1, d - 1); n = (w * b + a) * d; m = b * (w2 * d + c); } while (gcd(a, b) > 1 || gcd(c, d) > 1 || n <= m || n % m === 0 || m / gcd(n, m) > 30);
    var g = gcd(n, m), P = n / g, Q = m / g;
    return { marks: 3, text: ['Work out &nbsp;' + w + ' ' + fr(a, b) + ' ÷ ' + w2 + ' ' + fr(c, d), 'Give your answer as a mixed number in its simplest form.'],
      steps: [[fr(w * b + a, b) + ' ÷ ' + fr(w2 * d + c, d), 'M1'], [fr(w * b + a, b) + ' × ' + fr(d, w2 * d + c) + ' = ' + fr(n, m), 'M1'], ['= ' + Math.floor(P / Q) + ' ' + fr(P % Q, Q), 'A1']] };
  });
  add('decimals', 'calc', 3, 'f', function (r) {
    var a = r.int(23, 87), b = r.int(12, 48); if (a % 10 === 0) a++; if (b % 10 === 0) b++;
    return { marks: 3, text: ['Fabric costs £' + T(a / 10) + '0 a metre.', 'Work out the cost of ' + T(b / 10) + ' metres.'],
      steps: [['Works out ' + a + ' × ' + b + ' with a complete method, such as ' + a + ' × ' + (b - b % 10) + ' = ' + a * (b - b % 10) + ' and ' + a + ' × ' + b % 10 + ' = ' + a * (b % 10), 'M1'], ['= ' + a * b, 'A1'], ['Puts the decimal point back: £' + (a * b / 100).toFixed(2), 'A1']] };
  });
  add('hcf', 'powers', 4.5, 'b', function (r) {
    var c, p, q, a, b, h; do { h = r.pick([6, 10, 12, 14, 15, 18, 20]); p = r.pick([2, 3, 5, 7]); q = r.pick([2, 3, 5, 7]); a = h * p; b = h * q; } while (p === q || a > 130 || b > 130);
    function pf(n) { var o = [], d = 2; while (n > 1) { while (n % d === 0) { o.push(d); n /= d; } d++; } return o.join(' × '); }
    var w = r.pick([['pens', 'pencils', 'packs'], ['apples', 'pears', 'bags'], ['stickers', 'badges', 'party bags']]);
    return { marks: 3, text: [r.pick(NAMES) + ' has ' + a + ' ' + w[0] + ' and ' + b + ' ' + w[1] + '.', 'They are shared into identical ' + w[2] + ' with none left over.', 'Work out the greatest number of ' + w[2] + ' that can be made.'],
      steps: [[a + ' = ' + pf(a), 'M1'], [b + ' = ' + pf(b), 'M1'], ['Highest common factor = ' + pf(h) + ' = ' + h, 'A1']] };
  });
  add('indexLaws', 'powers', 5, 'b', function (r) {
    var a = r.int(3, 7), b = r.int(2, 5), c = r.int(2, 6), e = a + b - c, l = r.pick(['a', 'p', 'm', 'y']), p = r.int(2, 4), q = r.int(2, 3), n = r.pick([2, 3]);
    return { marks: 3, text: ['(a) &nbsp;Simplify &nbsp;' + fr(v(l) + '<sup>' + a + '</sup> × ' + v(l) + '<sup>' + b + '</sup>', v(l) + '<sup>' + c + '</sup>'), '(b) &nbsp;Simplify &nbsp;(' + p + X + '<sup>' + q + '</sup>)<sup>' + n + '</sup>'],
      steps: [['(a) ' + v(l) + '<sup>' + (a + b) + '</sup> ÷ ' + v(l) + '<sup>' + c + '</sup> = ' + v(l) + '<sup>' + e + '</sup>', 'B1'], ['(b) ' + p + '<sup>' + n + '</sup> = ' + Math.pow(p, n), 'M1'], [Math.pow(p, n) + X + '<sup>' + q * n + '</sup>', 'A1']] };
  });
  add('surds', 'powers', 7.5, 'h', function (r) {
    var q = r.pick([2, 3, 5, 6, 7]), a = r.int(2, 5), b; do { b = r.int(2, 6); } while (b === a); var c = r.int(1, 4), k1 = a + b;
    return { marks: 4, text: ['(a) &nbsp;Write &nbsp;' + rt(a * a * q) + ' + ' + rt(b * b * q) + '&nbsp; in the form ' + v('k') + rt(q), '(b) &nbsp;Rationalise the denominator of &nbsp;' + fr(c * q, rt(q)) + '&nbsp; and simplify.'],
      steps: [['(a) ' + rt(a * a * q) + ' = ' + a + rt(q) + ' or ' + rt(b * b * q) + ' = ' + b + rt(q), 'M1'], ['= ' + k1 + rt(q), 'A1'], ['(b) Multiplies top and bottom by ' + rt(q) + ' to get ' + fr(c * q + rt(q), q), 'M1'], ['= ' + (c === 1 ? '' : c) + rt(q), 'A1']] };
  });
  add('recurring', 'powers', 7, 'h', function (r) {
    var n; do { n = r.int(12, 95); } while (n % 11 === 0); var a = Math.floor(n / 10), b = n % 10, dt = function (x) { return '<span class="dt">' + x + '</span>'; }, dot = '0.' + dt(a) + dt(b);
    return { marks: 3, text: ['Prove algebraically that the recurring decimal &nbsp;' + dot + '&nbsp; can be written as &nbsp;' + low(n, 99)],
      steps: [['Lets ' + X + ' = ' + dot + ' and writes 100' + X + ' = ' + a + b + '.' + dt(a) + dt(b), 'M1'], ['Subtracts: 99' + X + ' = ' + n, 'M1'], [X + ' = ' + fr(n, 99) + (gcd(n, 99) > 1 ? ' = ' + low(n, 99) : ''), 'A1']] };
  });
  add('estimate', 'round', 4, 'b', function (r) {
    var A = r.int(3, 9), B = r.pick([2, 4, 5, 6, 8]), C = r.pick([0.2, 0.5, 0.4]), n = A * 10 * B / C; if (Math.abs(n - Math.round(n)) > 1e-9) { C = 0.5; n = A * 10 * B / C; }
    var a = T(A * 10 + r.pick([-1, 1]) * r.int(1, 4) + r.int(1, 9) / 10), b = T(B + r.pick([-1, 1]) * r.int(2, 19) / 100), c = T(C + r.pick([-1, 1]) * r.int(3, 19) / 1000);
    return { marks: 3, text: ['Work out an estimate for the value of &nbsp;' + fr(a + ' × ' + b, c)],
      steps: [['Rounds at least two numbers to 1 significant figure: ' + A * 10 + ', ' + B + ', ' + C, 'M1'], [fr(A * 10 * B, C) + ', and dividing by ' + C + ' is the same as multiplying by ' + T(1 / C), 'M1'], ['= ' + T(n), 'A1']] };
  });
  add('stdForm', 'round', 5.5, 'b', function (r) {
    var a, b, m, n; do { a = r.int(2, 9); b = r.int(2, 9); } while (a * b < 12 || a * b % 10 === 0); m = r.int(4, 8); n = r.int(-5, -2);
    return { marks: 2, text: ['Work out &nbsp;(' + a + ' × 10<sup>' + m + '</sup>) × (' + b + ' × 10<sup>' + T(n) + '</sup>)', 'Give your answer in standard form.'],
      steps: [[a * b + ' × 10<sup>' + (m + n) + '</sup>', 'M1'], ['= ' + T(a * b / 10) + ' × 10<sup>' + (m + n + 1) + '</sup>', 'A1']] };
  });
  add('bounds', 'round', 7, 'h', function (r) {
    var d = r.pick([120, 150, 180, 240, 260, 340]), t = r.pick([8, 9, 11, 12, 13, 15]) + r.pick([0.2, 0.4, 0.6, 0.8]), up = (d + 5) / (t - 0.05);
    return { marks: 3, calc: true, text: ['A dog runs ' + d + ' m, correct to the nearest 10 m, in ' + T(t) + ' seconds, correct to 1 decimal place.', 'Work out the upper bound for its average speed.', 'Give your answer correct to 3 significant figures.'],
      steps: [['Upper bound of distance = ' + (d + 5) + ' m', 'B1'], ['Lower bound of time = ' + T(t - 0.05) + ' s, and works out ' + (d + 5) + ' ÷ ' + T(t - 0.05), 'M1'], ['= ' + up.toPrecision(3) + ' m/s', 'A1']] };
  });

  // ---------- Ratio, proportion and rates ----------
  add('percentChange', 'percent', 4, 'b', function (r) {
    var a, p, b; do { a = r.pick([40, 50, 60, 80, 120, 150, 160, 200, 250]); p = r.pick([5, 10, 15, 20, 30, 35, 40, 45, 60]); b = a * (100 + p) / 100; } while (b % 1);
    var up = r.pick([true, false]); if (!up) b = a * (100 - p) / 100; if (b % 1) { a = 200; b = up ? 200 + 2 * p : 200 - 2 * p; }
    return { marks: 2, text: [r.pick(NAMES) + ' buys a ' + r.pick(['bike', 'phone', 'guitar', 'jacket']) + ' for ' + money(a) + ' and sells it for ' + money(b) + '.', 'Work out the percentage ' + (up ? 'profit' : 'loss') + '.'],
      steps: [[(up ? 'Profit' : 'Loss') + ' = ' + money(Math.abs(b - a)) + ', then ' + fr(Math.abs(b - a), a) + ' × 100', 'M1'], ['= ' + p + '%', 'A1']] };
  });
  add('ratioDiff', 'ratio', 4.5, 'b', function (r) {
    var a = r.int(2, 5), b = a + r.int(2, 5), c = r.int(1, 4), u = r.int(4, 15); if (gcd(gcd(a, b), c) > 1) c = 1; var n = [], i; while (n.length < 3) { i = r.pick(NAMES); if (n.indexOf(i) < 0) n.push(i); }
    if (gcd(gcd(a, b), c) > 1) b++;
    return { marks: 3, text: [n[0] + ', ' + n[1] + ' and ' + n[2] + ' share some money in the ratio ' + a + ' : ' + b + ' : ' + c + '.', n[1] + ' gets ' + money((b - a) * u) + ' more than ' + n[0] + '.', 'Work out how much money they share in total.'],
      steps: [[(b) + ' − ' + a + ' = ' + (b - a) + ' parts, so ' + (b - a) + ' parts = ' + money((b - a) * u), 'M1'], ['1 part = ' + money(u), 'M1'], [(a + b + c) + ' × ' + money(u) + ' = ' + money((a + b + c) * u), 'A1']] };
  });
  add('ratioJoin', 'ratio', 6, 'h', function (r) {
    var a, b, c, d, L, A, B, C, g; do { a = r.int(1, 5); b = r.int(2, 6); c = r.int(2, 6); d = r.int(1, 7); L = lcm(b, c); A = a * L / b; B = L; C = d * L / c; g = gcd(gcd(A, B), C); } while (b === c || gcd(a, b) > 1 || gcd(c, d) > 1 || L > 20 || g > 1);
    var u = r.int(3, 9), tot = (A + B + C) * u;
    return { marks: 4, text: ['A bag contains only red, white and blue beads.', 'red : white = ' + a + ' : ' + b + ' &nbsp;and&nbsp; white : blue = ' + c + ' : ' + d, 'There are ' + tot + ' beads in the bag. Work out how many are blue.'],
      steps: [['Makes white the same in both: ' + L, 'M1'], ['red : white : blue = ' + A + ' : ' + B + ' : ' + C, 'A1'], [tot + ' ÷ ' + (A + B + C) + ' = ' + u, 'M1'], [C + ' × ' + u + ' = ' + C * u + ' blue beads', 'A1']] };
  });
  add('twoStage', 'rates', 5, 'b', function (r) {
    var s1, t1, s2, t2, d1, d2, avg; do { s1 = r.pick([40, 50, 60, 70]); t1 = r.pick([1, 1.5, 2]); s2 = r.pick([30, 40, 50, 60, 80]); t2 = r.pick([0.5, 1, 1.5, 2]); d1 = s1 * t1; d2 = s2 * t2; avg = (d1 + d2) / (t1 + t2); } while (s1 === s2 || avg % 1);
    function h(t) { return t === 0.5 ? '30 minutes' : t === 1 ? '1 hour' : t === 1.5 ? '1 hour 30 minutes' : '2 hours'; }
    return { marks: 4, text: ['A lorry travels for ' + h(t1) + ' at ' + s1 + ' km/h.', 'It then travels ' + d2 + ' km at ' + s2 + ' km/h.', 'Work out the average speed for the whole journey.'],
      steps: [['First distance = ' + s1 + ' × ' + t1 + ' = ' + d1 + ' km', 'M1'], ['Second time = ' + d2 + ' ÷ ' + s2 + ' = ' + t2 + (t2 === 1 ? ' hour' : ' hours'), 'M1'], ['Total distance ÷ total time = ' + (d1 + d2) + ' ÷ ' + (t1 + t2), 'M1'], ['= ' + avg + ' km/h', 'A1']] };
  });
  add('density', 'rates', 6, 'h', function (r) {
    var d1, v1, d2, v2, D; do { d1 = r.pick([2, 3, 4, 5]); v1 = r.pick([20, 30, 40, 50, 60]); d2 = r.pick([6, 7, 8, 9, 10]); v2 = r.pick([20, 30, 40, 50, 60]); D = (d1 * v1 + d2 * v2) / (v1 + v2); } while ((D * 10) % 1 || v1 === v2);
    return { marks: 4, text: [v1 + ' cm³ of metal A, with density ' + d1 + ' g/cm³, is melted together with metal B.', 'The piece of metal B has a mass of ' + d2 * v2 + ' g and a density of ' + d2 + ' g/cm³.', 'Work out the density of the mixture.'],
      steps: [['Mass of A = ' + d1 + ' × ' + v1 + ' = ' + d1 * v1 + ' g', 'M1'], ['Volume of B = ' + d2 * v2 + ' ÷ ' + d2 + ' = ' + v2 + ' cm³', 'M1'], ['Total mass ÷ total volume = ' + (d1 * v1 + d2 * v2) + ' ÷ ' + (v1 + v2), 'M1'], ['= ' + T(D) + ' g/cm³', 'A1']] };
  });
  add('workers', 'prop', 4.5, 'b', function (r) {
    var a, d, b; do { a = r.int(3, 9); d = r.int(4, 14); b = r.int(2, 12); } while (a * d % b || b === a); var j = r.pick([['painters', 'paint a school'], ['builders', 'build a wall'], ['machines', 'fill an order']]);
    return { marks: 2, text: ['It takes ' + a + ' ' + j[0] + ' ' + d + ' days to ' + j[1] + '.', 'They all work at the same rate. Work out how many days it would take ' + b + ' ' + j[0] + '.'],
      steps: [[a + ' × ' + d + ' = ' + a * d + ' days of work altogether', 'M1'], [a * d + ' ÷ ' + b + ' = ' + a * d / b + ' days', 'A1']] };
  });

  // ---------- Algebra ----------
  add('factorise', 'expr', 4, 'b', function (r) {
    var f, a, b; do { f = r.int(2, 6); a = r.int(2, 7); b = r.int(2, 9); } while (gcd(a, b) > 1); var c = r.int(2, 5), d = r.int(1, 6), e = r.int(2, 4), g = r.int(1, 5);
    return { marks: 4, text: ['(a) &nbsp;Expand and simplify &nbsp;' + c + '(' + X + ' + ' + d + ') + ' + e + '(' + X + ' − ' + g + ')', '(b) &nbsp;Factorise fully &nbsp;' + f * a + X + '² + ' + f * b + X],
      steps: [['(a) ' + c + X + ' + ' + c * d + ' + ' + e + X + ' − ' + e * g, 'M1'], ['= ' + (c + e) + X + (c * d - e * g ? pm(c * d - e * g) : ''), 'A1'], ['(b) Takes out ' + f + ' or ' + X + ' or both', 'M1'], [f + X + '(' + a + X + ' + ' + b + ')', 'A1']] };
  });
  add('doubleBrackets', 'expr', 5, 'b', function (r) {
    var a = r.int(2, 9), b = r.int(1, 8); if (a === b) b = a - 1; var s = r.pick([1, -1]) * b;
    return { marks: 2, text: ['Expand and simplify &nbsp;(' + X + ' + ' + a + ')(' + X + (s < 0 ? ' − ' : ' + ') + b + ')'],
      steps: [['At least three of ' + X + '², ' + k(s, X) + ', ' + a + X + ', ' + T(a * s), 'M1'], [X + '²' + (a + s ? pm(a + s, X) : '') + pm(a * s), 'A1']] };
  });
  add('rearrange', 'expr', 5.5, 'b', function (r) {
    var a, b = r.int(2, 9), c = r.int(2, 5); do { a = r.int(2, 7); } while (gcd(a, c) > 1); var L = r.pick([['P', 't'], ['T', 'w'], ['A', 'h'], ['V', 'm']]);
    return { marks: 3, text: ['Make ' + v(L[1]) + ' the subject of the formula &nbsp;' + v(L[0]) + ' = ' + fr(a + v(L[1]) + ' − ' + b, c)],
      steps: [[c + v(L[0]) + ' = ' + a + v(L[1]) + ' − ' + b, 'M1'], [c + v(L[0]) + ' + ' + b + ' = ' + a + v(L[1]), 'M1'], [v(L[1]) + ' = ' + fr(c + v(L[0]) + ' + ' + b, a), 'A1']] };
  });
  add('rearrangeHard', 'expr', 7, 'h', function (r) {
    var a = r.int(2, 7), b = r.int(1, 8), c; do { c = r.int(2, 7); } while (c === a);
    return { marks: 4, text: ['Make ' + X + ' the subject of the formula &nbsp;' + Y + ' = ' + fr(a + X + ' + ' + b, X + ' − ' + c)],
      steps: [[Y + '(' + X + ' − ' + c + ') = ' + a + X + ' + ' + b, 'M1'], [v('xy') + ' − ' + a + X + ' = ' + b + ' + ' + c + Y, 'M1'], [X + '(' + Y + ' − ' + a + ') = ' + b + ' + ' + c + Y, 'M1'], [X + ' = ' + fr(b + ' + ' + c + Y, Y + ' − ' + a), 'A1']] };
  });
  add('proof', 'expr', 7.5, 'h', function (r) {
    var w = r.int(0, 2);
    if (w === 0) return { marks: 3, text: ['Prove algebraically that the difference between the squares of any two consecutive odd numbers is always a multiple of 8.'],
      steps: [['Writes the numbers as 2' + N + ' + 1 and 2' + N + ' + 3, or as 2' + N + ' − 1 and 2' + N + ' + 1', 'M1'], ['Expands and subtracts: (2' + N + ' + 3)² − (2' + N + ' + 1)² = 8' + N + ' + 8', 'M1'], ['= 8(' + N + ' + 1), and says this is a multiple of 8', 'A1']] };
    if (w === 1) return { marks: 3, text: ['Prove algebraically that the sum of the squares of any two consecutive integers is always odd.'],
      steps: [['Writes ' + N + '² + (' + N + ' + 1)²', 'M1'], ['= 2' + N + '² + 2' + N + ' + 1', 'M1'], ['= 2(' + N + '² + ' + N + ') + 1, and says one more than an even number is odd', 'A1']] };
    return { marks: 3, text: ['Prove that &nbsp;(3' + N + ' + 1)² − (3' + N + ' − 1)²&nbsp; is a multiple of 12, for all positive integer values of ' + N + '.'],
      steps: [['Expands one bracket: 9' + N + '² + 6' + N + ' + 1 or 9' + N + '² − 6' + N + ' + 1', 'M1'], ['Subtracts to get 12' + N, 'M1'], ['Says 12' + N + ' is 12 × an integer, so it is a multiple of 12', 'A1']] };
  });
  add('algFraction', 'expr', 8, 'h', function (r) {
    var a = r.int(2, 6), b; do { b = r.int(1, 7); } while (b === a); return { marks: 3, text: ['Simplify fully &nbsp;' + fr(X + '² + ' + (a + b) + X + ' + ' + a * b, X + '² − ' + a * a)],
      steps: [['Top = (' + X + ' + ' + a + ')(' + X + ' + ' + b + ')', 'M1'], ['Bottom = (' + X + ' + ' + a + ')(' + X + ' − ' + a + ')', 'M1'], ['= ' + fr(X + ' + ' + b, X + ' − ' + a), 'A1']] };
  });
  add('fracEquation', 'eqn', 5, 'b', function (r) {
    var c, a, x, b, n; do { c = r.int(2, 5); a = r.int(2, 5); x = r.int(2, 9); b = r.int(1, 12); n = a * x - b; } while (n <= 0 || n % c); return { marks: 3, text: ['Solve &nbsp;' + fr(a + X + ' − ' + b, c) + ' = ' + n / c],
      steps: [[a + X + ' − ' + b + ' = ' + n, 'M1'], [a + X + ' = ' + (n + b), 'M1'], [X + ' = ' + x, 'A1']] };
  });
  add('inequality', 'eqn', 4.5, 'b', function (r) {
    var a = r.int(2, 5), lo = r.int(-4, 1), hi = lo + r.int(3, 5), b = r.int(1, 7), L = a * lo + b, U = a * hi + b, list = []; for (var i = lo + 1; i <= hi; i++) list.push(T(i));
    return { marks: 3, text: [T(L) + ' &lt; ' + a + N + ' + ' + b + ' ≤ ' + U, N + ' is an integer. Write down all the possible values of ' + N + '.'],
      steps: [[T(L - b) + ' &lt; ' + a + N + ' ≤ ' + (U - b), 'M1'], [T(lo) + ' &lt; ' + N + ' ≤ ' + hi, 'M1'], [list.join(', '), 'A1']] };
  });
  add('simNonLinear', 'eqn', 8, 'h', function (r) {
    var x1, x2, m, c; do { m = r.int(1, 3); c = r.int(-4, 5); x1 = r.int(-3, 4); x2 = r.int(-2, 5); } while (x1 >= x2 || !c);   // x² + bx + e = mx + c has roots x1, x2
    var b = m - (x1 + x2), e = x1 * x2 + c;
    return { marks: 5, text: ['Solve algebraically the simultaneous equations', Y + ' = ' + X + '²' + (b ? pm(b, X) : '') + (e ? pm(e) : ''), Y + ' = ' + k(m, X) + pm(c)],
      steps: [[X + '²' + (b ? pm(b, X) : '') + (e ? pm(e) : '') + ' = ' + k(m, X) + pm(c), 'M1'], [X + '²' + (x1 + x2 ? pm(-(x1 + x2), X) : '') + (x1 * x2 ? pm(x1 * x2) : '') + ' = 0', 'M1'], [(x1 && x2 ? '(' + X + pm(-x1) + ')(' + X + pm(-x2) + ')' : X + '(' + X + pm(-(x1 || x2)) + ')') + ' = 0', 'M1'], [X + ' = ' + T(x1) + ' and ' + X + ' = ' + T(x2), 'A1'], [Y + ' = ' + T(m * x1 + c) + ' and ' + Y + ' = ' + T(m * x2 + c) + ', paired correctly', 'A1']] };
  });
  add('factorQuad', 'quad', 5.5, 'b', function (r) {
    var p, q; do { p = r.int(-8, 9); q = r.int(-8, 9); } while (!p || !q || p >= q || p + q === 0); return { marks: 3, text: ['Solve &nbsp;' + X + '²' + pm(p + q, X) + pm(p * q) + ' = 0'],
      steps: [['Finds two numbers that multiply to ' + T(p * q) + ' and add to ' + T(p + q) + ': ' + T(p) + ' and ' + T(q), 'M1'], ['(' + X + pm(p) + ')(' + X + pm(q) + ') = 0', 'A1'], [X + ' = ' + T(-p) + ' or ' + X + ' = ' + T(-q), 'A1']] };
  });
  add('formula', 'quad', 7, 'h', function (r) {
    var a, b, c, D; do { a = r.int(2, 5); b = r.int(-9, 9); c = r.int(-9, -1); D = b * b - 4 * a * c; } while (!b || Math.sqrt(D) % 1 === 0); var s = Math.sqrt(D);
    return { marks: 3, calc: true, text: ['Solve &nbsp;' + a + X + '²' + pm(b, X) + pm(c) + ' = 0', 'Give your solutions correct to 3 significant figures.'],
      steps: [['Substitutes into the formula: ' + fr(T(-b) + ' ± ' + rt((b < 0 ? '(' + T(b) + ')' : b) + '² − 4 × ' + a + ' × ' + T(c)), '2 × ' + a), 'M1'], ['= ' + fr(T(-b) + ' ± ' + rt(D), 2 * a), 'M1'], [X + ' = ' + sf((-b + s) / (2 * a), 3) + ' or ' + X + ' = ' + sf((-b - s) / (2 * a), 3), 'A1']] };
  });
  add('completeSq', 'quad', 7.5, 'h', function (r) {
    var a = r.int(2, 6), b; do { b = r.int(-15, 15); } while (!b || b === a * a); return { marks: 3, text: ['(a) &nbsp;Write &nbsp;' + X + '² − ' + 2 * a + X + pm(b) + '&nbsp; in the form (' + X + ' − ' + v('a') + ')² + ' + v('b'), '(b) &nbsp;Write down the coordinates of the turning point of the graph of &nbsp;' + Y + ' = ' + X + '² − ' + 2 * a + X + pm(b)],
      steps: [['(a) (' + X + ' − ' + a + ')²', 'M1'], ['(' + X + ' − ' + a + ')²' + pm(b - a * a), 'A1'], ['(b) (' + a + ', ' + T(b - a * a) + '), following your answer to (a)', 'B1']] };
  });
  add('nthTerm', 'seq', 3.5, 'b', function (r) {
    var d = r.int(3, 9), s = r.int(1, 12), a = []; for (var i = 0; i < 4; i++) a.push(s + i * d); var c = s - d, n = r.int(30, 60);
    return { marks: 3, text: ['Here are the first four terms of an arithmetic sequence.', '<span class="mid">' + a.join(' &nbsp; &nbsp; ') + '</span>', '(a) &nbsp;Find an expression for the ' + N + 'th term.', '(b) &nbsp;Work out the ' + n + 'th term.'.replace(/(\d)1th/, '$11st').replace(/(\d)2th/, '$12nd').replace(/(\d)3th/, '$13rd')],
      steps: [['(a) ' + d + N + ' + any number', 'M1'], [d + N + (c ? pm(c) : ''), 'A1'], ['(b) ' + d + ' × ' + n + (c ? pm(c) : '') + ' = ' + (d * n + c), 'B1']] };
  });
  add('perpendicular', 'graph', 7, 'h', function (r) {
    var m = r.int(2, 5), c = r.int(1, 8), px = m * r.int(1, 3), py = r.int(1, 9), k0 = py + px / m;
    return { marks: 3, text: ['Line <b>L</b> has equation &nbsp;' + Y + ' = ' + m + X + ' + ' + c, 'Find an equation of the line that is perpendicular to <b>L</b> and passes through the point (' + px + ', ' + py + ').'],
      steps: [['Gradient = −' + fr(1, m), 'M1'], [py + ' = −' + fr(1, m) + ' × ' + px + ' + ' + v('c'), 'M1'], [Y + ' = −' + fr(1, m) + X + ' + ' + k0, 'A1']] };
  });
  add('midpoint', 'graph', 4, 'b', function (r) {
    var x1 = r.int(-5, 2), y1 = r.int(-4, 5), dx = 2 * r.int(1, 4), m = r.int(1, 3), x2 = x1 + dx, y2 = y1 + m * dx;
    return { marks: 4, text: [v('A') + ' is the point (' + T(x1) + ', ' + T(y1) + ') and ' + v('B') + ' is the point (' + T(x2) + ', ' + T(y2) + ').', '(a) &nbsp;Work out the coordinates of the midpoint of ' + v('AB') + '.', '(b) &nbsp;Work out the gradient of ' + v('AB') + '.'],
      steps: [['(a) One coordinate correct', 'M1'], ['(' + T((x1 + x2) / 2) + ', ' + T((y1 + y2) / 2) + ')', 'A1'], ['(b) Change in ' + Y + ' ÷ change in ' + X + ' = ' + m * dx + ' ÷ ' + dx, 'M1'], ['= ' + m, 'A1']] };
  });

  // ---------- Geometry ----------
  add('polygon', 'angle', 5, 'b', function (r) {
    var n = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]), i = 180 - 360 / n; return { marks: 3, text: ['Each interior angle of a regular polygon is ' + T(i) + '°.', 'Work out the number of sides the polygon has.'],
      steps: [['Exterior angle = 180 − ' + T(i) + ' = ' + T(360 / n) + '°', 'M1'], ['360 ÷ ' + T(360 / n), 'M1'], ['= ' + n + ' sides', 'A1']] };
  });
  add('parallel', 'angle', 4.5, 'b', function (r) {
    var a = r.int(48, 74), b; do { b = r.int(38, 70); } while (Math.abs(a - b) < 5); var x = 180 - a - b;
    var f = svg(320, 170, pa('M16 40H304') + pa('M16 134H304') + pa('M160 40L74 134') + pa('M160 40L226 134') + pa('M44 34l8 6-8 6') + pa('M282 128l8 6-8 6') + tx(98, 126, a + '°') + tx(198, 62, b + '°') + tx(160, 72, v('x').replace('<i>', '<tspan font-style="italic">').replace('</i>', '</tspan>')) + tx(160, 26, 'A') + tx(66, 154, 'B') + tx(234, 154, 'C') + tx(300, 26, 'D') + tx(300, 154, 'E'));
    return { marks: 3, fig: f, text: [v('AD') + ' is parallel to ' + v('BC') + '. ' + NOT, 'Angle ' + v('ABC') + ' = ' + a + '° and angle ' + v('CAD') + ' = ' + b + '°. Work out the size of the angle marked ' + X + ', angle ' + v('BAC') + '. Give a reason for each stage of your working.'],
      steps: [['Angle ' + v('ACB') + ' = ' + b + '°', 'M1'], ['180 − ' + a + ' − ' + b + ' = ' + x + '°', 'A1'], ['Reasons: alternate angles are equal, and angles in a triangle add up to 180°', 'B1']] };
  });
  add('circleTheorem', 'angle', 7, 'h', function (r) {
    var a = r.int(28, 62), A = 2 * a;
    var f = svg(250, 230, '<circle cx="125" cy="116" r="92"/>' + pa('M125 24L62 183L125 116L188 183Z') + pa('M62 183H188') + '<circle class="dot" cx="125" cy="116" r="3"/>' + tx(125, 16, 'A') + tx(50, 200, 'B') + tx(200, 200, 'C') + tx(125, 106, 'O'));
    return { marks: 3, fig: f, text: [v('A') + ', ' + v('B') + ' and ' + v('C') + ' are points on a circle with centre ' + v('O') + '. ' + NOT, 'Angle ' + v('BAC') + ' = ' + a + '°. Work out the size of angle ' + v('OBC') + '. Give a reason for each stage of your working.'],
      steps: [['Angle ' + v('BOC') + ' = 2 × ' + a + ' = ' + A + '°', 'M1'], ['(180 − ' + A + ') ÷ 2 = ' + (180 - A) / 2 + '°', 'A1'], ['Reasons: the angle at the centre is twice the angle at the circumference, and ' + v('OB') + ' = ' + v('OC') + ' so the base angles of the isosceles triangle are equal', 'B1']] };
  });
  add('lshape', 'area', 3, 'f', function (r) {
    var W = r.int(9, 14), H = r.int(7, 12), w = r.int(3, W - 4), h = r.int(3, H - 3), A = W * h + w * (H - h), cost = r.pick([4, 6, 8, 12]);
    var f = svg(280, 180, pa('M50 20H140V100H240V160H50Z') + tx(95, 14, w + ' m') + tx(38, 94, H + ' m', 'end') + tx(145, 177, W + ' m') + tx(248, 135, h + ' m', 'start'));
    return { marks: 4, fig: f, text: ['The diagram shows the floor of a room. All the corners are right angles. ' + NOT, 'Carpet costs ' + money(cost) + ' for each square metre. Work out the cost of carpet for the whole floor.'],
      steps: [['Splits the shape and finds one area, such as ' + W + ' × ' + h + ' = ' + W * h, 'M1'], ['Finds the other: ' + w + ' × ' + (H - h) + ' = ' + w * (H - h), 'M1'], ['Multiplies the total by ' + cost + ': ' + A + ' × ' + cost, 'M1'], ['= ' + money(A * cost), 'A1']] };
  });
  add('semicircle', 'area', 5, 'b', function (r) {
    var d = r.pick([7, 9, 11, 13, 15, 17]) * 2, P = Math.PI * d / 2 + d; return { marks: 3, calc: true, text: ['A semicircle has a diameter of ' + d + ' cm.', 'Work out its perimeter. Give your answer correct to 3 significant figures.'],
      steps: [['π × ' + d + ' ÷ 2 = ' + (Math.PI * d / 2).toFixed(2) + '…', 'M1'], ['Adds the straight side: + ' + d, 'M1'], ['= ' + sf(P, 3) + ' cm', 'A1']] };
  });
  add('tank', 'volume', 4, 'b', function (r) {
    var l = r.pick([40, 50, 60, 80]), w = r.pick([20, 25, 30, 40]), h = r.pick([20, 30, 40, 50]), V = l * w * h / 1000, rate = r.pick([2, 3, 4, 5]); if (V % rate) rate = V % 5 ? V % 3 ? 2 : 3 : 5; if (V % rate) rate = 1;
    return { marks: 4, text: ['A fish tank is a cuboid measuring ' + l + ' cm by ' + w + ' cm by ' + h + ' cm.', 'It is filled with water at a rate of ' + rate + ' litre' + (rate > 1 ? 's' : '') + ' per minute.', 'Work out how long it takes to fill the empty tank. &nbsp;(1 litre = 1000 cm³)'],
      steps: [[l + ' × ' + w + ' × ' + h + ' = ' + commas(l * w * h) + ' cm³', 'M1'], ['÷ 1000 = ' + V + ' litres', 'M1'], [V + ' ÷ ' + rate, 'M1'], ['= ' + V / rate + ' minutes', 'A1']] };
  });
  add('cylinder', 'volume', 5.5, 'b', function (r) {
    var R = r.int(3, 8), h = r.int(9, 20), V = Math.PI * R * R * h; return { marks: 3, calc: true, text: ['A cylinder has a volume of ' + sf(V, 4) + ' cm³ and a radius of ' + R + ' cm.', 'Work out its height, correct to the nearest centimetre.'],
      steps: [[sf(V, 4) + ' = π × ' + R + '² × ' + v('h'), 'M1'], [v('h') + ' = ' + sf(V, 4) + ' ÷ (π × ' + R * R + ')', 'M1'], ['= ' + h + ' cm', 'A1']] };
  });
  add('coneSphere', 'volume', 7.5, 'h', function (r) {
    var R = r.pick([3, 6]), h = r.pick([4, 5, 7, 8, 10, 11]) + (R === 3 ? 0 : 1), cone = R * R * h / 3, hemi = 2 * R * R * R / 3;
    return { marks: 4, text: ['A solid is made by joining a cone to a hemisphere. Both have radius ' + R + ' cm, and the cone is ' + h + ' cm high.', 'Volume of a cone = ' + fr(1, 3) + 'π' + v('r') + '²' + v('h') + ' &nbsp; Volume of a sphere = ' + fr(4, 3) + 'π' + v('r') + '³', 'Work out the total volume of the solid. Give your answer in terms of π.'],
      steps: [['Cone = ' + fr(1, 3) + ' × π × ' + R + '² × ' + h + ' = ' + cone + 'π', 'M1'], ['Hemisphere = ' + fr(1, 2) + ' × ' + fr(4, 3) + ' × π × ' + R + '³', 'M1'], ['= ' + hemi + 'π', 'A1'], [cone + 'π + ' + hemi + 'π = ' + (cone + hemi) + 'π cm³', 'A1']] };
  });
  add('sineRule', 'trig', 7, 'h', function (r) {
    var A = r.int(38, 74), B; do { B = r.int(34, 72); } while (Math.abs(A - B) < 6); var b = r.int(7, 15), a = b * Math.sin(A * Math.PI / 180) / Math.sin(B * Math.PI / 180);
    var f = svg(270, 170, pa('M30 146L118 24L244 146Z') + tx(118, 16, 'C') + tx(18, 156, 'A') + tx(256, 156, 'B') + tx(58, 140, A + '°') + tx(208, 140, B + '°') + tx(62, 82, b + ' cm', 'end'));
    return { marks: 3, calc: true, fig: f, text: [v('ABC') + ' is a triangle. ' + NOT, 'Work out the length of ' + v('BC') + '. Give your answer correct to 3 significant figures.'],
      steps: [[fr(v('BC'), 'sin ' + A + '°') + ' = ' + fr(b, 'sin ' + B + '°'), 'M1'], [v('BC') + ' = ' + fr(b + ' × sin ' + A + '°', 'sin ' + B + '°'), 'M1'], ['= ' + a.toPrecision(3) + ' cm', 'A1']] };
  });
  add('cosineRule', 'trig', 7.5, 'h', function (r) {
    var b = r.int(6, 13), c = r.int(7, 15); if (b === c) c++; var A = r.pick([52, 58, 64, 68, 73, 76, 104, 112, 118]), a2 = b * b + c * c - 2 * b * c * Math.cos(A * Math.PI / 180);
    return { marks: 3, calc: true, text: ['In triangle ' + v('PQR') + ', ' + v('PQ') + ' = ' + c + ' cm, ' + v('PR') + ' = ' + b + ' cm and angle ' + v('QPR') + ' = ' + A + '°.', 'Work out the length of ' + v('QR') + '. Give your answer correct to 3 significant figures.'],
      steps: [[v('QR') + '² = ' + b + '² + ' + c + '² − 2 × ' + b + ' × ' + c + ' × cos ' + A + '°', 'M1'], ['= ' + sf(a2, 5) + '…', 'M1'], [v('QR') + ' = ' + Math.sqrt(a2).toPrecision(3) + ' cm', 'A1']] };
  });
  add('simTriangles', 'similar', 5.5, 'h', function (r) {
    var s, a, b, c, d; do { s = r.pick([1.5, 2, 2.5, 3]); a = r.int(4, 9); c = r.int(5, 11); } while ((a * s) % 1 || (c * s) % 1 || a === c); b = a * s; d = c * s;
    var f = svg(300, 170, pa('M20 150L62 78L118 150Z') + pa('M150 150L212 34L290 150Z') + tx(28, 108, a + ' cm', 'end').replace('x="28"', 'x="36"') + tx(69, 167, c + ' cm') + tx(170, 86, b + ' cm', 'end') + tx(220, 167, 'x'.replace('x', '<tspan font-style="italic">x</tspan> cm')));
    return { marks: 2, fig: f, text: ['The two triangles are mathematically similar. ' + NOT, 'Work out the value of ' + X + '.'],
      steps: [['Scale factor = ' + b + ' ÷ ' + a + ' = ' + s, 'M1'], [c + ' × ' + s + ' = ' + d, 'A1']] };
  });
  add('vectors', 'similar', 8, 'h', function (r) {
    var p = r.int(1, 3), q = r.int(1, 4); if (p === q) q++; var t = p + q, a = '<b>a</b>', b = '<b>b</b>', g = gcd(p, t);
    var f = svg(290, 170, pa('M30 146L150 26L262 146Z') + '<circle class="dot" cx="' + (150 + 112 * p / t) + '" cy="' + (26 + 120 * p / t) + '" r="4"/>' + tx(18, 156, 'O') + tx(150, 16, 'A') + tx(274, 156, 'B') + tx(164 + 112 * p / t, 26 + 120 * p / t, 'P', 'start') + '<text x="74" y="84" font-weight="700">2a</text><text x="146" y="164" font-weight="700">2b</text>'.replace(/2a|2b/g, function (z) { return z[1]; }));
    return { marks: 3, fig: f, text: ['<span class="vec">OA</span> = ' + a + ' and <span class="vec">OB</span> = ' + b + '. ' + v('P') + ' is the point on ' + v('AB') + ' such that ' + v('AP') + ' : ' + v('PB') + ' = ' + p + ' : ' + q + '.', 'Find <span class="vec">OP</span> in terms of ' + a + ' and ' + b + '. Give your answer in its simplest form.'],
      steps: [['<span class="vec">AB</span> = ' + b + ' − ' + a, 'M1'], ['<span class="vec">OP</span> = ' + a + ' + ' + low(p, t) + '(' + b + ' − ' + a + ')', 'M1'], ['= ' + low(q, t) + a + ' + ' + low(p, t) + b, 'A1']] };
  });

  // ---------- Statistics and probability ----------
  function table(head, rows) { return '<table class="tb"><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' + rows.map(function (x) { return '<tr>' + x.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>'; }
  add('freqMean', 'avg', 4.5, 'b', function (r) {
    var f, n, s; do { f = [0, 1, 2, 3, 4].map(function () { return r.int(1, 9); }); n = f.reduce(function (a, b) { return a + b; }, 0); s = f.reduce(function (a, b, i) { return a + b * i; }, 0); } while ((s / n * 10) % 1 || n % 5);
    var w = r.pick([['Goals scored', 'football matches'], ['Number of pets', 'families'], ['Late trains', 'days']]);
    return { marks: 3, text: ['The table gives information about ' + n + ' ' + w[1] + '.', table([w[0], 'Frequency'], f.map(function (x, i) { return [i, x]; })), 'Work out the mean.'],
      steps: [['Multiplies each pair: ' + f.map(function (x, i) { return i * x; }).join(' + ') + ' = ' + s, 'M1'], [s + ' ÷ ' + n, 'M1'], ['= ' + T(s / n), 'A1']] };
  });
  add('range', 'avg', 2.5, 'f', function (r) {
    var a = [], x; while (a.length < 7) { x = r.int(3, 30); if (a.indexOf(x) < 0) a.push(x); } var s = a.slice().sort(function (p, q) { return p - q; });
    return { marks: 3, text: ['Here are the ages, in years, of seven people.', '<span class="mid">' + a.join(' &nbsp; &nbsp;') + '</span>', '(a) &nbsp;Work out the range.', '(b) &nbsp;Find the median.'],
      steps: [['(a) ' + s[6] + ' − ' + s[0] + ' = ' + (s[6] - s[0]), 'B1'], ['(b) Puts them in order: ' + s.join(', '), 'M1'], [String(s[3]), 'A1']] };
  });
  add('groupMeans', 'avg', 6, 'h', function (r) {
    var n1, n2, m1, m, tot, m2; do { n1 = r.pick([10, 12, 15, 18, 20]); n2 = r.pick([8, 10, 12, 14, 15]); m = r.int(52, 72); m1 = r.int(45, 75); tot = (n1 + n2) * m; m2 = (tot - n1 * m1) / n2; } while (m2 % 1 || m1 === m || m2 < 35 || m2 > 90 || n1 === n2);
    return { marks: 3, text: ['There are ' + n1 + ' girls and ' + n2 + ' boys in a class. They all sit a test.', 'The mean mark for the whole class is ' + m + '. The mean mark for the girls is ' + m1 + '.', 'Work out the mean mark for the boys.'],
      steps: [['Whole class total = ' + (n1 + n2) + ' × ' + m + ' = ' + tot, 'M1'], ['Boys’ total = ' + tot + ' − ' + n1 + ' × ' + m1 + ' = ' + (tot - n1 * m1), 'M1'], ['÷ ' + n2 + ' = ' + m2, 'A1']] };
  });
  add('spinner', 'prob', 3.5, 'f', function (r) {
    var a = r.pick([0.1, 0.15, 0.2, 0.25]), b = r.pick([0.3, 0.35, 0.2]), left = Math.round((1 - a - b) * 100) / 100, half = left / 2, n = r.pick([80, 120, 200, 400]);
    return { marks: 4, text: ['The table shows the probabilities for a biased spinner. Orange and pink are equally likely.', '<table class="tb"><tr><th>Colour</th><td>Green</td><td>Yellow</td><td>Orange</td><td>Pink</td></tr><tr><th>Probability</th><td>' + T(a) + '</td><td>' + T(b) + '</td><td></td><td></td></tr></table>', '(a) &nbsp;Work out the probability that the spinner lands on pink.', '(b) &nbsp;It is spun ' + n + ' times. Work out an estimate for the number of times it lands on green.'],
      steps: [['(a) 1 − ' + T(a) + ' − ' + T(b) + ' = ' + T(left), 'M1'], ['÷ 2 = ' + T(half), 'A1'], ['(b) ' + T(a) + ' × ' + n, 'M1'], ['= ' + T(a * n), 'A1']] };
  });
  add('venn', 'prob', 5, 'b', function (r) {
    var both = r.int(4, 12), a = r.int(6, 20), b = r.int(5, 18), no = r.int(3, 11), n = a + b + both + no; return { marks: 4, text: [n + ' students were asked if they study French or Spanish.', (a + both) + ' study French, ' + (b + both) + ' study Spanish and ' + both + ' study both.', '(a) &nbsp;Draw a Venn diagram to show this information.', '(b) &nbsp;One of the students who studies French is picked at random. Find the probability that they also study Spanish.'],
      steps: [['(a) ' + both + ' in the overlap', 'B1'], [a + ' in French only and ' + b + ' in Spanish only', 'B1'], [no + ' outside both circles', 'B1'], ['(b) ' + fr(both, a + both) + (gcd(both, a + both) > 1 ? ', or ' + low(both, a + both) : ''), 'B1']] };
  });
  add('tree', 'prob', 6.5, 'h', function (r) {
    var a = r.pick([2, 3, 4, 6, 7]), p = r.pick([7, 8, 9]), q = r.pick([3, 4, 5, 6]), top = a * p + (10 - a) * q;
    return { marks: 4, text: ['The probability that it rains on any day is ' + a / 10 + '.', 'If it rains, the probability that ' + r.pick(NAMES) + ' is late is ' + p / 10 + '. If it does not rain, it is ' + q / 10 + '.', 'Work out the probability of being <b>on time</b> on a day picked at random.'],
      steps: [['Rain and on time: ' + a / 10 + ' × ' + T(1 - p / 10) + ' = ' + T(a * (10 - p) / 100), 'M1'], ['No rain and on time: ' + T(1 - a / 10) + ' × ' + T(1 - q / 10) + ' = ' + T((10 - a) * (10 - q) / 100), 'M1'], ['Adds them', 'M1'], ['= ' + T(1 - top / 100), 'A1']] };
  });

  // ---------- Foundation, grades 1 to 3 ----------
  add('orderDec', 'calc', 1.5, 'f', function (r) {
    var w = r.int(0, 6), d = r.int(2, 8), a = [w + d / 10, w + d / 100, w + d / 10 + r.int(1, 9) / 100, w + (d - 1) / 10 + r.int(1, 9) / 100, w + d / 1000].map(T), m = a.slice(); for (var i = 4; i > 0; i--) { var j = r.int(0, i), t = m[i]; m[i] = m[j]; m[j] = t; }
    return { marks: 1, text: ['Write these numbers in order of size. Start with the smallest.', '<span class="mid">' + m.join(' &nbsp; &nbsp;') + '</span>'], steps: [[a.sort(function (x, y) { return x - y; }).join(', &nbsp;'), 'B1']] };
  });
  add('change', 'calc', 1.5, 'f', function (r) {
    var a = r.int(3, 6), p = r.pick([85, 95, 120, 135, 145]), b = r.int(2, 4), q = r.pick([60, 75, 110, 125]), t = a * p + b * q, n = t < 1000 ? 1000 : 2000;
    return { marks: 3, text: [r.pick(NAMES) + ' buys ' + a + ' pens at £' + (p / 100).toFixed(2) + ' each and ' + b + ' notebooks at £' + (q / 100).toFixed(2) + ' each, and pays with a £' + n / 100 + ' note.', 'Work out how much change there should be.'],
      steps: [[a + ' × £' + (p / 100).toFixed(2) + ' = £' + (a * p / 100).toFixed(2) + ' or ' + b + ' × £' + (q / 100).toFixed(2) + ' = £' + (b * q / 100).toFixed(2), 'M1'], ['Adds them, £' + (t / 100).toFixed(2) + ', and takes the total from £' + n / 100, 'M1'], ['= £' + ((n - t) / 100).toFixed(2), 'A1']] };
  });
  add('factorsList', 'powers', 2, 'f', function (r) {
    var n = r.pick([12, 16, 18, 20, 24, 28, 30]), f = []; for (var i = 1; i <= n; i++) if (n % i === 0) f.push(i); var c = r.pick([2, 3, 4, 5]), q = r.pick([36, 49, 64, 81, 100, 121, 144]);
    return { marks: 4, text: ['(a) &nbsp;Write down all the factors of ' + n + '.', '(b) &nbsp;Work out the value of &nbsp;' + c + '<sup>3</sup>', '(c) &nbsp;Work out the value of &nbsp;' + rt(q)],
      steps: [['(a) At least four correct factors and no more than one wrong', 'M1'], [f.join(', '), 'A1'], ['(b) ' + c + ' × ' + c + ' × ' + c + ' = ' + c * c * c, 'B1'], ['(c) ' + Math.sqrt(q), 'B1']] };
  });
  add('rounding', 'round', 2, 'f', function (r) {
    var n = r.int(12, 98) * 1000 + r.int(101, 989), d = r.int(2, 9) + r.int(101, 989) / 1000; if (T(d).length < 5) d += 0.001;
    return { marks: 3, text: ['(a) &nbsp;Round ' + commas(n) + ' to the nearest thousand.', '(b) &nbsp;Round ' + T(d) + ' to 1 decimal place.', '(c) &nbsp;Write down the value of the 3 in &nbsp;' + commas(r.int(2, 9) * 10000 + 3000 + r.int(1, 2) * 100 + r.int(4, 9) * 10 + r.int(4, 9))],
      steps: [['(a) ' + commas(Math.round(n / 1000) * 1000), 'B1'], ['(b) ' + (Math.round(d * 10) / 10).toFixed(1), 'B1'], ['(c) 3 thousands, or 3000', 'B1']] };
  });
  add('easyPercent', 'percent', 2, 'f', function (r) {
    var n = 20 * r.int(3, 16), p = r.pick([5, 15, 30, 60, 70, 35]), x = r.pick([[1, 4, 25], [3, 4, 75], [1, 5, 20], [2, 5, 40], [3, 10, 30], [7, 10, 70]]);
    return { marks: 3, text: ['(a) &nbsp;Write ' + fr(x[0], x[1]) + ' as a percentage.', '(b) &nbsp;Work out ' + p + '% of ' + n + '.'],
      steps: [['(a) ' + x[2] + '%', 'B1'], ['(b) 10% = ' + T(n / 10) + ', then builds up to ' + p + '%', 'M1'], ['= ' + T(n * p / 100), 'A1']] };
  });
  add('simplifyRatio', 'ratio', 2, 'f', function (r) {
    var a, b, c = r.pick([4, 5, 6, 8]); do { a = r.int(2, 7); b = r.int(2, 9); } while (gcd(a, b) > 1); var g = a * c, h = b * c;
    return { marks: 3, text: ['There are ' + g + ' boys and ' + h + ' girls in a club.', '(a) &nbsp;Write the ratio of boys to girls in its simplest form.', '(b) &nbsp;Write down the fraction of the club who are girls. Give your answer in its simplest form.'],
      steps: [['(a) ' + a + ' : ' + b, 'B1'], ['(b) ' + fr(h, g + h) + ', or any equivalent fraction', 'M1'], ['= ' + low(h, g + h), 'A1']] };
  });
  add('units', 'rates', 2, 'f', function (r) {
    var km = r.int(21, 89) / 10, st = r.int(7, 8), m1 = r.pick([25, 35, 40, 50]), d = r.pick([95, 105, 110, 125, 140]);
    return { marks: 3, text: ['(a) &nbsp;Change ' + T(km) + ' km to metres.', '(b) &nbsp;A film starts at ' + st + '.' + m1 + ' pm and lasts for ' + d + ' minutes. What time does it finish?'],
      steps: (function () { var E = st * 60 + m1 + d; return [['(a) ' + commas(km * 1000) + ' m', 'B1'], ['(b) ' + d + ' minutes = ' + Math.floor(d / 60) + ' hour' + (d >= 120 ? 's ' : ' ') + d % 60 + ' minutes', 'M1'], [Math.floor(E / 60) + '.' + ('0' + E % 60).slice(-2) + ' pm', 'A1']]; })() };
  });
  add('substitute', 'expr', 2.5, 'f', function (r) {
    var a = r.int(3, 7), b = r.int(2, 6), p = r.int(2, 6), q = r.int(-5, -1), c = r.int(4, 9), d = r.int(1, 3), e = r.int(2, 6);
    return { marks: 4, text: ['(a) &nbsp;Simplify &nbsp;' + c + v('a') + ' + ' + e + v('b') + ' − ' + k(d, v('a')) + ' + ' + b + v('b'), '(b) &nbsp;' + v('p') + ' = ' + p + ' and ' + v('q') + ' = ' + T(q) + '. Work out the value of &nbsp;' + a + v('p') + ' + ' + b + v('q')],
      steps: [['(a) ' + (c - d) + v('a') + ' or ' + (e + b) + v('b'), 'M1'], [(c - d) + v('a') + ' + ' + (e + b) + v('b'), 'A1'], ['(b) ' + a + ' × ' + p + ' + ' + b + ' × ' + T(q) + ' = ' + a * p + ' − ' + -b * q, 'M1'], ['= ' + T(a * p + b * q), 'A1']] };
  });
  add('oneStep', 'eqn', 2, 'f', function (r) {
    var a = r.int(3, 9), x = r.int(3, 12), b = r.int(5, 19), y = r.int(4, 20), c = r.int(2, 6), z = r.int(2, 9), d = r.int(1, 9);
    return { marks: 4, text: ['(a) &nbsp;Solve &nbsp;' + a + X + ' = ' + a * x, '(b) &nbsp;Solve &nbsp;' + X + ' − ' + b + ' = ' + y, '(c) &nbsp;Solve &nbsp;' + c + X + ' + ' + d + ' = ' + (c * z + d)],
      steps: [['(a) ' + X + ' = ' + x, 'B1'], ['(b) ' + X + ' = ' + (y + b), 'B1'], ['(c) ' + c + X + ' = ' + c * z, 'M1'], [X + ' = ' + z, 'A1']] };
  });
  add('nextTerm', 'seq', 1.5, 'f', function (r) {
    var d = r.int(3, 9), s = r.int(20, 60) + 4 * d, k1 = r.pick([1, -1]), a = [0, 1, 2, 3].map(function (i) { return s + k1 * d * i; });
    return { marks: 2, text: ['Here are the first four terms of a sequence.', '<span class="mid">' + a.join(' &nbsp; &nbsp; ') + '</span>', '(a) &nbsp;Write down the next term.', '(b) &nbsp;Explain how you found it.'], steps: [['(a) ' + (s + 4 * k1 * d), 'B1'], ['(b) ' + (k1 > 0 ? 'Adds ' : 'Takes away ') + d + ' each time', 'B1']] };
  });
  add('lineAngles', 'angle', 1.5, 'f', function (r) {
    var a = r.int(38, 142), p = r.int(80, 130), q = r.int(60, 110), f = svg(280, 110, pa('M20 88H260') + pa('M130 88L' + (a > 90 ? 82 : 184) + ' 18') + tx(a > 90 ? 160 : 176, 76, (a > 90 ? a : a) + '°') + tx(a > 90 ? 92 : 104, 76, '<tspan font-style="italic">x</tspan>'));
    return { marks: 3, fig: f, text: ['(a) &nbsp;The angles are on a straight line. ' + NOT + ' Work out the size of angle ' + X + '.', '(b) &nbsp;Two angles of a triangle are ' + Math.round(p / 2) + '° and ' + Math.round(q / 2) + '°. Work out the third angle.'],
      steps: [['(a) 180 − ' + a + ' = ' + (180 - a) + '°', 'B1'], ['(b) 180 − ' + Math.round(p / 2) + ' − ' + Math.round(q / 2), 'M1'], ['= ' + (180 - Math.round(p / 2) - Math.round(q / 2)) + '°', 'A1']] };
  });
  add('bag', 'prob', 1.5, 'f', function (r) {
    var a = r.int(2, 6), b = r.int(1, 5), c = r.int(2, 7), n = a + b + c; return { marks: 3, text: ['There are ' + a + ' red, ' + b + ' green and ' + c + ' blue sweets in a bag. One is taken at random.', '(a) &nbsp;Write down the probability that it is red.', '(b) &nbsp;Work out the probability that it is <b>not</b> green.', '(c) &nbsp;Write down the probability that it is yellow.'],
      steps: [['(a) ' + fr(a, n), 'B1'], ['(b) ' + fr(a + c, n), 'B1'], ['(c) 0', 'B1']] };
  });
  add('modeMean', 'avg', 2, 'f', function (r) {
    var m, a; do { m = r.int(4, 12); a = [0, 0, 0, 0].map(function () { return r.int(2, 16); }); a.push(5 * m - a[0] - a[1] - a[2] - a[3]); } while (a[4] < 1 || a[4] > 18); a[4] = 5 * m - a[0] - a[1] - a[2] - a[3];
    return { marks: 2, text: ['Here are five numbers.', '<span class="mid">' + a.join(' &nbsp; &nbsp;') + '</span>', 'Work out the mean.'], steps: [[a.join(' + ') + ' = ' + 5 * m + ', then ÷ 5', 'M1'], ['= ' + m, 'A1']] };
  });
  add('perimeterTiles', 'area', 2, 'f', function (r) {
    var l = r.int(6, 14), w = r.int(3, 9); if (w >= l) w = l - 2; return { marks: 3, text: ['A rectangle is ' + l + ' cm long and ' + w + ' cm wide.', '(a) &nbsp;Work out its perimeter.', '(b) &nbsp;Work out its area. Include the units.'],
      steps: [['(a) 2 × ' + l + ' + 2 × ' + w + ' = ' + 2 * (l + w) + ' cm', 'B1'], ['(b) ' + l + ' × ' + w + ' = ' + l * w, 'B1'], ['cm²', 'B1']] };
  });

  function build(id, seed) { var q = I[id].make(rng(seed)); q.id = id; q.seed = seed; q.topic = I[id].t; q.g = I[id].g; q.calc = !!q.calc; return q; }
  window.BANK = { topics: TOPICS, items: I, build: build };
})();
