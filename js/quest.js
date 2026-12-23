/* CampusKit — Quest Mode: worlds, levels, scoring, stars, XP and badges. */
(function () {
  'use strict';

  var state = { world: 'python', session: null };

  function starsFor(correct, total) {
    var r = correct / total;
    if (r >= 1) return 3;
    if (r >= 0.8) return 2;
    if (r >= 0.6) return 1;
    return 0;
  }

  function renderWorlds(root) {
    var data = window.CK_DATA;
    var world = null;
    data.worlds.forEach(function (w) { if (w.id === state.world) world = w; });
    if (!world) world = data.worlds[0];
    state.world = world.id;

    var html = '<div class="stack">' +
      '<section class="card"><div class="card-head"><div><h1>Quest Mode</h1><p class="card-sub">Pass each level with 60% to unlock the next. Boss levels mix everything in the world.</p></div>' +
        '<span class="chip chip-accent">' + CK.starsHtml(data.worlds.reduce(function (sum, w) {
          return sum + w.levels.reduce(function (s, l) { return s + CK.levelProgress(l.id).stars; }, 0);
        }, 0), data.worlds.length * 18) + '</span></div>' +
        '<div class="world-tabs">' + data.worlds.map(function (w) {
          var passed = w.levels.filter(function (l) { return CK.levelProgress(l.id).stars > 0; }).length;
          return '<button type="button" class="world-tab' + (w.id === world.id ? ' active' : '') + '" data-world-tab="' + CK.esc(w.id) + '">' +
            w.icon + ' ' + CK.esc(w.name) + ' <span style="opacity:.75">' + passed + '/' + w.levels.length + '</span></button>';
        }).join('') + '</div>' +
        '<p class="small muted mb-1">' + CK.esc(world.blurb) + '</p>' +
        '<div class="level-grid">' + world.levels.map(function (l, i) {
          var p = CK.levelProgress(l.id);
          var unlocked = CK.isUnlocked(l.id);
          var cls = 'level-card' + (unlocked ? ' unlocked' : ' locked') + (l.boss ? ' boss' : '');
          var qCount = l.questions.length;
          return '<div class="' + cls + '">' +
            '<div class="level-top"><div class="level-num">' + (l.boss ? '★' : i + 1) + '</div>' +
              '<div style="flex:1;min-width:0"><div class="level-name">' + CK.esc(l.name) + '</div>' +
              '<div class="tiny muted">' + qCount + ' questions · ' + (l.boss ? '10/10 = 3★' : '5/5 = 3★') + '</div></div>' +
              CK.starsHtml(p.stars) + '</div>' +
            (unlocked
              ? '<div class="row-between"><span class="tiny muted">' + (p.attempts ? 'Best ' + p.bestScore + '% · ' + p.attempts + ' attempt' + (p.attempts > 1 ? 's' : '') : 'Not attempted yet') + '</span>' +
                '<button type="button" class="btn btn-sm' + (l.boss ? '' : '') + '" data-play="' + CK.esc(l.id) + '">' + (p.attempts ? 'Replay' : 'Start') + '</button></div>'
              : '<div class="tiny faint">🔒 Pass "' + CK.esc(world.levels[i - 1].name) + '" to unlock</div>') +
            '</div>';
        }).join('') + '</div>' +
      '</section>' +
      '<section class="card"><div class="card-head"><div><h2 class="card-title">How scoring works</h2></div></div>' +
        '<ul class="small muted" style="margin:0;padding-left:20px">' +
          '<li>Pass mark: <strong>60%</strong> (3/5 on normal levels, 6/10 on Boss). Every option shows an explanation after you answer.</li>' +
          '<li>Stars: normal 3/5 = 1★, 4/5 = 2★, 5/5 = 3★; Boss 6–7 = 1★, 8–9 = 2★, 10 = 3★.</li>' +
          '<li>XP: <strong>10 per correct answer</strong>, plus <strong>20 XP</strong> for a perfect score. On a replay you only earn the improvement over your previous best XP on that level.</li>' +
          '<li>Every 100 XP raises your player level. Failed a level? Use the Doubt Solver link for a step-by-step revision.</li>' +
        '</ul>' +
      '</section>' +
    '</div>';
    root.innerHTML = html;
  }

  function startLevel(root, levelId) {
    var info = CK.getLevel(levelId);
    if (!info || !CK.isUnlocked(levelId)) return false;
    state.session = { id: levelId, index: 0, correct: 0, answered: false, selected: null };
    state.world = info.world.id;
    renderQuiz(root);
    return true;
  }

  function renderQuiz(root) {
    var s = state.session;
    var info = CK.getLevel(s.id);
    var level = info.level;
    var q = level.questions[s.index];
    var total = level.questions.length;
    var pct = Math.round((s.index / total) * 100);

    var optsHtml = q.options.map(function (o, i) {
      var cls = 'opt';
      var badge = 'ABCD'[i];
      if (s.answered) {
        if (i === q.correct) cls += ' correct';
        else if (i === s.selected) cls += ' wrong';
      }
      return '<button type="button" class="' + cls + '" data-opt="' + i + '"' + (s.answered ? ' disabled' : '') + '>' +
        '<span class="opt-key">' + badge + '</span><span style="flex:1">' + CK.esc(o.t) +
        (s.answered ? '<span class="opt-why">' + CK.esc(o.e) + '</span>' : '') + '</span></button>';
    }).join('');

    var html = '<div class="quiz-wrap stack">' +
      '<div class="row-between"><button type="button" class="btn btn-ghost btn-sm" data-quit="1">← Back to levels</button>' +
        '<span class="chip chip-accent">' + (level.boss ? '⚔️ Boss · ' : '') + CK.esc(info.world.name) + ' / ' + CK.esc(level.name) + '</span></div>' +
      '<div class="quiz-progress"><div class="bar-label"><span>Question ' + (s.index + 1) + ' of ' + total + '</span><span>' + s.correct + ' correct so far</span></div>' +
        '<div class="bar"><span style="width:' + pct + '%"></span></div></div>' +
      '<section class="card">' +
        '<h2 class="quiz-q">' + CK.esc(q.q) + '</h2>' +
        '<div class="opt-list">' + optsHtml + '</div>' +
        (s.answered
          ? '<div class="msg ' + (s.selected === q.correct ? 'msg-ok' : 'msg-error') + ' mt-2">' +
              (s.selected === q.correct ? '✓ Correct!' : '✗ Not quite — the correct answer is ' + 'ABCD'[q.correct] + '.') +
              ' Read the explanation under each option, then continue.</div>' +
            '<button type="button" class="btn" data-next="1">' + (s.index === total - 1 ? 'See results →' : 'Next question →') + '</button>'
          : '<p class="tiny faint mt-2">Choose one option to reveal the explanation for every answer.</p>') +
      '</section>' +
    '</div>';
    root.innerHTML = html;
  }

  function finish(root) {
    var s = state.session;
    var info = CK.getLevel(s.id);
    var level = info.level;
    var total = level.questions.length;
    var scorePct = Math.round((s.correct / total) * 100);
    var passed = scorePct >= 60;
    var stars = starsFor(s.correct, total);
    var runXP = s.correct * 10 + (s.correct === total ? 20 : 0);
    var prev = CK.levelProgress(s.id);
    var earned = Math.max(0, runXP - (prev.bestXP || 0));
    var replay = prev.attempts > 0;

    CK.state.progress[s.id] = {
      stars: Math.max(prev.stars, stars),
      bestScore: Math.max(prev.bestScore, scorePct),
      bestXP: Math.max(prev.bestXP || 0, runXP),
      attempts: (prev.attempts || 0) + 1
    };
    if (passed) CK.recordActivity();
    CK.checkBadges();
    CK.save();
    if (earned) CK.addXp(earned, passed ? 'passed ' + level.name : level.name);

    var nextInWorld = info.world.levels[info.index + 1];
    var canAdvance = passed && nextInWorld && CK.isUnlocked(nextInWorld.id);

    var html = '<div class="quiz-wrap stack">' +
      '<section class="card">' +
        '<div class="row-between"><span class="chip ' + (passed ? 'chip-green' : 'chip-red') + '">' + (passed ? '✓ Level passed' : '✗ Pass mark is 60%') + '</span>' +
          CK.starsHtml(stars) + '</div>' +
        '<div class="mt-2"><div class="result-score">' + scorePct + '%</div>' +
          '<p class="muted">' + s.correct + ' of ' + total + ' correct · ' + CK.esc(info.world.name) + ' / ' + CK.esc(level.name) + '</p></div>' +
        '<div class="msg ' + (earned ? 'msg-ok' : 'msg-info') + '">' +
          (earned ? '<strong>+' + earned + ' XP earned</strong> (run value ' + runXP + ' XP' + (replay ? ', best previously ' + prev.bestXP + ' XP' : '') + ').'
                  : 'No new XP this time — on replays XP is awarded only when you beat your previous best.') +
        '</div>' +
        (!passed
          ? '<div class="msg msg-warn">Revise <strong>' + CK.esc(level.topic) + '</strong> step by step, then try again.</div>'
          : (stars < 3 ? '<p class="small muted">Tip: score ' + total + '/' + total + ' to earn all 3 stars and the +20 perfect bonus.</p>' : '<p class="small muted">Perfect score! Full stars and the +20 XP bonus earned.</p>')) +
        '<div class="row mt-2">' +
          (canAdvance ? '<button type="button" class="btn" data-play="' + CK.esc(nextInWorld.id) + '">Next: ' + CK.esc(nextInWorld.name) + ' →</button>' : '') +
          '<button type="button" class="btn btn-secondary" data-play="' + CK.esc(s.id) + '">Replay level</button>' +
          (!passed ? '<button type="button" class="btn btn-success" data-nav="doubt" data-query="' + CK.esc(level.topic) + '">📘 Revise in Doubt Solver</button>' : '') +
          '<button type="button" class="btn btn-ghost" data-quit="1">All levels</button>' +
        '</div>' +
      '</section>' +
    '</div>';
    root.innerHTML = html;
    state.session = null;
  }

  CK.registerModule('quest', {
    title: 'Quest Mode', icon: 'quest',
    navBadge: function () {
      var passed = Object.keys(CK.state.progress).filter(function (k) { return CK.state.progress[k].stars > 0; }).length;
      return passed + '/' + CK.allLevels().length;
    },
    render: function (root, params) {
      if (params && params.world) state.world = params.world;
      var rootEl = root;
      if (params && params.level && CK.isUnlocked(params.level)) {
        startLevel(rootEl, params.level);
        return;
      }
      renderWorlds(rootEl);
    }
  });

  /* Delegated events inside quest content */
  document.addEventListener('click', function (e) {
    var root = document.getElementById('content');
    if (!root || CK.activeTab !== 'quest') return;
    var mod = CK.modules.quest;
    var t = e.target;

    var worldBtn = t.closest('[data-world-tab]');
    if (worldBtn) { state.world = worldBtn.dataset.worldTab; renderWorlds(root); return; }

    var playBtn = t.closest('[data-play]');
    if (playBtn) { startLevel(root, playBtn.dataset.play); return; }

    var quitBtn = t.closest('[data-quit]');
    if (quitBtn) { state.session = null; renderWorlds(root); return; }

    var optBtn = t.closest('[data-opt]');
    if (optBtn && state.session && !state.session.answered) {
      var s = state.session;
      var q = CK.getLevel(s.id).level.questions[s.index];
      s.selected = Number(optBtn.dataset.opt);
      s.answered = true;
      if (s.selected === q.correct) s.correct++;
      renderQuiz(root);
      return;
    }

    var nextBtn = t.closest('[data-next]');
    if (nextBtn && state.session) {
      var s2 = state.session;
      var total = CK.getLevel(s2.id).level.questions.length;
      if (s2.index + 1 >= total) finish(root);
      else { s2.index++; s2.answered = false; s2.selected = null; renderQuiz(root); }
    }
  });
})();
