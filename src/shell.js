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

  /* ---- upload new materials ------------------------------------------
     Sends files and pasted text to the upload Worker (upload-worker/),
     which keeps them in a private R2 bucket, and lists what is already
     there. The upload code is asked for once and kept in this browser. */
  V.upload = function () {
    var api = (typeof UPLOAD_API !== 'undefined' && UPLOAD_API) ? UPLOAD_API.replace(/\/$/, '') : '';
    var CK = A.PK + 'upcode', MAX = 95 * 1024 * 1024, picked = [];
    var esc = A.esc;
    function code() { try { return localStorage.getItem(CK) || ''; } catch (e) { return ''; } }
    function setCode(v) { try { if (v) localStorage.setItem(CK, v); else localStorage.removeItem(CK); } catch (e) {} }
    function size(n) {
      return n < 1024 ? n + ' B' : n < 1048576 ? Math.round(n / 1024) + ' KB' : (n / 1048576).toFixed(1) + ' MB';
    }
    function courseName(c) {
      var s = A.subOf(c);
      return s ? s.label : c === 'other' ? 'Other / not sure' : 'No course chosen';
    }
    function kindLabel(it) {
      if (it.kind === 'text') return 'text';
      var m = /\.([a-z0-9]{1,5})$/i.exec(it.name || '');
      return m ? m[1] : (it.type || 'file').split('/').pop().slice(0, 5);
    }

    var head = '<section class="shead" style="border:none"><div class="code">Upload</div>' +
      '<h1>Send in new materials</h1><p>Slides, PDFs, Word documents, photos of notes, or just ' +
      'text and links. Everything sent here is kept privately for the next update of this site, ' +
      'and this semester’s slides come first.</p></section>';
    if (!api) {
      A.h('<div class="wrap"><div class="upwrap">' + head + '<div class="upcard"><p>Uploads are ' +
        'not switched on yet. Check back soon.</p></div></div></div>');
      return;
    }
    var opts = '<option value="">Which course is it for? (optional)</option>' +
      COURSES.map(function (s) {
        return '<option value="' + s.code + '">' + esc(s.label + ' — ' + s.name) + '</option>';
      }).join('') + '<option value="other">Another course / not sure</option>';

    A.h('<div class="wrap"><div class="upwrap">' + head +
      '<div class="upcard" id="upgate" hidden>' +
      '<label class="lab" for="upcode-i">Upload code</label>' +
      '<input class="txt" id="upcode-i" type="text" autocomplete="off" autocapitalize="none" ' +
      'spellcheck="false" placeholder="Type the upload code you were given">' +
      '<div class="uprow"><button class="btn pri" id="upcode-go">Continue</button></div>' +
      '<div class="upmsg" id="upcode-msg">You only need to enter it once on this device.</div></div>' +
      '<div id="upmain" hidden>' +
      '<form class="upcard" id="upform">' +
      '<div class="upfield"><label class="lab" for="upcourse">Course</label>' +
      '<select id="upcourse">' + opts + '</select></div>' +
      '<div class="upfield"><span class="lab">Files</span>' +
      '<label class="updrop" id="updrop"><input type="file" id="upfiles" multiple>' +
      '<b>Choose files or drop them here</b>pptx, PDF, Word, photos, anything. Up to 95 MB at a time.</label>' +
      '<div class="uppicked" id="uppicked"></div></div>' +
      '<div class="upfield"><label class="lab" for="upnote">Text or links (optional)</label>' +
      '<textarea id="upnote" placeholder="Paste a link, the week’s topics, or anything the ' +
      'lecturer said that is not in the slides."></textarea></div>' +
      '<div class="uprow"><button class="btn pri" type="submit" id="upgo">Upload</button>' +
      '<button class="uplink" type="button" id="upforget">Change upload code</button></div>' +
      '<div class="upbar" id="upbar" hidden><i></i></div><div class="upmsg" id="upmsg"></div></form>' +
      '<section class="uplist"><h2>Uploaded so far</h2><div id="upitems">' +
      '<p class="upmsg">Loading…</p></div></section></div>' +
      '</div></div>');

    var gate = A.el('upgate'), main = A.el('upmain');
    function showGate(msg) {
      gate.hidden = false; main.hidden = true;
      if (msg) { A.el('upcode-msg').textContent = msg; A.el('upcode-msg').className = 'upmsg no'; }
      A.el('upcode-i').focus();
    }
    function showMain() { gate.hidden = true; main.hidden = false; loadList(); }
    A.el('upcode-go').addEventListener('click', function () {
      var v = A.el('upcode-i').value.trim();
      if (!v) return;
      setCode(v); showMain();
    });
    A.el('upcode-i').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); A.el('upcode-go').click(); }
    });
    A.el('upforget').addEventListener('click', function () { setCode(''); showGate(); });

    function drawPicked() {
      A.el('uppicked').innerHTML = picked.map(function (f, i) {
        return '<div><span>' + esc(f.name) + ' <span style="color:var(--ink3)">· ' + size(f.size) +
          '</span></span><button type="button" data-rm="' + i + '">Remove</button></div>';
      }).join('');
    }
    function add(list) {
      for (var i = 0; i < list.length; i++) picked.push(list[i]);
      drawPicked();
    }
    A.el('upfiles').addEventListener('change', function (e) { add(e.target.files); e.target.value = ''; });
    A.el('uppicked').addEventListener('click', function (e) {
      var b = e.target.closest('[data-rm]');
      if (b) { picked.splice(+b.getAttribute('data-rm'), 1); drawPicked(); }
    });
    var drop = A.el('updrop');
    ['dragenter', 'dragover'].forEach(function (t) {
      drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.add('on'); });
    });
    ['dragleave', 'drop'].forEach(function (t) {
      drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.remove('on'); });
    });
    drop.addEventListener('drop', function (e) { if (e.dataTransfer) add(e.dataTransfer.files); });

    function msg(t, cls) { var m = A.el('upmsg'); m.textContent = t; m.className = 'upmsg' + (cls ? ' ' + cls : ''); }
    A.el('upform').addEventListener('submit', function (e) {
      e.preventDefault();
      var note = A.el('upnote').value.trim();
      if (!picked.length && !note) return msg('Choose a file or type something first.', 'no');
      var total = picked.reduce(function (a, f) { return a + f.size; }, 0);
      if (total > MAX) return msg('That is ' + size(total) + '. Send it in smaller batches (under 95 MB each).', 'no');
      var fd = new FormData();
      fd.append('course', A.el('upcourse').value);
      fd.append('note', note);
      picked.forEach(function (f) { fd.append('files', f, f.name); });
      var go = A.el('upgo'), bar = A.el('upbar');
      go.disabled = true; bar.hidden = false; bar.firstChild.style.width = '0';
      msg('Uploading…');
      var x = new XMLHttpRequest();
      x.open('POST', api + '/upload');
      x.setRequestHeader('X-Upload-Code', code());
      x.upload.onprogress = function (ev) {
        if (ev.lengthComputable) bar.firstChild.style.width = Math.round(ev.loaded / ev.total * 100) + '%';
      };
      x.onload = function () {
        go.disabled = false; bar.hidden = true;
        var r = {}; try { r = JSON.parse(x.responseText || '{}'); } catch (err) {}
        if (x.status === 200) {
          picked = []; drawPicked(); A.el('upnote').value = '';
          msg('Sent. Thank you — it is in the list below.', 'ok');
          loadList();
        } else if (x.status === 401) {
          setCode(''); showGate(r.error || 'That upload code is not right.');
        } else msg(r.error || 'The upload failed. Check your connection and try again.', 'no');
      };
      x.onerror = function () {
        go.disabled = false; bar.hidden = true;
        msg('The upload failed. Check your connection and try again.', 'no');
      };
      x.send(fd);
    });

    function loadList() {
      var box = A.el('upitems');
      fetch(api + '/list', { headers: { 'X-Upload-Code': code() } }).then(function (r) {
        if (r.status === 401) { setCode(''); showGate('That upload code is not right.'); return null; }
        return r.json();
      }).then(function (d) {
        if (!d) return;
        var items = d.items || [];
        if (!items.length) { box.innerHTML = '<p class="upmsg">Nothing uploaded yet.</p>'; return; }
        var batches = [], byId = {};
        items.forEach(function (it) {
          var id = it.batch || it.key;
          if (!byId[id]) { byId[id] = { at: it.uploadedAt, course: it.course, files: [], notes: [] }; batches.push(byId[id]); }
          (it.kind === 'text' ? byId[id].notes : byId[id].files).push(it);
        });
        box.innerHTML = batches.map(function (b) {
          var when = new Date(b.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit' });
          return '<div class="upbatch"><div class="bh"><b>' + esc(courseName(b.course)) + '</b><span>' +
            esc(when) + '</span></div>' +
            b.notes.map(function (n) {
              return '<div class="upnote">' + esc(n.preview) + (n.size > 400 ? '… ' +
                '<button class="uplink" data-key="' + esc(n.key) + '" data-name="note.txt">full text</button>' : '') + '</div>';
            }).join('') +
            b.files.map(function (f) {
              return '<div class="upitem"><span class="ty">' + esc(kindLabel(f)) + '</span>' +
                '<span class="nm">' + esc(f.name) + '</span><span class="sz">' + size(f.size) + '</span>' +
                '<button class="btn sm" data-key="' + esc(f.key) + '" data-name="' + esc(f.name) + '">Download</button></div>';
            }).join('') + '</div>';
        }).join('');
      }).catch(function () {
        box.innerHTML = '<p class="upmsg no">Could not load the list. Check your connection and refresh.</p>';
      });
    }
    A.el('upitems').addEventListener('click', function (e) {
      var b = e.target.closest('[data-key]');
      if (!b) return;
      var label = b.textContent;
      b.textContent = 'Opening…';
      fetch(api + '/file/' + encodeURIComponent(b.getAttribute('data-key')),
        { headers: { 'X-Upload-Code': code() } }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.blob();
      }).then(function (blob) {
        var u = URL.createObjectURL(blob), a = document.createElement('a');
        a.href = u; a.download = b.getAttribute('data-name') || 'file';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(u); }, 30000);
        b.textContent = label;
      }).catch(function () { b.textContent = 'Failed — retry'; });
    });

    if (code()) showMain(); else showGate();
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
