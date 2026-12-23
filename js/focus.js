/* CampusKit — Focus Timer: timestamp-based 25/5 Pomodoro. */
(function () {
  'use strict';

  var FOCUS_MS = 25 * 60000;
  var BREAK_MS = 5 * 60000;
  var CIRC = 2 * Math.PI * 90;
  var ticker = null;

  function timer() { return CK.state.focus.timer; }
  function duration() { return timer().phase === 'focus' ? FOCUS_MS : BREAK_MS; }
  function remainingMs() {
    var t = timer();
    return t.running && t.endAt ? Math.max(0, t.endAt - Date.now()) : t.remainingMs;
  }
  function fmt(ms) {
    var sec = Math.ceil(ms / 1000);
    return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
  }

  function completeFocus() {
    var f = CK.state.focus;
    f.sessions++;
    f.totalMinutes += 25;
    CK.recordActivity();
    CK.addXp(15, 'focus session complete');
    CK.checkBadges();
    CK.save();
    CK.toast('Focus session finished! +15 XP · take a 5-minute break', 'ok');
  }

  function finishPhase(auto) {
    var t = timer();
    var wasFocus = t.phase === 'focus';
    t.running = false;
    t.endAt = null;
    if (wasFocus) {
      if (auto) completeFocus();
      t.phase = 'break';
      t.remainingMs = BREAK_MS;
    } else {
      t.phase = 'focus';
      t.remainingMs = FOCUS_MS;
      if (auto) CK.toast('Break over — ready for the next focus session', 'ok');
    }
    CK.save();
    if (CK.activeTab === 'focus') render(document.getElementById('content'));
  }

  function tick() {
    var t = timer();
    if (!t.running || !t.endAt) return;
    if (Date.now() >= t.endAt) {
      finishPhase(true);
      return;
    }
    if (CK.activeTab === 'focus') updateDisplay(document.getElementById('content'));
  }

  function ensureTicker() {
    if (!ticker) ticker = setInterval(tick, 250);
  }

  function start() {
    var t = timer();
    if (t.remainingMs <= 0) t.remainingMs = duration();
    t.endAt = Date.now() + t.remainingMs;
    t.running = true;
    CK.save();
    ensureTicker();
    render(document.getElementById('content'));
  }

  function pause() {
    var t = timer();
    t.remainingMs = remainingMs();
    t.running = false;
    t.endAt = null;
    CK.save();
    render(document.getElementById('content'));
  }

  function reset() {
    var t = timer();
    t.running = false;
    t.endAt = null;
    t.remainingMs = duration();
    CK.save();
    render(document.getElementById('content'));
  }

  function switchPhase(phase, manual) {
    var t = timer();
    if (manual && t.phase === phase) return;
    t.phase = phase;
    t.running = false;
    t.endAt = null;
    t.remainingMs = phase === 'focus' ? FOCUS_MS : BREAK_MS;
    CK.save();
    render(document.getElementById('content'));
  }

  function updateDisplay(root) {
    if (!root) return;
    var ms = remainingMs();
    var t = timer();
    var dig = document.getElementById('timerDigits');
    if (dig) dig.textContent = fmt(ms);
    var fill = document.getElementById('timerFill');
    if (fill) fill.setAttribute('stroke-dashoffset', String(CIRC * (1 - ms / duration())));
    var label = document.getElementById('timerStatus');
    if (label) label.textContent = t.running
      ? (t.phase === 'focus' ? 'Focus session in progress · timestamp-based' : 'Break in progress · timestamp-based')
      : (t.phase === 'focus' ? 'Ready to focus · 25 minutes for 15 XP' : 'Break ready · 5 minutes');
  }

  function render(root) {
    var t = timer();
    var ms = remainingMs();
    var f = CK.state.focus;
    var html = '<div class="stack">' +
      '<section class="card">' +
        '<h1>Focus Timer</h1>' +
        '<p class="card-sub">25-minute focus / 5-minute break, driven by wall-clock timestamps so background tabs stay accurate. Finishing a focus session awards <strong>15 XP</strong> and keeps your streak.</p>' +
        '<div class="timer-face">' +
          '<div class="phase-tabs">' +
            '<button type="button" class="phase-tab' + (t.phase === 'focus' ? ' active' : '') + '" data-phase="focus">Focus · 25 min</button>' +
            '<button type="button" class="phase-tab' + (t.phase === 'break' ? ' active' : '') + '" data-phase="break">Break · 5 min</button>' +
          '</div>' +
          '<div class="timer-ring">' +
            '<svg width="210" height="210" viewBox="0 0 210 210" aria-hidden="true">' +
              '<circle class="timer-track" cx="105" cy="105" r="90"></circle>' +
              '<circle class="timer-fill" id="timerFill" cx="105" cy="105" r="90" stroke-dasharray="' + CIRC.toFixed(2) + '" stroke-dashoffset="' + (CIRC * (1 - ms / duration())).toFixed(2) + '"></circle>' +
            '</svg>' +
            '<div id="timerDigits" class="timer-digits">' + fmt(ms) + '</div>' +
          '</div>' +
          '<p class="small muted" id="timerStatus"></p>' +
          '<div class="row">' +
            (t.running
              ? '<button type="button" class="btn btn-lg" id="timerPause">⏸ Pause</button>'
              : '<button type="button" class="btn btn-lg" id="timerStart">▶ ' + (ms < duration() && ms > 0 ? 'Resume' : 'Start') + '</button>') +
            '<button type="button" class="btn btn-secondary" id="timerReset">↺ Reset</button>' +
            '<button type="button" class="btn btn-ghost" id="timerSkip">Skip phase →</button>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<section class="card"><div class="card-head"><div><h2 class="card-title">Your focus record</h2><p class="card-sub">Timer state is saved in localStorage, so closing or reloading the page won’t lose a running session.</p></div></div>' +
        '<div class="grid grid-2">' +
          '<div class="stat"><div class="stat-val">' + f.sessions + '</div><div class="stat-label">Finished focus sessions</div></div>' +
          '<div class="stat"><div class="stat-val">' + f.totalMinutes + ' min</div><div class="stat-label">Total focused time</div></div>' +
        '</div>' +
        '<p class="small muted mt-2">Tip: if you leave the tab while a session runs, CampusKit completes it at the right timestamp when you return.</p>' +
      '</section>' +
    '</div>';
    root.innerHTML = html;
    updateDisplay(root);
    var startBtn = document.getElementById('timerStart');
    if (startBtn) startBtn.addEventListener('click', start);
    var pauseBtn = document.getElementById('timerPause');
    if (pauseBtn) pauseBtn.addEventListener('click', pause);
    document.getElementById('timerReset').addEventListener('click', reset);
    document.getElementById('timerSkip').addEventListener('click', function () { finishPhase(false); });
    root.querySelectorAll('[data-phase]').forEach(function (btn) {
      btn.addEventListener('click', function () { switchPhase(btn.dataset.phase, true); });
    });
    ensureTicker();
  }

  CK.registerModule('focus', {
    title: 'Focus Timer', icon: 'focus',
    navBadge: function () { return CK.state.focus.sessions ? String(CK.state.focus.sessions) : ''; },
    render: render,
    onLoad: function () {
      var t = timer();
      if (t.running && t.endAt && Date.now() >= t.endAt) {
        /* A session ended while the app was closed: complete it exactly once. */
        finishPhase(true);
      } else if (t.running) {
        ensureTicker();
      }
    }
  });
})();
