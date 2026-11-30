/* ADN MUSIC STUDIO — interactions */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var I18N = window.AS_I18N;
  if (I18N) I18N.init();

  function t(key, fallback) {
    if (I18N && I18N.t) return I18N.t(key);
    return fallback || key;
  }

  /* ---------- header ---------- */
  var head = document.getElementById('head');

  function onScroll() {
    if (head) head.classList.toggle('is-stuck', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile nav ---------- */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  var navOpen = false;

  function labelBurger() {
    if (!burger) return;
    burger.setAttribute('aria-label', t(navOpen ? 'a11y.menuClose' : 'a11y.menuOpen', navOpen ? '메뉴 닫기' : '메뉴 열기'));
  }

  function setNav(open) {
    if (!nav || !burger) return;
    navOpen = open;
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    labelBurger();
    document.body.classList.toggle('is-locked', open);
    if (open) {
      var first = nav.querySelector('a');
      if (first) first.focus({ preventScroll: true });
    }
  }

  if (burger) {
    burger.addEventListener('click', function () {
      setNav(burger.getAttribute('aria-expanded') !== 'true');
    });
  }
  if (nav) {
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav && nav.classList.contains('is-open')) setNav(false);
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 900 && nav && nav.classList.contains('is-open')) setNav(false);
  });
  labelBurger();

  if (I18N && I18N.onChange) I18N.onChange(labelBurger);

  /* ---------- reveal on scroll ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if (!('IntersectionObserver' in window) || reduce) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var groups = new Map();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = groups.get(el.parentElement) || [];
        var idx = siblings.indexOf(el);
        el.style.setProperty('--d', Math.min(idx, 6) * 70 + 'ms');
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });

    reveals.forEach(function (el) {
      if (!groups.has(el.parentElement)) groups.set(el.parentElement, []);
      groups.get(el.parentElement).push(el);
      io.observe(el);
    });
  }

  /* ---------- stat counters ---------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));

  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    if (reduce) { el.textContent = String(target); return; }
    var start = performance.now();
    var dur = 1200;
    function step(now) {
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if (counters.length) {
    if (!('IntersectionObserver' in window)) {
      counters.forEach(runCounter);
    } else {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { runCounter(entry.target); cio.unobserve(entry.target); }
        });
      }, { threshold: 0.6 });
      counters.forEach(function (el) { cio.observe(el); });
    }
  }

  /* ---------- copy email ---------- */
  var copyBtn = document.getElementById('copy');
  var EMAIL = 'adnmusic2018@gmail.com';

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var text = copyBtn.getAttribute('data-copy') || EMAIL;
      var done = function () {
        copyBtn.textContent = t('contact.copied', '복사됨 ✓');
        copyBtn.classList.add('is-done');
        window.setTimeout(function () {
          copyBtn.textContent = t('contact.copy', '복사');
          copyBtn.classList.remove('is-done');
        }, 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {
          if (legacyCopy(text)) done();
        });
      } else if (legacyCopy(text)) {
        done();
      }
    });
  }

  /* ---------- inquiry form → mailto ---------- */
  var form = document.getElementById('inquiry');
  var status = document.getElementById('formStatus');

  function fieldOf(input) { return input.closest('.field'); }

  if (form) {
    var required = Array.prototype.slice.call(form.querySelectorAll('[required]'));

    required.forEach(function (input) {
      input.addEventListener('input', function () {
        var f = fieldOf(input);
        if (f && input.value.trim()) f.classList.remove('is-error');
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var missing = required.filter(function (i) { return !i.value.trim(); });
      if (missing.length) {
        missing.forEach(function (i) {
          var f = fieldOf(i);
          if (f) f.classList.add('is-error');
        });
        if (status) status.textContent = t('form.need', '이름·연락처·작업 내용을 입력해 주세요.');
        missing[0].focus();
        return;
      }

      var val = function (id) {
        var el = document.getElementById(id);
        return el ? el.value.trim() : '';
      };
      var name = val('f-name');
      var contact = val('f-contact');
      var type = val('f-type');
      var due = val('f-due');
      var msg = val('f-msg');

      var subject = '[Project inquiry] ' + (type || 'Work') + ' — ' + name;
      var body = [
        'Name / Company: ' + name,
        'Contact: ' + contact,
        'Type: ' + type,
        'Schedule: ' + (due || '-'),
        '',
        'Details',
        '--------------------------------',
        msg,
        '',
        '--------------------------------',
        'Sent from the ADN Music Studio website'
      ].join('\n');

      var href = 'mailto:' + EMAIL +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);

      window.location.href = href;

      if (status) status.textContent = t('form.sent', '메일 앱이 열리면 그대로 전송해 주세요. 열리지 않으면 ' + EMAIL + ' 으로 보내주세요.');
    });
  }

  /* ---------- rate panel (collapsed by default) ---------- */
  var rate = document.getElementById('rate');
  var rateToggles = Array.prototype.slice.call(document.querySelectorAll('[data-rate-open]'));
  var rateClosers = Array.prototype.slice.call(document.querySelectorAll('[data-rate-close]'));
  var rateOpen = false;

  function scrollToEl(el, offset) {
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.scrollY - (offset || 64);
    window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
  }

  function syncRate() {
    rateToggles.forEach(function (b) { b.setAttribute('aria-expanded', rateOpen ? 'true' : 'false'); });
  }

  function openRate(scroll) {
    if (!rate) return;
    if (!rateOpen) {
      rate.hidden = false;
      rate.classList.add('is-open');
      rateOpen = true;
      syncRate();
    }
    if (scroll) {
      requestAnimationFrame(function () { scrollToEl(rate, 78); });
      var firstClose = rate.querySelector('[data-rate-close]');
      if (firstClose) firstClose.focus({ preventScroll: true });
    }
  }

  function closeRate(returnFocus) {
    if (!rate || !rateOpen) return false;
    rate.hidden = true;
    rate.classList.remove('is-open');
    rateOpen = false;
    syncRate();
    if (location.hash === '#rate') {
      history.replaceState(null, '', location.pathname + location.search);
    }
    var back = returnFocus || rateToggles[0];
    if (rateToggles[0]) scrollToEl(rateToggles[0], Math.round(window.innerHeight * 0.42));
    if (back && back.focus) back.focus({ preventScroll: true });
    return true;
  }

  if (rate) {
    rateToggles.forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        openRate(true);
        history.replaceState(null, '', '#rate');
      });
    });
    rateClosers.forEach(function (b) {
      b.addEventListener('click', function () {
        closeRate(rateToggles[0]);
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !rateOpen) return;
      if (!rate.contains(document.activeElement)) return;
      e.preventDefault();
      closeRate(rateToggles[0]);
    });
    if (location.hash === '#rate') openRate(true);
    window.addEventListener('hashchange', function () {
      if (location.hash === '#rate') openRate(true);
    });
    syncRate();
  }

  /* ---------- portfolio filter + viewer ---------- */
  var pfgrid = document.getElementById('pfgrid');
  var pfcount = document.getElementById('pfcount');
  var pfbtns = Array.prototype.slice.call(document.querySelectorAll('.pfbtn'));
  var pfitems = pfgrid ? Array.prototype.slice.call(pfgrid.querySelectorAll('.pfitem')) : [];
  var pfmoreWrap = document.getElementById('pfmorewrap');
  var pfmoreBtn = document.getElementById('pfmore');
  var pfmoreN = document.getElementById('pfmoreN');
  var PFLIMIT = 6;
  var pfKey = 'all';
  var pfExpanded = false;
  var pflb = document.getElementById('pflb');
  var pflbImg = document.getElementById('pflbImg');
  var pfIndex = 0;
  var pfOpener = null;

  function pfMatches(el) {
    var roles = (el.getAttribute('data-roles') || '').split(/\s+/);
    return pfKey === 'all' || roles.indexOf(pfKey) !== -1;
  }

  function pfVisible() {
    return pfitems.filter(function (el) {
      return !el.classList.contains('is-hidden') && !el.classList.contains('is-more-hidden');
    });
  }

  /* six at a time: keep the first six of the current filter, the rest behind the toggle */
  function pfLayout() {
    var n = 0;
    pfitems.forEach(function (el) {
      var show = pfMatches(el);
      el.classList.toggle('is-hidden', !show);
      if (!show) { el.classList.remove('is-more-hidden'); return; }
      n++;
      el.classList.toggle('is-more-hidden', !pfExpanded && n > PFLIMIT);
    });
    if (pfcount) {
      var num = pfcount.querySelector('b');
      if (num) num.textContent = String(n);
    }
    if (pfmoreWrap && pfmoreBtn) {
      var rest = Math.max(0, n - PFLIMIT);
      pfmoreWrap.hidden = rest === 0;
      if (pfmoreN) pfmoreN.textContent = '+' + rest;
      pfmoreBtn.setAttribute('aria-expanded', pfExpanded ? 'true' : 'false');
    }
    if (pfgrid) pfgrid.classList.toggle('is-clamped', !pfExpanded);
    return n;
  }

  function pfFade() {
    if (!pfgrid) return;
    pfgrid.classList.remove('is-fade');
    void pfgrid.offsetWidth;
    pfgrid.classList.add('is-fade');
  }

  function applyFilter(key) {
    pfKey = key;
    pfExpanded = false;
    pfLayout();
    pfbtns.forEach(function (b) {
      var on = b.getAttribute('data-filter') === key;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    pfFade();
  }

  pfbtns.forEach(function (b) {
    b.addEventListener('click', function () { applyFilter(b.getAttribute('data-filter')); });
  });

  if (pfmoreBtn) {
    pfmoreBtn.addEventListener('click', function () {
      var collapsing = pfExpanded;
      pfExpanded = !pfExpanded;
      pfLayout();
      pfFade();
      if (collapsing && pfgrid && pfgrid.getBoundingClientRect().top < 0) scrollToEl(pfgrid, 96);
    });
  }

  pfLayout();

  function pfRender(item) {
    if (!item) return;
    var media = item.querySelector('.pfcard__media img');
    var artist = item.getAttribute('data-artist') || '';
    var title = item.getAttribute('data-title') || '';
    var roles = item.getAttribute('data-roles-label') || '';
    var list = pfVisible();
    if (pflbImg && media) {
      pflbImg.src = media.getAttribute('src');
      pflbImg.alt = artist + ' — ' + title;
    }
    var a = document.getElementById('pflbArtist');
    var t = document.getElementById('pflbTitle');
    var r = document.getElementById('pflbRoles');
    var link = document.getElementById('pflbLink');
    var idx = document.getElementById('pflbIdx');
    if (a) a.textContent = artist;
    if (t) t.textContent = title;
    if (r) r.textContent = roles;
    if (link) link.href = item.getAttribute('data-href') || '#';
    pfIndex = list.indexOf(item);
    if (idx) idx.textContent = (pfIndex + 1) + ' / ' + list.length;
  }

  function pfOpen(item) {
    if (!pflb) return;
    pfRender(item);
    pfOpener = item.querySelector('.pfcard');
    pflb.hidden = false;
    pflb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    var x = pflb.querySelector('.pflb__x');
    if (x) x.focus({ preventScroll: true });
  }

  function pfClose() {
    if (!pflb || pflb.hidden) return;
    pflb.hidden = true;
    pflb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    if (/^#pf-\d+$/.test(location.hash)) {
      history.replaceState(null, '', location.pathname + location.search);
    }
    if (pfOpener && pfOpener.focus) pfOpener.focus({ preventScroll: true });
    pfOpener = null;
  }

  /* deep link: /#pf-3 opens the third work (expanding the grid if it sits past the first six) */
  function pfFromHash() {
    var m = /^#pf-(\d+)$/.exec(location.hash);
    if (!m || !pflb || !pflb.hidden) return;
    var n = parseInt(m[1], 10) - 1;
    var list = pfVisible();
    if (!list[n] && !pfExpanded) {
      pfExpanded = true;
      pfLayout();
      list = pfVisible();
    }
    var item = list[n];
    if (item) pfOpen(item);
  }

  function pfStep(dir) {
    var list = pfVisible();
    if (!list.length) return;
    pfIndex = (pfIndex + dir + list.length) % list.length;
    pfRender(list[pfIndex]);
  }

  pfitems.forEach(function (el) {
    var btn = el.querySelector('.pfcard');
    if (btn) btn.addEventListener('click', function () { pfOpen(el); });
  });

  if (pflb) {
    Array.prototype.slice.call(pflb.querySelectorAll('[data-pf-close]')).forEach(function (b) {
      b.addEventListener('click', pfClose);
    });
    var prev = pflb.querySelector('[data-pf-prev]');
    var next = pflb.querySelector('[data-pf-next]');
    if (prev) prev.addEventListener('click', function () { pfStep(-1); });
    if (next) next.addEventListener('click', function () { pfStep(1); });
    document.addEventListener('keydown', function (e) {
      if (pflb.hidden) return;
      if (e.key === 'Escape') { pfClose(); return; }
      if (e.key === 'ArrowLeft') { pfStep(-1); return; }
      if (e.key === 'ArrowRight') { pfStep(1); }
    });
    window.addEventListener('hashchange', pfFromHash);
    pfFromHash();
  }

  /* ---------- open kakao float: hide where the same link is already on screen ---------- */
  var fab = document.querySelector('.kakaofab');
  if (fab && 'IntersectionObserver' in window) {
    var zones = [document.getElementById('contact'), document.querySelector('.foot')].filter(Boolean);
    var seen = 0;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.__fabIn = en.isIntersecting; });
      seen = zones.filter(function (z) { return z.__fabIn; }).length;
      fab.classList.toggle('is-off', seen > 0);
    }, { threshold: 0 });
    zones.forEach(function (z) { io.observe(z); });
  }

  /* ---------- anchor offset for fixed header ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    if (id === '#' || id.length < 2) return;
    var target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (id === '#rate') {
      openRate(true);
      history.replaceState(null, '', id);
      return;
    }
    var top = target.getBoundingClientRect().top + window.scrollY - 64;
    window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
  });
})();

/* ---------- hero brand lockup: pointer tilt ---------- */
(function () {
  var brand = document.querySelector('.hero .b3');
  if (!brand) return;
  var obj = brand.querySelector('[data-b3]');
  var hero = brand.closest('.hero');
  if (!obj || !hero) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var base = getComputedStyle(brand);
  var rx = parseFloat(base.getPropertyValue('--rx')) || 8;
  var ry = parseFloat(base.getPropertyValue('--ry')) || -12;
  var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;

  function frame() {
    cx += (tx - cx) * 0.075;
    cy += (ty - cy) * 0.075;
    brand.style.setProperty('--ry', (ry + cx * 6).toFixed(2) + 'deg');
    brand.style.setProperty('--rx', (rx - cy * 5).toFixed(2) + 'deg');
    if (Math.abs(tx - cx) > 0.0015 || Math.abs(ty - cy) > 0.0015) {
      raf = requestAnimationFrame(frame);
    } else {
      raf = 0;
    }
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  hero.addEventListener('pointermove', function (e) {
    var r = hero.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    kick();
  }, { passive: true });
  hero.addEventListener('pointerleave', function () { tx = 0; ty = 0; kick(); });
})();
