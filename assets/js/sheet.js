/* MK Math: what the paper page and the host's page share. How a question looks, the marks grid, and the small codes that
   carry a paper or its marks between a printed page and a phone. No names are ever put in a code. */
(function (root) {
  'use strict';
  var B = root.BANK, M = root.MKM, S = {}, DAY0 = new Date(2026, 0, 1);
  var IDS = S.ids = Object.keys(B.items);      // codes store a question by its place in this list, so only ever add questions at the end of bank.js
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  S.el = el;
  S.btn = function (words, fn, cls) { var b = el('button', 'btn' + (cls ? ' ' + cls : ''), words); b.type = 'button'; b.addEventListener('click', fn); return b; };
  S.safe = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  S.score = function (p) { return p.items.reduce(function (a, q) { return a + q[2]; }, 0); };
  S.mins = function (p) { return Math.round(p.total * 1.1); };
  S.tier = function (t) { return t === 'h' ? 'Higher' : 'Foundation'; };

  // ---------- a question on the page ----------
  S.question = function (q, i, box) {
    var a = el('section', 'q'), w = el('div', 'q-in'), t = el('div'); w.appendChild(el('strong', '', String(i + 1)));
    q.text.forEach(function (x, j) { x = x.replace(/(\d) (cm|km|m|g|g\/cm|km\/h|minutes|litres?)(?=[³²\/ .,°]|$)/g, '$1&nbsp;$2'); t.appendChild(/<table/.test(x) ? el('div', '', x) : el('p', '', x)); if (!j && q.fig) t.insertAdjacentHTML('beforeend', q.fig); });
    w.appendChild(t); a.appendChild(w); a.style.setProperty('--m', q.marks); a.appendChild(el('div', 'q-space'));
    a.appendChild(el('p', 'q-m', '(' + q.marks + (q.marks === 1 ? ' mark)' : ' marks)') + (box ? '<i class="q-box"></i>' : ''))); return a;
  };

  // ---------- marks, typed in from a marked paper: one row a question ----------
  S.grid = function (p, done, words) {
    var f = el('form', 'grid'), got = p.items.map(function (q) { return p.marked ? q[2] : -1; }), err = el('p', 'err'), go = el('button', 'btn wide'); f.noValidate = true; err.hidden = true; err.setAttribute('role', 'alert');
    function sum() { var n = got.reduce(function (a, b) { return a + Math.max(0, b); }, 0); go.textContent = (words || 'Save') + ': ' + n + ' out of ' + p.total; }
    p.items.forEach(function (q, i) {
      var s = el('fieldset', 'g-row'), c = el('div', 'g-in'); s.appendChild(el('legend', '', '<b>' + (i + 1) + '</b> ' + B.topics[B.items[q[0]].t][0]));
      for (var m = 0; m <= q[3]; m++) (function (m) { var l = el('label'), x = el('input'); x.type = 'radio'; x.name = 'q' + i; x.checked = got[i] === m; x.setAttribute('aria-label', m + ' out of ' + q[3]); x.addEventListener('change', function () { got[i] = m; s.classList.remove('miss'); err.hidden = true; sum(); }); l.appendChild(x); l.appendChild(el('span', '', String(m))); c.appendChild(l); })(m);
      s.appendChild(c); f.appendChild(s);
    });
    f.appendChild(err); f.appendChild(go); sum();
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var miss = got.indexOf(-1);
      if (miss >= 0) { got.forEach(function (g, i) { f.children[i].classList.toggle('miss', g < 0); }); err.textContent = 'Add the marks for question ' + (miss + 1) + '. Use 0 if it was left out.'; err.hidden = false; f.children[miss].querySelector('input').focus(); return; }
      p.items.forEach(function (q, i) { q[2] = got[i]; }); p.marked = true; delete p.ticks; delete p.end; done();
    });
    return f;
  };

  // ---------- codes ----------
  function pack(a) { return btoa(String.fromCharCode.apply(null, a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unpack(s) { return atob(s.replace(/-/g, '+').replace(/_/g, '/')).split('').map(function (c) { return c.charCodeAt(0); }); }
  function days(s) { return Math.round((M.parseDate(s) - DAY0) / 864e5); }
  function date(n) { return M.dateKey(new Date(2026, 0, 1 + n)); }
  function hex(a) { return a.map(function (n) { return (n < 16 ? '0' : '') + n.toString(16); }).join(''); }
  function unhex(s) { return s.match(/../g).map(function (x) { return parseInt(x, 16); }); }
  function put(a, q) { a.push(IDS.indexOf(q[0]), q[1] >>> 24, q[1] >>> 16 & 255, q[1] >>> 8 & 255, q[1] & 255); }
  function take(a, i) { return [IDS[a[i]], (a[i + 1] << 24 | a[i + 2] << 16 | a[i + 3] << 8 | a[i + 4]) >>> 0]; }
  function attempt(fn) { return function (s) { try { return fn(s); } catch (x) { return null; } }; }
  S.id = function () { var a = new Uint8Array(4); root.crypto.getRandomValues(a); return hex(Array.prototype.slice.call(a)); };

  // a whole record: the link a student copies for a parent or teacher
  S.packRecord = function (d) {
    var a = [1, d.tier === 'h' ? 1 : 0, d.grade || 0];
    d.papers.filter(function (p) { return p.marked; }).slice(-12).forEach(function (p) { var n = days(p.date); a.push(n >> 8, n & 255, p.calc ? 1 : 0, p.items.length); p.items.forEach(function (q) { put(a, q); a.push(q[2] << 4 | q[3]); }); });
    return pack(a);
  };
  S.readRecord = attempt(function (s) {
    var a = unpack(s), i = 3, o = { tier: a[1] ? 'h' : 'f', grade: a[2] || 0, papers: [] }; if (a[0] !== 1) return null;
    while (i < a.length) {
      var p = { date: date(a[i] << 8 | a[i + 1]), calc: !!a[i + 2], marked: true, items: [], total: 0 }, n = a[i + 3]; i += 4;
      while (n--) { var q = take(a, i).concat(a[i + 5] >> 4, a[i + 5] & 15); if (!q[0] || q[2] > q[3]) return null; p.items.push(q); p.total += q[3]; i += 6; }
      o.papers.push(p);
    }
    return o.papers.length ? o : null;
  });
  // one printed paper, unmarked: the code on its cover
  S.packPaper = function (st, p) { var n = days(p.date), a = [2].concat(unhex(st.id), p.no, st.tier === 'h' ? 1 : 0, st.grade || 0, n >> 8, n & 255, p.calc ? 1 : 0, p.items.length); p.items.forEach(function (q) { put(a, q); a.push(q[3]); }); return pack(a); };
  S.readPaper = attempt(function (s) {
    var a = unpack(s); if (a[0] !== 2) return null;
    var o = { id: hex(a.slice(1, 5)), tier: a[6] ? 'h' : 'f', grade: a[7], paper: { no: a[5], date: date(a[8] << 8 | a[9]), calc: !!a[10], marked: false, items: [], total: 0 } }, i = 12, n = a[11];
    while (n--) { var q = take(a, i).concat(0, a[i + 5]); if (!q[0] || !q[3]) return null; o.paper.items.push(q); o.paper.total += q[3]; i += 6; }
    return o;
  });
  // that paper's marks, on their way back to the host
  S.packMarks = function (id, p) { return pack([3].concat(unhex(id), p.no, p.items.length, p.items.map(function (q) { return q[2]; }))); };
  S.readMarks = attempt(function (s) { var a = unpack(s); return a[0] === 3 && a.length === 7 + a[6] ? { id: hex(a.slice(1, 5)), no: a[5], got: a.slice(7) } : null; });
  // a booking, for the link in the email the host gets. This one does carry a first name, so it goes to the host and nowhere else.
  S.packBooking = function (o) { return pack(Array.prototype.slice.call(new TextEncoder().encode(JSON.stringify(o)))); };
  S.readBooking = attempt(function (s) {
    var o = JSON.parse(new TextDecoder().decode(new Uint8Array(unpack(s)))), n = typeof o.n === 'string' && o.n.trim().slice(0, 40); if (!n || (o.t !== 'h' && o.t !== 'f')) return null;
    return { name: n, tier: o.t, grade: Math.min(9, Math.max(0, o.g | 0)), dates: (Array.isArray(o.d) ? o.d : []).filter(function (x) { return /^\d{4}-\d\d-\d\d$/.test(x); }).slice(0, 12), record: typeof o.r === 'string' ? S.readRecord(o.r) : null };
  });

  S.at = function (path) { return new URL(path, document.baseURI).href; };
  S.qr = function (text, label) {
    var q = root.qrcode(0, 'M'); q.addData(text, 'Byte'); q.make();
    var n = q.getModuleCount(), d = ''; for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) { var w = 1; while (c + w < n && q.isDark(r, c + w)) w++; d += 'M' + c + ' ' + r + 'h' + w + 'v1h-' + w + 'z'; c += w; }
    return '<svg class="qr" viewBox="-4 -4 ' + (n + 8) + ' ' + (n + 8) + '" role="img" aria-label="' + S.safe(label || 'QR code') + '" shape-rendering="crispEdges"><path fill="#fff" d="M-4-4h' + (n + 8) + 'v' + (n + 8) + 'h-' + (n + 8) + 'z"/><path fill="#16161a" d="' + d + '"/></svg>';
  };
  root.SHEET = S;
})(typeof window !== 'undefined' ? window : globalThis);
