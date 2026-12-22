/* Homepage: the hero paper, the next sessions, the price, weeks to go and booking. */
(function (M) {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var TICK = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 17l8 9L27 6"/></svg>';

  // ---------- hero: the same question sat, marked and fixed ----------
  var MODES = {
    solo: ['55 minutes, at your level, with everyone around you doing the same.', 'An exam question about the area of a rectangle, worked through in blue pen.'],
    teacher: ['Swap papers. Every line gets its mark, so you see exactly where they went.', 'The same question with a sign error, marked 3 out of 4 in red, with a note showing how to fix it.'],
    pair: ['Then put it right, with someone who’s been there.', 'The same question worked through by two students in blue and green pen. One spots that x cannot be minus 10, and they score 4 out of 4.']
  };
  var sheet = $('sheet');
  document.querySelectorAll('[data-mode-to]').forEach(function (b) {
    b.addEventListener('click', function () {
      var m = b.dataset.modeTo;
      document.querySelectorAll('[data-mode-to]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      sheet.dataset.mode = m; sheet.setAttribute('aria-label', MODES[m][1]);
      $('hero-cap').textContent = MODES[m][0];
    });
  });

  // ---------- sessions and price ----------
  var UP = M.live() ? M.upcoming(9) : [], next = UP.filter(function (o) { return !o.cancelled; })[0], PRICE = M.prices.session;
  function key(o) { return M.dateKey(o.date); }
  function free(o) { return !!M.freeTo && key(o) <= M.freeTo; }
  function canBook(o) { return !o.cancelled && (!M.bookTo || key(o) <= M.bookTo); }
  function short(o) { return M.DAYS[o.date.getDay()].slice(0, 3) + ' ' + M.shortDate(o.date); }
  if (UP.length) {
    var list = $('session-list'), month = -1, later = false;
    $('sessions').hidden = false;
    UP.slice(0, 6).forEach(function (o) {
      if (o.date.getMonth() !== month) { month = o.date.getMonth(); list.appendChild(el('li', 'month', M.MONTHS[month])); }
      var li = el('li', 'row' + (o.cancelled ? ' is-off' : '')), d = el('span', 'row-date'), main = el('span', 'row-main'), t = o.session;
      d.appendChild(el('span', '', M.DAYS[o.date.getDay()].slice(0, 3))); d.appendChild(el('strong', '', o.date.getDate()));
      main.appendChild(el('strong', '', t.place)); main.appendChild(el('span', '', o.cancelled ? 'Cancelled: ' + o.cancelled : M.timeRange(t) + '. ' + (free(o) ? 'Free.' : PRICE + '.')));
      if (!o.cancelled && canBook(o)) { main.appendChild(el('span', 'row-more', (t.venue ? t.venue + ', ' : '') + t.address)); main.appendChild(el('span', 'row-more', t.under16)); }
      li.appendChild(d); li.appendChild(main);
      if (canBook(o)) { var a = el('a', 'btn small', 'Book'); a.href = t.book || '#join'; a.setAttribute('aria-label', 'Book ' + M.longDate(o.date) + ', ' + t.place); if (!t.book) a.addEventListener('click', function () { var i = document.querySelector('[name="date"][value="' + key(o) + '"]'); if (i) i.checked = true; }); li.appendChild(a); }
      else if (!o.cancelled) li.appendChild(el('span', 'row-soon', 'Opens soon'));
      list.appendChild(li);
    });
    if (next) $('hero-next').textContent = 'Next: ' + M.longDate(next.date) + ', ' + M.timeRange(next.session) + ', ' + next.session.place + (free(next) ? '. Free.' : '.');
  }
  var firstFree = next && free(next), freeMonth = firstFree ? M.MONTHS[M.parseDate(M.freeTo).getMonth()] : '';
  $('price-h').textContent = firstFree ? 'Free in ' + freeMonth + '. Then ' + PRICE + ' a session.' : PRICE + ' a session.';
  $('price-p').textContent = 'No subscription. Book the evenings you want.';
  if (firstFree) $('hero-book').textContent = 'Book a free place';

  // Search engines list events from this.
  var ld = UP.filter(canBook).map(function (o) { var t = o.session, end = function (x) { return key(o) + 'T' + x + ':00'; }; return { '@context': 'https://schema.org', '@type': 'EducationEvent', name: 'GCSE maths paper session, ' + t.place, startDate: end(t.start), endDate: end(t.end), eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', eventStatus: 'https://schema.org/EventScheduled', location: { '@type': 'Place', name: t.venue || t.place, address: t.address + ', Milton Keynes' }, organizer: { '@type': 'Organization', name: 'MK Math', url: 'https://mkmath.co.uk/' }, offers: { '@type': 'Offer', price: free(o) ? '0' : PRICE.replace(/[^\d.]/g, ''), priceCurrency: 'GBP', url: location.href.split('#')[0] + '#join' } }; });
  if (ld.length) { var sc = el('script', '', JSON.stringify(ld)); sc.type = 'application/ld+json'; document.head.appendChild(sc); }

  // ---------- how long is left ----------
  (function () {
    var x = M.nextExam('GCSE'), big = $('weeks-h'), p = $('weeks-p'), ul = $('minis'); if (!x) { big.textContent = 'Start with one paper'; p.textContent = 'The earlier you begin, the more you’ll have behind you on the day.'; return; }
    var left = M.upcoming(60).filter(function (o) { return !o.cancelled && o.date < x.date; }).length;
    big.textContent = (x.weeks < 2 ? x.days + (x.days === 1 ? ' day' : ' days') : x.weeks + ' weeks') + ' until GCSE ' + x.name;
    p.textContent = 'It’s on ' + M.longDate(x.date) + '. ' + (left > 1 ? 'There are ' + left + ' sessions before it.' : left ? 'There’s one more session before it.' : '');
    for (var i = 0; i < Math.min(left, 40); i++) { var li = el('li', i ? '' : 'now'); if (!i) li.innerHTML = TICK; ul.appendChild(li); }
  })();

  // ---------- booking ----------
  // The host gets the booking by email, with a link that puts the student on the host's list, so nothing is ever typed twice.
  var form = $('join'), S = window.SHEET, KEY = 'mkmath.personal.v1', open = UP.filter(canBook), WAIT = 30000;
  open.forEach(function (o) {
    var l = el('label', 'date'), i = el('input'), b = el('span'); i.type = 'checkbox'; i.name = 'date'; i.value = key(o);
    b.appendChild(el('strong', '', M.longDate(o.date))); b.appendChild(el('span', '', o.session.place + ', ' + M.timeRange(o.session) + (free(o) ? '. Free' : '. ' + PRICE))); b.appendChild(el('small', '', o.session.under16)); l.appendChild(i); l.appendChild(b); $('join-dates').appendChild(l);
  });
  if (open.length === 1) form.querySelector('[name="date"]').checked = true;
  $('join-p').textContent = open.length ? 'Your paper will be printed and waiting.' : 'The next dates open soon.';
  if (!open.length) $('join-send').disabled = true;
  // Someone who has done the level check on this device brings it with them.
  var mine = null; try { mine = JSON.parse(localStorage.getItem(KEY)); } catch (x) { /* none */ }
  if (mine && (mine.tier === 'f' || mine.tier === 'h') && Array.isArray(mine.papers)) { form.querySelector('[name="tier"][value="' + mine.tier + '"]').checked = true; form.elements.grade.value = String(mine.grade || 0); }

  function picked() { return Array.prototype.filter.call(form.querySelectorAll('[name="date"]'), function (i) { return i.checked; }).map(function (i) { return open.filter(function (o) { return key(o) === i.value; })[0]; }); }
  function clash(tier, grade) { return tier === 'h' && grade > 0 && grade < 3 || tier === 'f' && grade > 5; }
  function details() {
    var f = form.elements, on = picked(), t = Array.prototype.filter.call(form.querySelectorAll('[name="tier"]'), function (i) { return i.checked; })[0], grade = +f.grade.value, tier = t && t.value || (grade > 5 ? 'h' : 'f');
    var o = { n: f.student.value.trim(), t: tier, g: grade, d: on.map(key) };
    if (mine && !mine.id && mine.tier === tier && Array.isArray(mine.papers) && mine.papers.some(function (p) { return p.marked; })) o.r = S.packRecord(mine);
    return { on: on, name: o.n, email: f.email.value.trim(), tier: t, sure: !!(t && t.value), grade: grade, use: tier, link: S.at('room/') + '#a=' + S.packBooking(o) };
  }
  function words(d) {
    return 'Student: ' + d.name + '\nEmail: ' + d.email + '\nSessions: ' + d.on.map(function (o) { return short(o) + ', ' + o.session.place; }).join('; ') + '\nLevel: GCSE ' + S.tier(d.use) + (d.sure ? '' : ' (not sure)') + ', ' + (d.grade ? 'grade ' + d.grade : 'grade not sure') + '\n\nPut them on the list:\n' + d.link;
  }
  function calendar(on) {
    function u(k, t) { return k.replace(/-/g, '') + 'T' + t.replace(':', '') + '00'; } function esc(s) { return s.replace(/([,;\\])/g, '\\$1'); }
    return 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//MK Math//EN\r\n' + on.map(function (o) { var t = o.session, k = key(o); return 'BEGIN:VEVENT\r\nUID:' + k + '@mkmath.co.uk\r\nDTSTAMP:' + k.replace(/-/g, '') + 'T000000Z\r\nDTSTART;TZID=Europe/London:' + u(k, t.start) + '\r\nDTEND;TZID=Europe/London:' + u(k, t.end) + '\r\nSUMMARY:MK Math: GCSE maths paper\r\nLOCATION:' + esc((t.venue ? t.venue + ', ' : '') + t.address) + '\r\nEND:VEVENT\r\n'; }).join('') + 'END:VCALENDAR\r\n';
  }
  function done(d) {
    var box = el('div', 'booked'); box.appendChild(el('h3', '', 'You’re booked, ' + d.name + '.')); box.firstChild.tabIndex = -1;
    d.on.forEach(function (o) { var t = o.session, p = el('p', 'b-date'); p.appendChild(el('strong', '', M.longDate(o.date) + ', ' + M.timeRange(t))); p.appendChild(el('span', '', (t.venue ? t.venue + ', ' : '') + t.address)); p.appendChild(el('span', '', t.how)); p.appendChild(el('span', '', t.under16)); box.appendChild(p); });
    box.appendChild(el('p', '', 'Bring your maths kit: pen, pencil, ruler, compasses, protractor and calculator. Your paper will be waiting.'));
    var acts = el('div', 'btns'), cal = el('a', 'btn', 'Add to calendar'); cal.href = URL.createObjectURL(new Blob([calendar(d.on)], { type: 'text/calendar' })); cal.download = 'mk-math.ics'; acts.appendChild(cal);
    var cant = el('a', 'btn quiet', 'Can’t make it?'); cant.href = 'mailto:' + M.address() + '?subject=' + encodeURIComponent('MK Math: can’t make it'); acts.appendChild(cant); box.appendChild(acts);
    form.textContent = ''; form.appendChild(box); box.firstChild.focus();
  }
  function fallback(d) {
    var text = words(d); $('join-after').hidden = false; $('join-lead').textContent = 'That didn’t send. Try again, or email it to ' + M.address() + '.';
    $('join-mail').href = 'mailto:' + M.address() + '?subject=' + encodeURIComponent('MK Math booking') + '&body=' + encodeURIComponent(text);
    $('join-copy').onclick = function () { var b = this; (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { b.textContent = 'Copied'; }, function () { window.prompt('Copy this message', text); }); };
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, d = details(), err = $('join-err'), b = $('join-send');
    var need = !d.on.length ? ['Pick an evening.', form.querySelector('[name="date"]')] : !d.name ? ['Add the student’s first name.', f.student] : !/^\S+@\S+\.\S+$/.test(d.email) ? ['Add an email address, so we can tell you if anything changes.', f.email] : !d.tier ? ['Pick a tier. “Not sure” is fine.', form.querySelector('[name="tier"]')] : d.sure && clash(d.use, d.grade) ? ['That grade isn’t on the ' + S.tier(d.use) + ' tier. Check the tier or the grade.', f.grade] : null;
    err.hidden = !need; if (need) { err.textContent = need[0]; if (need[1]) need[1].focus(); return; }
    if (!M.signupUrl) { fallback(d); $('join-lead').textContent = 'Send this from your email app to book.'; location.href = $('join-mail').href; return; }
    var fs = M.signupUrl === 'formsubmit', stop = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (stop) stop.abort(); }, WAIT), body = { email: d.email, message: words(d) };
    if (fs) { body._subject = 'MK Math booking: ' + d.name + ', ' + d.on.map(short).join(', '); body._template = 'box'; body._captcha = 'false'; }
    b.disabled = true; b.textContent = 'Booking…'; $('join-after').hidden = true;
    fetch(fs ? 'https://formsubmit.co/ajax/' + M.address() : M.signupUrl, { method: 'POST', referrerPolicy: 'origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body), signal: stop ? stop.signal : undefined })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        // FormSubmit can answer 200 and still refuse. Until its activation link is clicked it holds each message, which counts as sent.
        if (fs) return r.json().then(function (j) { if (String(j.success) !== 'true' && !/activation/i.test(j.message || '')) throw new Error(j.message); });
      })
      .then(function () { clearTimeout(timer); done(d); }, function () { clearTimeout(timer); b.disabled = false; b.textContent = 'Try again'; fallback(d); });
  });
})(window.MKM);
