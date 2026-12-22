/* MK Math question of the day: exam-style questions with fresh numbers every day.
   MKMQuestion(tier, date) returns the same question for everyone on that day.
   tier: 'f' (Foundation) or 'h' (Higher).

   Each question: { id, marks, text[], pre, post, ans, tol, frac, calc, hint, steps[[line, mark]], show }
   The number of steps that carry a mark always equals `marks`. All questions are our own, not from past papers. */
(function () {
  'use strict';

  function rng(seed) {
    var t = seed >>> 0;
    function next() { t = (t + 0x6D2B79F5) >>> 0; var r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }
    return {
      int: function (a, b) { return a + Math.floor(next() * (b - a + 1)); },
      pick: function (list) { return list[Math.floor(next() * list.length)]; }
    };
  }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function lcm(a, b) { return a * b / gcd(a, b); }
  function tidy(n) { return String(Math.round(n * 1e6) / 1e6); }                 // 0.30000000000000004 -> 0.3
  function money(n) { return '£' + (Math.abs(n - Math.round(n)) < 1e-9 ? Math.round(n) : n.toFixed(2)); }
  function commas(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function term(k, letter) { return (k === 1 ? '' : k) + letter; }               // 1x -> x
  function multiples(n, upTo) { var out = []; for (var i = n; i <= upTo; i += n) out.push(i); return out.join(', '); }
  var X = '<i>x</i>', Y = '<i>y</i>', N = '<i>n</i>', K = '<i>k</i>';

  var NAMES = ['Amir', 'Beth', 'Chloe', 'Dev', 'Ella', 'Femi', 'Grace', 'Hassan', 'Isla', 'Jay', 'Kezia', 'Leo', 'Maya', 'Noah', 'Priya', 'Sam', 'Zara'];

  // ---------- Foundation ----------
  var F = [
    function sale(r) {
      var item = r.pick(['coat', 'pair of trainers', 'desk', 'guitar', 'tent', 'skateboard']);
      var p = r.pick([40, 60, 80, 120, 140, 160, 180, 200, 240]), d = r.pick([15, 20, 25, 30, 35, 40, 45]), cut = p * d / 100;
      return { marks: 2, p: [p, d], text: ['A ' + item + ' costs ' + money(p) + '.', 'In a sale, the price is reduced by ' + d + '%.', 'Work out the sale price.'],
        pre: '£', post: '', ans: p - cut, hint: 'Find ' + d + '% of ' + money(p) + ' first. You can build it from 10% and 5%.',
        steps: [[d + '% of ' + money(p) + ' = ' + money(cut), 'M1'], [money(p) + ' − ' + money(cut) + ' = ' + money(p - cut), 'A1']] };
    },
    function ratio(r) {
      var q = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 4], [3, 7], [5, 7]]), k = r.int(6, 15), n = q[0] + q[1], first = r.int(0, 1);
      var a = r.pick(NAMES), b = a; while (b === a) b = r.pick(NAMES);
      var part = q[first], who = first ? b : a;
      return { marks: 2, p: [q[0], q[1], k, first], text: [a + ' and ' + b + ' share ' + money(k * n) + ' in the ratio ' + q[0] + ' : ' + q[1] + '.', 'Work out how much ' + who + ' gets.'],
        pre: '£', post: '', ans: part * k, hint: 'How many equal parts are there altogether?',
        steps: [[q[0] + ' + ' + q[1] + ' = ' + n + ' parts, so 1 part = ' + money(k * n) + ' ÷ ' + n + ' = ' + money(k), 'M1'], [part + ' × ' + money(k) + ' = ' + money(part * k), 'A1']] };
    },
    function equation(r) {
      var c = r.int(2, 4), a = c + r.int(2, 5), x = r.int(2, 9), b = r.int(1, 12), d = (a - c) * x + b;
      return { marks: 3, p: [a, b, c, d], text: ['Solve &nbsp; ' + a + X + ' + ' + b + ' = ' + c + X + ' + ' + d],
        pre: X + ' =', post: '', ans: x, hint: 'Get all the ' + X + ' terms on one side first.',
        steps: [['Take ' + c + 'x from both sides: ' + (a - c) + 'x + ' + b + ' = ' + d, 'M1'], ['Take ' + b + ' from both sides: ' + (a - c) + 'x = ' + (d - b), 'M1'], ['Divide by ' + (a - c) + ': x = ' + x, 'A1']] };
    },
    function speed(r) {
      var t = r.pick([[0.75, '45 minutes'], [1.25, '1 hour 15 minutes'], [1.5, '1 hour 30 minutes'], [1.75, '1 hour 45 minutes'], [2.25, '2 hours 15 minutes'], [2.5, '2 hours 30 minutes']]);
      var s = r.pick([40, 48, 52, 56, 60, 64, 72, 80, 84, 88, 96]), d = s * t[0], what = r.pick(['train', 'coach', 'car']);
      return { marks: 3, p: [d, t[0]], text: ['A ' + what + ' travels ' + d + ' km in ' + t[1] + '.', 'Work out its average speed in km/h.'],
        pre: '', post: 'km/h', ans: s, hint: 'Write the time in hours, as a decimal.',
        steps: [[t[1] + ' = ' + t[0] + ' hours', 'M1'], ['Speed = distance ÷ time = ' + d + ' ÷ ' + t[0], 'M1'], ['= ' + s + ' km/h', 'A1']] };
    },
    function mean(r) {
      var m, a, sum, e;
      do { m = r.int(8, 20); a = [0, 0, 0, 0].map(function () { return r.int(m - 6, m + 6); }); sum = a[0] + a[1] + a[2] + a[3]; e = 5 * m - sum; } while (e < 1 || e > 2 * m || a.indexOf(e) >= 0);
      return { marks: 3, p: [m, a], text: ['The mean of five numbers is ' + m + '.', 'Four of the numbers are ' + a[0] + ', ' + a[1] + ', ' + a[2] + ' and ' + a[3] + '.', 'Work out the fifth number.'],
        pre: '', post: '', ans: e, hint: 'What must all five numbers add up to?',
        steps: [['All five add up to 5 × ' + m + ' = ' + 5 * m, 'M1'], [a.join(' + ') + ' = ' + sum, 'M1'], [5 * m + ' − ' + sum + ' = ' + e, 'A1']] };
    },
    function rectangle(r) {
      var k = r.int(2, 4), w = r.int(4, 12), P = 2 * (k + 1) * w, word = { 2: 'twice', 3: 'three times', 4: 'four times' }[k];
      return { marks: 3, p: [k, P], text: ['The length of a rectangle is ' + word + ' its width.', 'The perimeter of the rectangle is ' + P + ' cm.', 'Work out the area of the rectangle.'],
        pre: '', post: 'cm²', ans: w * k * w, hint: 'Call the width w. What is the perimeter in terms of w?',
        steps: [['Width w, length ' + k + 'w, so the perimeter is ' + 2 * (k + 1) + 'w', 'M1'], [2 * (k + 1) + 'w = ' + P + ', so w = ' + w, 'M1'], ['Area = ' + w + ' × ' + k * w + ' = ' + w * k * w + ' cm²', 'A1']] };
    },
    function counters(r) {
      var a = r.pick([20, 25, 30, 35, 40, 45]), b = r.pick([10, 15, 20, 25, 30]), g = 100 - a - b, n = 20 * r.int(1, 10);
      return { marks: 3, p: [a, b, n], text: ['A bag contains only red, blue and green counters.', 'The probability of taking a red counter is ' + tidy(a / 100) + ' and the probability of taking a blue counter is ' + tidy(b / 100) + '.', 'There are ' + n + ' counters in the bag. How many are green?'],
        pre: '', post: 'counters', ans: n * g / 100, hint: 'The three probabilities add up to 1.',
        steps: [['1 − ' + tidy(a / 100) + ' − ' + tidy(b / 100) + ' = ' + tidy(g / 100), 'M1'], [tidy(g / 100) + ' × ' + n, 'M1'], ['= ' + n * g / 100 + ' green counters', 'A1']] };
    },
    function recipe(r) {
      var a = r.pick([4, 6, 8, 10, 12]), q = r.pick([15, 20, 25, 30, 35, 40, 45, 50]), b = a; while (b === a) b = r.int(3, 20);
      var what = r.pick(['flour', 'rice', 'pasta', 'potatoes']);
      return { marks: 2, p: [a, q, b], text: ['A recipe for ' + a + ' people uses ' + a * q + ' g of ' + what + '.', 'Work out how much is needed for ' + b + ' people.'],
        pre: '', post: 'g', ans: q * b, hint: 'Work out the amount for 1 person.',
        steps: [[a * q + ' ÷ ' + a + ' = ' + q + ' g for each person', 'M1'], [q + ' × ' + b + ' = ' + q * b + ' g', 'A1']] };
    },
    function sequence(r) {
      var a = r.int(3, 9), b = r.int(1, a - 1), n = r.int(12, 30), v = a * n - b;
      return { marks: 2, p: [a, b, v], text: ['The ' + N + 'th term of a sequence is ' + a + N + ' − ' + b + '.', 'One of the terms is ' + v + '. Which term is it?'],
        pre: N + ' =', post: '', ans: n, hint: 'Set ' + a + N + ' − ' + b + ' equal to ' + v + '.',
        steps: [[a + 'n − ' + b + ' = ' + v + ', so ' + a + 'n = ' + (v + b), 'M1'], ['n = ' + (v + b) + ' ÷ ' + a + ' = ' + n, 'A1']] };
    },
    function buses(r) {
      var q = r.pick([[12, 18], [8, 12], [10, 15], [12, 20], [9, 12], [15, 20], [6, 8], [14, 21], [10, 12], [16, 24]]), L = lcm(q[0], q[1]);
      return { marks: 3, p: q, text: ['One bus leaves a station every ' + q[0] + ' minutes. Another leaves every ' + q[1] + ' minutes.', 'They both leave at 9 am.', 'How many minutes later do they next leave at the same time?'],
        pre: '', post: 'minutes', ans: L, hint: 'List the multiples of each number until one matches.',
        steps: [['Multiples of ' + q[0] + ': ' + multiples(q[0], L), 'M1'], ['Multiples of ' + q[1] + ': ' + multiples(q[1], L), 'M1'], ['First match is ' + L + ', so ' + L + ' minutes', 'A1']] };
    },
    function isosceles(r) {
      var t = 2 * r.int(10, 70); if (t === 60) t = 64;
      return { marks: 2, p: [t], text: ['<i>ABC</i> is an isosceles triangle with <i>AB</i> = <i>AC</i>.', 'Angle <i>BAC</i> = ' + t + '°.', 'Work out the size of angle <i>ABC</i>.'],
        pre: '', post: '°', ans: (180 - t) / 2, hint: 'Angles <i>ABC</i> and <i>ACB</i> are equal.',
        steps: [['180 − ' + t + ' = ' + (180 - t), 'M1'], [(180 - t) + ' ÷ 2 = ' + (180 - t) / 2 + '°', 'A1']] };
    },
    function ladder(r) {
      var q = r.pick([[2.5, 6, 6.5], [1.5, 2, 2.5], [3, 4, 5], [2, 4.8, 5.2], [1.4, 4.8, 5], [2.1, 2.8, 3.5], [1.6, 3, 3.4], [1.8, 2.4, 3]]);
      var c2 = tidy(q[2] * q[2]), a2 = tidy(q[0] * q[0]), d = tidy(q[2] * q[2] - q[0] * q[0]);
      return { marks: 3, p: q, text: ['A ladder ' + q[2] + ' m long leans against a vertical wall.', 'The foot of the ladder is ' + q[0] + ' m from the wall, on level ground.', 'How far up the wall does the ladder reach?'],
        pre: '', post: 'm', ans: q[1], calc: true, hint: 'Sketch it. The ladder is the hypotenuse of a right-angled triangle.',
        steps: [[q[2] + '² − ' + q[0] + '² = ' + c2 + ' − ' + a2 + ' = ' + d, 'M1'], ['Height = square root of ' + d, 'M1'], ['= ' + q[1] + ' m', 'A1']] };
    }
  ];

  // ---------- Higher ----------
  var H = [
    function reverse(r) {
      var item = r.pick(['bike', 'tablet', 'sofa', 'camera', 'games console', 'keyboard']), d = r.pick([15, 20, 25, 30, 35, 40]), o = 20 * r.int(6, 24), s = o * (100 - d) / 100;
      return { marks: 3, p: [d, s], text: ['In a sale, all prices are reduced by ' + d + '%.', 'The sale price of a ' + item + ' is ' + money(s) + '.', 'Work out its price before the sale.'],
        pre: '£', post: '', ans: o, calc: true, hint: money(s) + ' is not 100% of the original price. What percentage is it?',
        steps: [['100% − ' + d + '% = ' + (100 - d) + '%, so ' + money(s) + ' is ' + (100 - d) + '% of it', 'M1'], [s + ' ÷ ' + tidy((100 - d) / 100), 'M1'], ['= ' + money(o), 'A1']] };
    },
    function tickets(r) {
      var q = r.pick([[3, 2, 1, 4], [4, 1, 2, 3], [3, 1, 2, 3], [5, 2, 2, 3], [3, 2, 2, 5], [2, 1, 1, 3], [4, 3, 1, 2]]), A = r.int(9, 18), C = r.int(4, 8);
      var t1 = q[0] * A + q[1] * C, t2 = q[2] * A + q[3] * C, L = lcm(q[1], q[3]), m1 = L / q[1], m2 = L / q[3];
      function eq(a, c, t) { return term(a, 'a') + ' + ' + term(c, 'c') + ' = ' + t; }
      function n(k, w) { return k + ' ' + w + ' ticket' + (k === 1 ? '' : 's'); }
      var e1 = eq(q[0] * m1, L, t1 * m1), e2 = eq(q[2] * m2, L, t2 * m2), k = q[0] * m1 - q[2] * m2;
      return { marks: 4, p: [q, t1, t2], text: [n(q[0], 'adult') + ' and ' + n(q[1], 'child') + ' cost ' + money(t1) + '.', n(q[2], 'adult') + ' and ' + n(q[3], 'child') + ' cost ' + money(t2) + '.', 'Work out the cost of one adult ticket.'],
        pre: '£', post: '', ans: A, hint: 'Write two equations, then multiply so the child terms match.',
        steps: [[eq(q[0], q[1], t1) + ' and ' + eq(q[2], q[3], t2), 'M1'], ['Match the c terms: ' + e1 + ' and ' + e2, 'M1'], ['Subtract: ' + term(k, 'a') + ' = ' + k * A, 'M1'], ['a = ' + A + ', so ' + money(A), 'A1']] };
    },
    function quadratic(r) {
      var p, q, x;
      do { p = r.int(3, 9); q = r.int(1, p - 2); x = r.int(q + 2, 12); } while (p === 5 && q === 2 && x === 7);   // that one is on the homepage
      var A = (x + p) * (x - q), b = p - q, c = x * (x + b);
      return { marks: 4, p: [p, q, A], text: ['A rectangle has length (' + X + ' + ' + p + ') cm and width (' + X + ' − ' + q + ') cm.', 'The area of the rectangle is ' + A + ' cm².', 'Work out the value of ' + X + '.'],
        pre: X + ' =', post: '', ans: x, hint: 'Multiply out the brackets, then make one side equal to 0.',
        steps: [['(x + ' + p + ')(x − ' + q + ') = ' + A, 'M1'], ['x² + ' + b + 'x − ' + c + ' = 0', 'A1'], ['(x + ' + (x + b) + ')(x − ' + x + ') = 0', 'M1'], ['x = ' + x + ', as a width can’t be negative', 'A1']] };
    },
    function interest(r) {
      var P, i, n, top, bot, v, m;
      do { P = 500 * r.int(2, 12); i = r.pick([2, 2.5, 3, 4, 5]); n = r.pick([2, 3]); bot = Math.pow(1000, n); top = P * 100 * Math.pow(1000 + i * 10, n); } while ((top % bot) * 2 === bot);   // skip exact half pennies
      v = Math.round(top / bot) / 100; m = tidy(1 + i / 100);
      return { marks: 3, p: [P, i, n], text: ['£' + commas(P) + ' is invested at ' + i + '% per year compound interest.', 'Work out the value of the investment after ' + n + ' years.', 'Give your answer to the nearest penny.'],
        pre: '£', post: '', ans: v, calc: true, hint: 'What do you multiply by to increase an amount by ' + i + '%?',
        steps: [['Multiplier = ' + m, 'M1'], [P + ' × ' + m + (n === 2 ? '²' : '³'), 'M1'], ['= £' + v.toFixed(2), 'A1']] };
    },
    function sector(r) {
      var q = r.pick([[6, 120, 12], [9, 80, 18], [12, 50, 20], [10, 72, 20], [6, 100, 10], [8, 135, 24], [4, 225, 10], [12, 75, 30], [5, 144, 10], [9, 160, 36], [3, 200, 5], [15, 48, 30]]);
      return { marks: 2, p: q, text: ['A sector of a circle has radius ' + q[0] + ' cm and angle ' + q[1] + '°.', 'The area of the sector is ' + K + 'π cm².', 'Work out the value of ' + K + '.'],
        pre: K + ' =', post: '', ans: q[2], hint: 'What fraction of the whole circle is the sector?',
        steps: [['Area = ' + q[1] + '/360 × π × ' + q[0] + '²', 'M1'], ['= ' + q[2] + 'π, so k = ' + q[2], 'A1']] };
    },
    function similar(r) {
      var k = r.pick([1.5, 2, 2.5, 3]), h = r.pick([4, 6, 8, 10]), v = 8 * r.int(3, 10), what = r.pick(['cylinders', 'cones', 'bottles']);
      return { marks: 3, p: [h, k, v], text: ['Two ' + what + ' are mathematically similar.', 'Their heights are ' + h + ' cm and ' + h * k + ' cm.', 'The volume of the smaller one is ' + v + ' cm³. Work out the volume of the larger one.'],
        pre: '', post: 'cm³', ans: v * k * k * k, calc: true, hint: 'If lengths are multiplied by ' + K + ', volumes are multiplied by ' + K + '³.',
        steps: [['Length scale factor = ' + h * k + ' ÷ ' + h + ' = ' + k, 'M1'], ['Volume scale factor = ' + k + '³ = ' + tidy(k * k * k), 'M1'], [v + ' × ' + tidy(k * k * k) + ' = ' + v * k * k * k + ' cm³', 'A1']] };
    },
    function twoCounters(r) {
      var a = r.int(3, 7), b = r.int(2, 6), n = a + b, top = a * (a - 1), bot = n * (n - 1), g = gcd(top, bot);
      return { marks: 3, p: [a, b], text: ['A bag contains ' + a + ' red counters and ' + b + ' blue counters.', 'Two counters are taken at random, without replacement.', 'Work out the probability that both counters are red. Give your answer as a fraction.'],
        pre: '', post: '', ans: top / bot, tol: 0.0006, frac: true, show: (top / g) + '/' + (bot / g), hint: 'After one red is taken, how many reds and how many counters are left?',
        steps: [['First red: ' + a + '/' + n, 'M1'], ['Second red: ' + (a - 1) + '/' + (n - 1) + ', as one red has gone', 'M1'], [a + '/' + n + ' × ' + (a - 1) + '/' + (n - 1) + ' = ' + top + '/' + bot + (g > 1 ? ' = ' + (top / g) + '/' + (bot / g) : ''), 'A1']] };
    },
    function quadSequence(r) {
      var a = r.int(1, 6), n = r.int(8, 16), v = n * (n + a);
      return { marks: 3, p: [a, v], text: ['The ' + N + 'th term of a sequence is ' + N + '² + ' + term(a, N) + '.', 'One of the terms is ' + v + '. Which term is it?'],
        pre: N + ' =', post: '', ans: n, hint: 'Set the rule equal to ' + v + ' and solve the quadratic.',
        steps: [['n² + ' + term(a, 'n') + ' − ' + v + ' = 0', 'M1'], ['(n + ' + (n + a) + ')(n − ' + n + ') = 0', 'M1'], ['n = ' + n + ', as n must be positive', 'A1']] };
    },
    function proportion(r) {
      var k = r.int(2, 6), a = r.int(2, 5), b = r.int(6, 10);
      return { marks: 3, p: [a, k * a * a, b], text: [Y + ' is directly proportional to the square of ' + X + '.', Y + ' = ' + k * a * a + ' when ' + X + ' = ' + a + '.', 'Work out the value of ' + Y + ' when ' + X + ' = ' + b + '.'],
        pre: Y + ' =', post: '', ans: k * b * b, hint: 'Start with ' + Y + ' = ' + K + X + '² and find ' + K + '.',
        steps: [['y = kx²', 'M1'], ['k = ' + k * a * a + ' ÷ ' + a + '² = ' + k, 'M1'], ['y = ' + k + ' × ' + b + '² = ' + k * b * b, 'A1']] };
    },
    function line(r) {
      var m = r.int(2, 5), c = r.int(1, 9), a = r.int(1, 3), b = a + r.int(2, 4), y1 = m * a + c, y2 = m * b + c;
      return { marks: 3, p: [a, y1, b, y2], text: ['A straight line passes through the points (' + a + ', ' + y1 + ') and (' + b + ', ' + y2 + ').', 'The line crosses the ' + Y + '-axis at (0, ' + K + ').', 'Work out the value of ' + K + '.'],
        pre: K + ' =', post: '', ans: c, hint: 'Find the gradient first, then use ' + Y + ' = <i>mx</i> + <i>c</i>.',
        steps: [['Gradient = (' + y2 + ' − ' + y1 + ') ÷ (' + b + ' − ' + a + ') = ' + m, 'M1'], [y1 + ' = ' + m + ' × ' + a + ' + k', 'M1'], ['k = ' + c, 'A1']] };
    },
    function indices(r) {
      var q = r.pick([[27, 2, 3, 3], [16, 3, 4, 2], [64, 2, 3, 4], [8, 4, 3, 2], [25, 3, 2, 5], [81, 3, 4, 3], [32, 3, 5, 2], [125, 2, 3, 5], [9, 3, 2, 3], [4, 5, 2, 2], [16, 3, 2, 4], [100, 3, 2, 10], [64, 5, 6, 2]]);
      var v = Math.pow(q[3], q[1]), root = { 2: 'Square', 3: 'Cube', 4: 'Fourth', 5: 'Fifth', 6: 'Sixth' }[q[2]];
      return { marks: 2, p: q, text: ['Work out the value of &nbsp; ' + q[0] + '<sup>' + q[1] + '/' + q[2] + '</sup>'],
        pre: '', post: '', ans: v, hint: 'The bottom of the fraction is the root. The top is the power.',
        steps: [[root + ' root of ' + q[0] + ' = ' + q[3], 'M1'], [Array(q[1]).fill(q[3]).join(' × ') + ' = ' + v, 'A1']] };
    },
    function trig(r) {
      var t = r.pick([23, 28, 32, 37, 38, 41, 43, 52, 56, 62, 64]), h = r.pick([8, 9, 11, 12, 13, 14, 15, 16]), v = h * Math.sin(t * Math.PI / 180), s = v.toPrecision(3);
      return { marks: 2, p: [t, h], text: ['The hypotenuse of a right-angled triangle is ' + h + ' cm long.', 'One of the angles is ' + t + '°.', 'Work out the length of the side opposite this angle. Give your answer correct to 3 significant figures.'],
        pre: '', post: 'cm', ans: v, tol: v < 10 ? 0.005 : 0.05, show: s, calc: true, hint: 'You know the hypotenuse and want the opposite. Which of sin, cos and tan is that?',
        steps: [['sin ' + t + '° = opposite ÷ ' + h, 'M1'], [h + ' × sin ' + t + '° = ' + s + ' cm', 'A1']] };
    }
  ];

  var BANK = { f: F, h: H };
  function dayNumber(d) { return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }

  function make(tier, day) {
    var list = BANK[tier], i = ((day * 5) % list.length + list.length) % list.length, q = list[i](rng(day * 7919 + (tier === 'h' ? 104729 : 0)));
    q.id = list[i].name;
    if (q.tol == null) q.tol = 0.0001;
    if (q.show == null) q.show = q.pre === '£' ? money(q.ans).slice(1) : tidy(q.ans);
    return q;
  }
  window.MKMQuestion = function (tier, date) { return make(tier, dayNumber(date || new Date())); };
  window.MKMQuestion.make = make;
  window.MKMQuestion.bank = BANK; window.MKMQuestion.rng = rng;     // personal papers use these too (bank.js)

  // Read a typed answer: "£52", "x = 7", "3/4", "7.39 cm", "1,250". Returns a number, or null if it isn't one.
  window.MKMQuestion.parse = function (s) {
    s = String(s).replace(/[−–—]/g, '-').replace(/,/g, '').replace(/^\s*[a-z]\s*=\s*/i, '').replace(/£|°|%|π/g, '')
      .replace(/(km\/h|kmph|mph|cm³|cm²|cm3|cm2|cm\^[23]|cm|km|minutes|mins?|counters?|degrees?|grams?|kg|[gm])\.?\s*$/i, '').trim();
    var f = s.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
    if (f) return +f[2] ? +f[1] / +f[2] : null;
    var mixed = s.match(/^(\d+)\s+(\d+)\/(\d+)$/);
    if (mixed) return +mixed[3] ? +mixed[1] + mixed[2] / mixed[3] : null;
    return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : null;
  };
  window.MKMQuestion.right = function (q, v) { return v != null && Math.abs(v - q.ans) <= q.tol + 1e-9; };
})();
