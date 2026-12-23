/* CampusKit — Attendance (75% rule) and CGPA calculator. */
(function () {
  'use strict';

  var GRADES = { O: 10, 'A+': 9, A: 8, 'B+': 7, B: 6, C: 5 };
  var attError = '', cgpaError = '';

  function intVal(v) {
    if (!/^\d+$/.test(String(v).trim())) return null;
    return Number(v);
  }

  function attendanceInfo(a, t) {
    var pct = t ? Math.round((a / t) * 1000) / 10 : 0;
    if (a * 4 >= 3 * t) {
      /* floor(a / 0.75 - t) using exact integer arithmetic */
      return { pct: pct, below: false, value: Math.floor((4 * a - 3 * t) / 3) };
    }
    return { pct: pct, below: true, value: 3 * t - 4 * a };
  }

  function render(root) {
    var att = CK.state.attendance.subjects;
    var cg = CK.state.cgpa;

    var html = '<div class="stack">' +
      '<section class="card">' +
        '<h1>Attendance &amp; CGPA</h1>' +
        '<p class="card-sub">Keep 75% attendance and forecast your semester CGPA — all calculated locally.</p>' +
      '</section>' +
      '<section class="card">' +
        '<div class="card-head"><div><h2 class="card-title">Attendance tracker</h2><p class="card-sub">Target: 75% · Formula uses exact integer arithmetic</p></div>' +
          '<span class="chip chip-accent">' + att.length + ' subject' + (att.length === 1 ? '' : 's') + '</span></div>' +
        (attError ? '<div class="msg msg-error">' + CK.esc(attError) + '</div>' : '') +
        '<form id="attForm" class="inline-form" novalidate>' +
          '<label class="field full-sm">Subject<input type="text" id="attName" placeholder="e.g. Operating Systems" maxlength="120" required></label>' +
          '<label class="field">Classes attended<input type="number" id="attAttended" min="0" step="1" placeholder="0" required></label>' +
          '<label class="field">Total classes<input type="number" id="attTotal" min="1" step="1" placeholder="0" required></label>' +
          '<button type="submit" class="btn">+ Add</button>' +
        '</form>' +
        '<div class="divider"></div>' +
        (att.length ? '<div class="item-list">' + att.map(function (s) {
          var info = attendanceInfo(s.attended, s.total);
          var barCls = info.below ? 'bar-red' : 'bar-green';
          return '<div class="item-row" style="align-items:flex-start"><div class="grow">' +
            '<div class="row-between"><strong>' + CK.esc(s.name) + '</strong><span class="small muted">' + s.attended + ' / ' + s.total + ' classes · ' + info.pct + '%</span></div>' +
            '<div class="bar ' + barCls + ' mt-1"><span style="width:' + Math.min(100, info.pct) + '%"></span></div>' +
            '<div class="small mt-1 ' + (info.below ? 'chip chip-red' : 'chip chip-green') + '">' +
              (info.below
                ? 'Attend ' + info.value + ' class' + (info.value === 1 ? '' : 'es') + ' in a row to reach 75%'
                : 'You can skip ' + info.value + ' class' + (info.value === 1 ? '' : 'es') + ' and stay at 75%') +
            '</div></div>' +
            '<div class="row"><button type="button" class="btn btn-sm btn-secondary" data-att-hit="' + CK.esc(s.id) + '" title="Mark one class attended">+ Attended</button>' +
              '<button type="button" class="btn btn-sm btn-secondary" data-att-miss="' + CK.esc(s.id) + '" title="Mark one class missed/skipped">+ Missed</button>' +
              '<button type="button" class="btn btn-sm btn-danger" data-att-del="' + CK.esc(s.id) + '">✕</button></div></div>';
        }).join('') + '</div>' : '<p class="empty muted">No subjects added yet. Enter attendance counts above.</p>') +
        '<p class="tiny faint mt-2">At or above 75%: skippable = floor(attended / 0.75 − total). Below 75%: classes needed in a row = 3 × total − 4 × attended.</p>' +
      '</section>' +

      '<section class="card">' +
        '<div class="card-head"><div><h2 class="card-title">CGPA calculator</h2><p class="card-sub">Grade points: O=10, A+=9, A=8, B+=7, B=6, C=5 · weighted by credits</p></div></div>' +
        (cgpaError ? '<div class="msg msg-error">' + CK.esc(cgpaError) + '</div>' : '') +
        '<form id="cgpaPrevForm" class="form-grid" novalidate>' +
          '<label class="field">Previous CGPA (optional)<input type="number" id="prevCgpa" min="0" max="10" step="0.01" placeholder="e.g. 8.2" value="' + CK.esc(cg.previousCgpa) + '"></label>' +
          '<label class="field">Previous credits (optional)<input type="number" id="prevCredits" min="0" step="0.5" placeholder="e.g. 80" value="' + CK.esc(cg.previousCredits) + '"></label>' +
          '<div class="full row"><button type="submit" class="btn btn-secondary">Save previous record</button></div>' +
        '</form>' +
        '<div class="divider"></div>' +
        '<form id="cgpaForm" class="inline-form" novalidate>' +
          '<label class="field full-sm">This semester subject<input type="text" id="cgName" placeholder="e.g. Database Systems" maxlength="120" required></label>' +
          '<label class="field">Credits<input type="number" id="cgCredits" min="0.5" max="20" step="0.5" placeholder="4" required></label>' +
          '<label class="field">Grade<select id="cgGrade">' + Object.keys(GRADES).map(function (g) {
            return '<option value="' + CK.esc(g) + '">' + CK.esc(g) + ' (' + GRADES[g] + ')</option>';
          }).join('') + '</select></label>' +
          '<button type="submit" class="btn">+ Add</button>' +
        '</form>' +
        '<div class="divider"></div>' +
        cgpaBlock() +
      '</section>' +
    '</div>';
    root.innerHTML = html;

    document.getElementById('attForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('attName').value.trim();
      var a = intVal(document.getElementById('attAttended').value);
      var t = intVal(document.getElementById('attTotal').value);
      if (!name) { attError = 'Enter a subject name.'; render(root); return; }
      if (t === null || t <= 0) { attError = 'Total classes must be a positive whole number (zero classes is invalid).'; render(root); return; }
      if (a === null || a < 0) { attError = 'Classes attended must be a whole number of 0 or more.'; render(root); return; }
      if (a > t) { attError = 'Attended classes cannot exceed total classes.'; render(root); return; }
      CK.state.attendance.subjects.push({ id: CK.uid(), name: name, attended: a, total: t });
      attError = '';
      CK.save(); render(root); CK.toast('Added ' + name, 'ok');
    });

    document.getElementById('cgpaPrevForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var pc = document.getElementById('prevCgpa').value.trim();
      var cr = document.getElementById('prevCredits').value.trim();
      var pcg = pc === '' ? '' : Number(pc);
      var pcr = cr === '' ? '' : Number(cr);
      if ((pcg !== '' && (!isFinite(pcg) || pcg < 0 || pcg > 10)) || (pcr !== '' && (!isFinite(pcr) || pcr < 0))) {
        cgpaError = 'Previous CGPA must be 0–10 and previous credits 0 or more.'; render(root); return;
      }
      if ((pc === '') !== (cr === '')) {
        cgpaError = 'Enter both previous CGPA and previous credits, or leave both blank.'; render(root); return;
      }
      CK.state.cgpa.previousCgpa = pcg;
      CK.state.cgpa.previousCredits = pcr;
      cgpaError = '';
      CK.save(); render(root);
    });

    document.getElementById('cgpaForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('cgName').value.trim();
      var credits = Number(document.getElementById('cgCredits').value);
      var grade = document.getElementById('cgGrade').value;
      if (!name) { cgpaError = 'Enter a subject name.'; render(root); return; }
      if (!isFinite(credits) || credits <= 0) { cgpaError = 'Credits must be greater than zero.'; render(root); return; }
      if (!GRADES[grade]) { cgpaError = 'Choose a valid grade.'; render(root); return; }
      CK.state.cgpa.subjects.push({ id: CK.uid(), name: name, credits: credits, grade: grade });
      cgpaError = '';
      CK.save(); render(root);
    });

    root.querySelectorAll('[data-att-hit], [data-att-miss]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var s = CK.state.attendance.subjects.filter(function (x) { return x.id === (btn.dataset.attHit || btn.dataset.attMiss); })[0];
        if (!s) return;
        if (btn.dataset.attHit) s.attended++;
        s.total++;
        CK.save(); render(root);
      });
    });
    root.querySelectorAll('[data-att-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        CK.state.attendance.subjects = CK.state.attendance.subjects.filter(function (x) { return x.id !== btn.dataset.attDel; });
        CK.save(); render(root);
      });
    });
    root.querySelectorAll('[data-cg-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        CK.state.cgpa.subjects = CK.state.cgpa.subjects.filter(function (x) { return x.id !== btn.dataset.cgDel; });
        CK.save(); render(root);
      });
    });
  }

  function cgpaBlock() {
    var cg = CK.state.cgpa;
    if (!cg.subjects.length) return '<p class="empty muted">Add this semester’s subjects and grades above to see SGPA and CGPA.</p>';
    var semCredits = cg.subjects.reduce(function (n, s) { return n + s.credits; }, 0);
    var semPoints = cg.subjects.reduce(function (n, s) { return n + s.credits * GRADES[s.grade]; }, 0);
    var sgpa = semCredits ? semPoints / semCredits : 0;
    var prevCgpa = cg.previousCgpa === '' ? 0 : Number(cg.previousCgpa);
    var prevCredits = cg.previousCredits === '' ? 0 : Number(cg.previousCredits);
    var cumulative = (prevCredits > 0 && prevCgpa > 0)
      ? (prevCgpa * prevCredits + semPoints) / (prevCredits + semCredits)
      : sgpa;

    return '<div class="grid grid-2 mb-2">' +
      '<div class="stat"><div class="stat-val">' + sgpa.toFixed(2) + '</div><div class="stat-label">This semester SGPA (' + semCredits + ' credits)</div></div>' +
      '<div class="stat"><div class="stat-val">' + cumulative.toFixed(2) + '</div><div class="stat-label">Projected CGPA' + (prevCredits > 0 ? ' (incl. ' + prevCredits + ' previous credits)' : '') + '</div></div>' +
      '</div>' +
      '<div class="table-wrap"><table><thead><tr><th>Subject</th><th class="num">Credits</th><th>Grade</th><th class="num">Points</th><th></th></tr></thead><tbody>' +
      cg.subjects.map(function (s) {
        return '<tr><td>' + CK.esc(s.name) + '</td><td class="num">' + s.credits + '</td><td>' + CK.esc(s.grade) + ' (' + GRADES[s.grade] + ')</td>' +
          '<td class="num">' + (s.credits * GRADES[s.grade]).toFixed(1) + '</td>' +
          '<td><button type="button" class="btn btn-sm btn-danger" data-cg-del="' + CK.esc(s.id) + '">✕</button></td></tr>';
      }).join('') +
      '</tbody></table></div>' +
      '<p class="tiny faint mt-1">SGPA = Σ(credits × grade point) ÷ Σcredits. CGPA weights previous credits with this semester’s credit-weighted points.</p>';
  }

  CK.registerModule('attendance', {
    title: 'Attendance & CGPA', icon: 'attendance',
    render: render
  });
})();
