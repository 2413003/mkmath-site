/* MK Math celebrations: a burst of plus, minus, times, divide and equals signs for the big moments
   (full marks, new best score, milestones), and a small message. Adapted from the MK Chess one.
   MKM.celebrate({ title, text, x, y, big })     MKM.toast(text, buttonLabel, onClick)
   Respects "reduce motion": then it's just the message. */
(function (M) {
  'use strict';
  var COLOURS = ['#2348f0', '#0a8a4f', '#d92b1c', '#1d1d1f', '#8fa5ff', '#ffc933'], SHAPES = ['+', '-', 'x', '/', '='];
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)'), live, box, timer;

  function ensure() {
    if (box) return;
    live = document.createElement('div'); live.className = 'sr'; live.setAttribute('role', 'status'); document.body.appendChild(live);
    box = document.createElement('div'); box.className = 'toast';
    box.innerHTML = '<span class="toast-ico"><svg viewBox="0 0 13 13" aria-hidden="true"><path d="M5 0h3v5.035h5v2.93H8V13H5V7.965H0v-2.93h5z"/></svg></span><span class="toast-body"><strong></strong><span></span></span><button type="button" hidden></button>';
    document.body.appendChild(box);
  }
  function host() { var d = document.querySelector('dialog[open]'); return d || document.body; }   // stay visible above an open dialog
  function hide() { if (box) box.classList.remove('is-on'); }
  function show(title, text, o) {
    ensure(); host().appendChild(box);
    var b = box.querySelector('button');
    box.querySelector('strong').textContent = title;
    box.querySelector('.toast-body span').textContent = text || ''; box.querySelector('.toast-body span').hidden = !text;
    box.classList.toggle('is-plain', !!o.plain);
    b.hidden = !o.label; b.textContent = o.label || ''; b.onclick = function () { hide(); if (o.fn) o.fn(); };
    box.classList.remove('is-on'); void box.offsetWidth; box.classList.add('is-on');
    live.textContent = ''; setTimeout(function () { live.textContent = title + (text ? '. ' + text : ''); }, 50);
    clearTimeout(timer); timer = setTimeout(hide, o.label ? 8000 : 5000);
  }

  function sign(g, s, k) {
    var t = s * .3;
    if (k === 'x') { g.rotate(Math.PI / 4); k = '+'; }
    if (k !== '=') g.fillRect(-s / 2, -t / 2, s, t);
    if (k === '+') g.fillRect(-t / 2, -s / 2, t, s);
    if (k === '=') { g.fillRect(-s / 2, -t * 1.2, s, t * .85); g.fillRect(-s / 2, t * .5, s, t * .85); }
    if (k === '/') [-1, 1].forEach(function (d) { g.beginPath(); g.arc(0, d * s * .42, t * .62, 0, 7); g.fill(); });
  }
  function burst(x, y, big) {
    var w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2), c = document.createElement('canvas');
    c.className = 'burst'; c.width = w * dpr; c.height = h * dpr; c.setAttribute('aria-hidden', 'true'); host().appendChild(c);
    var g = c.getContext('2d'); if (!g) { c.remove(); return; }
    g.scale(dpr, dpr);
    var n = Math.round((w < 600 ? 60 : 95) * (big ? 1.5 : 1)), parts = [], life = big ? 2600 : 2100, start = performance.now();
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (Math.random() - .5) * Math.PI * .9, v = 7 + Math.random() * (big ? 11 : 8);
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, vr: (Math.random() - .5) * .25, s: 10 + Math.random() * 9, c: COLOURS[i % COLOURS.length], k: SHAPES[i % SHAPES.length], wob: Math.random() * 10 });
    }
    (function frame(now) {
      var t = Math.max(0, now - start), fade = Math.max(0, 1 - Math.max(0, t - life * .6) / (life * .4));
      g.clearRect(0, 0, w, h);
      parts.forEach(function (p) {
        p.vy += .32; p.vx *= .985; p.vy *= .985; p.x += p.vx + Math.sin(t / 140 + p.wob) * .6; p.y += p.vy; p.r += p.vr;
        g.save(); g.globalAlpha = fade; g.fillStyle = p.c; g.translate(p.x, p.y); g.rotate(p.r); sign(g, p.s, p.k); g.restore();
      });
      if (t < life) requestAnimationFrame(frame); else c.remove();
    })(start);
  }

  M.celebrate = function (o) {
    if (!(reduce && reduce.matches)) burst(o.x == null ? innerWidth / 2 : o.x, o.y == null ? innerHeight * .6 : o.y, o.big);
    show(o.title, o.text, {});
  };
  M.toast = function (text, label, fn) { show(text, '', { plain: true, label: label, fn: fn }); };
})(window.MKM);
