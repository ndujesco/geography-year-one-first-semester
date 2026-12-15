/* Opens an uploaded file over the page. The upload Worker hands out a link
   that works for two hours; PDFs, photos, recordings and text are shown by
   the browser itself, slides and Word/Excel files by Microsoft's online
   viewer. Every file can also be downloaded from here. */
(function () {
  var A = APP, esc = A.esc;
  var API = (typeof UPLOAD_API !== 'undefined' && UPLOAD_API) ? UPLOAD_API.replace(/\/$/, '') : '';
  var CK = A.PK + 'upcode';
  var PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/';
  var MB = 1048576, box = null, back = null, cleanup = null;

  A.upCode = function () { try { return localStorage.getItem(CK) || ''; } catch (e) { return ''; } };
  A.setUpCode = function (v) { try { if (v) localStorage.setItem(CK, v); else localStorage.removeItem(CK); } catch (e) {} };
  A.fileSize = function (n) {
    return n < 1024 ? n + ' B' : n < MB ? Math.round(n / 1024) + ' KB' : (n / MB).toFixed(1) + ' MB';
  };
  A.linkify = function (t) {
    return esc(t).replace(/https?:\/\/[^\s<]+/g, function (u) {
      var tail = (/(?:&(?:quot|#39|gt|lt);|[.,;:!?)\]])+$/.exec(u) || [''])[0];
      u = u.slice(0, u.length - tail.length);
      return '<a href="' + u + '" target="_blank" rel="noopener noreferrer">' + u + '</a>' + tail;
    });
  };
  /* Uploads already written into the notes (content/uploads.json). */
  A.addedInfo = function (key) {
    var l = typeof UPLOADS_ADDED !== 'undefined' ? UPLOADS_ADDED : [];
    for (var i = 0; i < l.length; i++) if (l[i].key === key) return l[i];
    return null;
  };
  A.docsFor = function (code, n) {
    return (typeof UPLOADS_ADDED !== 'undefined' ? UPLOADS_ADDED : []).filter(function (u) {
      return u.kind !== 'text' && u.topics.some(function (t) { return n ? t === code + '/' + n : t.split('/')[0] === code; });
    });
  };

  A.upFetch = function (path, signal) {
    return fetch(API + path, { headers: { 'X-Upload-Code': A.upCode() }, signal: signal, cache: 'no-store' }).then(function (r) {
      if (r.status === 401) { var e = new Error('code'); e.code = true; throw e; }
      if (!r.ok) throw new Error(String(r.status));
      return r;
    });
  };
  A.downloadDoc = function (key, name, btn) {
    function set(t, busy) { if (btn) { btn.textContent = t; btn.disabled = busy; } }
    set('Downloading…', true);
    return A.upFetch('/file/' + encodeURIComponent(key)).then(function (r) { return r.blob(); }).then(function (blob) {
      var u = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = u; a.download = name || 'file';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 30000);
      set('Download', false);
    }).catch(function () { set('Failed, try again', false); });
  };

  A.openDoc = function (key, name) {
    if (box) close();
    back = document.activeElement;
    box = document.createElement('div');
    box.className = 'docv'; box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', name);
    box.innerHTML = '<div class="dvh"><b>' + esc(name) + '</b>' +
      '<a class="btn sm" id="dv-new" target="_blank" rel="noopener" hidden>Open in new tab</a>' +
      '<button class="btn sm" id="dv-dl">Download</button>' +
      '<button class="btn sm pri" id="dv-x">Close</button></div>' +
      '<div class="dvb" id="dv-b"><p class="dvm">Opening…</p></div><div class="dvf" id="dv-f" hidden></div>';
    document.body.appendChild(box);
    document.documentElement.classList.add('docopen');
    A.el('dv-x').addEventListener('click', leave);
    A.el('dv-dl').addEventListener('click', function () { A.downloadDoc(key, name, A.el('dv-dl')); });
    A.el('dv-x').focus();
    /* A history step, so the phone's Back button closes the file. */
    history.pushState({ doc: 1 }, '');
    var mine = box;
    getLink(key, 3).then(function (d) {
      if (box === mine) show(d.url, d.ext, d.size, mine);
    }).catch(function (e) {
      if (box !== mine) return;
      if (e.code) { A.setUpCode(''); say('This needs the upload code. Close this, then enter the code on the Upload page.'); }
      else say('Could not open this file. Check your connection and try again.');
    });
  };

  /* Asks for the link, trying again if a weak connection leaves it hanging. */
  function getLink(key, tries) {
    var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, 8000);
    return A.upFetch('/link/' + encodeURIComponent(key), ac.signal).then(function (r) { return r.json(); })
      .then(function (d) { clearTimeout(t); return d; }, function (e) {
        clearTimeout(t);
        if (e.code || tries <= 1) throw e;
        return getLink(key, tries - 1);
      });
  }
  function say(t) { A.el('dv-b').innerHTML = '<p class="dvm">' + esc(t) + '</p>'; }
  function foot(t) { var f = A.el('dv-f'); f.textContent = t; f.hidden = !t; }
  function newTab(u) { var a = A.el('dv-new'); a.href = u; a.hidden = false; }

  function show(url, ext, size, mine) {
    var b = A.el('dv-b');
    if (/^(pptx?|docx?|xlsx?)$/.test(ext)) {
      var lim = /^xls/.test(ext) ? 5 : 10;
      if (size > lim * MB) return say('This file is ' + A.fileSize(size) + ', too big for the online viewer. Use Download to open it on your device.');
      var v = 'https://view.officeapps.live.com/op/';
      b.innerHTML = '<iframe title="' + esc(ext) + ' viewer" allowfullscreen src="' + v + 'embed.aspx?src=' +
        encodeURIComponent(url) + '"></iframe>';
      newTab(v + 'view.aspx?src=' + encodeURIComponent(url));
      foot('Shown with Microsoft’s online viewer. If it stays blank, use Download.');
    } else if (ext === 'pdf') {
      newTab(url);
      /* Phones and tablets cannot page through a PDF inside a page. */
      var touch = /iPad|iPhone|iPod|Android/i.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      if (navigator.pdfViewerEnabled && !touch) b.innerHTML = '<iframe title="PDF" src="' + esc(url) + '"></iframe>';
      else pdf(url, b, mine);
    } else if (/^(jpe?g|png|gif|webp|bmp|avif|hei[cf])$/.test(ext)) {
      newTab(url);
      var im = new Image();
      im.alt = ''; im.className = 'dvi';
      im.onload = function () { if (box === mine) { b.innerHTML = ''; b.appendChild(im); } };
      im.onerror = function () {
        if (box === mine) say('This browser cannot show this kind of photo (' + ext.toUpperCase() + '). Use Download to open it on your device.');
      };
      im.src = url;
    } else if (/^(mp3|m4a|aac|ogg|opus|wav)$/.test(ext)) {
      b.innerHTML = '<audio controls preload="metadata" src="' + esc(url) + '"></audio>';
    } else if (/^(mp4|mov|webm)$/.test(ext)) {
      b.innerHTML = '<video controls playsinline preload="metadata" src="' + esc(url) + '"></video>';
    } else if (/^(txt|csv|md)$/.test(ext)) {
      newTab(url);
      fetch(url).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
        if (box === mine) b.innerHTML = '<pre class="dvt">' + A.linkify(t) + '</pre>';
      }).catch(function () { if (box === mine) say('Could not open this file. Use Download instead.'); });
    } else say('This type of file cannot be shown here. Use Download to open it on your device.');
  }

  /* Draws pages only when they come near the screen, so a long scan does not
     use up a phone's memory. */
  function pdf(url, b, mine) {
    import(PDFJS + 'pdf.min.mjs').then(function (lib) {
      lib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs';
      var task = lib.getDocument({ url: url, isEvalSupported: false });
      task.onProgress = function (p) {
        var m = box === mine && b.querySelector('.dvm');
        if (m && p.total) m.textContent = 'Opening… ' + Math.min(100, Math.round(p.loaded / p.total * 100)) + '%';
      };
      return task.promise.then(function (doc) {
        if (box !== mine) return task.destroy();
        return doc.getPage(1).then(function (p1) {
          if (box !== mine) return task.destroy();
          var v1 = p1.getViewport({ scale: 1 }), list = document.createElement('div');
          list.className = 'dvp';
          for (var i = 1; i <= doc.numPages; i++) {
            var d = document.createElement('div');
            d.setAttribute('data-p', i); d.style.aspectRatio = v1.width + ' / ' + v1.height;
            list.appendChild(d);
          }
          b.innerHTML = ''; b.appendChild(list);
          foot(doc.numPages + (doc.numPages === 1 ? ' page' : ' pages'));
          var io = new IntersectionObserver(function (es) {
            es.forEach(function (e) {
              var el = e.target;
              if (!e.isIntersecting) { el.innerHTML = ''; el.on = false; return; }
              if (el.on) return;
              el.on = true;
              doc.getPage(+el.getAttribute('data-p')).then(function (pg) {
                if (!el.on) return;
                var base = pg.getViewport({ scale: 1 });
                el.style.aspectRatio = base.width + ' / ' + base.height;
                var dpr = Math.min(window.devicePixelRatio || 1, 2);
                var vp = pg.getViewport({ scale: el.clientWidth / base.width * dpr });
                var c = document.createElement('canvas');
                c.width = vp.width; c.height = vp.height;
                el.innerHTML = ''; el.appendChild(c);
                return pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
              }).catch(function () {});
            });
          }, { root: b, rootMargin: '900px 0px' });
          [].slice.call(list.children).forEach(function (x) { io.observe(x); });
          cleanup = function () { io.disconnect(); task.destroy(); };
        });
      });
    }).catch(function () {
      if (box === mine) say('Could not show this PDF here. Use “Open in new tab” or Download.');
    });
  }

  function close() {
    if (!box) return;
    if (cleanup) { cleanup(); cleanup = null; }
    box.remove(); box = null;
    document.documentElement.classList.remove('docopen');
    if (back && back.focus) back.focus();
  }
  /* Close button and Esc: close now, then remove our history step. The embedded
     viewers can add steps of their own, so going back alone is not enough. */
  var ours = false;
  function leave() {
    close();
    if (history.state && history.state.doc) { ours = true; history.back(); }
  }
  window.addEventListener('popstate', function () { if (ours) ours = false; else close(); });
  window.addEventListener('hashchange', close);
  /* Keys stay with the open file, not the quiz or search behind it. */
  document.addEventListener('keydown', function (e) {
    if (!box) return;
    if (e.key === 'Escape') { e.preventDefault(); leave(); }
    if (e.key === 'Tab') {
      var f = [].slice.call(box.querySelectorAll('a[href]:not([hidden]),button,iframe,audio,video'));
      var i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
    e.stopImmediatePropagation();
  }, true);
  /* Any element with data-open="<key>" opens that file. Without the upload
     code on this device, the Upload page asks for it first. */
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-open]');
    if (!t) return;
    e.preventDefault();
    if (!A.upCode()) { A.set(A.PK + 'upnext', { key: t.getAttribute('data-open'), name: t.getAttribute('data-name') }); A.go('#/upload'); return; }
    A.openDoc(t.getAttribute('data-open'), t.getAttribute('data-name') || 'File');
  });
})();
