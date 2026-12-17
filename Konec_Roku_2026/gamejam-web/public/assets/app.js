(function () {
  var menu = document.querySelector('.menu');
  var nav = document.getElementById('nav');
  if (menu && nav) {
    var setOpen = function (open) {
      nav.classList.toggle('open', open);
      menu.classList.toggle('open', open);
      menu.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    menu.addEventListener('click', function (e) { e.stopPropagation(); setOpen(!nav.classList.contains('open')); });
    document.addEventListener('click', function (e) { if (nav.classList.contains('open') && !nav.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); menu.focus(); }
    });
  }

  var count = document.querySelector('.count[data-target]');
  if (count) {
    var target = Date.parse(count.getAttribute('data-target'));
    var out = count.querySelector('b');
    var tick = function () {
      var m = Math.max(0, Math.floor((target - Date.now()) / 60000));
      var d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
      out.textContent = (d ? d + ' d ' : '') + h + ' h ' + mm + ' min';
      if (m <= 0) location.reload();
    };
    setInterval(tick, 30000);
  }

  document.querySelectorAll('[data-copy]').forEach(function (el) {
    el.addEventListener('click', function () {
      var text = el.getAttribute('data-copy');
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(text).then(function () {
        var old = el.textContent;
        el.classList.add('done');
        if (el.tagName === 'BUTTON') el.textContent = 'Zkopírováno';
        setTimeout(function () { el.classList.remove('done'); if (el.tagName === 'BUTTON') el.textContent = old; }, 1600);
      });
    });
  });

  document.querySelectorAll('form[data-confirm]').forEach(function (f) {
    f.addEventListener('submit', function (e) { if (!window.confirm(f.getAttribute('data-confirm'))) e.preventDefault(); });
  });

  var fmtMB = function (b) { return (b / 1048576).toFixed(b < 10485760 ? 1 : 0).replace('.', ',') + ' MB'; };
  var backTo = function (f, kind, msg) {
    var u = new URL(location.href);
    u.searchParams.delete('ok'); u.searchParams.delete('err');
    u.searchParams.set(kind, msg);
    location.href = u.pathname + u.search;
  };

  // Files go up in fixed-size parts (R2 multipart), so 1 GB fits under the per-request limit.
  var chunked = function (f, file, bar, status, b) {
    var kind = f.dataset.kind, project = f.dataset.project;
    var fail = function (msg) {
      status.textContent = msg;
      bar.hidden = true;
      if (b) { b.disabled = false; b.removeAttribute('aria-busy'); b.textContent = 'Zkusit znovu'; }
    };
    var body = new FormData();
    body.append('kind', kind); body.append('name', file.name); body.append('size', String(file.size));
    status.textContent = 'Připravuji nahrání…';
    fetch('/projekt/nahrat?project=' + encodeURIComponent(project), { method: 'POST', body: body, credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (start) {
        if (start.error) return fail(start.error);
        var size = start.part_size, total = start.parts, next = 1, done = 0, sent = {}, failed = false, active = 0;
        var show = function () {
          var bytes = 0; Object.keys(sent).forEach(function (k) { bytes += sent[k]; });
          var pct = Math.min(100, Math.round(bytes / file.size * 100));
          bar.value = pct;
          status.textContent = 'Nahráno ' + pct + ' % (' + fmtMB(bytes) + ' z ' + fmtMB(file.size) + ')';
        };
        var put = function (n, tries) {
          active++;
          var blob = file.slice((n - 1) * size, Math.min(file.size, n * size));
          var xhr = new XMLHttpRequest();
          xhr.open('PUT', start.path + '/part/' + n);
          xhr.upload.onprogress = function (ev) { sent[n] = ev.loaded; show(); };
          var retry = function (msg) {
            active--;
            if (tries < 3) { setTimeout(function () { put(n, tries + 1); }, 1500 * (tries + 1)); return; }
            failed = true; fail(msg || 'Nahrání se nepovedlo (spojení). Zkus to znovu.');
          };
          xhr.onload = function () {
            if (xhr.status !== 200) {
              var err = ''; try { err = JSON.parse(xhr.responseText).error; } catch (x) {}
              return xhr.status >= 500 ? retry(err) : (active--, failed = true, fail(err || 'Nahrání se nepovedlo.'));
            }
            active--; done++; sent[n] = blob.size; show();
            if (done === total) return finish();
            pump();
          };
          xhr.onerror = function () { sent[n] = 0; retry(); };
          xhr.send(blob);
        };
        var pump = function () { while (!failed && active < 3 && next <= total) put(next++, 0); };
        var finish = function () {
          status.textContent = kind === 'build' ? 'Nahráno, rozbaluji a ukládám build… (u velkého buildu to může trvat minutu)' : 'Nahráno, ukládám…';
          fetch(start.path + '/complete', { method: 'POST' })
            .then(function (r) { return r.json(); })
            .then(function (r) { if (r.error) return fail(r.error); backTo(f, 'ok', r.message || 'Nahráno.'); }, function () { fail('Dokončení se nepovedlo (spojení). Zkus to znovu.'); });
        };
        bar.hidden = false; show(); pump();
      }, function () { fail('Nahrání se nepovedlo (spojení). Zkus to znovu.'); });
  };

  document.querySelectorAll('form.upload').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      var b = f.querySelector('button[type=submit]');
      var bar = f.querySelector('.up-progress');
      var status = f.querySelector('.up-status');
      var input = f.querySelector('input[type=file]');
      var file = input && input.files && input.files[0];
      if (b) { b.setAttribute('aria-busy', 'true'); b.disabled = true; b.textContent = 'Nahrávám…'; }
      if (!window.XMLHttpRequest || !window.FormData || !bar) return;
      e.preventDefault();
      var text = document.querySelector('form[action^="/projekt/upravit"]');
      var pre = text && text.dataset.dirty === '1' ? fetch(text.action, { method: 'POST', body: new FormData(text), credentials: 'same-origin' }).then(function () { text.dataset.dirty = '0'; }) : Promise.resolve();
      if (text && text.dataset.dirty === '1') status.textContent = 'Nejdřív ukládám rozepsané odevzdání…';
      pre.then(function () { send(); }, function () { send(); });
      function send() {
      if (f.dataset.kind && file && window.fetch && file.slice) return chunked(f, file, bar, status, b);
      var xhr = new XMLHttpRequest();
      xhr.open('POST', f.action);
      bar.hidden = false;
      xhr.upload.onprogress = function (ev) {
        if (!ev.lengthComputable) return;
        var pct = Math.round(ev.loaded / ev.total * 100);
        bar.value = pct;
        status.textContent = pct < 100 ? 'Nahráno ' + pct + ' %' : 'Ukládám…';
      };
      xhr.onload = function () { location.href = xhr.responseURL || '/projekt'; };
      xhr.onerror = function () {
        status.textContent = 'Nahrání se nepovedlo (spojení). Zkus to znovu.';
        if (b) { b.disabled = false; b.removeAttribute('aria-busy'); b.textContent = 'Zkusit znovu'; }
      };
      xhr.send(new FormData(f));
      }
    });
  });

  var textForm = document.querySelector('form[action^="/projekt/upravit"]');
  if (textForm) {
    textForm.addEventListener('input', function () { textForm.dataset.dirty = '1'; });
    textForm.addEventListener('submit', function () { textForm.dataset.dirty = '0'; });
    window.addEventListener('beforeunload', function (e) { if (textForm.dataset.dirty === '1') { e.preventDefault(); e.returnValue = ''; } });
  }

  document.querySelectorAll('input[type=file]').forEach(function (inp) {
    var wrap = document.createElement('span');
    wrap.className = 'file';
    var btn = document.createElement('span');
    btn.className = 'file-btn';
    btn.textContent = 'Vybrat soubor';
    var name = document.createElement('span');
    name.className = 'file-name';
    name.textContent = 'nic nevybráno';
    inp.parentNode.insertBefore(wrap, inp);
    wrap.appendChild(inp); wrap.appendChild(btn); wrap.appendChild(name);
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0];
      name.textContent = f ? f.name + ' (' + (f.size / 1048576).toFixed(1).replace('.', ',') + ' MB)' : 'nic nevybráno';
    });
  });

  document.querySelectorAll('pre').forEach(function (pre) {
    if (pre.closest('.token-box') || !navigator.clipboard) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'pre-copy'; b.textContent = 'Kopírovat';
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(pre.innerText.replace(/\nKopírovat$/, '')).then(function () { b.textContent = 'Zkopírováno'; setTimeout(function () { b.textContent = 'Kopírovat'; }, 1600); });
    });
    pre.appendChild(b);
  });

  var toc = document.querySelector('.toc');
  if (toc && 'IntersectionObserver' in window) {
    var links = {};
    toc.querySelectorAll('a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && links[en.target.id]) {
          toc.querySelectorAll('a').forEach(function (a) { a.removeAttribute('aria-current'); });
          links[en.target.id].setAttribute('aria-current', 'location');
        }
      });
    }, { rootMargin: '-80px 0px -70% 0px' });
    Object.keys(links).forEach(function (id) { var h = document.getElementById(id); if (h) io.observe(h); });
  }

  var player = document.querySelector('.player[data-src]');
  if (player && window.matchMedia('(max-width: 640px)').matches) {
    var frame = player.querySelector('iframe');
    if (frame) frame.remove();
    var start = document.createElement('button');
    start.type = 'button'; start.className = 'player-start'; start.textContent = 'Spustit hru';
    start.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = player.dataset.src; f.title = player.dataset.title || 'Hra'; f.allow = 'fullscreen; autoplay; gamepad';
      start.remove(); player.appendChild(f);
    });
    player.appendChild(start);
  }

  document.querySelectorAll('[data-fullscreen]').forEach(function (btn) {
    var el = document.getElementById(btn.getAttribute('data-fullscreen'));
    if (!el || !el.requestFullscreen) { btn.hidden = true; return; }
    btn.addEventListener('click', function () { el.requestFullscreen().catch(function () {}); });
  });

  var phases = document.querySelector('form[data-confirm-phase]');
  if (phases) phases.addEventListener('submit', function (e) {
    var label = e.submitter ? e.submitter.querySelector('b').textContent : '';
    if (!window.confirm('Přepnout jam do fáze: ' + label + '? Změna se projeví všem hned.')) e.preventDefault();
  });

  var vote = document.querySelector('form.vote');
  if (vote) {
    var pts = (vote.getAttribute('data-points') || '').split(',');
    var sum = vote.querySelector('.vote-sum');
    var update = function () {
      var parts = [];
      pts.forEach(function (pt) {
        var c = vote.querySelector('input[name=p' + pt + ']:checked');
        if (c) parts.push(pt + ' ' + (pt === '1' ? 'bod' : 'body') + ': ' + c.closest('li').querySelector('b').textContent);
      });
      var left = pts.length - parts.length;
      sum.textContent = parts.length ? parts.join(' · ') + (left ? ' · ještě ' + pts.filter(function (pt) { return !vote.querySelector('input[name=p' + pt + ']:checked'); }).join(' a ') + ' ' + (left === 1 && pts[pts.length - 1] === '1' && !vote.querySelector('input[name=p1]:checked') ? 'bod' : 'body') : '') : 'Klikni u hry na počet bodů.';
      vote.querySelectorAll('.ballot li').forEach(function (li) { li.classList.toggle('picked', !!li.querySelector('input:checked')); });
    };
    var KEY = 'gj-ballot';
    var save = function () {
      var st = {};
      pts.forEach(function (pt) { var c = vote.querySelector('input[name=p' + pt + ']:checked'); if (c) st[pt] = c.value; });
      try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (err) {}
    };
    if (!vote.querySelector('input:checked')) {
      try {
        var st = JSON.parse(sessionStorage.getItem(KEY) || '{}');
        Object.keys(st).forEach(function (pt) { var r = vote.querySelector('input[name=p' + pt + '][value="' + st[pt] + '"]'); if (r) r.checked = true; });
      } catch (err) {}
    }
    vote.addEventListener('change', function (e) {
      var t = e.target;
      if (t.type !== 'radio' || !t.checked) return;
      t.closest('li').querySelectorAll('input[type=radio]').forEach(function (o) { if (o !== t) o.checked = false; });
      update(); save();
    });
    vote.addEventListener('submit', function () { try { sessionStorage.removeItem(KEY); } catch (err) {} });
    update();
  }
  var rate = document.querySelector('form.rate-form');
  if (rate) {
    var rsum = rate.querySelector('.rate-sum');
    var rows = rate.querySelectorAll('.rate-row');
    var recalc = function () {
      var total = 0, n = 0;
      rows.forEach(function (row) { var c = row.querySelector('input:checked'); if (c) { total += Number(c.value); n++; } row.classList.toggle('picked', !!c); });
      rsum.textContent = n === rows.length ? 'Skóre ' + total + ' ze 100' : 'Ohodnoceno ' + n + ' z ' + rows.length + ' kategorií' + (n ? ', zatím ' + total + ' bodů' : '');
    };
    rate.addEventListener('change', recalc);
    recalc();
  }
})();
