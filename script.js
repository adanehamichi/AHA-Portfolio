(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setTheme(t) {
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('theme', t); } catch (e) {}
    var b = document.getElementById('themeToggle');
    if (b) b.setAttribute('aria-label', t === 'dark' ? 'Passer en mode jour' : 'Passer en mode nuit');
  }

  var toggle = document.getElementById('themeToggle');
  if (toggle) {
    setTheme(root.getAttribute('data-theme') || 'light');
    toggle.addEventListener('click', function (e) {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      if (!document.startViewTransition || reduce) {
        root.classList.add('theme-anim');
        setTheme(next);
        setTimeout(function () { root.classList.remove('theme-anim'); }, 500);
        return;
      }
      var x = e.clientX || window.innerWidth - 40, y = e.clientY || 40;
      var r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      var vt = document.startViewTransition(function () { setTheme(next); });
      vt.ready.then(function () {
        root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 650, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' });
      });
    });
  }

  window.toggleMenu = function () { document.getElementById('navLinks').classList.toggle('open'); };

  if (reduce) return;

  var rippleSel = '.btn-primary, .btn-outline, .nav-links a, .rect-card, .attest-card, .tech-tag, .comp-pill, .veille-filter button, .rp-link, .theme-toggle, .strip-card, .comp-block, .varticle, .mission-card, .cert-card, .edu-card, .legend-item';
  document.addEventListener('pointerdown', function (e) {
    var el = e.target.closest(rippleSel);
    if (el) {
      var rect = el.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height) * 2.2;
      var s = document.createElement('span');
      s.className = 'ripple';
      s.style.width = s.style.height = size + 'px';
      s.style.left = (e.clientX - rect.left - size / 2) + 'px';
      s.style.top = (e.clientY - rect.top - size / 2) + 'px';
      el.appendChild(s);
      setTimeout(function () { s.remove(); }, 700);
    }
    var ring = document.createElement('span');
    ring.className = 'click-ring';
    ring.style.left = e.clientX + 'px';
    ring.style.top = e.clientY + 'px';
    document.body.appendChild(ring);
    setTimeout(function () { ring.remove(); }, 600);
    for (var i = 0; i < 6; i++) {
      var d = document.createElement('span');
      var a = (Math.PI * 2 * i) / 6 + Math.random() * 0.5;
      var dist = 18 + Math.random() * 14;
      d.className = 'click-dot';
      d.style.left = e.clientX + 'px';
      d.style.top = e.clientY + 'px';
      d.style.setProperty('--dx', Math.cos(a) * dist + 'px');
      d.style.setProperty('--dy', Math.sin(a) * dist + 'px');
      document.body.appendChild(d);
      (function (n) { setTimeout(function () { n.remove(); }, 650); })(d);
    }
  });

  document.querySelectorAll('#veilleFilter button').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.varticle:not(.hide)').forEach(function (a, i) {
        a.classList.remove('pop'); void a.offsetWidth;
        a.style.animationDelay = (i * 40) + 'ms';
        a.classList.add('pop');
      });
    });
  });
})();

(function () {
  var dlg = document.getElementById('synDialog');
  if (!dlg) return;
  dlg.querySelectorAll('.syn-x').forEach(function (x, i) { x.style.setProperty('--i', i); });
  function close() {
    dlg.classList.add('closing');
    setTimeout(function () { dlg.classList.remove('closing'); dlg.close(); document.body.classList.remove('syn-lock'); }, 230);
  }
  document.querySelectorAll('[data-syn-open]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.preventDefault();
      if (typeof dlg.showModal === 'function') { dlg.showModal(); document.body.classList.add('syn-lock'); }
      else window.location.href = 'tableau-synthese-e5.xlsx';
    });
  });
  dlg.querySelectorAll('[data-syn-close]').forEach(function (b) { b.addEventListener('click', close); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
})();

document.addEventListener('click', function (e) {
  var img = e.target.closest('.preuve-img');
  if (!img || img.closest('a')) return;
  var lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.innerHTML = '<div><img alt=""><p></p></div>';
  lb.querySelector('img').src = img.currentSrc || img.src;
  lb.querySelector('img').alt = img.alt;
  lb.querySelector('p').textContent = img.alt;
  function close() { lb.remove(); document.removeEventListener('keydown', esc); }
  function esc(k) { if (k.key === 'Escape') close(); }
  lb.addEventListener('click', close);
  document.addEventListener('keydown', esc);
  document.body.appendChild(lb);
});

(function () {
  var dlg = document.getElementById('certDialog');
  if (!dlg) return;
  var C = {
    pix: { t: 'PIX', o: 'Compétences numériques', s: 'Score obtenu : 492 pix', l: 'https://pix.fr', n: 2,
      c: ['Mon profil Pix et mon score', 'Détail de mes compétences par domaine'] },
    rgpd: { t: 'MOOC RGPD', o: 'CNIL · L’atelier RGPD', s: 'Les 5 modules du MOOC de la CNIL', l: 'https://atelier-rgpd.cnil.fr', n: 5,
      c: ['Module 1 — Le RGPD et ses notions clés', 'Module 2 — Les principes de la protection des données', 'Module 3 — Les responsabilités des acteurs', 'Module 4 — Le DPO et les outils de la conformité', 'Module 5 — Les collectivités territoriales'] },
    anssi: { t: 'MOOC ANSSI', o: 'SecNumacadémie · ANSSI', s: 'Sensibilisation à la sécurité numérique', l: 'https://secnumacademie.gouv.fr', n: 2,
      c: ['Progression dans les modules', 'Attestation de suivi'] },
    cisco: { t: 'Cisco Packet Tracer', o: 'Cisco Networking Academy', s: 'Formation Cisco Packet Tracer', l: 'https://www.netacad.com', n: 1,
      c: ['Badge / certificat Cisco'] }
  };
  function open(k) {
    var d = C[k]; if (!d) return;
    document.getElementById('certTitle').textContent = d.t;
    document.getElementById('certOrg').textContent = d.o;
    document.getElementById('certSub').textContent = d.s;
    var l = document.getElementById('certLink'); l.href = d.l; l.textContent = 'Ouvrir ' + d.l.replace('https://', '');
    var box = document.getElementById('certProofs'); box.innerHTML = '';
    for (var i = 1; i <= d.n; i++) {
      (function (i) {
        var f = document.createElement('figure'); f.className = 'rpd-fig';
        var src = 'img/certifs/' + k + '-' + i + '.png';
        var img = new Image(); img.className = 'preuve-img'; img.alt = d.c[i - 1]; img.src = src;
        img.onerror = function () { var ph = document.createElement('div'); ph.className = 'cert-ph'; ph.innerHTML = '<span>Capture à ajouter</span><code>' + src + '</code>'; f.replaceChild(ph, img); };
        var cap = document.createElement('figcaption'); cap.textContent = d.c[i - 1];
        f.appendChild(img); f.appendChild(cap); box.appendChild(f);
      })(i);
    }
    dlg.showModal(); document.body.classList.add('syn-lock');
  }
  function close() { dlg.classList.add('closing'); setTimeout(function () { dlg.classList.remove('closing'); dlg.close(); document.body.classList.remove('syn-lock'); }, 230); }
  document.querySelectorAll('[data-cert]').forEach(function (b) { b.addEventListener('click', function () { open(b.dataset.cert); }); });
  dlg.querySelector('[data-cert-close]').addEventListener('click', close);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
  if (location.hash && C[location.hash.slice(1)]) open(location.hash.slice(1));
})();
