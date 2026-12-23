/* CampusKit — core: storage, navigation, XP, streaks, badges, home dashboard. */
(function () {
  'use strict';

  var KEY = 'campuskit';
  var ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-7h6v7"/>',
    quest: '<path d="M12 2 15 8.5 22 9.2l-5 4.8 1.4 7L12 18l-6.4 3 1.4-7-5-4.8 7-.7z"/>',
    doubt: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-.9.7-1.5 1.2-1.5 2.3"/><path d="M12 17h.01"/>',
    planner: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/><path d="m9 15 2 2 4-4"/>',
    attendance: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m17 11 2 2 4-4"/>',
    notes: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    focus: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
    code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 4l-4 16"/>',
    resume: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>'
  };

  var CK = window.CK = {
    KEY: KEY,
    modules: {},
    navOrder: ['home', 'quest', 'doubt', 'planner', 'attendance', 'notes', 'focus', 'codehelper', 'resume'],
    storageOk: true,
    activeTab: 'home',
    navParams: {}
  };

  function defaults() {
    return {
      version: 1,
      xp: 0,
      streak: { count: 0, lastDate: null },
      progress: {},
      badges: [],
      settings: { theme: 'light' },
      planner: { subjects: [] },
      attendance: { subjects: [] },
      cgpa: { previousCgpa: '', previousCredits: '', subjects: [] },
      notes: { packsGenerated: 0, lastPack: null },
      focus: { sessions: 0, totalMinutes: 0, timer: { phase: 'focus', remainingMs: 25 * 60000, endAt: null, running: false } }
    };
  }

  function num(v, fallback, min, max) {
    var n = Number(v);
    if (!isFinite(n)) return fallback;
    if (min !== undefined && n < min) return min;
    if (max !== undefined && n > max) return max;
    return n;
  }
  function str(v, maxLen) {
    if (typeof v !== 'string') return '';
    return maxLen ? v.slice(0, maxLen) : v;
  }
  function dateStr(v) {
    return /^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : null;
  }

  function sanitize(raw) {
    var d = defaults();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return d;
    d.xp = Math.floor(num(raw.xp, 0, 0, 100000000));
    if (raw.streak && typeof raw.streak === 'object') {
      d.streak.count = Math.floor(num(raw.streak.count, 0, 0, 100000));
      d.streak.lastDate = dateStr(raw.streak.lastDate);
      if (d.streak.lastDate && d.streak.count === 0) d.streak.lastDate = null;
    }
    if (raw.progress && typeof raw.progress === 'object' && !Array.isArray(raw.progress)) {
      Object.keys(raw.progress).forEach(function (id) {
        var p = raw.progress[id];
        if (!p || typeof p !== 'object') return;
        d.progress[id] = {
          stars: Math.floor(num(p.stars, 0, 0, 3)),
          bestScore: Math.floor(num(p.bestScore, 0, 0, 100)),
          bestXP: Math.floor(num(p.bestXP, 0, 0, 100000)),
          attempts: Math.floor(num(p.attempts, 0, 0, 100000))
        };
      });
    }
    if (Array.isArray(raw.badges)) {
      d.badges = raw.badges.filter(function (b) { return typeof b === 'string'; }).slice(0, 100);
    }
    if (raw.settings && typeof raw.settings === 'object') {
      d.settings.theme = raw.settings.theme === 'dark' ? 'dark' : 'light';
    }
    if (raw.planner && Array.isArray(raw.planner.subjects)) {
      d.planner.subjects = raw.planner.subjects.filter(function (s) {
        return s && typeof s === 'object' && dateStr(s.examDate);
      }).slice(0, 40).map(function (s) {
        return {
          id: str(s.id, 40) || CK.uid(),
          name: str(s.name, 120),
          examDate: s.examDate,
          topics: Array.isArray(s.topics) ? s.topics.filter(function (t) {
            return t && typeof t === 'object';
          }).slice(0, 150).map(function (t) {
            return { id: str(t.id, 40) || CK.uid(), title: str(t.title, 200), done: !!t.done };
          }) : []
        };
      });
    }
    if (raw.attendance && Array.isArray(raw.attendance.subjects)) {
      d.attendance.subjects = raw.attendance.subjects.filter(function (s) {
        return s && typeof s === 'object';
      }).slice(0, 60).map(function (s) {
        return {
          id: str(s.id, 40) || CK.uid(),
          name: str(s.name, 120),
          attended: Math.floor(num(s.attended, 0, 0, 100000)),
          total: Math.floor(num(s.total, 0, 0, 100000))
        };
      });
    }
    if (raw.cgpa && typeof raw.cgpa === 'object') {
      d.cgpa.previousCgpa = raw.cgpa.previousCgpa === '' || raw.cgpa.previousCgpa == null ? '' : num(raw.cgpa.previousCgpa, '', 0, 10);
      d.cgpa.previousCredits = raw.cgpa.previousCredits === '' || raw.cgpa.previousCredits == null ? '' : num(raw.cgpa.previousCredits, '', 0, 1000);
      if (Array.isArray(raw.cgpa.subjects)) {
        d.cgpa.subjects = raw.cgpa.subjects.filter(function (s) {
          return s && typeof s === 'object';
        }).slice(0, 40).map(function (s) {
          return {
            id: str(s.id, 40) || CK.uid(),
            name: str(s.name, 120),
            credits: num(s.credits, 0, 0, 100),
            grade: str(s.grade, 3)
          };
        });
      }
    }
    if (raw.notes && typeof raw.notes === 'object') {
      d.notes.packsGenerated = Math.floor(num(raw.notes.packsGenerated, 0, 0, 100000));
      d.notes.lastPack = raw.notes.lastPack && typeof raw.notes.lastPack === 'object' ? raw.notes.lastPack : null;
    }
    if (raw.focus && typeof raw.focus === 'object') {
      d.focus.sessions = Math.floor(num(raw.focus.sessions, 0, 0, 100000));
      d.focus.totalMinutes = Math.floor(num(raw.focus.totalMinutes, 0, 0, 100000000));
      var t = raw.focus.timer;
      if (t && typeof t === 'object') {
        d.focus.timer.phase = t.phase === 'break' ? 'break' : 'focus';
        d.focus.timer.remainingMs = num(t.remainingMs, 25 * 60000, 0, 2 * 3600000);
        d.focus.timer.endAt = typeof t.endAt === 'number' && isFinite(t.endAt) ? t.endAt : null;
        d.focus.timer.running = !!t.running && typeof t.endAt === 'number' && isFinite(t.endAt);
      }
    }
    return d;
  }

  CK.load = function () {
    try {
      var text = window.localStorage.getItem(KEY);
      if (!text) { CK.state = defaults(); return; }
      CK.state = sanitize(JSON.parse(text));
    } catch (e) {
      CK.state = defaults();
      CK.storageOk = false;
    }
  };

  CK.save = function () {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(CK.state));
      CK.storageOk = true;
    } catch (e) {
      CK.storageOk = false;
      CK.toast('Could not save to localStorage — changes may not persist.', 'err');
    }
  };

  CK.uid = function () {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  };

  CK.esc = function (v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };

  CK.icon = function (name, size) {
    return '<svg width="' + (size || 18) + '" height="' + (size || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.home) + '</svg>';
  };

  CK.todayStr = function (d) {
    var x = d ? new Date(d) : new Date();
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  };

  CK.parseISO = function (s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    if (!m) return null;
    var dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    if (dt.getFullYear() !== Number(m[1]) || dt.getMonth() !== Number(m[2]) - 1 || dt.getDate() !== Number(m[3])) return null;
    return dt;
  };

  CK.daysBetween = function (a, b) {
    var da = CK.parseISO(a), db = CK.parseISO(b);
    if (!da || !db) return 0;
    return Math.round((Date.UTC(db.getFullYear(), db.getMonth(), db.getDate()) - Date.UTC(da.getFullYear(), da.getMonth(), da.getDate())) / 86400000);
  };

  CK.addDays = function (iso, n) {
    var d = CK.parseISO(iso);
    if (!d) return iso;
    d.setDate(d.getDate() + n);
    return CK.todayStr(d);
  };

  CK.fmtDate = function (iso, opts) {
    var d = CK.parseISO(iso);
    if (!d) return iso || '';
    return d.toLocaleDateString('en-IN', opts || { day: 'numeric', month: 'short', year: 'numeric' });
  };

  /* XP, level, streak, badges */
  CK.levelInfo = function () {
    var xp = CK.state.xp;
    return { level: Math.floor(xp / 100) + 1, inLevel: xp % 100, toNext: 100 - (xp % 100), xp: xp };
  };

  CK.recordActivity = function () {
    var today = CK.todayStr();
    var s = CK.state.streak;
    if (s.lastDate === today) return false;
    var diff = s.lastDate ? CK.daysBetween(s.lastDate, today) : -1;
    s.count = diff === 1 ? s.count + 1 : 1;
    s.lastDate = today;
    return true;
  };

  CK.addXp = function (amount, reason) {
    amount = Math.max(0, Math.floor(amount || 0));
    if (!amount) return;
    CK.state.xp += amount;
    CK.checkBadges();
    CK.save();
    CK.toast('+' + amount + ' XP' + (reason ? ' · ' + reason : ''), 'ok');
  };

  CK.checkBadges = function () {
    var data = window.CK_DATA;
    var earned = [];
    data.badges.forEach(function (b) {
      if (CK.state.badges.indexOf(b.id) === -1 && b.check(CK.state)) {
        CK.state.badges.push(b.id);
        earned.push(b);
      }
    });
    if (earned.length) {
      earned.forEach(function (b) { CK.toast('Badge unlocked: ' + b.icon + ' ' + b.name, 'ok'); });
    }
    return earned;
  };

  CK.toast = function (msg, kind) {
    var wrap = document.getElementById('toastWrap');
    if (!wrap) return;
    var el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transition = 'opacity .25s';
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
    }, 3400);
  };

  /* World / level helpers */
  CK.allLevels = function () {
    var out = [];
    window.CK_DATA.worlds.forEach(function (w) {
      w.levels.forEach(function (l, i) {
        out.push({ level: l, world: w, index: i });
      });
    });
    return out;
  };

  CK.getLevel = function (id) {
    var found = null;
    window.CK_DATA.worlds.forEach(function (w) {
      w.levels.forEach(function (l, i) { if (l.id === id) found = { level: l, world: w, index: i }; });
    });
    return found;
  };

  CK.isUnlocked = function (levelId) {
    var info = CK.getLevel(levelId);
    if (!info) return false;
    if (info.index === 0) return true;
    var prev = info.world.levels[info.index - 1];
    var p = CK.state.progress[prev.id];
    return !!(p && p.stars > 0);
  };

  CK.levelProgress = function (levelId) {
    return CK.state.progress[levelId] || { stars: 0, bestScore: 0, bestXP: 0, attempts: 0 };
  };

  CK.starsHtml = function (n, total) {
    total = total || 3;
    var s = '';
    for (var i = 0; i < total; i++) s += i < n ? '★' : '<span class="off">★</span>';
    return '<span class="stars" aria-label="' + n + ' of ' + total + ' stars">' + s + '</span>';
  };

  CK.nextQuest = function () {
    var all = CK.allLevels();
    for (var i = 0; i < all.length; i++) {
      var item = all[i];
      if (CK.isUnlocked(item.level.id) && !CK.levelProgress(item.level.id).stars) return item;
    }
    return null;
  };

  CK.worldForSubject = function (name) {
    var n = (name || '').toLowerCase();
    if (/\b(python|programming|py|coding|coding\s*lab|computational|oop|software)\b/.test(n)) return 'python';
    if (/\b(dsa|data\s*struct|algorithm|ds|competitive|c\+\+|java|computer\s*science|cs)\b/.test(n)) return 'dsa';
    if (/\b(math|maths|mathematics|calculus|linear\s*algebra|probability|discrete|stats|statistics|vector)\b/.test(n)) return 'maths';
    return null;
  };

  /* Navigation */
  CK.registerModule = function (id, def) {
    CK.modules[id] = def;
    if (CK.navOrder.indexOf(id) === -1) CK.navOrder.push(id);
  };

  CK.renderNav = function () {
    var nav = document.getElementById('nav');
    var html = CK.navOrder.map(function (id) {
      var m = CK.modules[id];
      if (!m) return '';
      var active = CK.activeTab === id ? ' active' : '';
      return '<button type="button" class="nav-item' + active + '" data-nav="' + CK.esc(id) + '">' +
        CK.icon(m.icon || 'home') + '<span>' + CK.esc(m.title) + '</span>' +
        (m.navBadge ? '<span class="nav-badge">' + CK.esc(m.navBadge()) + '</span>' : '') + '</button>';
    }).join('');
    nav.innerHTML = html;
    var li = CK.levelInfo();
    var earned = CK.state.badges.length;
    document.getElementById('sideXp').innerHTML =
      '<strong>Level ' + li.level + '</strong> · ' + li.xp + ' XP · ' + earned + '/' + window.CK_DATA.badges.length + ' badges' +
      '<div class="bar mt-1"><span style="width:' + li.inLevel + '%"></span></div>';
    var themeBtn = document.getElementById('themeToggle');
    themeBtn.textContent = CK.state.settings.theme === 'dark' ? '☀️ Light mode' : '🌙 Dark mode';
  };

  CK.renderTopbar = function () {
    var m = CK.modules[CK.activeTab];
    document.getElementById('topbarTitle').textContent = m ? m.title : 'CampusKit';
    var li = CK.levelInfo();
    document.getElementById('topbarRight').innerHTML =
      '<span class="chip chip-accent hide-sm">Lv ' + li.level + ' · ' + li.xp + ' XP</span>' +
      '<span class="chip chip-amber">🔥 ' + CK.state.streak.count + 'd</span>' +
      '<button type="button" class="icon-btn" id="topThemeBtn" aria-label="Toggle dark mode" title="Toggle dark mode">' +
      (CK.state.settings.theme === 'dark' ? '☀️' : '🌙') + '</button>';
    document.getElementById('topThemeBtn').addEventListener('click', CK.toggleTheme);
  };

  CK.applyTheme = function () {
    document.documentElement.setAttribute('data-theme', CK.state.settings.theme);
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute('content', CK.state.settings.theme);
  };

  CK.toggleTheme = function () {
    CK.state.settings.theme = CK.state.settings.theme === 'dark' ? 'light' : 'dark';
    CK.applyTheme();
    CK.save();
    CK.renderNav();
    CK.renderTopbar();
  };

  CK.closeSidebar = function () {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarBackdrop').hidden = true;
  };

  CK.navigate = function (id, params) {
    if (!CK.modules[id]) id = 'home';
    CK.activeTab = id;
    CK.navParams = params || {};
    CK.closeSidebar();
    CK.renderNav();
    CK.renderTopbar();
    CK.renderCurrent();
    window.scrollTo(0, 0);
  };

  CK.renderCurrent = function () {
    var root = document.getElementById('content');
    var mod = CK.modules[CK.activeTab];
    if (!mod) return;
    try {
      root.innerHTML = '';
      mod.render(root, CK.navParams);
    } catch (e) {
      root.innerHTML = '<div class="card"><h2>Something went wrong</h2><p class="muted">' + CK.esc(e && e.message ? e.message : 'Unknown error') + '</p><button type="button" class="btn mt-1" data-nav="home">Back to Home</button></div>';
    }
  };

  /* Home dashboard */
  function dueTodayTasks() {
    var tasks = [];
    var today = CK.todayStr();
    CK.state.planner.subjects.forEach(function (sub) {
      sub.topics.forEach(function (t) {
        if (!t.done && CK.daysBetween(today, sub.examDate) >= 0 && CK.daysBetween(today, sub.examDate) <= 1) {
          tasks.push({ title: sub.name + ' · ' + t.title, meta: 'Exam ' + CK.fmtDate(sub.examDate, { day: 'numeric', month: 'short' }), tab: 'planner' });
        }
      });
    });
    var q = CK.nextQuest();
    if (q) tasks.push({ title: 'Quest: ' + q.level.name, meta: q.world.name + ' · next unlocked level', tab: 'quest', params: { world: q.world.id, level: q.level.id } });
    tasks.push({ title: '25-minute focus session', meta: '+15 XP · keeps your streak alive', tab: 'focus' });
    CK.state.attendance.subjects.forEach(function (s) {
      if (s.total > 0 && s.attended / s.total < 0.75) {
        var need = 3 * s.total - 4 * s.attended;
        tasks.push({ title: 'Attendance alert: ' + s.name, meta: 'Attend ' + need + ' class' + (need === 1 ? '' : 'es') + ' in a row for 75%', tab: 'attendance' });
      }
    });
    return tasks;
  }

  CK.registerModule('home', {
    title: 'Home', icon: 'home',
    render: function (root) {
      var li = CK.levelInfo();
      var streak = CK.state.streak;
      var passed = Object.keys(CK.state.progress).filter(function (k) { return CK.state.progress[k].stars > 0; }).length;
      var totalLevels = CK.allLevels().length;
      var next = CK.nextQuest();
      var tasks = dueTodayTasks().slice(0, 5);
      var badges = window.CK_DATA.badges;

      var html = '<div class="stack">' +
        '<section class="hero">' +
          '<div class="section-label" style="color:rgba(255,255,255,.75)">Your whole semester in one tab</div>' +
          '<h1>Ready to level up, student?</h1>' +
          '<p>Practice quests, clear doubts, plan exams, track attendance and CGPA, and stay in the zone — all offline, all in one tab.</p>' +
          '<button type="button" class="btn btn-lg" data-nav="quest" data-world="' + CK.esc(next ? next.world.id : 'python') + '" data-level="' + CK.esc(next ? next.level.id : '') + '">' +
            (next ? '▶ Continue Quest: ' + CK.esc(next.level.name) : '▶ Explore Quests') + '</button>' +
        '</section>' +
        '<section class="stat-grid">' +
          '<div class="stat"><div class="stat-icon">⚡</div><div class="stat-val">' + li.xp + '</div><div class="stat-label">Total XP</div></div>' +
          '<div class="stat"><div class="stat-icon">🏅</div><div class="stat-val">Lv ' + li.level + '</div><div class="stat-label">' + li.inLevel + ' / 100 XP to Lv ' + (li.level + 1) + '</div></div>' +
          '<div class="stat"><div class="stat-icon">🔥</div><div class="stat-val">' + streak.count + ' day' + (streak.count === 1 ? '' : 's') + '</div><div class="stat-label">Study streak</div></div>' +
          '<div class="stat"><div class="stat-icon">🎯</div><div class="stat-val">' + passed + '/' + totalLevels + '</div><div class="stat-label">Levels passed</div></div>' +
        '</section>' +
        '<div class="grid grid-2">' +
          '<section class="card"><div class="card-head"><div><h2 class="card-title">Today’s tasks</h2><p class="card-sub">Generated from your quests, exams and attendance</p></div></div>' +
            '<ul class="task-list">' + tasks.map(function (t) {
              return '<li class="task-item"><span>▢</span><div class="task-main"><div class="task-title">' + CK.esc(t.title) + '</div><div class="task-meta">' + CK.esc(t.meta) + '</div></div>' +
                '<button type="button" class="btn btn-sm btn-secondary" data-nav="' + CK.esc(t.tab) + '"' +
                (t.params && t.params.world ? ' data-world="' + CK.esc(t.params.world) + '"' : '') +
                (t.params && t.params.level ? ' data-level="' + CK.esc(t.params.level) + '"' : '') + '>Open</button></li>';
            }).join('') + '</ul>' +
          '</section>' +
          '<section class="card"><div class="card-head"><div><h2 class="card-title">Badges</h2><p class="card-sub">' + CK.state.badges.length + ' of ' + badges.length + ' unlocked</p></div></div>' +
            '<div class="badge-grid">' + badges.map(function (b) {
              var got = CK.state.badges.indexOf(b.id) !== -1;
              return '<span class="badge-pill' + (got ? ' earned' : '') + '" title="' + CK.esc(b.desc) + '">' + b.icon + ' ' + CK.esc(b.name) + '</span>';
            }).join('') + '</div>' +
            '<div class="divider"></div>' +
            '<p class="small muted">Streak rule: pass a quest level or finish a 25-minute focus session each day to keep it going.</p>' +
          '</section>' +
        '</div>' +
      '</div>';
      root.innerHTML = html;
    }
  });

  /* Init + global event wiring */
  function init() {
    CK.load();
    CK.applyTheme();
    CK.save();

    document.getElementById('nav').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-nav]');
      if (btn) CK.goFromButton(btn);
    });
    document.getElementById('content').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-nav]');
      if (btn) CK.goFromButton(btn);
    });
    document.getElementById('menuBtn').addEventListener('click', function () {
      document.getElementById('sidebar').classList.add('open');
      document.getElementById('sidebarBackdrop').hidden = false;
    });
    document.getElementById('sidebarClose').addEventListener('click', CK.closeSidebar);
    document.getElementById('sidebarBackdrop').addEventListener('click', CK.closeSidebar);
    document.getElementById('themeToggle').addEventListener('click', CK.toggleTheme);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') CK.closeSidebar();
    });

    var focusMod = CK.modules.focus;
    if (focusMod && focusMod.onLoad) focusMod.onLoad();
    CK.navigate('home');
    if (!CK.storageOk) CK.toast('localStorage is unavailable; data will not be saved.', 'warn');
  }

  CK.goFromButton = function (btn) {
    var params = {};
    if (btn.dataset.world) params.world = btn.dataset.world;
    if (btn.dataset.level) params.level = btn.dataset.level;
    if (btn.dataset.query) params.query = btn.dataset.query;
    if (btn.dataset.doubt) params.doubt = btn.dataset.doubt;
    CK.navigate(btn.dataset.nav, params);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
