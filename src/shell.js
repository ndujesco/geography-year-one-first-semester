/* -- past questions, formulas, progress, search, boot -------------------- */
(function () {
  var A = APP, V = A.VIEWS;

  /* ---- past questions ------------------------------------------------ */
  V.past = function (only) {
    var papers = (typeof PAPERS !== 'undefined' ? PAPERS : []);
    var codes = COURSES.filter(function (s) {
      return papers.some(function (p) { return p.course === s.code; });
    });
    if (only) document.body.setAttribute('data-sub', only);
    var filt = '<div class="pfilter"><a href="#/past"' + (!only ? ' aria-current="page"' : '') +
      '>All</a>' + codes.map(function (s) {
        return '<a href="#/past/' + s.code + '"' + (only === s.code ? ' aria-current="page"' : '') +
          '>' + A.esc(s.label) + '</a>';
      }).join('') + '</div>';
    var list = papers.filter(function (p) { return !only || p.course === only; });
    var body = list.map(function (p) {
      var s = A.subOf(p.course);
      return '<div class="ppaper" data-sub="' + p.course + '"><div class="ph">' +
        '<h3>' + A.esc(p.title) + '</h3><div class="m">' + A.esc(p.meta || '') + '</div></div>' +
        (p.ins ? '<div class="ins">' + R.inl(p.ins) + '</div>' : '') +
        p.qs.map(function (q) {
          var link = q.t ? '<a class="go" href="#/s/' + p.course + '/' + q.t +
            (q.quiz ? '/quiz' : '') + '">' + A.esc(s.label) + ' topic ' + q.t +
            (q.quiz ? ' quiz' : '') + ' &rarr;</a>' : '';
          return '<div class="ppq"><span class="n">' + A.esc(q.n) + '</span><div class="b">' +
            R.inl(q.q) + (q.note ? '<div class="ppnote">' + R.inl(q.note) + '</div>' : '') +
            link + '</div></div>';
        }).join('') + '</div>';
    }).join('');
    A.h('<div class="wrap"><section class="shead" style="border:none">' +
      '<div class="code">Past questions</div><h1>What the examiners have asked</h1>' +
      '<p>Every first-semester past paper found in the drive, transcribed from the scans. Under ' +
      'each question is the topic that answers it — the topic quizzes carry these same questions ' +
      'with model answers. Older papers use the old course codes (GRY 101 is now GRY 111, ' +
      'GRY 104 is GRY 114, GRY 120 is GRY 139).</p></section>' + filt +
      (body || '<p style="color:var(--ink3);padding:30px 0">No past papers for this course were ' +
        'in the drive. Its topic quizzes are written from the course material instead.</p>') +
      '<div style="height:50px"></div></div>');
  };

  /* ---- formula index ------------------------------------------------- */
  V.formulas = function () {
    var want = COURSES.filter(function (s) { return s.formulas; });
    A.loading('Formulas');
    var got = 0, all = {};
    want.forEach(function (s) {
      A.need(s.code, s.file, function (d) {
        all[s.code] = d; got++;
        if (got === want.length) show();
      });
    });
    function show() {
      var body = want.map(function (s) {
        var d = all[s.code];
        if (!d) return '';
        var chunks = d.chapters.filter(function (c) { return c.formulas && c.formulas.length; })
          .map(function (c) {
            return '<h3 style="font-size:18px;margin:26px 0 10px;letter-spacing:-.02em">' +
              '<a href="#/s/' + s.code + '/' + c.n + '">' + c.n + '. ' + A.esc(c.t) + '</a></h3>' +
              R.block({ fbox: { h: '', rows: c.formulas } });
          }).join('');
        if (!chunks) return '';
        return '<section data-sub="' + s.code + '" style="margin-bottom:44px">' +
          '<div class="secmark"><h2>' + A.esc(s.name) + '</h2>' +
          '<span class="mk">' + s.label + '</span></div>' + chunks + '</section>';
      }).join('');
      A.h('<div class="wrap"><section class="shead" style="border:none">' +
        '<div class="code">Reference</div><h1>Every formula, in one place</h1>' +
        '<p>Every formula and conversion from the maths and map-work topics, in topic order. Each ' +
        'heading links back to the topic where it is explained and worked.</p></section>' + (body ||
        '<p style="padding:40px 0;color:var(--ink3)">No formulas recorded yet.</p>') +
        '<div style="height:60px"></div></div>');
    }
  };

  /* ---- progress ------------------------------------------------------ */
  V.progress = function () {
    var p = A.prog();
    var cards = COURSES.map(function (s) {
      var st = A.subStats(s.code);
      var heat = [];
      for (var i = 1; i <= s.n; i++) {
        var r = p[s.code + '/' + i] || {};
        var v = 0;
        if (r.read) v = 1;
        if (r.quiz) v = r.best >= 0.8 ? 4 : r.best >= 0.6 ? 3 : 2;
        heat.push('<i data-v="' + v + '" title="Topic ' + i + '"></i>');
      }
      return '<div class="pcard" data-sub="' + s.code + '">' +
        '<div class="s">' + s.code + '</div><h3>' + A.esc(s.name) + '</h3>' +
        '<div class="heat">' + heat.join('') + '</div>' +
        '<div style="margin-top:14px;display:flex;gap:18px;font-family:var(--mono);' +
        'font-size:11px;color:var(--ink3)">' +
        '<span><b style="color:var(--ink)">' + st.read + '</b>/' + st.n + ' read</span>' +
        '<span><b style="color:var(--ink)">' + st.done + '</b> quizzed</span>' +
        (st.done ? '<span><b style="color:var(--ink)">' + st.avg + '%</b> avg</span>' : '') +
        '</div>' +
        '<div style="margin-top:14px"><a class="btn sm" href="#/s/' + s.code + '">Open</a></div>' +
        '</div>';
    }).join('');
    A.h('<div class="wrap"><section class="shead" style="border:none">' +
      '<div class="code">Progress</div><h1>Where you are</h1>' +
      '<p>Kept in this browser only. Opening a topic marks it read; taking its quiz records your ' +
      'best score. Colours: grey read, then lighter to darker as your best quiz score rises.</p></section>' +
      '<div class="pgrid">' + cards + '</div>' +
      '<div style="margin-bottom:70px"><button class="btn" id="wipe">Clear all progress</button></div>' +
      '</div>');
    var w = A.el('wipe');
    if (w) w.addEventListener('click', function () {
      if (w.dataset.armed) {
        try {
          var ks = [];
          for (var i = 0; i < localStorage.length; i++) {
            var k = localStorage.key(i);
            if (k.indexOf(A.PK) === 0) ks.push(k);
          }
          ks.forEach(function (k) { localStorage.removeItem(k); });
        } catch (e) {}
        location.reload();
      } else { w.dataset.armed = '1'; w.textContent = 'Click again to erase everything'; }
    });
  };

  /* ---- search --------------------------------------------------------- */
  var IDX = null, building = false;
  function buildIndex(done) {
    if (IDX) return done(IDX);
    if (building) return;
    building = true;
    var got = 0;
    IDX = [];
    COURSES.forEach(function (s) {
      A.need(s.code, s.file, function (d) {
        if (d) d.chapters.forEach(function (c) {
          IDX.push({ t: c.n + '. ' + c.t, c: c.brief || '', w: s.label + ' · topic',
                     u: '#/s/' + s.code + '/' + c.n,
                     x: (c.t + ' ' + (c.brief || '') + ' ' +
                         (c.outcomes || []).join(' ')).toLowerCase() });
          (c.secs || []).forEach(function (sec) {
            IDX.push({ t: sec.t, c: R.text(sec.b).slice(0, 220),
                       w: s.label + ' · ' + sec.n,
                       u: '#/s/' + s.code + '/' + c.n + '?sec=' + String(sec.n).replace(/\./g, '-'),
                       x: (sec.t + ' ' + R.text(sec.b)).toLowerCase() });
          });
        });
        if (++got === COURSES.length) { building = false; done(IDX); }
      });
    });
  }
  function runSearch(qs) {
    var out = A.el('srch-o');
    var q = qs.trim().toLowerCase();
    if (q.length < 2) { out.innerHTML = '<div class="empty">Type at least two letters.</div>'; return; }
    buildIndex(function (idx) {
      var terms = q.split(/\s+/);
      var hits = [];
      idx.forEach(function (r) {
        var sc = 0;
        terms.forEach(function (t) {
          var i = r.x.indexOf(t);
          if (i < 0) { sc = -1e9; return; }
          sc += 12 - Math.min(10, i / 60);
          if (r.t.toLowerCase().indexOf(t) >= 0) sc += 24;
        });
        if (sc > 0) hits.push({ r: r, s: sc });
      });
      hits.sort(function (a, b) { return b.s - a.s; });
      if (!hits.length) { out.innerHTML = '<div class="empty">Nothing found.</div>'; return; }
      out.innerHTML = hits.slice(0, 40).map(function (x, i) {
        return '<a class="hit' + (i === 0 ? ' on' : '') + '" href="' + x.r.u + '">' +
          '<span class="w">' + A.esc(x.r.w) + '</span>' +
          '<div class="t">' + hl(x.r.t, terms) + '</div>' +
          '<div class="c">' + hl(x.r.c, terms) + '</div></a>';
      }).join('');
    });
  }
  function hl(s, terms) {
    s = A.esc(s);
    terms.forEach(function (t) {
      if (!t) return;
      s = s.replace(new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'),
                    '<mark>$1</mark>');
    });
    return s;
  }
  function openSearch() {
    A.el('srch').classList.add('on');
    var i = A.el('srch-i'); i.value = ''; i.focus();
    A.el('srch-o').innerHTML = '<div class="empty">Search every topic and section of every course.</div>';
    buildIndex(function () {});
  }

  /* ---- boot ----------------------------------------------------------- */
  function theme() {
    var t = A.get(A.PK + 'theme', null);
    if (t) document.documentElement.setAttribute('data-theme', t);
  }
  function toggleTheme() {
    var cur = document.documentElement.getAttribute('data-theme');
    var dark = window.matchMedia && window.matchMedia('(prefers-color-scheme:dark)').matches;
    var next = cur ? (cur === 'dark' ? 'light' : 'dark') : (dark ? 'light' : 'dark');
    document.documentElement.setAttribute('data-theme', next);
    A.set(A.PK + 'theme', next);
  }

  function foot() {
    A.el('foot').innerHTML = '<p>Written from the first-semester 100 Level materials in the NAGS ' +
      'Geography drive — lecture slides, course outlines, study-session texts, practice banks and ' +
      'scanned past papers. A study aid, not a substitute for your lectures. ' +
      '<a href="#/about">About</a></p>' +
      '<p style="margin-top:10px;font-size:13px;color:var(--ink4)">Keys: <b>A</b>&ndash;<b>E</b> ' +
      'answer &middot; <b>S</b> show answer &middot; <b>J</b> jump &middot; <b>/</b> search ' +
      '&middot; <b>Esc</b> close</p>';
  }

  function boot() {
    theme(); foot();
    A.el('btn-theme').addEventListener('click', toggleTheme);
    A.el('btn-search').addEventListener('click', openSearch);
    A.el('btn-menu').addEventListener('click', A.toggleMobileNav);
    A.el('sheet-x').addEventListener('click', A.closeSheet);
    A.el('veil').addEventListener('click', A.closeSheet);
    A.el('srch').addEventListener('click', function (e) {
      if (e.target.id === 'srch') A.el('srch').classList.remove('on');
    });
    A.el('srch-i').addEventListener('input', function (e) { runSearch(e.target.value); });
    A.el('srch-i').addEventListener('keydown', function (e) {
      var hits = [].slice.call(document.querySelectorAll('.srch .hit'));
      var cur = hits.findIndex(function (x) { return x.classList.contains('on'); });
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!hits.length) return;
        var ni = Math.max(0, Math.min(hits.length - 1, cur + (e.key === 'ArrowDown' ? 1 : -1)));
        hits.forEach(function (x) { x.classList.remove('on'); });
        hits[ni].classList.add('on'); hits[ni].scrollIntoView({ block: 'nearest' });
      }
      if (e.key === 'Enter' && hits[cur < 0 ? 0 : cur]) {
        e.preventDefault();
        location.hash = hits[cur < 0 ? 0 : cur].getAttribute('href');
        A.el('srch').classList.remove('on');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) {
        if (e.key === 'Escape') { A.el('srch').classList.remove('on'); e.target.blur(); }
        return;
      }
      if (e.key === '/' && !e.metaKey && !e.ctrlKey) { e.preventDefault(); openSearch(); }
      if (e.key === 'Escape') { A.el('srch').classList.remove('on'); A.closeSheet(); A.closeMobileNav(); }
    });
    document.addEventListener('click', function (e) {
      var mn = A.el('mobilenav');
      if (mn && mn.classList.contains('on') &&
          !e.target.closest('#mobilenav') && !e.target.closest('#btn-menu')) {
        A.closeMobileNav();
      }
    });
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-revealall]');
      if (!t) return;
      [].slice.call(document.querySelectorAll('.sol.hid, .az.hid')).forEach(function (x) {
        x.classList.remove('hid');
      });
      [].slice.call(document.querySelectorAll('.reveal')).forEach(function (x) { x.remove(); });
      t.remove();
    });
    window.addEventListener('hashchange', function () {
      /* A bare "#sec-2-6" hash is an in-page jump — the "In this chapter"
         sidebar links on the chapter reader use exactly this — not a route.
         Re-rendering on it would tear down the very page it is meant to
         scroll within (parseHash sees no "/s/..." prefix and falls back to
         the home view), so it gets a plain native-style scroll and nothing
         else. Every real route change still re-renders as before. */
      if (/^#sec-[\w-]+$/.test(location.hash)) {
        var el = document.getElementById(location.hash.slice(1));
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      APP.quizClear();
      A.render(); A.tabs();
      var m = location.hash.match(/#sec-[\w-]+$/);
      if (m) {
        setTimeout(function () {
          var t = document.getElementById(m[0].slice(1));
          if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }
    });
    A.render(); A.tabs();
  }

  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
