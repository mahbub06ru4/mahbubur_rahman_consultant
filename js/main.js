/* ============================================================
   Md. Mahbubur Rahman — portfolio interactions
   Dependency-free. Degrades safely if any API is unavailable.
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. theme (persisted per viewer, storage may throw) ---------- */
  var root = document.documentElement;
  var KEY = 'mr-theme';

  function readTheme() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function writeTheme(v) {
    try { localStorage.setItem(KEY, v); } catch (e) { /* private mode */ }
  }

  var saved = readTheme();
  if (saved === 'light' || saved === 'dark') {
    root.setAttribute('data-theme', saved);
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
    root.setAttribute('data-theme', 'light');
  }

  var themeBtn = document.getElementById('themeBtn');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      writeTheme(next);
    });
  }

  /* ---------- 2. mobile menu ---------- */
  var burger = document.getElementById('burger');
  var navLinks = document.getElementById('navLinks');

  function closeMenu() {
    if (!navLinks) return;
    navLinks.classList.remove('open');
    if (burger) burger.setAttribute('aria-expanded', 'false');
  }

  if (burger && navLinks) {
    burger.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    navLinks.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ---------- 3. scroll-driven: progress bar, nav state, back-to-top,
                   timeline fill, active section ---------- */
  var nav      = document.getElementById('nav');
  var bar      = document.getElementById('progress');
  var toTop    = document.getElementById('toTop');
  var tlProg   = document.getElementById('tlProg');
  var tl       = tlProg ? tlProg.parentElement : null;
  var links    = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
  var sections = links
    .map(function (a) {
      var id = a.getAttribute('href');
      return id && id.charAt(0) === '#' ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  var ticking = false;

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var docH = document.documentElement.scrollHeight - window.innerHeight;

    if (bar) bar.style.width = (docH > 0 ? (y / docH) * 100 : 0) + '%';
    if (nav) nav.classList.toggle('stuck', y > 24);
    if (toTop) toTop.classList.toggle('show', y > 640);

    /* timeline progress line follows the viewport centre */
    if (tl && tlProg) {
      var r = tl.getBoundingClientRect();
      var mid = window.innerHeight * 0.55;
      var filled = Math.min(Math.max(mid - r.top, 0), r.height);
      tlProg.style.height = filled + 'px';
    }

    /* active nav link */
    var current = null;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= 130) current = sections[i];
    }
    for (var j = 0; j < links.length; j++) {
      links[j].classList.toggle(
        'active',
        !!current && links[j].getAttribute('href') === '#' + current.id
      );
    }

    if (revealSweep) revealSweep();
    if (counterSweep) counterSweep();

    ticking = false;
  }

  function requestScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }

  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll);
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- 4. reveal on scroll (staggered within a section) ---------- */
  var revealables = Array.prototype.slice.call(document.querySelectorAll('.rv'));
  var revealSweep = null;

  function show(el) {
    if (el.classList.contains('in')) return;
    var siblings = Array.prototype.slice.call(
      el.parentElement ? el.parentElement.children : []
    ).filter(function (n) { return n.classList && n.classList.contains('rv'); });
    var idx = Math.max(siblings.indexOf(el), 0);
    el.style.transitionDelay = Math.min(idx * 90, 450) + 'ms';
    el.classList.add('in');
    if (io) io.unobserve(el);
  }

  var io = null;

  if (!('IntersectionObserver' in window) || reduceMotion) {
    revealables.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) show(entry.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });

    revealables.forEach(function (el) { io.observe(el); });

    /* Safety sweep. A tall element can fail to satisfy an observer threshold,
       and a fast scroll can outrun the async callback. Content must never be
       left stuck at opacity 0, so anything already inside the viewport is
       revealed here regardless of what the observer reported. */
    revealSweep = function () {
      for (var i = revealables.length - 1; i >= 0; i--) {
        var el = revealables[i];
        if (el.classList.contains('in')) continue;
        if (el.getBoundingClientRect().top < window.innerHeight * 0.94) show(el);
      }
    };
  }

  /* ---------- 5. animated counters ---------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  var counterSweep = null;

  function runCounter(el) {
    if (el.getAttribute('data-done')) return;   /* never run twice */
    el.setAttribute('data-done', '1');
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduceMotion) { el.textContent = target + suffix; return; }

    var dur = 1500;
    var start = null;

    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);           // easeOutCubic
      el.textContent = Math.round(target * eased) + (p === 1 ? suffix : '');
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);

    /* Backstop: if rAF is throttled or the tab is backgrounded mid-count,
       the element must still end on its real value, never the placeholder. */
    window.setTimeout(function () {
      el.textContent = target + suffix;
    }, dur + 400);
  }

  if (!('IntersectionObserver' in window)) {
    counters.forEach(runCounter);
  } else {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        co.unobserve(entry.target);
      });
    }, { threshold: 0 });
    counters.forEach(function (el) { co.observe(el); });

    /* Same safety sweep as the reveals: a fast scroll can outrun the
       observer callback, and a stat frozen at 0 misreports the CV. */
    counterSweep = function () {
      for (var i = 0; i < counters.length; i++) {
        var el = counters[i];
        if (el.getAttribute('data-done')) continue;
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) runCounter(el);
      }
    };
  }

  /* ---------- 6. footer year ---------- */
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = String(new Date().getFullYear());
})();
