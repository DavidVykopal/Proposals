(function () {
  var CFG = window.DECK || {};
  var PARTS = CFG.parts || [];
  var NAMES = Object.assign({ david: 'David', martin: 'DJ', jirka: 'Jirka', kuba: 'Kuba', czode: 'Čoud', aldy: 'Aldy', mirek: 'Mirek', peko: 'Peko', team: 'Tým' }, CFG.names || {});
  var LOGO = CFG.logo || '/assets/noxgames-logo.png';
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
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
  function show(n) {
    cur = Math.max(0, Math.min(slides.length - 1, n));
    slides.forEach(function (s, i) { s.classList.toggle('active', i === cur); });
    bar.style.width = ((cur + 1) / slides.length * 100) + '%';
    var aside = slides[cur].querySelector('aside.notes');
    notes.innerHTML = '<b>' + (cur + 1) + '.</b> ' + (aside ? aside.innerHTML : '');
    if (location.hash !== '#' + (cur + 1)) history.replaceState(null, '', '#' + (cur + 1));
  }
  document.addEventListener('keydown', function (e) {
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].indexOf(e.key) >= 0) { e.preventDefault(); show(cur + 1); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].indexOf(e.key) >= 0) { e.preventDefault(); show(cur - 1); }
    else if (e.key === 'Home') show(0);
    else if (e.key === 'End') show(slides.length - 1);
    else if (e.key === 'n' || e.key === 'N') notes.classList.toggle('on');
    else if (e.key === 'f' || e.key === 'F') { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () {}); else document.exitFullscreen(); }
  });
  document.querySelector('.navbtn.prev').addEventListener('click', function () { show(cur - 1); });
  document.querySelector('.navbtn.next').addEventListener('click', function () { show(cur + 1); });
  var tx = null;
  document.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (tx === null) return;
    var dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
    tx = null;
  });
  show((parseInt(location.hash.slice(1), 10) || 1) - 1);
})();
