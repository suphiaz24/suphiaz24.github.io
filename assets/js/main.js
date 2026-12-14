// Suphia Zhang — site scripts. No dependencies.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var css = document.querySelector('link[rel="stylesheet"][href*="main.css"]');
  var ROOT = css ? new URL('../../', css.href) : new URL('./', location.href); // site root, also under /<repo>/
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

  /* ---------- Hero: the multiple-exposure trail fans out, then drifts as you scroll ---------- */
  (function () {
    var hero = document.querySelector('.hero');
    if (!hero) return;
    requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.remove('pre'); }); });
    if (reduce) return;
    var imgs = hero.querySelectorAll('.trail img'), ticking = false;
    addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var y = Math.min(scrollY / innerHeight, 1);
        imgs.forEach(function (im, k) { im.style.translate = (-y * (imgs.length - k) * 16) + 'px 0'; });
      });
    }, { passive: true });
  })();

  /* ---------- Scroll reveal ---------- */
  (function () {
    var els = document.querySelectorAll('.reveal, .sec');
    document.querySelectorAll('.rows').forEach(function (list) { Array.prototype.forEach.call(list.children, function (li, i) { li.style.setProperty('--i', i); }); });
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(function (el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    els.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- Home: underline the top-bar item for the section in view ---------- */
  (function () {
    var links = document.querySelectorAll('.nav a[data-sec]');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var k = e.target.getAttribute('data-nav');
        links.forEach(function (a) { if (a.dataset.sec === k) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('[data-nav]').forEach(function (s) { io.observe(s); });
  })();

  /* ---------- Home: spec-table rows expand in place ----------
     Each row is a plain link to its page (works without JS). With JS it becomes a toggle that
     pulls the summary and first figures from that page, so the content lives in one place. */
  var cache = {};
  function load(src) {
    if (!cache[src]) cache[src] = fetch(new URL(src, ROOT)).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (t) {
      var doc = new DOMParser().parseFromString(t, 'text/html'), base = new URL(src, ROOT);
      doc.querySelectorAll('[src],[poster],[href]').forEach(function (el) {
        ['src', 'poster', 'href'].forEach(function (a) {
          var v = el.getAttribute(a);
          if (v && !/^(#|mailto:|https?:|data:)/.test(v)) el.setAttribute(a, new URL(v, base).href);
          else if (v && v.charAt(0) === '#' && a === 'href') el.setAttribute(a, base.href + v);
        });
      });
      return doc;
    });
    return cache[src];
  }
  function summary(doc) {
    var art = doc.querySelector('main article') || doc.querySelector('main');
    var sub = art.querySelector('.sub'), tl = art.querySelector('.tldr'), paras = [];
    if (tl) { var c = tl.cloneNode(true), b = c.querySelector('b'); if (b) b.remove(); paras.push(c.innerHTML.trim()); }
    art.querySelectorAll('p').forEach(function (p) {
      if (paras.length >= (tl ? 2 : 3) || p === tl) return;
      if (p.closest('header, figure, table, .fab, .sub, .tldr, nav, aside, .related, .lab, .lc')) return;
      if (p.textContent.trim().length > 60) paras.push(p.innerHTML.trim());
    });
    var media = [];
    art.querySelectorAll('figure img, figure video').forEach(function (m) {
      if (media.length >= 3 || m.closest('.lab')) return;
      var s = m.tagName === 'VIDEO' ? m.getAttribute('poster') : m.getAttribute('src');
      var cap = m.closest('figure').querySelector('figcaption');
      if (cap) { cap = cap.cloneNode(true); cap.querySelectorAll('b').forEach(function (b) { b.append(' '); }); }
      if (s) media.push([s, cap ? cap.textContent.replace(/\s+/g, ' ').trim() : '', m.getAttribute('alt') || '']);
    });
    var list = '';
    if (!tl) art.querySelectorAll('ul').forEach(function (u) { if (!list && !u.closest('nav, aside, header, .related, .toc, .fab')) list = u.outerHTML; });
    return { sub: sub ? sub.textContent.replace(/\s+/g, ' ').trim() : '', paras: paras, media: media, list: list };
  }
  function panel(row, d) {
    var stats = row.querySelector('template.stats');
    return '<div class="panel">' + (d.sub ? '<p class="p-sub">' + esc(d.sub) + '</p>' : '') + (stats ? stats.innerHTML : '') +
      '<div class="p-body">' + d.paras.map(function (p) { return '<p>' + p + '</p>'; }).join('') + d.list + '</div>' +
      (d.media.length ? '<div class="p-gal">' + d.media.map(function (m) { return '<figure><img src="' + esc(m[0]) + '" alt="' + esc(m[2]) + '" loading="lazy"><figcaption>' + esc(m[1]) + '</figcaption></figure>'; }).join('') + '</div>' : '') +
      '<div class="p-actions"><a class="go" href="' + esc(row.dataset.href) + '">Read the full write-up →</a><button type="button" class="close">Close</button></div></div>';
  }
  document.querySelectorAll('.row-item > a.row-btn').forEach(function (a) {
    var li = a.parentNode, btn = document.createElement('button'), slot = li.querySelector('.drawer-in');
    if (!slot) return;
    btn.type = 'button'; btn.className = a.className; btn.innerHTML = a.innerHTML; btn.setAttribute('aria-expanded', 'false');
    li.dataset.href = a.getAttribute('href');
    a.replaceWith(btn);
    btn.querySelectorAll('.plus').forEach(function (p) { p.setAttribute('aria-hidden', 'true'); });
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      li.parentNode.querySelectorAll('.row-item.open').forEach(function (o) { if (o !== li) { o.classList.remove('open'); o.querySelector('.row-btn').setAttribute('aria-expanded', 'false'); } });
      li.classList.toggle('open', !open); btn.setAttribute('aria-expanded', String(!open));
      if (open || slot.dataset.loaded) return;
      if (li.dataset.img) { slot.innerHTML = '<figure class="draw-open"><img src="' + esc(li.dataset.img) + '" alt="' + esc(li.dataset.alt || '') + '"></figure>'; slot.dataset.loaded = 1; return; }
      slot.innerHTML = '<div class="panel"><span class="kick">Loading…</span></div>';
      load(li.dataset.href).then(function (doc) {
        slot.innerHTML = panel(li, summary(doc)); slot.dataset.loaded = 1;
        slot.querySelector('.close').addEventListener('click', function () { btn.click(); btn.focus(); });
      }).catch(function () {
        slot.innerHTML = '<div class="panel"><p class="p-sub">Couldn’t load the preview.</p><div class="p-actions"><a class="go" href="' + esc(li.dataset.href) + '">Open the page →</a></div></div>';
      });
    });
  });

  /* ---------- Top-bar dropdowns: hover or tab to a section to see its pages ---------- */
  (function () {
    var nav = document.querySelector('.masthead .nav');
    if (!nav) return;
    var here = location.href.split('#')[0];
    var menus = {
      projects: [['Tactile Foot Sensor', 'pages/projects/tactile-foot-sensor.html'], ['Nibble Newton', 'pages/side-projects/nibble-newton.html'], ['Flapping-Wing Vehicle', 'pages/projects/flapping-wing-vehicle.html'],
        ['Coursework'], ['Pedestrian Truss Bridge', 'pages/coursework/truss-bridge.html'], ['A/C Refrigerant Conversion', 'pages/coursework/r1234yf-ac-conversion.html'],
        ['Writing'], ['Flapping-wing drive: first motion study', 'pages/writing/flapping-wing-first-motion-study.html'], ['Foot sensor: simulation first, then hardware', 'pages/writing/foot-sensor-sim-to-hardware.html']],
      experience: [['Team Bootleg', 'pages/experience/team-bootleg.html'], ['Cornell Physical Intelligence', 'pages/experience/cornell-physical-intelligence.html'], ['Bio-Inspired Fluid Lab', 'pages/experience/bio-inspired-fluid-lab.html'], ['ASME, Cornell', 'pages/experience/asme-cornell.html'], ['Double Dragon Restaurant', 'pages/experience/double-dragon.html']]
    };
    nav.querySelectorAll('a[data-menu]').forEach(function (a) {
      var list = menus[a.dataset.menu]; if (!list) return;
      var wrap = document.createElement('div'); wrap.className = 'nav-item';
      a.parentNode.insertBefore(wrap, a); wrap.appendChild(a);
      var ul = document.createElement('ul'); ul.className = 'nav-menu';
      list.forEach(function (it) {
        var li = document.createElement('li');
        if (it.length === 1) { li.className = 'nav-menu-head'; li.textContent = it[0]; }
        else { var l = document.createElement('a'); l.href = new URL(it[1], ROOT).href; l.textContent = it[0]; if (l.href === here) l.setAttribute('aria-current', 'page'); li.appendChild(l); }
        ul.appendChild(li);
      });
      wrap.appendChild(ul);
    });
  })();

  /* ---------- Photo callouts ---------- */
  (function () {
    var pins = document.querySelectorAll('.pin');
    if (!pins.length) return;
    function closeAll(except) {
      pins.forEach(function (p) { if (p === except) return; p.setAttribute('aria-expanded', 'false'); document.getElementById(p.getAttribute('aria-controls')).hidden = true; });
    }
    pins.forEach(function (p) {
      var note = document.getElementById(p.getAttribute('aria-controls'));
      var x = parseFloat(p.style.left), y = parseFloat(p.style.top);
      note.style.top = 'calc(' + y + '% + 18px)';
      if (x > 55) note.style.right = 'calc(' + (100 - x) + '% - 14px)'; else note.style.left = 'calc(' + x + '% - 14px)';
      p.addEventListener('click', function (e) { e.stopPropagation(); var open = p.getAttribute('aria-expanded') === 'true'; closeAll(p); p.setAttribute('aria-expanded', String(!open)); note.hidden = open; });
    });
    document.addEventListener('click', function () { closeAll(null); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(null); });
  })();

  /* ---------- Project sidebar: section dropdowns + current-section highlight ---------- */
  (function () {
    var toc = document.querySelector('.toc');
    if (!toc) return;
    toc.querySelectorAll('.toc-tog').forEach(function (b) {
      b.addEventListener('click', function () { var open = b.getAttribute('aria-expanded') === 'true'; b.setAttribute('aria-expanded', String(!open)); document.getElementById(b.getAttribute('aria-controls')).hidden = open; });
    });
    var links = Array.prototype.filter.call(toc.querySelectorAll('ul a'), function (a) { return a.getAttribute('href').charAt(0) === '#'; });
    var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    if (!targets.length || targets.some(function (t) { return !t; })) return;
    var ticking = false;
    function mark() {
      ticking = false;
      var line = 140, idx = 0, best = -Infinity;
      targets.forEach(function (t, i) { var top = t.getBoundingClientRect().top; if (top <= line && top > best + 1) { best = top; idx = i; } });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) idx = targets.length - 1;
      links.forEach(function (a, i) { a.classList.toggle('here', i === idx); });
    }
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(mark); } }, { passive: true });
    mark();
  })();

  /* ---------- Copy email ---------- */
  document.querySelectorAll('.copy-email').forEach(function (b) {
    var label = b.querySelector('span') || b, timer;
    b.addEventListener('click', function () {
      var text = b.getAttribute('data-copy');
      function done(ok) {
        label.textContent = ok ? 'copied ✓' : 'press Ctrl+C';
        clearTimeout(timer); timer = setTimeout(function () { label.textContent = 'copy'; }, 2000);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      else done(false);
    });
  });

  /* ---------- Resume menu: close on outside click or Escape ---------- */
  document.addEventListener('click', function (e) { document.querySelectorAll('.resume-menu[open], .skill-menu[open]').forEach(function (d) { if (!d.contains(e.target)) d.removeAttribute('open'); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') document.querySelectorAll('.resume-menu[open], .skill-menu[open]').forEach(function (d) { d.removeAttribute('open'); }); });
})();
