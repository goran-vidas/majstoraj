// Stranice Sidra (sidro.html i sidro-*.html): snimke zaslona. Obrazac za
// licencu i cijena s poslužitelja uklonjeni 23. 12. 2026. (prodaja zatvorena).
(function () {
  // Snimke zaslona: kartice nad jednom velikom snimkom i uvećana snimka u dijalogu.
  // Bez JS-a snimke su jedna ispod druge, a klik otvara sliku u novoj kartici preglednika.
  var snimke = document.getElementById('snimke');
  if (!snimke) return;

  var traka = snimke.querySelector('[role="tablist"]');
  var kartice = traka ? Array.prototype.slice.call(traka.querySelectorAll('[role="tab"]')) : [];
  var ploce = kartice.map(function (k) { return document.getElementById(k.getAttribute('aria-controls')); });

  function odaberi(i, fokus) {
    kartice.forEach(function (k, j) {
      var odabrana = j === i;
      k.setAttribute('aria-selected', odabrana ? 'true' : 'false');
      k.tabIndex = odabrana ? 0 : -1;
      ploce[j].hidden = !odabrana;
    });
    if (fokus) kartice[i].focus();
  }

  if (kartice.length && ploce.every(Boolean)) {
    ploce.forEach(function (p, j) {
      p.setAttribute('role', 'tabpanel');
      p.setAttribute('aria-labelledby', kartice[j].id);
    });
    snimke.classList.add('kao-kartice');
    traka.hidden = false;
    odaberi(0, false);

    kartice.forEach(function (k, i) {
      k.addEventListener('click', function () { odaberi(i, false); });
      k.addEventListener('keydown', function (e) {
        var n = kartice.length, cilj = -1;
        if (e.key === 'ArrowRight') cilj = (i + 1) % n;
        else if (e.key === 'ArrowLeft') cilj = (i + n - 1) % n;
        else if (e.key === 'Home') cilj = 0;
        else if (e.key === 'End') cilj = n - 1;
        if (cilj < 0) return;
        e.preventDefault();
        odaberi(cilj, true);
      });
    });

    // Druge dvije snimke učitavaju se čim se učita prva, da prebacivanje kartice ne čeka mrežu.
    var prva = ploce[0].querySelector('img');
    var ucitajOstale = function () {
      ploce.slice(1).forEach(function (p) {
        var s = p.querySelector('img');
        if (s) s.loading = 'eager';
      });
    };
    if (prva && !prva.complete) prva.addEventListener('load', ucitajOstale);
    else ucitajOstale();
  }

  // Uvećana snimka. Esc, gumb ili klik izvan slike zatvaraju dijalog; fokus se vraća na snimku.
  var dijalog = document.getElementById('snimkaDijalog');
  if (!dijalog || typeof dijalog.showModal !== 'function') return;
  var slika = dijalog.querySelector('img');
  var opis = dijalog.querySelector('.snimka-dijalog-opis');
  var okidac = null;

  snimke.addEventListener('click', function (e) {
    var poveznica = e.target.closest ? e.target.closest('a.pozornica') : null;
    if (!poveznica || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    var izvor = poveznica.querySelector('img');
    var natpis = poveznica.parentNode.querySelector('figcaption');
    slika.src = poveznica.getAttribute('href');
    slika.alt = izvor ? izvor.alt : '';
    if (izvor) {
      slika.setAttribute('width', izvor.getAttribute('width'));
      slika.setAttribute('height', izvor.getAttribute('height'));
    }
    opis.innerHTML = natpis ? natpis.innerHTML : '';
    okidac = poveznica;
    document.documentElement.classList.add('snimka-otvorena');
    dijalog.showModal();
    dijalog.querySelector('.snimka-zatvori').focus();
  });

  dijalog.addEventListener('click', function (e) {
    if (e.target !== slika) dijalog.close();
  });
  dijalog.addEventListener('close', function () {
    document.documentElement.classList.remove('snimka-otvorena');
    if (okidac) okidac.focus();
  });
})();
