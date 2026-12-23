/* CampusKit — Resume Quick Check: rule-based 100-point score and top 5 fixes. */
(function () {
  'use strict';

  var SECTIONS = [
    { name: 'Summary / Objective', re: /\b(summary|objective|profile|about me|career goal)\b/i },
    { name: 'Education', re: /\b(education|academic|b\.?tech|b\.?e\.?|b\.?sc|m\.?tech|m\.?sc|university|college|cgpa|gpa)\b/i },
    { name: 'Experience', re: /\b(experience|intern(ship)?|employment|worked at|job title)\b/i },
    { name: 'Projects', re: /\b(projects?|built|developed)\b/i },
    { name: 'Skills', re: /\b(skills?|technologies|tech stack|tools|proficiencies)\b/i }
  ];

  var VERBS = ['built', 'developed', 'led', 'designed', 'implemented', 'analyzed', 'analysed', 'created', 'managed',
    'optimized', 'optimised', 'automated', 'improved', 'delivered', 'debugged', 'researched', 'coordinated', 'launched',
    'reduced', 'increased', 'streamlined', 'collaborated', 'deployed', 'tested', 'maintained', 'integrated', 'migrated',
    'mentored', 'presented', 'documented', 'refactored', 'scaled', 'configured', 'estimated', 'solved'];

  var EMAIL = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
  var PHONE = /(?:\+91[\s-]?)?[6-9]\d{9}\b|\+\d{1,3}[\s-]?\d{7,12}\b/;
  var LINK = /(linkedin\.com|github\.com|portfolio|behance\.net|leetcode\.com|https?:\/\/)/i;
  var LOCATION = /\b(india|delhi|mumbai|bengaluru|bangalore|hyderabad|chennai|pune|kolkata|ahmedabad|jaipur|noida|gurgaon|gurugram|kerala|tamil nadu|maharashtra|karnataka)\b/i;
  var NUMBER = /(\d+\s*%|\d+\+|₹\s*\d|\$\s*\d|\b\d{1,3}(?:,\d{3})+\b|\b\d+\s*(?:users|students|clients|hours|days|weeks|months|projects|files|records|requests|ms|seconds)\b)/gi;

  var state = { text: '', result: null, error: '' };

  function analyze(text) {
    var lower = text.toLowerCase();
    var wordCount = (text.match(/[A-Za-z0-9+#.]+/g) || []).length;

    var foundSections = SECTIONS.filter(function (s) { return s.re.test(text); }).map(function (s) { return s.name; });
    var sectionScore = Math.min(25, foundSections.length * 5);

    var foundVerbs = VERBS.filter(function (v) { return new RegExp('\\b' + v + '\\b', 'i').test(lower); });
    var verbScore = Math.min(20, foundVerbs.length * 5);

    var numbers = text.match(NUMBER) || [];
    var numberScore = Math.min(20, numbers.length * 5);

    var lengthScore, lengthLabel;
    if (wordCount >= 250 && wordCount <= 900) { lengthScore = 15; lengthLabel = 'Ideal length'; }
    else if (wordCount >= 150 && wordCount < 250) { lengthScore = 8; lengthLabel = 'A bit short'; }
    else if (wordCount > 900 && wordCount <= 1200) { lengthScore = 8; lengthLabel = 'A bit long'; }
    else { lengthScore = wordCount ? 3 : 0; lengthLabel = wordCount < 150 ? 'Too short' : 'Too long'; }

    var hasEmail = EMAIL.test(text);
    var hasPhone = PHONE.test(text);
    var hasLink = LINK.test(text);
    var hasLocation = LOCATION.test(text);
    var contactScore = (hasEmail ? 5 : 0) + (hasPhone ? 5 : 0) + (hasLink ? 5 : 0) + (hasLocation ? 5 : 0);

    var cats = [
      { name: 'Sections', score: sectionScore, max: 25, found: foundSections },
      { name: 'Action verbs', score: verbScore, max: 20, found: foundVerbs.slice(0, 8) },
      { name: 'Numbers / results', score: numberScore, max: 20, found: numbers.slice(0, 6) },
      { name: 'Length', score: lengthScore, max: 15, found: [wordCount + ' words · ' + lengthLabel] },
      { name: 'Contact details', score: contactScore, max: 20, found: [
        hasEmail ? 'email' : null, hasPhone ? 'phone' : null, hasLink ? 'link' : null, hasLocation ? 'location' : null
      ].filter(Boolean) }
    ];
    var total = cats.reduce(function (n, c) { return n + c.score; }, 0);

    var fixes = [];
    SECTIONS.forEach(function (s) {
      if (foundSections.indexOf(s.name) === -1) {
        fixes.push({ pts: 5, text: 'Add a clearly labelled "' + s.name + '" section so recruiters can scan your resume in seconds.' });
      }
    });
    if (!hasEmail) fixes.push({ pts: 5, text: 'Add a professional email address near the top (no personal nicknames).' });
    if (!hasPhone) fixes.push({ pts: 5, text: 'Add a 10-digit Indian mobile number with country code +91.' });
    if (!hasLink) fixes.push({ pts: 5, text: 'Add a LinkedIn, GitHub or portfolio link to show real work.' });
    if (!hasLocation) fixes.push({ pts: 5, text: 'Add your city/state so recruiters can judge location fit.' });
    if (verbScore < 20) fixes.push({ pts: Math.max(5, 20 - verbScore), text: 'Start bullet points with strong action verbs such as Built, Developed, Led, Optimized or Automated instead of "Responsible for".' });
    if (numberScore < 20) fixes.push({ pts: Math.max(5, 20 - numberScore), text: 'Quantify impact with numbers: "reduced load time by 35%", "served 500+ users", or "cut 6 hours of weekly manual work".' });
    if (lengthScore < 15) fixes.push({ pts: Math.max(5, 15 - lengthScore), text: wordCount < 250
      ? 'Your resume is ' + wordCount + ' words. Aim for 250–900 words: add 2–3 project bullets with outcomes.'
      : 'Your resume is ' + wordCount + ' words. Tighten old bullets and keep it focused on 1 page for a student or early-career role.' });

    /* Additional concrete polish checks to always provide up to 5 actionable fixes. */
    var polish = [
      { pts: 3, test: !/\b(20\d{2}|19\d{2})\b/.test(text), text: 'Include years (e.g. "2024 – 2025") for education, internships and projects.' },
      { pts: 3, test: !/\b(gpa|cgpa|percentage|%\s*\)?|\d+\.\d+\s*\/\s*10)\b/i.test(text), text: 'Add your CGPA/percentage in Education if it is strong (e.g. "CGPA 8.4/10").' },
      { pts: 3, test: !/\b(team|collaborated|led|mentored|presented)\b/i.test(text), text: 'Mention teamwork or leadership once, using a concrete example from a project or club.' },
      { pts: 3, test: !/\b(python|java|c\+\+|javascript|sql|html|css|react|excel|git|machine learning|data structures)\b/i.test(text), text: 'Add a concrete Skills line naming languages, tools and frameworks relevant to the role.' },
      { pts: 2, test: true, text: 'Order Education, Experience and Projects reverse-chronologically (most recent first), and keep each bullet to 1–2 lines.' },
      { pts: 2, test: true, text: 'Use a clean single-column ATS-friendly layout with plain section headings — avoid tables, text boxes and graphics.' },
      { pts: 2, test: true, text: 'Match the job description’s exact skill keywords, proofread carefully, and export as a clean PDF named FirstName_LastName_Resume.pdf.' }
    ];
    polish.forEach(function (p) { if (p.test) fixes.push({ pts: p.pts, text: p.text }); });

    fixes.sort(function (a, b) { return b.pts - a.pts; });
    return { total: total, cats: cats, fixes: fixes.slice(0, 5), wordCount: wordCount };
  }

  function render(root) {
    var r = state.result;
    var tone = r && r.total >= 75 ? 'chip-green' : r && r.total >= 50 ? 'chip-amber' : 'chip-red';
    var html = '<div class="stack">' +
      '<section class="card">' +
        '<h1>Resume Quick Check</h1>' +
        '<p class="card-sub">Rule-based score out of 100 across sections, action verbs, numbers, length and contact details. Runs entirely offline — your text never leaves the browser.</p>' +
        (state.error ? '<div class="msg msg-error">' + CK.esc(state.error) + '</div>' : '') +
        '<label class="field mt-2" for="resumeText">Paste your resume text</label>' +
        '<textarea id="resumeText" rows="10" maxlength="30000" placeholder="Name, email, phone, city...&#10;SUMMARY&#10;...&#10;EDUCATION&#10;...&#10;PROJECTS&#10;- Built ... reduced load time by 35% ...">' + CK.esc(state.text) + '</textarea>' +
        '<div class="row mt-2"><button type="button" class="btn" id="scoreResume">Score my resume</button>' +
          '<button type="button" class="btn btn-secondary" id="clearResume">Clear</button></div>' +
      '</section>';

    if (r) {
      html += '<section class="card"><div class="card-head"><div><h2 class="card-title">Your score</h2><p class="card-sub">' + r.wordCount + ' words analysed</p></div>' +
        '<span class="chip ' + tone + '">' + (r.total >= 75 ? 'Strong draft' : r.total >= 50 ? 'Needs polish' : 'Needs work') + '</span></div>' +
        '<div class="score-hero"><div class="score-num">' + r.total + '<span class="faint" style="font-size:1.1rem">/100</span></div>' +
          '<div style="flex:1;min-width:220px">' + r.cats.map(function (c) {
            var pct = Math.round(100 * c.score / c.max);
            var cls = pct >= 80 ? 'bar-green' : pct >= 50 ? 'bar-amber' : 'bar-red';
            return '<div class="mb-1"><div class="bar-label"><span>' + CK.esc(c.name) + '</span><span>' + c.score + ' / ' + c.max + '</span></div>' +
              '<div class="bar ' + cls + '"><span style="width:' + pct + '%"></span></div></div>';
          }).join('') + '</div></div>' +
        '<div class="divider"></div>' +
        '<p class="section-label">Detected signals</p>' +
        '<div class="stack">' + r.cats.map(function (c) {
          return '<div class="small"><strong>' + CK.esc(c.name) + ':</strong> ' +
            (c.found.length ? c.found.map(function (f) { return '<span class="chip" style="margin:2px 3px 2px 0">' + CK.esc(f) + '</span>'; }).join('') : '<span class="faint">None detected</span>') + '</div>';
        }).join('') + '</div>' +
      '</section>' +
      '<section class="card"><div class="card-head"><div><h2 class="card-title">Top 5 fixes</h2><p class="card-sub">Ordered by point impact</p></div></div>' +
        '<ol class="fix-list">' + r.fixes.map(function (f) {
          return '<li><span class="fix-n">' + f.pts + '</span><span>' + CK.esc(f.text) + '</span></li>';
        }).join('') + '</ol>' +
      '</section>';
    }
    root.innerHTML = html;

    document.getElementById('resumeText').addEventListener('input', function (e) { state.text = e.target.value; });
    document.getElementById('scoreResume').addEventListener('click', function () {
      if (!state.text.trim()) { state.error = 'Paste your resume text first.'; state.result = null; render(root); return; }
      state.error = '';
      state.result = analyze(state.text);
      render(root);
    });
    document.getElementById('clearResume').addEventListener('click', function () {
      state.text = ''; state.result = null; state.error = ''; render(root);
    });
  }

  CK.registerModule('resume', {
    title: 'Resume Quick Check', icon: 'resume',
    render: render
  });
})();
