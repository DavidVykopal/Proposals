(function () {
  var menu = document.querySelector('.menu');
  var nav = document.getElementById('nav');
  if (menu && nav) {
    menu.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.focus(); }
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

  document.querySelectorAll('form.upload').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      var b = f.querySelector('button[type=submit]');
      var bar = f.querySelector('.up-progress');
      var status = f.querySelector('.up-status');
      if (b) { b.setAttribute('aria-busy', 'true'); b.disabled = true; b.textContent = 'Nahrávám…'; }
      if (!window.XMLHttpRequest || !window.FormData || !bar) return;
      e.preventDefault();
      var xhr = new XMLHttpRequest();
      xhr.open('POST', f.action);
      bar.hidden = false;
      xhr.upload.onprogress = function (ev) {
        if (!ev.lengthComputable) return;
        var pct = Math.round(ev.loaded / ev.total * 100);
        bar.value = pct;
        status.textContent = pct < 100 ? 'Nahráno ' + pct + ' %' : 'Rozbaluji a ukládám build…';
      };
      xhr.onload = function () { location.href = xhr.responseURL || '/projekt'; };
      xhr.onerror = function () {
        status.textContent = 'Nahrání se nepovedlo (spojení). Zkus to znovu.';
        if (b) { b.disabled = false; b.removeAttribute('aria-busy'); b.textContent = 'Zkusit znovu'; }
      };
      xhr.send(new FormData(f));
    });
  });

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
    vote.addEventListener('change', function (e) {
      var t = e.target;
      if (t.type !== 'radio' || !t.checked) return;
      t.closest('li').querySelectorAll('input[type=radio]').forEach(function (o) { if (o !== t) o.checked = false; });
      update();
    });
    update();
  }
})();
