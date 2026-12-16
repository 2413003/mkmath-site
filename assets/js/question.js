/* Homepage: question of the day. Type an answer, get a hint, or see the method marked the way an examiner would. */
(function (M) {
  'use strict';
  var box = document.getElementById('qd'); if (!box) return;
  var $ = function (id) { return document.getElementById(id); };
  var KEY = 'mkmath.daily.v1', TICK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2.5 11.5l4.5 5L17.5 3"/></svg>';
  var form = $('qd-form'), input = $('qd-in'), msg = $('qd-msg'), work = $('qd-work'), check = $('qd-check'), hint = $('qd-hint'), method = $('qd-method');
  var q, tier, tries, today, mem = read();
  function units(s) { return s.replace(/(\d) (cm|km|m|g|minutes)(?![a-z])/g, '$1&nbsp;$2'); }      // keep "2 m" on one line

  function read() { try { var d = JSON.parse(localStorage.getItem(KEY) || '{}'); return { tier: d.tier === 'h' ? 'h' : 'f', last: d.last || '', streak: +d.streak || 0, done: d.done || {} }; } catch (e) { return { tier: 'f', last: '', streak: 0, done: {} }; } }
  function write() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* private browsing: the question still works, the streak just isn't kept */ } }
  function yesterday() { var d = new Date(); return M.dateKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1)); }
  function say(text, soft) { msg.innerHTML = text; msg.classList.toggle('is-soft', !!soft); }
  function streak() {
    var alive = mem.streak > 0 && (mem.last === today || mem.last === yesterday());
    $('qd-streak').hidden = !alive;
    if (alive) $('qd-streak-n').textContent = mem.streak + (mem.streak === 1 ? ' day' : '-day streak');
  }

  function steps(marked) {
    work.innerHTML = '';
    q.steps.forEach(function (s) {
      var li = document.createElement('li'); li.textContent = s[0];
      var m = document.createElement('span'); m.innerHTML = s[1] + (marked ? TICK : ''); li.appendChild(m);
      work.appendChild(li);
    });
  }
  function finish() { input.disabled = true; check.hidden = hint.hidden = method.hidden = true; }

  function load(t) {
    today = M.dateKey(new Date()); tier = t; tries = 0;
    q = window.MKMQuestion(t, new Date());
    document.querySelectorAll('[data-tier]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.tier === t)); });
    $('qd-no').textContent = new Date().getDate();
    $('qd-text').innerHTML = q.text.map(function (p) { return '<p>' + units(p) + '</p>'; }).join('') + '<p>' + (q.calc ? 'You can use a calculator.' : 'You won’t need a calculator.') + '</p>';
    $('qd-pre').innerHTML = q.pre; $('qd-post').textContent = q.post; $('qd-marks').textContent = '(' + q.marks + ' marks)';
    input.value = ''; input.disabled = false; input.inputMode = q.frac ? 'text' : 'decimal'; input.placeholder = q.frac ? 'e.g. 2/3' : '';
    work.innerHTML = ''; check.hidden = hint.hidden = method.hidden = false; hint.disabled = false;
    say('', true);
    var was = mem.done[t] && mem.done[t][0] === today ? mem.done[t][1] : '';
    if (was) { input.value = q.show; steps(was === 'y'); finish(); say(was === 'y' ? 'Done for today. A new question lands at midnight.' : 'You looked at the method today. A new question lands at midnight.', true); }
    streak();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = window.MKMQuestion.parse(input.value);
    if (v == null) { say(q.frac ? 'Type your answer as a fraction, like 2/3.' : 'Type your answer as a number.'); input.focus(); return; }
    if (!window.MKMQuestion.right(q, v)) {
      tries++;
      say(tries === 1 ? 'Not quite. Check your working and try again.' : 'Still not there. Try the hint, or see the method.');
      input.select(); return;
    }
    if (mem.last !== today) { mem.streak = mem.last === yesterday() ? mem.streak + 1 : 1; mem.last = today; }
    mem.done[tier] = [today, 'y']; write();
    steps(true); finish(); streak();
    say('Correct. Here’s how the marks are given: M is for method, A is for the right answer.', true);
    var r = input.getBoundingClientRect();
    M.celebrate({ title: 'Full marks: ' + q.marks + ' out of ' + q.marks, text: mem.streak > 1 ? 'That’s a ' + mem.streak + '-day streak.' : 'Come back tomorrow for the next one.', x: r.left + r.width / 2, y: r.top });
  });
  hint.addEventListener('click', function () { say('Hint: ' + q.hint, true); hint.disabled = true; input.focus(); });
  method.addEventListener('click', function () {
    mem.done[tier] = [today, 'n']; write();
    input.value = q.show; steps(false); finish();
    say('M is for method, A is for the right answer. The other tier is still there to try.', true);
  });
  document.querySelectorAll('[data-tier]').forEach(function (b) { b.addEventListener('click', function () { mem.tier = b.dataset.tier; write(); load(b.dataset.tier); }); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && M.dateKey(new Date()) !== today) load(tier); });   // left open overnight
  load(mem.tier);
})(window.MKM);
