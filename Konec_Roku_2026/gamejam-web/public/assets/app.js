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
    f.addEventListener('submit', function () {
      var b = f.querySelector('button[type=submit]');
      if (b) { b.setAttribute('aria-busy', 'true'); b.textContent = 'Nahrávám…'; }
    });
  });
})();
