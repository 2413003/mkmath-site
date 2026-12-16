/* MK Math score graph: each paper is a point on squared paper, 0 to 100%.
   MKM.graph(element, { papers, target, note }) draws it and redraws when the width changes.
   Solo papers are blue circles, pair papers are green diamonds (shape and colour, so it never relies on colour alone). */
(function (M) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', S = M.store;
  function svg(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function html(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  M.graph = function (box, data) {
    var state = { data: data, at: -1 };
    box.textContent = '';
    box.classList.add('gr');
    var tip = html('div', 'gr-tip'); tip.hidden = true;
    var say = html('p', 'sr'); say.setAttribute('aria-live', 'polite');
    var root = svg('svg', { 'class': 'gr-svg', role: 'img', tabindex: '0' }, box);
    box.appendChild(tip); box.appendChild(say);
    var pts = [], g = {};

    function marker(parent, p, x, y, big) {
      var r = big ? 8 : 6;
      if (p.how === 'pair') return svg('path', { 'class': 'gr-pair', d: 'M' + x + ' ' + (y - r - 1.5) + 'L' + (x + r + 1.5) + ' ' + y + 'L' + x + ' ' + (y + r + 1.5) + 'L' + (x - r - 1.5) + ' ' + y + 'Z' }, parent);
      return svg('circle', { 'class': 'gr-solo', cx: x, cy: y, r: r }, parent);
    }

    function draw() {
      var w = box.clientWidth; if (!w) return;
      var papers = state.data.papers, target = state.data.target, n = papers.length;
      var L = 44, R = 4, T = 30, W = w - L - R, cols = Math.max(10, Math.round(W / Math.max(19, Math.min(28, w / 21)))), sq = W / cols, H = sq * 10, h = T + H + 32;   // whole squares only
      root.textContent = '';
      root.setAttribute('viewBox', '0 0 ' + w + ' ' + h); root.setAttribute('width', w); root.setAttribute('height', h);
      var y = function (v) { return T + H - v / 100 * H; };

      // squared paper: one square = 10%
      var i, grid = svg('g', { 'class': 'gr-grid' }, root);
      for (i = 0; i <= cols; i++) svg('path', { d: 'M' + (Math.round(L + i * sq) + .5) + ' ' + T + 'V' + (T + H) }, grid);
      for (i = 0; i <= 10; i++) svg('path', { d: 'M' + L + ' ' + (Math.round(T + i * sq) + .5) + 'H' + (w - R), 'class': i % 5 ? '' : 'gr-bold' }, grid);
      [0, 50, 100].forEach(function (v) { svg('text', { x: L - 8, y: y(v) + 4.5, 'text-anchor': 'end', 'class': 'gr-ax' }, root).textContent = v + '%'; });

      if (target) {
        svg('path', { d: 'M' + L + ' ' + y(target) + 'H' + (w - R), 'class': 'gr-target' }, root);
        var tl = svg('text', { x: L + 6, y: y(target) - 7, 'class': 'gr-lab gr-halo' }, root); tl.textContent = 'Target ' + target + '%';
      }

      pts = papers.map(function (p, k) { var v = p.score / p.total * 100; return { x: n === 1 ? L + W / 2 : L + 18 + k * (W - 44) / (n - 1), y: y(v), v: S.pct(p), p: p }; });
      if (n > 1) svg('path', { 'class': 'gr-line', d: pts.map(function (q, k) { return (k ? 'L' : 'M') + q.x.toFixed(1) + ' ' + q.y.toFixed(1); }).join('') }, root);
      g.hair = svg('path', { 'class': 'gr-hair', d: '' }, root);
      var tight = n > 1 && (W - 44) / (n - 1) < 13;
      pts.forEach(function (q, k) { if (!tight || k === n - 1 || k === 0) marker(root, q.p, q.x, q.y); });
      g.lift = svg('g', {}, root);

      if (n) {
        var s = S.stats(papers), last = pts[n - 1];
        label(last, last.v + '%', 'gr-end', last.y > 62);
        if (n > 1) label(pts[0], pts[0].v + '%', 'gr-lab', pts[1].y > pts[0].y && pts[0].y > 62 || pts[0].y > T + H - 24);      // keep clear of the line
        // axis dates under the first and last point
        svg('text', { x: n === 1 ? last.x : L, y: T + H + 24, 'text-anchor': n === 1 ? 'middle' : 'start', 'class': 'gr-ax' }, root).textContent = M.shortDate(M.parseDate(papers[0].date));
        if (n > 1) svg('text', { x: w - R, y: T + H + 24, 'text-anchor': 'end', 'class': 'gr-ax' }, root).textContent = M.shortDate(M.parseDate(papers[n - 1].date));
        root.setAttribute('aria-label', (state.data.note ? state.data.note + '. ' : '') + 'Graph of ' + n + (n === 1 ? ' paper. ' : ' papers. First ' + s.first + '%, ') + 'latest ' + s.latest + '%, best ' + s.best + '%. Use the left and right arrow keys to read each one.');
      } else root.setAttribute('aria-label', 'Empty graph. Add a paper to plot your first point.');
    }
    function label(q, text, cls, up) {
      var t = svg('text', { x: q.x, y: up ? q.y - 15 : q.y + 27, 'text-anchor': 'middle', 'class': cls + ' gr-halo' }, root);
      t.textContent = text;
    }

    // ---------- reading a point: pointer, touch or arrow keys ----------
    function show(k, speak) {
      if (k < 0 || k >= pts.length) return;
      state.at = k;
      var q = pts[k];
      g.hair.setAttribute('d', 'M' + q.x + ' 30V' + (root.viewBox.baseVal.height - 32));
      g.lift.textContent = ''; marker(g.lift, q.p, q.x, q.y, true);
      tip.textContent = '';
      tip.appendChild(html('strong', '', q.v + '%'));
      tip.appendChild(html('span', '', q.p.score + '/' + q.p.total + ', ' + S.title(q.p)));
      tip.appendChild(html('span', '', S.meta(q.p) + ', ' + M.shortDate(M.parseDate(q.p.date))));
      tip.hidden = false;
      var tw = tip.offsetWidth, th = tip.offsetHeight, above = q.y - th - 18;
      tip.style.left = Math.max(0, Math.min(box.clientWidth - tw, q.x - tw / 2)) + 'px';
      tip.style.top = (above > -10 ? above : q.y + 18) + 'px';
      if (speak) say.textContent = Array.prototype.map.call(tip.children, function (c) { return c.textContent; }).join(', ');
    }
    function hide() { state.at = -1; tip.hidden = true; if (g.hair) g.hair.setAttribute('d', ''); if (g.lift) g.lift.textContent = ''; }
    function near(e) {
      var x = e.clientX - root.getBoundingClientRect().left, b = -1, bd = 1e9;
      pts.forEach(function (q, k) { var d = Math.abs(q.x - x); if (d < bd) { bd = d; b = k; } });
      show(b);
    }
    root.addEventListener('pointermove', near);
    root.addEventListener('pointerdown', near);
    root.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hide(); });
    document.addEventListener('pointerdown', function (e) { if (!box.contains(e.target)) hide(); });
    root.addEventListener('keydown', function (e) {
      var k = { ArrowLeft: state.at < 0 ? pts.length - 1 : state.at - 1, ArrowRight: state.at + 1, Home: 0, End: pts.length - 1 }[e.key];
      if (e.key === 'Escape') return hide();
      if (k == null || !pts.length) return;
      e.preventDefault(); show(Math.max(0, Math.min(pts.length - 1, k)), true);
    });
    root.addEventListener('blur', hide);

    var ro = window.ResizeObserver ? new ResizeObserver(function () { hide(); draw(); }) : null;
    if (ro) ro.observe(box); else window.addEventListener('resize', draw);
    draw();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    return { set: function (d) { state.data = d; hide(); draw(); } };
  };
})(window.MKM);
