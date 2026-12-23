/* CampusKit — Notes to Study Pack: extractive summary, flashcards, fill-in-the-blanks. */
(function () {
  'use strict';

  var STOP = ('a an the and or but if then else of to in on at for by with from as is are was were be been being ' +
    'that this these those it its into about over under between during before after such than which who whom whose ' +
    'what when where why how can could should would may might will shall do does did not no nor so too very just also ' +
    'there here they them their we our you your he she his her i me my').split(' ');

  var state = { input: '', pack: null, error: '' };

  function words(s) {
    return (s || '').toLowerCase().match(/[a-z0-9]+/g) || [];
  }

  function contentWords(s) {
    return words(s).filter(function (w) { return w.length > 2 && STOP.indexOf(w) === -1; });
  }

  function sentences(text) {
    var clean = text.replace(/\s+/g, ' ').trim();
    var parts = clean.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [];
    return parts.map(function (s) { return s.trim(); }).filter(function (s) { return /[a-zA-Z0-9]/.test(s); });
  }

  function splitDefinition(s) {
    var t = s.trim().replace(/[.!?]+$/, '');
    var m = /^([A-Z][A-Za-z0-9 _/&-]{1,45}?)\s+(?:is|are|refers to|means|denotes|is defined as)\s+(.{3,})$/i.exec(t);
    if (m) return { term: m[1].trim(), def: m[2].trim() };
    m = /^([A-Z][A-Za-z0-9 _/&-]{1,45}?)\s*[:=]\s*(.{3,})$/.exec(t);
    if (m) return { term: m[1].trim(), def: m[2].trim() };
    return null;
  }

  function makePack(text) {
    var sents = sentences(text);
    if (!sents.length) return null;

    var freq = {};
    contentWords(text).forEach(function (w) { freq[w] = (freq[w] || 0) + 1; });

    var scored = sents.map(function (s, i) {
      var cw = contentWords(s);
      var score = cw.reduce(function (n, w) { return n + (freq[w] || 0); }, 0) / Math.sqrt(Math.max(1, cw.length));
      if (i === 0) score += 1.2;
      if (/\d/.test(s)) score += 0.6;
      return { s: s, i: i, score: score };
    });
    var summary = scored.slice().sort(function (a, b) { return b.score - a.score; })
      .slice(0, Math.min(3, sents.length))
      .sort(function (a, b) { return a.i - b.i; })
      .map(function (x) { return x.s; });

    var flashcards = [];
    var seenTerms = {};
    sents.forEach(function (s) {
      var d = splitDefinition(s);
      if (d && d.term.length <= 45 && d.def.length <= 260 && !seenTerms[d.term.toLowerCase()]) {
        seenTerms[d.term.toLowerCase()] = true;
        flashcards.push({ term: d.term, def: d.def });
      }
    });
    flashcards = flashcards.slice(0, 12);

    var blanks = [];
    var usedSentences = {};
    function addBlank(sentence, term) {
      var key = sentence.toLowerCase();
      if (usedSentences[key] || blanks.length >= 10) return;
      var re = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      if (!re.test(sentence)) return;
      usedSentences[key] = true;
      blanks.push({ sentence: sentence.replace(re, '______'), answer: term });
    }
    sents.forEach(function (s) {
      if (blanks.length >= 10) return;
      var d = splitDefinition(s);
      if (d && d.term.length >= 2 && d.term.length <= 40) addBlank(s, d.term);
    });
    sents.forEach(function (s) {
      if (blanks.length >= 10) return;
      var cw = contentWords(s).filter(function (w) { return w.length >= 4 && /^[a-z]+$/.test(w); });
      if (cw.length < 3 || words(s).length < 6) return;
      var ranked = cw.slice().sort(function (a, b) { return (freq[b] * b.length) - (freq[a] * a.length); });
      addBlank(s, ranked[0]);
    });

    return { summary: summary, flashcards: flashcards, blanks: blanks, short: text.trim().length < 60 || sents.length < 3, sentenceCount: sents.length };
  }

  function packToText(pack) {
    var out = ['CAMPUSKIT STUDY PACK', '', 'SUMMARY', ''];
    pack.summary.forEach(function (s) { out.push('- ' + s); });
    out.push('', 'FLASHCARDS', '');
    if (pack.flashcards.length) pack.flashcards.forEach(function (f) { out.push(f.term + ' : ' + f.def); });
    else out.push('(No definition-style sentences found.)');
    out.push('', 'FILL IN THE BLANKS', '');
    if (pack.blanks.length) pack.blanks.forEach(function (b, i) { out.push((i + 1) + '. ' + b.sentence + '  -> ' + b.answer); });
    else out.push('(Not enough text to make questions.)');
    return out.join('\n');
  }

  function render(root) {
    var p = state.pack;
    var html = '<div class="stack">' +
      '<section class="card">' +
        '<h1>Notes to Study Pack</h1>' +
        '<p class="card-sub">Purely rule-based and offline: turns pasted notes into an extractive summary, definition flashcards and fill-in-the-blank questions.</p>' +
        (state.error ? '<div class="msg msg-error">' + CK.esc(state.error) + '</div>' : '') +
        '<label class="field mt-2" for="notesInput">Paste your lecture notes or textbook paragraph</label>' +
        '<textarea id="notesInput" rows="8" maxlength="12000" placeholder="Example: Binary search is a searching algorithm that finds the position of a target in a sorted array. It compares the target with the middle element and halves the search space each step. Its worst-case time complexity is O(log n).">' + CK.esc(state.input) + '</textarea>' +
        '<div class="row mt-2"><button type="button" class="btn" id="makePack">✨ Generate study pack</button>' +
          '<button type="button" class="btn btn-secondary" id="clearNotes">Clear</button>' +
          '<span class="small faint" id="charCount">' + state.input.length + ' / 12000 characters</span></div>' +
      '</section>';

    if (p) {
      html += (p.short ? '<div class="msg msg-info">Short input: found ' + p.sentenceCount + ' sentence' + (p.sentenceCount === 1 ? '' : 's') + '. The pack only includes what your notes actually contain — no invented content.</div>' : '') +
        '<section class="card"><div class="card-head"><div><h2 class="card-title">1 · Extractive summary</h2><p class="card-sub">Top ' + p.summary.length + ' sentence' + (p.summary.length === 1 ? '' : 's') + ' from your notes, in original order</p></div></div>' +
          '<ol class="step-list">' + p.summary.map(function (s) { return '<li><span>' + CK.esc(s) + '</span></li>'; }).join('') + '</ol></section>' +
        '<section class="card"><div class="card-head"><div><h2 class="card-title">2 · Flashcards</h2><p class="card-sub">' + p.flashcards.length + ' definition-style card' + (p.flashcards.length === 1 ? '' : 's') + ' · click a card to reveal the answer</p></div></div>' +
          (p.flashcards.length
            ? '<div class="grid grid-2">' + p.flashcards.map(function (f, i) {
                return '<div class="flashcard" data-flip="' + i + '"><div class="term">' + CK.esc(f.term) + '</div><div class="def" hidden>' + CK.esc(f.def) + '</div><div class="tiny faint reveal-hint">Click to reveal →</div></div>';
              }).join('') + '</div>'
            : '<p class="muted small">No definition-style sentences (like “X is a …”, “X: …”, “X = …”) were found. Try adding definitions to your notes.</p>') +
        '</section>' +
        '<section class="card"><div class="card-head"><div><h2 class="card-title">3 · Fill in the blanks</h2><p class="card-sub">Up to 10 questions drawn directly from your text</p></div>' +
          '<div class="row"><button type="button" class="btn btn-sm btn-secondary" id="revealAll">Reveal all</button>' +
          '<button type="button" class="btn btn-sm btn-secondary" id="downloadPack">Download .txt</button>' +
          '<button type="button" class="btn btn-sm btn-secondary" id="copyPack">Copy</button></div></div>' +
          (p.blanks.length
            ? '<div class="item-list">' + p.blanks.map(function (b, i) {
                return '<div class="item-row" style="align-items:flex-start"><div style="flex:1;min-width:180px"><div class="blanks"><strong>' + (i + 1) + '.</strong> ' + CK.esc(b.sentence) + '</div>' +
                  '<div class="row mt-1"><input type="text" class="blank-answer" data-blank="' + i + '" placeholder="Type the missing term" style="max-width:220px" autocomplete="off">' +
                  '<button type="button" class="btn btn-sm btn-secondary" data-check-blank="' + i + '">Check</button>' +
                  '<button type="button" class="btn btn-sm btn-ghost" data-show-blank="' + i + '">Show answer</button>' +
                  '<span class="small blank-feedback" id="blankFb' + i + '" hidden></span></div>' +
                  '<div class="tiny faint blank-sol" id="blankSol' + i + '" hidden>Answer: ' + CK.esc(b.answer) + '</div></div></div>';
              }).join('') + '</div>'
            : '<p class="muted small">Not enough distinct words to build fill-in-the-blank questions from this input.</p>') +
        '</section>';
    }
    root.innerHTML = html;

    var input = document.getElementById('notesInput');
    input.addEventListener('input', function () {
      state.input = input.value;
      document.getElementById('charCount').textContent = state.input.length + ' / 12000 characters';
    });
    document.getElementById('makePack').addEventListener('click', function () {
      if (!state.input.trim()) { state.error = 'Paste some notes first — the pack is built only from your text.'; state.pack = null; render(root); return; }
      state.pack = makePack(state.input);
      state.error = state.pack ? '' : 'No readable text found.';
      if (state.pack) {
        CK.state.notes.packsGenerated++;
        CK.state.notes.lastPack = state.input.slice(0, 12000);
        CK.checkBadges();
        CK.save();
      }
      render(root);
    });
    document.getElementById('clearNotes').addEventListener('click', function () {
      state.input = ''; state.pack = null; state.error = ''; render(root);
    });

    if (!p) return;
    root.querySelectorAll('[data-flip]').forEach(function (card) {
      card.addEventListener('click', function () {
        var def = card.querySelector('.def');
        var hint = card.querySelector('.reveal-hint');
        def.hidden = !def.hidden;
        hint.hidden = !def.hidden;
      });
    });
    root.querySelectorAll('[data-check-blank]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var i = btn.dataset.checkBlank;
        var typed = (root.querySelector('[data-blank="' + i + '"]').value || '').trim();
        var fb = document.getElementById('blankFb' + i);
        fb.hidden = false;
        if (!typed) { fb.textContent = 'Type an answer first.'; fb.style.color = 'var(--amber)'; return; }
        var ok = typed.toLowerCase().replace(/[^a-z0-9]/g, '') === p.blanks[i].answer.toLowerCase().replace(/[^a-z0-9]/g, '');
        fb.textContent = ok ? '✓ Correct!' : '✗ Try again or reveal the answer.';
        fb.style.color = ok ? 'var(--green)' : 'var(--red)';
      });
    });
    root.querySelectorAll('[data-show-blank]').forEach(function (btn) {
      btn.addEventListener('click', function () { document.getElementById('blankSol' + btn.dataset.showBlank).hidden = false; });
    });
    document.getElementById('revealAll').addEventListener('click', function () {
      p.blanks.forEach(function (_, i) { document.getElementById('blankSol' + i).hidden = false; });
    });
    document.getElementById('downloadPack').addEventListener('click', function () {
      try {
        var blob = new Blob([packToText(p)], { type: 'text/plain;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = 'campuskit-study-pack.txt';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        CK.toast('Study pack downloaded', 'ok');
      } catch (e) { CK.toast('Download unavailable in this browser', 'warn'); }
    });
    document.getElementById('copyPack').addEventListener('click', function () {
      var text = packToText(p);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { CK.toast('Study pack copied', 'ok'); }, function () { fallbackCopy(text); });
      } else fallbackCopy(text);
    });
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); CK.toast('Study pack copied', 'ok'); }
    catch (e) { CK.toast('Copy unavailable — use Download instead', 'warn'); }
    document.body.removeChild(ta);
  }

  CK.registerModule('notes', {
    title: 'Notes to Study Pack', icon: 'notes',
    render: function (root) {
      if (!state.input && CK.state.notes.lastPack) state.input = CK.state.notes.lastPack;
      render(root);
    }
  });
})();
