/* ==========================================================================
   LAACTIVA — interaction layer
   ========================================================================== */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ----------------------------------------------------------------------
     1. Language — Arabic default, English on toggle
     ---------------------------------------------------------------------- */
  var lang = localStorage.getItem('laactiva-lang') || 'ar';

  function applyLang(l) {
    lang = l;
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('laactiva-lang', l);

    $$('[data-ar]').forEach(function (el) {
      var v = el.getAttribute('data-' + l);
      if (v !== null) el.textContent = v;
    });
    $$('.lang__opt').forEach(function (o) {
      o.classList.toggle('is-on', o.getAttribute('data-lang') === l);
    });
    document.title = l === 'ar'
      ? 'LAACTIVA — من النفايات إلى القيمة'
      : 'LAACTIVA — From Waste to the Worth';
  }

  var langBtn = $('#langBtn');
  if (langBtn) {
    langBtn.addEventListener('click', function () {
      applyLang(lang === 'ar' ? 'en' : 'ar');
      // numbers already counted up keep their value; re-run those in view
      $$('.num').forEach(function (n) { if (n.dataset.done) n.textContent = n.dataset.final; });
    });
  }
  applyLang(lang);

  /* ----------------------------------------------------------------------
     2. Stroke-dash lengths for every drawn path
     ---------------------------------------------------------------------- */
  function measure() {
    $$('.bond, .ltr, #mktLine, #finLine').forEach(function (p) {
      try {
        // only the custom property — an inline stroke-dashoffset would beat
        // the .is-in rule that plays the draw-on animation
        p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 2);
      } catch (e) { /* path not rendered yet */ }
    });
  }
  measure();

  /* ----------------------------------------------------------------------
     3. Hero title split
     ---------------------------------------------------------------------- */
  var split = $('.hero__tag .split');
  if (split) {
    var chars = split.textContent.split('');
    split.innerHTML = chars.map(function (c, i) {
      return '<span style="--i:' + i + '">' + (c === ' ' ? '&nbsp;' : c) + '</span>';
    }).join('');
  }

  /* ----------------------------------------------------------------------
     4. Preloader
     ---------------------------------------------------------------------- */
  var pre = $('#preloader'), bar = $('#loadBar'), pct = $('#loadPct');
  var p = 0;
  var tick = setInterval(function () {
    p += Math.random() * 16 + 6;
    if (p >= 100) { p = 100; clearInterval(tick); }
    if (bar) bar.style.width = p + '%';
    if (pct) pct.textContent = Math.round(p);
  }, 130);

  function launch() {
    if (pre) pre.classList.add('is-done');
    document.body.classList.add('is-ready');
    measure();
    setTimeout(function () { if (pre) pre.style.display = 'none'; }, 800);
  }
  window.addEventListener('load', function () {
    setTimeout(launch, reduce ? 200 : 1500);
  });
  // safety net if load never fires
  setTimeout(function () { if (!document.body.classList.contains('is-ready')) launch(); }, 5000);

  /* ----------------------------------------------------------------------
     5. Reveal on scroll
     ---------------------------------------------------------------------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      if (e.target.classList.contains('num')) countUp(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' });

  $$('.reveal, .step, .num').forEach(function (el) { io.observe(el); });

  /* ----------------------------------------------------------------------
     6. Counters
     ---------------------------------------------------------------------- */
  function countUp(el) {
    if (el.dataset.done) return;
    var target = parseFloat(el.getAttribute('data-count'));
    var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
    var dur = 1700, t0 = null;

    function fmt(v) {
      return dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US');
    }
    function step(ts) {
      if (!t0) t0 = ts;
      var k = Math.min((ts - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - k, 4);
      el.textContent = fmt(target * eased);
      if (k < 1) requestAnimationFrame(step);
      else { el.dataset.done = '1'; el.dataset.final = fmt(target); }
    }
    if (reduce) { el.textContent = fmt(target); el.dataset.done = '1'; el.dataset.final = fmt(target); return; }
    requestAnimationFrame(step);
  }

  /* ----------------------------------------------------------------------
     7. Nav — sticky, active link, dark-section detection, mobile menu
     ---------------------------------------------------------------------- */
  var nav = $('#nav'), navLinks = $('#navLinks'), burger = $('#burger');
  var darkSections = $$('.sec--dark, .sec--close');
  var sections = $$('main section[id]');

  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle('is-stuck', y > 40);

    var docH = document.documentElement.scrollHeight - window.innerHeight;
    var sb = $('#scrollBar');
    if (sb) sb.style.width = (docH > 0 ? (y / docH) * 100 : 0) + '%';

    // is the nav bar currently over a dark section?
    var navY = nav.getBoundingClientRect().bottom;
    var onDark = darkSections.some(function (s) {
      var r = s.getBoundingClientRect();
      return r.top <= navY && r.bottom >= navY;
    });
    nav.classList.toggle('on-dark', onDark);

    // active nav link
    var cur = '';
    sections.forEach(function (s) {
      if (s.getBoundingClientRect().top <= window.innerHeight * 0.35) cur = s.id;
    });
    $$('.nav__links a').forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('href') === '#' + cur);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (burger) {
    burger.addEventListener('click', function () {
      burger.classList.toggle('is-open');
      navLinks.classList.toggle('is-open');
    });
    $$('.nav__links a').forEach(function (a) {
      a.addEventListener('click', function () {
        burger.classList.remove('is-open');
        navLinks.classList.remove('is-open');
      });
    });
  }

  /* ----------------------------------------------------------------------
     8. Custom cursor + magnetic buttons + card tilt
     ---------------------------------------------------------------------- */
  var cursor = $('#cursor');
  if (cursor && window.matchMedia('(hover:hover)').matches && !reduce) {
    var cx = 0, cy = 0, rx = 0, ry = 0;
    var dot = $('.cursor__dot'), ring = $('.cursor__ring');
    document.addEventListener('mousemove', function (e) {
      cx = e.clientX; cy = e.clientY;
      if (!cursor.classList.contains('is-live')) { rx = cx; ry = cy; cursor.classList.add('is-live'); }
      dot.style.transform = 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%)';
    });
    (function loop() {
      rx += (cx - rx) * 0.16; ry += (cy - ry) * 0.16;
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    })();
    $$('a, button, .prob, .dem, .fact, .step').forEach(function (el) {
      el.addEventListener('mouseenter', function () { cursor.classList.add('is-hot'); });
      el.addEventListener('mouseleave', function () { cursor.classList.remove('is-hot'); });
    });
  }

  if (!reduce && window.matchMedia('(hover:hover)').matches) {
    $$('[data-magnetic]').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var mx = e.clientX - r.left - r.width / 2;
        var my = e.clientY - r.top - r.height / 2;
        el.style.transform = 'translate(' + mx * 0.22 + 'px,' + my * 0.3 + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });

    $$('[data-tilt]').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(900px) rotateX(' + (-py * 5) + 'deg) rotateY(' + (px * 6) + 'deg) translateY(-5px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ----------------------------------------------------------------------
     9. Hero logo parallax
     ---------------------------------------------------------------------- */
  var heroMol = $('#heroMol'), heroWord = $('#heroWord');
  if (heroMol && !reduce) {
    document.addEventListener('mousemove', function (e) {
      var dx = (e.clientX / window.innerWidth - 0.5);
      var dy = (e.clientY / window.innerHeight - 0.5);
      heroMol.style.transform = 'translate(' + dx * 22 + 'px,' + dy * 16 + 'px)';
      if (heroWord) heroWord.style.transform = 'translate(105px,830px) translate(' + dx * -9 + 'px,' + dy * -6 + 'px)';
    });
  }

  /* ----------------------------------------------------------------------
     10. Market chart (2025 → 2033)
     ---------------------------------------------------------------------- */
  var MKT = [
    { y: 2025, v: 2.80 }, { y: 2026, v: 3.05 }, { y: 2027, v: 3.31 }, { y: 2028, v: 3.58 },
    { y: 2029, v: 3.87 }, { y: 2030, v: 4.16 }, { y: 2031, v: 4.44 }, { y: 2032, v: 4.72 },
    { y: 2033, v: 5.00 }
  ];

  (function buildMarket() {
    var svg = $('#mktSvg'); if (!svg) return;
    var W = 720, H = 340, pad = { t: 24, r: 24, b: 40, l: 46 };
    var iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    var min = 2.5, max = 5.2;
    var X = function (i) { return pad.l + (i / (MKT.length - 1)) * iw; };
    var Y = function (v) { return pad.t + (1 - (v - min) / (max - min)) * ih; };

    var grid = $('#mktGrid'), yAxis = $('#mktYAxis'), xAxis = $('#mktXAxis'), dots = $('#mktDots');
    var NS = 'http://www.w3.org/2000/svg';

    [3, 3.5, 4, 4.5, 5].forEach(function (v) {
      var l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', pad.l); l.setAttribute('x2', W - pad.r);
      l.setAttribute('y1', Y(v)); l.setAttribute('y2', Y(v));
      grid.appendChild(l);
      var t = document.createElementNS(NS, 'text');
      t.setAttribute('x', pad.l - 10); t.setAttribute('y', Y(v) + 4);
      t.setAttribute('text-anchor', 'end');
      t.textContent = v.toFixed(1);
      yAxis.appendChild(t);
    });

    MKT.forEach(function (d, i) {
      if (i % 2 !== 0) return;
      var t = document.createElementNS(NS, 'text');
      t.setAttribute('x', X(i)); t.setAttribute('y', H - pad.b + 22);
      t.setAttribute('text-anchor', 'middle');
      t.textContent = d.y;
      xAxis.appendChild(t);
    });

    var line = MKT.map(function (d, i) { return (i ? 'L' : 'M') + X(i) + ' ' + Y(d.v); }).join(' ');
    $('#mktLine').setAttribute('d', line);
    $('#mktArea').setAttribute('d', line + ' L' + X(MKT.length - 1) + ' ' + (H - pad.b) + ' L' + X(0) + ' ' + (H - pad.b) + ' Z');

    MKT.forEach(function (d, i) {
      var c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', X(i)); c.setAttribute('cy', Y(d.v)); c.setAttribute('r', 4);
      c.setAttribute('class', 'mkt__dot');
      c.style.setProperty('--d', (1 + i * 0.11) + 's');
      dots.appendChild(c);
      var title = document.createElementNS(NS, 'title');
      title.textContent = d.y + ' — $' + d.v.toFixed(2) + 'B';
      c.appendChild(title);
    });

    measure();
    var mio = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        $('#mktLine').classList.add('is-in');
        $('#mktArea').classList.add('is-in');
        $$('.mkt__dot').forEach(function (d) { d.classList.add('is-in'); });
        mio.disconnect();
      });
    }, { threshold: 0.3 });
    mio.observe(svg);
  })();

  /* ----------------------------------------------------------------------
     11. Five-year financial chart
        Values read from the projection chart in the LAACTIVA deck,
        in thousands of OMR.
     ---------------------------------------------------------------------- */
  var FIN = [
    { y: 1, ebitda: -12, dep: 8,  net: -16 },
    { y: 2, ebitda: 7,   dep: 7,  net: 4 },
    { y: 3, ebitda: 28,  dep: 12, net: 26 },
    { y: 4, ebitda: 80,  dep: 12, net: 62 },
    { y: 5, ebitda: 148, dep: 12, net: 114 }
  ];

  (function buildFin() {
    var svg = $('#finSvg'); if (!svg) return;
    var W = 720, H = 360, pad = { t: 26, r: 26, b: 44, l: 52 };
    var iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    var min = -30, max = 160;
    var Y = function (v) { return pad.t + (1 - (v - min) / (max - min)) * ih; };
    var band = iw / FIN.length;
    var bw = Math.min(26, band * 0.24);
    var NS = 'http://www.w3.org/2000/svg';
    var grid = $('#finGrid'), bars = $('#finBars'), xA = $('#finXAxis'), yA = $('#finYAxis'), dots = $('#finDots');
    var zero = Y(0);

    [-30, 0, 40, 80, 120, 160].forEach(function (v) {
      var l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', pad.l); l.setAttribute('x2', W - pad.r);
      l.setAttribute('y1', Y(v)); l.setAttribute('y2', Y(v));
      if (v === 0) l.setAttribute('stroke', 'rgba(3,54,26,.25)');
      grid.appendChild(l);
      var t = document.createElementNS(NS, 'text');
      t.setAttribute('x', pad.l - 10); t.setAttribute('y', Y(v) + 4);
      t.setAttribute('text-anchor', 'end');
      t.textContent = v;
      yA.appendChild(t);
    });

    FIN.forEach(function (d, i) {
      var cx = pad.l + band * i + band / 2;

      [['ebitda', '#3E2E1E', -1], ['dep', '#A08A6E', 1]].forEach(function (cfg) {
        var v = d[cfg[0]];
        var x = cx + cfg[2] * (bw / 2 + 2) - bw / 2;
        var top = v >= 0 ? Y(v) : zero;
        var h = Math.abs(Y(v) - zero);
        var r = document.createElementNS(NS, 'rect');
        r.setAttribute('x', x); r.setAttribute('y', top);
        r.setAttribute('width', bw); r.setAttribute('height', Math.max(h, 1));
        r.setAttribute('rx', 3); r.setAttribute('fill', cfg[1]);
        r.setAttribute('class', 'fin__bar');
        r.style.transformOrigin = (v >= 0 ? (top + h) : top) + 'px';
        r.style.transformOrigin = x + 'px ' + (v >= 0 ? top + h : top) + 'px';
        r.style.transitionDelay = (i * 0.09) + 's';
        bars.appendChild(r);
        var ti = document.createElementNS(NS, 'title');
        ti.textContent = (cfg[0] === 'ebitda' ? 'EBITDA' : 'Depreciation') + ' Y' + d.y + ': ' + v + 'k OMR';
        r.appendChild(ti);
      });

      var t = document.createElementNS(NS, 'text');
      t.setAttribute('x', cx); t.setAttribute('y', H - pad.b + 24);
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('data-year', d.y);
      t.textContent = 'Y' + d.y;
      xA.appendChild(t);
    });

    var pts = FIN.map(function (d, i) {
      return { x: pad.l + band * i + band / 2, y: Y(d.net), d: d };
    });
    $('#finLine').setAttribute('d', pts.map(function (p, i) { return (i ? 'L' : 'M') + p.x + ' ' + p.y; }).join(' '));

    pts.forEach(function (p, i) {
      var c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', 4.5);
      c.setAttribute('class', 'fin__dot');
      c.style.setProperty('--d', (1.2 + i * 0.12) + 's');
      dots.appendChild(c);
      var ti = document.createElementNS(NS, 'title');
      ti.textContent = 'Net profit Y' + p.d.y + ': ' + p.d.net + 'k OMR';
      c.appendChild(ti);
    });

    measure();
    var fio = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        $$('.fin__bar', svg).forEach(function (b) { b.classList.add('is-in'); });
        $('#finLine').classList.add('is-in');
        $$('.fin__dot', svg).forEach(function (d) { d.classList.add('is-in'); });
        fio.disconnect();
      });
    }, { threshold: 0.28 });
    fio.observe(svg);
  })();

  /* ----------------------------------------------------------------------
     12. Process rail fill
     ---------------------------------------------------------------------- */
  (function procRail() {
    var steps = $$('#procSteps .step'), fill = $('#procFill');
    if (!steps.length || !fill) return;
    var seen = 0;
    var pio = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        seen = Math.max(seen, parseInt(e.target.getAttribute('data-step'), 10));
        fill.style.width = (seen / steps.length) * 100 + '%';
      });
    }, { threshold: 0.5 });
    steps.forEach(function (s) { pio.observe(s); });
  })();

  /* ----------------------------------------------------------------------
     13. Ambient particle fields (hero + closing)
     ---------------------------------------------------------------------- */
  function particles(canvas, opts) {
    if (!canvas || reduce) return;
    var ctx = canvas.getContext('2d');
    var dots = [], w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      var r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(w * h / 16000, opts.max));
      dots = [];
      for (var i = 0; i < n; i++) {
        dots.push({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22,
          r: Math.random() * 1.6 + 0.7
        });
      }
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        d.x += d.vx; d.y += d.vy;
        if (d.x < 0) d.x = w; if (d.x > w) d.x = 0;
        if (d.y < 0) d.y = h; if (d.y > h) d.y = 0;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = opts.dot;
        ctx.fill();
        for (var j = i + 1; j < dots.length; j++) {
          var o = dots[j], dx = d.x - o.x, dy = d.y - o.y;
          var dist = dx * dx + dy * dy;
          if (dist < 14000) {
            ctx.beginPath();
            ctx.moveTo(d.x, d.y); ctx.lineTo(o.x, o.y);
            ctx.strokeStyle = opts.line.replace('ALPHA', (1 - dist / 14000) * opts.lineA);
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(frame);
    }
    window.addEventListener('resize', resize);
    resize(); frame();
  }

  particles($('#heroCanvas'),  { max: 70, dot: 'rgba(3,54,26,.28)',  line: 'rgba(78,146,7,ALPHA)',   lineA: 0.30 });
  particles($('#closeCanvas'), { max: 55, dot: 'rgba(250,247,239,.4)', line: 'rgba(111,178,34,ALPHA)', lineA: 0.35 });

  window.addEventListener('resize', measure);
})();
