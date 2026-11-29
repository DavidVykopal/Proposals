(function () {
  var CFG = window.DECK || {};
  var PARTS = (CFG.parts || []).slice();
  var NAMES = Object.assign({ david: 'David', martin: 'DJ', jirka: 'Jirka', kuba: 'Kuba', czode: 'Čoud', aldy: 'Aldy', mirek: 'Mirek', peko: 'Peko', team: 'Tým' }, CFG.names || {});
  var LOGO = CFG.logo || '/assets/noxgames-logo.png';
  var q = new URLSearchParams(location.search);
  var only = (q.get('jen') || '').split(',').filter(Boolean), skip = (q.get('bez') || '').split(',').filter(Boolean);
  var all = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var slides = all.filter(function (s) {
    var p = s.dataset.part || '';
    var keep = (!only.length || only.indexOf(p) >= 0 || (p === '' && !only.length)) && skip.indexOf(p) < 0;
    if (!keep) s.remove();
    return keep;
  });
  if (only.length || skip.length) PARTS = PARTS.filter(function (p) { return slides.some(function (s) { return s.dataset.part === p[0]; }); });
  slides.forEach(function (s, idx) {
    var part = s.dataset.part, reached = false;
    var rail = '<div class="rail"><img src="' + LOGO + '" alt="NOXGAMES">' + PARTS.map(function (p) {
      var cls = p[0] === part ? 'on' : '';
      if (part && !cls && PARTS.findIndex(function (q) { return q[0] === part; }) > PARTS.indexOf(p)) cls = 'past';
      return '<span class="' + cls + '">' + p[1] + '</span>';
    }).join('') + '</div>';
    var who = (s.dataset.who || '').split(' ').filter(Boolean).map(function (w) { return '<span class="who ' + w + '">' + (NAMES[w] || w) + '</span>'; }).join(' ');
    s.insertAdjacentHTML('afterbegin', rail);
    s.insertAdjacentHTML('beforeend', '<div class="foot"><span>' + who + '</span><span>' + (idx + 1) + ' / ' + slides.length + '</span></div>');
  });

  var stage = document.getElementById('stage'), bar = document.getElementById('bar'), notes = document.getElementById('notes');
  function fit() {
    var k = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = 'translate(-50%, -50%) scale(' + k + ')';
  }
  window.addEventListener('resize', fit); fit();

  var cur = 0;
  function steps(s) { return Array.prototype.slice.call(s.querySelectorAll('[data-step]')).sort(function (a, b) { return a.dataset.step - b.dataset.step; }); }
  function stepFwd() {
    var hidden = steps(slides[cur]).filter(function (e) { return !e.classList.contains('shown'); });
    if (!hidden.length) return false;
    var n = hidden[0].dataset.step;
    hidden.forEach(function (e) { if (e.dataset.step === n) e.classList.add('shown'); });
    return true;
  }
  function stepBack() {
    var shown = steps(slides[cur]).filter(function (e) { return e.classList.contains('shown'); });
    if (!shown.length) return false;
    var n = shown[shown.length - 1].dataset.step;
    shown.forEach(function (e) { if (e.dataset.step === n) e.classList.remove('shown'); });
    return true;
  }
  function show(n, revealAll) {
    cur = Math.max(0, Math.min(slides.length - 1, n));
    steps(slides[cur]).forEach(function (e) { e.classList.toggle('shown', !!revealAll); });
    slides.forEach(function (s, i) { s.classList.toggle('active', i === cur); });
    bar.style.width = ((cur + 1) / slides.length * 100) + '%';
    var aside = slides[cur].querySelector('aside.notes');
    notes.innerHTML = '<b>' + (cur + 1) + '.</b> ' + (aside ? aside.innerHTML : '');
    if (location.hash !== '#' + (cur + 1)) history.replaceState(null, '', '#' + (cur + 1));
  }
  document.addEventListener('keydown', function (e) {
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].indexOf(e.key) >= 0) { e.preventDefault(); if (!stepFwd()) show(cur + 1); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].indexOf(e.key) >= 0) { e.preventDefault(); if (!stepBack()) show(cur - 1, true); }
    else if (e.key === 'Home') show(0);
    else if (e.key === 'End') show(slides.length - 1);
    else if (e.key === 'n' || e.key === 'N') notes.classList.toggle('on');
    else if (e.key === 'f' || e.key === 'F') { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () {}); else document.exitFullscreen(); }
  });
  document.querySelector('.navbtn.prev').addEventListener('click', function () { if (!stepBack()) show(cur - 1, true); });
  document.querySelector('.navbtn.next').addEventListener('click', function () { if (!stepFwd()) show(cur + 1); });
  var tx = null;
  document.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (tx === null) return;
    var dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 40) { if (dx < 0) { if (!stepFwd()) show(cur + 1); } else if (!stepBack()) show(cur - 1, true); }
    tx = null;
  });
  show((parseInt(location.hash.slice(1), 10) || 1) - 1);
  window.addEventListener('hashchange', function () { var n = (parseInt(location.hash.slice(1), 10) || 1) - 1; if (n !== cur) show(n); });
})();
