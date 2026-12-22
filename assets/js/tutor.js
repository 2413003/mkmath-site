/* MK Math: what a student's marks say, and what their next paper should be. No screen here, so it can be tested on its own.

   Every topic has a level, measured in GCSE grades. All the levels move together a little (someone strong at ratio is probably
   strong at percentages) and each one moves most on its own evidence. After each marked question the levels are updated by how
   surprising the marks were (an extended Kalman filter on a one-parameter logistic model).

   The next paper is chosen a question at a time. Each choice weighs three things:
     - how many marks the topic is worth in the real exam, and how many of them this student is still losing;
     - whether the question is within reach: hard enough to teach something, not so hard that it can't be started;
     - whether it is a skill they dropped marks on last time, which comes back with new numbers. */
(function (root) {
  'use strict';
  var B = root.BANK, IDS = Object.keys(B.topics), n = IDS.length, SLOPE = 1.15, EASE = 0.25, U = {};
  var AT = {}; IDS.forEach(function (t, i) { AT[t] = i; });
  U.topics = IDS;
  function sig(z) { return 1 / (1 + Math.exp(-z)); }
  function chance(level, g) { return sig(SLOPE * (level - g) + EASE); }
  function eff(m) { return 1 + (m - 1) * 0.45; }     // marks in one question are not independent: 4 marks tell you less than 4 questions
  U.chance = chance;
  U.share = function (t, tier) { return B.topics[t][tier === 'h' ? 3 : 2] / 100; };

  // A fresh student: the same level everywhere, unsure by about two grades either way.
  U.start = function (grade, sure) {
    var s = { mu: [], V: [] }, all = sure ? 1.0 : 3.2;
    IDS.forEach(function (a, i) { s.mu.push(grade); s.V.push(IDS.map(function (b, j) { return all + (B.topics[a][1] === B.topics[b][1] ? 0.25 : 0) + (i === j ? 0.65 : 0); })); });
    return s;
  };
  function gain(s, i, g, m, p) { var H = SLOPE * p * (1 - p), R = p * (1 - p) / eff(m), S = H * H * s.V[i][i] + R; return { H: H, S: S }; }
  function shrink(s, i, k) { var row = s.V[i].slice(); for (var a = 0; a < n; a++) for (var b = 0; b < n; b++) s.V[a][b] -= row[a] * row[b] * k; }
  U.learn = function (s, t, g, got, max) {
    var i = AT[t], p = chance(s.mu[i], g), z = gain(s, i, g, max, p), col = s.V[i].slice(), e = got / max - p;
    for (var a = 0; a < n; a++) s.mu[a] = Math.min(9.6, Math.max(0.4, s.mu[a] + col[a] * z.H / z.S * e));
    shrink(s, i, z.H * z.H / z.S);
  };

  // Replay everything a student has had marked. papers: [{ items: [[id, seed, got, max]], marked: true }]
  U.read = function (d) {
    var s = U.start(d.grade || (d.tier === 'h' ? 5.5 : 3.5), !!d.grade);
    d.papers.forEach(function (p) {
      if (!p.marked) return;
      for (var i = 0; i < n; i++) s.V[i][i] += 0.12;      // people change between papers, so old evidence counts for a little less
      p.items.forEach(function (q) { var it = B.items[q[0]]; if (it) U.learn(s, it.t, it.g, q[2], q[3]); });
    });
    return s;
  };

  // The grades the real exam's marks are spread over, by tier.
  var SPREAD = { f: [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5], h: [4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9] };
  U.expect = function (level, tier) { return SPREAD[tier].reduce(function (a, g) { return a + chance(level, g); }, 0) / SPREAD[tier].length; };
  // Marks still being lost in each topic, out of the 240 in a full set of three papers.
  U.losses = function (s, tier) {
    return IDS.map(function (t, i) { return { t: t, name: B.topics[t][0], level: s.mu[i], sd: Math.sqrt(s.V[i][i]), worth: 240 * U.share(t, tier), lost: 240 * U.share(t, tier) * (1 - U.expect(s.mu[i], tier)) }; })
      .filter(function (x) { return x.worth > 0; });
  };
  // One level for the whole exam: topics weighted by what they are worth.
  U.overall = function (s, tier) {
    var w = IDS.map(function (t) { return U.share(t, tier); }), g = 0, v = 0;
    for (var i = 0; i < n; i++) { g += w[i] * s.mu[i]; for (var j = 0; j < n; j++) v += w[i] * w[j] * s.V[i][j]; }
    var top = tier === 'h' ? 9 : 5, low = tier === 'h' ? 3 : 1;
    return { grade: Math.min(top, Math.max(low, g)), sd: Math.sqrt(v) };
  };
  // The topics where a grade's worth of improvement wins the most marks in the real exam.
  U.wins = function (s, tier) {
    var l = U.losses(s, tier), usual = l.reduce(function (a, x) { return a + x.lost; }, 0) / 240;       // big topics matter more, and so do the ones this student is behind on
    l.forEach(function (x) { x.win = x.worth * (U.expect(x.level + 1, tier) - U.expect(x.level, tier)); x.rank = x.win * Math.pow(x.lost / x.worth / usual, 2.5); });
    return l.sort(function (a, b) { return b.rank - a.rank; });
  };

  // Write a paper. opts: { marks, calc, first }
  U.write = function (d, opts, seed) {
    var s = U.read(d), tier = d.tier, r = root.MKMQuestion.rng(seed), left = opts.marks, used = {}, perTopic = {}, out = [], total = 0;
    var loss = {}, sum = 0; U.losses(s, tier).forEach(function (x) { loss[x.t] = x.lost; sum += x.lost; });
    var past = d.papers.filter(function (p) { return p.marked; }), last = {}, back = {};
    past.forEach(function (p, i) { p.items.forEach(function (q) { last[q[0]] = past.length - i; back[q[0]] = q[2] < q[3] ? 1 - q[2] / q[3] : 0; }); });
    var first = !past.length;
    while (left > 1) {
      var best = null;
      Object.keys(B.items).forEach(function (id) {
        var it = B.items[id]; if (used[id] || !(it.tier === 'b' || it.tier === tier) || !U.share(it.t, tier)) return;
        if ((perTopic[it.t] || 0) >= (first ? 1 : 2)) return;
        var q = B.build(id, Math.floor(r.int(1, 2147483000))); if (q.marks > left || (q.calc && !opts.calc)) return;
        var i = AT[it.t], p = chance(s.mu[i], it.g), z = gain(s, i, it.g, q.marks, p);
        var info = z.H * z.H * s.V[i][i] / z.S * Math.sqrt(U.share(it.t, tier) * 20);                       // how much it tells us
        var reach = Math.exp(-Math.pow((p - 0.6) / 0.24, 2));                                                // how teachable it is
        var need = loss[it.t] / sum * 20 * reach;
        var v = first ? info + 0.25 * need : 0.35 * info + need * (1 + 1.6 * (back[id] || 0));
        if (last[id] && !back[id]) v *= last[id] === 1 ? 0.05 : 0.4;                                          // got it right already: leave it a while
        if (q.calc) v *= 1.1;
        v *= 0.92 + r.int(0, 16) / 100;
        if (!best || v > best.v) best = { v: v, q: q, i: i, z: z };
      });
      if (!best) break;
      used[best.q.id] = 1; perTopic[best.q.topic] = (perTopic[best.q.topic] || 0) + 1; left -= best.q.marks; total += best.q.marks;
      shrink(s, best.i, best.z.H * best.z.H / best.z.S);        // what this question will tell us, the next one needn't
      out.push(best.q);
    }
    out.sort(function (a, b) { return a.g - b.g || a.id.localeCompare(b.id); });      // easiest first, like the real thing
    return { items: out.map(function (q) { return [q.id, q.seed, 0, q.marks]; }), total: total, calc: !!opts.calc, marked: false };
  };
  root.TUTOR = U;
})(typeof window !== 'undefined' ? window : globalThis);
