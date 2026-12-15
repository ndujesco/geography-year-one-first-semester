/* -- 100L study app ----------------------------------------------------
   Hash routing, lazy per-course data, a quiz engine for the topic quizzes,
   full-text search, and progress kept in localStorage. Adapted from the
   ATSWA Part II study site. */
var APP = (function () {

  /* ---- storage, with an in-memory fallback when it is blocked ------- */
  var mem = {};
  var LS = (function () {
    try { var k = '__t'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return localStorage; }
    catch (e) { return null; }
  })();
  function get(k, d) {
    try { var v = LS ? LS.getItem(k) : mem[k]; return v == null ? d : JSON.parse(v); }
    catch (e) { return d; }
  }
  function set(k, v) {
    try { var s = JSON.stringify(v); if (LS) LS.setItem(k, s); else mem[k] = s; } catch (e) {}
  }
  var PK = 'gry100:';

  /* ---- data registry ----------------------------------------------- */
  var DATA = {}, PEND = {};
  function put(key, obj) {
    DATA[key] = obj;
    if (PEND[key]) { PEND[key].forEach(function (f) { f(obj); }); delete PEND[key]; }
  }
  function need(key, file, cb) {
    if (DATA[key]) return cb(DATA[key]);
    if (PEND[key]) { PEND[key].push(cb); return; }
    PEND[key] = [cb];
    var s = document.createElement('script');
    s.src = 'data/' + file + '.js';
    s.onerror = function () {
      var w = PEND[key] || []; delete PEND[key];
      w.forEach(function (f) { f(null); });
    };
    document.head.appendChild(s);
  }

  /* ---- helpers ------------------------------------------------------ */
  var esc = function (s) { return R.esc(s); };
  function el(id) { return document.getElementById(id); }
  function h(html) { el('view').innerHTML = html; }
  function subOf(code) {
    for (var i = 0; i < COURSES.length; i++) if (COURSES[i].code === code) return COURSES[i];
    return null;
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmtClock(ms) {
    if (ms < 0) ms = 0;
    var s = Math.floor(ms / 1000);
    return pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60);
  }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }
  function optText(o) { return R.inl(typeof o === 'string' ? o : (o && o.t)); }
  function stemHTML(q) { return R.inl(q.q); }
  function preBlock(pre, label) {
    if (!pre || !pre.length) return '';
    return '<div class="qpre"><div class="lbl">' + (label || 'Shared data') + '</div>' +
           '<div class="pre">' + esc(pre.join('\n')) + '</div></div>';
  }

  /* ---- progress ----------------------------------------------------- */
  function prog() { return get(PK + 'prog', {}); }
  function markRead(code, n) {
    var p = prog(), k = code + '/' + n;
    p[k] = p[k] || {};
    if (!p[k].read) { p[k].read = Date.now(); set(PK + 'prog', p); }
  }
  function saveScore(code, n, right, total) {
    var p = prog(), k = code + '/' + n;
    p[k] = p[k] || {};
    var best = p[k].best || 0;
    p[k].quiz = { r: right, t: total, at: Date.now() };
    p[k].best = Math.max(best, total ? right / total : 0);
    set(PK + 'prog', p);
  }
  function subStats(code) {
    var p = prog(), s = subOf(code), read = 0, done = 0, sum = 0;
    for (var i = 1; i <= s.n; i++) {
      var r = p[code + '/' + i];
      if (r && r.read) read++;
      if (r && r.quiz) { done++; sum += r.best || 0; }
    }
    return { read: read, done: done, avg: done ? Math.round(sum / done * 100) : 0, n: s.n };
  }

  /* ---- routing ------------------------------------------------------ */
  var route = { parts: [], q: {} };
  function go(hash) { location.hash = hash; }
  function parseHash() {
    var raw = location.hash.replace(/^#\/?/, '');
    var qi = raw.indexOf('?'), q = {};
    if (qi >= 0) {
      raw.slice(qi + 1).split('&').forEach(function (kv) {
        var p = kv.split('='); q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || '');
      });
      raw = raw.slice(0, qi);
    }
    return { parts: raw.split('/').filter(Boolean).map(decodeURIComponent), q: q };
  }

  var VIEWS = {};

  /* Browser-tab title per route. Link previews and crawlers only ever read
     the static <title> in index.html; this keeps tabs and history readable. */
  var HOME_TITLE = document.title;
  var PAGE_TITLES = { past: 'Past questions', formulas: 'Formulas', progress: 'Progress', about: 'About', upload: 'Upload materials', semester: 'This semester' };
  function setTitle(p) {
    var s = p[0] === 's' ? subOf(p[1]) : null;
    if (s && p[2]) {
      var n = +p[2], quiz = p[3] === 'quiz';
      document.title = s.label + ' · ' + (quiz ? 'Quiz ' : 'Topic ') + n + ' · GRY 100L';
      need(s.code, s.file, function (d) {
        if (!d || route.parts !== p) return;
        for (var i = 0; i < d.chapters.length; i++)
          if (d.chapters[i].n === n)
            document.title = (quiz ? 'Quiz: ' : '') + d.chapters[i].t + ' · ' + s.label;
      });
    } else if (s) document.title = s.name + ' · GRY 100L';
    else document.title = PAGE_TITLES[p[0]] ? PAGE_TITLES[p[0]] + ' · GRY 100L' : HOME_TITLE;
  }

  function render() {
    route = parseHash();
    var p = route.parts;
    closeSheet(); closeSearch(); closeMobileNav();
    setTitle(p);
    document.body.removeAttribute('data-sub');
    if (!p.length) return VIEWS.home();
    if (p[0] === 's' && p[1]) {
      document.body.setAttribute('data-sub', p[1]);
      if (!p[2]) return VIEWS.subject(p[1]);
      if (p[3] === 'quiz') return VIEWS.quiz(p[1], +p[2]);
      return VIEWS.chapter(p[1], +p[2]);
    }
    if (p[0] === 'past') return VIEWS.past(p[1]);
    if (p[0] === 'formulas') return VIEWS.formulas();
    if (p[0] === 'progress') return VIEWS.progress();
    if (p[0] === 'about') return VIEWS.about();
    if (p[0] === 'upload') return VIEWS.upload();
    if (p[0] === 'semester') return VIEWS.semester();
    return VIEWS.home();
  }

  function tabs() {
    var p = route.parts;
    var cur = p[0] || '';
    var items = [['', 'Courses'], ['semester', 'This semester'], ['past', 'Past questions'], ['formulas', 'Formulas'],
                 ['progress', 'Progress']];
    var out = items.map(function (t) {
      var on = cur === t[0] || (t[0] === '' && cur === 's');
      return '<a href="#/' + t[0] + '"' + (on ? ' aria-current="page"' : '') + '>' + t[1] + '</a>';
    });
    el('tabs').innerHTML = out.join('');
    var mn = el('mobilenav');
    if (mn) {
      mn.innerHTML = out.join('') + '<div class="mnsep"></div>' + COURSES.map(function (s) {
        return '<a href="#/s/' + s.code + '"' + (p[1] === s.code ? ' aria-current="page"' : '') +
               '>' + esc(s.label) + ' <span class="mnn">' + esc(s.name) + '</span></a>';
      }).join('');
    }
  }

  function loading(msg) {
    h('<div class="wrap"><div style="padding:70px 0;text-align:center;color:var(--ink3)">' +
      '<div class="eyebrow">' + esc(msg || 'Loading') + '</div></div></div>');
  }

  /* =================================================================== */
  /*  home                                                               */
  /* =================================================================== */
  /* Topics written from this semester's lecture materials. The list is built
     from the `semester:` line in content/, so a new one shows up by itself. */
  function semTopics(code) {
    return (typeof SEMESTER !== 'undefined' ? SEMESTER : []).filter(function (t) { return t.c === code; });
  }
  function semBlock() {
    var p = prog();
    return COURSES.map(function (s) {
      var ts = semTopics(s.code);
      if (!ts.length) return '';
      return '<div class="semcourse" data-sub="' + s.code + '"><a class="semh" href="#/s/' + s.code + '">' +
        '<span class="code">' + esc(s.label) + '</span><h3>' + esc(s.name) + '</h3>' +
        '<span class="cnt">' + ts.length + (ts.length === 1 ? ' topic' : ' topics') + '</span></a><ol>' +
        ts.map(function (t) {
          var r = p[s.code + '/' + t.n] || {};
          return '<li><a href="#/s/' + s.code + '/' + t.n + '"><span class="n">' + t.n + '</span>' +
            '<span class="b"><span class="t">' + esc(t.t) + '</span><span class="l">' + esc(t.s) + '</span></span>' +
            '<span class="dot' + (r.read ? ' on' : '') + '"' + (r.read ? ' title="Read"' : '') + '></span></a></li>';
        }).join('') + '</ol>' + docLinks(s.code) + '</div>';
    }).join('');
  }
  /* Buttons that open the uploaded originals behind a topic or course. */
  function docLinks(code, n) {
    var ds = APP.docsFor ? APP.docsFor(code, n) : [];
    if (!ds.length) return '';
    return '<div class="doclinks"><span>Original ' + (ds.length === 1 ? 'file' : 'files') + '</span>' + ds.map(function (d) {
      return '<button class="btn sm" data-open="' + esc(d.key) + '" data-name="' + esc(d.name) + '">Open ' + esc(d.name) + '</button>';
    }).join('') + '</div>';
  }
  var UPCTA = '<a class="upcta" href="#/upload"><span><b>Got new slides or notes?</b> Upload them here: ' +
    'pptx, PDF, Word, photos, or just text and links. They are added to this section in the next ' +
    'update.</span><span class="btn pri sm">Upload materials</span></a>';

  VIEWS.semester = function () {
    h('<div class="wrap"><section class="shead" style="border:none"><div class="code">This semester</div>' +
      '<h1>What you are being taught now</h1><p>These topics follow the slides and materials from this ' +
      'semester’s lectures. Study them first. Everything else on the site comes from earlier materials ' +
      'in the NAGS drive.</p></section>' + semBlock() + UPCTA + '<div style="height:60px"></div></div>');
  };

  function card(s) {
    var st = subStats(s.code), sem = semTopics(s.code).length;
    return '<a class="subcard" href="#/s/' + s.code + '" data-sub="' + s.code + '">' +
      '<div class="r1"><span class="code">' + esc(s.label) + '</span>' +
      (sem ? '<span class="sembadge">This semester' + (sem < s.n ? ' · ' + sem + ' of ' + s.n : '') + '</span>' : '') +
      '<span class="cnt">' + s.n + ' topics</span></div>' +
      '<h2>' + esc(s.name) + '</h2>' +
      '<div class="sub">' + esc(s.blurb) + '</div>' +
      '<div class="bar"><i style="width:' + pct(st.read, st.n) + '%"></i></div>' +
      '<div class="foot"><span><b>' + st.read + '</b>/' + st.n + ' read</span>' +
      '<span><b>' + st.done + '</b> quizzed</span>' +
      (st.done ? '<span><b>' + st.avg + '%</b> best avg</span>' : '') +
      '</div></a>';
  }

  VIEWS.home = function () {
    var S = (typeof STATS !== 'undefined') ? STATS : null;
    var totalT = COURSES.reduce(function (a, s) { return a + s.n; }, 0);
    var groups = GROUPS.map(function (g) {
      var cs = COURSES.filter(function (s) { return s.group === g.id; });
      return '<section class="ghead"><h2>' + esc(g.title) + '</h2><p>' + esc(g.blurb) +
        '</p></section><div class="subs">' + cs.map(card).join('') + '</div>';
    }).join('');
    h('<div class="wrap">' +
      '<section class="hero"><div class="eyebrow">Geography · 100 Level · First semester</div>' +
      '<h1>Every course, topic by topic.</h1>' +
      '<p class="lede">This semester’s slides and the past materials from the NAGS drive, sorted into courses and topics and ' +
      'written up as notes you can actually read — each topic ending in a quiz that explains ' +
      'every answer, plus the real past exam questions with model answers.</p>' +
      '<div class="tally">' +
      '<div><b>' + COURSES.length + '</b>courses</div>' +
      '<div><b>' + totalT + '</b>topics</div>' +
      (S ? '<div><b>' + S.mcq + '</b>quiz questions</div>' +
           '<div><b>' + S.theory + '</b>theory questions</div>' +
           '<div><b>' + S.past + '</b>from past exams</div>' : '') +
      '</div></section>' +
      '<section class="semsec"><div class="eyebrow">This semester</div><h2>What you are being taught now</h2>' +
      '<p>From the slides and materials for this semester’s lectures. Study these first.</p>' +
      semBlock() + UPCTA + '</section>' + groups +
      '<div class="panels">' +
      '<div class="panel"><h3>Read it topic-first</h3><p>Each course opens as its list of topics, ' +
      'in the order of the course outline. Inside a topic, the sections are numbered so you can ' +
      'revise one piece at a time.</p></div>' +
      '<div class="panel"><h3>A quiz after every topic</h3><p>Objective questions with the ' +
      'reasoning underneath every answer — right or wrong — then theory questions you can write ' +
      'out and compare with a model answer.</p></div>' +
      '<div class="panel"><h3>Real past questions</h3><p>Every past exam paper found in the ' +
      'drive is transcribed under <a href="#/past">Past questions</a>, each question linked to ' +
      'the topic that answers it.</p></div>' +
      '<div class="panel"><h3>Progress stays with you</h3><p>Reading a topic marks it; taking ' +
      'its quiz keeps your best score. It is saved in this browser only.</p></div>' +
      '</div></div>');
  };

  VIEWS.about = function () {
    h('<div class="wrap"><div class="col" style="padding:44px 0 70px">' +
      '<h1 style="font-size:34px;letter-spacing:-.03em">About this site</h1>' +
      '<p style="margin-top:16px;color:var(--ink2)">Topics marked “This semester” follow the slides from ' +
      'this semester’s lectures. The rest of the site is built from the first-semester 100 Level ' +
      'materials in the NAGS (Geography) Google Drive folders: lecture slides and notes, course ' +
      'outlines, assignments, study-session texts and scanned past examination papers.</p>' +
      '<p style="color:var(--ink2)">Where the drive had no notes for a topic on the course ' +
      'outline, the topic is written from standard introductory texts and says so at the top. ' +
      'Where a slide or answer key in the drive contains an error, the site points it out rather ' +
      'than repeating it. Nothing here replaces your lectures — check anything that matters with ' +
      'your lecturer.</p></div></div>');
  };

  /* =================================================================== */
  /*  course                                                             */
  /* =================================================================== */
  VIEWS.subject = function (code) {
    var s = subOf(code);
    if (!s) return VIEWS.home();
    loading(s.name);
    need(code, s.file, function (d) {
      if (!d) return h('<div class="wrap"><p style="padding:60px 0">Could not load ' +
        esc(s.name) + '. Serve this folder over http:// rather than opening the file directly.</p></div>');
      var p = prog();
      var rows = d.chapters.map(function (c) {
        var r = p[code + '/' + c.n] || {};
        var mark = r.quiz ? '<span class="pill on">' + Math.round((r.best || 0) * 100) + '%</span>'
                          : (r.read ? '<span class="pill">read</span>' : '');
        return '<a class="chrow" href="#/s/' + code + '/' + c.n + '">' +
          '<span class="n">' + c.n + '</span>' +
          '<span class="body"><span class="t">' + esc(c.t) + '</span>' +
          '<span class="d">' + R.inl(c.brief || '') + '</span>' +
          (c.sem ? '<span class="sembadge">This semester · ' + esc(c.sem) + '</span>' : '') + '</span>' +
          '<span class="meta">' + mark +
          '<span class="dot' + (r.read ? ' on' : '') + '"></span></span></a>';
      }).join('');
      var st = subStats(code);
      var hasPast = (typeof PAPERS !== 'undefined') && PAPERS.some(function (pp) { return pp.course === code; });
      h('<div class="wrap"><section class="shead">' +
        '<div class="code"><a href="#/">Courses</a> &rsaquo; ' + esc(s.label) + '</div>' +
        '<h1>' + esc(s.name) + '</h1>' +
        '<p>' + R.inl(d.intro || s.blurb) + '</p>' +
        '<div class="sbar">' +
        '<a class="btn pri" href="#/s/' + code + '/1">Start at topic 1</a>' +
        (hasPast ? '<a class="btn" href="#/past/' + code + '">Past questions</a>' : '') +
        '<span style="flex:1"></span>' +
        '<span class="eyebrow">' + st.read + ' of ' + st.n + ' read &middot; ' +
        st.done + ' quizzed</span>' +
        '</div></section>' +
        '<div class="chlist" style="margin-top:26px">' + rows + '</div></div>');
    });
  };

  /* Past exam questions attached to this topic, listed above the quiz
     button so the reader sees what the examiners have actually asked. */
  function pastPanel(code, n, c) {
    var items = ((c.quiz && c.quiz.theory) || []).filter(function (t) { return t.past; });
    if (!items.length) return '';
    return '<section class="sec"><h2><span class="sn">&#9679;</span><span>Asked in past exams</span></h2>' +
      '<p>These questions on this topic were set in real exam papers. Each one, with a model ' +
      'answer, is in the <a href="#/s/' + code + '/' + n + '/quiz">topic quiz</a> after the ' +
      'objective questions.</p><div class="pqlist">' + items.map(function (t) {
        return '<div class="pqrow"><span class="tag">' + R.inl(t.src.replace(/^past exam\s*[·:-]?\s*/i, '')) +
          '</span><span class="tx">' + R.inl(t.q) + '</span></div>';
      }).join('') + '</div></section>';
  }

  /* =================================================================== */
  /*  topic reader                                                       */
  /* =================================================================== */
  VIEWS.chapter = function (code, n) {
    var s = subOf(code);
    if (!s) return VIEWS.home();
    loading(s.name);
    need(code, s.file, function (d) {
      if (!d) return VIEWS.subject(code);
      var c = null;
      for (var i = 0; i < d.chapters.length; i++) if (d.chapters[i].n === n) c = d.chapters[i];
      if (!c) return VIEWS.subject(code);
      markRead(code, n);

      var toc = (c.secs || []).map(function (sec) {
        return '<a href="#sec-' + esc(sec.n).replace(/\./g, '-') + '">' + esc(sec.t) + '</a>';
      }).join('');
      var secs = (c.secs || []).map(function (sec) {
        return '<section class="sec" id="sec-' + esc(sec.n).replace(/\./g, '-') + '">' +
          '<h2><span class="sn">' + esc(sec.n) + '</span><span>' + R.inl(sec.t) + '</span></h2>' +
          R.blocks(sec.b) + '</section>';
      }).join('');
      var fbox = c.formulas && c.formulas.length
        ? R.block({ fbox: { h: 'Formulas in this topic', rows: c.formulas } }) : '';
      var focus = '';
      if (c.focus || (c.errors && c.errors.length)) {
        focus = '<section class="sec"><h2><span class="sn">&#9679;</span><span>In the exam</span></h2>' +
          (c.focus ? '<p>' + R.inl(c.focus) + '</p>' : '') +
          (c.errors && c.errors.length
            ? R.block({ warn: c.errors.map(function (e) { return { p: e }; }),
                        lbl: 'Marks are lost here' }) : '') +
          '</section>';
      }
      var prev = null, next = null;
      d.chapters.forEach(function (x) {
        if (x.n === n - 1) prev = x; if (x.n === n + 1) next = x;
      });
      var nq = ((c.quiz && c.quiz.mcq) || []).length + ((c.quiz && c.quiz.theory) || []).length;

      h('<div class="wrap"><div class="rlayout"><div>' +
        '<header class="chead"><div class="kicker"><a href="#/s/' + code + '">' + esc(s.label) +
        '</a> &middot; Topic ' + n + ' of ' + s.n +
        (c.sem ? ' <span class="sembadge">This semester · ' + esc(c.sem) + '</span>' : '') + '</div><h1>' + esc(c.t) + '</h1>' +
        (c.brief ? '<p class="brief">' + R.inl(c.brief) + '</p>' : '') +
        (c.source ? '<p class="srcnote">' + R.inl(c.source) + '</p>' : '') + docLinks(code, n) + '</header>' +
        (c.outcomes && c.outcomes.length
          ? '<div class="lo"><h4>By the end of this topic you can</h4><ul>' +
            c.outcomes.map(function (o) { return '<li>' + R.inl(o) + '</li>'; }).join('') +
            '</ul></div>' : '') +
        secs + fbox + focus + pastPanel(code, n, c) +
        '<div class="cfoot">' +
        '<a class="btn pri" href="#/s/' + code + '/' + n + '/quiz">Take the topic quiz' +
        ' &middot; ' + nq + '</a>' +
        '<a class="btn" href="#/s/' + code + '">All topics</a>' +
        '</div>' +
        '<div class="cnav">' +
        (prev ? '<a href="#/s/' + code + '/' + prev.n + '"><span class="l">Previous</span>' +
                '<span class="t">' + esc(prev.t) + '</span></a>' : '<span style="flex:1"></span>') +
        (next ? '<a class="nx" href="#/s/' + code + '/' + next.n + '"><span class="l">Next</span>' +
                '<span class="t">' + esc(next.t) + '</span></a>' : '<span style="flex:1"></span>') +
        '</div>' +
        '</div><aside class="rtoc"><h4>In this topic</h4>' + toc +
        '<a class="rtq" href="#/s/' + code + '/' + n + '/quiz">Quiz &rarr;</a></aside></div></div>');
      spyToc();
      scrollToAnchor();
    });
  };

  function scrollToAnchor() {
    var sec = route.q.sec;
    if (!sec) { window.scrollTo(0, 0); return; }
    var t = document.getElementById('sec-' + sec);
    if (!t) { window.scrollTo(0, 0); return; }
    window.scrollTo(0, 0);
    setTimeout(function () {
      t.scrollIntoView({ block: 'start', behavior: 'smooth' });
      t.classList.add('landed');
      setTimeout(function () { t.classList.remove('landed'); }, 2600);
    }, 30);
  }
  function spyToc() {
    var links = [].slice.call(document.querySelectorAll('.rtoc a[href^="#sec-"]'));
    var secs = [].slice.call(document.querySelectorAll('.sec[id]'));
    if (!links.length) return;
    var onScroll = function () {
      var y = window.scrollY + 120, cur = secs[0];
      secs.forEach(function (s) { if (s.offsetTop <= y) cur = s; });
      links.forEach(function (a) {
        a.classList.toggle('here', cur && a.getAttribute('href') === '#' + cur.id);
      });
    };
    window.removeEventListener('scroll', spyToc._h || function () {});
    spyToc._h = onScroll;
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  return { put: put, need: need, go: go, render: render, tabs: tabs,
           VIEWS: VIEWS, get: get, set: set, PK: PK, prog: prog,
           saveScore: saveScore, subOf: subOf, esc: esc, el: el, h: h,
           fmtClock: fmtClock, pct: pct, optText: optText,
           stemHTML: stemHTML, preBlock: preBlock, loading: loading,
           closeSheet: function () { closeSheet(); },
           toggleMobileNav: toggleMobileNav, closeMobileNav: closeMobileNav, DATA: DATA,
           subStats: subStats };

  function closeSheet() {
    el('sheet').classList.remove('on'); el('veil').classList.remove('on');
  }
  function closeSearch() { el('srch').classList.remove('on'); }
  function closeMobileNav() {
    var mn = el('mobilenav'), btn = el('btn-menu');
    if (mn) mn.classList.remove('on');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }
  function toggleMobileNav() {
    var mn = el('mobilenav'), btn = el('btn-menu');
    if (!mn || !btn) return;
    var open = mn.classList.toggle('on');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
})();
