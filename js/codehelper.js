/* CampusKit — Code Helper: basic rule-based pattern checks with 3 progressive hints. */
(function () {
  'use strict';

  var PY_RULES = [
    {
      title: 'Missing colon after block header',
      test: function (code) {
        return /^\s*(if|elif|else|for|while|def|class)\b(?!.*#)[^:]*$/m.test(code);
      },
      hint: 'In Python, block headers end with a colon: if x > 0:, for i in range(5):, def f(a):. Add ":" at the end of the flagged line.'
    },
    {
      title: 'JavaScript "else if" instead of "elif"',
      test: function (code) { return /\belse\s+if\b/.test(code); },
      hint: 'Python spells the alternative branch "elif", not "else if". Write: if ...: / elif ...: / else:.'
    },
    {
      title: 'JavaScript logical operators',
      test: function (code) { return /&&|\|\|/.test(code); },
      hint: 'Python uses the words "and" and "or" instead of && and ||. Replace && with and, and || with or.'
    },
    {
      title: 'JavaScript boolean or null literals',
      test: function (code) { return /\b(true|false|null)\b/.test(code); },
      hint: 'Python uses capitalised True, False and None. JavaScript uses true, false and null.'
    },
    {
      title: 'Possible assignment inside if condition',
      test: function (code) { return /\bif\s+[^:\n]*[^=!<>]=[^=][^:\n]*:/.test(code); },
      hint: 'A single "=" assigns a value; equality testing uses "==". Check your if condition (e.g. if x == 5: rather than if x = 5:).'
    },
    {
      title: 'C/JavaScript // comments',
      test: function (code) { return /^\s*\/\//m.test(code); },
      hint: 'Python comments start with "#", not "//". The // operator in Python is floor division, so "// note" is a syntax error.'
    },
    {
      title: 'Comparison with None using ==',
      test: function (code) { return /[=!]=\s*None\b|\bNone\s*[=!]=/.test(code); },
      hint: 'Use "is None" or "is not None" for singleton checks in Python, not == None.'
    },
    {
      title: 'Mutable default argument',
      test: function (code) { return /\bdef\s+\w+\s*\([^)]*=\s*(\[\]|\{\})/.test(code); },
      hint: 'Default lists/dicts are created once and shared across calls. Use def f(x=None): and inside the body write "if x is None: x = []".'
    },
    {
      title: '++ increment operator',
      test: function (code) { return /\+\+|--/.test(code); },
      hint: 'Python has no ++ or -- operators. Use "x += 1" or "x -= 1" instead.'
    },
    {
      title: 'Mixed tabs and spaces',
      test: function (code) { return /^\t/m.test(code) && /^ {2,}/m.test(code); },
      hint: 'Do not mix tabs and spaces for indentation in Python. Pick 4 spaces per level consistently to avoid TabError/IndentationError.'
    },
    {
      title: 'Bare except clause',
      test: function (code) { return /^\s*except\s*:/m.test(code); },
      hint: 'A bare "except:" catches KeyboardInterrupt and SystemExit too. Catch a specific error, e.g. "except ValueError as e:".'
    },
    {
      title: 'input() returns a string',
      test: function (code) { return /\binput\s*\(/.test(code) && /[<>]=?\s*\d/.test(code); },
      hint: 'input() always returns a string. Convert before comparing or doing arithmetic: n = int(input("Marks: ")).'
    },
    {
      title: 'Indexing while iterating',
      test: function (code) { return /for\s+\w+\s+in\s+range\s*\(\s*len\s*\(/.test(code); },
      hint: 'This works, but "for index, item in enumerate(items):" is clearer and avoids repeated len() indexing.'
    }
  ];

  var JS_RULES = [
    {
      title: 'Assignment inside if condition',
      test: function (code) { return /\bif\s*\([^)]*[^=!<>]=[^=][^)]*\)/.test(code); },
      hint: 'Inside if (...), a single "=" assigns rather than compares. Use === (or == if coercion is intentional): if (x === 5).'
    },
    {
      title: 'Loose equality (== or !=)',
      test: function (code) { return /[^=!]==[^=]|[^!]!=[^=]/.test(code); },
      hint: 'Use strict equality === and !== so JavaScript does not silently coerce types (e.g. 0 == "" is true, but 0 === "" is false).'
    },
    {
      title: 'Python syntax inside JavaScript',
      test: function (code) { return /\b(def|elif|True|False|None)\b|^\s*#/m.test(code); },
      hint: 'Python keywords do not exist in JavaScript: use function/const for definitions, else if for elif, true/false/null, and // for comments.'
    },
    {
      title: 'var declaration',
      test: function (code) { return /\bvar\s+/.test(code); },
      hint: 'Prefer const for values that never change and let for variables that are reassigned; var is function-scoped and easy to misuse.'
    },
    {
      title: '.length used as a method',
      test: function (code) { return /\.length\s*\(/.test(code); },
      hint: 'length is a property on arrays and strings in JavaScript, not a function. Write arr.length, not arr.length().'
    },
    {
      title: 'for...in over an array',
      test: function (code) { return /for\s*\([^)]*\bin\b[^)]*\)/.test(code); },
      hint: 'for...in iterates enumerable keys (strings), including inherited ones. For array values use "for (const item of arr)" or a normal indexed loop.'
    },
    {
      title: 'print() instead of console.log()',
      test: function (code) { return /\bprint\s*\(/.test(code); },
      hint: 'JavaScript uses console.log(value) for output; print() is Python syntax and will throw ReferenceError.'
    },
    {
      title: 'Math.random not called',
      test: function (code) { return /\bMath\.random\b(?!\s*\()/.test(code); },
      hint: 'Math.random is a function: call it with parentheses, Math.random(), to get a number in [0, 1).'
    },
    {
      title: 'console.log left in code',
      test: function (code) { return /^\s*console\.log/m.test(code); },
      hint: 'Remove or guard debug console.log statements before submitting assignments so they do not clutter output.'
    },
    {
      title: 'Possible missing semicolons',
      test: function (code) {
        var lines = code.split('\n');
        return lines.some(function (l) {
          var t = l.trim();
          return t.length > 3 && /[)}\]a-zA-Z0-9"']$/.test(t) && !/^(if|else|for|while|function|switch|try|catch|finally|do)\b/.test(t) && !/[;{,:(]$/.test(t);
        });
      },
      hint: 'JavaScript uses automatic semicolon insertion, which can surprise you. End statements explicitly with ";" to avoid ambiguous line breaks.'
    }
  ];

  var FALLBACK = {
    python: [
      { title: 'Check indentation and colons', hint: 'Every block after if/elif/else/for/while/def/class needs a colon and consistent indentation (4 spaces is standard).' },
      { title: 'Check types in expressions', hint: 'Python will not add an int to a str. Convert with int(), float() or str() before using + or comparisons.' },
      { title: 'Isolate the first failing line', hint: 'Run a 2–3 line minimal version and print intermediate values right before the line where behaviour changes.' }
    ],
    javascript: [
      { title: 'Check balanced brackets', hint: 'Count (), [] and {} pairs; a missing closing brace often makes the error appear on a later line.' },
      { title: 'Make types explicit', hint: 'Watch for string/number mixing ("5" + 3 = "53"). Convert with Number() or String() and compare with ===.' },
      { title: 'Isolate the failing expression', hint: 'Test the smallest input that reproduces the issue and log intermediate values with console.log.' }
    ]
  };

  var state = { lang: 'python', code: '', hints: [], revealed: 0, error: '' };

  function analyze(lang, code) {
    var rules = lang === 'python' ? PY_RULES : JS_RULES;
    var found = [];
    rules.forEach(function (r) {
      if (found.length < 3 && r.test(code)) found.push({ title: r.title, hint: r.hint });
    });
    var fb = FALLBACK[lang];
    var i = 0;
    while (found.length < 3 && i < fb.length) {
      if (!found.some(function (h) { return h.title === fb[i].title; })) found.push(fb[i]);
      i++;
    }
    return found.slice(0, 3);
  }

  function render(root) {
    var html = '<div class="stack">' +
      '<section class="card">' +
        '<h1>Code Helper</h1>' +
        '<p class="card-sub"><strong>Basic pattern checking only</strong> — this is a rule-based hint tool, not a compiler, linter or debugger. It looks for common Python and JavaScript mistakes offline.</p>' +
        (state.error ? '<div class="msg msg-error">' + CK.esc(state.error) + '</div>' : '') +
        '<div class="row mt-2"><div class="phase-tabs" id="langTabs">' +
          '<button type="button" class="phase-tab' + (state.lang === 'python' ? ' active' : '') + '" data-lang="python">🐍 Python</button>' +
          '<button type="button" class="phase-tab' + (state.lang === 'javascript' ? ' active' : '') + '" data-lang="javascript">🟨 JavaScript</button>' +
        '</div></div>' +
        '<label class="field mt-2" for="codeInput">Paste your code</label>' +
        '<textarea id="codeInput" rows="9" spellcheck="false" style="font-family:var(--mono);font-size:.86rem" placeholder="' +
          (state.lang === 'python' ? 'if x = 5:\n    print("hello")' : 'if (x = 5) {\n  console.log("hello");\n}') + '">' + CK.esc(state.code) + '</textarea>' +
        '<div class="row mt-2"><button type="button" class="btn" id="runCheck">Check patterns</button>' +
          '<button type="button" class="btn btn-secondary" id="clearCode">Clear</button></div>' +
      '</section>';

    if (state.hints.length) {
      html += '<section class="card"><div class="card-head"><div><h2 class="card-title">3 hints · ' + state.revealed + ' of 3 revealed</h2>' +
        '<p class="card-sub">Reveal them one at a time and fix as you go.</p></div></div>' +
        '<div class="stack">' + state.hints.slice(0, state.revealed).map(function (h, i) {
          return '<div class="hint-box"><h4>Hint ' + (i + 1) + ' · ' + CK.esc(h.title) + '</h4><p class="small">' + CK.esc(h.hint) + '</p></div>';
        }).join('') + '</div>' +
        (state.revealed < 3
          ? '<button type="button" class="btn mt-2" id="revealHint">Reveal hint ' + (state.revealed + 1) + ' →</button>'
          : '<p class="small muted mt-2">All 3 hints shown. Edit your code above and run the checker again.</p>') +
      '</section>';
    }
    root.innerHTML = html;

    document.getElementById('codeInput').addEventListener('input', function (e) { state.code = e.target.value; });
    document.getElementById('runCheck').addEventListener('click', function () {
      if (!state.code.trim()) { state.error = 'Paste a code snippet first.'; state.hints = []; state.revealed = 0; render(root); return; }
      state.error = '';
      state.hints = analyze(state.lang, state.code);
      state.revealed = 0;
      render(root);
    });
    document.getElementById('clearCode').addEventListener('click', function () {
      state.code = ''; state.hints = []; state.revealed = 0; state.error = ''; render(root);
    });
    root.querySelectorAll('[data-lang]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.lang = btn.dataset.lang;
        state.hints = []; state.revealed = 0;
        render(root);
      });
    });
    var reveal = document.getElementById('revealHint');
    if (reveal) reveal.addEventListener('click', function () { state.revealed++; render(root); });
  }

  CK.registerModule('codehelper', {
    title: 'Code Helper', icon: 'code',
    render: render
  });
})();
