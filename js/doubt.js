/* CampusKit — Doubt Solver: searchable built-in step-by-step library. */
(function () {
  'use strict';

  var state = { query: '', world: 'all', selected: null };

  function tokens(text) {
    return (text || '').toLowerCase().replace(/[^a-z0-9+#\s]/g, ' ').split(/\s+/).filter(function (w) { return w.length > 1; });
  }

  function scoreEntry(entry, qTokens) {
    if (!qTokens.length) return 1;
    var title = (entry.title + ' ' + (entry.levelId || '')).toLowerCase();
    var keys = entry.keywords.join(' ').toLowerCase();
    var body = (entry.steps.join(' ') + ' ' + entry.example).toLowerCase();
    var score = 0;
    qTokens.forEach(function (t) {
      if (title.indexOf(t) !== -1) score += 6;
      if (keys === t || entry.keywords.some(function (k) { return k.toLowerCase() === t; })) score += 5;
      else if (keys.indexOf(t) !== -1) score += 3;
      if (body.indexOf(t) !== -1) score += 1;
    });
    return score;
  }

  function matches() {
    var qTokens = tokens(state.query);
    var list = window.CK_DATA.doubts.map(function (d) { return { entry: d, score: scoreEntry(d, qTokens) }; });
    if (qTokens.length) list = list.filter(function (x) { return x.score > 0; });
    if (state.world !== 'all') list = list.filter(function (x) { return x.entry.world === state.world; });
    list.sort(function (a, b) { return b.score - a.score || a.entry.title.localeCompare(b.entry.title); });
    return list;
  }

  function findByTopic(topic) {
    var t = (topic || '').toLowerCase();
    var all = window.CK_DATA.doubts;
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === t || all[i].levelId === t || all[i].title.toLowerCase() === t) return all[i];
    }
    var ranked = all.map(function (d) { return { d: d, s: scoreEntry(d, tokens(t)) }; }).sort(function (a, b) { return b.s - a.s; });
    return ranked.length && ranked[0].s > 0 ? ranked[0].d : null;
  }

  function renderDetail(root, entry) {
    var levelInfo = entry.levelId ? CK.getLevel(entry.levelId) : null;
    var canPractice = levelInfo && CK.isUnlocked(levelInfo.level.id);
    var worldName = { python: 'Python', dsa: 'DSA', maths: 'Maths' }[entry.world] || 'General';

    var related = (entry.related || []).map(function (id) {
      return window.CK_DATA.doubts.filter(function (d) { return d.id === id; })[0];
    }).filter(Boolean);

    var html = '<div class="stack">' +
      '<div class="row-between"><button type="button" class="btn btn-ghost btn-sm" data-doubt-back="1">← All topics</button>' +
        '<span class="chip chip-blue">' + CK.esc(worldName) + '</span></div>' +
      '<section class="card">' +
        '<h1>' + CK.esc(entry.title) + '</h1>' +
        '<p class="small muted">Step-by-step explanation with a worked example</p>' +
        '<h3 class="mt-2">Steps</h3>' +
        '<ol class="step-list">' + entry.steps.map(function (st) { return '<li><span>' + CK.esc(st) + '</span></li>'; }).join('') + '</ol>' +
        '<h3 class="mt-2">Example</h3>' +
        '<pre><code>' + CK.esc(entry.example) + '</code></pre>' +
        '<div class="row mt-2">' +
          (levelInfo
            ? (canPractice
                ? '<button type="button" class="btn" data-nav="quest" data-world="' + CK.esc(levelInfo.world.id) + '" data-level="' + CK.esc(levelInfo.level.id) + '">▶ Practice: ' + CK.esc(levelInfo.level.name) + '</button>'
                : '<span class="chip chip-amber">🔒 Pass the previous quest level to practice this topic</span>')
            : '<button type="button" class="btn" data-nav="codehelper">🔍 Check your code patterns</button>') +
          '<button type="button" class="btn btn-secondary" data-doubt-search="' + CK.esc(entry.keywords.slice(0, 3).join(' ')) + '">Find similar topics</button>' +
        '</div>' +
      '</section>' +
      (related.length ? '<section class="card"><h2 class="card-title">Related topics</h2><div class="topic-chips mt-1">' +
        related.map(function (r) { return '<button type="button" class="topic-chip" data-open-doubt="' + CK.esc(r.id) + '">' + CK.esc(r.title) + '</button>'; }).join('') +
        '</div></section>' : '') +
    '</div>';
    root.innerHTML = html;
  }

  function renderList(root) {
    var list = matches();
    var q = state.query.trim();
    var worlds = [{ id: 'all', name: 'All worlds' }].concat(window.CK_DATA.worlds.map(function (w) { return { id: w.id, name: w.icon + ' ' + w.name }; }));

    var resultHtml;
    if (!list.length) {
      var suggestions = window.CK_DATA.doubts.slice(0, 6);
      resultHtml = '<div class="empty"><span class="empty-emoji">🔎</span>' +
        '<h3>No built-in explanation found' + (q ? ' for “' + CK.esc(q) + '”' : '') + '</h3>' +
        '<p>CampusKit works offline with a fixed library, so it cannot answer arbitrary questions. Try a keyword like <code>loops</code>, <code>matrix</code>, <code>stack</code> or <code>integration</code>.</p>' +
        '</div>' +
        '<p class="section-label mt-2">Related topics you can explore</p>' +
        '<div class="topic-chips">' + suggestions.map(function (r) {
          return '<button type="button" class="topic-chip" data-open-doubt="' + CK.esc(r.id) + '">' + CK.esc(r.title) + '</button>';
        }).join('') + '</div>';
    } else {
      resultHtml = '<div class="item-list">' + list.map(function (x) {
        var d = x.entry;
        var wName = { python: '🐍 Python', dsa: '🧩 DSA', maths: '📐 Maths' }[d.world] || 'General';
        return '<div class="item-row"><div class="grow"><div style="font-weight:700">' + CK.esc(d.title) + '</div>' +
          '<div class="tiny muted">' + CK.esc(wName) + ' · ' + d.steps.length + ' steps · example included</div></div>' +
          '<button type="button" class="btn btn-sm btn-secondary" data-open-doubt="' + CK.esc(d.id) + '">Read steps →</button></div>';
      }).join('') + '</div>';
    }

    var html = '<div class="stack">' +
      '<section class="card">' +
        '<h1>Doubt Solver</h1>' +
        '<p class="card-sub">Search 18 built-in topics for step-by-step explanations and worked examples. No internet required.</p>' +
        '<div class="row mt-2"><div style="flex:1;min-width:200px"><label class="field" for="doubtSearch">Search topic or keyword</label>' +
          '<input type="text" id="doubtSearch" placeholder="e.g. binary search, determinant, recursion, append" value="' + CK.esc(state.query) + '" autocomplete="off"></div></div>' +
        '<div class="world-tabs mt-2">' + worlds.map(function (w) {
          return '<button type="button" class="world-tab' + (state.world === w.id ? ' active' : '') + '" data-doubt-world="' + CK.esc(w.id) + '">' + CK.esc(w.name) + '</button>';
        }).join('') + '</div>' +
      '</section>' +
      '<section class="card"><div class="card-head"><div><h2 class="card-title">' +
        (q ? 'Results for “' + CK.esc(q) + '”' : 'All topics') + '</h2><p class="card-sub">' + list.length + ' topic' + (list.length === 1 ? '' : 's') + '</p></div></div>' +
        resultHtml + '</section>' +
    '</div>';
    root.innerHTML = html;
    var input = document.getElementById('doubtSearch');
    input.addEventListener('input', function () {
      state.query = input.value;
      state.selected = null;
      var pos = input.selectionStart;
      renderList(root);
      var fresh = document.getElementById('doubtSearch');
      fresh.focus();
      try { fresh.setSelectionRange(pos, pos); } catch (e) {}
    });
  }

  CK.registerModule('doubt', {
    title: 'Doubt Solver', icon: 'doubt',
    render: function (root, params) {
      if (params && params.query) {
        state.query = params.query;
        var hit = findByTopic(params.query);
        state.world = 'all';
        if (hit) { state.selected = hit.id; renderDetail(root, hit); return; }
        renderList(root);
        return;
      }
      if (params && params.doubt) {
        var byId = window.CK_DATA.doubts.filter(function (d) { return d.id === params.doubt; })[0];
        if (byId) { state.selected = byId.id; renderDetail(root, byId); return; }
      }
      state.selected = null;
      state.query = '';
      state.world = 'all';
      renderList(root);
    }
  });

  document.addEventListener('click', function (e) {
    if (CK.activeTab !== 'doubt') return;
    var root = document.getElementById('content');
    var worldBtn = e.target.closest('[data-doubt-world]');
    if (worldBtn) { state.world = worldBtn.dataset.doubtWorld; state.selected = null; renderList(root); return; }
    var openBtn = e.target.closest('[data-open-doubt]');
    if (openBtn) {
      var entry = window.CK_DATA.doubts.filter(function (d) { return d.id === openBtn.dataset.openDoubt; })[0];
      if (entry) { state.selected = entry.id; renderDetail(root, entry); }
      return;
    }
    var backBtn = e.target.closest('[data-doubt-back]');
    if (backBtn) { state.selected = null; renderList(root); return; }
    var searchBtn = e.target.closest('[data-doubt-search]');
    if (searchBtn) { state.query = searchBtn.dataset.doubtSearch; state.selected = null; renderList(root); }
  });
})();
