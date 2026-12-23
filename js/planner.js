/* CampusKit — Exam Planner: nearest-exam-weighted daily plan and quest links. */
(function () {
  'use strict';

  var SLOTS_PER_DAY = 3;
  var formError = '';

  function pendingTopics(sub) {
    return sub.topics.filter(function (t) { return !t.done; });
  }

  function buildSchedule() {
    var today = CK.todayStr();
    var subs = CK.state.planner.subjects.filter(function (s) { return CK.daysBetween(today, s.examDate) >= 0; });
    subs.sort(function (a, b) { return a.examDate.localeCompare(b.examDate) || a.name.localeCompare(b.name); });

    var queues = subs.map(function (s) {
      return { subject: s, items: pendingTopics(s).slice() };
    }).filter(function (q) { return q.items.length > 0; });

    var days = {};
    var maxDate = queues.reduce(function (m, q) { return q.subject.examDate > m ? q.subject.examDate : m; }, today);
    var span = Math.min(180, Math.max(0, CK.daysBetween(today, maxDate)));
    var overflow = [];

    for (var offset = 0; offset <= span; offset++) {
      var day = CK.addDays(today, offset);
      var active = queues.filter(function (q) {
        return q.items.length > 0 && CK.daysBetween(day, q.subject.examDate) >= 0;
      });
      if (!active.length) continue;

      var caps = active.map(function (q) { return Math.min(q.items.length, SLOTS_PER_DAY); });
      var budget = Math.min(SLOTS_PER_DAY, caps.reduce(function (a, b) { return a + b; }, 0));
      var alloc = active.map(function () { return 0; });
      var weights = active.map(function (q) {
        var remainingDays = Math.max(1, CK.daysBetween(day, q.subject.examDate) + 1);
        return 1 / remainingDays;
      });
      var sumW = weights.reduce(function (a, b) { return a + b; }, 0);

      /* Guarantee the nearest exam gets a slot first. */
      if (budget > 0 && caps[0] > 0) { alloc[0] = 1; budget--; }

      var fracs = active.map(function (q, i) {
        var raw = budget > 0 ? budget * weights[i] / sumW : 0;
        var base = Math.min(caps[i] - alloc[i], Math.floor(raw));
        alloc[i] += base;
        return { i: i, frac: raw - Math.floor(raw), deadline: q.subject.examDate, idx: i };
      });
      var used = alloc.reduce(function (a, b) { return a + b; }, 0);
      var slotsLeft = Math.max(0, budget + (alloc[0] > 0 ? 1 : 0) - used);
      fracs.sort(function (a, b) { return b.frac - a.frac || a.deadline.localeCompare(b.deadline) || a.idx - b.idx; });
      for (var k = 0; k < fracs.length && slotsLeft > 0; k++) {
        var idx = fracs[k].i;
        if (alloc[idx] < caps[idx]) { alloc[idx]++; slotsLeft--; }
      }

      var entries = [];
      active.forEach(function (q, i) {
        var n = Math.min(alloc[i], q.items.length);
        if (n > 0) entries.push({ subject: q.subject, topics: q.items.splice(0, n) });
      });
      if (entries.length) days[day] = entries;
    }

    queues.forEach(function (q) {
      q.items.forEach(function (t) { overflow.push({ subject: q.subject, topic: t }); });
    });
    if (overflow.length) {
      var lastDay = Object.keys(days).sort().pop() || today;
      var grouped = {};
      overflow.forEach(function (o) {
        var key = o.subject.id;
        if (!grouped[key]) grouped[key] = { subject: o.subject, topics: [] };
        grouped[key].topics.push(o.topic);
      });
      Object.keys(grouped).forEach(function (key) {
        if (!days[lastDay]) days[lastDay] = [];
        days[lastDay].push(grouped[key]);
      });
    }

    return { days: days, overflow: overflow.length };
  }

  function questLinks(sub) {
    var worldId = CK.worldForSubject(sub.name);
    if (!worldId) return null;
    var world = window.CK_DATA.worlds.filter(function (w) { return w.id === worldId; })[0];
    if (!world) return null;
    var unfinished = world.levels.filter(function (l) { return !CK.levelProgress(l.id).stars; }).slice(0, 6);
    return { world: world, unfinished: unfinished };
  }

  function render(root) {
    var today = CK.todayStr();
    var subjects = CK.state.planner.subjects.slice().sort(function (a, b) { return a.examDate.localeCompare(b.examDate); });
    var sched = buildSchedule();
    var dayKeys = Object.keys(sched.days).sort();
    var totalTopics = subjects.reduce(function (n, s) { return n + s.topics.length; }, 0);
    var doneTopics = subjects.reduce(function (n, s) { return n + s.topics.filter(function (t) { return t.done; }).length; }, 0);
    var pct = totalTopics ? Math.round(100 * doneTopics / totalTopics) : 0;

    var html = '<div class="stack">' +
      '<section class="card">' +
        '<h1>Exam Planner</h1>' +
        '<p class="card-sub">Add subjects, exam dates and topics. Your daily plan gives extra slots to the nearest exams first.</p>' +
        (formError ? '<div class="msg msg-error">' + CK.esc(formError) + '</div>' : '') +
        '<form id="examForm" class="form-grid mt-2" novalidate>' +
          '<label class="field">Subject name<input type="text" id="examName" placeholder="e.g. Data Structures" maxlength="120" required></label>' +
          '<label class="field">Exam date<input type="date" id="examDate" required></label>' +
          '<label class="field full">Topics (one per line, or comma separated)<textarea id="examTopics" placeholder="Arrays&#10;Stacks and Queues&#10;Sorting" rows="3" required></textarea></label>' +
          '<div class="full row"><button type="submit" class="btn">+ Add subject &amp; plan</button><span class="small muted">Up to ' + SLOTS_PER_DAY + ' topic slots per day</span></div>' +
        '</form>' +
      '</section>';

    if (!subjects.length) {
      html += '<section class="card empty"><span class="empty-emoji">🗓️</span><h3>No exams added yet</h3><p>Add your first subject above to generate a day-by-day revision plan.</p></section>';
    } else {
      html += '<section class="card"><div class="card-head"><div><h2 class="card-title">Overall progress</h2>' +
        '<p class="card-sub">' + doneTopics + ' of ' + totalTopics + ' topics ticked off</p></div>' +
        '<span class="chip chip-green">' + pct + '%</span></div>' +
        '<div class="bar bar-green"><span style="width:' + pct + '%"></span></div>' +
        '<div class="divider"></div>' +
        '<div class="item-list">' + subjects.map(function (s) {
          var d = CK.daysBetween(today, s.examDate);
          var done = s.topics.filter(function (t) { return t.done; }).length;
          var chip = d < 0 ? '<span class="chip chip-red">Past</span>' : d === 0 ? '<span class="chip chip-red">Today</span>' : '<span class="chip chip-amber">' + d + ' day' + (d === 1 ? '' : 's') + ' left</span>';
          return '<div class="item-row"><div class="grow"><div style="font-weight:700">' + CK.esc(s.name) + '</div>' +
            '<div class="tiny muted">Exam ' + CK.fmtDate(s.examDate) + ' · ' + done + '/' + s.topics.length + ' topics done</div></div>' +
            chip + '<button type="button" class="btn btn-sm btn-secondary" data-add-topic="' + CK.esc(s.id) + '">+ Topic</button>' +
            '<button type="button" class="btn btn-sm btn-danger" data-del-subject="' + CK.esc(s.id) + '">Delete</button></div>' +
            '<div class="topic-chips" style="padding:0 4px 4px">' + s.topics.map(function (t) {
              return '<button type="button" class="topic-chip" data-toggle-topic="' + CK.esc(s.id) + ':' + CK.esc(t.id) + '"' +
                (t.done ? ' style="text-decoration:line-through;opacity:.6"' : '') + '>' + (t.done ? '✓ ' : '') + CK.esc(t.title) + '</button>';
            }).join('') + '</div>';
        }).join('') + '</div></section>';

      if (sched.overflow) {
        html += '<div class="msg msg-warn">Heavy workload: ' + sched.overflow + ' topic(s) could not fit before exam day at ' + SLOTS_PER_DAY + ' slots/day, so they were placed on the last planned day. Start earlier or split large topics.</div>';
      }

      html += '<section class="card"><div class="card-head"><div><h2 class="card-title">Daily study plan</h2>' +
        '<p class="card-sub">Nearest exams are weighted first. Tick a topic to mark it done.</p></div>' +
        '<span class="chip chip-accent">' + dayKeys.length + ' day' + (dayKeys.length === 1 ? '' : 's') + '</span></div>' +
        (dayKeys.length ? '<div class="stack">' + dayKeys.map(function (day) {
          var rel = CK.daysBetween(today, day);
          var label = rel === 0 ? 'Today' : rel === 1 ? 'Tomorrow' : CK.fmtDate(day, { weekday: 'short', day: 'numeric', month: 'short' });
          return '<div class="item-row" style="align-items:flex-start"><div style="flex:0 0 105px"><strong>' + CK.esc(label) + '</strong><div class="tiny faint">' + CK.esc(day) + '</div></div>' +
            '<div style="flex:1;min-width:180px">' + sched.days[day].map(function (e) {
              return '<div class="mb-1"><span class="chip chip-blue">' + CK.esc(e.subject.name) + '</span></div>' +
                e.topics.map(function (t) {
                  return '<label class="check-line"><input type="checkbox" data-check-topic="' + CK.esc(e.subject.id) + ':' + CK.esc(t.id) + '"><span>' + CK.esc(t.title) + '</span></label>';
                }).join('');
            }).join('') + '</div></div>';
        }).join('') + '</div>' : '<div class="empty">All topics are ticked off — nice work!</div>') +
      '</section>';

      var withQuests = subjects.map(function (s) { return { subject: s, q: questLinks(s) }; }).filter(function (x) { return x.q && x.q.unfinished.length; });
      if (withQuests.length) {
        html += '<section class="card"><div class="card-head"><div><h2 class="card-title">Unfinished quest levels for your subjects</h2>' +
          '<p class="card-sub">Revision practice matched by subject name (Python, DSA, Maths).</p></div></div>' +
          '<div class="stack">' + withQuests.map(function (x) {
            return '<div><p class="small" style="font-weight:700">' + CK.esc(x.subject.name) + ' <span class="muted">· ' + CK.esc(x.q.world.name) + ' quests</span></p>' +
              '<div class="topic-chips">' + x.q.unfinished.map(function (l) {
                var unlocked = CK.isUnlocked(l.id);
                return '<button type="button" class="topic-chip" data-nav="quest" data-world="' + CK.esc(x.q.world.id) + '"' +
                  (unlocked ? ' data-level="' + CK.esc(l.id) + '"' : ' disabled title="Pass the previous level first"') + '>' +
                  (unlocked ? '▶ ' : '🔒 ') + CK.esc(l.name) + '</button>';
              }).join('') + '</div></div>';
          }).join('') + '</div></section>';
      }
    }
    root.innerHTML = html;

    document.getElementById('examForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('examName').value.trim();
      var date = document.getElementById('examDate').value;
      var raw = document.getElementById('examTopics').value;
      var topics = raw.split(/[\n,]+/).map(function (t) { return t.trim(); }).filter(Boolean);
      if (!name) { formError = 'Enter a subject name.'; render(root); return; }
      if (!CK.parseISO(date)) { formError = 'Choose a valid exam date.'; render(root); return; }
      if (CK.daysBetween(today, date) < 0) { formError = 'Exam date cannot be in the past.'; render(root); return; }
      if (!topics.length) { formError = 'Add at least one topic.'; render(root); return; }
      CK.state.planner.subjects.push({
        id: CK.uid(), name: name, examDate: date,
        topics: topics.slice(0, 150).map(function (t) { return { id: CK.uid(), title: t.slice(0, 200), done: false }; })
      });
      formError = '';
      CK.checkBadges();
      CK.save();
      render(root);
      CK.toast('Added ' + name + ' to your plan', 'ok');
    });

    root.querySelectorAll('[data-del-subject]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.dataset.delSubject;
        CK.state.planner.subjects = CK.state.planner.subjects.filter(function (s) { return s.id !== id; });
        CK.save();
        render(root);
      });
    });

    function toggleTopic(key, forceValue) {
      var parts = key.split(':');
      var sub = CK.state.planner.subjects.filter(function (s) { return s.id === parts[0]; })[0];
      if (!sub) return;
      var topic = sub.topics.filter(function (t) { return t.id === parts[1]; })[0];
      if (!topic) return;
      topic.done = forceValue === undefined ? !topic.done : forceValue;
      CK.save();
      render(root);
    }
    root.querySelectorAll('[data-toggle-topic]').forEach(function (btn) {
      btn.addEventListener('click', function () { toggleTopic(btn.dataset.toggleTopic); });
    });
    root.querySelectorAll('[data-check-topic]').forEach(function (box) {
      box.addEventListener('change', function () { toggleTopic(box.dataset.checkTopic, box.checked); });
    });

    root.querySelectorAll('[data-add-topic]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.dataset.addTopic;
        var sub = CK.state.planner.subjects.filter(function (s) { return s.id === id; })[0];
        if (!sub) return;
        var title = window.prompt('New topic for ' + sub.name + ':');
        if (title == null || !title.trim()) return;
        sub.topics.push({ id: CK.uid(), title: title.trim().slice(0, 200), done: false });
        CK.save();
        render(root);
      });
    });
  }

  CK.registerModule('planner', {
    title: 'Exam Planner', icon: 'planner',
    render: render
  });
})();
